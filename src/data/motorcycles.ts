import { motorcycleSchema, type Motorcycle } from "@/types/motorcycle";

/**
 * Données produits BMA Motos.
 *
 * Chaque specification porte un statut de validation :
 *  - `approved`    : publiée sur le site (validée par BMA Motos ou vérifiable
 *                    directement sur la photographie de référence fournie).
 *  - `provisional` : à confirmer par BMA Motos, jamais affichée publiquement.
 *  - `missing`     : non renseignée, jamais affichée.
 *
 * Les pages publiques n'affichent que les valeurs `approved`.
 */
const rawMotorcycles: Motorcycle[] = [
  {
    id: "fighter-125",
    slug: "fighter-125",
    name: "BMA Fighter 125",
    category: "Scooter",
    displacement: "125 cc",
    shortDescription:
      "Un scooter à la silhouette aventureuse, reconnaissable à sa signature lumineuse en X et à ses lignes angulaires.",
    description:
      "La BMA Fighter 125 affiche un caractère immédiatement identifiable. Sa face avant sculptée, son éclairage LED en X et ses feux auxiliaires lui donnent une présence singulière, tandis que ses lignes tendues et son pare-brise haut dessinent une allure résolument aventureuse. Un scooter pensé pour se démarquer au quotidien.",
    heroKicker: "Best Moto Advanced",
    heroTheme: "carbon",
    featured: true,
    publicationStatus: "published",
    heroImage: "/images/fighter-125/fighter-cutout-quarter.png",
    heroImageAlt: "BMA Fighter 125, vue trois-quarts avant",
    gallery: [
      {
        src: "/images/fighter-125/fighter-cutout-quarter.png",
        alt: "BMA Fighter 125, vue trois-quarts avant",
        view: "three-quarter",
      },
      {
        src: "/images/fighter-125/fighter-cutout-front.png",
        alt: "BMA Fighter 125, vue frontale et signature lumineuse en X",
        view: "front",
      },
      {
        src: "/images/fighter-125/fighter-cutout-side.png",
        alt: "BMA Fighter 125, vue trois-quarts côté",
        view: "left",
      },
      {
        src: "/images/fighter-125/detail-signature.jpg",
        alt: "Détail de la face avant et de l’éclairage de la BMA Fighter 125",
        view: "lighting",
      },
      {
        src: "/images/fighter-125/detail-front-wheel.jpg",
        alt: "Roue avant, frein à disque et suspension de la BMA Fighter 125",
        view: "detail",
      },
      {
        src: "/images/fighter-125/detail-cockpit.jpg",
        alt: "Poste de conduite et pare-brise de la BMA Fighter 125",
        view: "detail",
      },
      {
        src: "/images/fighter-125/detail-dashboard.jpg",
        alt: "Écran TFT de la BMA Fighter 125",
        view: "dashboard",
      },
      {
        src: "/images/fighter-125/detail-x-light.jpg",
        alt: "Éclairage LED en X de la BMA Fighter 125",
        view: "lighting",
      },
      {
        src: "/images/fighter-125/detail-rear-light.jpg",
        alt: "Feu arrière LED de la BMA Fighter 125",
        view: "detail",
      },
      {
        src: "/images/fighter-125/detail-seat.jpg",
        alt: "Selle et porte-bagages arrière de la BMA Fighter 125",
        view: "detail",
      },
      {
        src: "/images/fighter-125/detail-windscreen.jpg",
        alt: "Pare-brise haut de la BMA Fighter 125",
        view: "detail",
      },
    ],
    // Les coloris diffusés sur les visuels promotionnels ne sont pas encore
    // confirmés officiellement : ils restent provisoires et ne sont pas affichés.
    colours: [
      {
        name: "Noir",
        image: "/images/fighter-125/fighter-01.jpg",
        status: "provisional",
      },
      {
        name: "Rouge",
        image: "/images/fighter-125/fighter-02.jpg",
        status: "provisional",
      },
      {
        name: "Or",
        image: "/images/fighter-125/fighter-03.jpg",
        status: "provisional",
      },
      {
        name: "Jaune",
        image: "/images/fighter-125/fighter-04.jpg",
        status: "provisional",
      },
    ],
    keyHighlights: [
      {
        label: "Cylindrée",
        value: { value: "125 cc", status: "approved" },
      },
      {
        label: "Catégorie",
        value: { value: "Scooter", status: "approved" },
      },
      {
        label: "Éclairage avant",
        value: { value: "Signature LED en X", status: "approved" },
      },
    ],
    specifications: [
      {
        id: "motorisation",
        items: [
          {
            label: "Cylindrée",
            value: { value: "125 cc", status: "approved" },
          },
          {
            label: "Type de moteur",
            value: { value: "4 temps", status: "provisional" },
          },
          {
            label: "Démarrage",
            value: { value: "Keyless", status: "provisional" },
          },
        ],
      },
      {
        id: "transmission",
        items: [
          {
            label: "Type de transmission",
            value: { value: "CVT", status: "provisional" },
          },
        ],
      },
      {
        id: "partie-cycle",
        items: [
          {
            label: "Roues",
            value: { value: "13 pouces", status: "provisional" },
          },
          {
            label: "Système de freinage",
            value: { value: "CBS", status: "provisional" },
          },
        ],
      },
      {
        id: "equipements",
        items: [
          {
            label: "Éclairage",
            value: { value: "Full LED", status: "provisional" },
          },
          {
            label: "Tableau de bord",
            value: { value: "Écran TFT", status: "provisional" },
          },
          {
            label: "Connectivité",
            value: { value: "Bluetooth / MP3 selon version", status: "provisional" },
          },
        ],
      },
    ],
    designDetails: [
      {
        title: "Signature lumineuse en X",
        description:
          "Un éclairage avant LED en X, complété par un phare central et deux feux auxiliaires intégrés à la face avant.",
        status: "approved",
      },
      {
        title: "Silhouette aventureuse",
        description:
          "Des lignes angulaires, une face avant sculptée et un pare-brise haut qui affirment le caractère de la Fighter.",
        status: "approved",
      },
      {
        title: "Partie-cycle apparente",
        description:
          "Roues en alliage noir, pneus larges, frein à disque avant et suspension arrière visible.",
        status: "approved",
      },
      {
        title: "Porte-bagages arrière",
        description:
          "Un porte-bagages arrière intégré prolonge la ligne de la selle et souligne l’allure aventureuse du modèle.",
        status: "approved",
      },
    ],
    technicalSheet: null,
    model3D: null,
    seo: {
      title: "BMA Fighter 125 Tunisie | Scooter 125 cc BMA Motos",
      description:
        "Découvrez la BMA Fighter 125 : silhouette aventureuse, signature lumineuse LED en X et fiche technique. Informations et contact auprès de BMA Motos en Tunisie.",
      ogImage: "/og/fighter-125.jpg",
    },
  },
  {
    id: "tdm-plus-125",
    slug: "tdm-plus-125",
    name: "BMA TDM+ 125",
    category: "Scooter",
    displacement: "125 cc",
    shortDescription:
      "Le scooter 125 cc de BMA Motos pour le quotidien : freinage double disque CBS, éclairage LED et port USB à charge rapide.",
    description:
      "Le BMA TDM+ 125 associe une silhouette urbaine à des équipements confirmés par BMA Motos : freinage à double disque avec système combiné CBS, éclairage LED, compteur digital et prise USB à charge rapide. Un scooter 125 cc pensé pour accompagner les trajets du quotidien.",
    heroKicker: "Le quotidien, en mieux",
    heroTheme: "paper",
    featured: false,
    publicationStatus: "published",
    heroImage: "/images/tdm-plus-125/tdm-cutout.png",
    heroImageAlt: "BMA TDM+ 125, vue trois-quarts",
    gallery: [
      {
        src: "/images/tdm-plus-125/tdm-cutout.png",
        alt: "BMA TDM+ 125, vue trois-quarts",
        view: "three-quarter",
      },
      {
        src: "/images/tdm-plus-125/detail-cbs.jpg",
        alt: "Détail du freinage CBS de la BMA TDM+ 125",
        view: "detail",
      },
      {
        src: "/images/tdm-plus-125/tdm-plus-125.jpg",
        alt: "Visuel de présentation officiel de la BMA TDM+ 125",
        view: "three-quarter",
      },
    ],
    colours: [],
    keyHighlights: [
      {
        label: "Cylindrée",
        value: { value: "125 cc", status: "approved" },
      },
      {
        label: "Freinage",
        value: { value: "Double disque CBS", status: "approved" },
      },
      {
        label: "Éclairage",
        value: { value: "LED", status: "approved" },
      },
      {
        label: "Tableau de bord",
        value: { value: "Compteur digital", status: "approved" },
      },
    ],
    specifications: [
      {
        id: "motorisation",
        items: [
          {
            label: "Cylindrée",
            value: { value: "125 cc", status: "approved" },
          },
        ],
      },
      {
        id: "partie-cycle",
        items: [
          {
            label: "Frein avant",
            value: { value: "Disque", status: "approved" },
          },
          {
            label: "Frein arrière",
            value: { value: "Disque", status: "approved" },
          },
          {
            label: "Système de freinage",
            value: { value: "CBS — système de freinage combiné", status: "approved" },
          },
        ],
      },
      {
        id: "equipements",
        items: [
          {
            label: "Éclairage",
            value: { value: "LED", status: "approved" },
          },
          {
            label: "Tableau de bord",
            value: { value: "Compteur digital", status: "approved" },
          },
          {
            label: "Port USB",
            value: { value: "Charge rapide", status: "approved" },
          },
        ],
      },
    ],
    designDetails: [
      {
        title: "Freinage double disque CBS",
        description:
          "Un freinage à double disque associé au système combiné CBS, pour davantage de sérénité au quotidien.",
        status: "approved",
      },
      {
        title: "Éclairage LED",
        description:
          "Un éclairage LED pour une meilleure visibilité sur la route.",
        status: "approved",
      },
      {
        title: "Compteur digital",
        description:
          "Les informations essentielles de conduite réunies sur un compteur digital lisible.",
        status: "approved",
      },
      {
        title: "Port USB à charge rapide",
        description:
          "Une prise USB à charge rapide pour recharger vos appareils pendant vos trajets.",
        status: "approved",
      },
    ],
    technicalSheet: null,
    model3D: null,
    seo: {
      title: "BMA TDM+ 125 Tunisie | Scooter 125 cc BMA Motos",
      description:
        "Découvrez le BMA TDM+ 125 : freinage double disque CBS, éclairage LED, compteur digital et port USB à charge rapide. Informations auprès de BMA Motos en Tunisie.",
      ogImage: "/og/tdm-plus-125.jpg",
    },
    sources: [
      {
        label: "BMA Motos — équipements du TDM+",
        url: "https://www.facebook.com/permalink.php?story_fbid=pfbid02s1e5SFAQK5RGPd8fPZAKZSdfHsBWJE8bzBG5Y1icAVodcpdqrggYC2ZZUckKQ6hol&id=61575947168283",
      },
      {
        label: "BMA Motos — présentation du freinage CBS",
        url: "https://www.facebook.com/61575947168283/posts/bma-tdm-prenez-la-route-avec-style-envie-dallier-%C3%A9l%C3%A9gance-confort-et-s%C3%A9curit%C3%A9-d%C3%A9/122193859238864905/",
      },
    ],
  },
];

// Validation runtime : le build échoue si une entrée produit est mal formée.
export const motorcycles: Motorcycle[] = rawMotorcycles.map((motorcycle) =>
  motorcycleSchema.parse(motorcycle),
);
