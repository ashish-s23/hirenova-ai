import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { getError } from "../../api/axios";
import toast from "react-hot-toast";

const PostJob = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [companies, setCompanies] = useState([]);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        title: "",
        description: "",
        requirements: "",
        salary: "",
        location: "",
        jobType: "Full-time",
        experience: 0,
        position: 1,
        companyId: ""
    });

    useEffect(() => {

        api.get("/company/my-companies")
            .then(res => {
                setCompanies(res.data.companies || []);
            })
            .catch(error => toast.error(getError(error)));

        if (id) {

            api.get(`/job/${id}`)
                .then(res => {

                    const job = res.data.job;

                    setForm({
                        title: job.title,
                        description: job.description,
                        requirements: job.requirements?.join(", ") || "",
                        salary: job.salary,
                        location: job.location,
                        jobType: job.jobType,
                        experience: job.experience,
                        position: job.position,
                        companyId: job.company?._id || job.company
                    });

                })
                .catch(error => toast.error(getError(error)));
        }

    }, [id]);

    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setSaving(true);

        const data = {
            ...form,
            salary: Number(form.salary),
            experience: Number(form.experience),
            position: Number(form.position),
            requirements: form.requirements.split(",")
                .map(skill => skill.trim())
                .filter(Boolean)
        };

        try {

            if (id) {

                delete data.companyId;

                await api.put(`/job/${id}`, data);

                toast.success("Job updated successfully");

            } else {

                await api.post("/job/post", data);

                toast.success("Job posted successfully");
            }

            navigate("/recruiter/jobs");

        } catch (error) {

            toast.error(getError(error));

        } finally {

            setSaving(false);
        }
    };

    return (
        <div>

            <h1 className="mb-6 text-3xl font-bold">
                {id ? "Edit Job" : "Post New Job"}
            </h1>

            <form onSubmit={handleSubmit}
                className="panel space-y-4">

                <label>Company</label>

                <select
                    name="companyId"
                    value={form.companyId}
                    onChange={handleChange}
                    disabled={Boolean(id)}
                    className="field"
                    required
                >

                    <option value="">Select Company</option>

                    {companies.map(company => (

                        <option
                            key={company._id}
                            value={company._id}
                        >
                            {company.name}
                        </option>

                    ))}

                </select>

                {[
                    ["title", "Job Title", "text"],
                    ["location", "Location", "text"],
                    ["salary", "Annual Salary (INR)", "number"],
                    ["experience", "Experience (Years)", "number"],
                    ["position", "Number of Openings", "number"],
                    ["requirements", "Skills (comma separated)", "text"]
                ].map(([name, label, type]) => (

                    <div key={name}>

                        <label className="mb-1 block">{label}</label>

                        <input
                            name={name}
                            type={type}
                            min={type === "number"
                                ? name === "position" ? 1 : 0
                                : undefined}
                            value={form[name]}
                            onChange={handleChange}
                            className="field"
                            required
                        />

                    </div>

                ))}

                <label>Job Type</label>

                <select
                    name="jobType"
                    value={form.jobType}
                    onChange={handleChange}
                    className="field"
                >
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Internship</option>
                    <option>Contract</option>
                </select>

                <label>Job Description</label>

                <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={6}
                    className="field"
                    required
                />

                <button disabled={saving}
                    className="btn-primary w-full">

                    {saving
                        ? "Saving..."
                        : id ? "Update Job" : "Publish Job"}

                </button>

            </form>

        </div>
    );
};

export default PostJob;