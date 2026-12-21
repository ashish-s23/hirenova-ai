import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Briefcase, FileSearch, ArrowUpRight, CheckCircle2, ArrowRight, Code2, BarChart3, Monitor } from "lucide-react";
import api, { getError } from "../api/axios";
import JobCard from "../components/JobCard";
import { useAuth } from "../context/AuthContext";

const categories = [
    { label: "Software development", keyword: "Developer", Icon: Code2 },
    { label: "Data & analytics", keyword: "Data", Icon: BarChart3 },
    { label: "Internships", jobType: "Internship", Icon: Briefcase },
    { label: "Remote roles", location: "Remote", Icon: Monitor },
];

export default function Home() {
    const [keyword, setKeyword] = useState("");
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [total, setTotal] = useState(0);
    const navigate = useNavigate();
    const { user } = useAuth();

    useEffect(() => {
        const controller = new AbortController();
        api.get("/job", { params: { limit: 6 }, signal: controller.signal })
            .then(res => { setJobs(res.data.jobs || []); setTotal(res.data.total || 0); })
            .catch(err => { if (!controller.signal.aborted) setError(getError(err)); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, []);

    const next = user?.role === "candidate" ? "/candidate/resume-match" : user?.role === "recruiter" ? "/recruiter" : user?.role === "admin" ? "/admin" : "/register";
    const action = user?.role === "candidate" ? "Explore resume insights" : user ? "Open dashboard" : "Create an account";
    return (
        <div className="container-page !pt-6 !pb-14">
            <section className="hn-hero">
                <div className="relative min-w-0">
                    <div className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-800"><span className="h-2 w-2 rounded-full bg-indigo-600"/> Career discovery</div>
                    <h1 className="hn-hero-title">Find work that <em>fits your future.</em></h1>
                    <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">Explore opportunities, compare your resume with role requirements, and keep your applications organized.</p>
                    <form onSubmit={e => { e.preventDefault(); navigate("/jobs?keyword=" + encodeURIComponent(keyword.trim())); }} className="hn-search mt-8">
                        <Search size={21} className="ml-2 shrink-0 text-indigo-600"/>
                        <input aria-label="Search job title or skill" placeholder="Job title or skill" value={keyword} onChange={e=>setKeyword(e.target.value)}/>
                        <button className="btn-primary shrink-0 !px-4 whitespace-nowrap">Find jobs <ArrowRight size={17}/></button>
                    </form>
                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm"><span className="text-slate-500">Popular searches:</span>{["React","Data Analyst","Python"].map(label=><Link key={label} to={"/jobs?keyword="+encodeURIComponent(label)} className="font-semibold text-indigo-800 underline decoration-indigo-200 underline-offset-4 hover:decoration-indigo-700">{label}</Link>)}</div>
                    <div className="mt-8 flex items-center gap-3 border-t border-indigo-200/70 pt-6">
                        <span className="hn-icon-box !bg-white"><Briefcase size={20}/></span>
                        <p className="text-sm text-slate-600">{loading ? "Loading job listings…" : error ? "Browse available roles" : <><strong className="text-xl text-indigo-900">{total}</strong> listings to explore</>}</p>
                    </div>
                </div>
                <div className="hn-hero-preview">
                    <div className="relative mb-6 flex items-center justify-between gap-3">
                        <div><p className="text-sm font-medium text-slate-300">Your career workspace</p><h2 className="mt-1 text-2xl font-bold tracking-tight">Make your next move</h2></div>
                        <FileSearch size={34} className="shrink-0 text-sky-200"/>
                    </div>
                    <div className="relative space-y-3">
                        {[
                            ["Find relevant roles", "Explore jobs by skill, type and location.", Search],
                            ["Review resume alignment", "Compare your skills with job requirements.", FileSearch],
                            ["Keep track of applications", "See application updates in your dashboard.", CheckCircle2],
                        ].map(([title,description,Icon])=><div className="hn-preview-tile" key={title}><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-sky-200"><Icon size={21}/></span><div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">{description}</p></div></div>)}
                    </div>
                    <Link className="hn-lime-btn relative mt-6 w-full" to={next}>{action}<ArrowUpRight size={18}/></Link>
                </div>
            </section>

            <section className="mt-12 sm:mt-14">
                <h2 className="hn-section-title mb-5">Explore by category</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {categories.map(({label,Icon,...query})=><Link className="hn-category" key={label} to={"/jobs?"+new URLSearchParams(query).toString()}><span className="hn-icon-box"><Icon size={22}/></span><span className="min-w-0 flex-1 text-sm font-semibold">{label}</span><ArrowUpRight className="shrink-0 text-indigo-600" size={17}/></Link>)}
                </div>
            </section>

            <section className="mt-12 sm:mt-16">
                <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h2 className="hn-section-title">Latest openings</h2><p className="mt-2 text-sm text-slate-600">{loading ? "Loading available roles..." : error ? "Jobs are temporarily unavailable." : "Browse recent listings. Demo roles are clearly labeled."}</p></div><Link className="btn-secondary inline-flex items-center gap-2 !py-2.5 text-sm" to="/jobs">View all jobs <ArrowRight size={17}/></Link></div>
                {loading ? <div role="status" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{Array.from({length:3},(_,i)=><div key={i} className="panel h-64 animate-pulse bg-slate-100"/>)}<span className="sr-only">Loading jobs</span></div>
                : error ? <div role="alert" className="panel"><p className="text-slate-600">{error}</p><Link className="mt-3 inline-block font-semibold text-indigo-700" to="/jobs">Go to job search</Link></div>
                : jobs.length ? <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{jobs.map(job=><JobCard key={job._id} job={job}/>)}</div>
                : <div className="panel flex items-center gap-4"><Briefcase size={30} className="text-slate-400"/><div><h3 className="font-semibold">No open jobs yet</h3><p className="text-sm text-slate-500">New listings will appear here once published.</p></div></div>}
            </section>
            <section className="mt-14 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-[#202934] p-7 text-white sm:p-10">
                <div><h2 className="text-2xl font-bold tracking-tight">Hiring for your team?</h2><p className="mt-2 max-w-xl leading-relaxed text-slate-300">Manage your company profile, postings, and applications in the recruiter workspace.</p></div>
                <Link to={user?.role === "recruiter" ? "/recruiter" : user ? next : "/register"} className="hn-lime-btn">{user ? "Open dashboard" : "Get started"} <ArrowRight size={18}/></Link>
            </section>
        </div>
    );
}
