const { MAX_RESUME_BYTES, isResumeDataSizeAllowed, isValidPdf, cleanOriginalName, readResumeBuffer } = require("../services/resumeStorage");
const Profile = require("../models/Profile");

const sample = Buffer.from("%PDF-1.7\nfictional test content");

test("accepts a PDF signature and rejects invalid and oversized input", () => {
    expect(isValidPdf(sample)).toBe(true);
    expect(isValidPdf(Buffer.from("not a PDF"))).toBe(false);
    const oversized = Buffer.alloc(MAX_RESUME_BYTES + 1);
    sample.copy(oversized);
    expect(isValidPdf(oversized)).toBe(false);
});

test("reads persisted bytes without depending on local disk", async () => {
    const result = await readResumeBuffer({
        resume: { filename: "sample.pdf", storage: "mongodb" },
        resumeData: sample
    });
    expect(result.equals(sample)).toBe(true);
});

test("missing MongoDB resume reports need for re-upload", async () => {
    await expect(readResumeBuffer({resume:{filename:"sample.pdf",storage:"mongodb"}})).rejects.toMatchObject({status:404});
});

test("rejects untrusted legacy filename", async () => {
    await expect(readResumeBuffer({resume:{filename:"../private.pdf"}})).rejects.toMatchObject({status:404});
});

test("PDF bytes are excluded from normal profile JSON", () => {
    const profile = new Profile({resumeData:sample, resume:{filename:"sample.pdf",storage:"mongodb"}});
    expect(Profile.schema.path("resumeData").options.select).toBe(false);
    expect(profile.toJSON().resumeData).toBeUndefined();
});

test("sanitizes original filenames",()=>{
    expect(cleanOriginalName("C:\\fakepath\\sample.pdf")).toBe("sample.pdf");
    expect(cleanOriginalName("resume.exe")).toBe("resume.pdf");
});


test("allows regular Buffers and Mongoose's BSON Binary update values", async () => {
    const bufferPath = Profile.schema.path("resumeData");
    const binary = bufferPath.castForQuery(null, sample);
    expect(binary._bsontype).toBe("Binary");
    expect(isResumeDataSizeAllowed(sample)).toBe(true);
    expect(isResumeDataSizeAllowed(binary)).toBe(true);
    expect(isResumeDataSizeAllowed(bufferPath.castForQuery(null, Buffer.alloc(MAX_RESUME_BYTES + 1)))).toBe(false);
    await expect(bufferPath.doValidate(binary, null, { updateValidator: true })).resolves.toBeUndefined();
});
