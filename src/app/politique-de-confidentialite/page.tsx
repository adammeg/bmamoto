import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout from "@/components/legal/LegalLayout";
import { site } from "@/config/site";

const description =
  "Politique de confidentialité de BMA Motos : données collectées via le formulaire de contact, finalités, consentement, durée de conservation, cookies et droits des personnes.";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description,
  alternates: { canonical: "/politique-de-confidentialite" },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      kicker="Vos données personnelles"
      title="Politique de confidentialité"
      lede="Cette politique explique quelles données sont collectées lorsque vous utilisez le site ou le formulaire de contact de BMA Motos, pourquoi elles le sont et comment exercer vos droits."
      updated="Dernière mise à jour : décembre 2026"
    >
      <section>
        <h2>1. Responsable du traitement</h2>
        <p>
          Les données collectées via ce site sont traitées par <strong>{site.company}</strong>,
          exploitant l’enseigne <strong>BMA Motos</strong>, dont le siège est situé{" "}
          {site.street}, {site.city}, {site.countryName}.
        </p>
        <p>
          Téléphone : <a href={site.phoneHref}>{site.phone}</a> — Courrier électronique : via le{" "}
          <Link href="/contact">formulaire de contact</Link>.
        </p>
      </section>

      <section>
        <h2>2. Données collectées</h2>
        <p>
          Le site ne propose ni création de compte, ni paiement en ligne, ni espace personnel. Des
          données sont collectées uniquement lorsque vous remplissez le formulaire de contact :
        </p>
        <ul>
          <li>
            <strong>Identité :</strong> nom et prénom.
          </li>
          <li>
            <strong>Coordonnées :</strong> numéro de téléphone et adresse e-mail.
          </li>
          <li>
            <strong>Objet de la demande :</strong> modèle concerné (facultatif), sujet et contenu du
            message.
          </li>
          <li>
            <strong>Consentement :</strong> confirmation que vous acceptez le traitement de vos
            données pour répondre à votre demande.
          </li>
        </ul>
        <p>
          Un champ technique invisible (protection anti-robot) est également présent dans le
          formulaire. Lors de l’envoi, l’adresse IP est temporairement utilisée en mémoire pour
          limiter les envois abusifs ; elle n’est pas enregistrée dans une base de données.
        </p>
      </section>

      <section>
        <h2>3. Finalités et base du traitement</h2>
        <p>Vos données sont utilisées exclusivement pour :</p>
        <ul>
          <li>recevoir, lire et comprendre votre demande ;</li>
          <li>vous répondre par e-mail ou par téléphone ;</li>
          <li>
            le cas échéant, transmettre votre demande au service ou au partenaire concerné
            (par exemple pour une mise en relation avec un revendeur).
          </li>
        </ul>
        <p>
          Le traitement repose sur votre <strong>consentement</strong>, recueilli par la case à
          cocher du formulaire avant tout envoi. Vos données ne sont ni vendues, ni louées, ni
          utilisées à des fins de prospection publicitaire.
        </p>
      </section>

      <section>
        <h2>4. Destinataires</h2>
        <p>
          Les informations transmises sont accessibles aux personnes habilitées de BMA Motos
          chargées de traiter votre demande. Elles peuvent également être traitées par nos
          prestataires techniques (hébergement du site, service d’envoi des e-mails), dans la
          stricte mesure nécessaire à l’accomplissement de leurs missions et avec des garanties
          appropriées.
        </p>
      </section>

      <section>
        <h2>5. Durée de conservation</h2>
        <p>
          Les données issues du formulaire de contact sont conservées pendant la durée nécessaire
          au traitement de votre demande et aux échanges qui en découlent. Elles sont ensuite
          supprimées ou archivées conformément aux obligations légales applicables.
        </p>
      </section>

      <section>
        <h2>6. Cookies et traceurs</h2>
        <p>
          Le site n’utilise <strong>aucun cookie publicitaire</strong>, aucun traceur de mesure
          d’audience tiers et aucun pixel de réseau social. Aucun consentement aux cookies n’est
          donc requis pour naviguer.
        </p>
        <ul>
          <li>
            <strong>Polices de caractères :</strong> les polices utilisées sur le site sont
            auto-hébergées avec le site (via <code>next/font</code>). Aucune requête n’est adressée
            à Google Fonts lors de votre visite.
          </li>
          <li>
            <strong>Cartographie et réseaux sociaux :</strong> aucune carte ni aucun module de
            réseau social n’est intégré dans les pages. Les liens vers Google Maps, Facebook et
            WhatsApp sont de simples liens sortants : vous n’êtes redirigé vers ces services
            qu’après avoir cliqué.
          </li>
        </ul>
      </section>

      <section>
        <h2>7. Sécurité</h2>
        <p>
          Le formulaire est protégé par une validation stricte des champs, une limitation du nombre
          d’envois par connexion, une taille maximale de requête et un champ anti-robot. Les
          e-mails sont transmis via une connexion sécurisée (TLS) lorsque le service de messagerie
          configuré le permet.
        </p>
      </section>

      <section>
        <h2>8. Vos droits</h2>
        <p>
          Conformément à la réglementation applicable en matière de protection des données
          personnelles, vous disposez d’un droit d’accès, de rectification, d’effacement, de
          limitation et d’opposition au traitement de vos informations.
        </p>
        <p>
          Pour exercer ces droits, contactez-nous par téléphone au{" "}
          <a href={site.phoneHref}>{site.phone}</a> ou via le{" "}
          <Link href="/contact">formulaire de contact</Link> en choisissant le sujet « Autre
          demande ». Vous pouvez également saisir l’autorité de contrôle compétente si vous estimez
          que vos droits ne sont pas respectés.
        </p>
      </section>

      <section>
        <h2>9. Modification de la politique</h2>
        <p>
          Cette politique peut être mise à jour pour refléter une évolution du site ou des
          obligations applicables. La date de dernière mise à jour figure en haut de cette page.
        </p>
      </section>
    </LegalLayout>
  );
}
