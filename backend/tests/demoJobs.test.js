const { jobs, companies } = require("../data/demoJobs");

test("demo data contains exactly twenty distinct job listings", () => {
    expect(jobs).toHaveLength(20);
    expect(new Set(jobs.map(job => job.title)).size).toBe(20);
    for (const job of jobs) {
        expect(companies[job.company]).toBeDefined();
        expect(job.skills.length).toBeGreaterThan(0);
        expect(job.salary).toBeGreaterThan(0);
        expect(["Full-time","Part-time","Internship","Contract"]).toContain(job.type);
        expect(job.position).toBeGreaterThan(0);
    }
});
