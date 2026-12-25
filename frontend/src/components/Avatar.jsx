import { useState, useSyncExternalStore } from "react";
import { Camera } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const choices = [
    ["Fox","🦊","#ffead5"], ["Panda","🐼","#e4ebf8"],
    ["Owl","🦉","#f7e6cf"], ["Whale","🐳","#d7efff"],
    ["Sunflower","🌻","#fef2c6"], ["Mountain","🏔️","#d9f3ec"],
    ["Planet","🪐","#ebe2ff"], ["Rocket","🚀","#fce2ed"]
];
function subscribe(refresh) {
    window.addEventListener("storage", refresh);
    window.addEventListener("hn-picture", refresh);
    return () => {
        window.removeEventListener("storage", refresh);
        window.removeEventListener("hn-picture", refresh);
    };
}
function usePicture() {
    const { user } = useAuth();
    const id = user?._id || user?.id;
    const key = "hn-picture:" + id;
    const picture = useSyncExternalStore(subscribe, () => {
        try { return id ? localStorage.getItem(key) : null; } catch { return null; }
    }, () => null);
    function choose(value) {
        try {
            if (!id) throw new Error();
            if (value) localStorage.setItem(key,value);
            else localStorage.removeItem(key);
            window.dispatchEvent(new Event("hn-picture"));
        } catch { toast.error("Unable to save this picture in your browser."); }
    }
    return { picture, choose, user };
}

export default function Avatar({ size=40 }) {
    const {picture,user} = usePicture();
    const preset = choices.find(([name]) => name === picture);
    const initials = user?.name?.trim().split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase() || "H";
    return <span aria-hidden="true" className="inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-bold text-[#1d3348]"
        style={{width:size,height:size,fontSize:size*(preset ? .56 : .36),background:preset?.[2] || "#d6eaf8"}}>
        {picture?.startsWith("data:image/jpeg;base64,") ? <img src={picture} className="h-full w-full object-cover" alt=""/> : preset?.[1] || initials}
    </span>;
}

export function PicturePicker() {
    const {picture,choose,user} = usePicture();
    const [busy,setBusy] = useState(false);
    async function selectPhoto(e) {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 5242880)
            return toast.error("Choose a JPG, PNG or WebP up to 5 MB.");
        setBusy(true);
        let bitmap;
        try {
            bitmap = await createImageBitmap(file);
            const side = Math.min(bitmap.width,bitmap.height);
            const canvas = document.createElement("canvas");
            canvas.width = canvas.height = 256;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "white";
            ctx.fillRect(0,0,256,256);
            ctx.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,256,256);
            choose(canvas.toDataURL("image/jpeg",.86));
        } catch { toast.error("Could not read this image. Try another picture."); }
        finally { bitmap?.close(); setBusy(false); }
    }
    return <section className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-amber-50 p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-4">
            <Avatar size={86}/>
            <div className="min-w-0 flex-1 break-words"><h2 className="text-2xl font-bold tracking-tight">{user.name}</h2><p className="text-sm text-slate-600">{user.email}</p></div>
            <label className="btn-secondary inline-flex cursor-pointer items-center gap-2 text-sm focus-within:ring-2"><Camera size={17}/>{busy?"Processing…":"Choose photo"}
                <input type="file" className="sr-only" disabled={busy} accept="image/jpeg,image/png,image/webp" onChange={selectPhoto}/>
            </label>
        </div>
        <fieldset disabled={busy} className="mt-5 flex flex-wrap items-center gap-2">
            <legend className="mb-2 text-sm font-semibold">Profile picture</legend>
            {choices.map(([name,symbol,background])=><button key={name} type="button" title={name} aria-label={name} aria-pressed={picture===name}
                className="grid h-11 w-11 place-items-center rounded-full text-2xl hover:ring-2 hover:ring-blue-300 aria-pressed:ring-2 aria-pressed:ring-blue-700 aria-pressed:ring-offset-2"
                style={{background}} onClick={()=>choose(name)}>{symbol}</button>)}
            {picture && <button type="button" className="px-2 text-sm font-semibold text-blue-700" onClick={()=>choose(null)}>Use initials</button>}
        </fieldset>
        <p className="mt-3 text-xs text-slate-600">Picture changes save immediately in this browser only. JPG, PNG or WebP up to 5 MB.</p>
    </section>;
}
