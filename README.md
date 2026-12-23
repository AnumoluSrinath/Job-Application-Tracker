# Job Application Tracker (Phase 1)

A responsive, browser-based web application to organize, track, and filter job applications through every stage of the hiring pipeline (`Applied`, `Interview`, `Offer`, and `Rejected`).

## Live Demo
- **GitHub Pages:** https://anumolusrinath.github.io/Job-Application-Tracker/

## Key Features (Phase 1)
- **Dashboard & Live KPI Cards:** Automatically calculates and displays counts for **Total Applications**, **Applied**, **Interviews**, and **Offers**.
- **Full CRUD Operations:** Add new job entries, edit existing application details (company, role, date applied, status, salary/package, and notes), and delete outdated records.
- **Instant Search & Filtering:** Search applications in real time by company name or job title, filter by application status dropdown, or use quick-filter links in the sidebar.
- **User Authentication Flow:** Client-side Sign Up and Login validation with input verification and duplicate-account checks.
- **Persistent Browser Storage:** Uses `localStorage` so applications and user credentials remain saved across browser sessions without requiring a backend server in Phase 1.

## Tech Stack
- **Frontend:** HTML5, CSS3, Bootstrap 5.3, Bootstrap Icons
- **Logic & Persistence:** Vanilla JavaScript (ES6+), Web Storage API (`localStorage`)

## Project Structure
```text
Job-Application-Tracker/
├── index.html            # Main dashboard with sidebar, KPI cards, filters, and applications table
├── add_application.html  # Form page for adding and editing job applications
├── login.html            # User login page
├── setting.html          # Update company name
├── signup.html           # User registration page
├── css/
│   └── styles.css        # Custom styling
└── js/
    └── app.js            # Shared CRUD, filtering, KPI calculation, and auth validation logic
```

## How to Run Locally
1. Clone the repository:
   ```bash
   git clone [https://github.com/AnumoluSrinath/Job-Application-Tracker.git](https://github.com/AnumoluSrinath/Job-Application-Tracker.git)
   ```
2. Open the project folder and launch `index.html` in any web browser (or open with VS Code Live Server).

## Phase 2 Roadmap
- **User-Specific Sessions:** Display the logged-in user's profile in the navbar with logout support and isolated per-user job lists.
- **Interactive Kanban & Analytics Views:** Activate the Kanban Board and Analytics sidebar views for visual pipeline tracking.
- **Full-Stack Upgrade:** Migrate persistence from `localStorage` to a **Java Spring Boot + MySQL** REST API backend.

## Author
- **Srinath Anumolu** — [GitHub](https://github.com/AnumoluSrinath) | [LinkedIn](https://www.linkedin.com/in/anumolusrinath)
