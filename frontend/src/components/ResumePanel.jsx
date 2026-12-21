import { useRef, useState } from "react";
import { UploadCloud, FileText, Download, Trash2, X, Sparkles, Loader2, Lock } from "lucide-react";

function sizeLabel(bytes) {
    return bytes < 1048576 ? Math.ceil(bytes / 1024) + " KB" : (bytes / 1048576).toFixed(1) + " MB";
}

export default function ResumePanel({
    resume, available, file, onChoose, onUpload, onAutofill, onDownload,
    onDelete, uploading, reading, deleting, saving, notice
}) {
    const input = useRef(null);
    const [dragging, setDragging] = useState(false);
    const [error, setError] = useState("");
    const busy = uploading || reading || deleting || saving;
    const saved = Boolean(resume?.filename);
    function choose(files) {
        if (busy || !files?.length) return;
        const pdf = files[0];
        let issue = "";
        if (files.length !== 1) issue = "Choose one resume at a time.";
        else if (!/\.pdf$/i.test(pdf.name) || !pdf.size) issue = "Choose a non-empty PDF file.";
        else if (pdf.size > 5 * 1024 * 1024) issue = "Choose a PDF no larger than 5 MB.";
        setError(issue);
        onChoose(issue ? null : pdf);
    }
    const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700";
    const icon = "inline-grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-100";
    return (
        <fieldset disabled={busy} aria-labelledby="resume-heading" className="panel min-w-0 !p-4 sm:!p-6">
            <h2 id="resume-heading" className="text-xl font-bold tracking-tight">Resume</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Autofill your profile from the first five pages. Review the details before saving.
            </p>
            <input ref={input} type="file" hidden accept=".pdf,application/pdf"
                aria-label="Choose resume PDF" onChange={event=>{
                    choose(event.target.files);
                    event.target.value = "";
                }}/>

            {saved && <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 p-3 sm:p-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-700"><FileText size={23}/></span>
                <div className="min-w-0 flex-1 basis-36">
                    <p className="break-all text-sm font-semibold">{resume.originalName || "Resume.pdf"}</p>
                    {available ? <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600"/>Saved resume
                    </p> : <p className="text-sm text-amber-800">File unavailable. Upload a new PDF below.</p>}
                </div>
                <div className="flex items-center gap-2">
                    {available && <button type="button" className={icon} title="Download resume" aria-label="Download resume" onClick={onDownload}><Download size={17}/></button>}
                    <button type="button" className={icon+" hover:!bg-rose-50 hover:!text-rose-700"} title="Delete saved resume" aria-label="Delete saved resume" onClick={onDelete}>
                        {deleting ? <Loader2 className="animate-spin" size={17}/> : <Trash2 size={17}/>}
                    </button>
                </div>
                {available && !file && <button type="button" onClick={onAutofill} className={primary+" w-full sm:w-auto"}>
                    {reading ? <Loader2 className="animate-spin" size={17}/> : <Sparkles size={17}/>}
                    {reading ? "Reading PDF…" : "Autofill from saved PDF"}
                </button>}
            </div>}

            <div className={"mt-4 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-dashed p-4 transition sm:p-5 "+
                (dragging ? "border-blue-600 bg-blue-100" : "border-blue-200 bg-blue-50")}
                onDragOver={event=>{ event.preventDefault(); if (!busy) setDragging(true); }}
                onDragLeave={event=>{ if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false); }}
                onDrop={event=>{ event.preventDefault(); setDragging(false); choose(event.dataTransfer.files); }}>
                {file ? <>
                    <div className="min-w-0 flex-1 basis-40" role="status">
                        <p className="break-all text-sm font-semibold">{file.name}</p>
                        <p className="mt-1 text-xs text-slate-600">{sizeLabel(file.size)} · {saved ? "Uploading replaces your saved PDF" : "Ready to upload"}</p>
                    </div>
                    <button type="button" className={icon} aria-label="Remove selected file" onClick={()=>onChoose(null)}><X size={18}/></button>
                    <button type="button" className={primary+" w-full sm:w-auto"} onClick={onUpload}>
                        {uploading ? <Loader2 className="animate-spin" size={17}/> : <Sparkles size={17}/>}
                        {uploading ? "Uploading…" : saved ? "Replace & autofill" : "Upload & autofill"}
                    </button>
                </> : <button type="button" className="flex w-full flex-wrap items-center gap-3 text-left" onClick={()=>input.current.click()}>
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-blue-700 shadow-sm"><UploadCloud size={24}/></span>
                    <span className="min-w-0 flex-1 basis-36">
                        <span className="block font-semibold text-slate-900">{dragging ? "Drop your PDF here" : saved ? "Choose a new resume" : "Drop your resume here"}</span>
                        <span className="mt-1 block text-xs leading-relaxed text-slate-600">Drag and drop or browse · Text PDF up to 5 MB</span>
                    </span>
                    <span className="rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-800">Browse files</span>
                </button>}
            </div>
            {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
            <div role="status" aria-live="polite">
                {notice && <p className="mt-3 rounded-xl bg-slate-100 p-3 text-sm text-slate-800">{notice}</p>}
            </div>
            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                <Lock className="mt-0.5 shrink-0" size={14}/>Recruiters can access your saved resume when you apply to their jobs.
            </p>
        </fieldset>
    );
}
