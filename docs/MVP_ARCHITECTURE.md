# A27 Unified Hub - MVP Architecture

## Executive Summary

A27 is a **Service Operating System** that unifies five business verticals under one platform:
- **Recruitment** (Primary acquisition engine)
- **Real Estate**  
- **Cleaning Services**
- **Interior Design**
- **E-commerce** (Future)

**Core Principle:** One account, one dashboard, multiple services. Users never feel they're switching platforms.

---

## System Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[React SPA with Vite]
        DASH[Unified Dashboard]
    end
    
    subgraph "API Layer"
        API[Laravel REST API]
        AUTH[Sanctum Auth]
        PAY[Payment Gateway]
    end
    
    subgraph "Service Modules"
        REC[Recruitment Module]
        RE[Real Estate Module]
        CLN[Cleaning Module]
        ID[Interior Design Module]
    end
    
    subgraph "Data Layer"
        DB[(MySQL Database)]
        FILES[File Storage]
    end
    
    subgraph "User Types"
        USER[Users: Job Seekers, Employers, Clients]
        STAFF[Staff: Moderators, Agents]
        ADMIN[Super Admin]
    end
    
    UI --> API
    DASH --> API
    API --> AUTH
    API --> PAY
    API --> REC & RE & CLN & ID
    REC & RE & CLN & ID --> DB
    USER & STAFF & ADMIN --> UI
```

---

## Dashboard Structure

### Three Dashboard Views (Same Platform, Role-Based)

| Dashboard | Access | Key Features |
|-----------|--------|--------------|
| **User Dashboard** | All registered users | Service modules, quick actions, billing, notifications |
| **Staff Dashboard** | Internal staff | Job moderation, booking management, service assignment |
| **Admin Dashboard** | Super admins | User management, revenue overview, system settings |

### User Dashboard Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER: Logo | Search | Notifications (3) | Profile Dropdown   │
├──────────────┬──────────────────────────────────────────────────┤
│              │  WELCOME SECTION                                  │
│   SIDEBAR    │  "Welcome back, John" | Account Status           │
│              │                                                   │
│  Dashboard   ├──────────────────────────────────────────────────┤
│  Recruitment │  QUICK STATS ROW                                  │
│  Real Estate │  [Active Jobs: 3] [Properties: 5] [Bookings: 2]  │
│  Cleaning    │                                                   │
│  Interior    ├──────────────────────────────────────────────────┤
│  ─────────   │  SERVICE MODULE CARDS (2x2 Grid)                 │
│  Wallet      │  ┌──────────────┐  ┌──────────────┐              │
│  Invoices    │  │ RECRUITMENT  │  │ REAL ESTATE  │              │
│  Messages    │  │ Post Job     │  │ Browse       │              │
│  Settings    │  │ Browse Jobs  │  │ Saved (5)    │              │
│              │  └──────────────┘  └──────────────┘              │
│              │  ┌──────────────┐  ┌──────────────┐              │
│              │  │ CLEANING     │  │ INTERIOR     │              │
│              │  │ Book Now     │  │ Start Project│              │
│              │  │ History (8)  │  │ Consult      │              │
│              │  └──────────────┘  └──────────────┘              │
│              ├──────────────────────────────────────────────────┤
│              │  RECENT ACTIVITY                                  │
│              │  • Job application submitted - 2h ago            │
│              │  • Cleaning scheduled - Tomorrow 9AM             │
│              │  • Property viewing completed - Yesterday        │
└──────────────┴──────────────────────────────────────────────────┘
```

---

## Core Data Models

### Users & Authentication

```
users
├── id
├── name
├── email
├── password
├── phone
├── account_type: enum(individual, company)
├── company_name (nullable)
├── avatar
├── email_verified_at
├── created_at / updated_at

user_profiles
├── user_id (FK)
├── bio
├── address
├── city
├── country
├── cv_file (for job seekers)
├── company_registration (for companies)
├── preferences (JSON)
```

### Wallet & Payments

```
wallets
├── id
├── user_id (FK)
├── balance: decimal
├── currency: default('NGN')
├── created_at / updated_at

transactions
├── id
├── user_id (FK)
├── wallet_id (FK)
├── type: enum(credit, debit)
├── amount: decimal
├── description
├── reference
├── status: enum(pending, completed, failed)
├── metadata (JSON)
├── created_at

invoices
├── id
├── user_id (FK)
├── invoice_number
├── amount
├── status: enum(draft, pending, paid, cancelled)
├── due_date
├── paid_at
├── items (JSON)
├── created_at
```

### Recruitment Module

```
jobs
├── id
├── employer_id (FK → users)
├── title
├── description
├── requirements
├── salary_range
├── location
├── job_type: enum(full-time, part-time, contract, remote)
├── category_id (FK)
├── status: enum(draft, pending_payment, active, closed, filled)
├── featured: boolean
├── expires_at
├── created_at / updated_at

job_applications
├── id
├── job_id (FK)
├── applicant_id (FK → users)
├── cover_letter
├── cv_file
├── status: enum(pending, reviewed, shortlisted, interviewed, offered, hired, rejected)
├── notes (admin/staff notes)
├── created_at / updated_at

placements
├── id
├── job_id (FK)
├── employer_id (FK)
├── candidate_id (FK)
├── placement_fee
├── start_date
├── status: enum(pending, confirmed, started, completed)
├── created_at
```

### Cleaning Module

```
cleaning_bookings
├── id
├── user_id (FK)
├── service_type: enum(regular, deep, move-in, move-out, office)
├── address
├── date
├── time_slot
├── duration_hours
├── special_instructions
├── price
├── status: enum(pending_payment, confirmed, in_progress, completed, cancelled)
├── staff_id (FK → users, nullable)
├── rating
├── created_at / updated_at
```

### Real Estate Module

```
properties
├── id
├── agent_id (FK → users)
├── title
├── description
├── property_type: enum(apartment, house, land, commercial)
├── listing_type: enum(sale, rent)
├── price
├── bedrooms
├── bathrooms
├── area_sqm
├── address
├── city
├── images (JSON array)
├── features (JSON)
├── status: enum(available, under_offer, sold, rented)
├── created_at / updated_at

property_viewings
├── id
├── property_id (FK)
├── user_id (FK)
├── preferred_date
├── preferred_time
├── status: enum(requested, confirmed, completed, cancelled)
├── notes
├── created_at

saved_properties (pivot)
├── user_id
├── property_id
├── created_at
```

### Interior Design Module

```
design_projects
├── id
├── user_id (FK)
├── project_type: enum(full_design, consultation, renovation)
├── property_type
├── budget_range
├── style_preferences (JSON)
├── rooms (JSON)
├── description
├── status: enum(inquiry, consultation_booked, in_progress, completed)
├── assigned_designer_id (FK → users)
├── created_at / updated_at

design_consultations
├── id
├── project_id (FK)
├── user_id (FK)
├── date
├── time
├── type: enum(virtual, in_person)
├── price
├── status: enum(pending_payment, confirmed, completed, cancelled)
├── notes
├── created_at
```

---

## User Flows

### 1. Registration Flow
```
Landing Page → Click "Get Started"
    ↓
Account Type Selection [Individual / Company]
    ↓
Email + Password + Name (or Company Name)
    ↓
Email Verification
    ↓
Profile Completion (optional)
    ↓
→ Unified Dashboard
```

### 2. Employer Job Posting Flow (Monetization Point 💰)
```
Dashboard → Recruitment Module → "Post a Job"
    ↓
Job Details Form (Title, Description, Requirements, Salary)
    ↓
Review Job Post
    ↓
💰 Payment Required: Select Package
   - Basic Post: ₦10,000
   - Featured Post: ₦25,000
   - Premium (Featured + Highlighted): ₦50,000
    ↓
Wallet Checkout or Card Payment
    ↓
Job Goes Live → Applicants Apply
    ↓
Review Applicants in Dashboard
    ↓
Shortlist → Interview → Hire
    ↓
💰 Placement Fee: 10% of first month salary (optional add-on)
    ↓
Mark as Filled → Close Job
```

### 3. Job Seeker Application Flow
```
Dashboard → Recruitment → "Browse Jobs"
    ↓
Filter by Category, Location, Type
    ↓
View Job Details
    ↓
Click "Apply Now"
    ↓
Upload/Attach CV + Cover Letter
    ↓
Submit Application (FREE)
    ↓
Track Status in Dashboard: Pending → Reviewed → Shortlisted → etc.
    ↓
Receive Notification Updates
```

### 4. Cleaning Booking Flow (Monetization Point 💰)
```
Dashboard → Cleaning → "Book Cleaning"
    ↓
Select Service Type (Regular, Deep, Move-in/out, Office)
    ↓
Enter Address
    ↓
Select Date & Time Slot
    ↓
Review Booking + Price Shown
    ↓
💰 Payment: Wallet or Card
    ↓
Confirmation → SMS/Email Sent
    ↓
Day of Service → Staff Assigned
    ↓
Mark Complete → Rate Service
```

### 5. Property Viewing Request Flow
```
Dashboard → Real Estate → Browse Properties
    ↓
Filter by Type, Price, Location
    ↓
View Property Details + Gallery
    ↓
Click "Request Viewing"
    ↓
Select Preferred Date/Time
    ↓
Submit Request (FREE)
    ↓
Agent Confirms/Reschedules
    ↓
Attend Viewing
    ↓
💰 If Interested → Express Interest → Negotiate → Close Deal (Commission-based)
```

### 6. Interior Design Consultation Flow (Monetization Point 💰)
```
Dashboard → Interior Design → "Start Project"
    ↓
Project Questionnaire:
   - Property Type
   - Rooms to Design
   - Style Preferences
   - Budget Range
    ↓
Submit Inquiry (FREE)
    ↓
A27 Team Reviews → Contacts User
    ↓
💰 Book Paid Consultation: ₦15,000 - ₦50,000
    ↓
Consultation Completed
    ↓
💰 Full Project Proposal → Custom Quote
    ↓
Accept → Project Starts
```

---

## Monetization Points Summary

| Service | Free Actions | Paid Actions |
|---------|--------------|--------------|
| **Recruitment** | Browse jobs, Apply | Post job, Featured listing, Placement fee |
| **Cleaning** | View services | Book cleaning (per booking) |
| **Real Estate** | Browse, Save, Request viewing | Commission on deals closed |
| **Interior Design** | Submit inquiry | Consultation fee, Project fee |
| **E-commerce** | Browse products | Purchase products |

---

## Staff Operations Flow (Suggested)

### Staff Roles
| Role | Permissions |
|------|-------------|
| **Job Moderator** | Review/approve job posts, manage applications |
| **Cleaning Coordinator** | Assign staff to bookings, manage schedules |
| **Property Agent** | Manage listings, handle viewings |
| **Design Consultant** | Handle project inquiries, consultations |
| **Finance Officer** | Process payments, manage invoices |

### Staff Dashboard Features
```
┌─────────────────────────────────────────────┐
│  STAFF DASHBOARD                            │
├─────────────────────────────────────────────┤
│  PENDING ACTIONS                            │
│  • 5 Jobs awaiting approval                 │
│  • 3 Cleaning bookings to assign            │
│  • 2 Viewing requests to confirm            │
│  • 1 Design inquiry to review               │
├─────────────────────────────────────────────┤
│  QUICK FILTERS                              │
│  [My Assigned] [Urgent] [Today] [This Week] │
├─────────────────────────────────────────────┤
│  TASK QUEUE (Sorted by priority)            │
│  ┌─────────────────────────────────────┐    │
│  │ 🔴 Urgent: Cleaning tomorrow 9AM    │    │
│  │    → Assign staff now              │    │
│  └─────────────────────────────────────┘    │
│  ┌─────────────────────────────────────┐    │
│  │ 🟡 Job Post: Senior Developer       │    │
│  │    → Review & approve              │    │
│  └─────────────────────────────────────┘    │
└─────────────────────────────────────────────┘
```

### Staff Workflow
```
Task Appears in Queue
    ↓
Staff Claims Task (or Auto-assigned)
    ↓
Staff Takes Action:
   - Approve/Reject job post
   - Assign cleaner to booking
   - Confirm viewing appointment
   - Contact design inquiry
    ↓
Update Status in System
    ↓
User Receives Notification
    ↓
Task Marked Complete
```

---

## Admin Operations

### Super Admin Capabilities
- **User Management:** View all users, suspend accounts, reset passwords
- **Content Moderation:** Override staff decisions, escalation handling
- **Financial Overview:** Revenue reports, transaction logs, refunds
- **Service Configuration:** Pricing, service toggles, feature flags
- **Staff Management:** Create staff accounts, assign roles, monitor performance
- **System Settings:** Platform configuration, integrations, notifications

---

## Recruitment Automation Logic (Suggested)

### Phase 1: Basic Automation (MVP)
```
1. Job Post Submitted
   → Auto-validate required fields
   → If employer has credit → Auto-approve
   → Else → Queue for payment
   
2. Application Received
   → Auto-notify employer via email/dashboard
   → Auto-acknowledge applicant
   
3. Status Changes
   → Auto-notify relevant parties
   → Update dashboard counters
```

### Phase 2: Smart Automation (Post-MVP)
```
1. CV Parsing
   → Extract skills, experience, education
   → Create searchable profile
   
2. Job Matching
   → Match job requirements with candidate skills
   → Suggest relevant jobs to seekers
   → Surface best candidates to employers

3. Interview Scheduling
   → Integrated calendar
   → Auto-suggest time slots
   → Send calendar invites
```

---

## Database Schema Diagram

```mermaid
erDiagram
    users ||--o{ jobs : "posts"
    users ||--o{ job_applications : "applies"
    users ||--o{ cleaning_bookings : "books"
    users ||--o{ property_viewings : "requests"
    users ||--o{ design_projects : "creates"
    users ||--|| wallets : "has"
    users ||--o{ transactions : "makes"
    users ||--o{ invoices : "receives"
    
    jobs ||--o{ job_applications : "receives"
    jobs ||--o{ placements : "results_in"
    
    properties ||--o{ property_viewings : "has"
    properties ||--o{ saved_properties : "saved_by"
    
    design_projects ||--o{ design_consultations : "includes"
    
    wallets ||--o{ transactions : "records"
```

---

## Next Steps

1. **Database Migrations** - Create all tables above
2. **API Endpoints** - Build RESTful APIs for each module
3. **Dashboard Components** - Implement service module cards
4. **Payment Integration** - Paystack/Flutterwave for wallet funding
5. **Staff Dashboard** - Build moderation interfaces
6. **Admin Panel** - System configuration and oversight

---

## Success Metrics

| Metric | Target |
|--------|--------|
| User Registration Success Rate | > 95% |
| Job Post → Payment Conversion | > 60% |
| Multi-service Engagement | > 30% of users use 2+ services |
| Admin Task Completion Time | < 24 hours average |
| Platform NPS Score | > 50 |
