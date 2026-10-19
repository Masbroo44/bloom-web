import { useEffect, useState } from 'react';
import { listActivities, fetchActivity } from './activitiesService.js';

// Hooks de chargement qui exposent explicitement les états
// chargement / erreur / vide / prêt, pour que l'UI les gère dès maintenant
// (même si la source est locale aujourd'hui et instantanée).

export function useActivities() {
  const [state, setState] = useState({ status: 'loading', data: [], error: null });
  useEffect(() => {
    let alive = true;
    listActivities().then(
      (data) =>
        alive &&
        setState({ status: data.length ? 'ready' : 'empty', data, error: null }),
      (err) => alive && setState({ status: 'error', data: [], error: err.message }),
    );
    return () => {
      alive = false;
    };
  }, []);
  return state;
}

export function useActivity(id) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  useEffect(() => {
    let alive = true;
    setState({ status: 'loading', data: null, error: null });
    fetchActivity(id).then(
      (data) =>
        alive &&
        setState({ status: data ? 'ready' : 'notfound', data, error: null }),
      (err) => alive && setState({ status: 'error', data: null, error: err.message }),
    );
    return () => {
      alive = false;
    };
  }, [id]);
  return state;
}
