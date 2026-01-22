import { Bars3Icon } from '@heroicons/react/24/outline';
import ThemeSwitcher from './ThemeSwitcher';

const Header = ({ setSidebarOpen, userName, onLogout }) => {
    return (
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
            <button type="button" className="-m-2.5 p-2.5 text-slate-700 lg:hidden" onClick={() => setSidebarOpen(true)}>
                <span className="sr-only">Open sidebar</span>
                <Bars3Icon className="h-6 w-6" aria-hidden="true" />
            </button>

            <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
                <div className="flex flex-1" />
                <div className="flex items-center gap-x-4 lg:gap-x-6">
                    <ThemeSwitcher />
                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />

                    {/* Profile dropdown */}
                    <div className="flex items-center gap-x-2">
                        <span className="text-sm font-semibold leading-6 text-slate-900 dark:text-slate-200">
                            {userName}
                        </span>
                        <button onClick={onLogout} className="text-xs text-slate-500 hover:text-slate-700 underline transition-colors">Logout</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Header;
