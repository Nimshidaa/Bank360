import TransactionsTable from '../components/TransactionsTable';

const Transactions = () => {
    return (
        <div className="space-y-6">
            <header className="mb-8">
                <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">Transactions</h2>
                <p className="text-slate-500 dark:text-slate-400">Monitor and manage your financial activity.</p>
            </header>

            <div className="w-full">
                <TransactionsTable />
            </div>
        </div>
    );
};

export default Transactions;
