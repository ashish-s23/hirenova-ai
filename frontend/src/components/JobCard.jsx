import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin, Briefcase, Clock3 } from "lucide-react";

const palettes = [
    {background:"#e4edfa", accent:"#355f8c"},
    {background:"#f9e6d8", accent:"#875330"},
    {background:"#e7e2f7", accent:"#5c4e99"},
    {background:"#dff1e8", accent:"#386c53"},
    {background:"#f5e2eb", accent:"#955777"},
    {background:"#e9edf2", accent:"#56677b"},
];
export default function JobCard({job}) {
    const company=job.company?.name || "Company";
    const initials=company.trim().split(/\s+/).slice(0,2).map(word=>word[0]).join("").toUpperCase();
    const hash=Array.from(String(job._id || job.title || company)).reduce((value,ch)=>(value*31+ch.charCodeAt(0))>>>0,0);
    const {background,accent}=palettes[hash % palettes.length];
    return (
        <article className="hn-job-card">
            <div className="hn-job-body" style={{"--job-tint": background, "--job-accent": accent}}>
                <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-bold shadow-sm" style={{color:accent}} aria-hidden="true">{initials}</span>
                    {job.isDemo && <span className="rounded-full bg-white/85 px-2.5 py-1 text-xs font-semibold text-slate-700">Demo job</span>}
                </div>
                <p className="text-sm font-medium text-slate-600">{company}</p>
                <h3 className="mt-1 text-[21px] font-bold leading-tight tracking-tight text-slate-950"><Link className="hover:underline" to={"/jobs/"+job._id}>{job.title}</Link></h3>
                <div className="mt-3 flex flex-wrap gap-1.5"><span className="hn-chip"><Briefcase size={12}/>{job.jobType}</span><span className="hn-chip"><Clock3 size={12}/>{job.experience===0?"Entry level":job.experience+"+ year(s)"}</span></div>
                <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-relaxed text-slate-600">{job.description}</p>
                <div className="mt-auto flex flex-wrap gap-1.5 pt-4">{job.requirements?.slice(0,4).map((skill,i)=><span key={i} className="hn-skill">{skill}</span>)}</div>
            </div>
            <div className="hn-job-footer">
                <div className="min-w-0"><p className="text-[11px] font-medium text-slate-500">{job.isDemo?"Illustrative salary":"Annual salary"}</p><p className="mt-0.5 font-bold text-slate-950">{job.salary==null?"Not specified":<>₹{job.salary.toLocaleString("en-IN")}<span className="text-xs font-normal text-slate-500"> /yr</span></>}</p><p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500"><MapPin size={12}/>{job.location}</p></div>
                <Link to={"/jobs/"+job._id} className="hn-job-link">Details <ArrowUpRight size={15}/></Link>
            </div>
        </article>
    );
}
