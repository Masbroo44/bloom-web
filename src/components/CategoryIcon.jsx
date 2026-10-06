import { categoryOf } from '../lib/categories.js';

// Icône vectorielle d'une catégorie, rendue en trait (currentColor par défaut).
export default function CategoryIcon({ cat, size = 20, color, strokeWidth = 2, title }) {
  const meta = categoryOf(cat);
  if (!meta) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color ?? 'currentColor'}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : 'presentation'}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}
      <path d={meta.icon} />
    </svg>
  );
}
