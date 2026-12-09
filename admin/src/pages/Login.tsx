import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const PRODUCT = import.meta.env.VITE_APP_NAME ?? 'VeraPay';
const IS_ADMIN = import.meta.env.VITE_APP_ROLE === 'admin';

const PITCH = IS_ADMIN
  ? {
      body: 'Approve merchants, watch the device fleet and reconcile every settlement across the network.',
      points: [
        'Merchant approvals that issue the VPM ID',
        'A device registry with suspend and replace',
        'Commission, fees and Selcom reconciliation',
      ],
    }
  : {
      body: 'Sales, settlements and SoundBox devices in one place. Every payment carries a unique reference, and every settlement is reconciled before it is marked paid.',
      points: [
        'Tap payments reconciled to the shilling',
        'Commission and fees shown before payout',
        'Devices you can suspend in one click',
      ],
    };

export default function Login() {
  const { session, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (session) return <Navigate to={from} replace />;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signIn(email, password);
      navigate(from, { replace: true });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not sign in.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <aside className="login__aside">
        <div className="login__brand">
          <span className="logo-mark" aria-hidden="true">
            V
          </span>
          <span>
            Vera<b>Pay</b>
          </span>
        </div>

        <div className="login__pitch">
          <h2>{PRODUCT}</h2>
          <p>{PITCH.body}</p>
          <ul>
            {PITCH.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>

        <span className="login__foot">verapay.co.tz</span>
      </aside>

      <section className="login__panel">
        <form className="login__card" onSubmit={onSubmit} noValidate>
          <h1>Sign in</h1>
          <p className="login__sub">Use your {PRODUCT.toLowerCase()} account.</p>

          {error ? (
            <p className="alert" role="alert">
              {error}
            </p>
          ) : null}

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              placeholder="you@company.co.tz"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>

          <p className="login__hint">
            Demo mode: any email address and any password of 4+ characters. Real
            authentication lands with the API.
          </p>
        </form>
      </section>
    </div>
  );
}
