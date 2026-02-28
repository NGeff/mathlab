import { Outlet, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Header from './Header';
import Footer from './Footer';

export default function Layout() {
  const location = useLocation();
  const [isWebView, setIsWebView] = useState(false);

  useEffect(() => {
    const checkWebView = () => {
      const ua = navigator.userAgent || '';
      
      const checks = {
        hasWv: ua.includes('wv'),
        hasVersion: /Version\/[\d.]+/.test(ua),
        isInApp: window.isInApp === true,
        isAndroid: /Android/.test(ua),
        hasWebView: ua.toLowerCase().includes('webview')
      };

      const detected = checks.hasWv || 
                      (checks.isAndroid && checks.hasVersion) || 
                      checks.isInApp || 
                      checks.hasWebView;

      setIsWebView(detected);
    };

    checkWebView();

    window.addEventListener('focus', checkWebView);
    return () => window.removeEventListener('focus', checkWebView);
  }, []);

  const allowedRoutes = ['/', '/about', '/privacy', '/terms'];
  const showUi = !isWebView && allowedRoutes.includes(location.pathname);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {showUi && <Header />}
      <main className="flex-1">
        <Outlet />
      </main>
      {showUi && <Footer />}
    </div>
  );
}