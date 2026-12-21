
import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";
import AdminLayout from "./components/AdminLayout";

// Public Pages
import Home from "./pages/Home";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Jobs = lazy(() => import("./pages/Jobs"));
const JobDetails = lazy(() => import("./pages/JobDetails"));

// Candidate Pages
const CandidateDashboard = lazy(() =>
    import("./pages/candidate/CandidateDashboard")
);

const MyApplications = lazy(() =>
    import("./pages/candidate/MyApplications")
);

const Profile = lazy(() =>
    import("./pages/candidate/Profile")
);

const ResumeWorkspace = lazy(() => import("./pages/candidate/ResumeWorkspace"));

// Recruiter Pages
const RecruiterDashboard = lazy(() =>
    import("./pages/recruiter/RecruiterDashboard")
);

const Companies = lazy(() =>
    import("./pages/recruiter/Companies")
);

const PostJob = lazy(() =>
    import("./pages/recruiter/PostJob")
);

const ManageJobs = lazy(() =>
    import("./pages/recruiter/ManageJobs")
);

const Applicants = lazy(() =>
    import("./pages/recruiter/Applicants")
);

// Admin Pages
const AdminDashboard = lazy(() =>
    import("./pages/admin/AdminDashboard")
);

const ManageUsers = lazy(() =>
    import("./pages/admin/ManageUsers")
);

const ManageCompanies = lazy(() =>
    import("./pages/admin/ManageCompanies")
);

const ManageAllJobs = lazy(() =>
    import("./pages/admin/ManageAllJobs")
);

const ManageApplications = lazy(() =>
    import("./pages/admin/ManageApplications")
);

const AIAnalytics = lazy(() =>
    import("./pages/admin/AIAnalytics")
);

// Loading Component
const Loading = () => {
    return (
        <div className="flex min-h-[60vh] flex-col
            items-center justify-center gap-4">

            <div className="h-12 w-12 animate-spin
                rounded-full border-4 border-blue-200
                border-t-blue-600">
            </div>

            <p className="font-medium text-slate-500">
                Loading HireNova AI...
            </p>

        </div>
    );
};

const App = () => {

    return (

        <div className="flex min-h-screen flex-col">

            <Navbar />

            <main className="flex-1">

                <Suspense fallback={<Loading />}>

                    <Routes>

                        {/* Public Routes */}

                        <Route path="/"
                            element={<Home />} />

                        <Route path="/login"
                            element={<Login />} />

                        <Route path="/register"
                            element={<Register />} />

                        <Route path="/jobs"
                            element={<Jobs />} />

                        <Route path="/jobs/:id"
                            element={<JobDetails />} />


                        {/* Candidate Routes */}

                        <Route element={
                            <ProtectedRoute
                                roles={["candidate"]}
                            />
                        }>

                            <Route
                                path="/candidate"
                                element={<DashboardLayout />}
                            >

                                <Route index
                                    element={<CandidateDashboard />}
                                />

                                <Route path="applications"
                                    element={<MyApplications />}
                                />

                                <Route path="profile"
                                    element={<Profile />}
                                />

                                <Route path="resume-match" element={<ResumeWorkspace />} />

                            </Route>

                        </Route>


                        {/* Recruiter Routes */}

                        <Route element={
                            <ProtectedRoute
                                roles={["recruiter"]}
                            />
                        }>

                            <Route
                                path="/recruiter"
                                element={<DashboardLayout />}
                            >

                                <Route index
                                    element={<RecruiterDashboard />}
                                />

                                <Route path="companies"
                                    element={<Companies />}
                                />

                                <Route path="post-job"
                                    element={<PostJob />}
                                />

                                <Route path="edit-job/:id"
                                    element={<PostJob />}
                                />

                                <Route path="jobs"
                                    element={<ManageJobs />}
                                />

                                <Route path="applicants/:id"
                                    element={<Applicants />}
                                />

                            </Route>

                        </Route>


                        {/* Admin Routes */}

                        <Route element={
                            <ProtectedRoute
                                roles={["admin"]}
                            />
                        }>

                            <Route
                                path="/admin"
                                element={<AdminLayout />}
                            >

                                <Route index
                                    element={<AdminDashboard />}
                                />

                                <Route path="users"
                                    element={<ManageUsers />}
                                />

                                <Route path="companies"
                                    element={<ManageCompanies />}
                                />

                                <Route path="jobs"
                                    element={<ManageAllJobs />}
                                />

                                <Route path="applications"
                                    element={<ManageApplications />}
                                />

                                <Route path="ai-analytics"
                                    element={<AIAnalytics />}
                                />

                            </Route>

                        </Route>


                        {/* Page Not Found */}

                        <Route path="*" element={

                            <div className="py-20 text-center">

                                <h1 className="text-6xl font-bold
                                    text-blue-600">
                                    404
                                </h1>

                                <h2 className="mt-4 text-2xl
                                    font-semibold">
                                    Page Not Found
                                </h2>

                                <p className="mt-2 text-slate-500">
                                    The page you are looking for
                                    does not exist.
                                </p>

                                <a href="/"
                                    className="mt-6 inline-block
                                    rounded-lg bg-blue-600 px-6
                                    py-3 text-white
                                    hover:bg-blue-700">

                                    Back to Home

                                </a>

                            </div>

                        } />

                    </Routes>

                </Suspense>

            </main>

            <Footer />

        </div>
    );
};

export default App;
