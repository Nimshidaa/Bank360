import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthenticatedTemplate, UnauthenticatedTemplate, useMsal } from "@azure/msal-react";
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Customers from './pages/Customers';
import { useState, useEffect } from 'react';

// Background component to monitor session expiry
const SessionMonitor = () => {
  const { instance } = useMsal();

  useEffect(() => {
    const checkExpiry = () => {
      const token = sessionStorage.getItem('mock_access_token');
      if (!token) return;

      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const expiryTime = payload.exp * 1000;
        const timeRemaining = expiryTime - Date.now();

        if (timeRemaining <= 0) {
          console.warn("[SessionMonitor] Token expired. Logging out...");
          instance.logoutPopup();
        } else {
          const timer = setTimeout(() => {
            console.warn("[SessionMonitor] Token expired (timer). Logging out...");
            instance.logoutPopup();
          }, timeRemaining + 100);

          return () => clearTimeout(timer);
        }
      } catch (e) {
        console.error("Failed to parse token in SessionMonitor", e);
      }
    };

    return checkExpiry();
  }, [instance]);

  return null;
};

const Login = () => {
  const { instance } = useMsal();
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await instance.loginPopup();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1e40af]">
      <div className="w-full max-w-sm p-8 bg-white rounded-2xl shadow-2xl">
        <div className="text-center space-y-8">
          <div>
            <h1 className="text-4xl font-extrabold text-[#111827] tracking-tight">
              Bank<span className="text-blue-600">360</span>
            </h1>
            <p className="mt-2 text-slate-500 text-xs font-bold uppercase tracking-widest">Secure Enterprise Portal</p>
          </div>
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-[#2F2F2F] text-white font-semibold rounded-lg hover:bg-black transition-all transform active:scale-95 shadow-md"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Connecting...</span>
              </>
            ) : (
              <>
                <svg className="h-5 w-5" viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M10.5 0L0 0V10.5H10.5V0Z" fill="#F25022" />
                  <path d="M21 0L10.5 0V10.5H21V0Z" fill="#7FBA00" />
                  <path d="M10.5 10.5L0 10.5V21H10.5V10.5Z" fill="#00A4EF" />
                  <path d="M21 10.5L10.5 10.5V21H21V10.5Z" fill="#FFB900" />
                </svg>
                <span>Sign in with Microsoft</span>
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
            SYSTEM ONLINE
          </div>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <UnauthenticatedTemplate>
        <Login />
      </UnauthenticatedTemplate>
      <AuthenticatedTemplate>
        <SessionMonitor />
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Layout>
      </AuthenticatedTemplate>
    </Router>
  )
}

export default App
