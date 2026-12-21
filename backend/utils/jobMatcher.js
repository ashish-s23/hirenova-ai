const skills = require("./skills");

const aliases = {
    "react.js": "react",
    "reactjs": "react",
    "nodejs": "node.js",
    "node js": "node.js",
    "express": "express.js",
    "expressjs": "express.js",
    "mongodb": "mongodb",
    "mongo db": "mongodb",
    "js": "javascript",
    "ts": "typescript",
    "data structures and algorithms": "dsa",
    "natural language processing": "nlp",
    "object oriented programming": "oop",
    "restful api": "rest api",
    "restful apis": "rest api",
    "rest apis": "rest api"
};

const normalizeSkill = (skill) => {

    const value = String(skill)
        .toLowerCase()
        .trim();

    return aliases[value] || value;
};

const escapeRegex = (value) => {

    return value.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );
};

const containsSkill = (text, skill) => {

    const normalized = normalizeSkill(skill);

    const variants = [
        normalized,
        ...Object.keys(aliases).filter(
            key => aliases[key] === normalized
        )
    ];

    return variants.some(variant => {

        const pattern = new RegExp(
            `(^|[^a-z0-9_+#.-])${escapeRegex(variant)}(?=$|[^a-z0-9_+#-]|\\.(?![a-z0-9]))`,
            "i"
        );

        return pattern.test(text);
    });
};

const extractSkills = (text) => {

    return skills.filter(skill =>
        containsSkill(text, skill)
    );
};

const matchJob = (resumeSkills, jobRequirements, resumeText = "") => {

    const candidateSkills = new Set(
        resumeSkills.map(normalizeSkill)
    );

    const uniqueRequirements = new Map();

    for (const requirement of jobRequirements || []) {

        if (String(requirement).trim()) {

            uniqueRequirements.set(
                normalizeSkill(requirement),
                requirement
            );
        }
    }

    const matchedSkills = [];
    const missingSkills = [];

    for (const [normalized, original] of uniqueRequirements) {

        if (
            candidateSkills.has(normalized) ||
            containsSkill(resumeText, original)
        ) {

            matchedSkills.push(original);

        } else {

            missingSkills.push(original);
        }
    }

    const totalSkills = uniqueRequirements.size;

    const matchScore = totalSkills === 0
        ? null
        : Math.round(
            (matchedSkills.length / totalSkills) * 100
        );

    return {
        matchScore,
        matchedSkills,
        missingSkills,
        totalSkills
    };
};

const generateSuggestions = (missingSkills, resumeText) => {

    const suggestions = [];

    if (missingSkills.length > 0) {

        suggestions.push(
            `Consider learning these skills: ${missingSkills.join(", ")}.`
        );
    }

    if (!/\bprojects?\b/i.test(resumeText)) {

        suggestions.push(
            "Consider adding a projects section with relevant practical work."
        );
    }

    if (!/\beducation\b/i.test(resumeText)) {

        suggestions.push(
            "Check whether your education section is clearly labelled."
        );
    }

    if (!/\bexperience\b/i.test(resumeText)) {

        suggestions.push(
            "Consider including relevant experience or internship details."
        );
    }

    if (!/github\.com/i.test(resumeText)) {

        suggestions.push(
            "Consider adding a GitHub or project portfolio link if available."
        );
    }

    if (suggestions.length === 0) {

        suggestions.push(
            "Your resume covers the checked sections. Review its clarity and relevance."
        );
    }

    return suggestions;
};

module.exports = {
    extractSkills,
    matchJob,
    generateSuggestions
};