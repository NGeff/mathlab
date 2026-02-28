import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 animate-fade-in">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-32 h-32 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 mb-8 shadow-lg shadow-indigo-500/30 animate-float">
          <svg className="w-16 h-16 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M9 9c.6-1.4 2-2 3.5-1.5s2.3 1.8 2 3.3c-.3 1-1 1.8-2 2.2-.5.2-1 .6-1 1.2v.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="17" r="0.5" fill="currentColor" />
          </svg>
        </div>
        
        <h1 className="text-7xl font-bold text-slate-900 mb-3 tracking-tight">404</h1>
        <h2 className="text-3xl font-bold text-slate-700 mb-4 tracking-tight">Page Not Found</h2>
        <p className="text-slate-600 mb-10 max-w-md mx-auto leading-relaxed">
          Oops! The mathematical equation for this page doesn't exist. 
          Let's get you back on track.
        </p>
        
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button onClick={() => window.history.back()} className="btn-secondary group">
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            Go Back
          </button>
          <Link to="/" className="btn-primary group">
            <Home className="w-5 h-5 group-hover:scale-110 transition-transform" />
            Home Page
          </Link>
        </div>
      </div>
    </div>
  );
}