"use client";

import { Html } from "@react-three/drei";
import { assemblyComponents } from "@/config/assembly";

interface TechnicalAnnotationsProps {
  /** Numéro de chapitre actif (1 à 7). */
  phaseNumber: number;
  /** Affiche les annotations (masquées sur mobile et si le modèle ne les expose pas). */
  enabled?: boolean;
}

/**
 * Annotations techniques ancrées sur le modèle 3D (`Html` de drei).
 * Seuls les composants du chapitre actif marqués `annotate` sont affichés.
 */
export default function TechnicalAnnotations({ phaseNumber, enabled = true }: TechnicalAnnotationsProps) {
  if (!enabled) return null;
  const items = assemblyComponents.filter(
    (component) => component.phase === phaseNumber && component.annotate,
  );
  if (items.length === 0) return null;

  return (
    <group name="technical_annotations">
      {items.map((item) => (
        <Html
          key={item.id}
          position={item.anchor}
          zIndexRange={[20, 0]}
          className="hidden lg:block"
          style={{ pointerEvents: "none" }}
        >
          <div className="annotation">
            <span className="annotation-dot" aria-hidden="true" />
            <span className="annotation-line" aria-hidden="true" />
            <span className="annotation-label">{item.label}</span>
          </div>
        </Html>
      ))}
    </group>
  );
}
