import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getError } from "../api/axios";
import toast from "react-hot-toast";
import AuthShell from "../components/AuthShell";

const Login = () => {

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setLoading(true);

        try {

            const user = await login(form);

            toast.success("Login successful");

           if (user.role === "admin") {

    navigate("/admin");

} else if (user.role === "recruiter") {

    navigate("/recruiter");

} else {

    navigate("/candidate");
}

        } catch (error) {

            toast.error(getError(error));

        } finally {

            setLoading(false);
        }
    };

    return (
        <AuthShell heading="Welcome back" description="Sign in to your HireNova AI account.">
            <form onSubmit={handleSubmit} className="space-y-5">
                <label className="hn-auth-label">Email address<input className="field mt-2" type="email" name="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required/></label>
                <label className="hn-auth-label">Password<div className="relative mt-2"><input className="field !pr-20" type={showPassword?"text":"password"} name="password" autoComplete="current-password" placeholder="Enter password" value={form.password} onChange={handleChange} required/><button type="button" className="absolute right-3 top-3.5 text-xs font-semibold text-blue-700" onClick={()=>setShowPassword(value=>!value)}>{showPassword?"Hide":"Show"}</button></div></label>
                <button disabled={loading} className="btn-primary w-full">{loading?"Signing in...":"Sign in"}</button>
                <p className="text-center text-sm text-slate-600">Don't have an account? <Link to="/register" className="font-semibold text-blue-700 hover:underline">Create account</Link></p>
            </form>
        </AuthShell>
    );
};
export default Login;
