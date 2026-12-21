import { X, Plus } from "lucide-react";

export function cleanSkills(input) {
    let raw = Array.isArray(input) ? input.map(s=>typeof s==="string"?s:s?.name).join(",") : String(input || "");
    if (/^\s*[[{]/.test(raw)) {
        try {
            const data = JSON.parse(raw);
            raw = [data].flat().map(s=>typeof s==="string"?s:s?.name).filter(Boolean).join(",");
        } catch { return []; }
    }
    const seen = new Set();
    return raw.split(/[,;\n]/).map(s=>s.trim()).filter(s=>{
        const key=s.toLowerCase();
        if (!s || seen.has(key) || /[{}\[\]"]/.test(s)) return false;
        seen.add(key);
        return true;
    });
}
const options = ["React","JavaScript","Node.js","Express.js","MongoDB","Python","SQL","Java","C++","Git","DSA","Power BI","TypeScript","Tailwind CSS","Docker","Machine Learning"];

export default function SkillEditor({skills, draft, setDraft, onChange}) {
    const suggestions = options.filter(s=>!skills.some(x=>x.toLowerCase()===s.toLowerCase()) && s.toLowerCase().includes(draft.trim().toLowerCase())).slice(0,6);
    function add(value) {
        const incoming=cleanSkills(value);
        if (!incoming.length) return;
        onChange(cleanSkills([...skills,...incoming]));
        setDraft("");
    }
    return <section className="panel">
        <label htmlFor="hn-competency-entry" className="text-xl font-bold">Skills</label>
        <div className="my-3 flex flex-wrap gap-2">{skills.map(skill=><button key={skill} type="button" aria-label={"Remove "+skill}
            className="inline-flex max-w-full items-center gap-2 rounded-full bg-blue-100 px-3 py-2 text-sm font-medium text-blue-900"
            onClick={()=>onChange(skills.filter(s=>s!==skill))}><span className="break-all">{skill}</span><X size={15}/></button>)}</div>
        <div className="flex items-center gap-2">
            <input id="hn-competency-entry" className="field min-w-0" autoComplete="off" spellCheck={false} value={draft}
                aria-describedby="skill-guide" placeholder="Type a skill" onChange={e=>{
                    const value=e.target.value;
                    if (/[,;\n]/.test(value) && cleanSkills(value).length) add(value);
                    else setDraft(value);
                }} onKeyDown={e=>{
                    if (e.key==="Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); add(draft); }
                }}/>
            <button className="btn-primary" type="button" disabled={!cleanSkills(draft).length} onClick={()=>add(draft)}>Add</button>
        </div>
        <p className="mt-2 text-xs text-slate-600" id="skill-guide">Press Enter or separate skills with commas. Select a saved skill to remove it.</p>
        <div className="mt-4 flex flex-wrap gap-2">{suggestions.map(s=><button key={s} type="button" onClick={()=>add(s)}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-sm hover:bg-slate-100"><Plus size={14}/>{s}</button>)}</div>
    </section>;
}
