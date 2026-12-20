export const WORKFLOW_DEPARTMENTS = [
  {
    step: 1,
    id: "marketing",
    name: "Marketing",
    stageLabel: "Lead Creation",
    responsibility:
      "Captures initial prospect records and originates leads in the CRM pipeline.",
    status: "Planned",
  },
  {
    step: 2,
    id: "communication",
    name: "Communication",
    stageLabel: "Meeting Details",
    responsibility:
      "Logs outreach conversations, schedules, and structured meeting details for created leads.",
    status: "Planned",
  },
  {
    step: 3,
    id: "vigilance",
    name: "Vigilance",
    stageLabel: "Verification & Audio Upload",
    responsibility:
      "Audits lead authenticity and uploads the verification audio recording.",
    status: "Planned",
  },
  {
    step: 4,
    id: "support",
    name: "Support",
    stageLabel: "Review & Allocation",
    responsibility:
      "Reviews verified leads and allocates qualified leads toward sales readiness.",
    status: "Planned",
  },
  {
    step: 5,
    id: "sales",
    name: "Sales",
    stageLabel: "Audio Playback & Lead Claim",
    responsibility:
      "Accesses and plays the verification audio recording and claims the lead only after playback completes.",
    status: "Planned",
  },
];

export const TECH_STACK_SUMMARY = [
  {
    layer: "Frontend",
    technology: "React.js, Vite & Tailwind CSS",
    detail: "Modular SPA scaffold configured to communicate independently with the FastAPI API.",
  },
  {
    layer: "Backend",
    technology: "Python & FastAPI",
    detail: "Versioned REST architecture with environment-based settings and health diagnostics.",
  },
  {
    layer: "Database & ORM",
    technology: "PostgreSQL & SQLAlchemy",
    detail: "PostgreSQL-only SQLAlchemy session and base setup (SQLite explicitly disallowed).",
  },
  {
    layer: "Security (Planned)",
    technology: "JWT & Role-Based Access Control",
    detail: "Department-scoped RBAC scaffolding prepared; auth endpoints deferred to feature phase.",
  },
];
