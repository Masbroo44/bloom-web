import { useEffect, useRef } from 'react';
import {
  Chart,
  BarController,
  BarElement,
  DoughnutController,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';

// On n'enregistre que les éléments utilisés (barres + anneaux) pour rester léger.
Chart.register(
  BarController,
  BarElement,
  DoughnutController,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
);

Chart.defaults.font.family = "'Belleza', system-ui, sans-serif";
Chart.defaults.color = '#3f5b52';

// Une « figure » = un graphique + sa question citoyenne + l'action possible.
// Les données viennent de stats.json (calculées depuis les fichiers sources).
export default function ChartFigure({ question, action, caption, type, data, options, height = 280 }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    const chart = new Chart(canvasRef.current, {
      type,
      data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        ...options,
      },
    });
    chartRef.current = chart;
    return () => chart.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, data, options]);

  return (
    <figure className="chartfig">
      <h3 className="chartfig__q">{question}</h3>
      <div className="chartfig__canvas" style={{ height }}>
        <canvas ref={canvasRef} />
      </div>
      {caption ? <figcaption className="chartfig__cap">{caption}</figcaption> : null}
      {action ? (
        <p className="chartfig__action">
          <span aria-hidden="true">→ </span>
          {action}
        </p>
      ) : null}
    </figure>
  );
}
