import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = () => {
    const errs = {};
    if (!formData.email.trim()) {
      errs.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Enter a valid email address';
    }
    if (!formData.password) {
      errs.password = 'Password is required';
    }
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setIsLoading(true);
    setServerError('');

    try {
      await login({ email: formData.email.trim(), password: formData.password });
      toast.success('Signed in to TrackHire');
      navigate('/dashboard');
    } catch (err) {
      const message =
        err.response?.data?.message || 'Unable to sign in. Please check your credentials.';
      setServerError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Left column: Value overview */}
        <section className="bg-slate-900 dark:bg-slate-900/90 dark:border dark:border-slate-800 text-slate-100 rounded-xl p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <p className="text-sm font-medium text-blue-400 mb-3">Job &amp; Internship Pipeline</p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight [text-wrap:balance]">
              Keep every application, interview, and follow-up in one place.
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-md">
              Replace scattered spreadsheets with structured stage tracking, automatic status
              history timelines, and clear response-rate analytics.
            </p>
          </div>

          <dl className="mt-10 pt-8 border-t border-slate-800 grid grid-cols-3 gap-6">
            <div>
              <dt className="text-xs text-slate-400">Pipeline stages</dt>
              <dd className="mt-1 text-xl font-semibold text-white font-mono tabular-nums">6</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">History trail</dt>
              <dd className="mt-1 text-xl font-semibold text-white">Auto</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Follow-up window</dt>
              <dd className="mt-1 text-xl font-semibold text-white font-mono tabular-nums">3 days</dd>
            </div>
          </dl>
        </section>

        {/* Right column: Sign in form */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 sm:p-10 flex flex-col justify-center transition-colors">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Sign in
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Access your TrackHire workspace and active pipeline.
          </p>

          {serverError && (
            <div
              role="alert"
              className="mt-5 px-4 py-3 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 ${
                  fieldErrors.email
                    ? 'border-red-400 dark:border-red-500'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                className={`w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 ${
                  fieldErrors.password
                    ? 'border-red-400 dark:border-red-500'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
              />
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-400">
            New to TrackHire?{' '}
            <Link
              to="/register"
              className="font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
            >
              Create an account
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
};

export default LoginPage;