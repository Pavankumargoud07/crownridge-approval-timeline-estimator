export interface ApprovalPhase {
  name: string;
  duration: string;
  description: string;
}

export interface PotentialDelay {
  factor: string;
  risk: "Low Risk" | "Medium Risk" | "High Risk";
  duration: string;
}

export interface SuggestedNextStep {
  task: string;
  timeframe: string;
  priority: "Low Risk" | "Medium Risk" | "High Risk";
}

export interface EstimationResult {
  projectName: string;
  projectType: string;
  location: string;
  regulatoryAuthority: string;
  requiredApprovals: string[];
  projectDescription: string;
  startDate?: string;
  notes?: string;
  
  // Appended assessment result
  estimatedTimeline: string; // e.g. "14-18 months"
  expectedApprovalDate: string; // e.g. "March 2026"
  riskLevel: "Low Risk" | "Medium Risk" | "High Risk";
  riskScore: number; // e.g. 65
  complexityScore: number; // e.g. 72
  phases: ApprovalPhase[];
  potentialDelays: PotentialDelay[];
  recommendations: string[];
  suggestedNextSteps: SuggestedNextStep[];
  
  // Enterprise Enhancements
  confidencePercentage?: number;
  confidenceLevel?: "High" | "Medium" | "Low";
  confidenceExplanation?: string;
  stageBreakdown?: {
    environmental: number;
    pollution: number;
    forest: number;
    localAuthority: number;
    utilities: number;
  };
  historicalSimilarityScore?: number;
  validationStatus?: string;
  historicalDataMatch?: string;
  regulatoryBenchmarkMatch?: string;
  similarProjectMatch?: string;
  calculationConsistency?: string;
  keyFactors?: string[];
  riskAdjustments?: string;
  regulatoryDependencies?: string;
  
  bestCaseTimeline?: string;
  expectedCaseTimeline?: string;
  worstCaseTimeline?: string;
  bestCaseDays?: number;
  expectedCaseDays?: number;
  worstCaseDays?: number;
  calculationLogic?: CalculationLogic;
  historicalMatches?: any[];
  
  timestamp: string; // ISO format
  id: string; // Unique string
}

export interface ApprovalStepDetail {
  id: string;
  name: string;
  isRequired: boolean;
  durationBest: number;
  durationExpected: number;
  durationWorst: number;
  parallel: boolean;
  dependencies: string[];
  reason: string;
  earliestStart: number;
  earliestFinish: number;
}

export interface CalculationLogic {
  requiredApprovals: ApprovalStepDetail[];
  excludedApprovals: { name: string; reason: string }[];
  criticalPath: {
    best: string[];
    expected: string[];
    worst: string[];
  };
  finalEstimatedRange: {
    best: number;
    expected: number;
    worst: number;
  };
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  projectType: string;
  location: string;
  regulatoryAuthority: string;
  requiredApprovals: string[];
  projectDescription: string;
  additionalNotes?: string;
  estimatedTimeline: string;
  riskLevel: "Low Risk" | "Medium Risk" | "High Risk";
  riskScore: number;
}

export interface SavedEstimation {
  id: string;
  projectName: string;
  projectType: string;
  location: string;
  regulatoryAuthority: string;
  estimatedTimeline: string;
  riskLevel: "Low Risk" | "Medium Risk" | "High Risk";
  complexityScore: number;
  timestamp: string;
}

export interface FeedbackSubmission {
  rating: number;
  recommend: boolean;
  comments: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role?: string;
}
