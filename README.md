# Crownridge Advisory Group — AI Regulatory Approval Timeline Estimator

An enterprise-grade, high-fidelity AI-powered statutory assessment pipeline designed to calculate, estimate, and evaluate regulatory risk profiles, board clearance stages, and critical timeline milestones across complex infrastructure works, solar power grids, highways, and municipal developments.

Developed for **Crownridge Advisory Group LLP**, this software incorporates advanced cryptographic protection, multi-tier compliance isolation, and offline persistent fallback databases.

---

## 🏗️ Technical Architecture Overview

The system is constructed with a dual-stage decoupled client-server architecture:

1.  **Unified Control Center (Client-Side)**:
    *   **Vite + React 18** paired with robust dynamic components.
    *   **Tailwind CSS** for responsive design, delivering native rendering across any device (mobile viewport `320px` to ultra-wide desktop monitors).
    *   No external stylesheets or inline styling components are present, maintaining a pristine, fast visual aesthetic.
2.  **Statutory Engine (Full-Stack Backend)**:
    *   **Express Server + custom Node routing** running on Port `3000`.
    *   Strict session preservation via highly secure **JSON Web Tokens (JWT)**.
    *   Structured requests are safeguarded through layered middlewares, sanitizing all inbound payloads to protect SQL operations.

---

## 🔒 Session Security & Password Policies

The application has been audited and hardened matching security levels required for national regulatory advisory boards:

*   **JWT Protection**: Session tracking is strictly validated using a cryptographically signed secret key (`JWT_SECRET`). The application strictly prohibits unsafe hardcoded fallbacks and will throw an initialization exception if the secret is unconfigured.
*   **Zero Exposure Policy**: Sensitive credentials, including raw user emails, are excluded from open lists and sidebar headers, rendering only within password-protected Profile detail modals.
*   **Upgraded Password Controls**: All password setups (Registration) and password renewals (Account Security Management) enforce strict requirements:
    *   Minimum **8 characters**, maximum **100 characters**.
    *   At least **1 uppercase letter** (A-Z).
    *   At least **1 lowercase letter** (a-z).
    *   At least **1 numeric digit** (0-9).
    *   At least **1 special character** (e.g., `!@#$%^&*()_+`).
    *   Real-time password level bar indicators provide visual cues matching compliance levels.
*   **User Data Access Control**:
    *   All API routes (`/api/estimations`, `/api/estimations/:id`, `/api/analytics`) include active token analysis.
    *   Authenticated users can *only* query, display, analyze, or purge their own compiled estimates.
    *   Guest users have anonymous limited sandbox histories, preventing cross-user leakages.

---

## 📊 Database Engine & Persistent Sandbox

A highly cohesive fallback model ensures zero downtime under all hosting environments:

*   **Custom Relational MySQL Pool**: The application connects to standard relational MySQL systems using secure connection pooling (`mysql2`). Tables for `users`, `estimations`, `feedback`, `templates`, and `audit_logs` are auto-provisioned during initialization.
*   **Proper Indexing & Fast Lookups**: High-performance indices are created automatically:
    `idx_estimations_user` on `estimations(user_id)`
    `idx_feedback_user` on `feedback(user_id)`
    `idx_users_email` on `users(email)`
*   **High-Resiliency Local Sandbox**: If no external SQL hosts are provided in `.env`, the system automatically enters fully persistent memory sandbox mode (`/server/sandbox_db.json`), ensuring absolute feature replication and zero downtime.

---

## 📦 Key Integrations

### 1. Official PDF Export
*   Powered by `jsPDF` for client-side drawing.
*   Processes complex dynamic layouts with automatic page breaks, footer numbering, color grids, and risk scores.
*   Generates polished executive briefings directly to the browser downloads folder with clean naming schemes.

### 2. Native Multi-Channel Share
*   Implements the **Web Share API** when available on compatible mobile devices (Safari, Chrome).
*   Falls back smoothly to cryptographic-grade clipboard writes on unsupported desktop environments.

---

## ⚙️ Environment Variables Setup

Define your environment settings inside `.env` inside the root of the workspace:

```env
# Cryptographic signature salt key (Do NOT share in public repositories)
JWT_SECRET=super-secret-crypto-hash-key-256

# Relational database setup (Required for SQL mode, falls back to sandbox JSON if absent)
DB_HOST=
DB_PORT=3306
DB_USER=
DB_NAME=
DB_PASSWORD=
```

---

## 🔨 Operation & Build Scripts

Execute tasks inside the workspace through standard commands:

*   **Development Server Mode**: `npm run dev`
*   **Production Bundle Compilation**: `npm run build`
*   **Linter Diagnosis**: `npm run lint`
