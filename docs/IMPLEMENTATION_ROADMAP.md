
# A27 Unified Hub - Implementation Roadmap

> **Reference:** See [MVP_ARCHITECTURE.md](./MVP_ARCHITECTURE.md) for full system design.

---

## Current State Assessment

### ✅ What We Have (Completed)
| Component | Status | Details |
|-----------|--------|---------|
| Laravel 11 | ✅ Installed | Framework ready |
| React + Vite | ✅ Configured | Frontend build system working |
| Tailwind CSS | ✅ Working | Dark theme with gold accents |
| Basic Auth API | ✅ Basic | Register/Login/Logout endpoints |
| MySQL Database | ✅ Connected | `a27_unified_hub` database |
| Basic Models | ✅ Created | User, Activity, Notification |
| SPA Routing | ✅ Working | React Router handling routes |

### ❌ What's Missing (To Build)
- Full database schema (15+ tables)
- Wallet & payment system
- Recruitment module (jobs, applications, placements)
- Cleaning module
- Real Estate module
- Interior Design module
- Staff dashboard
- Admin dashboard
- Role-based permissions
- Email notifications
- File uploads (CVs, images)

---

## Implementation Stages

---

## Account Types & Platform Interactions

> **Core Principle:** Same account system, different capabilities based on `account_type` (individual/company)

### Individual Accounts
Personal users who interact as:
- **Job Seekers** - Apply for jobs, upload CV, track applications
- **Service Clients** - Book cleaning, request property viewings, start design projects
- **General Consumers** - Browse all services, save favorites

### Organization/Company Accounts
Business entities who interact as:
- **Employers** - Post jobs, review applicants, hire candidates
- **Corporate Clients** - Book office cleaning, request commercial property viewings, commission office design projects
- **Service Providers** (future) - Offer services through platform

---

### How Organizations Interact Per Service Module

#### 🧑‍💼 Recruitment Module (Organizations as Employers)

| Action | Individual | Organization |
|--------|------------|--------------|
| Apply for jobs | ✅ Yes (using CV builder) | ❌ No (companies don't apply) |
| Post jobs | ❌ No | ✅ Yes (pay-per-job or subscription) |
| View applications | ❌ No | ✅ Yes (with logical screening) |
| Manage Pipeline | ❌ No | ✅ Yes (Kanban-style stages) |
| Candidate Interaction | ❌ Receive messages | ✅ Send messages & Schedule interviews |

**Organization-Specific Features:**
- **Job Management**: Create, edit, publish, pause jobs with screening criteria (rules, filters).
- **Candidate Logic**: Filter by skills match, years of experience, and education.
- **Hiring Pipeline**: Stage-based workflow (card movement) -> Shortlist, Interview, Offer, Hire/Reject.
- **Monetization**: Pay-per-job posting, Monthly recruitment subscriptions, Featured listings, Advanced filter access.
- **Messaging**: Direct pipeline-integrated messaging with candidates.

#### 🧹 Cleaning Module (Organizations as Corporate Clients)

| Action | Individual | Organization |
|--------|------------|--------------|
| Book home cleaning | ✅ Yes | ❌ No |
| Book office cleaning | ❌ No | ✅ Yes |
| Recurring contracts | Limited | ✅ Full support |
| Multiple locations | ❌ No | ✅ Yes |
| Custom pricing | ❌ Standard | ✅ Negotiable |

**Organization-Specific Features:**
- Office cleaning with custom schedules
- Multi-location booking (book for all branches)
- Monthly/quarterly contracts with fixed pricing
- Dedicated cleaning crew assignment
- Corporate invoicing (monthly billing)

#### 🏠 Real Estate Module (Organizations as Commercial Clients)

| Action | Individual | Organization |
|--------|------------|--------------|
| Browse residential | ✅ Yes | ✅ Yes |
| Browse commercial | ✅ Yes | ✅ Yes (priority) |
| Request residential viewing | ✅ Yes | ❌ Usually no |
| Request commercial viewing | ❌ Usually no | ✅ Yes |
| Lease negotiations | Individual | ✅ Business terms |

**Organization-Specific Features:**
- Commercial property focus (offices, warehouses, retail)
- Long-term lease negotiations
- Bulk property search (multiple offices)
- Company-to-company rental agreements
- Commercial agent assignment

#### 🎨 Interior Design Module (Organizations as Corporate Clients)

| Action | Individual | Organization |
|--------|------------|--------------|
| Home design projects | ✅ Yes | ❌ No |
| Office design projects | ❌ No | ✅ Yes |
| Budget range | Lower | Higher (commercial rates) |
| Project scope | Single residence | Multiple offices/floors |

**Organization-Specific Features:**
- Office/commercial space design
- Multi-floor projects
- Corporate branding integration in design
- Bulk furniture procurement
- Ongoing maintenance contracts

---

### Dashboard Adaptation by Account Type

The unified dashboard dynamically adapts based on account type:

#### Individual Dashboard Shows:
```
┌─────────────────────────────────────────┐
│ RECRUITMENT                             │
│ • My Applications (3 pending)           │
│ • Saved Jobs (12)                       │
│ [Browse Jobs] [Update CV]               │
├─────────────────────────────────────────┤
│ CLEANING                                │
│ • Upcoming: Tomorrow 9AM                │
│ [Book Home Cleaning]                    │
├─────────────────────────────────────────┤
│ REAL ESTATE                             │
│ • Saved Properties (5)                  │
│ [Browse Rentals] [My Viewings]          │
└─────────────────────────────────────────┘
```

#### Organization Dashboard Shows:
```
┌─────────────────────────────────────────┐
│ RECRUITMENT (EMPLOYER)                  │
│ • Active Jobs: 3                        │
│ • New Applicants: 12 (5 unreviewed)     │
│ [Post New Job] [View Applicants]        │
├─────────────────────────────────────────┤
│ CLEANING                                │
│ • Office Cleaning Contract: Active      │
│ • Next Service: Monday 6PM              │
│ [Manage Contract] [Schedule Extra]      │
├─────────────────────────────────────────┤
│ REAL ESTATE                             │
│ • Office Search: 3 matches              │
│ [Browse Commercial] [My Viewings]       │
└─────────────────────────────────────────┘
```

---

### Organization Profile Fields

Additional fields for `account_type = 'company'`:

```php
// user_profiles table extensions for organizations
'company_name'          // Display name
'company_registration'  // CAC registration number
'company_size'          // 1-10, 11-50, 51-200, 200+
'industry'              // IT, Finance, Healthcare, etc.
'company_logo'          // Logo image
'company_description'   // About the company
'company_website'       // Website URL
'contact_person'        // Primary contact name
'contact_phone'         // Business phone
'billing_email'         // For invoices
'billing_address'       // Invoice address
```

---

### API Considerations for Organizations

All service endpoints should check account type to show relevant options:

```php
// Example: Cleaning services endpoint
public function services(Request $request)
{
    $user = $request->user();
    
    $services = CleaningService::query();
    
    if ($user->isCompany()) {
        // Show office/commercial services
        $services->whereIn('type', ['office', 'commercial', 'industrial']);
    } else {
        // Show residential services
        $services->whereIn('type', ['regular', 'deep', 'move_in', 'move_out']);
    }
    
    return $services->get();
}
```

---

### Pricing Differences

| Service | Individual | Organization |
|---------|------------|--------------|
| **Job Posting** | N/A | ₦10K - ₦50K |
| **Cleaning** | ₦15K - ₦50K | ₦50K - ₦200K+ |
| **Design Consultation** | ₦15K - ₦35K | ₦50K - ₦150K |
| **Property Commission** | 5% | 3-5% (negotiable) |

---



### STAGE 1: Foundation & Database (Week 1)
**Goal:** Complete database schema and core backend infrastructure

#### 1.1 Database Migrations
Create all tables from architecture:

```
database/migrations/
├── create_user_profiles_table.php
├── create_wallets_table.php
├── create_transactions_table.php
├── create_invoices_table.php
├── create_job_categories_table.php
├── create_jobs_table.php
├── create_job_applications_table.php
├── create_placements_table.php
├── create_cleaning_bookings_table.php
├── create_properties_table.php
├── create_property_viewings_table.php
├── create_saved_properties_table.php
├── create_design_projects_table.php
├── create_design_consultations_table.php
├── add_role_to_users_table.php
```

#### 1.2 Eloquent Models
```
app/Models/
├── User.php (update with relationships)
├── UserProfile.php
├── Wallet.php
├── Transaction.php
├── Invoice.php
├── JobCategory.php
├── Job.php
├── JobApplication.php
├── Placement.php
├── CleaningBooking.php
├── Property.php
├── PropertyViewing.php
├── DesignProject.php
├── DesignConsultation.php
```

#### 1.3 Role & Permission System
```php
// User roles: user, staff, admin
// Staff sub-roles: job_moderator, cleaning_coordinator, property_agent, design_consultant, finance
```

#### 1.4 Deliverables
- [ ] All migrations created and tested
- [ ] All models with relationships
- [ ] Database seeders with sample data
- [ ] Role middleware created

---

### STAGE 2: Authentication & User System (Week 1-2)
**Goal:** Complete user identity and profile management

#### 2.1 Enhanced Auth
```
app/Http/Controllers/Api/
├── AuthController.php (enhance)
│   ├── register() - with profile creation
│   ├── login() - with role detection
│   ├── logout()
│   ├── user() - with full profile
│   ├── updateProfile()
│   └── uploadAvatar()
```

#### 2.2 User Profile API
```
POST   /api/profile              → Create/update profile
GET    /api/profile              → Get current user profile
POST   /api/profile/avatar       → Upload avatar
POST   /api/profile/cv           → Upload CV (job seekers)
DELETE /api/profile/cv           → Remove CV
```

#### 2.3 Frontend Components
```
resources/js/
├── contexts/AuthContext.tsx    → Global auth state
├── hooks/useAuth.ts            → Auth helper hook
├── pages/
│   ├── Profile.tsx             → Profile management
│   └── Settings.tsx            → Account settings
```

#### 2.4 Deliverables
- [ ] Profile CRUD API complete
- [ ] File upload working (avatars, CVs)
- [ ] Auth context with role awareness
- [ ] Profile page functional

---

### STAGE 3: Wallet & Payment System (Week 2)
**Goal:** Enable payments within the platform

#### 3.1 Wallet API
```
app/Http/Controllers/Api/
├── WalletController.php
│   ├── balance()              → Get wallet balance
│   ├── fund()                 → Initiate funding (Paystack)
│   ├── verifyPayment()        → Webhook/callback
│   ├── transactions()         → Transaction history
│   └── withdraw()             → Request withdrawal (admin approval)
```

#### 3.2 Invoice System
```
app/Http/Controllers/Api/
├── InvoiceController.php
│   ├── index()                → List user invoices
│   ├── show()                 → View invoice details
│   ├── pay()                  → Pay invoice from wallet
│   └── download()             → Download PDF
```

#### 3.3 Payment Gateway Integration
```php
// Paystack integration for Nigeria
// Or Flutterwave as alternative
config/services.php → Add paystack credentials
app/Services/PaystackService.php → Payment logic
```

#### 3.4 Frontend Components
```
resources/js/pages/
├── Wallet.tsx                 → Wallet dashboard
├── FundWallet.tsx             → Add money flow
├── Transactions.tsx           → Transaction history
├── Invoices.tsx               → Invoice list
└── InvoiceDetail.tsx          → Single invoice view
```

#### 3.5 Deliverables
- [ ] Wallet funding via Paystack
- [ ] Transaction logging
- [ ] Invoice generation
- [ ] Wallet UI complete

---

### STAGE 4: Recruitment Module (Week 2-3)
**Goal:** Full recruitment functionality - PRIMARY REVENUE DRIVER

#### 4.1 Job Management API
```
app/Http/Controllers/Api/
├── JobCategoryController.php
│   └── index()                → List categories
│
├── JobController.php
│   ├── index()                → List jobs (with filters)
│   ├── show()                 → Job details
│   ├── store()                → Create job (employer)
│   ├── update()               → Edit job
│   ├── publish()              → Pay & publish job
│   ├── close()                → Close job
│   ├── applicants()           → View applicants
│   └── myJobs()               → Employer's jobs
│
├── JobApplicationController.php
│   ├── apply()                → Submit application
│   ├── myApplications()       → Applicant's applications
│   ├── updateStatus()         → Change app status (employer)
│   └── withdraw()             → Withdraw application
│
├── PlacementController.php
│   ├── store()                → Record placement
│   ├── confirm()              → Confirm hire
│   └── index()                → List placements
```

#### 4.2 Recruitment Flow Logic
```
Job Creation → Draft
    ↓
Employer Pays (deduct from wallet or card)
    ↓
Job Status → Active (visible to seekers)
    ↓
Applications come in
    ↓
Employer reviews: Pending → Reviewed → Shortlisted → Interviewed → Offered → Hired/Rejected
    ↓
Placement recorded → Job closed
```

#### 4.3 Pricing Configuration
```php
// config/recruitment.php
return [
    'job_posting' => [
        'basic' => 10000,      // NGN
        'featured' => 25000,
        'premium' => 50000,
    ],
    'duration_days' => 30,
    'placement_fee_percent' => 10, // Optional
];
```

#### 4.4 Frontend Pages
```
resources/js/pages/recruitment/
├── Jobs.tsx                   → Browse all jobs
├── JobDetail.tsx              → Single job view
├── PostJob.tsx                → Create job form
├── MyJobs.tsx                 → Employer job list
├── JobApplicants.tsx          → View applicants
├── MyApplications.tsx         → Seeker applications
└── ApplyJob.tsx               → Application form
```

#### 4.5 Deliverables
- [ ] Job CRUD complete
- [ ] Application flow working
- [ ] Payment integration for job posting
- [ ] Status workflow implemented
- [ ] All recruitment UI pages

---

### STAGE 5: Cleaning Module (Week 3)
**Goal:** Booking and scheduling system for cleaning services

#### 5.1 Cleaning API
```
app/Http/Controllers/Api/
├── CleaningController.php
│   ├── services()             → List service types with prices
│   ├── availability()         → Check available slots
│   ├── book()                 → Create booking + payment
│   ├── myBookings()           → User booking history
│   ├── cancel()               → Cancel booking
│   ├── reschedule()           → Change date/time
│   └── rate()                 → Rate completed service
```

#### 5.2 Pricing Configuration
```php
// config/cleaning.php
return [
    'services' => [
        'regular' => ['name' => 'Regular Cleaning', 'base_price' => 15000],
        'deep' => ['name' => 'Deep Cleaning', 'base_price' => 35000],
        'move_in' => ['name' => 'Move-in Cleaning', 'base_price' => 45000],
        'move_out' => ['name' => 'Move-out Cleaning', 'base_price' => 45000],
        'office' => ['name' => 'Office Cleaning', 'base_price' => 50000],
    ],
    'time_slots' => ['09:00', '11:00', '14:00', '16:00'],
];
```

#### 5.3 Frontend Pages
```
resources/js/pages/cleaning/
├── CleaningHome.tsx           → Service overview
├── BookCleaning.tsx           → Multi-step booking form
├── BookingConfirmation.tsx    → Payment + confirmation
├── MyCleaningBookings.tsx     → Booking history
└── RateService.tsx            → Post-service rating
```

#### 5.4 Deliverables
- [ ] Service listing with prices
- [ ] Booking creation with payment
- [ ] Booking management (cancel/reschedule)
- [ ] Rating system
- [ ] All cleaning UI pages

---

### STAGE 6: Real Estate Module (Week 3-4)
**Goal:** Property listings and viewing management

#### 6.1 Real Estate API
```
app/Http/Controllers/Api/
├── PropertyController.php
│   ├── index()                → List properties (filters)
│   ├── show()                 → Property details
│   ├── store()                → Create listing (agent)
│   ├── update()               → Edit listing
│   ├── toggleSave()           → Save/unsave property
│   ├── saved()                → User's saved properties
│   └── myListings()           → Agent's listings
│
├── PropertyViewingController.php
│   ├── request()              → Request viewing
│   ├── myViewings()           → User's viewing requests
│   ├── confirm()              → Confirm viewing (agent)
│   ├── complete()             → Mark as completed
│   └── cancel()               → Cancel viewing
```

#### 6.2 Frontend Pages
```
resources/js/pages/real-estate/
├── Properties.tsx             → Browse listings
├── PropertyDetail.tsx         → Single property view
├── SavedProperties.tsx        → User's saved list
├── RequestViewing.tsx         → Viewing request form
├── MyViewings.tsx             → Viewing history
└── PropertyGallery.tsx        → Image gallery component
```

#### 6.3 Deliverables
- [ ] Property CRUD for agents
- [ ] Browse/filter for users
- [ ] Save functionality
- [ ] Viewing request flow
- [ ] Image upload for properties
- [ ] All real estate UI pages

---

### STAGE 7: Interior Design Module (Week 4)
**Goal:** Project inquiry and consultation booking

#### 7.1 Interior Design API
```
app/Http/Controllers/Api/
├── DesignProjectController.php
│   ├── store()                → Submit project inquiry
│   ├── myProjects()           → User's projects
│   ├── show()                 → Project details
│   └── update()               → Update project info
│
├── DesignConsultationController.php
│   ├── availability()         → Available consultation slots
│   ├── book()                 → Book consultation + payment
│   ├── myConsultations()      → User's consultations
│   └── cancel()               → Cancel consultation
```

#### 7.2 Frontend Pages
```
resources/js/pages/interior-design/
├── DesignHome.tsx             → Service overview
├── StartProject.tsx           → Project questionnaire
├── BookConsultation.tsx       → Consultation booking
├── MyDesignProjects.tsx       → Project list
└── ProjectDetail.tsx          → Project progress
```

#### 7.3 Deliverables
- [ ] Project inquiry submission
- [ ] Style questionnaire
- [ ] Consultation booking + payment
- [ ] All interior design UI pages

---

### STAGE 8: Unified Dashboard (Week 4)
**Goal:** Bring all services together in one cohesive dashboard

#### 8.1 Dashboard API
```
app/Http/Controllers/Api/
├── DashboardController.php (enhance)
│   ├── overview()             → All service stats
│   ├── recentActivity()       → Cross-service activity
│   ├── quickActions()         → Available actions by role
│   └── notifications()        → Unread notifications
```

#### 8.2 Dashboard Components
```
resources/js/components/dashboard/
├── WelcomeSection.tsx         → Personalized greeting
├── QuickStats.tsx             → Service counters
├── ServiceModuleCard.tsx      → Reusable module card
├── RecentActivity.tsx         → Activity feed
├── QuickActions.tsx           → Action buttons
└── NotificationBell.tsx       → Notification dropdown
```

#### 8.3 Deliverables
- [ ] Dashboard shows all service stats
- [ ] Quick actions based on user activity
- [ ] Recent activity across services
- [ ] Notification system working
- [ ] Dashboard feels unified

---

### STAGE 9: Staff Dashboard (Week 5)
**Goal:** Moderation and operations interface for staff

#### 9.1 Staff API
```
app/Http/Controllers/Api/Staff/
├── TaskQueueController.php
│   ├── pending()              → Get pending tasks
│   ├── claim()                → Claim a task
│   ├── complete()             → Complete a task
│   └── release()              → Release claimed task
│
├── JobModerationController.php
│   ├── pendingJobs()          → Jobs awaiting approval
│   ├── approve()              → Approve job
│   ├── reject()               → Reject with reason
│   └── flag()                 → Flag for admin
│
├── CleaningAssignmentController.php
│   ├── unassigned()           → Bookings needing staff
│   ├── assign()               → Assign cleaner
│   ├── reassign()             → Change assigned staff
│   └── markComplete()         → Complete service
│
├── ViewingManagementController.php
│   ├── pending()              → Pending viewing requests
│   ├── confirm()              → Confirm with date/time
│   └── complete()             → Mark completed
```

#### 9.2 Staff Frontend
```
resources/js/pages/staff/
├── StaffDashboard.tsx         → Staff overview
├── TaskQueue.tsx              → Pending tasks list
├── JobModeration.tsx          → Job approval interface
├── CleaningAssignments.tsx    → Booking management
├── ViewingManagement.tsx      → Viewing confirmations
└── DesignInquiries.tsx        → Design project handling
```

#### 9.3 Deliverables
- [ ] Role-based staff access
- [ ] Task queue system
- [ ] Job moderation workflow
- [ ] Cleaning assignment
- [ ] Viewing confirmation
- [ ] Staff dashboard complete

---

### STAGE 10: Admin Dashboard (Week 5-6)
**Goal:** Full platform oversight and configuration

#### 10.1 Admin API
```
app/Http/Controllers/Api/Admin/
├── UserManagementController.php
│   ├── index()                → List all users
│   ├── show()                 → User details
│   ├── suspend()              → Suspend account
│   ├── restore()              → Restore account
│   └── assignRole()           → Change user role
│
├── RevenueController.php
│   ├── overview()             → Revenue summary
│   ├── byService()            → Revenue per service
│   ├── transactions()         → All transactions
│   └── withdrawals()          → Withdrawal requests
│
├── SettingsController.php
│   ├── getPricing()           → Get all pricing
│   ├── updatePricing()        → Update prices
│   ├── getFeatures()          → Feature toggles
│   └── updateFeatures()       → Toggle features
│
├── StaffManagementController.php
│   ├── index()                → List staff
│   ├── create()               → Add staff member
│   ├── updateRole()           → Change staff role
│   └── performance()          → Staff metrics
```

#### 10.2 Admin Frontend
```
resources/js/pages/admin/
├── AdminDashboard.tsx         → Admin overview
├── UserManagement.tsx         → User list & actions
├── StaffManagement.tsx        → Staff list & roles
├── RevenueOverview.tsx        → Financial dashboard
├── PricingSettings.tsx        → Price configuration
├── FeatureToggles.tsx         → Enable/disable features
└── SystemSettings.tsx         → Platform configuration
```

#### 10.3 Deliverables
- [ ] User management complete
- [ ] Revenue reporting
- [ ] Price configuration
- [ ] Staff management
- [ ] Admin dashboard complete

---

### STAGE 11: Notifications & Messaging (Week 6)
**Goal:** Keep users informed across all services

#### 11.1 Notification System
```
app/Services/NotificationService.php
├── notify()                   → Create notification
├── notifyMultiple()           → Bulk notifications
├── markAsRead()               → Mark read
└── clearAll()                 → Clear all

app/Notifications/
├── JobApplicationReceived.php
├── ApplicationStatusChanged.php
├── CleaningBookingConfirmed.php
├── ViewingConfirmed.php
├── InvoiceGenerated.php
├── PaymentReceived.php
└── etc.
```

#### 11.2 Email Notifications
```
resources/views/emails/
├── welcome.blade.php
├── job-application.blade.php
├── booking-confirmation.blade.php
├── payment-receipt.blade.php
└── etc.
```

#### 11.3 Deliverables
- [ ] In-app notification system
- [ ] Email notifications configured
- [ ] Notification preferences
- [ ] Real-time updates (optional)

---

### STAGE 12: Testing & Polish (Week 6)
**Goal:** Ensure platform stability and premium feel

#### 12.1 Testing
- [ ] API endpoint testing
- [ ] Payment flow testing
- [ ] User flow testing (all services)
- [ ] Mobile responsiveness check
- [ ] Cross-browser testing

#### 12.2 Polish
- [ ] Loading states everywhere
- [ ] Error handling & messages
- [ ] Empty states for all lists
- [ ] Animations & transitions
- [ ] Accessibility improvements

#### 12.3 Deployment Prep
- [ ] Production .env template
- [ ] cPanel deployment documentation
- [ ] Database backup strategy
- [ ] SSL configuration
- [ ] Performance optimization

---

## Summary Timeline

| Stage | Description | Duration |
|-------|-------------|----------|
| 1 | Foundation & Database | 3-4 days |
| 2 | Auth & User System | 2-3 days |
| 3 | Wallet & Payments | 2-3 days |
| 4 | Recruitment Module | 4-5 days |
| 5 | Cleaning Module | 2-3 days |
| 6 | Real Estate Module | 3-4 days |
| 7 | Interior Design Module | 2-3 days |
| 8 | Unified Dashboard | 2-3 days |
| 9 | Staff Dashboard | 3-4 days |
| 10 | Admin Dashboard | 3-4 days |
| 11 | Notifications | 2-3 days |
| 12 | Testing & Polish | 3-4 days |
| **TOTAL** | | **~6 weeks** |

---

## Recommended Starting Point

**Start with Stage 1 (Database) → Stage 4 (Recruitment)**

Recruitment is the primary business driver. Once jobs & applications work with payments, you have a monetizable MVP. Other services can be added incrementally.

---

## Files to Create Next

When ready to proceed, I will create:
1. All database migrations
2. All Eloquent models with relationships
3. API controllers for each module
4. Frontend pages and components
5. Configuration files for pricing

**Ready to begin Stage 1?**
