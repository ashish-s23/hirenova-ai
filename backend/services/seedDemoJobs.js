const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Company = require("../models/Company");
const Job = require("../models/Job");
const { companies, jobs } = require("../data/demoJobs");

const stableId = (key) => crypto.createHash("sha256")
    .update("hirenova-demo-v1:" + key)
    .digest("hex")
    .slice(0, 24);

async function seedDemoJobs() {
    const now = new Date();
    const ownerId = stableId("owner");
    const email = "demonstration-owner@hirenova.invalid";

    // A disabled synthetic owner keeps these listings separate from real recruiters.
    let owner = await User.findById(ownerId);
    if (!owner) {
        const password = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 12);
        owner = await User.findOneAndUpdate(
            { _id: ownerId },
            { $setOnInsert: { name:"HireNova Demo Listings", email, password, role:"recruiter", isBlocked:true } },
            { upsert:true, new:true, runValidators:true }
        );
    }
    if (owner.email !== email || owner.role !== "recruiter" || !owner.isBlocked) {
        throw new Error("Demo owner conflict");
    }

    const companyIds = companies.map((_, index) => stableId("company:" + index));
    await Company.bulkWrite(companies.map((company, index) => ({
        updateOne: {
            filter:{ _id:companyIds[index], userId:ownerId },
            update:{ $setOnInsert:{ ...company, userId:ownerId, description:"Fictional company for HireNova AI portfolio demonstrations.", createdAt:now, updatedAt:now } },
            upsert:true,
            timestamps:false
        }
    })), { timestamps:false });

    const result = await Job.bulkWrite(jobs.map((job, index) => ({
        updateOne: {
            filter:{ _id:stableId("job:" + index), isDemo:true, createdBy:ownerId },
            update:{ $setOnInsert:{
                title:job.title, description:job.description,
                requirements:job.skills, salary:job.salary, location:job.location,
                jobType:job.type, experience:job.experience, position:job.position,
                company:companyIds[job.company], createdBy:ownerId,
                status:"open", isDemo:true, createdAt:now, updatedAt:now
            }},
            upsert:true,
            timestamps:false
        }
    })), { timestamps:false });
    console.log("Demo jobs ready: " + jobs.length + " configured; " + result.upsertedCount + " newly added.");
}

module.exports = seedDemoJobs;
