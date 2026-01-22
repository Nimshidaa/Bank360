import CustomerCards from '../components/CustomerCards';

const Customers = () => {
    return (
        <div className="space-y-6">
            <header className="mb-8">
                <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">Key Customers</h2>
                <p className="text-slate-500 dark:text-slate-400">Manage and monitor high-value accounts and risk assessments.</p>
            </header>

            <div className="w-full">
                <CustomerCards />
            </div>
        </div>
    );
};

export default Customers;
