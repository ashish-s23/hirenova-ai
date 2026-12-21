import { BriefcaseBusiness, FileSearch, CheckCircle2, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function AuthShell({children,heading,description}) {
    return (
        <section className="hn-auth">
            <aside className="hn-auth-aside">
                <Link to="/" className="hn-brand text-xl"><span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-200 text-slate-950"><BriefcaseBusiness size={21}/></span>HireNova AI</Link>
                <div><h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Your career, <span className="text-sky-200">in one place.</span></h2><p className="mt-4 text-sm leading-relaxed text-slate-300">Explore opportunities and manage your career workspace.</p></div>
                <div className="hn-auth-features space-y-3">
                    <div className="hn-preview-tile"><FileSearch size={22} className="shrink-0 text-sky-200"/><span className="text-sm font-medium">Resume and skill insights</span></div>
                    <div className="hn-preview-tile"><CheckCircle2 size={22} className="shrink-0 text-sky-200"/><span className="text-sm font-medium">Application tracking</span></div>
                    <Link to="/jobs" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-sky-200 hover:text-white">Browse jobs <ArrowUpRight size={16}/></Link>
                </div>
            </aside>
            <div className="hn-auth-form">
                <h1 className="text-3xl font-bold tracking-tight">{heading}</h1>
                <p className="mb-7 mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
                {children}
            </div>
        </section>
    );
}
