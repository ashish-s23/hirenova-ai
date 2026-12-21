import { useEffect, useState } from "react";
import api, {
    getError,
    downloadFile
} from "../../api/axios";

import toast from "react-hot-toast";

const Profile = () => {

    const [form, setForm] = useState({
        phone: "",
        bio: "",
        skills: "",
        location: "",
        github: "",
        linkedin: "",
        portfolio: "",
        education: [],
        experience: []
    });

    const [resume, setResume] = useState(null);
    const [resumeAvailable, setResumeAvailable] = useState(false);
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    const fetchProfile = async () => {

        try {

            const res = await api.get("/profile/me");
            const p = res.data.profile;

            setForm({
                phone: p.phone || "",
                bio: p.bio || "",
                skills: p.skills?.join(", ") || "",
                location: p.location || "",
                github: p.github || "",
                linkedin: p.linkedin || "",
                portfolio: p.portfolio || "",
                education: p.education || [],
                experience: p.experience || []
            });

            setResume(p.resume || null);
            setResumeAvailable(res.data.resumeAvailable ?? Boolean(p.resume?.filename));

        } catch (error) {

            if (error.response?.status !== 404) {
                toast.error(getError(error));
            }
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const updateItem = (section, index, key, value) => {

        setForm(prev => ({
            ...prev,
            [section]: prev[section].map((item, i) =>
                i === index ? { ...item, [key]: value } : item
            )
        }));
    };

    const addItem = (section, item) => {

        setForm(prev => ({
            ...prev,
            [section]: [...prev[section], item]
        }));
    };

    const removeItem = (section, index) => {

        setForm(prev => ({
            ...prev,
            [section]: prev[section].filter((_, i) => i !== index)
        }));
    };

    const saveProfile = async (e) => {

        e.preventDefault();

        try {

            await api.put("/profile/update", {
                ...form,
                skills: form.skills.split(",")
                    .map(skill => skill.trim())
                    .filter(Boolean)
            });

            toast.success("Profile updated successfully");

        } catch (error) {

            toast.error(getError(error));
        }
    };

    const uploadResume = async () => {

        if (!file) {
            return toast.error("Select a PDF file");
        }

        if (file.size > 5 * 1024 * 1024) {
            return toast.error("Maximum file size is 5 MB");
        }

        setUploading(true);

        try {

            const data = new FormData();

            data.append("resume", file);

            const res = await api.post(
                "/profile/resume/upload",
                data
            );

            setResume(res.data.resume);
            setResumeAvailable(true);
            setFile(null);

            toast.success("Resume uploaded");

        } catch (error) {

            toast.error(getError(error));

        } finally {

            setUploading(false);
        }
    };

    const handleDownload = async () => {

        try {

            await downloadFile(
                "/profile/resume/download",
                resume?.originalName || "resume.pdf"
            );

        } catch (error) {

            toast.error("Unable to download resume");
        }
    };

    const deleteResume = async () => {

        if (!window.confirm("Delete your resume?")) return;

        try {

            await api.delete("/profile/resume");

            setResume(null);
            setResumeAvailable(false);

            toast.success("Resume deleted");

        } catch (error) {

            toast.error(getError(error));
        }
    };

    return (
        <div className="space-y-6">

            <h1 className="text-3xl font-bold">My Profile</h1>

            <form onSubmit={saveProfile}
                className="panel space-y-4">

                {["phone", "location", "skills",
                    "github", "linkedin", "portfolio"].map(field => (

                    <div key={field}>

                        <label className="mb-1 block capitalize">
                            {field}
                        </label>

                        <input
                            name={field}
                            value={form[field]}
                            onChange={handleChange}
                            className="field"
                            placeholder={field === "skills"
                                ? "React, Node.js, MongoDB"
                                : field}
                        />

                    </div>

                ))}

                <label>Professional Bio</label>

                <textarea
                    name="bio"
                    value={form.bio}
                    onChange={handleChange}
                    className="field"
                    rows={4}
                />

                <h2 className="text-xl font-bold">Education</h2>

                {form.education.map((item, index) => (

                    <div key={index}
                        className="space-y-3 rounded-lg border p-4">

                        {["institution", "degree", "fieldOfStudy",
                            "startYear", "endYear"].map(key => (

                            <input
                                key={key}
                                placeholder={key}
                                type={key.endsWith("Year")
                                    ? "number" : "text"}
                                value={item[key] ?? ""}
                                onChange={e => updateItem(
                                    "education", index, key,
                                    key.endsWith("Year")
                                        ? e.target.value === ""
                                            ? null
                                            : Number(e.target.value)
                                        : e.target.value
                                )}
                                className="field"
                            />

                        ))}

                        <button type="button"
                            className="text-red-600"
                            onClick={() => removeItem("education", index)}>
                            Remove
                        </button>

                    </div>

                ))}

                <button type="button"
                    className="btn-secondary"
                    onClick={() => addItem("education", {
                        institution: "",
                        degree: "",
                        fieldOfStudy: ""
                    })}>
                    + Add Education
                </button>

                <h2 className="text-xl font-bold">Experience</h2>

                {form.experience.map((item, index) => (

                    <div key={index}
                        className="space-y-3 rounded-lg border p-4">

                        {["company", "position", "duration",
                            "description"].map(key => (

                            <input
                                key={key}
                                placeholder={key}
                                value={item[key] || ""}
                                onChange={e => updateItem(
                                    "experience", index, key, e.target.value
                                )}
                                className="field"
                            />

                        ))}

                        <button type="button"
                            className="text-red-600"
                            onClick={() => removeItem("experience", index)}>
                            Remove
                        </button>

                    </div>

                ))}

                <button type="button"
                    className="btn-secondary"
                    onClick={() => addItem("experience", {
                        company: "",
                        position: "",
                        duration: "",
                        description: ""
                    })}>
                    + Add Experience
                </button>

                <div>
                    <button className="btn-primary">
                        Save Profile
                    </button>
                </div>

            </form>

            <div className="panel space-y-4">

                <h2 className="text-xl font-bold">
                    Resume Management
                </h2>

                <p className="text-sm text-slate-500">
                    Upload a PDF (maximum 5 MB). Files are stored in MongoDB. Recruiters whose jobs you apply to can access your resume.
                </p>

                <input
                    type="file"
                    accept="application/pdf,.pdf"
                    className="field"
                    onChange={e => setFile(e.target.files[0])}
                />

                <button
                    onClick={uploadResume}
                    disabled={uploading}
                    className="btn-primary"
                >
                    {uploading ? "Uploading..." : "Upload Resume"}
                </button>

                {resume?.filename && (

                    <div className="rounded-lg bg-slate-100 p-4">

                        <p className="mb-3 font-medium">
                            {resume.originalName}
                        </p>

                        {!resumeAvailable && <p className="mb-3 text-sm text-amber-800">This previously uploaded file is no longer available. Upload your PDF again to enable matching and downloads.</p>}
                        {resumeAvailable && <p className="mb-3 text-sm text-emerald-700">Resume available</p>}
                        <div className="flex flex-wrap gap-3">

                            <button
                                disabled={!resumeAvailable}
                                onClick={handleDownload}
                                className="btn-secondary"
                            >
                                Download
                            </button>

                            <button
                                onClick={deleteResume}
                                className="rounded-lg bg-red-600
                                px-5 py-3 text-white"
                            >
                                Delete
                            </button>

                        </div>

                    </div>

                )}

            </div>

        </div>
    );
};

export default Profile;