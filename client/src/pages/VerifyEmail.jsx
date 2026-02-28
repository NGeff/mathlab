import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';
import { authService } from '../services/api';
import toast from 'react-hot-toast';

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;

  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (!email) {
      navigate('/register');
    }
  }, [email, navigate]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index, value) => {
    if (value && !/^\d$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    setError('');

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (value && index === 5) {
      const fullCode = newCode.join('');
      if (fullCode.length === 6) {
        handleVerify(fullCode);
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    
    if (/^\d+$/.test(pastedData)) {
      const newCode = pastedData.split('').concat(Array(6).fill('')).slice(0, 6);
      setCode(newCode);
      
      if (pastedData.length === 6) {
        handleVerify(pastedData);
      } else {
        inputRefs.current[pastedData.length]?.focus();
      }
    }
  };

  const handleVerify = async (verificationCode) => {
    setLoading(true);
    setError('');

    try {
      await authService.verifyEmail({ email, code: verificationCode });
      setSuccess(true);
      toast.success('Email verified successfully!');
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err) {
      const message = err.response?.data?.message || 'Verification failed';
      setError(message);
      setCode(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;

    setResending(true);
    setError('');

    try {
      await authService.resendCode({ email });
      toast.success('New code sent to your email!');
      setCountdown(60);
      setCode(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to resend code';
      setError(message);
    } finally {
      setResending(false);
    }
  };

  if (!email) return null;

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-6 group">
            <span className="font-bold text-3xl text-slate-900 group-hover:text-indigo-600 transition-colors">MathLab</span>
          </Link>
          
          {success ? (
            <>
              <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg animate-scale-in">
                <CheckCircle className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Email Verified!</h1>
              <p className="text-slate-600 font-semibold">Redirecting to dashboard...</p>
            </>
          ) : (
            <>
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/30 animate-float">
                <Mail className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Check your email</h1>
              <p className="text-slate-600">
                We sent a verification code to<br />
                <span className="font-bold text-slate-900">{email}</span>
              </p>
            </>
          )}
        </div>

        {!success && (
          <div className="card p-8 shadow-xl">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl flex items-center gap-3 text-red-700 animate-slide-down">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-bold">{error}</span>
              </div>
            )}

            <label className="label text-center block mb-6 font-bold text-slate-700">Enter verification code</label>
            
            <div className="flex justify-center gap-3 mb-8" onPaste={handlePaste}>
              {code.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  disabled={loading}
                  className={`w-14 h-16 text-center text-2xl font-bold rounded-xl border-2 transition-all duration-300
                    ${error ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-indigo-500'}
                    focus:outline-none focus:ring-4 focus:ring-indigo-500/20
                    disabled:bg-slate-100 disabled:cursor-not-allowed hover:border-slate-400`}
                />
              ))}
            </div>

            {loading && (
              <div className="flex items-center justify-center gap-2 text-indigo-600 mb-6 animate-pulse">
                <div className="w-5 h-5 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                <span className="font-bold">Verifying...</span>
              </div>
            )}

            <div className="text-center">
              <p className="text-sm text-slate-600 mb-3 font-semibold">Didn't receive the code?</p>
              <button
                onClick={handleResendCode}
                disabled={countdown > 0 || resending}
                className="inline-flex items-center gap-2 text-indigo-600 font-bold hover:text-purple-600 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors group"
              >
                <RefreshCw className={`w-4 h-4 group-hover:rotate-180 transition-transform duration-500 ${resending ? 'animate-spin' : ''}`} />
                {countdown > 0 ? `Resend in ${countdown}s` : resending ? 'Sending...' : 'Resend code'}
              </button>
            </div>

            <hr className="my-8" />

            <p className="text-xs text-slate-500 text-center leading-relaxed">
              The code expires in 10 minutes.<br />
              Check your spam folder if you don't see the email.
            </p>
          </div>
        )}

        <p className="text-center mt-6 text-slate-600">
          Wrong email?{' '}
          <Link to="/register" className="text-indigo-600 font-bold hover:text-purple-600 transition-colors">
            Go back
          </Link>
        </p>
      </div>
    </div>
  );
}