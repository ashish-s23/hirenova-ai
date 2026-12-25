import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getError } from "../api/axios";
import toast from "react-hot-toast";
import AuthShell from "../components/AuthShell";

const Register = () => {

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        role: "candidate"
    });

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { register, login } = useAuth();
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
            await register(form);
        } catch (error) {
            toast.error(getError(error));
            setLoading(false);
            return;
        }

        try {
            const user = await login({
                email: form.email,
                password: form.password
            });
            toast.success("Account created");
            navigate(user.role === "recruiter" ? "/recruiter" : "/candidate", {
                replace: true
            });
        } catch {
            toast.error("Account created. Please sign in to continue.");
            navigate("/login", { replace: true });
        }
    };

    return (
        <AuthShell heading="Create an account" description="Choose the workspace that fits your needs.">
            <form onSubmit={handleSubmit} className="space-y-4">
                <fieldset><legend className="hn-auth-label mb-2">Register as</legend><div className="grid grid-cols-2 gap-2">{["candidate","recruiter"].map(role=><label className="hn-role-option capitalize" key={role}><input type="radio" name="role" value={role} checked={form.role===role} onChange={handleChange}/>{role}</label>)}</div></fieldset>
                <label className="hn-auth-label">Full name<input className="field mt-2" name="name" autoComplete="name" placeholder="Your name" value={form.name} onChange={handleChange} required/></label>
                <label className="hn-auth-label">Email address<input className="field mt-2" type="email" name="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required/></label>
                <label className="hn-auth-label">Password<div className="relative mt-2"><input className="field !pr-20" type={showPassword?"text":"password"} name="password" minLength={8} autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={handleChange} required/><button type="button" className="absolute right-3 top-3.5 text-xs font-semibold text-blue-700" onClick={()=>setShowPassword(value=>!value)}>{showPassword?"Hide":"Show"}</button></div></label>
                <button disabled={loading} className="btn-primary w-full">{loading?"Creating account...":"Create account"}</button>
                <p className="text-center text-sm text-slate-600">Already registered? <Link to="/login" className="font-semibold text-blue-700 hover:underline">Sign in</Link></p>
            </form>
        </AuthShell>
    );
};
export default Register;
