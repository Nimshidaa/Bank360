import { useState, useEffect } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    BarElement
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { useFetch } from '../hooks/useFetch';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    BarElement
);

const Visualizations = () => {
    const { data: spendingData } = useFetch('/api/analytics/spending');
    const { data: riskData } = useFetch('/api/analytics/risk');
    const [isDarkMode, setIsDarkMode] = useState(document.documentElement.classList.contains('dark'));

    useEffect(() => {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.attributeName === 'class') {
                    setIsDarkMode(document.documentElement.classList.contains('dark'));
                }
            });
        });

        observer.observe(document.documentElement, { attributes: true });
        return () => observer.disconnect();
    }, []);

    const chartColors = {
        grid: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        text: isDarkMode ? '#94a3b8' : '#64748b', // slate-400 : slate-500
    };

    const commonOptions = {
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: chartColors.text,
                    font: { size: 11 }
                }
            },
            tooltip: {
                backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                titleColor: isDarkMode ? '#f1f5f9' : '#1e293b',
                bodyColor: isDarkMode ? '#cbd5e1' : '#475569',
                borderColor: isDarkMode ? '#334155' : '#e2e8f0',
                borderWidth: 1,
            }
        },
        scales: {
            x: {
                grid: { color: chartColors.grid },
                ticks: { color: chartColors.text }
            },
            y: {
                grid: { color: chartColors.grid },
                ticks: { color: chartColors.text }
            }
        }
    };

    const spendingChartData = {
        labels: spendingData ? spendingData.map(d => d.month) : [],
        datasets: [
            {
                label: 'Monthly Spending',
                data: spendingData ? spendingData.map(d => d.spending) : [],
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.5)',
                tension: 0.4,
            },
        ],
    };

    const categoryChartData = {
        labels: ['Food', 'Transport', 'Utilities', 'Entertainment', 'Shopping'],
        datasets: [
            {
                label: 'Spending by Category',
                data: [1200, 450, 300, 800, 600], // Mock
                backgroundColor: [
                    'rgba(255, 99, 132, 0.8)',
                    'rgba(54, 162, 235, 0.8)',
                    'rgba(255, 206, 86, 0.8)',
                    'rgba(75, 192, 192, 0.8)',
                    'rgba(153, 102, 255, 0.8)',
                ],
                borderWidth: 0,
            },
        ],
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
                <h3 className="text-lg font-bold mb-4 text-slate-800 dark:text-slate-100">Spending Trends</h3>
                <div className="h-64">
                    {spendingData ? <Line options={commonOptions} data={spendingChartData} /> : <div className="text-center text-slate-400">Loading...</div>}
                </div>
            </div>
            <div className="card">
                <h3 className="text-lg font-bold mb-4 text-slate-800 dark:text-slate-100">Categories</h3>
                <div className="h-64 flex justify-center">
                    <Doughnut options={{ ...commonOptions, scales: {} }} data={categoryChartData} />
                </div>
            </div>
            <div className="card md:col-span-2">
                <h3 className="text-lg font-bold mb-4 text-slate-800 dark:text-slate-100">Fraud Risk Heatmap (Past 7 Days - 24 Hours)</h3>
                <div className="flex h-64">
                    <div className="flex flex-col justify-around text-[10px] text-slate-400 mr-2 font-mono shrink-0">
                        <span>Day 1</span>
                        <span>Day 2</span>
                        <span>Day 3</span>
                        <span>Day 4</span>
                        <span>Day 5</span>
                        <span>Day 6</span>
                        <span>Day 7</span>
                    </div>
                    <div className="flex-1 flex flex-col min-w-0">
                        <div
                            className="grid gap-y-1 bg-transparent rounded overflow-hidden flex-1"
                            style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}
                        >
                            {(riskData?.matrix?.flat() || []).map((val, i) => (
                                <div
                                    key={i}
                                    className="w-full h-full bg-slate-100 dark:bg-slate-800/50"
                                >
                                    <div
                                        className="w-full h-full"
                                        style={{
                                            backgroundColor: `rgba(239, 68, 68, ${val / 100})`
                                        }}
                                        title={`Risk Score: ${val}`}
                                    />
                                </div>
                            ))}
                            {!riskData && <div className="col-span-full p-4 text-center text-slate-400">Loading Risk Matrix...</div>}
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-400 mt-1 px-1 shrink-0">
                            <span>00:00</span>
                            <span>06:00</span>
                            <span>12:00</span>
                            <span>18:00</span>
                            <span>23:00</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Visualizations;
