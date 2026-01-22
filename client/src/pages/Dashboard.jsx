import { Suspense, lazy } from 'react';

const Visualizations = lazy(() => import('../components/Visualizations'));
const AiInsights = lazy(() => import('../components/AiInsights'));

const Dashboard = () => {
    return (
        <div className="space-y-6">
            <header className="mb-8">
                <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">Dashboard</h2>
                <p className="text-slate-500 dark:text-slate-400">Welcome back, Nimshida.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-8 flex flex-col">
                    <Suspense fallback={<div className="h-64 card animate-pulse" />}>
                        <Visualizations />
                    </Suspense>
                </div>
                <div className="lg:col-span-4 space-y-8">
                    <Suspense fallback={<div className="h-48 card animate-pulse" />}>
                        <AiInsights />
                    </Suspense>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
