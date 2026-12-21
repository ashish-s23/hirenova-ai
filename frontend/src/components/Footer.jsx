import { Link } from "react-router-dom";
import { BriefcaseBusiness } from "lucide-react";

export default function Footer() {
    return (
        <footer className="mt-auto bg-slate-950 text-slate-300">
            <div className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-8 px-5 py-10">
                <div>
                    <Link to="/" className="inline-flex items-center gap-2 text-xl font-bold text-white"><BriefcaseBusiness className="text-blue-400"/> HireNova AI</Link>
                    <p className="mt-3 max-w-xs text-sm leading-relaxed">Job discovery, resume insights and recruitment management.</p>
                </div>
                <div className="space-y-3"><h2 className="font-semibold text-white">Explore</h2><div className="flex flex-wrap gap-5 text-sm"><Link to="/" className="hover:text-white">Home</Link><Link to="/jobs" className="hover:text-white">Browse jobs</Link></div></div>
            </div>
            <div className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-5 py-5 text-xs"><p>© {new Date().getFullYear()} HireNova AI.</p><p>Built with the MERN stack by Ashish Kumar Singh.</p></div></div>
        </footer>
    );
}
