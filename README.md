# 🛟 RescueLink — Client

![CI](https://github.com/nilanjanajui/rescuelink-client/actions/workflows/ci.yml/badge.svg)

**Live:** https://rescuelink-client.vercel.app · **Evaluation:** https://rescuelink-client.vercel.app/evaluation

The frontend for **RescueLink**, a disaster relief coordination platform that connects volunteers with active relief missions and lets the public send help requests. Built with Next.js 16 (App Router) and TypeScript.

This is the client half of the project. See the companion [rescuelink-server](https://github.com/nilanjanajui/rescuelink-server) repo for the API backend. The AI-assisted triage of help requests and its evaluation are documented in the [server README](https://github.com/nilanjanajui/rescuelink-server#evaluation-of-the-request-triage-assistant).

---

## 🔗 Links

| | URL |
|---|---|
| **Live Site** | https://rescuelink-client.vercel.app |
| **Live API** | https://rescuelink-server.onrender.com |
| **Server Repo** | https://github.com/nilanjanajui/rescuelink-server |

---

## 🔑 Demo Login

Use the **Demo Login (User)** button on `/login`, or sign in as `demo.user@rescuelink.org`. There is no public admin account on the live site.

---

## 🗺️ Application Page Routes (18 Pages)

### Public Routes
- 🏠 **Home Page** (`/`) — Hero, How It Works, Featured Missions, Impact Stats, Testimonials, Newsletter
- 🔍 **Explore Missions** (`/explore`) — Debounced search, filter by disaster/urgency/status, sort, Grid/Map toggle, pagination
- 📌 **Mission Details** (`/missions/[id]`) — Image gallery, live recruitment progress, updates timeline, volunteer join modal
- 🆘 **Request Help** (`/request-help`) — Public form in Bangla, Banglish or English. The phone number is never shown publicly. Saved requests are triaged for an admin.
- 🔑 **Login** (`/login`) — Email/password login, Google sign-in, instant demo user login
- 📝 **Register** (`/register`) — Account onboarding
- ℹ️ **About Us** (`/about`) — Mission overview, core operational values, impact metrics, team advisors
- 📞 **Contact Us** (`/contact`) — Contact form with category routing (`General`, `Partnership`, `Media`, `Emergency`)
- 🔒 **Privacy Policy** (`/privacy-policy`) — Data handling, encryption standards, volunteer privacy rights
- 📄 **Terms of Service** (`/terms-of-service`) — Platform guidelines, code of conduct, liability terms
- 📖 **Disaster Preparedness Manuals** (`/resources/disaster-manuals`) — Emergency readiness guides for floods, earthquakes, fires, cyclones
- 📊 **Impact Reports** (`/resources/impact-reports`) — Operations audits, supply statistics, annual performance metrics
- ⭐ **Success Stories** (`/resources/success-stories`) — Case studies of completed operations and volunteer spotlights

### Protected Routes (Login Required)
- 📊 **Dashboard** (`/dashboard`) — Posted/joined mission counters, platform stats (admins), recent activity, admin verification queue
- 🗂️ **Help Request Queue** (`/dashboard/requests`) — Admin only. Review queue with rule-based and AI suggestions marked "not final, you decide". Confirming a request creates a public mission from the admin's own fields.
- ➕ **Add Mission** (`/missions/add`) — Post a new disaster relief mission with location, urgency, needed skills, image URL
- ⚙️ **Manage Missions** (`/missions/manage`) — Active/Resolved status toggle, delete modal, admin global view switch
- 👤 **User Profile** (`/profile`) — Account details, joined mission history timeline, logout

---

## 🛠 Tech Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS
- Better Auth (client authentication, MongoDB)
- GitHub Actions CI: lint and type-check on every push to `main` and every pull request

---

## 📁 Project Structure

```
src/
├── app/
│   ├── (public)/          # Landing, explore, mission details, request-help, login/register, static pages, resources
│   ├── (protected)/       # Dashboard, dashboard/requests, missions/add, missions/manage, profile
│   └── api/auth/[...all]/ # Better Auth route handler
├── components/
│   ├── sections/          # Homepage sections (Hero, HowItWorks, FeaturedMissions, etc.)
│   ├── missions/          # Mission card, map view, join modal, updates feed, related missions
│   ├── profile/           # Joined missions list, user card
│   ├── layout/            # Navbar, footer
│   ├── providers/         # Language (English/Bangla) and socket providers
│   └── ui/                # Button, card, input, modal, badge, skeleton, toasts
├── lib/                   # API client, auth client, formatting helpers
└── types/                 # Shared TypeScript types
scripts/
└── seed-auth.ts           # Seeds demo accounts via Better Auth (local development only)
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20.6+
- The [rescuelink-server](https://github.com/nilanjanajui/rescuelink-server) API running (locally or deployed)

### 1. Install
```bash
git clone https://github.com/nilanjanajui/rescuelink-client.git
cd rescuelink-client
npm install
```

### 2. Configure environment

Create `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000

MONGO_URI=your_mongodb_connection_string
BETTER_AUTH_SECRET=your_better_auth_secret

NEXT_PUBLIC_DEMO_USER_EMAIL=demo.user@rescuelink.org
NEXT_PUBLIC_DEMO_USER_PASSWORD=your_demo_user_password
ADMIN_PASSWORD=your_local_admin_password
SEED_PASSWORD=your_seed_password
```
Any variable starting with `NEXT_PUBLIC_` is visible in the browser. Never put an API key or an admin password in one.

### 3. Seed local accounts
```bash
npm run seed:auth
```
For local development only. It creates a demo user, a demo admin (promoted to `role: admin`), three organisation accounts and 100 volunteer accounts. Do not run it against a production database.

### 4. Run
```bash
npm run dev
```
Visit **http://localhost:3000**.

### 5. Check
```bash
npm run lint
npx tsc --noEmit
```

