const Footer = () => {
    return (
        <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">Bank<span className="text-blue-600 dark:text-blue-400">360</span></h2>
                    <span className="text-xs text-slate-400">|</span>
                    <p className="text-xs text-slate-500 dark:text-slate-400">© 2026 Bank360. All rights reserved.</p>
                </div>
                <div className="flex gap-6 text-xs text-slate-500 dark:text-slate-400 font-medium">
                    <a href="#" className="hover:text-primary dark:hover:text-blue-400 transition-colors">Privacy Policy</a>
                    <a href="#" className="hover:text-primary dark:hover:text-blue-400 transition-colors">Terms of Service</a>
                    <a href="#" className="hover:text-primary dark:hover:text-blue-400 transition-colors">Support</a>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
                    SYSTEM ENCRYPTED
                </div>
            </div>
        </footer>
    );
};

export default Footer;
