import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendContactEmail, SmtpConfigurationError } from "@/lib/email";
import { contactSchema } from "@/lib/validation";

const MAX_BODY_BYTES = 20_000;
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function json(body: Record<string, unknown>, status: number, headers?: HeadersInit) {
  return NextResponse.json(body, {
    status,
    headers: { ...NO_STORE_HEADERS, ...headers },
  });
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp ? realIp.slice(0, 64) : "unknown";
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return json({ message: "Le format de la demande est invalide." }, 415);
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return json({ message: "La demande est trop volumineuse." }, 413);
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return json({ message: "Le format de la demande est invalide." }, 400);
  }

  if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
    return json({ message: "La demande est trop volumineuse." }, 413);
  }

  let body: unknown;
  try {
    body = rawText ? JSON.parse(rawText) : null;
  } catch {
    return json({ message: "Le format de la demande est invalide." }, 400);
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return json(
      {
        message: "Veuillez vérifier les informations saisies.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      400,
    );
  }

  // Honeypot : un champ caché rempli signale un robot.
  if (parsed.data.website) {
    return json({ message: "Votre demande n’a pas pu être envoyée." }, 400);
  }

  const rateLimit = checkRateLimit(getClientIp(request));
  if (!rateLimit.allowed) {
    return json(
      {
        message:
          "Trop de demandes ont été envoyées depuis cette connexion. Veuillez réessayer dans quelques minutes ou nous appeler directement.",
      },
      429,
      { "Retry-After": String(rateLimit.retryAfterSeconds) },
    );
  }

  try {
    await sendContactEmail(parsed.data);
    return json(
      {
        message:
          "Votre message a bien été envoyé. Notre équipe vous répondra dès que possible.",
      },
      200,
    );
  } catch (error) {
    if (error instanceof SmtpConfigurationError) {
      console.error("[contact] Configuration SMTP incomplète : envoi impossible.");
      return json(
        {
          message:
            "Le service de messagerie n’est pas encore configuré. Vous pouvez nous joindre par téléphone ou sur WhatsApp.",
        },
        503,
      );
    }
    console.error(
      "[contact] Échec de l’envoi de l’e-mail :",
      error instanceof Error ? error.name : "Erreur inconnue",
    );
    return json(
      {
        message:
          "Votre message n’a pas pu être envoyé pour le moment. Veuillez réessayer ou nous contacter par téléphone.",
      },
      502,
    );
  }
}
