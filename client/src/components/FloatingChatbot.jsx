import { useState } from 'react';
import { ChatBubbleLeftRightIcon, XMarkIcon } from '@heroicons/react/24/solid';
import Chatbot from './Chatbot';
import { Transition } from '@headlessui/react';

const FloatingChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-4">
            {/* Chat Window */}
            <Transition
                show={isOpen}
                enter="transition ease-out duration-300 transform"
                enterFrom="opacity-0 translate-y-10 scale-95"
                enterTo="opacity-100 translate-y-0 scale-100"
                leave="transition ease-in duration-200 transform"
                leaveFrom="opacity-100 translate-y-0 scale-100"
                leaveTo="opacity-0 translate-y-10 scale-95"
            >
                <div className="w-[400px] max-w-[calc(100vw-3rem)] shadow-2xl rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700">
                    <Chatbot />
                </div>
            </Transition>

            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="h-14 w-14 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg flex items-center justify-center transition-all transform active:scale-95 hover:scale-110"
                aria-label="Toggle Chat"
            >
                {isOpen ? (
                    <XMarkIcon className="h-7 w-7" />
                ) : (
                    <ChatBubbleLeftRightIcon className="h-7 w-7" />
                )}
            </button>
        </div>
    );
};

export default FloatingChatbot;
