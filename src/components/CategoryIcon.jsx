import { categoryOf } from '../lib/categories.js';

const BASE = import.meta.env.BASE_URL;

// Icône de catégorie = vraie icône du pack V2 (references/assets-v2/icons),
// recolorée via un masque CSS pour pouvoir l'afficher en blanc sur une pastille
// colorée comme en vert sur fond blanc. Le masque conserve la forme exacte.
export default function CategoryIcon({ cat, size = 20, color = 'currentColor', title }) {
  const meta = categoryOf(cat);
  if (!meta) return null;
  const url = `${BASE}assets/v2/icons/${meta.iconFile}`;
  return (
    <span
      role={title ? 'img' : 'presentation'}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        flexShrink: 0,
        backgroundColor: color,
        WebkitMaskImage: `url(${url})`,
        maskImage: `url(${url})`,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
      }}
    />
  );
}
