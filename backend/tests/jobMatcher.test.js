const { extractSkills, matchJob, generateSuggestions } = require("../utils/jobMatcher");
const { getPagination } = require("../utils/pagination");

test("skill aliases and duplicate requirements are normalized", () => {
    const result = matchJob(extractSkills("ReactJS, Node.js, Mongo DB"), ["React", "React.js", "NodeJS", "MongoDB", "Python"]);
    expect(result.matchScore).toBe(75);
    expect(result.totalSkills).toBe(4);
    expect(result.missingSkills).toEqual(["Python"]);
});
test("no requirements produces no score instead of an inflated percentage", () => {
    expect(matchJob(["React"], []).matchScore).toBeNull();
});
test("does not confuse JavaScript with Java or C++ with C", () => {
    const skills = extractSkills("JavaScript, C++");
    expect(skills).toContain("JavaScript");
    expect(skills).toContain("C++");
    expect(skills).not.toContain("Java");
    expect(skills).not.toContain("C");
});
test("suggestions identify missing skills and labelled projects", () => {
    const suggestions = generateSuggestions(["Docker"], "Education: BTech");
    expect(suggestions.some(item => item.includes("Docker"))).toBe(true);
    expect(suggestions.some(item => item.includes("projects section"))).toBe(true);
});
test("pagination uses defaults, bounds and rejects invalid values", () => {
    expect(getPagination()).toEqual({ page: 1, limit: 12, skip: 0 });
    expect(getPagination({page: "3", limit: "5"})).toEqual({page: 3, limit: 5, skip: 10});
    expect(getPagination({page: "0", limit: "999"})).toEqual({page: 1, limit: 50, skip: 0});
    expect(getPagination({page: ["1"], limit: "3.5"})).toEqual({page: 1, limit: 12, skip: 0});
});
