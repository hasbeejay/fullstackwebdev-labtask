import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell';
import {
  ArrowRightIcon,
  CheckIcon,
  LockIcon,
  MailIcon,
} from '../components/Icons';
import { useStore } from '../context/StoreContext';

const DEMO_EMAIL = 'demo@marketplace.test';
const DEMO_PASSWORD = 'password123';

export default function LoginPage() {
  const { login, user, notify } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const demo = import.meta.env.VITE_PUBLIC_DEMO === 'true';
  const [email, setEmail] = useState(demo ? DEMO_EMAIL : '');
  const [password, setPassword] = useState(demo ? DEMO_PASSWORD : '');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setError('');

    const cleanEmail = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Your password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await login(cleanEmail, password);
      navigate(from, { replace: true });
    } catch (loginError) {
      setError(loginError?.message || 'Could not log you in. Please try again.');
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError('');
  };

  return (
    <AuthShell
      variant="login"
      emojis={['🎧', '🎒', '⌚']}
      kicker="Welcome back"
      title="Log in to your account"
      subtitle="Pick up your bag, saved items and reviews right where you left them."
      asideTitle="Good to see you again."
      asideText="Your bag is saved automatically and your reviews stay linked to your account."
      perks={[
        'Your bag is waiting right where you left it',
        'Faster checkout with saved details',
        'Be first in line for new drops',
      ]}
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="field">
          <label htmlFor="login-email" className="field-label">
            Email address
          </label>
          <div className="input-wrap">
            <MailIcon size={17} className="input-icon" />
            <input
              id="login-email"
              name="email"
              readOnly={demo} type="email"
              className="input input--icon"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="login-password" className="field-label">
            Password
          </label>
          <div className="input-wrap">
            <LockIcon size={17} className="input-icon" />
            <input
              id="login-password"
              name="password"
              readOnly={demo} type="password"
              className="input input--icon"
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              autoComplete="current-password"
              required
            />
          </div>
        </div>

        <div className="auth-row">
          <label className="checkbox">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
            />
            <span className="checkbox-box" aria-hidden="true">
              <CheckIcon size={12} />
            </span>
            <span>Keep me signed in</span>
          </label>
          <button
            type="button"
            className="text-btn"
            onClick={() =>
              notify(
                'Password reset is not part of this lab demo — use the demo login below.',
                'info',
              )
            }
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg btn-block"
          disabled={submitting}
        >
          {submitting ? (
            'Signing in…'
          ) : (
            <>
              Log in <ArrowRightIcon size={18} />
            </>
          )}
        </button>
      </form>

      <div className="demo-hint">
        <div className="demo-hint-copy">
          <strong>Just exploring?</strong>
          <span>
            Use the seeded demo account:
            <code>{DEMO_EMAIL}</code> / <code>{DEMO_PASSWORD}</code>
          </span>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={fillDemo}
        >
          Fill demo login
        </button>
      </div>

      <p className="auth-switch">
        {demo ? 'Shared lab account. Use the prefilled credentials.' : <>New to the marketplace? <Link to="/signup">Create an account</Link></>}
      </p>
    </AuthShell>
  );
}
