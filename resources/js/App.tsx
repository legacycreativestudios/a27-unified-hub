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
const AdminSystemHealth = lazy(() => import("./pages/admin/SystemHealth"));
const AdminDeployManagement = lazy(() => import("./pages/admin/DeployManagement"));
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

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <AuthProvider>
        <ConfirmationProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <ScrollToTop />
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
                  <Route path="/services/recruitment" element={<Recruitment />} />
                  <Route path="/jobs" element={<Jobs />} />
                  <Route path="/jobs/search" element={<RecruitmentSearchResults />} />
                  <Route path="/jobs/:identifier" element={<JobDetails />} />
                  <Route path="/services/real-estate" element={<RealEstate />} />
                  <Route path="/real-estate/properties" element={<PublicProperties />} />
                  <Route path="/real-estate/properties/:identifier" element={<PublicPropertyDetails />} />
                  <Route path="/services/ecommerce" element={<Ecommerce />} />
                  <Route path="/services/cleaning" element={<Cleaning />} />
                  <Route path="/services/interior-design" element={<InteriorDesign />} />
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
                    <Route path="/dashboard/real-estate" element={<RealEstateHome />} />
                    <Route path="/dashboard/real-estate/browse" element={<BrowseProperties />} />
                    <Route path="/dashboard/real-estate/properties/:identifier" element={<PropertyDetails />} />
                    <Route path="/dashboard/real-estate/saved" element={<SavedProperties />} />
                    <Route path="/dashboard/real-estate/inquiries" element={<MyInquiries />} />
                    <Route path="/dashboard/real-estate/viewings" element={<MyViewings />} />
                    <Route path="/dashboard/real-estate/viewings/:id" element={<ViewingDetails />} />

                    <Route path="/dashboard/cleaning" element={<DashboardPlaceholder title="Cleaning Bookings" description="Manage your cleaning service bookings" />} />
                    <Route path="/dashboard/interior-design" element={<Design />} />

                    {/* Recruitment - Candidate/General */}
                    <Route path="/dashboard/recruitment" element={<RecruitmentHome />} />
                    <Route path="/dashboard/recruitment/cv" element={<CVBuilder />} />
                    <Route path="/dashboard/recruitment/cv/preview" element={<ResumePreview />} />
                    <Route path="/dashboard/recruitment/applications" element={<MyApplications />} />
                    <Route path="/dashboard/recruitment/interviews" element={<MyInterviews />} />
                    <Route path="/dashboard/recruitment/jobs/recommended" element={<RecommendedFeed />} />
                    <Route path="/dashboard/recruitment/saved" element={<SavedJobs />} />

                    {/* Announcements */}
                    <Route path="/dashboard/announcements" element={<AnnouncementMailbox />} />
                  </Route>

                  {/* Employer Routes - Company Account Required */}
                  <Route element={<ProtectedRoute allowedAccountTypes={['company']} />}>
                    <Route path="/dashboard/recruitment/employer" element={<RecruiterDashboard />} />
                    <Route path="/dashboard/recruitment/employer/manage" element={<JobManage />} />
                    <Route path="/dashboard/recruitment/employer/applications" element={<CandidateApplications />} />
                    <Route path="/dashboard/recruitment/employer/applications/:id" element={<EmployerApplicationDetails />} />
                    <Route path="/dashboard/recruitment/employer/applications/:id/cv" element={<ApplicationCVPreview />} />
                    <Route path="/dashboard/recruitment/employer/candidates/:id" element={<EmployerCandidateProfile />} />

                    <Route path="/dashboard/recruitment/employer/interviews" element={<MyInterviews />} />
                    <Route path="/dashboard/recruitment/employer/commissions" element={<EmployerCommissions />} />
                    <Route path="/dashboard/recruitment/employer/plans" element={<PlanSelection />} />
                    <Route path="/dashboard/recruitment/employer/jobs/:id" element={<EmployerJobDetails />} />
                    <Route path="/dashboard/recruitment/jobs/new" element={<PostJob />} />
                    <Route path="/dashboard/recruitment/jobs/:id/edit" element={<PostJob />} />
                  </Route>

                  {/* Staff Routes - Redirect to Admin Dashboard Logic now handles this, but we keep specific staff tools if needed */}
                  <Route element={<ProtectedRoute allowedRoles={['staff', 'admin']} />}>
                    <Route path="/dashboard/staff" element={<StaffDashboard />} />
                    <Route path="/dashboard/staff/jobs/queue" element={<StaffJobQueue />} />
                    <Route path="/dashboard/staff/jobs/new" element={<PostJob />} />
                    <Route path="/dashboard/staff/review/job/:id" element={<StaffJobReview />} />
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
                    <Route path="/dashboard/admin/media" element={<MediaLibrary />} />

                    {/* Admin Service Modules */}
                    <Route path="/dashboard/admin/recruitment" element={<AdminRecruitmentDashboard />} />
                    <Route path="/dashboard/admin/jobs" element={<AdminJobs />} />
                    <Route path="/dashboard/admin/jobs/:id" element={<AdminJobDetails />} />
                    <Route path="/dashboard/admin/jobs/new" element={<PostJob />} />
                    <Route path="/dashboard/admin/jobs/:id/edit" element={<PostJob />} />
                    <Route path="/dashboard/admin/jobs/attributes" element={<AdminAttributes />} />
                    <Route path="/dashboard/admin/jobs/categories" element={<AdminJobs />} />
                    <Route path="/dashboard/admin/jobs/applications" element={<AdminJobApplications />} />
                    <Route path="/dashboard/admin/jobs/applications/:id" element={<AdminApplicationDetails />} />
                    <Route path="/dashboard/admin/jobs/applications/:id/cv" element={<ApplicationCVPreview />} />
                    <Route path="/dashboard/admin/packages" element={<AdminPackages />} />
                    <Route path="/dashboard/admin/jobs/plans" element={<AdminPlans />} />
                    <Route path="/dashboard/admin/recruitment/settings" element={<AdminVettingSettings />} />
                    <Route path="/dashboard/admin/jobs/plans" element={<AdminPlans />} />
                    <Route path="/dashboard/admin/recruitment/settings" element={<AdminVettingSettings />} />
                    <Route path="/dashboard/admin/recruitment/interviews" element={<MyInterviews />} />
                    <Route path="/dashboard/admin/recruitment/commissions" element={<AdminRecruitmentCommissions />} />

                    <Route path="/dashboard/admin/real-estate" element={<AdminRealEstateDashboard />} />
                    <Route path="/dashboard/admin/real-estate/properties" element={<AdminProperties />} />
                    <Route path="/dashboard/admin/real-estate/properties/create" element={<AdminCreateProperty />} />
                    <Route path="/dashboard/admin/real-estate/properties/:id/edit" element={<AdminCreateProperty />} />
                    <Route path="/dashboard/admin/real-estate/inquiries" element={<RealEstateInquiries />} />
                    <Route path="/dashboard/admin/real-estate/viewings" element={<AdminViewings />} />
                    <Route path="/dashboard/admin/real-estate/viewings/:id" element={<AdminViewingDetails />} />
                    <Route path="/dashboard/admin/cleaning" element={<DashboardPlaceholder title="Cleaning Management" description="Admin cleaning oversight" />} />
                    <Route path="/dashboard/admin/design" element={<DashboardPlaceholder title="Design Projects" description="Admin design oversight" />} />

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
          </TooltipProvider>
        </ConfirmationProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
