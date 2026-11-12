// Badge Pousse (composant Figma « Badge Pousse », 56 px) : la mascotte n'apparaît
// qu'en petit badge, là où la maquette la montre (confirmations W12 / W13).
// Décoratif : le message est porté par le titre à côté.

export default function BadgePousse({ pose = 'bravo', halo = false }) {
  return (
    <span className={`badge-pousse ${halo ? 'badge-pousse--halo' : ''}`} aria-hidden="true">
      <span className="badge-pousse__rond">
        <img src={`/assets/v5/pousse/pousse-${pose}.png`} alt="" />
      </span>
    </span>
  );
}
