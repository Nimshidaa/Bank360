import { ArrowPathIcon, LightBulbIcon, ExclamationTriangleIcon, ShieldExclamationIcon } from '@heroicons/react/24/outline';
import { useFetch } from '../hooks/useFetch';

const AiInsights = () => {
    const { data, loading, refetch } = useFetch('/api/ai/insights');

    return (
        <div className="card h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                        <LightBulbIcon className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-100">AI Insights</h3>
                </div>
                <button
                    onClick={() => refetch()}
                    className="btn btn-outline p-1.5 rounded-full"
                    title="Refresh Insights"
                    disabled={loading}
                >
                    <ArrowPathIcon className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
            </div>

            <div className="flex-1 space-y-4">
                {loading && (
                    <div className="space-y-3">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-20 bg-slate-50 dark:bg-slate-800 rounded-lg animate-pulse" />
                        ))}
                    </div>
                )}

                {!loading && data?.insights?.map((insight) => (
                    <div
                        key={insight.id}
                        className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow"
                    >
                        <div className="flex gap-3">
                            <div className="mt-0.5">
                                {insight.type === 'warning' && <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />}
                                {insight.type === 'alert' && <ShieldExclamationIcon className="h-5 w-5 text-red-500" />}
                                {insight.type === 'info' && <LightBulbIcon className="h-5 w-5 text-blue-500" />}
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{insight.text}</p>
                                <div className="mt-2 flex items-center gap-2">
                                    <div className="h-1.5 flex-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-purple-500 rounded-full"
                                            style={{ width: `${insight.confidence * 100}%` }}
                                        />
                                    </div>
                                    <span className="text-xs text-slate-400 font-mono">
                                        {Math.round(insight.confidence * 100)}% Conf.
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs text-slate-400 text-center">
                    AI-generated insights may be inaccurate. Verify important financial decisions.
                </p>
            </div>
        </div>
    );
};

export default AiInsights;
