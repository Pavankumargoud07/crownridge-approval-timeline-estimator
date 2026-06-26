import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  RotateCcw, 
  ClipboardList, 
  CheckSquare, 
  Square,
  AlertCircle,
  User
} from "lucide-react";
import { ProjectTemplate } from "../types";

interface EstimatorPageProps {
  onEstimate: (formData: any) => Promise<void>;
  selectedTemplate: ProjectTemplate | null;
  clearTemplateSelection: () => void;
  isLoading: boolean;
  user?: any;
  estimationsCount?: number;
}

export default function EstimatorPage({ 
  onEstimate, 
  selectedTemplate, 
  clearTemplateSelection,
  isLoading,
  user,
  estimationsCount = 0
}: EstimatorPageProps) {
  
  // Form values
  const [projectName, setProjectName] = useState("");
  const [hasUniqueId, setHasUniqueId] = useState(false);
  const [projectType, setProjectType] = useState("");
  const [location, setLocation] = useState("");
  const [regulatoryAuthority, setRegulatoryAuthority] = useState("");
  const [isPrimaryAuthority, setIsPrimaryAuthority] = useState(true);
  const [requiredApprovals, setRequiredApprovals] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");

  // Validation Error state
  const [validationError, setValidationError] = useState<string | null>(null);

  // Load template values if set
  useEffect(() => {
    if (selectedTemplate) {
      setProjectName(selectedTemplate.name);
      setProjectType(selectedTemplate.projectType);
      setLocation(selectedTemplate.location);
      setRegulatoryAuthority(selectedTemplate.regulatoryAuthority);
      setRequiredApprovals(selectedTemplate.requiredApprovals.join(", "));
      setProjectDescription(selectedTemplate.projectDescription);
      if (selectedTemplate.additionalNotes) {
        setAdditionalNotes(selectedTemplate.additionalNotes);
      }
      clearTemplateSelection(); // Done loading
    }
  }, [selectedTemplate]);

  const handleReset = () => {
    setProjectName("");
    setHasUniqueId(false);
    setProjectType("");
    setLocation("");
    setRegulatoryAuthority("");
    setIsPrimaryAuthority(true);
    setRequiredApprovals("");
    setProjectDescription("");
    setStartDate("");
    setAdditionalNotes("");
    setValidationError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Validate inputs
    if (!projectName || !projectType || !location || !regulatoryAuthority || !requiredApprovals || !projectDescription) {
      setValidationError("Please fill the highlighted fields.");
      return;
    }

    const approvalsArray = requiredApprovals
      .split(",")
      .map(item => item.trim())
      .filter(Boolean);

    const payload = {
      projectName,
      projectType,
      location,
      regulatoryAuthority,
      requiredApprovals: approvalsArray,
      projectDescription,
      startDate,
      notes: additionalNotes
    };

    onEstimate(payload);
  };

  const [templatesCount, setTemplatesCount] = useState(5);
  const [lastLogin, setLastLogin] = useState("Today, 10:15 AM");

  useEffect(() => {
    try {
      const deleted = JSON.parse(localStorage.getItem("crownridge_deleted_templates") || "[]");
      setTemplatesCount(Math.max(0, 5 - deleted.length));
    } catch (e) {
      setTemplatesCount(5);
    }

    try {
      const stored = localStorage.getItem("crownridge_last_login");
      if (stored) {
        setLastLogin(stored);
      } else {
        const d = new Date();
        d.setHours(d.getHours() - 18);
        const formatted = d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) + ", " + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
        setLastLogin(formatted);
      }
      localStorage.setItem("crownridge_last_login", new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }) + ", " + new Date().toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }));
    } catch (e) {}
  }, []);

  const totalEstimations = estimationsCount;
  const recentActivity = totalEstimations > 0 ? "Compiled timeline review" : "System ready for analysis";

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto font-sans text-[#0F172A] min-h-screen">
      
      {/* Professional Welcome Section */}
      {user && (
        <div id="welcome-dashboard-banner" className="mb-8 p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-indigo-50/50 via-white to-indigo-50/20 border border-[#CBD5E1]/45 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 select-none">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#4F46E5] flex items-center justify-center text-white shadow-md flex-shrink-0">
              <User className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] text-[#4F46E5] font-mono tracking-wider uppercase font-bold">Workspace Master Console</span>
              <h1 className="text-lg sm:text-xl font-black text-[#0F172A] mt-0.5">Welcome Back, {user.fullName}</h1>
              <p className="text-[11px] text-[#64748B] font-semibold mt-1">
                Role: <span className="text-[#334155] font-extrabold">{user.role || "Project Analyst"}</span> &bull; Clearance: <span className="text-indigo-600 font-extrabold">L-2 Advisory Master</span>
              </p>
            </div>
          </div>
          
          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 w-full md:w-auto">
            <div className="p-3 bg-white border border-[#E2E8F0] rounded-xl flex flex-col justify-center min-w-[110px] sm:min-w-[120px] shadow-2xs">
              <span className="text-[9px] text-[#94A3B8] uppercase leading-none font-extrabold font-mono tracking-wider">Total Estimations</span>
              <span className="text-base font-extrabold text-[#011627] mt-1.5 leading-none">{totalEstimations}</span>
            </div>
            <div className="p-3 bg-white border border-[#E2E8F0] rounded-xl flex flex-col justify-center min-w-[110px] sm:min-w-[120px] shadow-2xs">
              <span className="text-[9px] text-[#94A3B8] uppercase leading-none font-extrabold font-mono tracking-wider">Templates Created</span>
              <span className="text-base font-extrabold text-[#011627] mt-1.5 leading-none">{templatesCount}</span>
            </div>
            <div className="p-3 bg-white border border-[#E2E8F0] rounded-xl flex flex-col justify-center min-w-[130px] shadow-2xs overflow-hidden">
              <span className="text-[9px] text-[#94A3B8] uppercase leading-none font-extrabold font-mono tracking-wider">Recent Activity</span>
              <span className="text-[10px] font-extrabold text-[#475569] mt-1.5 truncate leading-none" title={recentActivity}>
                {recentActivity}
              </span>
            </div>
            <div className="p-3 bg-white border border-[#E2E8F0] rounded-xl flex flex-col justify-center min-w-[130px] shadow-2xs">
              <span className="text-[9px] text-[#94A3B8] uppercase leading-none font-extrabold font-mono tracking-wider">Last Login</span>
              <span className="text-[10px] font-extrabold text-[#475569] mt-1.5 leading-none truncate">{lastLogin}</span>
            </div>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b border-[#E2E8F0] pb-5">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] flex items-center gap-2.5">
            <ClipboardList className="w-7 h-7 text-[#4F46E5]" />
            Timeline Estimator
          </h2>
          <p className="text-xs text-[#64748B] mt-1 font-semibold">
            Enter your project details to get an AI-powered regulatory approval timeline estimate.
          </p>
        </div>
        <div className="inline-flex self-start md:self-auto items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF2FF] border border-[#E0E7FF] text-xs font-bold text-[#4F46E5]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Active ML Engine Connected</span>
        </div>
      </div>

      {/* Validation Message Box */}
      {validationError && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-750 flex items-center gap-3 animate-pulse">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div>
            <span className="font-bold text-sm">Validation Error:</span>{" "}
            <span className="text-xs font-semibold">{validationError}</span>
          </div>
        </div>
      )}

      {/* Submission Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* LEFT COLUMN FIELDS */}
          <div className="space-y-6">
            
            {/* Project Name */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                  Project Name <span className="text-red-500 font-bold">*</span>
                </label>
                <span className="text-[11px] sm:text-xs text-[#94A3B8] font-mono font-semibold">
                  {projectName.length}/100
                </span>
              </div>
              <input
                type="text"
                maxLength={100}
                placeholder="e.g. Gachibowli Metro Line B Extension"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className={`bg-white border text-sm rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/10 font-medium transition-all ${
                  validationError && !projectName ? "border-red-400 bg-red-50" : "border-[#E2E8F0] focus:border-[#4F46E5]"
                }`}
              />
              <button
                type="button"
                onClick={() => setHasUniqueId(!hasUniqueId)}
                className="flex items-center gap-2 mt-1.5 text-xs text-[#64748B] hover:text-[#0F172A] cursor-pointer select-none font-semibold transition-colors"
               >
                {hasUniqueId ? (
                  <CheckSquare className="w-4 h-4 text-[#4F46E5]" />
                ) : (
                  <Square className="w-4 h-4 text-[#94A3B8]" />
                )}
                <span>Give your project an engineering code identifier</span>
              </button>
            </div>

            {/* Location */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                Location <span className="text-red-500 font-bold">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Hyderabad, Telangana or Amaravati, Andhra Pradesh"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={`bg-white border text-sm rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/10 font-medium transition-all ${
                  validationError && !location ? "border-red-400 bg-red-50" : "border-[#E2E8F0] focus:border-[#4F46E5]"
                }`}
              />
              <span className="text-[11px] sm:text-xs text-[#94A3B8] leading-normal font-mono font-semibold">
                State, city, or region jurisdiction (e.g. Telangana, Karnataka, Andhra Pradesh)
              </span>
            </div>

            {/* Required Approvals */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                  Required Approvals <span className="text-red-500 font-bold">*</span>
                </label>
                <span className="text-[11px] sm:text-xs text-[#94A3B8] font-mono font-semibold">
                  {requiredApprovals.length}/300
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={300}
                placeholder="e.g. MoEFCC Clearance, SPCB CTE License, NHAI Alignment Assent"
                value={requiredApprovals}
                onChange={(e) => setRequiredApprovals(e.target.value)}
                className={`bg-white border text-sm rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/10 resize-none font-medium transition-all ${
                  validationError && !requiredApprovals ? "border-red-400 bg-red-50" : "border-[#E2E8F0] focus:border-[#4F46E5]"
                }`}
              />
              <span className="text-[11px] sm:text-xs text-[#94A3B8] leading-normal font-mono font-semibold">
                List all permits and approvals needed (comma-separated)
              </span>
            </div>

            {/* Project Description */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                  Project Description <span className="text-red-500 font-bold">*</span>
                </label>
                <span className="text-[11px] sm:text-xs text-[#94A3B8] font-mono font-semibold">
                  {projectDescription.length}/500
                </span>
              </div>
              <textarea
                rows={4}
                maxLength={500}
                placeholder="Describe the project scope, objectives, and key deliverables..."
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                className={`bg-white border text-sm rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/10 resize-none font-medium transition-all ${
                  validationError && !projectDescription ? "border-red-400 bg-red-50" : "border-[#E2E8F0] focus:border-[#4F46E5]"
                }`}
              />
              <span className="text-[11px] sm:text-xs text-[#94A3B8] leading-normal font-mono font-semibold flex items-center gap-1.5">
                <input type="checkbox" defaultChecked className="rounded border-[#CBD5E1] accent-[#4F46E5]" />
                <span>Provide a detailed description of the project scope and objectives</span>
              </span>
            </div>

          </div>

          {/* RIGHT COLUMN FIELDS */}
          <div className="space-y-6">
            
            {/* Project Type */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                Project Type <span className="text-red-500 font-bold">*</span>
              </label>
              <select
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
                className={`bg-white border text-sm rounded-xl px-4 py-3.5 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/10 font-semibold transition-all cursor-pointer ${
                  validationError && !projectType ? "border-red-400 bg-red-50" : "border-[#E2E8F0] focus:border-[#4F46E5]"
                }`}
              >
                <option value="">Select project type</option>
                <option value="Solar Power Plant Development">Solar Power Plant Development</option>
                <option value="Highway Expansion Project">Highway Expansion Project</option>
                <option value="Metro Rail Extension">Metro Rail Extension</option>
                <option value="Industrial Manufacturing Facility">Industrial Manufacturing Facility</option>
                <option value="Logistics Park Development">Logistics Park Development</option>
                <option value="Water Treatment Plant">Water Treatment Plant</option>
                <option value="Commercial Complex">Commercial Complex</option>
                <option value="Other">Other Category</option>
              </select>
              <span className="text-[11px] sm:text-xs text-[#94A3B8] leading-normal font-mono font-semibold">
                Select the category that best fits your project
              </span>
            </div>

            {/* Regulatory Authority */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                Regulatory Authority <span className="text-red-500 font-bold">*</span>
              </label>
              <select
                value={regulatoryAuthority}
                onChange={(e) => setRegulatoryAuthority(e.target.value)}
                className={`bg-white border text-sm rounded-xl px-4 py-3.5 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/10 font-semibold transition-all cursor-pointer ${
                  validationError && !regulatoryAuthority ? "border-red-400 bg-red-50" : "border-[#E2E8F0] focus:border-[#4F46E5]"
                }`}
              >
                <option value="">Select authority</option>
                <option value="MoEFCC">MoEFCC (Ministry of Environment & Forests)</option>
                <option value="CPCB">CPCB (Central Pollution Control Board)</option>
                <option value="SPCB">SPCB (State Pollution Control Board)</option>
                <option value="NHAI">NHAI (National Highways Authority of India)</option>
                <option value="GHMC">GHMC (Greater Hyderabad Municipal Corp)</option>
                <option value="HMDA">HMDA (Hyderabad Metro Dev Authority)</option>
                <option value="APPCB">APPCB (Andhra Pradesh Pollution Control Board)</option>
                <option value="TSPCB">TSPCB (Telangana Pollution Control Board)</option>
              </select>
              <button
                type="button"
                onClick={() => setIsPrimaryAuthority(!isPrimaryAuthority)}
                className="flex items-center gap-2 mt-1.5 text-xs text-[#64748B] hover:text-[#0F172A] cursor-pointer select-none font-semibold transition-colors"
              >
                {isPrimaryAuthority ? (
                  <CheckSquare className="w-4 h-4 text-[#4F46E5]" />
                ) : (
                  <Square className="w-4 h-4 text-[#94A3B8]" />
                )}
                <span>Primary regulatory body for approvals</span>
              </button>
            </div>

            {/* Expected Start Date */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                Expected Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-white border border-[#E2E8F0] text-sm rounded-xl px-4 py-3.5 text-[#0F172A] font-medium focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/10 focus:border-[#4F46E5] transition-all cursor-pointer"
              />
              <span className="text-[11px] sm:text-xs text-[#94A3B8] leading-normal font-mono font-semibold">
                When do you plan to begin the project?
              </span>
            </div>

            {/* Additional Notes */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                  Additional Notes
                </label>
                <span className="text-[11px] sm:text-xs text-[#94A3B8] font-mono font-semibold">
                  {additionalNotes.length}/200
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={200}
                placeholder="Optional context or special considerations"
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                className="bg-white border border-[#E2E8F0] text-sm rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/10 resize-none font-medium transition-all focus:border-[#4F46E5]"
              />
              <span className="text-[11px] sm:text-xs text-[#94A3B8] leading-normal font-mono font-semibold">
                Any extra context for the AI model (optional)
              </span>
            </div>

          </div>

        </div>

        {/* SUBMIT BUTTONS ROW */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-6 mt-6 border-t border-[#E2E8F0]">
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 px-8 py-3.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:bg-[#4F46E5]/50 disabled:cursor-not-allowed border border-[#4F46E5]/10 text-white font-bold transition-all shadow-sm flex items-center justify-center gap-2 group cursor-pointer active:scale-98 text-sm"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span className="truncate">Analyzing Timeline...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Estimate Timeline</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={isLoading}
            className="px-5 py-3.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B] font-bold text-sm hover:text-[#0F172A] transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Form
          </button>
        </div>

      </form>

    </div>
  );
}
