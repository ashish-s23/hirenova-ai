import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";

import CandidateDashboard from "./pages/candidate/CandidateDashboard";
import MyApplications from "./pages/candidate/MyApplications";
import Profile from "./pages/candidate/Profile";

import RecruiterDashboard from "./pages/recruiter/RecruiterDashboard";
import Companies from "./pages/recruiter/Companies";
import PostJob from "./pages/recruiter/PostJob";
import ManageJobs from "./pages/recruiter/ManageJobs";
import Applicants from "./pages/recruiter/Applicants";

import AdminLayout from "./components/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageCompanies from "./pages/admin/ManageCompanies";
import ManageAllJobs from "./pages/admin/ManageAllJobs";
import ManageApplications from "./pages/admin/ManageApplications";
import AIAnalytics from "./pages/admin/AIAnalytics";

const App = () => {

    return (
        <div className="flex min-h-screen flex-col">

            <Navbar />

            <main className="flex-1">

                <Routes>

                    {/* Public Routes */}

                    <Route path="/" element={<Home />} />

                    <Route path="/login" element={<Login />} />

                    <Route path="/register" element={<Register />} />

                    <Route path="/jobs" element={<Jobs />} />

                    <Route path="/jobs/:id" element={<JobDetails />} />


                    {/* Candidate Routes */}

                    <Route element={
                        <ProtectedRoute roles={["candidate"]} />
                    }>

                        <Route path="/candidate"
                            element={<DashboardLayout />}>

                            <Route index
                                element={<CandidateDashboard />} />

                            <Route path="applications"
                                element={<MyApplications />} />

                            <Route path="profile"
                                element={<Profile />} />

                        </Route>

                    </Route>


                    {/* Recruiter Routes */}

                    <Route element={
                        <ProtectedRoute roles={["recruiter"]} />
                    }>

                        <Route path="/recruiter"
                            element={<DashboardLayout />}>

                            <Route index
                                element={<RecruiterDashboard />} />

                            <Route path="companies"
                                element={<Companies />} />

                            <Route path="post-job"
                                element={<PostJob />} />

                            <Route path="edit-job/:id"
                                element={<PostJob />} />

                            <Route path="jobs"
                                element={<ManageJobs />} />

                            <Route path="applicants/:id"
                                element={<Applicants />} />

                        </Route>
                         

                        {/* Admin Routes */}

<Route element={
    <ProtectedRoute roles={["admin"]} />
}>

    <Route path="/admin" element={<AdminLayout />}>

        <Route
            index
            element={<AdminDashboard />}
        />

        <Route
            path="users"
            element={<ManageUsers />}
        />

        <Route
            path="companies"
            element={<ManageCompanies />}
        />

        <Route
            path="jobs"
            element={<ManageAllJobs />}
        />

        <Route
            path="applications"
            element={<ManageApplications />}
        />

        <Route
            path="ai-analytics"
            element={<AIAnalytics />}
        />

    </Route>

</Route>

                    </Route>


                    {/* Not Found */}

                    <Route path="*" element={

                        <div className="py-20 text-center">

                            <h1 className="text-4xl font-bold">
                                404
                            </h1>

                            <p>Page not found</p>

                        </div>

                    } />

                </Routes>

            </main>

            <Footer />

        </div>
    );
};

export default App;