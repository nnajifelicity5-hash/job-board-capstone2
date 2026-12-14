import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./components/AuthProvider";
import { ToastProvider } from "./components/ToastProvider";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { BrowseJobsPage } from "./pages/BrowseJobsPage";
import { JobDetailsPage } from "./pages/JobDetailsPage";
import { CompanyPublicProfilePage } from "./pages/CompanyPublicProfilePage";
import { RegisterChooserPage } from "./pages/RegisterChooserPage";
import { JobSeekerRegisterPage } from "./pages/JobSeekerRegisterPage";
import { EmployerRegisterPage } from "./pages/EmployerRegisterPage";
import { LoginPage } from "./pages/LoginPage";
import { JobSeekerDashboardPage } from "./pages/JobSeekerDashboardPage";
import { ApplicationTrackingPage } from "./pages/ApplicationTrackingPage";
import { JobSeekerProfilePage } from "./pages/JobSeekerProfilePage";
import { EmployerDashboardPage } from "./pages/EmployerDashboardPage";
import { EmployerProfilePage } from "./pages/EmployerProfilePage";
import { PostJobPage } from "./pages/PostJobPage";
import { ManageJobsPage } from "./pages/ManageJobsPage";
import { EditJobPage } from "./pages/EditJobPage";
import { EmployerApplicationsPage } from "./pages/EmployerApplicationsPage";
import { NotFoundPage } from "./pages/NotFoundPage";

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/jobs" element={<BrowseJobsPage />} />
                <Route path="/jobs/:id" element={<JobDetailsPage />} />
                <Route path="/companies/:id" element={<CompanyPublicProfilePage />} />

                {/* Auth Routes */}
                <Route path="/register" element={<RegisterChooserPage />} />
                <Route path="/register/job-seeker" element={<JobSeekerRegisterPage />} />
                <Route path="/register/employer" element={<EmployerRegisterPage />} />
                <Route path="/login" element={<LoginPage />} />

                {/* Job Seeker Protected Routes */}
                <Route
                  path="/dashboard/job-seeker"
                  element={
                    <ProtectedRoute allowedRole="job_seeker">
                      <JobSeekerDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/job-seeker/applications"
                  element={
                    <ProtectedRoute allowedRole="job_seeker">
                      <ApplicationTrackingPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile/job-seeker"
                  element={
                    <ProtectedRoute allowedRole="job_seeker">
                      <JobSeekerProfilePage />
                    </ProtectedRoute>
                  }
                />

                {/* Employer Protected Routes */}
                <Route
                  path="/dashboard/employer"
                  element={
                    <ProtectedRoute allowedRole="employer">
                      <EmployerDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile/employer"
                  element={
                    <ProtectedRoute allowedRole="employer">
                      <EmployerProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employer/jobs/new"
                  element={
                    <ProtectedRoute allowedRole="employer">
                      <PostJobPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employer/jobs"
                  element={
                    <ProtectedRoute allowedRole="employer">
                      <ManageJobsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employer/jobs/:id/edit"
                  element={
                    <ProtectedRoute allowedRole="employer">
                      <EditJobPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employer/applications"
                  element={
                    <ProtectedRoute allowedRole="employer">
                      <EmployerApplicationsPage />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
