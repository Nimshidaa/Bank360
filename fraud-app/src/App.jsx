import { useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { ShieldCheckIcon, ShieldExclamationIcon, LockClosedIcon, XCircleIcon, SunIcon, MoonIcon, ArrowUturnLeftIcon } from '@heroicons/react/24/solid';

const ThemeToggle = ({ darkMode, setDarkMode }) => (
  <button
    onClick={() => setDarkMode(!darkMode)}
    className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
    aria-label="Toggle theme"
  >
    {darkMode ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
  </button>
);

const FraudAnalysisDashboard = ({ user, darkMode, setDarkMode }) => {
  return (
    <div className="min-h-screen p-8 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors">
      <header className="flex items-center justify-between mb-12 border-b border-slate-200 dark:border-rose-900/50 pb-6">
        <div className="flex items-center gap-3">
          <ShieldCheckIcon className="h-10 w-10 text-rose-500" />
          <h1 className="text-3xl font-black tracking-widest uppercase text-slate-900 dark:text-white">Fraud<span className="text-rose-500">Analyzer</span></h1>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <a
            href="http://localhost:5173"
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm transition-all hover:scale-105 active:scale-95"
          >
            <ArrowUturnLeftIcon className="h-4 w-4" />
            Back to Dashboard
          </a>
          <ThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-2" />
          <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
            Secure Session Active
          </span>
          <span className="px-3 py-1 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full border border-slate-200 dark:border-slate-700">{user.email}</span>
        </div>
      </header>

      <main className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* KPI Cards */}
        <div className="p-6 bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/50 shadow-sm backdrop-blur-sm">
          <h3 className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Current Threat Level</h3>
          <div className="text-4xl font-bold text-rose-500">ELEVATED</div>
        </div>
        <div className="p-6 bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/50 shadow-sm backdrop-blur-sm">
          <h3 className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Anomalies Detected</h3>
          <div className="text-4xl font-bold text-slate-900 dark:text-white">12</div>
          <span className="text-xs text-rose-500 dark:text-rose-400">+3 in last hour</span>
        </div>
        <div className="p-6 bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/50 shadow-sm backdrop-blur-sm">
          <h3 className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">System Status</h3>
          <div className="text-4xl font-bold text-green-600 dark:text-green-400">ONLINE</div>
        </div>

        {/* Main Table */}
        <div className="col-span-1 md:col-span-2 bg-white dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-700/50 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-700/50 flex justify-between items-center">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Live Fraud Alerts</h3>
            <span className="animate-pulse flex h-3 w-3 rounded-full bg-rose-500"></span>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs uppercase font-semibold text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">Severity</th>
                <th className="px-6 py-4">Entity</th>
                <th className="px-6 py-4">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[...Array(5)].map((_, i) => (
                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-slate-600 dark:text-slate-400">
                  <td className="px-6 py-4 font-mono text-slate-400 dark:text-slate-500">10:42:{15 + i}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2 py-1 rounded bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 text-xs font-medium border border-rose-200 dark:border-rose-900/50">
                      CRITICAL
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-900 dark:text-white font-medium">ACCT-{8932 + i}</td>
                  <td className="px-6 py-4">High-velocity transaction pattern detected from unfamiliar location.</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Activity Feed */}
        <div className="p-6 bg-white dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-700/50 shadow-sm">
          <h3 className="font-bold text-lg mb-4 text-slate-900 dark:text-white">Analyst Notes</h3>
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-xs font-bold font-mono text-blue-700 dark:text-blue-200">JD</div>
              <div className="text-sm">
                <span className="font-bold text-slate-700 dark:text-slate-300">John Doe</span>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Investigating pattern on ACCT-8932. Looks like a synthetic identity.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center text-xs font-bold font-mono text-purple-700 dark:text-purple-200">AS</div>
              <div className="text-sm">
                <span className="font-bold text-slate-700 dark:text-slate-300">Alice Smith</span>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Marked previous alert as false positive. User confirmed travel.</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

function App() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('fraud-theme');
    return saved ? saved === 'dark' : true; // Default to dark as requested
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('fraud-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('fraud-theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenFromUrl = params.get('token');
    const tokenFromSession = sessionStorage.getItem('fraud_app_token');
    const token = tokenFromUrl || tokenFromSession;

    if (!token) {
      setError('Access Denied: No identification token provided.');
      setLoading(false);
      return;
    }

    try {
      const decoded = jwtDecode(token);

      // Store token for persistence
      sessionStorage.setItem('fraud_app_token', token);

      // Check Expiry (Immediate)
      const now = Date.now() / 1000;
      if (decoded.exp && decoded.exp < now) {
        setError('Session Expired: The security token has expired. Please relaunch from dashboard.');
        sessionStorage.removeItem('fraud_app_token');
        setLoading(false);
        return;
      }

      setUser(decoded);
      setLoading(false);

      // Set up background timer for automatic logout if token expires while active
      if (decoded.exp) {
        const timeUntilExpiry = (decoded.exp * 1000) - Date.now();
        const timer = setTimeout(() => {
          setError('Session Expired: Your session has ended automatically. Please relaunch from the main dashboard.');
          setUser(null);
          sessionStorage.removeItem('fraud_app_token');
        }, Math.max(0, timeUntilExpiry));

        return () => clearTimeout(timer);
      }
    } catch (err) {
      console.error(err);
      setError('Security Error: Invalid token format.');
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-400">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="font-mono text-sm uppercase tracking-widest text-slate-500 dark:text-slate-400">Validating Credentials...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/50 rounded-2xl p-8 text-center shadow-2xl">
          <div className="h-16 w-16 bg-red-50 dark:bg-red-950/50 rounded-full flex items-center justify-center mx-auto mb-6">
            <LockClosedIcon className="h-8 w-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Access Denied</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8">{error}</p>
          <button
            onClick={() => window.close()}
            className="w-full py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white rounded-lg font-medium transition-colors"
          >
            Close Window
          </button>
        </div>
      </div>
    );
  }

  return <FraudAnalysisDashboard user={user} darkMode={darkMode} setDarkMode={setDarkMode} />;
}

export default App;
