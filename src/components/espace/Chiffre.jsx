// Carte « chiffre » des tableaux de bord (W18) : un libellé, un nombre, une précision.
export default function Chiffre({ label, valeur, precision = '' }) {
  return (
    <div className="chiffre">
      <p className="chiffre__label">{label}</p>
      <p className="chiffre__valeur">{valeur}</p>
      {precision ? <p className="chiffre__precision">{precision}</p> : null}
    </div>
  );
}
