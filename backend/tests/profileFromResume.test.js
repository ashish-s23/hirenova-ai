const extract = require("../utils/profileFromResume");

test("extracts supported profile fields without changing account identity", () => {
    const fields = extract([
        "Sample Candidate | test@example.org",
        "+91 98765 43210 | Location: Noida",
        "github.com/demo | linkedin.com/in/example | https://example.netlify.app",
        "Summary", "I build accessible apps.",
        "Education", "Example College", "B.Tech in Computer Science 2023 - 2027",
        "Experience", "Developer Intern | Sample Labs | Jun 2025 - Aug 2025",
        "Skills", "React.js, NodeJS, C++, MongoDB, JavaScript, Git, React"
    ].join("\n"));
    expect(fields).toEqual({
        phone:"+91 98765 43210", location:"Noida",
        github:"https://github.com/demo", linkedin:"https://linkedin.com/in/example",
        portfolio:"https://example.netlify.app/", bio:"I build accessible apps.",
        skills:["C++","JavaScript","React","Node.js","MongoDB","Git"],
        education:[{institution:"Example College", degree:"B.Tech", fieldOfStudy:"Computer Science", startYear:2023, endYear:2027}],
        experience:[{position:"Developer Intern",company:"Sample Labs",duration:"Jun 2025 - Aug 2025"}]
    });
});

test("avoids false matches and missing text", () => {
    expect(extract("-- 1 of 1 --")).toEqual({});
    expect(extract("Skills: JavaScript, C#")).toEqual({skills:["JavaScript","C#"]});
    expect(extract("https://github.com/example")).toEqual({github:"https://github.com/example"});
});
