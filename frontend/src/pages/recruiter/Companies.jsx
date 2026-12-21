import { useEffect, useState } from "react";
import api, { getError } from "../../api/axios";
import toast from "react-hot-toast";

const initialForm = {
    name: "",
    description: "",
    website: "",
    location: "",
    industry: ""
};

const Companies = () => {

    const [companies, setCompanies] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editId, setEditId] = useState(null);

    const fetchCompanies = async () => {

        try {

            const res = await api.get("/company/my-companies");

            setCompanies(res.data.companies || []);

        } catch (error) {

            toast.error(getError(error));
        }
    };

    useEffect(() => {
        fetchCompanies();
    }, []);

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            if (editId) {

                await api.put(`/company/${editId}`, form);

                toast.success("Company updated");

            } else {

                await api.post("/company/register", form);

                toast.success("Company registered");
            }

            setForm(initialForm);
            setEditId(null);
            fetchCompanies();

        } catch (error) {

            toast.error(getError(error));
        }
    };

    const editCompany = (company) => {

        setEditId(company._id);

        setForm({
            name: company.name || "",
            description: company.description || "",
            website: company.website || "",
            location: company.location || "",
            industry: company.industry || ""
        });
    };

    const deleteCompany = async (id) => {

        if (!window.confirm("Delete this company?")) return;

        try {

            await api.delete(`/company/${id}`);

            toast.success("Company deleted");

            fetchCompanies();

        } catch (error) {

            toast.error(getError(error));
        }
    };

    return (
        <div className="space-y-6">

            <h1 className="text-3xl font-bold">
                Company Management
            </h1>

            <form onSubmit={handleSubmit}
                className="panel space-y-4">

                <h2 className="text-xl font-bold">
                    {editId ? "Edit Company" : "Register Company"}
                </h2>

                {Object.keys(initialForm).map(field => (

                    <div key={field}>

                        <label className="mb-1 block capitalize">
                            {field}
                        </label>

                        <input
                            className="field"
                            value={form[field]}
                            required={field === "name"}
                            onChange={e => setForm({
                                ...form,
                                [field]: e.target.value
                            })}
                        />

                    </div>

                ))}

                <div className="flex gap-3">

                    <button className="btn-primary">
                        {editId ? "Update Company" : "Register Company"}
                    </button>

                    {editId && (

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => {
                                setEditId(null);
                                setForm(initialForm);
                            }}
                        >
                            Cancel
                        </button>

                    )}

                </div>

            </form>

            <div className="grid gap-4 sm:grid-cols-2">

                {companies.map(company => (

                    <div key={company._id} className="panel">

                        <h2 className="text-xl font-bold">
                            {company.name}
                        </h2>

                        <p className="mt-2 text-slate-500">
                            {company.industry}
                        </p>

                        <p>{company.location}</p>

                        <div className="mt-5 flex gap-3">

                            <button
                                className="btn-secondary"
                                onClick={() => editCompany(company)}
                            >
                                Edit
                            </button>

                            <button
                                className="text-red-600"
                                onClick={() => deleteCompany(company._id)}
                            >
                                Delete
                            </button>

                        </div>

                    </div>

                ))}

            </div>

        </div>
    );
};

export default Companies;