import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";

import { ConfirmationProvider } from "@/contexts/ConfirmationContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { ThemeProvider } from "@/components/ThemeProvider";
import ScrollToTop from "@/components/ScrollToTop";
import { Suspense, lazy } from "react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import FeatureGate from "@/components/auth/FeatureGate";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import ErrorBoundary from "@/components/ErrorBoundary";

// Static Imports for Extension-Sensitive Modules (Recruitment)
import Recruitment from "./pages/services/Recruitment";
import Jobs from "./pages/Jobs";
import AdminRecruitmentDashboard from "./pages/recruitment/AdminRecruitmentDashboard";
import AdminJobDetails from "./pages/admin/AdminJobDetails";

// Public Pages
const Index = lazy(() => import("./pages/Index"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const RegisterVerify = lazy(() => import("./pages/RegisterVerify"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const HelpCenter = lazy(() => import("./pages/HelpCenter"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const CookiePolicy = lazy(() => import("./pages/CookiePolicy"));
const Maintenance = lazy(() => import("./pages/Maintenance"));
const Suspended = lazy(() => import("./pages/Suspended"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ForgotPassword = lazy(() => import("@/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/ResetPassword"));


// Services Public
// Migrated to static imports to bypass extension hijacking
// const Recruitment = lazy(() => import("./pages/services/Recruitment"));
// const Jobs = lazy(() => import("./pages/Jobs"));
const RecruitmentSearchResults = lazy(() => import("./pages/recruitment/RecruitmentSearchResults"));
const CandidateCommissions = lazy(() => import("./pages/recruitment/CandidateCommissions"));
const JobDetails = lazy(() => import("./pages/recruitment/JobDetails"));


// Dashboard Core
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Profile = lazy(() => import("./pages/Profile"));
const DashboardPlaceholder = lazy(() => import("./pages/DashboardPlaceholder"));

// Recruitment Module
// Migrated to static imports to bypass extension hijacking
// const RecruitmentHome = lazy(() => import("./pages/recruitment/RecruitmentHome"));
const PostJob = lazy(() => import("./pages/recruitment/PostJob"));
// const RecruiterDashboard = lazy(() => import("./pages/recruitment/RecruiterDashboard"));
const EmployerJobsPage = lazy(() => import("./pages/recruitment/EmployerJobsPage"));
const EmployerApplicationDetails = lazy(() => import("./pages/recruitment/EmployerApplicationDetails"));
const ApplicationCVPreview = lazy(() => import("./pages/recruitment/ApplicationCVPreview"));
const CVBuilder = lazy(() => import("./pages/recruitment/CVBuilder"));
const ResumePreview = lazy(() => import("./pages/recruitment/ResumePreview"));
const MyApplications = lazy(() => import("./pages/recruitment/MyApplications"));
const MyInterviews = lazy(() => import("./pages/recruitment/MyInterviews"));
const CandidateInvitations = lazy(() => import("./pages/recruitment/CandidateInvitations"));
const EmployerInvitations = lazy(() => import("./pages/recruitment/EmployerInvitations"));
const RecommendedFeed = lazy(() => import("./pages/recruitment/RecommendedFeed"));
const CandidateJobsPage = lazy(() => import("./pages/recruitment/CandidateJobsPage"));
const PlanSelection = lazy(() => import("./pages/recruitment/PlanSelection"));
const EmployerJobDetails = lazy(() => import("./pages/recruitment/EmployerJobDetails"));
const EmployerCandidateProfile = lazy(() => import("./pages/recruitment/EmployerCandidateProfile"));
const EmployerCommissions = lazy(() => import("./pages/recruitment/EmployerCommissions"));



// Staff Module
// Removed StaffDashboard
const StaffJobQueue = lazy(() => import("./pages/recruitment/StaffJobQueue"));
const StaffJobReview = lazy(() => import("./pages/staff/StaffJobReview"));

// Admin Module
const AdminDashboard = lazy(() => import("./pages/recruitment/AdminRecruitmentDashboard"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminUserDetails = lazy(() => import("./pages/admin/AdminUserDetails"));
const AdminFinance = lazy(() => import("./pages/admin/AdminFinance"));
// const AdminJobDetails = lazy(() => import("./pages/admin/AdminJobDetails"));
const AdminApplicationDetails = lazy(() => import("./pages/recruitment/AdminApplicationDetails"));
const ApplicationReportPrint = lazy(() => import("./pages/recruitment/ApplicationReportPrint"));
const AdminAttributes = lazy(() => import("./pages/admin/AdminAttributes"));
const AdminPackages = lazy(() => import("./pages/recruitment/AdminPackages"));
const AdminPlans = lazy(() => import("./pages/recruitment/AdminPlans"));
const AdminVettingSettings = lazy(() => import("./pages/recruitment/AdminVettingSettings"));

const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminDesignHub = lazy(() => import('./pages/admin/design/AdminDesignHub'));
const UserSettings = lazy(() => import('./pages/UserSettings'));
const AdminGeneralSettings = lazy(() => import('./pages/admin/AdminGeneralSettings'));
const AdminEmailSettings = lazy(() => import("./pages/admin/AdminEmailSettings"));
const AdminRecruitmentSettings = lazy(() => import("./pages/admin/AdminRecruitmentSettings"));
const AdminFeatureSettings = lazy(() => import("./pages/admin/AdminFeatureSettings"));
const AdminSystemSettings = lazy(() => import("./pages/admin/AdminSystemSettings"));
const AdminAccessControl = lazy(() => import("./pages/admin/AdminAccessControl"));
const AdminSeoSettings = lazy(() => import("./pages/admin/AdminSeoSettings"));
const AdminSystemHealth = lazy(() => import("./pages/admin/SystemHealth"));
const AdminDeployManagement = lazy(() => import("./pages/admin/DeployManagement"));
const AdminAnalytics = lazy(() => import("./pages/admin/AdminAnalytics"));
const MediaLibrary = lazy(() => import("./pages/MediaLibrary"));



const AdminJobsPage = lazy(() => import("./pages/recruitment/AdminJobsPage"));
const AdminRecruitmentCommissions = lazy(() => import("./pages/recruitment/AdminCommissions"));
const AdminAnnouncements = lazy(() => import("./pages/admin/AdminAnnouncements"));
const AdminInquiries = lazy(() => import("./pages/admin/AdminInquiries"));
const AdminDataManagement = lazy(() => import("./pages/admin/AdminDataManagement"));
const AnnouncementMailbox = lazy(() => import("./pages/AnnouncementMailbox"));

import { UnsavedChangesProvider } from "@/contexts/UnsavedChangesContext";

import OfflineListener from "@/components/OfflineListener";
import CookieConsent from "@/components/CookieConsent";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 10,   // 10 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <OfflineListener>
        <AuthProvider>
          <UnsavedChangesProvider>

              <ConfirmationProvider>
                <TooltipProvider>
                  <Toaster />
                  <Sonner position="top-center" />
                  <HelmetProvider>
                    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                      <ScrollToTop />
                      <CookieConsent />
                      <ErrorBoundary>
                        <Suspense fallback={<LoadingSpinner />}>
                        <Routes>
                          {/* Public Pages */}
                          <Route path="/" element={<Index />} />
                          <Route path="/about" element={<About />} />

                          <Route path="/contact" element={<Contact />} />
                          <Route path="/help" element={<HelpCenter />} />
                          <Route path="/privacy" element={<PrivacyPolicy />} />
                          <Route path="/terms" element={<TermsOfService />} />
                          <Route path="/cookies" element={<CookiePolicy />} />
                          <Route path="/services/recruitment" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><Recruitment /></FeatureGate>} />
                          <Route path="/jobs" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><Jobs /></FeatureGate>} />
                          <Route path="/jobs/search" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><RecruitmentSearchResults /></FeatureGate>} />
                          <Route path="/jobs/:identifier" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><JobDetails /></FeatureGate>} />

                          <Route path="/login" element={<Login />} />
                          <Route path="/register" element={<Register />} />
                          <Route path="/register/verify" element={<RegisterVerify />} />
                          <Route path="/forgot-password" element={<ForgotPassword />} />
                          <Route path="/reset-password" element={<ResetPassword />} />
                          <Route path="/maintenance" element={<Maintenance />} />
                          <Route path="/suspended" element={<Suspended />} />

                          {/* Protected Dashboard Routes - Persistent Layout */}
                          <Route element={<ProtectedRoute />}>
                            <Route element={<DashboardLayout />}>
                              <Route path="/dashboard" element={<Dashboard />} />
                              <Route path="/dashboard/profile" element={<Profile />} />
                              <Route path="/dashboard/notifications" element={<DashboardPlaceholder title="Notifications" description="View all your notifications" />} />
                              <Route path="/dashboard/settings" element={<UserSettings />} />
                              <Route path="/dashboard/marketing" element={<DashboardPlaceholder title="Marketing Tools" description="Coming soon" />} />



                              {/* Recruitment - Candidate/General */}
                              <Route path="/dashboard/recruitment/cv" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><CVBuilder /></FeatureGate>} />
                              <Route path="/dashboard/recruitment/applications" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><MyApplications /></FeatureGate>} />
                              <Route path="/dashboard/recruitment/invitations" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><CandidateInvitations /></FeatureGate>} />
                              <Route path="/dashboard/recruitment/interviews" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><MyInterviews /></FeatureGate>} />
                              <Route path="/dashboard/recruitment/jobs/recommended" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><RecommendedFeed /></FeatureGate>} />
                              <Route path="/dashboard/recruitment/jobs" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><CandidateJobsPage /></FeatureGate>} />
                              <Route path="/dashboard/recruitment/commissions" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><CandidateCommissions /></FeatureGate>} />



                              {/* Announcements */}
                              <Route path="/dashboard/announcements" element={<AnnouncementMailbox />} />

                              {/* Media Library - User access */}
                              <Route path="/dashboard/media" element={<MediaLibrary />} />

                              {/* Employer Routes - Company Account Required */}
                              <Route element={<ProtectedRoute allowedAccountTypes={['company']} />}>
                                <Route path="/dashboard/recruitment/employer/manage" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><EmployerJobsPage /></FeatureGate>} />
                                <Route path="/dashboard/recruitment/employer/applications" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><EmployerJobsPage /></FeatureGate>} />

                                <Route path="/dashboard/recruitment/employer/invitations" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><EmployerInvitations /></FeatureGate>} />
                                <Route path="/dashboard/recruitment/employer/applications/:id" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><EmployerApplicationDetails /></FeatureGate>} />
                                
                                <Route path="/dashboard/recruitment/employer/candidates/:id" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><EmployerCandidateProfile /></FeatureGate>} />

                                <Route path="/dashboard/recruitment/employer/interviews" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><MyInterviews /></FeatureGate>} />
                                <Route path="/dashboard/recruitment/employer/commissions" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><EmployerCommissions /></FeatureGate>} />
                                <Route path="/dashboard/recruitment/employer/plans" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><PlanSelection /></FeatureGate>} />
                                <Route path="/dashboard/recruitment/employer/jobs/:id" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><EmployerJobDetails /></FeatureGate>} />
                                <Route path="/dashboard/recruitment/jobs/new" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><PostJob /></FeatureGate>} />
                                <Route path="/dashboard/recruitment/jobs/:id/edit" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><PostJob /></FeatureGate>} />
                              </Route>

                              {/* Staff Routes */}
                              <Route element={<ProtectedRoute allowedRoles={['staff', 'admin']} />}>
                                <Route path="/dashboard/staff" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><AdminRecruitmentDashboard /></FeatureGate>} />
                                <Route path="/dashboard/staff/jobs/queue" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><StaffJobQueue /></FeatureGate>} />
                                <Route path="/dashboard/staff/jobs/new" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><PostJob /></FeatureGate>} />
                                <Route path="/dashboard/staff/review/job/:id" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><StaffJobReview /></FeatureGate>} />

                                <Route path="/dashboard/staff/reports" element={<DashboardPlaceholder title="Staff Reports" description="Performance and activity reports" />} />
                              </Route>

                              {/* Admin Exclusive Routes */}
                              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                                <Route path="/dashboard/admin/users" element={<AdminUsers />} />
                                <Route path="/dashboard/admin/users/:id" element={<AdminUserDetails />} />
                              </Route>

                              {/* Admin & Staff Shared Routes */}
                              <Route element={<ProtectedRoute allowedRoles={['admin', 'staff']} />}>
                                <Route path="/dashboard/admin" element={<AdminDashboard />} />

                                <Route path="/dashboard/admin/finance" element={<AdminFinance />} />
                                <Route path="/dashboard/admin/settings" element={<AdminSettings />} />
                                <Route path="/dashboard/admin/design-hub" element={<AdminDesignHub />} />
                                <Route path="/dashboard/admin/settings/general" element={<AdminGeneralSettings />} />
                                <Route path="/dashboard/admin/settings/email" element={<AdminEmailSettings />} />
                                <Route path="/dashboard/admin/settings/recruitment" element={<AdminRecruitmentSettings />} />
                                <Route path="/dashboard/admin/settings/features" element={<AdminFeatureSettings />} />
                                <Route path="/dashboard/admin/settings/system" element={<AdminSystemSettings />} />
                                <Route path="/dashboard/admin/settings/access" element={<AdminAccessControl />} />
                                <Route path="/dashboard/admin/settings/seo" element={<AdminSeoSettings />} />
                                <Route path="/dashboard/admin/analytics" element={<AdminAnalytics />} />
                                <Route path="/dashboard/admin/media" element={<MediaLibrary />} />

                                {/* Admin Service Modules */}
                                <Route path="/dashboard/admin/jobs" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><AdminJobsPage /></FeatureGate>} />
                                <Route path="/dashboard/admin/jobs/manage" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><AdminJobsPage /></FeatureGate>} />
                                <Route path="/dashboard/admin/jobs/applications" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><AdminJobsPage /></FeatureGate>} />
                                <Route path="/dashboard/admin/recruitment" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><AdminRecruitmentDashboard /></FeatureGate>} />

                                <Route path="/dashboard/admin/jobs/:id" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><AdminJobDetails /></FeatureGate>} />
                                <Route path="/dashboard/admin/jobs/new" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><PostJob /></FeatureGate>} />
                                <Route path="/dashboard/admin/jobs/:id/edit" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><PostJob /></FeatureGate>} />
                                <Route path="/dashboard/admin/jobs/attributes" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><AdminAttributes /></FeatureGate>} />

                                <Route path="/dashboard/admin/jobs/applications/:id" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><AdminApplicationDetails /></FeatureGate>} />
                                
                                <Route path="/dashboard/admin/packages" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><AdminPackages /></FeatureGate>} />
                                <Route path="/dashboard/admin/jobs/plans" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><AdminPlans /></FeatureGate>} />
                                <Route path="/dashboard/admin/recruitment/settings" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><AdminVettingSettings /></FeatureGate>} />
                                <Route path="/dashboard/admin/recruitment/interviews" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><MyInterviews /></FeatureGate>} />
                                <Route path="/dashboard/admin/recruitment/commissions" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><AdminRecruitmentCommissions /></FeatureGate>} />


                                <Route path="/dashboard/admin/announcements" element={<AdminAnnouncements />} />
                                <Route path="/dashboard/admin/inquiries" element={<AdminInquiries />} />
                                <Route path="/dashboard/admin/health" element={<AdminSystemHealth />} />
                                <Route path="/dashboard/admin/deploy" element={<AdminDeployManagement />} />
                                <Route path="/dashboard/admin/settings/data-management" element={<AdminDataManagement />} />
                              </Route>
                            </Route>
                          </Route>
 
                          {/* Fullscreen Dashboard Tools (No Sidebar/Header) */}
                          <Route element={<ProtectedRoute />}>
                            <Route path="/dashboard/admin/jobs/applications/:id/cv" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><ApplicationCVPreview /></FeatureGate>} />
                            <Route path="/dashboard/admin/jobs/applications/:id/print" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><ApplicationReportPrint /></FeatureGate>} />
                            <Route path="/dashboard/recruitment/cv/preview" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><ResumePreview /></FeatureGate>} />
                            <Route path="/dashboard/recruitment/employer/applications/:id/cv" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment"><ApplicationCVPreview /></FeatureGate>} />
                          </Route>

                          {/* Catch-all */}
                          <Route path="*" element={<NotFound />} />
                        </Routes>
                      </Suspense>
                    </ErrorBoundary>
                    </BrowserRouter>
                  </HelmetProvider>
                </TooltipProvider>
              </ConfirmationProvider>

          </UnsavedChangesProvider>
        </AuthProvider>
      </OfflineListener>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
