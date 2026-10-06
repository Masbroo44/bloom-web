// Logo BLOOM à partir des VRAIS assets extraits de la charte (id_logo.png).
// - « mark »     : la lettre B seule (extraite sans modifier sa forme)
// - « wordmark » : le mot « Bloom » (extrait de la même image)
// Aucun redessin : ce sont les fichiers d'origine, détourés.

const BASE = import.meta.env.BASE_URL;

export function BMark({ size = 32, className = '', alt = 'Bloom' }) {
  return (
    <img
      src={`${BASE}assets/logo/bloom-b-glyph.png`}
      width={size}
      height={size}
      alt={alt}
      className={className}
      style={{ objectFit: 'contain', height: size, width: 'auto' }}
    />
  );
}

export function Wordmark({ height = 28, className = '', alt = 'Bloom' }) {
  return (
    <img
      src={`${BASE}assets/logo/bloom-wordmark.png`}
      alt={alt}
      className={className}
      style={{ height, width: 'auto', objectFit: 'contain' }}
    />
  );
}
