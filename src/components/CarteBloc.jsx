import MapView from './MapView.jsx';
import './carte.css';

// Bloc Figma « Carte OpenFreeMap adoucie » : carte arrondie, voile crème léger
// par-dessus le fond. Si le fournisseur de carte ne répond pas, un message
// remplace la carte et la page reste utilisable.

export default function CarteBloc({ erreur, className = '', ...props }) {
  return (
    <div className={`carte-bloc ${className}`}>
      {erreur ? (
        <div className="carte-bloc__erreur givree" role="status">
          <p className="givree__titre">Carte momentanément indisponible</p>
          <p className="givree__texte">{erreur} La liste des lieux reste utilisable.</p>
        </div>
      ) : (
        <>
          <MapView {...props} />
          <div className="carte-bloc__voile" aria-hidden="true" />
        </>
      )}
    </div>
  );
}
