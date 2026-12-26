"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, CircleAlert, LoaderCircle, Send } from "lucide-react";
import { clsx } from "clsx";
import { contactSubjects, type ContactSubject } from "@/config/site";
import { CONTACT_LIMITS, contactSchema } from "@/lib/validation";

type Status = "idle" | "loading" | "success" | "error";
type FieldName = "name" | "phone" | "email" | "model" | "subject" | "message" | "consent" | "website";
type FieldErrors = Partial<Record<FieldName, string>>;

const SUBJECTS = contactSubjects;
const KNOWN_SUBJECTS = new Set<string>(SUBJECTS);

function isSubject(value: string | null): value is ContactSubject {
  return value !== null && KNOWN_SUBJECTS.has(value);
}

const inputClass =
  "w-full border border-white/15 bg-deep/60 px-4 py-3 text-sm text-bone placeholder:text-bone/30 transition-colors focus:border-race focus:outline-none aria-[invalid=true]:border-race";

interface ContactFormProps {
  modelNames: string[];
}

export default function ContactForm({ modelNames }: ContactFormProps) {
  const searchParams = useSearchParams();
  const requestedModel = (searchParams.get("model") ?? "").trim().slice(0, 100);
  const requestedSubject = searchParams.get("subject");

  const initialSubject: ContactSubject = isSubject(requestedSubject)
    ? requestedSubject
    : "Informations sur une moto";

  const initialMessage = requestedModel
    ? `Bonjour BMA Motos, je souhaite obtenir plus d'informations concernant la ${requestedModel}.`
    : "";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [model, setModel] = useState(requestedModel);
  const [subject, setSubject] = useState<string>(initialSubject);
  const [message, setMessage] = useState(initialMessage);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");

  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [feedback, setFeedback] = useState("");

  const formRef = useRef<HTMLFormElement>(null);
  const loading = status === "loading";

  const modelOptions = useMemo(() => {
    const options = [...modelNames];
    if (requestedModel && !options.includes(requestedModel)) options.unshift(requestedModel);
    return options;
  }, [modelNames, requestedModel]);

  function focusFirstError(nextErrors: FieldErrors) {
    const order: FieldName[] = ["name", "phone", "email", "subject", "message", "consent"];
    const first = order.find((field) => nextErrors[field]);
    if (!first) return;
    const element = formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`);
    element?.focus();
  }

  function resetForm() {
    setName("");
    setPhone("");
    setEmail("");
    setModel("");
    setSubject("Informations sur une moto");
    setMessage("");
    setConsent(false);
    setWebsite("");
    setErrors({});
    setFeedback("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setFeedback("");
    const payload = { name, phone, email, model, subject, message, consent, website };
    const parsed = contactSchema.safeParse(payload);

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as FieldName | undefined;
        if (field && !nextErrors[field]) nextErrors[field] = issue.message;
      }
      setErrors(nextErrors);
      setStatus("error");
      setFeedback("Certains champs doivent être corrigés avant l’envoi.");
      focusFirstError(nextErrors);
      return;
    }

    setErrors({});
    setStatus("loading");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      interface ApiResult {
        message?: string;
        issues?: Array<{ path: string; message: string }>;
      }
      let result: ApiResult | null = null;
      try {
        result = (await response.json()) as ApiResult;
      } catch {
        result = null;
      }

      if (!response.ok) {
        if (result?.issues?.length) {
          const nextErrors: FieldErrors = {};
          for (const issue of result.issues) {
            const field = issue.path.split(".")[0] as FieldName;
            if (field && !nextErrors[field]) nextErrors[field] = issue.message;
          }
          setErrors(nextErrors);
          focusFirstError(nextErrors);
        }
        setStatus("error");
        setFeedback(
          result?.message ??
            "Votre message n’a pas pu être envoyé. Veuillez réessayer dans quelques instants.",
        );
        return;
      }

      resetForm();
      setStatus("success");
      setFeedback(
        result?.message ??
          "Votre message a bien été envoyé. Notre équipe vous répondra dès que possible.",
      );
    } catch {
      setStatus("error");
      setFeedback(
        "Impossible de joindre le serveur pour le moment. Vérifiez votre connexion ou contactez-nous par téléphone.",
      );
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[26rem] flex-col items-start justify-center border border-race/35 bg-race/[0.06] p-7 md:p-10"
      >
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-race/15 text-race">
          <CheckCircle2 size={24} aria-hidden="true" />
        </span>
        <h2 className="mt-6 font-display text-[clamp(1.8rem,3vw,2.5rem)] font-bold leading-none tracking-[-0.02em] text-bone">
          Message envoyé.
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-bone/65">{feedback}</p>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setStatus("idle");
          }}
          className="btn btn-outline mt-8 text-bone"
        >
          Envoyer une autre demande
        </button>
      </div>
    );
  }

  const messageCount = message.length;
  const messageOver = messageCount > CONTACT_LIMITS.messageMax;

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="grid gap-6">
      {/* Honeypot anti-robot */}
      <div className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="contact-website">Ne pas remplir ce champ</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mono mb-2 block text-bone/60">
            Nom et prénom <span className="text-race">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={CONTACT_LIMITS.nameMax}
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            placeholder="Votre nom et prénom"
            className={inputClass}
          />
          {errors.name && (
            <p id="contact-name-error" className="mt-2 text-xs text-race">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-phone" className="mono mb-2 block text-bone/60">
            Téléphone <span className="text-race">*</span>
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            maxLength={CONTACT_LIMITS.phoneMax}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "contact-phone-error" : undefined}
            placeholder="+216 XX XXX XXX"
            className={inputClass}
          />
          {errors.phone && (
            <p id="contact-phone-error" className="mt-2 text-xs text-race">
              {errors.phone}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className="mono mb-2 block text-bone/60">
            Adresse e-mail <span className="text-race">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            placeholder="vous@exemple.com"
            className={inputClass}
          />
          {errors.email && (
            <p id="contact-email-error" className="mt-2 text-xs text-race">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-model" className="mono mb-2 block text-bone/60">
            Modèle concerné <span className="text-bone/35">(facultatif)</span>
          </label>
          <select
            id="contact-model"
            name="model"
            value={model}
            onChange={(event) => setModel(event.target.value)}
            aria-invalid={Boolean(errors.model)}
            aria-describedby={errors.model ? "contact-model-error" : undefined}
            className={clsx(inputClass, "appearance-none")}
          >
            <option value="">Aucun modèle précisé</option>
            {modelOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.model && (
            <p id="contact-model-error" className="mt-2 text-xs text-race">
              {errors.model}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="mono mb-2 block text-bone/60">
          Sujet <span className="text-race">*</span>
        </label>
        <select
          id="contact-subject"
          name="subject"
          required
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={errors.subject ? "contact-subject-error" : undefined}
          className={clsx(inputClass, "appearance-none")}
        >
          {SUBJECTS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {errors.subject && (
          <p id="contact-subject-error" className="mt-2 text-xs text-race">
            {errors.subject}
          </p>
        )}
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between gap-4">
          <label htmlFor="contact-message" className="mono block text-bone/60">
            Message <span className="text-race">*</span>
          </label>
          <span
            className={clsx(
              "font-mono text-[0.65rem] tracking-[0.08em]",
              messageOver ? "text-race" : "text-bone/35",
            )}
          >
            {messageCount} / {CONTACT_LIMITS.messageMax}
          </span>
        </div>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={7}
          maxLength={CONTACT_LIMITS.messageMax + 200}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          aria-invalid={Boolean(errors.message) || messageOver}
          aria-describedby={errors.message ? "contact-message-error" : "contact-message-hint"}
          placeholder="Décrivez votre demande…"
          className={clsx(inputClass, "min-h-[11rem] resize-y leading-relaxed")}
        />
        {errors.message ? (
          <p id="contact-message-error" className="mt-2 text-xs text-race">
            {errors.message}
          </p>
        ) : (
          <p id="contact-message-hint" className="mt-2 text-xs text-bone/40">
            {CONTACT_LIMITS.messageMin} caractères minimum.
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="contact-consent"
          className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-bone/65"
        >
          <input
            id="contact-consent"
            name="consent"
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "contact-consent-error" : undefined}
            className="mt-1 h-4 w-4 shrink-0 accent-[#e10600]"
          />
          <span>
            J’accepte que les informations saisies soient utilisées par BMA Motos pour répondre à
            ma demande, conformément à la{" "}
            <Link
              href="/politique-de-confidentialite"
              className="text-bone underline decoration-bone/35 underline-offset-4 transition-colors hover:text-race"
            >
              politique de confidentialité
            </Link>
            . <span className="text-race">*</span>
          </span>
        </label>
        {errors.consent && (
          <p id="contact-consent-error" className="mt-2 text-xs text-race">
            {errors.consent}
          </p>
        )}
      </div>

      {/* Retour d'erreur */}
      <div aria-live="polite" role="status">
        {status === "error" && feedback && (
          <div className="flex items-start gap-3 border border-race/40 bg-race/[0.08] px-4 py-3 text-sm text-bone/85">
            <CircleAlert size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-race" />
            <p>{feedback}</p>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-bone/40">
          Les champs marqués d’un astérisque sont obligatoires. Vos informations ne sont jamais
          utilisées à des fins publicitaires.
        </p>
        <button type="submit" disabled={loading} className="btn btn-primary shrink-0">
          {loading ? (
            <>
              <LoaderCircle size={15} aria-hidden="true" className="animate-spin" />
              Envoi en cours…
            </>
          ) : (
            <>
              Envoyer le message
              <Send size={14} aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
