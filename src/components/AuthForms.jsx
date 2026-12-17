import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CircleAlert, Eye, EyeOff, Globe, Lock, Mail, MailCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { prepareGoogleSignIn } from '../services/authService';
import { EMAIL_RE } from '../utils/helpers';
import { Spinner } from './ui/Controls';

export function Field({ label, icon: Icon, error, type = 'text', id, ...props }) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-fg">
        {label}
      </label>
      <div
        className={`flex items-center gap-2.5 rounded-xl border bg-surface px-3 transition-[border-color,box-shadow] focus-within:ring-4 ${
          error ? 'border-red-500/60 focus-within:ring-red-500/10' : 'border-line focus-within:border-accent/60 focus-within:ring-accent/10'
        }`}
      >
        {Icon && <Icon size={16} className="shrink-0 text-subtle" />}
        <input
          id={id}
          type={isPassword && show ? 'text' : type}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-11 w-full min-w-0 bg-transparent text-sm text-fg outline-none placeholder:text-subtle"
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Hide password' : 'Show password'}
            className="shrink-0 text-subtle hover:text-fg"
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${id}-error`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-1.5 text-xs text-red-600 dark:text-red-400"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function SubmitButton({ loading, children }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-70"
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

function FormError({ message }) {
  if (!message) return null;
  return (
    <div className="flex items-center gap-2 rounded-xl border border-red-500/25 bg-red-500/5 px-3 py-2.5 text-[13px] text-red-600 dark:text-red-400">
      <CircleAlert size={15} className="shrink-0" />
      {message}
    </div>
  );
}

export function GoogleButton({ onSuccess }) {
  const { loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    prepareGoogleSignIn()
      .then(() => {
        if (active) setGoogleReady(true);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Google sign-in could not be initialized.');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-2">
      <FormError message={error} />
      <button
        type="button"
        disabled={loading || !googleReady}
        onClick={async () => {
          setLoading(true);
          setError('');
          try {
            await loginWithGoogle();
            onSuccess?.();
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Google sign-in failed.');
          } finally {
            setLoading(false);
          }
        }}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-line bg-surface text-sm font-medium text-fg transition-colors hover:bg-surface-2 disabled:opacity-70"
      >
        {loading || !googleReady ? <Spinner className="text-muted" /> : <Globe size={17} className="text-muted" />}
        {loading ? 'Connecting to Google…' : googleReady ? 'Continue with Google' : 'Loading Google…'}
      </button>
    </div>
  );
}

export function Divider() {
  return (
    <div className="my-5 flex items-center gap-3 text-xs text-subtle">
      <span className="h-px flex-1 bg-line" />
      or
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function LoginForm({ onSuccess, onSwitch }) {
  const { login } = useAuth();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!values.email) er.email = 'Email is required';
    else if (!EMAIL_RE.test(values.email)) er.email = 'Enter a valid email address';
    if (!values.password) er.password = 'Password is required';
    else if (values.password.length < 6) er.password = 'Password must be at least 6 characters';
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    setFormError('');
    try {
      await login(values);
      onSuccess?.();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <GoogleButton onSuccess={onSuccess} />
      <Divider />
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormError message={formError} />
        <Field id="login-email" label="Email" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" value={values.email} onChange={set('email')} error={errors.email} />
        <div>
          <Field id="login-password" label="Password" icon={Lock} type="password" autoComplete="current-password" placeholder="••••••••" value={values.password} onChange={set('password')} error={errors.password} />
          <div className="mt-2 flex justify-end">
            <button type="button" onClick={() => onSwitch('forgot')} className="text-xs font-medium text-accent hover:underline">
              Forgot password?
            </button>
          </div>
        </div>
        <SubmitButton loading={loading}>{loading ? 'Signing in…' : 'Sign in'}</SubmitButton>
      </form>
      <p className="mt-5 text-center text-[13px] text-muted">
        Don’t have an account?{' '}
        <button onClick={() => onSwitch('signup')} className="font-medium text-accent hover:underline">
          Sign up
        </button>
      </p>
    </div>
  );
}

function strength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

export function SignupForm({ onSuccess, onSwitch }) {
  const { signup } = useAuth();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const score = strength(values.password);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!values.name.trim()) er.name = 'Name is required';
    if (!values.email) er.email = 'Email is required';
    else if (!EMAIL_RE.test(values.email)) er.email = 'Enter a valid email address';
    if (values.password.length < 6) er.password = 'Password must be at least 6 characters';
    if (values.confirm !== values.password) er.confirm = 'Passwords do not match';
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    setFormError('');
    try {
      await signup(values);
      onSuccess?.();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['bg-red-500', 'bg-red-500', 'bg-amber-500', 'bg-emerald-500', 'bg-emerald-500'];

  return (
    <div>
      <GoogleButton onSuccess={onSuccess} />
      <Divider />
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormError message={formError} />
        <Field id="signup-name" label="Full name" icon={User} autoComplete="name" placeholder="Alex Morgan" value={values.name} onChange={set('name')} error={errors.name} />
        <Field id="signup-email" label="Email" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" value={values.email} onChange={set('email')} error={errors.email} />
        <div>
          <Field id="signup-password" label="Password" icon={Lock} type="password" autoComplete="new-password" placeholder="At least 6 characters" value={values.password} onChange={set('password')} error={errors.password} />
          {values.password && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex flex-1 gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < score ? colors[score] : 'bg-line'}`} />
                ))}
              </div>
              <span className="w-14 text-right text-[11px] text-subtle">{labels[score]}</span>
            </div>
          )}
        </div>
        <Field id="signup-confirm" label="Confirm password" icon={Lock} type="password" autoComplete="new-password" placeholder="Repeat password" value={values.confirm} onChange={set('confirm')} error={errors.confirm} />
        <SubmitButton loading={loading}>{loading ? 'Creating account…' : 'Create account'}</SubmitButton>
      </form>
      <p className="mt-5 text-center text-[13px] text-muted">
        Already have an account?{' '}
        <button onClick={() => onSwitch('login')} className="font-medium text-accent hover:underline">
          Sign in
        </button>
      </p>
    </div>
  );
}

export function ForgotPasswordForm({ onSwitch }) {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email)) return setError(email ? 'Enter a valid email address' : 'Email is required');
    setError('');
    setLoading(true);
    await requestPasswordReset(email);
    setLoading(false);
    setSent(true);
  };

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-500">
          <MailCheck size={22} />
        </div>
        <p className="mt-4 text-sm font-medium text-fg">Check your inbox</p>
        <p className="mt-1 text-[13px] text-muted">
          If an account exists for <span className="font-medium text-fg">{email}</span>, we’ve sent a reset link.
        </p>
        <button onClick={() => onSwitch('login')} className="mt-6 h-11 w-full rounded-xl border border-line text-sm font-medium hover:bg-surface-2">
          Back to sign in
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field id="forgot-email" label="Email" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} error={error} />
      <SubmitButton loading={loading}>{loading ? 'Sending link…' : 'Send reset link'}</SubmitButton>
      <p className="text-center text-[13px] text-muted">
        Remembered it?{' '}
        <button type="button" onClick={() => onSwitch('login')} className="font-medium text-accent hover:underline">
          Back to sign in
        </button>
      </p>
    </form>
  );
}
