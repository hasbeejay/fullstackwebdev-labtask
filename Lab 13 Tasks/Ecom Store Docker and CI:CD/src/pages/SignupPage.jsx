import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell';
import {
  ArrowRightIcon,
  CheckIcon,
  LockIcon,
  MailIcon,
} from '../components/Icons';
import { useStore } from '../context/StoreContext';

export default function SignupPage() {
  const { signup, user } = useStore();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setError('');

    if (firstName.trim().length < 2 || lastName.trim().length < 2) {
      setError('Please enter your first and last name.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Your password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (!terms) {
      setError('Please accept the terms and privacy policy to continue.');
      return;
    }

    setSubmitting(true);
    try {
      await signup({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
      });
      navigate('/', { replace: true });
    } catch (signupError) {
      setError(
        signupError?.message || 'Could not create your account. Please try again.',
      );
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      variant="signup"
      emojis={['🪴', '🧶', '☕']}
      kicker="Join the club"
      title="Create your account"
      subtitle="Save your picks, check out faster and get early access to new drops."
      asideTitle="Small-batch finds, made personal."
      asideText="A calmer way to shop for the things you actually use every day — tested, trusted and delivered with care."
      perks={[
        'Save your bag and wishlist across visits',
        'One-step checkout with saved details',
        'Members-only offers and early drops',
      ]}
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="form-grid form-grid--tight">
          <div className="field">
            <label htmlFor="first" className="field-label">
              First name
            </label>
            <input
              id="first"
              name="first"
              type="text"
              className="input"
              placeholder="Haseeb"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              autoComplete="given-name"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="last" className="field-label">
              Last name
            </label>
            <input
              id="last"
              name="last"
              type="text"
              className="input"
              placeholder="Jalil"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              autoComplete="family-name"
              required
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="signup-email" className="field-label">
            Email address
          </label>
          <div className="input-wrap">
            <MailIcon size={17} className="input-icon" />
            <input
              id="signup-email"
              name="email"
              type="email"
              className="input input--icon"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className="form-grid form-grid--tight">
          <div className="field">
            <label htmlFor="signup-password" className="field-label">
              Password
            </label>
            <div className="input-wrap">
              <LockIcon size={17} className="input-icon" />
              <input
                id="signup-password"
                name="password"
                type="password"
                className="input input--icon"
                placeholder="Min. 8 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                autoComplete="new-password"
                required
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="confirm" className="field-label">
              Confirm password
            </label>
            <div className="input-wrap">
              <LockIcon size={17} className="input-icon" />
              <input
                id="confirm"
                name="confirm"
                type="password"
                className="input input--icon"
                placeholder="Repeat password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                minLength={8}
                autoComplete="new-password"
                required
              />
            </div>
          </div>
        </div>

        <label className="checkbox checkbox--terms">
          <input
            type="checkbox"
            checked={terms}
            onChange={(event) => setTerms(event.target.checked)}
            required
          />
          <span className="checkbox-box" aria-hidden="true">
            <CheckIcon size={12} />
          </span>
          <span>
            I agree to the <strong>terms of service</strong> and{' '}
            <strong>privacy policy</strong>.
          </span>
        </label>

        <button
          type="submit"
          className="btn btn-primary btn-lg btn-block"
          disabled={submitting}
        >
          {submitting ? (
            'Creating account…'
          ) : (
            <>
              Create account <ArrowRightIcon size={18} />
            </>
          )}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthShell>
  );
}
