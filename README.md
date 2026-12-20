# Vibh-Anu CRM – Audio-Enabled Lead Management System

A full-stack CRM system spanning five sequential departmental workflows: Marketing → Communication → Vigilance → Support → Sales.

---

## Business Workflow

The platform models a strict five-department lead progression:

1. **Marketing** — Creates initial prospect leads.
2. **Communication** — Enters outreach and meeting details for created leads.
3. **Vigilance** — Verifies the lead and uploads the original audio verification recording.
4. **Support** — Reviews verified leads and allocates them for sales follow-up.
5. **Sales** — Accesses assigned leads, claims them, plays the verification audio, and updates lead status.

Lead status transitions: `lead_created` → `meeting_logged` → `verified_with_audio` → `allocated` → `claimed` → `closed_won`/`closed_lost`/`follow_up`

Every action is recorded in the `activity_logs` table for audit trail.

---

## Technology Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, Vite, Tailwind CSS v4, React Router DOM |
| **Backend** | Python, FastAPI, Uvicorn |
| **Database** | PostgreSQL *(SQLite explicitly disallowed)* |
| **ORM** | SQLAlchemy 2.x (`psycopg` v3 driver) |
| **Authentication** | JWT with Role-Based Access Control |
| **Migrations** | Alembic |
| **File Storage** | Local filesystem (audio recordings) + PostgreSQL metadata |

---

## Project Structure

```text
Vib-anu CRM/
├── backend/
│   ├── .env
│   ├── .env.example
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── alembic/versions/          # Database migrations
│   ├── uploads/audio/             # Audio recording storage
│   ├── app/
│   │   ├── main.py                # FastAPI app factory
│   │   ├── api/
│   │   │   ├── v1/
│   │   │   │   ├── endpoints/
│   │   │   │   │   ├── auth.py        # Register, login, me
│   │   │   │   │   ├── marketing.py   # Lead CRUD
│   │   │   │   │   ├── communication.py  # Meeting management
│   │   │   │   │   ├── vigilance.py   # Lead verification, audio upload
│   │   │   │   │   ├── support.py     # Lead allocation
│   │   │   │   │   └── sales.py       # Lead management, audio playback
│   │   │   │   └── router.py
│   │   │   └── health.py
│   │   ├── api/deps.py              # Auth + RBAC dependencies
│   │   ├── core/
│   │   │   ├── config.py            # Settings (PostgreSQL, JWT, audio)
│   │   │   ├── constants.py         # Department & workflow enums
│   │   │   ├── database.py          # SQLAlchemy engine + session
│   │   │   └── security.py          # JWT + password hashing
│   │   ├── db/
│   │   ├── models/
│   │   │   ├── user.py              # User model
│   │   │   └── crm.py               # Lead, Meeting, Verification, AudioRecording, LeadAssignment, ActivityLog
│   │   ├── schemas/
│   │   │   ├── auth.py              # Auth request/response schemas
│   │   │   └── crm.py               # CRM entity schemas
│   │   ├── routes/
│   │   └── services/
│   └── tests/
│       ├── test_auth.py           # 14 auth tests
│       └── test_prompt5.py        # 22 RBAC/workflow tests
├── frontend/
│   ├── .env
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── App.jsx                    # Routing with department guards
│   ├── src/
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── api/
│   │   │   ├── health.js          # Backend health client
│   │   │   ├── auth.js            # Auth API client
│   │   │   ├── marketing.js       # Marketing API client
│   │   │   ├── communication.js   # Communication API client
│   │   │   ├── vigilance.js       # Vigilance API client (audio upload)
│   │   │   ├── support.js         # Support API client
│   │   │   └── sales.js           # Sales API client (audio playback)
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx    # Auth state management
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── DashboardLayout.jsx  # Sidebar + navigation
│   │   │   │   └── Navbar.jsx
│   │   │   └── ProtectedRoute/
│   │   │       └── ProtectedRoute.jsx   # Route + department guards
│   │   └── pages/
│   │       ├── Login.jsx
│   │       ├── Dashboard.jsx      # Department-specific dashboard
│   │       ├── ComingSoon.jsx
│   │       ├── marketing/
│   │       │   ├── LeadList.jsx
│   │       │   ├── LeadCreate.jsx
│   │       │   ├── LeadDetail.jsx
│   │       │   └── LeadEdit.jsx
│   │       ├── communication/
│   │       │   └── CommunicationLeads.jsx
│   │       ├── vigilance/
│   │       │   └── VigilanceLeads.jsx   # Verify/reject + audio upload
│   │       ├── support/
│   │       │   └── SupportLeads.jsx     # Lead allocation
│   │       └── sales/
│   │           └── SalesLeads.jsx       # Claim, status update, audio playback
├── IMPLEMENTATION_STATUS.md
└── README.md
```

---

## Prerequisites

- **Python** 3.11+ (tested on Python 3.13)
- **Node.js** 18+ and **npm** (tested on Node v22 / npm 10)
- **PostgreSQL** 14+ (local instance or container)
- Database: `vib_anu crm` (must already exist)

---

## Environment Configuration

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and fill in your PostgreSQL credentials:

```powershell
Copy-Item backend\.env.example backend\.env
```

Key settings:
- `DATABASE_URL` — PostgreSQL URL (e.g., `postgresql+psycopg://user:pass@localhost:5432/vib_anu%20crm`)
- `JWT_SECRET_KEY` — Strong random secret for JWT signing
- `CORS_ORIGINS` — Include `http://localhost:5173,http://127.0.0.1:5173`
- `AUDIO_STORAGE_DIR` — Audio upload directory (default: `uploads/audio`)
- `MAX_AUDIO_FILE_SIZE_MB` — Max audio file size (default: 25)

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```powershell
Copy-Item frontend\.env.example frontend\.env
```

- `VITE_API_BASE_URL` — Backend URL (default: `http://127.0.0.1:8000`)

---

## Installation & Startup

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend endpoints:
- API docs: `http://127.0.0.1:8000/docs`
- Health: `http://127.0.0.1:8000/health`
- DB health: `http://127.0.0.1:8000/api/health/db`

### 2. Frontend (React + Vite)

In a separate terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Frontend URL: `http://127.0.0.1:5173`

### 3. Run Backend Tests

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
pytest tests/ -v
```

### 4. Build Frontend

```powershell
cd frontend
npm run build
```

### 5. Seed Demo Data (Optional)

To pre-populate the database with demo users and sample CRM records for demonstration:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python seed_demo.py
```

**Demo Login Credentials** (all passwords: `DemoPass123!`):

| Email | Department |
|-------|------------|
| admin@demo.vibh-anu.com | Admin |
| marketing@demo.vibh-anu.com | Marketing |
| communication@demo.vibh-anu.com | Communication |
| vigilance@demo.vibh-anu.com | Vigilance |
| support@demo.vibh-anu.com | Support |
| sales@demo.vibh-anu.com | Sales |

The seed script is idempotent: safe to re-run, existing records are preserved, and duplicates are skipped. No audio records are seeded — upload the assessment audio through the Vigilance dashboard.

---

## Department Access

| Department | Routes | Capabilities |
|------------|--------|--------------|
| **Marketing** | `/marketing/leads`, `/marketing/leads/create`, `/marketing/leads/:id`, `/marketing/leads/:id/edit` | Create, view, edit own leads |
| **Communication** | `/communication` | View leads at `lead_created`, schedule meetings |
| **Vigilance** | `/vigilance` | View leads at `meeting_logged`, verify/reject, upload audio |
| **Support** | `/support` | View verified leads, assign to Sales |
| **Sales** | `/sales` | View assigned leads, claim, update status, play audio |
| **Admin** | All routes | Cross-department visibility |

---

## Audio Upload & Playback

### Upload (Vigilance Department)
- Vigilance users can upload actual audio files (MP3, WAV, OGG, AAC, MP4, M4A, WebM)
- Max file size: 25 MB
- Files stored securely in `backend/uploads/audio/` with safe UUID-prefixed filenames
- Path traversal prevention via resolved path validation
- Audio metadata stored in PostgreSQL (`audio_recordings` table), linked to lead and uploader

### Playback (Sales Department)
- Sales users can play audio recordings for their assigned leads
- HTML5 `<audio>` player with play, pause, seek, replay controls
- Audio fetched via authenticated API (no public file URLs exposed)
- Recording metadata displayed: file name, size, type, upload date, uploader

---

## Testing

All 36 backend tests pass covering:
- Authentication: registration, login, JWT security, inactive user rejection
- RBAC: department-specific permissions, admin access, cross-department restrictions
- Workflow: lead creation, meetings, verification, rejection, audio upload, allocation, claiming, status updates
- Database: table existence, migrations, relationships

Frontend production build compiles without errors.

