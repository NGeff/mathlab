import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import { authService } from '../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Email is required');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await authService.forgotPassword({ email });
      setSent(true);
    } catch (err) {
      if (err.response?.status === 429) {
        const match = err.response?.data?.message?.match(/(\d+) seconds/);
        if (match) {
          const seconds = parseInt(match[1]);
          setCooldown(seconds);
          const interval = setInterval(() => {
            setCooldown((prev) => {
              if (prev <= 1) {
                clearInterval(interval);
                return 0;
              }
              return prev - 1;
            });
          }, 1000);
        }
        setError(err.response?.data?.message || 'Please wait before trying again');
      } else {
        setError(err.response?.data?.message || 'Something went wrong');
      }
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md text-center animate-fade-in">
          <div className="card p-8 shadow-xl">
            <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg animate-scale-in">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Check your email</h1>
            <p className="text-slate-600 mb-6 leading-relaxed">
              If an account exists with <strong className="text-slate-900">{email}</strong>, you will receive a password reset link shortly.
            </p>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Don't see it? Check your spam folder or try again in a few minutes.
            </p>
            <Link to="/login" className="btn-primary w-full group">
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              Back to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-6 group">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:scale-110 transition-transform duration-300">
              <span className="text-white font-bold text-2xl">M</span>
            </div>
            <span className="font-bold text-3xl text-slate-900 group-hover:text-indigo-600 transition-colors">MathLab</span>
          </Link>
          <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Forgot your password?</h1>
          <p className="text-slate-600 leading-relaxed">Enter your email and we'll send you a reset link</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-8 space-y-6 shadow-xl">
          {error && (
            <div className="p-4 bg-red-50 border-2 border-red-200 rounded-xl flex items-center gap-3 text-red-700 animate-slide-down">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-semibold">{error}</span>
            </div>
          )}

          <div>
            <label className="label font-bold text-slate-700">Email address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                className="input pl-12 hover:border-slate-400"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-primary w-full group" 
            disabled={loading || cooldown > 0}
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Sending...</span>
              </>
            ) : cooldown > 0 ? (
              `Wait ${cooldown}s`
            ) : (
              <>
                <Mail className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                Send reset link
              </>
            )}
          </button>

          <Link to="/login" className="flex items-center justify-center gap-2 text-sm text-slate-600 hover:text-slate-900 font-semibold transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to login
          </Link>
        </form>
      </div>
    </div>
  );
}
