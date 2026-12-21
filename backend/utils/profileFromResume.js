const vocabulary = require("./skills");

const headings = {
    summary: /^(?:professional summary|summary|profile|objective|career objective|about me|professional profile)$/i,
    education: /^(?:education|academic qualifications?|academic background|education details)$/i,
    experience: /^(?:(?:professional|work|internship|relevant|industry) )?(?:experience|employment history|internships?)s?$/i,
    skills: /^(?:(?:technical|core|professional|key) )?skills(?: and tools)?$/i,
    other: /^(?:projects|personal projects|academic projects|certifications?|achievements?|awards|languages|interests|hobbies|references|positions of responsibility|publications|volunteering|training|extracurricular activities)$/i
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
    const result=[];
    const role=/\b(?:intern|engineer|developer|designer|analyst|consultant|manager|associate|trainee|lead|specialist|researcher|architect|programmer)\b/i;
    const dates=/\b(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+)?(?:19|20)\d{2}\s*(?:[-–—]|to)\s*(?:present|current|now|(?:[a-z]+\.?\s+)?(?:19|20)\d{2})\b/i;
    for (let i=0;i<lines.length && result.length<8;i++) {
        const line=lines[i];
        if (!role.test(line) || line.length>185 || /^[•*-]/.test(line)) continue;
        const duration=line.match(dates)?.[0] || lines[i+1]?.match(dates)?.[0];
        const parts=line.replace(dates,"").split(/\s*[|•]\s*|\s+(?:at|@|[-–—])\s+|,\s+/i).map(p=>p.trim()).filter(Boolean);
        const position=parts.find(p=>role.test(p));
        let company=parts.find(p=>p!==position);
        if (!company && duration && lines[i+1]?.match(dates)) company=lines[i+1].replace(dates,"").replace(/[\s|–—-]+$/,"");
        if (position && company && company.length<100 && !role.test(company)) {
            result.push({position,company,duration:duration || ""});
        }
    }
    return result;
}

module.exports = function profileFromResume(text) {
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
    const links=header.match(/(?:https?:\/\/|www\.|(?:github|linkedin)\.com\/)[^\s|<>()•]+/gi) || [];
    for (const raw of links) {
        try {
            const url=new URL((/^https?:/i.test(raw)?"":"https://")+raw.replace(/[.,;]+$/,""));
            if (url.username || url.password || !url.hostname.includes(".")) continue;
            const host=url.hostname.replace(/^www\./,"");
            const slug=url.pathname.split("/")[1];
            if (host==="github.com" && slug) fields.github ||= "https://github.com/"+slug;
            else if (/^(?:[a-z]{2}\.)?linkedin\.com$/.test(host) && url.pathname.startsWith("/in/")) fields.linkedin ||= url.origin+url.pathname;
            else if (/portfolio|personal website|website/i.test(lines.slice(0,12).find(l=>l.includes(raw)) || "") || /\.(?:netlify\.app|vercel\.app|github\.io)$/.test(host)) {
                if (!/(github|linkedin|leetcode|codechef|codeforces)\.com$/.test(host)) fields.portfolio ||= url.origin+url.pathname;
            }
        } catch { /* Ignore incomplete URLs. */ }
    }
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
