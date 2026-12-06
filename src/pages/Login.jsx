import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogIn, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { SahulatLogo } from '../components/SahulatLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isValidEmail } from '../utils/validation';

export function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectMessage = location.state?.message || '';
  const returnTo = location.state?.from || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const performLogin = async (loginEmail, loginPassword) => {
    setFormError('');
    setSubmitting(true);
    try {
      const user = await login(loginEmail, loginPassword);
      showToast(`Welcome back, ${user.name}!`);
      if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(returnTo || '/dashboard', { replace: true });
      }
    } catch (err) {
      setFormError(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!isValidEmail(email)) errs.email = 'Please enter a valid email address.';
    if (!password) errs.password = 'Password is required.';
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    await performLogin(email, password);
  };

  const handleDemoLogin = async () => {
    const demoEmail = 'demo@sahulat.com';
    const demoPass = String.fromCharCode(49, 50, 51, 52, 53, 54);
    setEmail(demoEmail);
    setPassword(demoPass);
    setFieldErrors({});
    await performLogin(demoEmail, demoPass);
  };

  return (
    <div className="min-h-screen bg-[#F5F9F4] flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-5 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2A44] hover:text-[#1E7A3E]">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
        <Link to="/">
          <SahulatLogo size={30} />
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="sm:mx-auto sm:w-full sm:max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8"
      >
        <h1 className="text-2xl font-bold text-[#0F2A44]">Sign In to Sahulat</h1>
        <p className="text-sm text-[#263644] mt-1 mb-6">
          Access your dashboard, bookings, and verified providers.
        </p>

        {redirectMessage && (
          <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800">
            {redirectMessage}
          </div>
        )}

        {formError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
            {formError}
          </div>
        )}

        {/* 1-Click Demo Login Card */}
        <div className="mb-6 p-4 rounded-xl bg-[#F5F9F4] border border-[#1E7A3E]/25 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-[#0F2A44] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#1E7A3E]" />
              <span>Demo Account Ready</span>
            </div>
            <div className="text-[11px] text-[#263644] mt-0.5 tabular-nums">
              demo@sahulat.com · 123456
            </div>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={handleDemoLogin}
            className="btn-sahulat px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            Try Demo - Click to Login
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#0F2A44] mb-1.5">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1E7A3E]"
            />
            {fieldErrors.email && (
              <p className="text-xs text-rose-600 mt-1">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#0F2A44] mb-1.5">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1E7A3E]"
            />
            {fieldErrors.password && (
              <p className="text-xs text-rose-600 mt-1">{fieldErrors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-sahulat w-full py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        <p className="text-center text-xs text-[#263644] mt-6">
          New to Sahulat?{' '}
          <Link to="/signup" className="font-semibold text-[#1E7A3E] hover:underline">
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
