import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout from "@/components/legal/LegalLayout";
import { site } from "@/config/site";

const description =
  "Mentions légales du site BMA Motos : éditeur, activité, hébergement, propriété intellectuelle et responsabilité.";

export const metadata: Metadata = {
  title: "Mentions légales",
  description,
  alternates: { canonical: "/mentions-legales" },
};

export default function LegalNoticePage() {
  return (
    <LegalLayout
      kicker="Informations légales"
      title="Mentions légales"
      lede="Informations relatives à l’éditeur du site, à son activité et aux conditions d’utilisation des contenus publiés."
      updated="Dernière mise à jour : décembre 2026"
    >
      <section>
        <h2>1. Éditeur du site</h2>
        <p>
          Le site est édité par <strong>{site.company}</strong>, exploitant l’enseigne{" "}
          <strong>BMA Motos — Best Moto Advanced</strong>, spécialisée dans l’importation et la
          distribution de motos et scooters en Tunisie.
        </p>
        <ul>
          <li>
            <strong>Dénomination :</strong> {site.company}
          </li>
          <li>
            <strong>Enseigne :</strong> BMA Motos — Best Moto Advanced
          </li>
          <li>
            <strong>Siège :</strong> {site.street}, {site.city}, {site.countryName}
          </li>
          <li>
            <strong>Téléphone :</strong>{" "}
            <a href={site.phoneHref}>{site.phone}</a>
          </li>
          <li>
            <strong>Contact :</strong>{" "}
            <Link href="/contact">formulaire de contact</Link>
          </li>
        </ul>
      </section>

      <section>
        <h2>2. Directeur de la publication</h2>
        <p>
          Le représentant légal de {site.company}, responsable de la publication du site. Ses
          coordonnées peuvent être obtenues auprès de l’éditeur via le formulaire de contact ou par
          téléphone.
        </p>
      </section>

      <section>
        <h2>3. Hébergement</h2>
        <p>
          <strong>Hébergeur :</strong> dénomination, adresse et coordonnées de l’hébergeur à
          compléter par l’éditeur avant la mise en ligne définitive du site. Ces informations
          seront renseignées ici dès leur communication.
        </p>
      </section>

      <section>
        <h2>4. Activité et informations publiées</h2>
        <p>
          Le site présente la gamme de motos et scooters distribuée par BMA Motos en Tunisie,
          ainsi que les coordonnées permettant de contacter l’entreprise. Il ne constitue pas une
          boutique en ligne : aucun paiement ni aucune commande ne sont effectués sur le site.
        </p>
        <p>
          Les caractéristiques publiées sont limitées aux informations confirmées par BMA Motos.
          Elles sont fournies à titre informatif, peuvent évoluer sans préavis et ne constituent pas
          une offre contractuelle. Pour connaître les disponibilités, les prix et les conditions
          commerciales, veuillez contacter directement BMA Motos.
        </p>
      </section>

      <section>
        <h2>5. Propriété intellectuelle</h2>
        <p>
          L’ensemble des éléments du site (structure, textes, photographies, visuels, logos,
          marques et éléments graphiques) est protégé par les dispositions applicables en matière
          de propriété intellectuelle. Il appartient à BMA Motos ou est utilisé avec l’accord de
          ses titulaires.
        </p>
        <p>
          Toute reproduction, représentation, adaptation ou exploitation, totale ou partielle, par
          quelque procédé que ce soit, sans autorisation écrite préalable de BMA Motos, est
          interdite.
        </p>
      </section>

      <section>
        <h2>6. Liens externes</h2>
        <p>
          Le site peut renvoyer vers des services tiers (WhatsApp, Facebook, Google Maps, sites
          partenaires). BMA Motos n’exerce aucun contrôle sur ces services et décline toute
          responsabilité quant à leur contenu, leurs conditions d’utilisation ou leur politique de
          confidentialité.
        </p>
      </section>

      <section>
        <h2>7. Responsabilité</h2>
        <p>
          BMA Motos s’efforce d’assurer l’exactitude et la mise à jour des informations publiées,
          sans pouvoir garantir l’absence d’erreur ou d’interruption du service. L’utilisation du
          site s’effectue sous la responsabilité de l’utilisateur.
        </p>
      </section>

      <section>
        <h2>8. Droit applicable</h2>
        <p>
          Les présentes mentions légales sont soumises au droit tunisien. En cas de litige, et à
          défaut de résolution amiable, les tribunaux compétents de Tunis seront seuls saisis.
        </p>
      </section>
    </LegalLayout>
  );
}
