import { useState } from 'react';
import { useFetch } from '../hooks/useFetch';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon, UserCircleIcon } from '@heroicons/react/24/solid';
import { Fragment } from 'react';

const CustomerCards = () => {
    const { data: customers, loading } = useFetch('/api/customers');
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [showAll, setShowAll] = useState(false);

    const displayedCustomers = showAll ? customers : customers?.slice(0, 8);

    return (
        <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {loading && [...Array(8)].map((_, i) => (
                    <div key={i} className="card h-40 animate-pulse bg-slate-100 dark:bg-slate-800" />
                ))}

                {!loading && displayedCustomers?.map(customer => (
                    <div
                        key={customer.id}
                        onClick={() => setSelectedCustomer(customer)}
                        className="card cursor-pointer group hover:border-blue-500 hover:ring-1 hover:ring-blue-500 transition-all"
                    >
                        <div className="flex items-center gap-4">
                            <UserCircleIcon className="h-12 w-12 text-slate-300 dark:text-slate-600 group-hover:text-blue-500 transition-colors" />
                            <div className="min-w-0">
                                <h4 className="font-bold text-base truncate text-slate-800 dark:text-slate-100">{customer.name}</h4>
                                <p className="text-xs text-slate-500 truncate">{customer.email}</p>
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/50 flex justify-between items-center">
                            <div>
                                <div className="text-[10px] text-slate-400 uppercase font-semibold">Balance</div>
                                <div className="text-sm font-mono font-medium text-slate-700 dark:text-slate-200">AED {customer.balance.toLocaleString('en-AE', { minimumFractionDigits: 2 })}</div>
                            </div>
                            <div className="text-right">
                                <div className="text-[10px] text-slate-400 uppercase font-semibold">Risk</div>
                                <div className={`text-sm font-bold ${customer.riskScore > 80 ? 'text-red-500' : 'text-green-500'}`}>
                                    {customer.riskScore}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {customers?.length > 8 && (
                <div className="mt-8 flex justify-center">
                    <button
                        onClick={() => setShowAll(!showAll)}
                        className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1 transition-colors group"
                    >
                        {showAll ? 'Show Less' : 'View All Customers'}
                        <span className={`transform transition-transform duration-300 ${showAll ? 'rotate-180' : ''}`}>↓</span>
                    </button>
                </div>
            )}

            {/* Slide-over Side Panel */}
            <Transition.Root show={!!selectedCustomer} as={Fragment}>
                <Dialog as="div" className="relative z-50" onClose={() => setSelectedCustomer(null)}>
                    <Transition.Child
                        as={Fragment}
                        enter="ease-in-out duration-500"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in-out duration-500"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" />
                    </Transition.Child>

                    <div className="fixed inset-0 overflow-hidden">
                        <div className="absolute inset-0 overflow-hidden">
                            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
                                <Transition.Child
                                    as={Fragment}
                                    enter="transform transition ease-in-out duration-500 sm:duration-700"
                                    enterFrom="translate-x-full"
                                    enterTo="translate-x-0"
                                    leave="transform transition ease-in-out duration-500 sm:duration-700"
                                    leaveFrom="translate-x-0"
                                    leaveTo="translate-x-full"
                                >
                                    <Dialog.Panel className="pointer-events-auto w-screen max-w-md">
                                        <div className="flex h-full flex-col overflow-y-scroll bg-white dark:bg-slate-900 shadow-xl">
                                            <div className="px-4 py-6 sm:px-6 bg-slate-50 dark:bg-slate-800">
                                                <div className="flex items-start justify-between">
                                                    <Dialog.Title className="text-base font-semibold leading-6 text-slate-900 dark:text-white">
                                                        Customer Details
                                                    </Dialog.Title>
                                                    <div className="ml-3 flex h-7 items-center">
                                                        <button
                                                            type="button"
                                                            className="rounded-md bg-transparent text-slate-400 hover:text-slate-500 focus:outline-none"
                                                            onClick={() => setSelectedCustomer(null)}
                                                        >
                                                            <span className="sr-only">Close panel</span>
                                                            <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="relative mt-6 flex-1 px-4 sm:px-6">
                                                {selectedCustomer && (
                                                    <div className="space-y-6">
                                                        <div className="text-center">
                                                            <UserCircleIcon className="h-24 w-24 mx-auto text-slate-300" />
                                                            <h2 className="mt-4 text-2xl font-bold">{selectedCustomer.name}</h2>
                                                            <p className="text-slate-500">{selectedCustomer.email}</p>
                                                        </div>
                                                        <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                                                            <div>
                                                                <dt className="text-sm font-medium text-slate-500">Account Type</dt>
                                                                <dd className="mt-1 text-sm text-slate-900 dark:text-white">{selectedCustomer.accountType}</dd>
                                                            </div>
                                                            <div>
                                                                <dt className="text-sm font-medium text-slate-500">Joined Date</dt>
                                                                <dd className="mt-1 text-sm text-slate-900 dark:text-white">{new Date(selectedCustomer.joinedDate).toLocaleDateString()}</dd>
                                                            </div>
                                                            <div className="sm:col-span-2">
                                                                <dt className="text-sm font-medium text-slate-500">Risk Assessment</dt>
                                                                <dd className="mt-1 text-sm text-slate-900 dark:text-white">
                                                                    This customer has a risk score of {selectedCustomer.riskScore}.
                                                                    {selectedCustomer.riskScore > 50 ? ' Monitor transactions closely.' : ' Account standing is good.'}
                                                                </dd>
                                                            </div>
                                                        </dl>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </Dialog.Panel>
                                </Transition.Child>
                            </div>
                        </div>
                    </div>
                </Dialog>
            </Transition.Root>
        </>
    );
};

export default CustomerCards;
