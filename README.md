# EstateFlow — Real Estate CRM (Frontend)

A modern, role-based, multi-tenant **Real Estate Customer Relationship Management (CRM)** web application built with **React, TypeScript, Redux Toolkit (RTK Query), and Tailwind CSS**.

EstateFlow empowers real estate agencies to manage leads, track property inventories, automate lead-to-property smart matching, schedule follow-ups, and monitor sales team performance.

---

## Key Features

- **Role-Based Access Control (RBAC):** Granular route and UI protection across four operational roles: `OWNER`, `ADMIN`, `SALES_MANAGER`, and `SALES_AGENT`.
- **Smart Property Matching:** Automated compatibility scoring matching lead preferences (budget, area, property type, bedrooms) with available properties.
- **Leads Pipeline Management:** Full lifecycle lead tracking, status transitions, activity history, and dedicated lead detail views (`/leads/:id`).
- **Property Inventory & Reservations:** Comprehensive property catalog with multi-criteria filtering, full-page property details (`/properties/:id`), and reservation workflows.
- **Follow-ups & Task Scheduling:** Overdue, today, and upcoming follow-up reminders linked directly to leads and agents.
- **Analytics Dashboard:** Real-time KPIs, lead pipeline distribution, and sales agent performance leaderboards.
- **Team & Workspace Settings:** Tabbed settings hub (`/settings`) for managing Areas, Lead Sources, Company Profile, Personal Profile/Password security, and Team member roles/statuses (`/team`).

---

## Tech Stack

- **Framework:** React + TypeScript + Vite
- **State Management & Data Fetching:** Redux Toolkit & RTK Query (automatic cache invalidation & optimistic user session synchronization)
- **Routing:** React Router (`ProtectedRoute`, `PublicOnlyRoute`, lazy-loaded pages, `AppErrorBoundary`)
- **Styling & Icons:** Tailwind CSS + Lucide React
- **Validation:** Unified client-side Regex & input validation matching backend DTO constraints

---

## Project Structure

```text
src/
├── common/             # Shared constants, validation utilities, reusable UI components
├── components/
│   ├── dashboard/      # KPI cards, charts, sales leaderboards
│   ├── followUps/      # Follow-up modals & task lists
│   ├── layout/         # MainLayout, Sidebar, Topbar, ScrollManager
│   ├── leads/          # Lead forms, filters, smart matches tab
│   ├── properties/     # Property cards, details sections, reservation logic
│   ├── settings/       # AreasTab, LeadSourcesTab, CompanySettingsTab, ProfileSettingsTab
│   └── team/           # TeamMemberFormModal & role management UI
├── pages/              # Route-level pages (Auth, Dashboard, Leads, Properties, FollowUps, Team, Settings)
├── routes/             # ProtectedRoute & PublicOnlyRoute guards
└── store/
    ├── slices/         # authSlice, uiSlice, and RTK Query API slices
    └── store.ts        # Redux store configuration
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended)
- Running instance of the **EstateFlow NestJS Backend API**

### Installation

1. **Clone the repository:**

   ```bash
   git clone <https://github.com/ayahamdy22/real-estate-crm-frontend>
   cd real-estate-frontend
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the root directory:

   ```env
   VITE_API_BASE_URL=http://localhost:3000/api
   ```

4. **Start the development server:**

   ```bash
   npm run dev
   ```

5. **Build for production:**

   ```bash
   npm run build
   ```

---

## Roles & Permissions Overview

| Feature / Module | OWNER | ADMIN | SALES_MANAGER | SALES_AGENT |
| :--- | :---: | :---: | :---: | :---: |
| Dashboard & Personal Stats | Full | Full | Team | Personal |
| Leads & Follow-ups | Full | Full | Full | Assigned |
| Properties & Reservations | Full | Full | Full | View / Reserve |
| Areas & Lead Sources | Manage | Manage | Manage | View |
| Team & Role Management | Full | Manage (Non-Owner) | View Only | — |
| Company Settings | Manage | Manage | — | — |

---

## Author

**Aya** — Full-Stack Software Engineer  
- GitHub: [https://github.com/ayahamdy22]
- LinkedIn: [https://www.linkedin.com/in/aya-bandary/]