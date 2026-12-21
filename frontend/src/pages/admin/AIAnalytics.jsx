import { useEffect, useState } from "react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ResponsiveContainer
} from "recharts";

import { Sparkles } from "lucide-react";

import api, { getError } from "../../api/axios";
import toast from "react-hot-toast";

const AIAnalytics = () => {

    const [data, setData] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {

        api.get("/admin/ai-analytics")

            .then(res => {
                setData(res.data);
            })

            .catch(error => {
                setError(getError(error));
                toast.error(getError(error));
            });

    }, []);

    if (error) return <p>{error}</p>;

    if (!data) return <p>Loading AI analytics...</p>;

    return (

        <div className="space-y-6">

            <h1 className="flex items-center gap-3
                text-3xl font-bold">

                <Sparkles className="text-blue-600" />

                AI Analytics

            </h1>

            <div className="grid gap-4 sm:grid-cols-3">

                <div className="panel">

                    <p className="text-slate-500">
                        Total Resume Analyses
                    </p>

                    <h2 className="mt-3 text-4xl font-bold
                        text-blue-600">

                        {data.totalAnalyses}

                    </h2>

                </div>

                <div className="panel">

                    <p className="text-slate-500">
                        Generative AI Feedback
                    </p>

                    <h2 className="mt-3 text-4xl font-bold
                        text-blue-600">

                        {data.aiFeedbackCount}

                    </h2>

                </div>

                <div className="panel">

                    <p className="text-slate-500">
                        Rule-Based Only
                    </p>

                    <h2 className="mt-3 text-4xl font-bold
                        text-blue-600">

                        {data.totalAnalyses - data.aiFeedbackCount}

                    </h2>

                </div>

            </div>

            <div className="panel">

                <h2 className="mb-5 text-xl font-bold">
                    Monthly Resume Analyses
                </h2>

                <ResponsiveContainer width="100%" height={320}>

                    <BarChart data={data.monthlyAnalyses}>

                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis dataKey="_id" />

                        <YAxis allowDecimals={false} />

                        <Tooltip />

                        <Bar
                            dataKey="count"
                            name="Resume Analyses"
                            fill="#2563eb"
                            radius={[6, 6, 0, 0]}
                        />

                    </BarChart>

                </ResponsiveContainer>

            </div>

        </div>
    );
};

export default AIAnalytics;