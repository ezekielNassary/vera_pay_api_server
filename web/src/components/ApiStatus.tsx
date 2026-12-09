import { useEffect, useState } from 'react';
import { API_BASE } from '../config';

type State = 'checking' | 'up' | 'down';

const LABELS: Record<State, string> = {
  checking: 'API status: checking',
  up: 'API online',
  down: 'API unreachable',
};

/**
 * Small honesty check on the marketing site: if the API host is configured at
 * build time, report whether it is actually answering. Hidden entirely when
 * VITE_API_BASE_URL is unset, so local previews do not show a false alarm.
 */
export default function ApiStatus() {
  const [state, setState] = useState<State>('checking');

  useEffect(() => {
    if (!API_BASE) return;

    let cancelled = false;

    const check = async () => {
      try {
        const response = await fetch(`${API_BASE}/health/ready`, { cache: 'no-store' });
        const body = (await response.json()) as { status?: string };
        if (!cancelled) setState(response.ok && body.status === 'ok' ? 'up' : 'down');
      } catch {
        if (!cancelled) setState('down');
      }
    };

    void check();
    const timer = window.setInterval(check, 60000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  if (!API_BASE) return null;

  return (
    <a
      className={`status-pill status-pill--${state}`}
      href={`${API_BASE}/health/ready`}
      target="_blank"
      rel="noreferrer noopener"
    >
      <span className="status-pill__dot" aria-hidden="true" />
      {LABELS[state]}
    </a>
  );
}
