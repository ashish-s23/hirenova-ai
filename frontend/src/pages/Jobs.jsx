import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, ChevronLeft, ChevronRight, MapPin, Briefcase } from "lucide-react";
import api, { getError } from "../api/axios";
import JobCard from "../components/JobCard";

export default function Jobs() {
    const [params, setParams] = useSearchParams();
    const keyword = params.get("keyword") || "";
    const location = params.get("location") || "";
    const jobType = params.get("jobType") || "";
    const page = Math.max(1, Math.min(10000, Number.parseInt(params.get("page") || "1", 10) || 1));
    const [filters, setFilters] = useState({ keyword, location, jobType });
    const [data, setData] = useState({ jobs: [], total: 0, totalPages: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);
    useEffect(() => { setFilters({ keyword, location, jobType }); }, [keyword, location, jobType]);
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError("");
        api.get("/job", { params: { keyword, location, jobType, page, limit: 12 }, signal: controller.signal })
            .then(res => setData(res.data))
            .catch(err => { if (!controller.signal.aborted) setError(getError(err)); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [keyword, location, jobType, page, retry]);

    function submit(e) {
        e.preventDefault();
        setParams(Object.fromEntries(Object.entries(filters).map(([key, value]) => [key, value.trim()]).filter(([,value]) => value)));
    }
    function goToPage(next) {
        setParams(prev => { const updated = new URLSearchParams(prev); updated.set("page", String(next)); return updated; });
        window.scrollTo({top: 0, behavior: "smooth"});
    }

    const types = ["Full-time", "Internship", "Part-time", "Contract"];
    const chooseType = type => {
        const next = new URLSearchParams(params);
        if (!type || jobType === type) next.delete("jobType"); else next.set("jobType",type);
        next.delete("page");
        setParams(next);
    };
    const reset = () => {setFilters({keyword:"",location:"",jobType:""});setParams({});};
    return (
        <div className="container-page !pb-14">
            <header className="hn-jobs-toolbar mb-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Explore jobs</h1><p className="mt-2 text-sm text-slate-300">Discover roles by skill, location, and work type.</p></div>
                </div>
                <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
                    <label className="text-sm font-medium text-slate-200">Keyword<div className="relative mt-2"><Search size={17} className="absolute top-3.5 left-3.5 text-sky-200"/><input className="field !pl-10 text-sm" placeholder="Job title or skill" value={filters.keyword} onChange={e=>setFilters({...filters,keyword:e.target.value})}/></div></label>
                    <label className="text-sm font-medium text-slate-200">Location<div className="relative mt-2"><MapPin size={17} className="absolute top-3.5 left-3.5 text-sky-200"/><input className="field !pl-10 text-sm" placeholder="City or remote" value={filters.location} onChange={e=>setFilters({...filters,location:e.target.value})}/></div></label>
                    <label className="text-sm font-medium text-slate-200">Job type<select className="field mt-2 text-sm" value={filters.jobType} onChange={e=>setFilters({...filters,jobType:e.target.value})}><option value="">All types</option>{types.map(type=><option key={type}>{type}</option>)}</select></label>
                    <button className="btn-primary self-end"><Search size={17}/> Search jobs</button>
                </form>
            </header>
            <div className="grid items-start gap-6 lg:grid-cols-[225px_minmax(0,1fr)]">
                <aside className="space-y-4 lg:sticky lg:top-24">
                    <div className="panel !p-5">
                        <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-bold">Filters</h2><button type="button" className="text-xs font-semibold text-blue-700 hover:underline" onClick={reset}>Clear all</button></div>
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Work type</p>
                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                            <button type="button" className="hn-quick-filter" aria-pressed={!jobType} onClick={()=>chooseType("")}>All jobs{!jobType && <span aria-hidden="true">✓</span>}</button>
                            {types.map(type=><button key={type} type="button" className="hn-quick-filter" aria-pressed={jobType===type} onClick={()=>chooseType(type)}>{type}{jobType===type && <span aria-hidden="true">✓</span>}</button>)}
                        </div>
                        <p className="mb-3 mt-6 text-xs font-semibold uppercase tracking-wider text-slate-500">Location</p>
                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                            {["Remote","Noida","Bengaluru","Hyderabad"].map(place=><button key={place} type="button" className="hn-quick-filter" aria-pressed={location===place} onClick={()=>{const next=new URLSearchParams(params);if(location===place)next.delete("location");else next.set("location",place);next.delete("page");setParams(next);}}>{place}{location===place && <span aria-hidden="true">✓</span>}</button>)}
                        </div>
                    </div>
                    <div className="rounded-2xl bg-[#253649] p-5 text-white">
                        <Briefcase size={25} className="mb-4 text-sky-200"/>
                        <h2 className="text-lg font-semibold leading-tight">Explore with confidence</h2>
                        <p className="mt-3 text-sm leading-relaxed text-slate-300">Demo listings are practice opportunities. Salaries and requirements are illustrative, and applications are disabled.</p>
                    </div>
                </aside>
                <section className="min-w-0">
                    {loading ? <div role="status" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({length:6},(_,i)=><div key={i} className="panel h-64 animate-pulse bg-slate-100"/>)}<span className="sr-only">Loading jobs...</span></div>
                    : error ? <div role="alert" className="panel space-y-3"><p className="text-red-700">{error}</p><button className="btn-secondary" onClick={()=>setRetry(i=>i+1)}>Try again</button></div>
                    : <>
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-2"><div className="flex flex-wrap items-center gap-3"><h2 className="hn-section-title !text-2xl">Available opportunities</h2><span className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm font-semibold">{data.total}</span></div><span className="text-xs font-medium text-slate-500">Latest listings</span></div>
                        {data.jobs.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{data.jobs.map(job=><JobCard key={job._id} job={job}/>)}</div> : <div className="panel py-14 text-center"><Briefcase className="mx-auto mb-3 text-blue-500" size={32}/><h3 className="text-lg font-semibold">No matching jobs</h3><p className="mt-2 text-slate-500">Try a different keyword or clear your filters.</p><button className="btn-secondary mt-4" onClick={reset}>Clear filters</button></div>}
                        {(data.totalPages>1 || page>1) && <nav aria-label="Job results pages" className="mt-7 flex flex-wrap items-center justify-center gap-3"><button className="btn-secondary inline-flex items-center gap-1 !px-3" disabled={page<=1} onClick={()=>goToPage(page-1)}><ChevronLeft size={16}/>Previous</button><span className="text-sm text-slate-600">Page {page} of {Math.max(data.totalPages,1)}</span><button className="btn-secondary inline-flex items-center gap-1 !px-3" disabled={page>=data.totalPages} onClick={()=>goToPage(page+1)}>Next<ChevronRight size={16}/></button></nav>}
                    </>}
                </section>
            </div>
        </div>
    );
}
