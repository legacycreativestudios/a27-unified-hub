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


// Public Pages
const Index = lazy(() => import("./pages/Index"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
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
const Recruitment = lazy(() => import("./pages/services/Recruitment"));
const Jobs = lazy(() => import("./pages/Jobs"));
const RecruitmentSearchResults = lazy(() => import("./pages/recruitment/RecruitmentSearchResults"));
const CandidateCommissions = lazy(() => import("./pages/recruitment/CandidateCommissions"));
const JobDetails = lazy(() => import("./pages/recruitment/JobDetails"));
const RealEstate = lazy(() => import("./pages/services/RealEstate"));
const PublicProperties = lazy(() => import("./pages/services/real-estate/PublicProperties"));
const PublicPropertyDetails = lazy(() => import("./pages/services/real-estate/PublicPropertyDetails"));
const Ecommerce = lazy(() => import("./pages/services/Ecommerce"));
const Cleaning = lazy(() => import("./pages/services/Cleaning"));
const InteriorDesign = lazy(() => import("./pages/services/InteriorDesign"));

// Dashboard Core
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Profile = lazy(() => import("./pages/Profile"));
const DashboardPlaceholder = lazy(() => import("./pages/DashboardPlaceholder"));

// Recruitment Module
const RecruitmentHome = lazy(() => import("./pages/recruitment/RecruitmentHome"));
const PostJob = lazy(() => import("./pages/recruitment/PostJob"));
const CandidateApplications = lazy(() => import("./pages/recruitment/CandidateApplications"));
const RecruiterDashboard = lazy(() => import("./pages/recruitment/RecruiterDashboard"));
const JobManage = lazy(() => import("./pages/recruitment/JobManage"));
const EmployerApplicationDetails = lazy(() => import("./pages/recruitment/EmployerApplicationDetails"));
const ApplicationCVPreview = lazy(() => import("./pages/recruitment/ApplicationCVPreview"));
const CVBuilder = lazy(() => import("./pages/recruitment/CVBuilder"));
const ResumePreview = lazy(() => import("./pages/recruitment/ResumePreview"));
const MyApplications = lazy(() => import("./pages/recruitment/MyApplications"));
const MyInterviews = lazy(() => import("./pages/recruitment/MyInterviews"));
const CandidateInvitations = lazy(() => import("./pages/recruitment/CandidateInvitations"));
const EmployerInvitations = lazy(() => import("./pages/recruitment/EmployerInvitations"));
const RecommendedFeed = lazy(() => import("./pages/recruitment/RecommendedFeed"));
const SavedJobs = lazy(() => import("./pages/recruitment/SavedJobs"));
const PlanSelection = lazy(() => import("./pages/recruitment/PlanSelection"));
const EmployerJobDetails = lazy(() => import("./pages/recruitment/EmployerJobDetails"));
const EmployerCandidateProfile = lazy(() => import("./pages/recruitment/EmployerCandidateProfile"));
const EmployerCommissions = lazy(() => import("./pages/recruitment/EmployerCommissions"));

// Real Estate Module
const RealEstateHome = lazy(() => import("./pages/services/real-estate/RealEstateHome"));
const BrowseProperties = lazy(() => import("./pages/services/real-estate/BrowseProperties"));
const PropertyDetails = lazy(() => import("./pages/services/real-estate/PropertyDetails"));
const SavedProperties = lazy(() => import("./pages/services/real-estate/SavedProperties"));
const MyInquiries = lazy(() => import("./pages/services/real-estate/MyInquiries"));
const MyViewings = lazy(() => import("./pages/services/real-estate/MyViewings"));
const ViewingDetails = lazy(() => import("./pages/services/real-estate/ViewingDetails"));

// Design Module
const Design = lazy(() => import("./pages/Design"));

// Staff Module
const StaffDashboard = lazy(() => import("./pages/StaffDashboard"));
const StaffJobQueue = lazy(() => import("./pages/recruitment/StaffJobQueue"));
const StaffJobReview = lazy(() => import("./pages/staff/StaffJobReview"));

// Admin Module
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminUserDetails = lazy(() => import("./pages/admin/AdminUserDetails"));
const AdminFinance = lazy(() => import("./pages/admin/AdminFinance"));
const AdminJobs = lazy(() => import("./pages/admin/AdminJobs"));
const AdminJobDetails = lazy(() => import("./pages/admin/AdminJobDetails"));
const AdminJobApplications = lazy(() => import("./pages/recruitment/AdminJobApplications"));
const AdminApplicationDetails = lazy(() => import("./pages/recruitment/AdminApplicationDetails"));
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

const AdminRealEstateDashboard = lazy(() => import("./pages/services/real-estate/AdminRealEstateDashboard"));
const AdminProperties = lazy(() => import("./pages/services/real-estate/AdminProperties"));
const AdminCreateProperty = lazy(() => import("./pages/services/real-estate/AdminCreateProperty"));
const UniversalInquiries = lazy(() => import("./pages/admin/AdminInquiries"));
const RealEstateInquiries = lazy(() => import("./pages/services/real-estate/AdminInquiries"));
const AdminViewings = lazy(() => import("./pages/services/real-estate/AdminViewings"));
const AdminViewingDetails = lazy(() => import("./pages/services/real-estate/AdminViewingDetails"));

const AdminRecruitmentDashboard = lazy(() => import("./pages/recruitment/AdminRecruitmentDashboard"));
const AdminRecruitmentCommissions = lazy(() => import("./pages/recruitment/AdminCommissions"));
const AdminAnnouncements = lazy(() => import("./pages/admin/AdminAnnouncements"));
const AdminDataManagement = lazy(() => import("./pages/admin/AdminDataManagement"));
const AnnouncementMailbox = lazy(() => import("./pages/AnnouncementMailbox"));

import { UnsavedChangesProvider } from "@/contexts/UnsavedChangesContext";


import OfflineListener from "@/components/OfflineListener";
import CookieConsent from "@/components/CookieConsent";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <OfflineListener>
        <AuthProvider>
          <UnsavedChangesProvider>
            <ConfirmationProvider>
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <HelmetProvider>
                  <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <ScrollToTop />
                    <CookieConsent />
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
                        <Route path="/services/real-estate" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate"><RealEstate /></FeatureGate>} />
                        <Route path="/real-estate/properties" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate"><PublicProperties /></FeatureGate>} />
                        <Route path="/real-estate/properties/:identifier" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate"><PublicPropertyDetails /></FeatureGate>} />
                        <Route path="/services/ecommerce" element={<Ecommerce />} />
                        <Route path="/services/cleaning" element={<FeatureGate feature="enable_cleaning" featureName="Cleaning Services"><Cleaning /></FeatureGate>} />
                        <Route path="/services/interior-design" element={<FeatureGate feature="enable_interior_design" featureName="Interior Design"><InteriorDesign /></FeatureGate>} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/reset-password" element={<ResetPassword />} />
                        <Route path="/maintenance" element={<Maintenance />} />
                        <Route path="/suspended" element={<Suspended />} />

                        {/* Protected Dashboard Routes */}
                        <Route element={<ProtectedRoute />}>
                          <Route path="/dashboard" element={<Dashboard />} />
                          <Route path="/dashboard/profile" element={<Profile />} />
                          <Route path="/dashboard/notifications" element={<DashboardPlaceholder title="Notifications" description="View all your notifications" />} />
                          <Route path="/dashboard/settings" element={<UserSettings />} />
                          <Route path="/dashboard/marketing" element={<DashboardPlaceholder title="Marketing Tools" description="Coming soon" />} />

                          {/* General Service Dashboards */}
                          <Route path="/dashboard/real-estate" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate" useDashboardLayout={true}><RealEstateHome /></FeatureGate>} />
                          <Route path="/dashboard/real-estate/browse" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate" useDashboardLayout={true}><BrowseProperties /></FeatureGate>} />
                          <Route path="/dashboard/real-estate/properties/:identifier" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate" useDashboardLayout={true}><PropertyDetails /></FeatureGate>} />
                          <Route path="/dashboard/real-estate/saved" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate" useDashboardLayout={true}><SavedProperties /></FeatureGate>} />
                          <Route path="/dashboard/real-estate/inquiries" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate" useDashboardLayout={true}><MyInquiries /></FeatureGate>} />
                          <Route path="/dashboard/real-estate/viewings" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate" useDashboardLayout={true}><MyViewings /></FeatureGate>} />
                          <Route path="/dashboard/real-estate/viewings/:id" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate" useDashboardLayout={true}><ViewingDetails /></FeatureGate>} />

                          <Route path="/dashboard/cleaning" element={<FeatureGate feature="enable_cleaning" featureName="Cleaning Services" useDashboardLayout={true}><DashboardPlaceholder title="Cleaning Bookings" description="Manage your cleaning service bookings" /></FeatureGate>} />
                          <Route path="/dashboard/interior-design" element={<FeatureGate feature="enable_interior_design" featureName="Interior Design" useDashboardLayout={true}><Design /></FeatureGate>} />

                          {/* Recruitment - Candidate/General */}
                          <Route path="/dashboard/recruitment" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><RecruitmentHome /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/cv" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><CVBuilder /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/cv/preview" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><ResumePreview /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/applications" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><MyApplications /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/invitations" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><CandidateInvitations /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/interviews" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><MyInterviews /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/jobs/recommended" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><RecommendedFeed /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/saved" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><SavedJobs /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/commissions" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><CandidateCommissions /></FeatureGate>} />

                          {/* Announcements */}
                          <Route path="/dashboard/announcements" element={<AnnouncementMailbox />} />

                          {/* Media Library - User access */}
                          <Route path="/dashboard/media" element={<MediaLibrary />} />
                        </Route>

                        {/* Employer Routes - Company Account Required */}
                        <Route element={<ProtectedRoute allowedAccountTypes={['company']} />}>
                          <Route path="/dashboard/recruitment/employer" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><RecruiterDashboard /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/employer/manage" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><JobManage /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/employer/applications" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><CandidateApplications /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/employer/invitations" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><EmployerInvitations /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/employer/applications/:id" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><EmployerApplicationDetails /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/employer/applications/:id/cv" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><ApplicationCVPreview /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/employer/candidates/:id" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><EmployerCandidateProfile /></FeatureGate>} />

                          <Route path="/dashboard/recruitment/employer/interviews" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><MyInterviews /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/employer/commissions" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><EmployerCommissions /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/employer/plans" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><PlanSelection /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/employer/jobs/:id" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><EmployerJobDetails /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/jobs/new" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><PostJob /></FeatureGate>} />
                          <Route path="/dashboard/recruitment/jobs/:id/edit" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><PostJob /></FeatureGate>} />
                        </Route>

                        {/* Staff Routes */}
                        <Route element={<ProtectedRoute allowedRoles={['staff', 'admin']} />}>
                          <Route path="/dashboard/staff" element={<StaffDashboard />} />
                          <Route path="/dashboard/staff/jobs/queue" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><StaffJobQueue /></FeatureGate>} />
                          <Route path="/dashboard/staff/jobs/new" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><PostJob /></FeatureGate>} />
                          <Route path="/dashboard/staff/review/job/:id" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><StaffJobReview /></FeatureGate>} />
                          <Route path="/dashboard/staff/reports" element={<DashboardPlaceholder title="Staff Reports" description="Performance and activity reports" />} />
                        </Route>



                        {/* Admin Routes - Admin & Staff Access (Restricted internally) */}
                        <Route element={<ProtectedRoute allowedRoles={['admin', 'staff']} />}>
                          <Route path="/dashboard/admin" element={<AdminDashboard />} />
                          <Route path="/dashboard/admin/users" element={<AdminUsers />} />
                          <Route path="/dashboard/admin/users/:id" element={<AdminUserDetails />} />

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
                          <Route path="/dashboard/admin/recruitment" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><AdminRecruitmentDashboard /></FeatureGate>} />
                          <Route path="/dashboard/admin/jobs" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><AdminJobs /></FeatureGate>} />
                          <Route path="/dashboard/admin/jobs/:id" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><AdminJobDetails /></FeatureGate>} />
                          <Route path="/dashboard/admin/jobs/new" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><PostJob /></FeatureGate>} />
                          <Route path="/dashboard/admin/jobs/:id/edit" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><PostJob /></FeatureGate>} />
                          <Route path="/dashboard/admin/jobs/attributes" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><AdminAttributes /></FeatureGate>} />
                          <Route path="/dashboard/admin/jobs/categories" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><AdminJobs /></FeatureGate>} />
                          <Route path="/dashboard/admin/jobs/applications" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><AdminJobApplications /></FeatureGate>} />
                          <Route path="/dashboard/admin/jobs/applications/:id" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><AdminApplicationDetails /></FeatureGate>} />
                          <Route path="/dashboard/admin/jobs/applications/:id/cv" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><ApplicationCVPreview /></FeatureGate>} />
                          <Route path="/dashboard/admin/packages" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><AdminPackages /></FeatureGate>} />
                          <Route path="/dashboard/admin/jobs/plans" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><AdminPlans /></FeatureGate>} />
                          <Route path="/dashboard/admin/recruitment/settings" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><AdminVettingSettings /></FeatureGate>} />
                          <Route path="/dashboard/admin/recruitment/interviews" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><MyInterviews /></FeatureGate>} />
                          <Route path="/dashboard/admin/recruitment/commissions" element={<FeatureGate feature="enable_recruitment" featureName="Recruitment" useDashboardLayout={true}><AdminRecruitmentCommissions /></FeatureGate>} />

                          <Route path="/dashboard/admin/real-estate" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate" useDashboardLayout={true}><AdminRealEstateDashboard /></FeatureGate>} />
                          <Route path="/dashboard/admin/real-estate/properties" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate" useDashboardLayout={true}><AdminProperties /></FeatureGate>} />
                          <Route path="/dashboard/admin/real-estate/properties/create" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate" useDashboardLayout={true}><AdminCreateProperty /></FeatureGate>} />
                          <Route path="/dashboard/admin/real-estate/properties/:id/edit" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate" useDashboardLayout={true}><AdminCreateProperty /></FeatureGate>} />
                          <Route path="/dashboard/admin/real-estate/inquiries" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate" useDashboardLayout={true}><RealEstateInquiries /></FeatureGate>} />
                          <Route path="/dashboard/admin/real-estate/viewings" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate" useDashboardLayout={true}><AdminViewings /></FeatureGate>} />
                          <Route path="/dashboard/admin/real-estate/viewings/:id" element={<FeatureGate feature="enable_real_estate" featureName="Real Estate" useDashboardLayout={true}><AdminViewingDetails /></FeatureGate>} />
                          <Route path="/dashboard/admin/cleaning" element={<FeatureGate feature="enable_cleaning" featureName="Cleaning Management" useDashboardLayout={true}><DashboardPlaceholder title="Cleaning Management" description="Admin cleaning oversight" /></FeatureGate>} />
                          <Route path="/dashboard/admin/design" element={<FeatureGate feature="enable_interior_design" featureName="Design Projects" useDashboardLayout={true}><DashboardPlaceholder title="Design Projects" description="Admin design oversight" /></FeatureGate>} />

                          {/* Admin Tools */}
                          <Route path="/dashboard/admin/inquiries" element={<UniversalInquiries />} />
                          <Route path="/dashboard/admin/announcements" element={<AdminAnnouncements />} />
                          <Route path="/dashboard/admin/health" element={<AdminSystemHealth />} />
                          <Route path="/dashboard/admin/deploy" element={<AdminDeployManagement />} />
                          <Route path="/dashboard/admin/settings/data-management" element={<AdminDataManagement />} />
                        </Route>

                        {/* Catch-all */}
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </Suspense>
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
