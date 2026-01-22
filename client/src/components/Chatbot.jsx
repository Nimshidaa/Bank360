import { useState, useRef, useEffect } from 'react';
import { PaperAirplaneIcon, ChatBubbleLeftRightIcon, UserIcon, ComputerDesktopIcon } from '@heroicons/react/24/solid';
import clsx from 'clsx';
import { useMsal } from "@azure/msal-react";

const Chatbot = () => {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Hello! I am your banking assistant. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const scrollRef = useRef(null);
    const { instance, accounts } = useMsal();

    const scrollToBottom = (instant = false) => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: instant ? "auto" : "smooth"
            });
        }
    };

    useEffect(() => {
        scrollToBottom(isStreaming);
    }, [messages, isStreaming]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || isStreaming) return;

        const userMsg = input;
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setInput('');
        setIsStreaming(true);
        setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

        try {

            const tokenRes = await instance.acquireTokenSilent({
                scopes: ["User.Read"],
                account: accounts[0]
            }).catch(() => ({ accessToken: "dummy" }));

            const eventSource = new EventSource(
                `http://localhost:3001/api/chat/stream?prompt=${encodeURIComponent(userMsg)}&token=${tokenRes.accessToken}`
            );

            let currentResponse = '';

            eventSource.onmessage = (event) => {
                if (event.data === '[DONE]') {
                    eventSource.close();
                    setIsStreaming(false);
                    return;
                }

                try {
                    const data = JSON.parse(event.data);
                    currentResponse += data.content;

                    setMessages(prev => {
                        const newMsgs = [...prev];
                        newMsgs[newMsgs.length - 1] = { role: 'assistant', content: currentResponse };
                        return newMsgs;
                    });
                } catch (e) {
                    console.error("Error parsing SSE:", e);
                }
            };

            eventSource.onerror = (err) => {
                console.error("EventSource failed:", err);
                eventSource.close();
                setIsStreaming(false);
                setMessages(prev => {
                    const newMsgs = [...prev];
                    if (newMsgs[newMsgs.length - 1].content === '') {
                        newMsgs[newMsgs.length - 1].content = "Sorry, I'm having trouble connecting right now.";
                    }
                    return newMsgs;
                });
            };

        } catch (err) {
            console.error(err);
            setIsStreaming(false);
        }
    };

    return (
        <div className="card h-[500px] flex flex-col p-0 overflow-hidden">
            <div className="bg-slate-50 dark:bg-slate-800 p-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3">
                <ChatBubbleLeftRightIcon className="h-6 w-6 text-blue-500" />
                <h3 className="font-bold">Banking Assistant</h3>
            </div>

            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-4 bg-white dark:bg-slate-900/50"
            >
                {messages.map((msg, idx) => (
                    <div
                        key={idx}
                        className={clsx(
                            "flex gap-3 max-w-[85%]",
                            msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                        )}
                    >
                        <div className={clsx(
                            "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
                            msg.role === 'user' ? "bg-blue-500 text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                        )}>
                            {msg.role === 'user' ? <UserIcon className="h-5 w-5" /> : <ComputerDesktopIcon className="h-5 w-5" />}
                        </div>
                        <div className={clsx(
                            "p-3 rounded-2xl text-sm leading-relaxed",
                            msg.role === 'user'
                                ? "bg-blue-500 text-white rounded-tr-none"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-200 dark:border-slate-700"
                        )}>
                            {msg.content}
                            {msg.role === 'assistant' && msg.content === '' && isStreaming && (
                                <span className="inline-flex gap-1 items-center">
                                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <form onSubmit={handleSend} className="p-4 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Ask about your spending..."
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={isStreaming}
                />
                <button
                    type="submit"
                    disabled={!input.trim() || isStreaming}
                    className="btn btn-primary rounded-full p-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <PaperAirplaneIcon className="h-5 w-5 -ml-0.5" />
                </button>
            </form>
        </div>
    );
};

export default Chatbot;
