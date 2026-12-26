import type { Metadata } from "next";
import PhotoAssemblyExperience from "@/components/home/PhotoAssemblyExperience";
import HomeExperience3D from "@/components/home/HomeExperience3D";
import RangePreview from "@/components/home/RangePreview";
import TechShowcase from "@/components/home/TechShowcase";
import BrandStatement from "@/components/home/BrandStatement";
import ContactCta from "@/components/home/ContactCta";
import { getExperienceMode } from "@/config/experience";
import { getMotorcycleBySlug } from "@/lib/motorcycles";
import type { Model3DConfig } from "@/types/three";

const title = "BMA Motos Tunisie | Best Moto Advanced";
const description =
  "Découvrez la gamme de motos et scooters BMA en Tunisie, notamment la BMA Fighter 125 et la BMA TDM+ 125, et contactez notre équipe pour plus d'informations.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_TN",
    siteName: "BMA Motos",
    url: "/",
    title,
    description,
    images: [
      {
        url: "/og/bma-og.jpg",
        width: 1200,
        height: 630,
        alt: "BMA Motos — Best Moto Advanced, BMA Fighter 125",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og/bma-og.jpg"],
  },
};

export default function HomePage() {
  const mode = getExperienceMode();
  const fighter = getMotorcycleBySlug("fighter-125");
  const model3D = (fighter?.model3D ?? null) as Model3DConfig | null;

  // Le mode `official` sans GLB officiel validé retombe sur l'expérience photo.
  const hasOfficialModel = Boolean(model3D && model3D.status === "official" && model3D.url);
  const use3D = mode === "development" || (mode === "official" && hasOfficialModel);

  return (
    <>
      {use3D ? (
        <HomeExperience3D mode={mode === "official" ? "official" : "development"} model3D={model3D} />
      ) : (
        <PhotoAssemblyExperience />
      )}
      <RangePreview />
      <TechShowcase />
      <BrandStatement />
      <ContactCta />
    </>
  );
}
