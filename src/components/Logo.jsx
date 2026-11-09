// Logo BLOOM — assets V2 (references/assets-v2/logo/), vectorisés depuis le
// bitmap Figma. Logo toujours en NOIR (jamais en orange). L'orange reste un
// accent ponctuel, jamais pour du texte ni le logo.
// - « Wordmark » : le mot « Bloom » (en-tête)
// - « BMark »    : la lettre B seule (pied de page, favicon de marque)

const BASE = import.meta.env.BASE_URL;

export function BMark({ size = 32, className = '', alt = 'Bloom' }) {
  return (
    <img
      src={`${BASE}assets/v2/logo/bloom-b-recherche.svg`}
      alt={alt}
      className={className}
      style={{ height: size, width: 'auto', objectFit: 'contain' }}
    />
  );
}

export function Wordmark({ height = 30, className = '', alt = 'Bloom' }) {
  return (
    <img
      src={`${BASE}assets/v2/logo/bloom-logo-noir.svg`}
      alt={alt}
      className={className}
      style={{ height, width: 'auto', objectFit: 'contain' }}
    />
  );
}
