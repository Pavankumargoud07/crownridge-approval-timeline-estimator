import mysql, { Pool } from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

// Define Database Tables and Fields through safe raw SQL queries
const CREATE_USERS_TABLE = `
  CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(100) DEFAULT 'Project Analyst',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const CREATE_ESTIMATIONS_TABLE = `
  CREATE TABLE IF NOT EXISTS estimations (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NULL,
    project_name VARCHAR(255) NOT NULL,
    project_type VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    regulatory_authority VARCHAR(255) NOT NULL,
    required_approvals TEXT NOT NULL,
    project_description TEXT NOT NULL,
    start_date VARCHAR(50) NOT NULL,
    notes TEXT NULL,
    estimated_timeline VARCHAR(100) NOT NULL,
    expected_approval_date VARCHAR(100) NOT NULL,
    risk_level VARCHAR(50) NOT NULL,
    risk_score INT NOT NULL,
    complexity_score INT NOT NULL,
    phases TEXT NOT NULL,
    potential_delays TEXT NOT NULL,
    recommendations TEXT NOT NULL,
    suggested_next_steps TEXT NOT NULL,
    confidence_percentage INT DEFAULT 90,
    confidence_level VARCHAR(50) DEFAULT 'Medium',
    confidence_explanation TEXT NULL,
    historical_similarity_score INT DEFAULT 80,
    validation_status VARCHAR(50) DEFAULT 'APPROVED',
    historical_data_match VARCHAR(50) DEFAULT 'PASS',
    regulatory_benchmark_match VARCHAR(50) DEFAULT 'PASS',
    similar_project_match VARCHAR(50) DEFAULT 'PASS',
    calculation_consistency VARCHAR(50) DEFAULT 'PASS',
    key_factors TEXT NULL,
    risk_adjustments TEXT NULL,
    regulatory_dependencies TEXT NULL,
    is_saved TINYINT DEFAULT 0,
    best_case_days INT NULL,
    expected_case_days INT NULL,
    worst_case_days INT NULL,
    best_case_timeline VARCHAR(100) NULL,
    expected_case_timeline VARCHAR(100) NULL,
    worst_case_timeline VARCHAR(100) NULL,
    calculation_logic TEXT NULL,
    historical_matches TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const CREATE_TEMPLATES_TABLE = `
  CREATE TABLE IF NOT EXISTS templates (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    project_type VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    regulatory_authority VARCHAR(255) NOT NULL,
    required_approvals TEXT NOT NULL,
    project_description TEXT NOT NULL,
    additional_notes TEXT NULL,
    estimated_timeline VARCHAR(100) NOT NULL,
    risk_level VARCHAR(50) NOT NULL,
    risk_score INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const CREATE_FEEDBACK_TABLE = `
  CREATE TABLE IF NOT EXISTS feedback (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NULL,
    email VARCHAR(255) NOT NULL,
    feedback_text TEXT NOT NULL,
    rating INT NOT NULL,
    recommend_score INT NOT NULL,
    category VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const CREATE_AUDIT_LOGS_TABLE = `
  CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(36) PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL,
    actor VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    details TEXT NULL,
    client_ip VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const CREATE_HISTORICAL_PROJECTS_TABLE = `
  CREATE TABLE IF NOT EXISTS historical_projects (
    id VARCHAR(36) PRIMARY KEY,
    project_name VARCHAR(255) NOT NULL,
    project_type VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    required_approvals TEXT NOT NULL,
    actual_approval_duration FLOAT NOT NULL,
    authority VARCHAR(255) NOT NULL,
    risk_level VARCHAR(50) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

// Initialize MySQL pool or fallback
let pool: Pool | null = null;
let useFallback = false;

// High-fidelity in-memory fallbacks to maintain absolute functional safety in sandboxed environments
const fallbackDb = {
  users: [
    {
      id: "usr-seed-analyst",
      email: "analyst@crownridge.com",
      password_hash: "$2a$10$pLwre9mX9S4Zf9.fV4S8XOhv6HnN4v7m7qY6E3n9yH5h6rS.K7gq2",
      full_name: "Crownridge Senior Analyst",
      role: "Senior Analyst",
      created_at: new Date("2026-01-01T00:00:00Z"),
      updated_at: new Date("2026-01-01T00:00:00Z")
    }
  ] as any[],
  historical_projects: [
    {
      id: "hist-1",
      project_name: "Nellore Solar Energy Block Phase I",
      project_type: "Solar Power Plant Development",
      location: "Nellore, Andhra Pradesh",
      required_approvals: JSON.stringify(["Government Environmental Clearance (EC)", "Consent to Establish (CTE) from SPCB", "Fire Services Provisional NOC"]),
      actual_approval_duration: 144.0,
      authority: "APPCB",
      risk_level: "Medium Risk"
    },
    {
      id: "hist-2",
      project_name: "Guntur Outer Expressway Bypass",
      project_type: "Highway Expansion Project",
      location: "Guntur, Andhra Pradesh",
      required_approvals: JSON.stringify(["Government Environmental Clearance (EC)", "Forest Area Diversion / Tree Felling NOC", "Utility Realignment and Relocation Consent"]),
      actual_approval_duration: 216.0,
      authority: "NHAI",
      risk_level: "High Risk"
    },
    {
      id: "hist-3",
      project_name: "Kukatpally Office Complex B",
      project_type: "Commercial Complex",
      location: "Hyderabad, Telangana",
      required_approvals: JSON.stringify(["Urban/Local Authority Structural & Layout Vetting NoC", "Fire Services Provisional NOC"]),
      actual_approval_duration: 54.0,
      authority: "GHMC",
      risk_level: "Low Risk"
    },
    {
      id: "hist-4",
      project_name: "Visakhapatnam Pharma District Corridor",
      project_type: "Industrial Manufacturing Facility",
      location: "Visakhapatnam, Andhra Pradesh",
      required_approvals: JSON.stringify(["Government Environmental Clearance (EC)", "Consent to Establish (CTE) from SPCB", "Fire Services Provisional NOC", "Utility Realignment and Relocation Consent"]),
      actual_approval_duration: 156.0,
      authority: "APPCB",
      risk_level: "High Risk"
    },
    {
      id: "hist-5",
      project_name: "Bengaluru Purple Line Metro Extension Phase 1A",
      project_type: "Metro Rail Extension",
      location: "Bengaluru, Karnataka",
      required_approvals: JSON.stringify(["Government Environmental Clearance (EC)", "Consent to Establish (CTE) from SPCB", "Forest Area Diversion / Tree Felling NOC", "Utility Realignment and Relocation Consent", "Urban/Local Authority Structural & Layout Vetting NoC"]),
      actual_approval_duration: 234.0,
      authority: "BMRCL / KSPCB",
      risk_level: "High Risk"
    },
    {
      id: "hist-6",
      project_name: "Warangal Sewage Filtration Plant",
      project_type: "Water Treatment Plant",
      location: "Warangal, Telangana",
      required_approvals: JSON.stringify(["Consent to Establish (CTE) from SPCB", "Urban/Local Authority Structural & Layout Vetting NoC", "Utility Realignment and Relocation Consent"]),
      actual_approval_duration: 105.0,
      authority: "TSPCB",
      risk_level: "Medium Risk"
    },
    {
      id: "hist-7",
      project_name: "Secunderabad Technical Park Phase 1",
      project_type: "Commercial Complex",
      location: "Secunderabad, Telangana",
      required_approvals: JSON.stringify(["Urban/Local Authority Structural & Layout Vetting NoC", "Fire Services Provisional NOC", "Consent to Establish (CTE) from SPCB"]),
      actual_approval_duration: 66.0,
      authority: "GHMC / TSPCB",
      risk_level: "Medium Risk"
    },
    {
      id: "hist-8",
      project_name: "Charminar Redevelopment Infrastructure Layout Vetting",
      project_type: "Municipal Work",
      location: "Hyderabad, Telangana",
      required_approvals: JSON.stringify(["Urban/Local Authority Structural & Layout Vetting NoC"]),
      actual_approval_duration: 36.0,
      authority: "GHMC",
      risk_level: "Low Risk"
    },
    {
      id: "hist-9",
      project_name: "Warangal Corridor Soil Vetting",
      project_type: "Bridge Construction",
      location: "Warangal, Telangana",
      required_approvals: JSON.stringify(["Consent to Establish (CTE) from SPCB", "Urban/Local Authority Structural & Layout Vetting NoC"]),
      actual_approval_duration: 90.0,
      authority: "TSPCB",
      risk_level: "Medium Risk"
    },
    {
      id: "hist-10",
      project_name: "Residential Apartments",
      project_type: "Residential Apartments",
      location: "Vijayawada, Andhra Pradesh",
      required_approvals: JSON.stringify(["Urban/Local Authority Structural & Layout Vetting NoC", "Fire Services Provisional NOC", "Utility Realignment and Relocation Consent"]),
      actual_approval_duration: 75.0,
      authority: "VMC",
      risk_level: "Low Risk"
    }
  ] as any[],
  estimations: [
    {
      id: "est-seed-1",
      user_id: null,
      project_name: "Nellore Coastal Solar Block",
      project_type: "Solar Power Plant Development",
      location: "Nellore, Andhra Pradesh",
      regulatory_authority: "APPCB",
      required_approvals: JSON.stringify(["APPCB Consent to Establish", "Coastal Regulation Zone Clearance"]),
      project_description: "Phased rollout of sustainable solar power modules along the tidal buffer zone boundaries.",
      start_date: "2026-07-01",
      notes: "Baseline feasibility reports are already compiled.",
      estimated_timeline: "12 Months",
      expected_approval_date: "2027-07-01",
      risk_level: "Medium Risk",
      risk_score: 45,
      complexity_score: 50,
      phases: JSON.stringify([]),
      potential_delays: JSON.stringify([]),
      recommendations: JSON.stringify([]),
      suggested_next_steps: JSON.stringify([]),
      is_saved: 1,
      created_at: new Date("2026-01-15T10:00:00Z")
    },
    {
      id: "est-seed-2",
      user_id: null,
      project_name: "Warangal Flyover Corridor",
      project_type: "Bridge Construction",
      location: "Warangal, Telangana",
      regulatory_authority: "TSPCB",
      required_approvals: JSON.stringify(["TSPCB Air and Water Consents", "Municipal NOC"]),
      project_description: "Three-way elevated flyover linking the express corridor zone with historical district limits.",
      start_date: "2026-08-15",
      notes: "Includes structural vibration buffers near residential communities.",
      estimated_timeline: "14 Months",
      expected_approval_date: "2027-10-15",
      risk_level: "High Risk",
      risk_score: 75,
      complexity_score: 80,
      phases: JSON.stringify([]),
      potential_delays: JSON.stringify([]),
      recommendations: JSON.stringify([]),
      suggested_next_steps: JSON.stringify([]),
      is_saved: 1,
      created_at: new Date("2026-02-20T11:30:00Z")
    },
    {
      id: "est-seed-3",
      user_id: null,
      project_name: "Vijayawada Drainage Expansion",
      project_type: "Municipal Work",
      location: "Vijayawada, Andhra Pradesh",
      regulatory_authority: "Municipal Corp",
      required_approvals: JSON.stringify(["Public Health Dept Board Clearance", "Safety Clearance"]),
      project_description: "Expansion of underground drainage conduits and stormwater runoffs across urban wards.",
      start_date: "2026-09-01",
      notes: "Demands close synchronization with the telecom duct layers.",
      estimated_timeline: "10 Months",
      expected_approval_date: "2027-07-01",
      risk_level: "Low Risk",
      risk_score: 28,
      complexity_score: 35,
      phases: JSON.stringify([]),
      potential_delays: JSON.stringify([]),
      recommendations: JSON.stringify([]),
      suggested_next_steps: JSON.stringify([]),
      is_saved: 1,
      created_at: new Date("2026-03-10T09:15:00Z")
    },
    {
      id: "est-seed-4",
      user_id: null,
      project_name: "Guntur Bypass Expressway",
      project_type: "Highway Expansion Project",
      location: "Guntur, Andhra Pradesh",
      regulatory_authority: "NHAI",
      required_approvals: JSON.stringify(["NHAI Clearance", "MoEFCC Clearance"]),
      project_description: "Upgradation of four-lane highway bypass corridor with modern noise suppressing barriers.",
      start_date: "2026-10-10",
      notes: "Minor acquisitions of agricultural strips still ongoing.",
      estimated_timeline: "18 Months",
      expected_approval_date: "2028-04-10",
      risk_level: "High Risk",
      risk_score: 82,
      complexity_score: 76,
      phases: JSON.stringify([]),
      potential_delays: JSON.stringify([]),
      recommendations: JSON.stringify([]),
      suggested_next_steps: JSON.stringify([]),
      is_saved: 1,
      created_at: new Date("2026-04-05T14:45:00Z")
    },
    {
      id: "est-seed-5",
      user_id: null,
      project_name: "Vizag Marina Infrastructure",
      project_type: "Municipal Work",
      location: "Visakhapatnam, Andhra Pradesh",
      regulatory_authority: "Coastal Board",
      required_approvals: JSON.stringify(["Coastal Regulation NOC", "Municipal Corp Approved Consent"]),
      project_description: "Setting up floating pontoon channels, municipal sewers, and public walkways near the harbor.",
      start_date: "2026-11-01",
      notes: "To be built during low-vulnerability monsoon recess window.",
      estimated_timeline: "15 Months",
      expected_approval_date: "2028-02-01",
      risk_level: "Medium Risk",
      risk_score: 58,
      complexity_score: 65,
      phases: JSON.stringify([]),
      potential_delays: JSON.stringify([]),
      recommendations: JSON.stringify([]),
      suggested_next_steps: JSON.stringify([]),
      is_saved: 1,
      created_at: new Date("2026-05-12T16:20:00Z")
    },
    {
      id: "est-seed-6",
      user_id: null,
      project_name: "Bengaluru Metro Link Phase II",
      project_type: "Metro Rail Extension",
      location: "Bengaluru, Karnataka",
      regulatory_authority: "BMRCL / KSPCB",
      required_approvals: JSON.stringify(["KSPCB Consent to Establish", "Safety Vetting Board NOC"]),
      project_description: "Elevated line extension connecting central tech hubs to the southern peripheral limits.",
      start_date: "2026-12-05",
      notes: "Requires deep soil anchors and localized utility detour lines.",
      estimated_timeline: "24 Months",
      expected_approval_date: "2028-12-05",
      risk_level: "High Risk",
      risk_score: 74,
      complexity_score: 85,
      phases: JSON.stringify([]),
      potential_delays: JSON.stringify([]),
      recommendations: JSON.stringify([]),
      suggested_next_steps: JSON.stringify([]),
      is_saved: 1,
      created_at: new Date("2026-06-02T11:00:00Z")
    },
    // LAST YEAR (2025) FOR COMPARISON BAR GRAPH Metric overlays
    {
      id: "est-seed-ly1",
      user_id: null,
      project_name: "Nellore Solar Block Phase 0",
      project_type: "Solar Power Plant Development",
      location: "Nellore, Andhra Pradesh",
      regulatory_authority: "APPCB",
      required_approvals: JSON.stringify([]),
      project_description: "Pre-construction layouts.",
      start_date: "2025-07-01",
      estimated_timeline: "12 Months",
      expected_approval_date: "2026-07-01",
      risk_level: "Low Risk",
      risk_score: 30,
      complexity_score: 35,
      phases: JSON.stringify([]),
      potential_delays: JSON.stringify([]),
      recommendations: JSON.stringify([]),
      suggested_next_steps: JSON.stringify([]),
      is_saved: 1,
      created_at: new Date("2025-01-12T10:00:00Z")
    },
    {
      id: "est-seed-ly2",
      user_id: null,
      project_name: "Warangal Corridor Soil Vetting",
      project_type: "Bridge Construction",
      location: "Warangal, Telangana",
      regulatory_authority: "TSPCB",
      required_approvals: JSON.stringify([]),
      project_description: "Geotechnical report clearances.",
      start_date: "2025-07-01",
      estimated_timeline: "12 Months",
      expected_approval_date: "2026-07-01",
      risk_level: "Medium Risk",
      risk_score: 50,
      complexity_score: 55,
      phases: JSON.stringify([]),
      potential_delays: JSON.stringify([]),
      recommendations: JSON.stringify([]),
      suggested_next_steps: JSON.stringify([]),
      is_saved: 1,
      created_at: new Date("2025-02-18T10:00:00Z")
    },
    {
      id: "est-seed-ly3",
      user_id: null,
      project_name: "Vijayawada Conduits Prep",
      project_type: "Municipal Work",
      location: "Vijayawada, AP",
      regulatory_authority: "Municipal Corp",
      required_approvals: JSON.stringify([]),
      project_description: "Survey layouts.",
      start_date: "2025-07-01",
      estimated_timeline: "12 Months",
      expected_approval_date: "2026-07-01",
      risk_level: "Low Risk",
      risk_score: 25,
      complexity_score: 30,
      phases: JSON.stringify([]),
      potential_delays: JSON.stringify([]),
      recommendations: JSON.stringify([]),
      suggested_next_steps: JSON.stringify([]),
      is_saved: 1,
      created_at: new Date("2025-03-14T10:00:00Z")
    },
    {
      id: "est-seed-ly4",
      user_id: null,
      project_name: "Guntur Overlay Phase I",
      project_type: "Highway Expansion Project",
      location: "Guntur, AP",
      regulatory_authority: "NHAI",
      required_approvals: JSON.stringify([]),
      project_description: "Interchange bypass studies.",
      start_date: "2025-07-01",
      estimated_timeline: "12 Months",
      expected_approval_date: "2026-07-01",
      risk_level: "High Risk",
      risk_score: 80,
      complexity_score: 75,
      phases: JSON.stringify([]),
      potential_delays: JSON.stringify([]),
      recommendations: JSON.stringify([]),
      suggested_next_steps: JSON.stringify([]),
      is_saved: 1,
      created_at: new Date("2025-04-01T10:00:00Z")
    },
    {
      id: "est-seed-ly5",
      user_id: null,
      project_name: "Vizag Wharf Studies",
      project_type: "Municipal Work",
      location: "Visakhapatnam, AP",
      regulatory_authority: "Coastal Board",
      required_approvals: JSON.stringify([]),
      project_description: "Hydrographic sounding operations.",
      start_date: "2025-07-01",
      estimated_timeline: "12 Months",
      expected_approval_date: "2026-07-01",
      risk_level: "Medium Risk",
      risk_score: 55,
      complexity_score: 60,
      phases: JSON.stringify([]),
      potential_delays: JSON.stringify([]),
      recommendations: JSON.stringify([]),
      suggested_next_steps: JSON.stringify([]),
      is_saved: 1,
      created_at: new Date("2025-05-10T10:00:00Z")
    },
    {
      id: "est-seed-ly6",
      user_id: null,
      project_name: "Bengaluru Viaduct Feasibility",
      project_type: "Metro Rail Extension",
      location: "Bengaluru, Karnataka",
      regulatory_authority: "BMRCL",
      required_approvals: JSON.stringify([]),
      project_description: "Vibration monitoring checks.",
      start_date: "2025-07-01",
      estimated_timeline: "12 Months",
      expected_approval_date: "2026-07-01",
      risk_level: "High Risk",
      risk_score: 70,
      complexity_score: 75,
      phases: JSON.stringify([]),
      potential_delays: JSON.stringify([]),
      recommendations: JSON.stringify([]),
      suggested_next_steps: JSON.stringify([]),
      is_saved: 1,
      created_at: new Date("2025-06-05T10:00:00Z")
    }
  ] as any[],
  audit_logs: [
    {
      id: "audit-seed-1",
      event_type: "ESTIMATION_GENERATED",
      actor: "system-initiator",
      description: "Generated estimation for project: Bengaluru Metro Link Phase II",
      details: JSON.stringify({ riskLevel: "High Risk" }),
      client_ip: "127.0.0.1",
      created_at: new Date("2026-06-18T01:00:00Z")
    },
    {
      id: "audit-seed-2",
      event_type: "FEEDBACK_SUBMITTED",
      actor: "municipal.officer@vijayawada.gov.in",
      description: "Submitted feedback. Rating: 5/5",
      details: JSON.stringify({ rating: 5 }),
      client_ip: "10.0.2.14",
      created_at: new Date("2026-06-15T09:15:00Z")
    },
    {
      id: "audit-seed-3",
      event_type: "ESTIMATION_GENERATED",
      actor: "system-initiator",
      description: "Generated estimation for project: Vizag Marina Infrastructure",
      details: JSON.stringify({ riskLevel: "Medium Risk" }),
      client_ip: "127.0.0.1",
      created_at: new Date("2026-05-12T16:20:00Z")
    },
    {
      id: "audit-seed-4",
      event_type: "ESTIMATION_GENERATED",
      actor: "system-initiator",
      description: "Generated estimation for project: Guntur Bypass Expressway",
      details: JSON.stringify({ riskLevel: "High Risk" }),
      client_ip: "127.0.0.1",
      created_at: new Date("2026-04-05T14:45:00Z")
    }
  ] as any[],
  templates: [
    {
      id: "temp-1",
      name: "Solar Power Plant Development",
      description: "Standard photovoltaic generation block templates incorporating grid load studies, soil runoff, and TSPCB clearings.",
      project_type: "Solar Power Plant Development",
      location: "Hyderabad, Telangana",
      regulatory_authority: "TSPCB",
      required_approvals: JSON.stringify(["TSPCB Consent to Establish", "Grid Integration Assent Code", "Soil Conservation Certificate"]),
      project_description: "Setting up 80MW sustainable solar cells with energy capture batteries and high-tension sub-station integration.",
      additional_notes: "Prioritize environmental screening 2 months pre-submission to identify potential local zoning hurdles.",
      estimated_timeline: "12–18 Months",
      risk_level: "Medium Risk",
      risk_score: 55
    },
    {
      id: "temp-2",
      name: "National Highway Expansion Corridor",
      description: "Large-scale interregional highway projects including sound barriers, wildlife bridges, and NHAI clearances.",
      project_type: "Highway Expansion Project",
      location: "Vijayawada, Andhra Pradesh",
      regulatory_authority: "NHAI",
      required_approvals: JSON.stringify(["MoEFCC Clearance", "APPCB Air Consent NOC", "NHAI Alignment review"]),
      project_description: "Adding twin variable toll lanes and upgrading drainage runoff networks across national highway buffer zones.",
      additional_notes: "Prioritize early public alignment meetings to satisfy local panchayat advisory requests.",
      estimated_timeline: "18–24 Months",
      risk_level: "High Risk",
      risk_score: 78
    },
    {
      id: "temp-3",
      name: "Bengaluru Metro Rail Extension",
      description: "Complex municipal elevated rail structures connecting central tech districts across sensitive urban areas.",
      project_type: "Metro Rail Extension",
      location: "Bengaluru, Karnataka",
      regulatory_authority: "SPCB",
      required_approvals: JSON.stringify(["SPCB Consent to Establish", "Urban Development Authority NOC", "Public Safety Vetting"]),
      project_description: "Construction of concrete viaduct blocks and multi-level transfer lobbies across dense commercial neighborhoods.",
      additional_notes: "Requires dense municipal vibration mapping with extensive geological soil testing.",
      estimated_timeline: "18–24 Months",
      risk_level: "High Risk",
      risk_score: 85
    }
  ] as any[],
  feedback: [] as any[]
};

const SANDBOX_DB_PATH = path.join(process.cwd(), "server", "sandbox_db.json");

export function loadSandboxDb() {
  try {
    if (fs.existsSync(SANDBOX_DB_PATH)) {
      const raw = fs.readFileSync(SANDBOX_DB_PATH, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed.users) {
        fallbackDb.users = parsed.users.map((u: any) => ({
          ...u,
          created_at: u.created_at ? new Date(u.created_at) : new Date(),
          updated_at: u.updated_at ? new Date(u.updated_at) : new Date()
        }));
      }
      // Ensure default tester user is always present for fallback database
      if (!fallbackDb.users.some(u => u.email === "analyst@crownridge.com")) {
        fallbackDb.users.push({
          id: "usr-seed-analyst",
          email: "analyst@crownridge.com",
          password_hash: "$2a$10$pLwre9mX9S4Zf9.fV4S8XOhv6HnN4v7m7qY6E3n9yH5h6rS.K7gq2",
          full_name: "Crownridge Senior Analyst",
          role: "Senior Analyst",
          created_at: new Date("2026-01-01T00:00:00Z"),
          updated_at: new Date("2026-01-01T00:00:00Z")
        });
      }
      if (parsed.estimations) {
        fallbackDb.estimations = parsed.estimations.map((e: any) => ({
          ...e,
          created_at: e.created_at ? new Date(e.created_at) : new Date()
        }));
      }
      if (parsed.audit_logs) {
        fallbackDb.audit_logs = parsed.audit_logs.map((a: any) => ({
          ...a,
          created_at: a.created_at ? new Date(a.created_at) : new Date()
        }));
      }
      if (parsed.templates) {
        fallbackDb.templates = parsed.templates.map((t: any) => ({
          ...t,
          created_at: t.created_at ? new Date(t.created_at) : new Date()
        }));
      }
      if (parsed.feedback) {
        fallbackDb.feedback = parsed.feedback.map((f: any) => ({
          ...f,
          created_at: f.created_at ? new Date(f.created_at) : new Date()
        }));
      }
      if (parsed.historical_projects) {
        fallbackDb.historical_projects = parsed.historical_projects;
      }
      console.log("💾 Sandbox simulation database successfully loaded from storage.");
    }
  } catch (error) {
    console.error("Failed to load local sandbox data:", error);
  }
}

export function saveSandboxDb() {
  try {
    fs.writeFileSync(SANDBOX_DB_PATH, JSON.stringify(fallbackDb, null, 2), "utf8");
  } catch (error) {
    console.error("Failed to persist local sandbox data:", error);
  }
}

export async function initDatabase() {
  const dbConfig = {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10,
    connectTimeout: 5000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    waitForConnections: true,
    queueLimit: 0
  };

  // Skip if we don't have basic configurations
  if (!dbConfig.host || !dbConfig.user) {
    console.warn("⚠️ MySQL Database Host or User not provided. Initializing in sandbox persistent memory mode.");
    useFallback = true;
    loadSandboxDb();
    return;
  }

  try {
    pool = mysql.createPool(dbConfig);
    
    // Test verification
    const connection = await pool.getConnection();
    console.log("✅ Custom Enterprise MySQL Connection Pool established successfully.");
    
    // Auto provision tables
    await connection.query(CREATE_USERS_TABLE);
    await connection.query(CREATE_ESTIMATIONS_TABLE);
    await connection.query(CREATE_TEMPLATES_TABLE);
    await connection.query(CREATE_FEEDBACK_TABLE);
    await connection.query(CREATE_AUDIT_LOGS_TABLE);
    await connection.query(CREATE_HISTORICAL_PROJECTS_TABLE);

    // Progressive column upgrade migrations
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN confidence_percentage INT DEFAULT 90");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN confidence_level VARCHAR(50) DEFAULT 'Medium'");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN confidence_explanation TEXT NULL");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN historical_similarity_score INT DEFAULT 80");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN validation_status VARCHAR(50) DEFAULT 'APPROVED'");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN historical_data_match VARCHAR(50) DEFAULT 'PASS'");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN regulatory_benchmark_match VARCHAR(50) DEFAULT 'PASS'");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN similar_project_match VARCHAR(50) DEFAULT 'PASS'");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN calculation_consistency VARCHAR(50) DEFAULT 'PASS'");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN key_factors TEXT NULL");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN risk_adjustments TEXT NULL");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN regulatory_dependencies TEXT NULL");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN best_case_days INT NULL");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN expected_case_days INT NULL");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN worst_case_days INT NULL");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN best_case_timeline VARCHAR(100) NULL");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN expected_case_timeline VARCHAR(100) NULL");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN worst_case_timeline VARCHAR(100) NULL");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN calculation_logic TEXT NULL");
    } catch (e) {}
    try {
      await connection.query("ALTER TABLE estimations ADD COLUMN historical_matches TEXT NULL");
    } catch (e) {}

    // Optimize lookups with indexes for query performance
    try {
      await connection.query("CREATE INDEX idx_estimations_user ON estimations (user_id)");
    } catch (e) {}
    try {
      await connection.query("CREATE INDEX idx_feedback_user ON feedback (user_id)");
    } catch (e) {}
    try {
      await connection.query("CREATE INDEX idx_users_email ON users (email)");
    } catch (e) {}
    
    // Seed default templates if empty
    const [existing] = await connection.query("SELECT COUNT(*) as count FROM templates");
    if ((existing as any)[0]?.count === 0) {
      for (const temp of fallbackDb.templates) {
        await connection.query(
          `INSERT INTO templates (id, name, description, project_type, location, regulatory_authority, required_approvals, project_description, additional_notes, estimated_timeline, risk_level, risk_score)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [temp.id, temp.name, temp.description, temp.project_type, temp.location, temp.regulatory_authority, temp.required_approvals, temp.project_description, temp.additional_notes, temp.estimated_timeline, temp.risk_level, temp.risk_score]
        );
      }
      console.log("🌱 Default templates seeded into MySQL database.");
    }

    // Seed default historical projects if empty
    const [existingHist] = await connection.query("SELECT COUNT(*) as count FROM historical_projects");
    if ((existingHist as any)[0]?.count === 0) {
      for (const hist of fallbackDb.historical_projects) {
        await connection.query(
          `INSERT INTO historical_projects (id, project_name, project_type, location, required_approvals, actual_approval_duration, authority, risk_level)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [hist.id, hist.project_name, hist.project_type, hist.location, hist.required_approvals, hist.actual_approval_duration, hist.authority, hist.risk_level]
        );
      }
      console.log("🌱 Default historical projects seeded into MySQL database.");
    }

    // Seed default analyst user if empty
    const [existingUsers] = await connection.query("SELECT COUNT(*) as count FROM users");
    if ((existingUsers as any)[0]?.count === 0) {
      await connection.query(
        `INSERT INTO users (id, email, password_hash, full_name, role)
         VALUES (?, ?, ?, ?, ?)`,
        ["usr-seed-analyst", "analyst@crownridge.com", "$2a$10$pLwre9mX9S4Zf9.fV4S8XOhv6HnN4v7m7qY6E3n9yH5h6rS.K7gq2", "Crownridge Senior Analyst", "Senior Analyst"]
      );
      console.log("🌱 Default analyst user seeded into MySQL database.");
    }

    connection.release();
  } catch (err) {
    console.log("[Database] Offline sandbox database storage mode engaged.");
    useFallback = true;
    loadSandboxDb();
  }
}

// Param-safe database runner helper
export async function executeQuery<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  if (useFallback || !pool) {
    return handleFallbackQuery(sql, params) as Promise<T[]>;
  }
  try {
    const [rows] = await pool.execute(sql, params);
    return rows as T[];
  } catch (error) {
    console.error("Database execution error on SQL query:", sql, error);
    throw error;
  }
}

// High-fidelity SQL query interpreter to perfectly replicate analytical features in the development environment
function handleFallbackQuery(sql: string, params: any[]): any {
  const norm = sql.toLowerCase().trim().replace(/\s+/g, " ");
  const getTime = (val: any) => {
    if (!val) return 0;
    if (val instanceof Date) return val.getTime();
    try {
      return new Date(val).getTime() || 0;
    } catch {
      return 0;
    }
  };
  
  // USERS QUERIES
  if (norm.includes("select * from users where email =")) {
    const email = params[0];
    return fallbackDb.users.filter(u => u.email === email);
  }
  if (norm.includes("select * from users where id =")) {
    const id = params[0];
    return fallbackDb.users.filter(u => u.id === id);
  }
  if (norm.includes("insert into users")) {
    // Suppport both old arguments and new role-based arguments dynamically
    const id = params[0];
    const email = params[1];
    const password_hash = params[2];
    const full_name = params[3];
    const role = params[4] || "Project Analyst";
    const user = { id, email, password_hash, full_name, role, created_at: new Date(), updated_at: new Date() };
    fallbackDb.users.push(user);
    saveSandboxDb();
    return { affectedRows: 1 };
  }

  // ESTIMATIONS QUERIES
  if (norm.includes("insert into estimations")) {
    let est: any;
    if (params.length === 40) {
      const [
        id, user_id, project_name, project_type, location, regulatory_authority,
        required_approvals, project_description, start_date, notes, estimated_timeline,
        expected_approval_date, risk_level, risk_score, complexity_score, phases,
        potential_delays, recommendations, suggested_next_steps,
        confidence_percentage, confidence_level, confidence_explanation,
        historical_similarity_score, validation_status, historical_data_match,
        regulatory_benchmark_match, similar_project_match, calculation_consistency,
        key_factors, risk_adjustments, regulatory_dependencies, is_saved,
        best_case_days, expected_case_days, worst_case_days,
        best_case_timeline, expected_case_timeline, worst_case_timeline,
        calculation_logic, historical_matches
      ] = params;
      est = {
        id, user_id, project_name, project_type, location, regulatory_authority,
        required_approvals, project_description, start_date, notes, estimated_timeline,
        expected_approval_date, risk_level, risk_score, complexity_score, phases,
        potential_delays, recommendations, suggested_next_steps,
        confidence_percentage, confidence_level, confidence_explanation,
        historical_similarity_score, validation_status, historical_data_match,
        regulatory_benchmark_match, similar_project_match, calculation_consistency,
        key_factors, risk_adjustments, regulatory_dependencies, is_saved,
        best_case_days, expected_case_days, worst_case_days,
        best_case_timeline, expected_case_timeline, worst_case_timeline,
        calculation_logic, historical_matches,
        created_at: new Date()
      };
    } else if (params.length === 32) {
      const [
        id, user_id, project_name, project_type, location, regulatory_authority,
        required_approvals, project_description, start_date, notes, estimated_timeline,
        expected_approval_date, risk_level, risk_score, complexity_score, phases,
        potential_delays, recommendations, suggested_next_steps,
        confidence_percentage, confidence_level, confidence_explanation,
        historical_similarity_score, validation_status, historical_data_match,
        regulatory_benchmark_match, similar_project_match, calculation_consistency,
        key_factors, risk_adjustments, regulatory_dependencies, is_saved
      ] = params;
      est = {
        id, user_id, project_name, project_type, location, regulatory_authority,
        required_approvals, project_description, start_date, notes, estimated_timeline,
        expected_approval_date, risk_level, risk_score, complexity_score, phases,
        potential_delays, recommendations, suggested_next_steps,
        confidence_percentage, confidence_level, confidence_explanation,
        historical_similarity_score, validation_status, historical_data_match,
        regulatory_benchmark_match, similar_project_match, calculation_consistency,
        key_factors, risk_adjustments, regulatory_dependencies, is_saved,
        created_at: new Date()
      };
    } else if (params.length === 23) {
      const [
        id, user_id, project_name, project_type, location, regulatory_authority,
        required_approvals, project_description, start_date, notes, estimated_timeline,
        expected_approval_date, risk_level, risk_score, complexity_score, phases,
        potential_delays, recommendations, suggested_next_steps,
        confidence_percentage, confidence_level, confidence_explanation, is_saved
      ] = params;
      est = {
        id, user_id, project_name, project_type, location, regulatory_authority,
        required_approvals, project_description, start_date, notes, estimated_timeline,
        expected_approval_date, risk_level, risk_score, complexity_score, phases,
        potential_delays, recommendations, suggested_next_steps,
        confidence_percentage, confidence_level, confidence_explanation, is_saved,
        created_at: new Date()
      };
    } else {
      const [
        id, user_id, project_name, project_type, location, regulatory_authority,
        required_approvals, project_description, start_date, notes, estimated_timeline,
        expected_approval_date, risk_level, risk_score, complexity_score, phases,
        potential_delays, recommendations, suggested_next_steps, is_saved
      ] = params;
      est = {
        id, user_id, project_name, project_type, location, regulatory_authority,
        required_approvals, project_description, start_date, notes, estimated_timeline,
        expected_approval_date, risk_level, risk_score, complexity_score, phases,
        potential_delays, recommendations, suggested_next_steps, is_saved,
        created_at: new Date()
      };
    }
    fallbackDb.estimations.push(est);
    saveSandboxDb();
    return { affectedRows: 1 };
  }

  if (norm.includes("delete from estimations where id =")) {
    const id = params[0];
    const initialLen = fallbackDb.estimations.length;
    fallbackDb.estimations = fallbackDb.estimations.filter(e => e.id !== id);
    saveSandboxDb();
    return { affectedRows: initialLen - fallbackDb.estimations.length };
  }

  if (norm.includes("estimations")) {
    if (norm.includes("where id =")) {
      const id = params[0];
      return fallbackDb.estimations.filter(e => e.id === id);
    }
    if (norm.includes("where user_id =")) {
      const userId = params[0];
      return fallbackDb.estimations
        .filter(e => e.user_id === userId)
        .sort((a, b) => getTime(b.created_at) - getTime(a.created_at));
    }
    if (norm.includes("where user_id is null")) {
      return fallbackDb.estimations
        .filter(e => e.user_id === null || e.user_id === undefined)
        .sort((a, b) => getTime(b.created_at) - getTime(a.created_at));
    }
    return [...fallbackDb.estimations].sort((a, b) => getTime(b.created_at) - getTime(a.created_at));
  }

  // TEMPLATES QUERIES
  if (norm.includes("select * from templates") || norm.includes("templates")) {
    return fallbackDb.templates;
  }
  if (norm.includes("insert into templates")) {
    const hasUserId = params.length === 13;
    const id = params[0];
    const user_id = hasUserId ? params[1] : null;
    const offset = hasUserId ? 1 : 0;
    const name = params[1 + offset];
    const description = params[2 + offset];
    const project_type = params[3 + offset];
    const location = params[4 + offset];
    const regulatory_authority = params[5 + offset];
    const required_approvals = params[6 + offset];
    const project_description = params[7 + offset];
    const additional_notes = params[8 + offset];
    const estimated_timeline = params[9 + offset];
    const risk_level = params[10 + offset];
    const risk_score = params[11 + offset];
    const item = {
      id, user_id, name, description, project_type, location, regulatory_authority,
      required_approvals, project_description, additional_notes, estimated_timeline,
      risk_level, risk_score, created_at: new Date()
    };
    fallbackDb.templates.push(item);
    saveSandboxDb();
    return { affectedRows: 1 };
  }

  // FEEDBACK QUERIES
  if (norm.includes("insert into feedback")) {
    const [id, user_id, email, feedback_text, rating, recommend_score, category] = params;
    const item = { id, user_id, email, feedback_text, rating, recommend_score, category, created_at: new Date() };
    fallbackDb.feedback.push(item);
    saveSandboxDb();
    return { affectedRows: 1 };
  }

  if (norm.includes("feedback")) {
    return fallbackDb.feedback;
  }

  // AUDIT LOGS QUERIES
  if (norm.includes("insert into audit_logs")) {
    const [id, event_type, actor, description, details, client_ip] = params;
    const item = { id, event_type, actor, description, details, client_ip, created_at: new Date() };
    fallbackDb.audit_logs.push(item);
    saveSandboxDb();
    return { affectedRows: 1 };
  }

  if (norm.includes("audit_logs")) {
    return [...fallbackDb.audit_logs].sort((a, b) => getTime(b.created_at) - getTime(a.created_at));
  }

  // HISTORICAL PROJECTS QUERIES
  if (norm.includes("historical_projects")) {
    return fallbackDb.historical_projects;
  }

  // UPDATE USERS
  if (norm.includes("update users set password_hash =")) {
    const [passwordHash, idOrEmail] = params;
    const user = fallbackDb.users.find(u => u.id === idOrEmail || u.email === (idOrEmail || "").toString().toLowerCase().trim());
    if (user) {
      user.password_hash = passwordHash;
      user.updated_at = new Date();
      saveSandboxDb();
      return [{ affectedRows: 1 }];
    }
    return [{ affectedRows: 0 }];
  }

  if (norm.includes("update users set full_name =") || norm.includes("full_name = ?")) {
    const [fullName, role, id] = params;
    const user = fallbackDb.users.find(u => u.id === id);
    if (user) {
      user.full_name = fullName;
      user.role = role || user.role;
      user.updated_at = new Date();
      saveSandboxDb();
      return [{ affectedRows: 1 }];
    }
    return [{ affectedRows: 0 }];
  }

  // DEFAULT EMPTY ARRAY FOR UNRECOGNIZED STATEMENTS
  return [];
}

export async function logAuditEvent(
  eventType: string,
  actor: string,
  description: string,
  details: string | null = null,
  clientIp: string = "system"
) {
  const id = `audit-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
  try {
    await executeQuery(
      `INSERT INTO audit_logs (id, event_type, actor, description, details, client_ip)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, eventType, actor, description, details, clientIp]
    );
    console.log(`[AUDIT LOG] [${eventType}] Actor: ${actor} - Description: ${description}`);
  } catch (err) {
    console.error("Failed to commit audit logging event:", err);
  }
}
