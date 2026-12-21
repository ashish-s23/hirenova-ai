import { useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import api, { getError } from "../../api/axios";
import toast from "react-hot-toast";

const ManageCompanies = () => {

    const [companies, setCompanies] = useState([]);
    const [keyword, setKeyword] = useState("");

    useEffect(() => {

        api.get("/admin/companies")

            .then(res => {
                setCompanies(res.data.companies || []);
            })

            .catch(error => {
                toast.error(getError(error));
            });

    }, []);

    const filtered = companies.filter(company =>

        company.name.toLowerCase()
            .includes(keyword.toLowerCase())
    );

    return (

        <div className="space-y-6">

            <h1 className="text-3xl font-bold">
                Company Management
            </h1>

            <input
                className="field"
                placeholder="Search companies"
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
            />

            <p className="text-slate-500">
                {filtered.length} companies displayed
            </p>

            <div className="grid gap-4 md:grid-cols-2">

                {filtered.map(company => (

                    <div key={company._id}
                        className="panel space-y-3">

                        <Building2
                            className="text-blue-600"
                            size={32}
                        />

                        <h2 className="text-xl font-bold">
                            {company.name}
                        </h2>

                        <p>Industry: {company.industry || "N/A"}</p>

                        <p>Location: {company.location || "N/A"}</p>

                        <p>Website: {company.website || "N/A"}</p>

                        <p className="text-sm text-slate-500">
                            Owner: {company.userId?.name || "N/A"}
                        </p>

                        <p className="text-sm text-slate-500">
                            Registered: {
                                new Date(company.createdAt)
                                    .toLocaleDateString("en-IN")
                            }
                        </p>

                    </div>

                ))}

            </div>

            {filtered.length === 0 && (
                <p>No companies found.</p>
            )}

        </div>
    );
};

export default ManageCompanies;