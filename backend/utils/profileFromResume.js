const vocabulary = require("./skills");

const headings = {
    summary: /^(?:professional summary|summary|profile|objective|career objective|about me|professional profile)$/i,
    education: /^(?:education|academic qualifications?|academic background|education details)$/i,
    experience: /^(?:(?:professional|work|internship|relevant|industry) )?(?:experience|employment history|work history|industrial training|internships?)s?$/i,
    skills: /^(?:(?:technical|core|professional|key) )?skills(?: and tools)?$/i,
    other: /^(?:projects|technical projects|project experience|key projects|competitive programming|coding profiles|links|personal projects|academic projects|certifications?|achievements?|awards|languages|interests|hobbies|references|positions of responsibility|publications|volunteering|training|extracurricular activities)$/i
};

function sectionsOf(lines) {
    const sections = { header:[], summary:[], experience:[], education:[], skills:[], other:[] };
    let key = "header";
    for (const line of lines) {
        const [title,...rest] = line.split(":");
        const heading = Object.keys(headings).find(k=>headings[k].test(title.trim()));
        if (heading) {
            key = heading;
            if (rest.join(":").trim()) sections[key].push(rest.join(":").trim());
        } else sections[key].push(line);
    }
    return sections;
}

function educationFrom(lines) {
    const result = [];
    const school = /\b(?:university|college|institute|school|academy|polytechnic|IIT|NIT|IIIT)\b/i;
    const degree = /\b(?:[BM]\.?\s?(?:Tech|Sc|E|A|CA|BA|Com)|Ph\.?D|Bachelor(?:'s)?|Master(?:'s)?|Diploma)\b/i;
    let item = {};
    function finish() {
        if (item.institution || item.degree) result.push(item);
        item = {};
    }
    for (const line of lines.slice(0,35)) {
        const years = line.match(/\b(?:19|20)\d{2}\b/g) || [];
        const clean = line.replace(/\b(?:19|20)\d{2}\b/g,"").replace(/^[\s|,–—-]+|[\s|,–—-]+$/g,"");
        for (const part of clean.split(/\s*[|•]\s*/)) {
            if (school.test(part)) {
                if (item.institution) finish();
                item.institution = part.slice(0,160);
            } else if (degree.test(part)) {
                if (item.degree) finish();
                const [name,field] = part.split(/\s+(?:in|[-–—])\s+/i);
                item.degree = name.slice(0,120);
                if (field) item.fieldOfStudy = field.slice(0,120);
            } else if (item.degree && !item.fieldOfStudy && /engineering|computer science|information technology/i.test(part)) {
                item.fieldOfStudy = part.slice(0,120);
            }
        }
        if (years.length===2 && years[0]<=years[1]) {
            item.startYear=Number(years[0]);
            item.endYear=Number(years[1]);
        }
    }
    finish();
    return result.slice(0,6);
}

function experienceFrom(lines) {
    const role = /\b(?:intern|internship|engineer|developer|designer|analyst|consultant|manager|associate|trainee|lead|specialist|researcher|architect|programmer|apprentice|assistant|executive|coordinator|freelancer|SDE|SWE|tester|administrator|officer|writer|accountant)\b/i;
    const dates = /\b(?:(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?[\s,]+|\d{1,2}[/.]))?(?:19|20)\d{2}\s*(?:[-–—]|to)\s*(?:present|current|now|ongoing|(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?[\s,]+|\d{1,2}[/.])?(?:19|20)\d{2})\b/i;
    const bullet = /^[•●▪◦*➢–-]\s*/;
    const cleanup = line => (line || "").replace(dates,"").replace(/^[\s|,():–—-]+|[\s|,():–—-]+$/g,"").trim();
    const isTitle = line => line && !bullet.test(line) && line.length < 165 && role.test(cleanup(line)) && !/[.!?]$/.test(line);
    const isCompany = line => line && !bullet.test(line) && !isTitle(line) && cleanup(line).length>1 &&
        cleanup(line).length<95 && !/^(?:remote|hybrid|on[- ]site|https?:|built |created |developed |implemented )|[.!?]$/i.test(cleanup(line));
    const entries = [];
    for (let i=0;i<lines.length && entries.length<12;i++) {
        if (!isTitle(lines[i])) continue;
        const parts = cleanup(lines[i]).split(/\s*[|•]\s*|\s+(?:at|@|[-–—])\s+|,\s+/i).filter(Boolean);
        const position = parts.find(part=>role.test(part));
        if (!position) continue;
        let start=i, end=i;
        let company=parts.find(part=>part!==position && isCompany(part));
        if (!company) {
            const before=lines[i-1], after=lines[i+1];
            if (i-1 > (entries.at(-1)?.end ?? -1) && isCompany(before) && (dates.test(before) || !isCompany(after) || i===1)) start--;
            else if (isCompany(after)) end++;
            else if (dates.test(after || "") && isCompany(lines[i+2])) end+=2;
            company=cleanup(lines[start<i?start:end]).split("|")[0].trim();
            if (start===end) company="";
        }
        if (dates.test(lines[end+1] || "") && !cleanup(lines[end+1])) end++;
        if (start>0 && dates.test(lines[start-1]) && !cleanup(lines[start-1]) && start-1>(entries.at(-1)?.end ?? -1)) start--;
        const duration=lines.slice(start,end+1).join(" ").match(dates)?.[0] || "";
        if (!company && !duration) continue;
        entries.push({start,end,company,position,duration});
        i=end;
    }
    return entries.map(({end,company,position,duration},index)=>{
        const description=lines.slice(end+1,entries[index+1]?.start ?? lines.length)
            .map(line=>line.replace(bullet,"")).join("\n").trim().slice(0,1600);
        return {company,position,duration,...(description?{description}:{})};
    });
}

function resumeLinks(lines, embedded) {
    const fields={}, extra=new Set();
    const pattern=/(?:https?:\/\/|www\.|(?:github|linkedin|leetcode|codechef|codeforces|hackerrank)\.com\/|[\w-]+\.(?:netlify\.app|vercel\.app|github\.io)\b)[^\s|<>()•]*/gi;
    const found=lines.flatMap((line,index)=>(line.match(pattern)||[]).map(url=>({url,text:line,header:index<12})));
    for (const {url:raw,text="",header=false} of [...found,...embedded]) {
        if (typeof raw!=="string" || raw.length>1500 || /^(?!https?:)[\w+.-]+:/i.test(raw)) continue;
        try {
            const url=new URL((/^https?:\/\//i.test(raw)?"":"https://")+raw.replace(/[.,;]+$/,""));
            if (!["https:","http:"].includes(url.protocol) || url.username || url.password || !url.hostname.includes(".")) continue;
            const host=url.hostname.replace(/^www\./,"");
            const path=url.pathname.split("/").filter(Boolean);
            if (host==="github.com" && path.length===1 && !fields.github) fields.github=url.origin+url.pathname;
            else if (/^(?:[a-z]{2}\.)?linkedin\.com$/.test(host) && path[0]==="in" && path[1] && !fields.linkedin) fields.linkedin=url.origin+url.pathname;
            else if (!fields.portfolio && !/(github|linkedin|leetcode|codechef|codeforces|hackerrank)\.com$/.test(host) &&
                (/portfolio|personal website/i.test(host+" "+text) || (header && !path.length && /\.(?:netlify\.app|vercel\.app|github\.io)$/.test(host)))) fields.portfolio=url.href;
            else extra.add(url.href);
        } catch { /* Ignore invalid targets. */ }
    }
    const main=Object.values(fields).map(link=>link.replace(/\/$/,""));
    const links=[...extra].filter(link=>!main.includes(link.replace(/\/$/,""))).slice(0,40);
    if (links.length) fields.additionalLinks=links;
    return fields;
}

module.exports = function profileFromResume(text, embedded = []) {
    const lines = text.slice(0,80000).normalize("NFKC").split(/\r?\n/)
        .map(line=>line.trim().replace(/\s+/g," ").slice(0,500))
        .filter(line=>line && !/^--\s*\d+\s*of\s*\d+\s*--$/i.test(line));
    const sections=sectionsOf(lines);
    const header=lines.slice(0,12).join("\n");
    const fields={};
    const phone=header.match(/(?<![\d-])(?:\+?91[ .-]?)?[6-9]\d{4}[ .-]?\d{5}(?!\d)/)?.[0]
        || header.match(/(?:mobile|phone|tel|contact)\s*:?\s*(\+?[\d(][\d ().-]{7,22}\d)/i)?.[1];
    if (phone && /^\d{10,15}$/.test(phone.replace(/\D/g,""))) fields.phone=phone;
    const place=header.match(/(?:^|[|\n•])\s*(?:location|city|based in)\s*:?\s+([^|\n•]{2,90})/i)?.[1];
    if (place) fields.location=place.trim();
    if (sections.summary.length) fields.bio=sections.summary.join(" ").slice(0,650);
    Object.assign(fields, resumeLinks(lines, embedded));
    const source=(sections.skills.length ? sections.skills : lines.filter(l=>!/@|https?:|github\.com/i.test(l))).join(" ")
        .replace(/\b(Node|Express|Next|Vue)\s*\.?\s*js\b/gi,"$1.js").replace(/\bReact\.?js\b/gi,"React");
    const skills=vocabulary.filter(skill=>{
        const escaped=skill.replace(/[.*+?^$()|[\]\\]/g,"\\$&");
        return new RegExp("(?<![\\w+#])"+escaped+"(?![\\w+#])",skill==="Go" || skill==="C"?"":"i").test(source);
    });
    if (skills.length) fields.skills=skills;
    const education=educationFrom(sections.education);
    const experience=experienceFrom(sections.experience);
    if (education.length) fields.education=education;
    if (experience.length) fields.experience=experience;
    return fields;
};
