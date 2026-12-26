import { serializeJsonLd } from "@/lib/seo";

interface JsonLdProps {
  data: unknown;
  id?: string;
}

/** Injecte un bloc JSON-LD échappé (protection contre l’injection dans `<script>`). */
export default function JsonLd({ data, id }: JsonLdProps) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
