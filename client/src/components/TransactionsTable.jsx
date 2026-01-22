import { useState, useEffect, Fragment } from 'react';
import { useFetch } from '../hooks/useFetch';
import { ChevronLeftIcon, ChevronRightIcon, ChevronDownIcon, ChevronUpIcon, FunnelIcon, ArrowDownTrayIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import clsx from 'clsx';

const TransactionsTable = () => {
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);
    const [sort, setSort] = useState('date');
    const [order, setOrder] = useState('desc');
    const [search, setSearch] = useState('');
    const [expandedRow, setExpandedRow] = useState(null);
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        minAmount: '',
        maxAmount: '',
        category: '',
        transactionType: '',
        riskLevel: ''
    });

    const [showFilters, setShowFilters] = useState(false);
    const [debouncedSearch, setDebouncedSearch] = useState(search);
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedSearch(search), 500);
        return () => clearTimeout(handler);
    }, [search]);

    const queryParams = new URLSearchParams({
        page,
        limit,
        sort,
        order,
        search: debouncedSearch,
        ...filters
    }).toString();

    const { data, loading, error, refetch } = useFetch(`/api/transactions?${queryParams}`, {}, true);

    useEffect(() => {
        console.log('[TransactionsTable] Current Filters:', filters);
    }, [filters]);

    useEffect(() => {
        if (data?.data?.[0]) {
            console.log('[TransactionsTable] First Transaction Sample:', data.data[0]);
        }
    }, [data]);

    const handleSort = (field) => {
        if (sort === field) {
            setOrder(order === 'asc' ? 'desc' : 'asc');
        } else {
            setSort(field);
            setOrder('desc');
        }
    };

    const renderSortIcon = (field) => {
        if (sort !== field) {
            return (
                <div className="flex flex-col ml-1 -space-y-1 opacity-20 group-hover:opacity-50">
                    <ChevronUpIcon className="h-2 w-2" />
                    <ChevronDownIcon className="h-2 w-2" />
                </div>
            );
        }
        return order === 'asc' ? (
            <ChevronUpIcon className="h-3 w-3 ml-1 text-blue-600 dark:text-blue-400" />
        ) : (
            <ChevronDownIcon className="h-3 w-3 ml-1 text-blue-600 dark:text-blue-400" />
        );
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setPage(1);
    };

    const exportCSV = async () => {
        const exportParams = new URLSearchParams({
            limit: 1000,
            sort,
            order,
            search: debouncedSearch,
            ...filters
        }).toString();

        try {

            if (!data?.data) return;
            const headers = [
                'Transaction ID', 'Date & Time', 'Customer Name', 'Account ID', 'Type',
                'Amount', 'Currency', 'Category', 'Status', 'Risk Level',
                'Merchant', 'MCC', 'Payment Method', 'Location', 'IP Address',
                'Device Type', 'Authorization Code', 'Fraud Signals', 'System', 'Description'
            ];

            const rows = data.data.map(t => [
                t.id, t.date, t.customerName, t.accountId, t.type,
                t.amount, 'AED', t.category, t.status, t.riskLevel,
                t.merchant, t.mcc, t.paymentMethod, `"${t.location}"`, t.ipAddress,
                t.deviceType, t.authCode, `"${t.fraudSignals}"`, t.createdBySystem, `"${t.description.replace(/"/g, '""')}"`
            ]);

            const csvContent = [headers, ...rows].map(e => e.join(',')).join('\n');

            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `transactions_${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
        } catch (err) {
            console.error("Export failed", err);
        }
    };

    return (
        <div className="card w-full mb-8">
            <div className="flex flex-col gap-4 mb-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Transactions</h3>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <div className="relative group w-full sm:w-auto">
                            <input
                                type="text"
                                placeholder="Search..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 dark:text-slate-200"
                            />
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={clsx("btn btn-outline px-3", showFilters && "bg-slate-100 dark:bg-slate-800")}
                            title="Filter"
                        >
                            <FunnelIcon className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => setFilters({
                                startDate: '',
                                endDate: '',
                                minAmount: '',
                                maxAmount: '',
                                category: '',
                                transactionType: '',
                                riskLevel: ''
                            })}
                            className="btn btn-outline text-xs px-3"
                            title="Clear Filters"
                        >
                            <ArrowPathIcon className="h-4 w-4" />
                        </button>
                        <button
                            onClick={exportCSV}
                            className="btn btn-outline text-xs px-3"
                            title="Export Visible CSV"
                        >
                            <ArrowDownTrayIcon className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* Advanced Filters Panel */}
                {showFilters && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700">
                        <div>
                            <label className="text-xs font-semibold text-slate-500">Start Date</label>
                            <input
                                type="date"
                                name="startDate"
                                value={filters.startDate}
                                onChange={handleFilterChange}
                                className="w-full mt-1 px-2 py-1.5 text-sm rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500">End Date</label>
                            <input
                                type="date"
                                name="endDate"
                                value={filters.endDate}
                                onChange={handleFilterChange}
                                className="w-full mt-1 px-2 py-1.5 text-sm rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500">Min Amount</label>
                            <input
                                type="number"
                                name="minAmount"
                                placeholder="0.00"
                                value={filters.minAmount}
                                onChange={handleFilterChange}
                                className="w-full mt-1 px-2 py-1.5 text-sm rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500">Max Amount</label>
                            <input
                                type="number"
                                name="maxAmount"
                                placeholder="Any"
                                value={filters.maxAmount}
                                onChange={handleFilterChange}
                                className="w-full mt-1 px-2 py-1.5 text-sm rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500">Category</label>
                            <select
                                name="category"
                                value={filters.category}
                                onChange={handleFilterChange}
                                className="w-full mt-1 px-2 py-1.5 text-sm rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-medium"
                            >
                                <option value="">All Categories</option>
                                <option value="Shopping">Shopping</option>
                                <option value="Travel">Travel</option>
                                <option value="Bills">Bills</option>
                                <option value="Transfer">Transfer</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500">Type</label>
                            <select
                                name="transactionType"
                                value={filters.transactionType}
                                onChange={handleFilterChange}
                                className="w-full mt-1 px-2 py-1.5 text-sm rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-medium"
                            >
                                <option value="">All Types</option>
                                <option value="Debit">Debit</option>
                                <option value="Credit">Credit</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500">Risk Level</label>
                            <select
                                name="riskLevel"
                                value={filters.riskLevel}
                                onChange={handleFilterChange}
                                className="w-full mt-1 px-2 py-1.5 text-sm rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-medium"
                            >
                                <option value="">All Risks</option>
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                        </div>
                    </div>
                )}
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left min-w-[1200px]">
                    <thead className="text-[10px] text-slate-500 uppercase bg-slate-50 dark:bg-slate-800/50 dark:text-slate-400">
                        <tr>
                            <th className="px-4 py-3 cursor-pointer group hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" onClick={() => handleSort('id')}>
                                <div className="flex items-center">TXN ID {renderSortIcon('id')}</div>
                            </th>
                            <th className="px-4 py-3 cursor-pointer group hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" onClick={() => handleSort('date')}>
                                <div className="flex items-center">Date & Time {renderSortIcon('date')}</div>
                            </th>
                            <th className="px-4 py-3 cursor-pointer group hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" onClick={() => handleSort('customerName')}>
                                <div className="flex items-center">Customer {renderSortIcon('customerName')}</div>
                            </th>
                            <th className="px-4 py-3 cursor-pointer group hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" onClick={() => handleSort('accountId')}>
                                <div className="flex items-center">Account ID {renderSortIcon('accountId')}</div>
                            </th>
                            <th className="px-4 py-3 cursor-pointer group hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" onClick={() => handleSort('type')}>
                                <div className="flex items-center">Type {renderSortIcon('type')}</div>
                            </th>
                            <th className="px-4 py-3 cursor-pointer group hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" onClick={() => handleSort('amount')}>
                                <div className="flex items-center">Amount {renderSortIcon('amount')}</div>
                            </th>
                            <th className="px-4 py-3 cursor-pointer group hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" onClick={() => handleSort('currency')}>
                                <div className="flex items-center">Curr {renderSortIcon('currency')}</div>
                            </th>
                            <th className="px-4 py-3 cursor-pointer group hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" onClick={() => handleSort('category')}>
                                <div className="flex items-center">Category {renderSortIcon('category')}</div>
                            </th>
                            <th className="px-4 py-3 cursor-pointer group hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors font-semibold" onClick={() => handleSort('status')}>
                                <div className="flex items-center">Status {renderSortIcon('status')}</div>
                            </th>
                            <th className="px-4 py-3 cursor-pointer group hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors font-semibold" onClick={() => handleSort('riskLevel')}>
                                <div className="flex items-center">Risk Level {renderSortIcon('riskLevel')}</div>
                            </th>
                            <th className="px-4 py-3"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && (
                            [...Array(limit)].map((_, i) => (
                                <tr key={i} className="animate-pulse border-b border-slate-100 dark:border-slate-800">
                                    <td className="px-4 py-4" colSpan="11"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div></td>
                                </tr>
                            ))
                        )}

                        {error && (
                            <tr>
                                <td colSpan="11" className="px-4 py-8 text-center text-red-500 bg-red-50 dark:bg-red-900/10 rounded-lg">
                                    <div className="font-bold">Fetch Error</div>
                                    <div className="text-xs mt-1">{error}</div>
                                    <button onClick={() => refetch()} className="mt-3 text-sm underline font-bold">Try Again</button>
                                </td>
                            </tr>
                        )}

                        {!loading && !error && data?.data?.length === 0 && (
                            <tr>
                                <td colSpan="11" className="px-4 py-12 text-center text-slate-500">
                                    <div className="text-lg font-bold">No Transactions Found</div>
                                    <p className="text-sm">Try adjusting your filters or search terms.</p>
                                </td>
                            </tr>
                        )}

                        {!loading && !error && data?.data?.map(t => (
                            <Fragment key={t.id}>
                                <tr
                                    className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                                    onClick={() => setExpandedRow(expandedRow === t.id ? null : t.id)}
                                >
                                    <td className="px-4 py-4 font-mono text-xs font-bold text-blue-600 dark:text-blue-400">{t.id}</td>
                                    <td className="px-4 py-4 whitespace-nowrap">
                                        <div className="font-medium">{new Date(t.date).toLocaleDateString()}</div>
                                        <div className="text-[10px] text-slate-400">{new Date(t.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                    </td>
                                    <td className="px-4 py-4 font-semibold text-slate-900 dark:text-slate-100">{t.customerName || 'N/A'}</td>
                                    <td className="px-4 py-4 font-mono text-xs text-slate-500">{t.accountId || 'N/A'}</td>
                                    <td className="px-4 py-4">
                                        <span className={clsx(
                                            "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                                            t.type === 'Credit' ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                                        )}>
                                            {t.type || 'N/A'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 font-mono font-bold text-slate-900 dark:text-slate-100">
                                        {t.amount?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                                    </td>
                                    <td className="px-4 py-4 text-xs font-bold text-slate-400">AED</td>
                                    <td className="px-4 py-4">
                                        <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full text-slate-600 dark:text-slate-300">
                                            {t.category || 'N/A'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4">
                                        <span className={clsx(
                                            "px-2 py-1 rounded-full text-[10px] font-bold uppercase",
                                            t.status === 'Completed' && "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
                                            t.status === 'Pending' && "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
                                            t.status === 'Failed' && "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                                        )}>
                                            {t.status || 'N/A'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="flex items-center gap-1.5">
                                            <div className={clsx(
                                                "w-2 h-2 rounded-full",
                                                t.riskLevel === 'Low' && "bg-green-500",
                                                t.riskLevel === 'Medium' && "bg-yellow-500",
                                                t.riskLevel === 'High' && "bg-red-500",
                                                !t.riskLevel && "bg-slate-300"
                                            )} />
                                            <span className={clsx(
                                                "text-xs font-bold",
                                                t.riskLevel === 'Low' && "text-green-600 dark:text-green-400",
                                                t.riskLevel === 'Medium' && "text-yellow-600 dark:text-yellow-400",
                                                t.riskLevel === 'High' && "text-red-600 dark:text-red-400",
                                                !t.riskLevel && "text-slate-400"
                                            )}>
                                                {t.riskLevel || 'N/A'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 text-right">
                                        <ChevronDownIcon className={clsx("h-4 w-4 transition-transform text-slate-400", expandedRow === t.id && "rotate-180")} />
                                    </td>
                                </tr>
                                {expandedRow === t.id && (
                                    <tr className="bg-slate-50/50 dark:bg-slate-800/30">
                                        <td colSpan="11" className="px-4 py-6 border-b border-slate-100 dark:border-slate-800">
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-6">
                                                <div>
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Merchant Details</span>
                                                    <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">{t.merchant}</div>
                                                    <div className="text-xs text-slate-500 mt-0.5">MCC: {t.mcc}</div>
                                                </div>
                                                <div>
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Payment & Location</span>
                                                    <div className="text-sm text-slate-700 dark:text-slate-200">{t.paymentMethod}</div>
                                                    <div className="text-xs text-slate-500 mt-0.5">{t.location}</div>
                                                </div>
                                                <div>
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Technical Info</span>
                                                    <div className="text-xs text-slate-700 dark:text-slate-200">IP: {t.ipAddress}</div>
                                                    <div className="text-xs text-slate-500 mt-0.5">{t.deviceType}</div>
                                                </div>
                                                <div>
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Security & Auth</span>
                                                    <div className="text-xs font-mono text-slate-700 dark:text-slate-200">Auth: {t.authCode}</div>
                                                    <div className="text-xs text-slate-500 mt-0.5">{t.createdBySystem}</div>
                                                </div>
                                                <div className="col-span-2">
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Fraud Signals</span>
                                                    <div className={clsx(
                                                        "text-xs px-2 py-1 rounded inline-block",
                                                        t.fraudSignals === 'None' ? "bg-slate-100 dark:bg-slate-800 text-slate-500" : "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-medium"
                                                    )}>
                                                        {t.fraudSignals}
                                                    </div>
                                                </div>
                                                <div className="col-span-2">
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Transaction Description</span>
                                                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic">
                                                        "{t.description}"
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </Fragment>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 mt-4 pt-4">
                <div className="text-sm text-slate-500 dark:text-slate-400">
                    Page {data?.meta?.page} of {data?.meta?.totalPages}
                </div>
                <div className="flex gap-2">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(p => p - 1)}
                        className="btn btn-outline p-2 disabled:border-slate-200 disabled:text-slate-300"
                    >
                        <ChevronLeftIcon className="h-4 w-4" />
                    </button>
                    <button
                        disabled={page === data?.meta?.totalPages}
                        onClick={() => setPage(p => p + 1)}
                        className="btn btn-outline p-2 disabled:border-slate-200 disabled:text-slate-300"
                    >
                        <ChevronRightIcon className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TransactionsTable;
