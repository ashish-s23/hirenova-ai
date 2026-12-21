import { useEffect, useState } from "react";

import {
    Users,
    Building2,
    Briefcase,
    FileText,
    Sparkles,
    UserCheck,
    ShieldAlert
} from "lucide-react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

import api, { getError } from "../../api/axios";
import toast from "react-hot-toast";

const AdminDashboard = () => {

    const [stats, setStats] = useState(null);

    const [analytics, setAnalytics] = useState({
        applicationStatus: [],
        monthlyApplications: [],
        userRoles: []
    });

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    useEffect(() => {

        const fetchData = async () => {

            try {

                const [statsRes, analyticsRes] = await Promise.all([

                    api.get("/admin/dashboard"),

                    api.get("/admin/analytics")

                ]);

                setStats(statsRes.data.stats);

                setAnalytics(analyticsRes.data);

            } catch (error) {

                setError(getError(error));

                toast.error(getError(error));

            } finally {

                setLoading(false);
            }
        };

        fetchData();

    }, []);

    if (loading) return <p>Loading admin dashboard...</p>;

    if (error) return <p>{error}</p>;

    const cards = [

        { name: "Total Users", value: stats.totalUsers, Icon: Users },

        { name: "Candidates", value: stats.totalCandidates, Icon: UserCheck },

        { name: "Recruiters", value: stats.totalRecruiters, Icon: Users },

        { name: "Companies", value: stats.totalCompanies, Icon: Building2 },

        { name: "Total Jobs", value: stats.totalJobs, Icon: Briefcase },

        { name: "Active Jobs", value: stats.activeJobs, Icon: Briefcase },

        { name: "Applications", value: stats.totalApplications, Icon: FileText },

        { name: "AI Analyses", value: stats.totalAnalyses, Icon: Sparkles },

        { name: "Blocked Users", value: stats.blockedUsers, Icon: ShieldAlert }
    ];

    const colors = [
        "#2563eb",
        "#16a34a",
        "#f59e0b",
        "#dc2626"
    ];

    return (

        <div className="space-y-6">

            <div>

                <h1 className="text-3xl font-bold">
                    Admin Dashboard
                </h1>

                <p className="mt-2 text-slate-500">
                    Monitor and manage HireNova AI.
                </p>

            </div>

            <div className="grid gap-4 sm:grid-cols-2
                lg:grid-cols-3">

                {cards.map(({ name, value, Icon }) => (

                    <div key={name} className="panel">

                        <div className="flex items-center
                            justify-between">

                            <p className="text-slate-500">
                                {name}
                            </p>

                            <Icon className="text-blue-600" />

                        </div>

                        <h2 className="mt-4 text-4xl font-bold">
                            {value}
                        </h2>

                    </div>

                ))}

            </div>

            <div className="panel">

                <h2 className="mb-5 text-xl font-bold">
                    Monthly Applications
                </h2>

                <ResponsiveContainer width="100%" height={300}>

                    <BarChart data={analytics.monthlyApplications}>

                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis dataKey="_id" />

                        <YAxis allowDecimals={false} />

                        <Tooltip />

                        <Bar
                            dataKey="count"
                            name="Applications"
                            fill="#2563eb"
                            radius={[6, 6, 0, 0]}
                        />

                    </BarChart>

                </ResponsiveContainer>

            </div>

            <div className="grid gap-5 lg:grid-cols-2">

                <div className="panel">

                    <h2 className="text-xl font-bold">
                        Application Status
                    </h2>

                    <ResponsiveContainer width="100%" height={300}>

                        <PieChart>

                            <Pie
                                data={analytics.applicationStatus}
                                dataKey="count"
                                nameKey="_id"
                                outerRadius={90}
                                label
                            >

                                {analytics.applicationStatus.map(
                                    (item, index) => (

                                    <Cell
                                        key={item._id}
                                        fill={colors[index % colors.length]}
                                    />

                                ))}

                            </Pie>

                            <Tooltip />

                            <Legend />

                        </PieChart>

                    </ResponsiveContainer>

                </div>

                <div className="panel">

                    <h2 className="text-xl font-bold">
                        User Distribution
                    </h2>

                    <ResponsiveContainer width="100%" height={300}>

                        <PieChart>

                            <Pie
                                data={analytics.userRoles}
                                dataKey="count"
                                nameKey="_id"
                                innerRadius={50}
                                outerRadius={90}
                                label
                            >

                                {analytics.userRoles.map((item, index) => (

                                    <Cell
                                        key={item._id}
                                        fill={colors[index % colors.length]}
                                    />

                                ))}

                            </Pie>

                            <Tooltip />

                            <Legend />

                        </PieChart>

                    </ResponsiveContainer>

                </div>

            </div>

        </div>
    );
};

export default AdminDashboard;