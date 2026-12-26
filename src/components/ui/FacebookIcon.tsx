interface FacebookIconProps {
  size?: number;
  className?: string;
}

/** Icône Facebook (les icônes de marque ne sont plus fournies par lucide-react). */
export default function FacebookIcon({ size = 16, className }: FacebookIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M13.5 21v-7.4h2.5l.4-2.9h-2.9V8.85c0-.84.23-1.41 1.44-1.41h1.54V4.84c-.27-.04-1.18-.11-2.25-.11-2.23 0-3.75 1.36-3.75 3.85v2.12H8v2.9h2.48V21h3.02Z" />
    </svg>
  );
}
