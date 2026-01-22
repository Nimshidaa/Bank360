import { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Bars3Icon, XMarkIcon, HomeIcon, CreditCardIcon, UsersIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { Link, useLocation } from 'react-router-dom';
import ThemeSwitcher from './ThemeSwitcher';
import clsx from 'clsx';
import { useMsal } from "@azure/msal-react";
import { useFetch } from '../hooks/useFetch';
import FloatingChatbot from './FloatingChatbot';
import Header from './Header';
import Footer from './Footer';

const navigation = [
    { name: 'Dashboard', href: '/', icon: HomeIcon },
    { name: 'Transactions', href: '/transactions', icon: CreditCardIcon },
    { name: 'Customers', href: '/customers', icon: UsersIcon },
];

export default function Layout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();
    const { instance, accounts } = useMsal();

    // Hook to launch fraud app
    const { refetch: getFraudToken } = useFetch('/api/auth/launch-fraud', { method: 'POST' }, false);

    const handleLaunchFraudApp = async () => {
        const result = await getFraudToken();
        if (result && result.url) {
            window.open(result.url, '_blank');
        }
    };

    const handleLogout = () => {
        instance.logoutPopup();
    };

    return (
        <div className="min-h-screen flex flex-col bg-background dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors">
            {/* Mobile sidebar */}
            <Transition.Root show={sidebarOpen} as={Fragment}>
                <Dialog as="div" className="relative z-50 lg:hidden" onClose={setSidebarOpen}>
                    <Transition.Child
                        as={Fragment}
                        enter="transition-opacity ease-linear duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="transition-opacity ease-linear duration-300"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-slate-900/80" />
                    </Transition.Child>

                    <div className="fixed inset-0 flex">
                        <Transition.Child
                            as={Fragment}
                            enter="transition ease-in-out duration-300 transform"
                            enterFrom="-translate-x-full"
                            enterTo="translate-x-0"
                            leave="transition ease-in-out duration-300 transform"
                            leaveFrom="translate-x-0"
                            leaveTo="-translate-x-full"
                        >
                            <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1">
                                <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-primary px-6 pb-4 ring-1 ring-white/10">
                                    <div className="flex h-16 shrink-0 items-center">
                                        <h1 className="text-xl font-bold text-white tracking-tight">
                                            Bank<span className="text-blue-500">360</span>
                                        </h1>
                                    </div>
                                    <nav className="flex flex-1 flex-col">
                                        <ul role="list" className="flex flex-1 flex-col gap-y-7">
                                            <li>
                                                <ul role="list" className="-mx-2 space-y-1">
                                                    {navigation.map((item) => (
                                                        <li key={item.name}>
                                                            <Link
                                                                to={item.href}
                                                                className={clsx(
                                                                    location.pathname === item.href
                                                                        ? 'bg-secondary text-white'
                                                                        : 'text-slate-400 hover:text-white hover:bg-slate-800',
                                                                    'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold'
                                                                )}
                                                            >
                                                                <item.icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                                                                {item.name}
                                                            </Link>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </li>
                                        </ul>
                                    </nav>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </Dialog>
            </Transition.Root>

            {/* Desktop sidebar */}
            <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
                <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-primary px-6 pb-4">
                    <div className="flex h-16 shrink-0 items-center">
                        <h1 className="text-2xl font-bold text-white tracking-widest">
                            Bank<span className="text-blue-400">360</span>
                        </h1>
                    </div>
                    <nav className="flex flex-1 flex-col">
                        <ul role="list" className="flex flex-1 flex-col gap-y-7">
                            <li>
                                <ul role="list" className="-mx-2 space-y-1">
                                    {navigation.map((item) => (
                                        <li key={item.name}>
                                            <Link
                                                to={item.href}
                                                className={clsx(
                                                    location.pathname === item.href
                                                        ? 'bg-secondary text-white'
                                                        : 'text-slate-400 hover:text-white hover:bg-slate-800',
                                                    'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold transition-all'
                                                )}
                                            >
                                                <item.icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                                                {item.name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </li>
                            <li className="mt-auto">
                                <div className="text-xs font-semibold leading-6 text-slate-400">Apps</div>
                                <button
                                    onClick={handleLaunchFraudApp}
                                    className="mt-2 w-full flex items-center gap-x-3 px-2 py-3 rounded-md bg-rose-900/40 border border-rose-500/20 text-rose-200 hover:bg-rose-900/60 transition-colors text-sm font-medium"
                                >
                                    <ShieldCheckIcon className="h-5 w-5" />
                                    Launch Fraud Analyzer
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>
            </div>

            <div className="lg:pl-72">
                <Header
                    setSidebarOpen={setSidebarOpen}
                    userName={accounts[0]?.name || 'User'}
                    onLogout={handleLogout}
                />

                <main className="flex-grow py-10">
                    <div className="px-4 sm:px-6 lg:px-8">
                        {children}
                    </div>
                </main>
                <Footer />
                <FloatingChatbot />
            </div>
        </div>
    );
}
