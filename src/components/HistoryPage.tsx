import { useState } from "react";
import { 
  Search, 
  Filter, 
  Calendar, 
  MapPin, 
  LayoutList, 
  Table, 
  ChevronRight,
  Clock,
  Trash2,
  AlertTriangle,
  FilePlus2,
  X
} from "lucide-react";
import { EstimationResult } from "../types";

interface HistoryPageProps {
  estimations: EstimationResult[];
  onSelectResult: (result: EstimationResult) => void;
  onDeleteEstimation?: (id: string) => Promise<boolean>;
  onNavigate?: (view: string) => void;
  addToast?: (msg: string) => void;
}

export default function HistoryPage({ 
  estimations, 
  onSelectResult, 
  onDeleteEstimation, 
  onNavigate, 
  addToast 
}: HistoryPageProps) {
  const allEstimations = estimations;

  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [projectTypeFilter, setProjectTypeFilter] = useState("All");
  const [stateFilter, setStateFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");
  const [viewMode, setViewMode] = useState<"timeline" | "table">("timeline");

  // Delete modal states
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Trigger real deletion callback
  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      if (onDeleteEstimation) {
        await onDeleteEstimation(deletingId);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
      setDeletingId(null);
    }
  };

  // Get distinct project types
  const projectTypes = ["All", ...Array.from(new Set(allEstimations.map(item => item.projectType)))];

  // Robust date parser for sorting the dd-mm-yyyy or yyyy-mm-dd format
  const parseDate = (dStr: string | undefined): number => {
    if (!dStr) return 0;
    if (dStr.includes("-")) {
      const parts = dStr.split("-");
      if (parts[0].length === 4) {
        // YYYY-MM-DD
        return new Date(dStr).getTime();
      } else {
        // DD-MM-YYYY
        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const year = parseInt(parts[2], 10);
        return new Date(year, month, day).getTime();
      }
    }
    return new Date(dStr).getTime();
  };

  // Filter & Sort implementation
  const filteredEstimations = allEstimations.filter((item) => {
    const matchesSearch = item.projectName.toLowerCase().includes(search.toLowerCase()) || 
                          item.projectType.toLowerCase().includes(search.toLowerCase()) ||
                          item.location.toLowerCase().includes(search.toLowerCase());
    
    const matchesRisk = riskFilter === "All" || item.riskLevel === riskFilter;
    const matchesType = projectTypeFilter === "All" || item.projectType === projectTypeFilter;
    
    const matchesState = stateFilter === "All" || item.location.toLowerCase().includes(stateFilter.toLowerCase());
    
    const matchesDate = (() => {
      if (dateFilter === "All") return true;
      const t = parseDate(item.timestamp);
      if (!t) return false;
      const now = Date.now();
      const diffDays = (now - t) / (1000 * 60 * 60 * 24);
      if (dateFilter === "Last 30 Days") return diffDays <= 30;
      if (dateFilter === "Last 90 Days") return diffDays <= 90;
      if (dateFilter === "This Year") {
        const itemYear = new Date(t).getFullYear();
        const currentYear = new Date().getFullYear();
        return itemYear === currentYear;
      }
      return true;
    })();
    
    return matchesSearch && matchesRisk && matchesType && matchesState && matchesDate;
  }).sort((a, b) => {
    const timeA = parseDate(a.timestamp);
    const timeB = parseDate(b.timestamp);
    return sortBy === "newest" ? timeB - timeA : timeA - timeB;
  });

  const getRiskBadgeColor = (risk: "Low Risk" | "Medium Risk" | "High Risk") => {
    if (risk === "Low Risk") return "bg-green-50 text-[#16A34A] border border-green-200";
    if (risk === "Medium Risk") return "bg-amber-50 text-[#D97706] border border-amber-200";
    return "bg-red-50 text-[#DC2626] border border-red-200";
  };

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto font-sans text-[#0F172A] min-h-screen">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-[#E2E8F0] pb-5">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] flex items-center gap-2.5">
            <Clock className="w-7 h-7 text-[#4F46E5]" />
            Estimation History
          </h2>
          <p className="text-xs text-[#64748B] mt-1 font-semibold">
            {filteredEstimations.length} total entries generated. Select any element to review detailed legal assessments.
          </p>
        </div>
      </div>

      {/* Control elements */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-6 bg-[#FAFAFC] border border-[#E2E8F0] p-4 rounded-2xl shadow-xs">
        
        {/* Left Search input and Filters */}
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-[#94A3B8]" />
            <input 
              type="text"
              placeholder="Search by project name or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-[#E2E8F0] text-[#0F172A] rounded-xl pl-10 pr-10 py-2.5 placeholder-[#94A3B8] text-xs focus:outline-none focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5] transition-all font-semibold shadow-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3.5 top-3 text-[#94A3B8] hover:text-[#0F172A] transition-colors cursor-pointer select-none focus:outline-none"
                title="Clear query"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Risk Level Filter */}
          <div className="flex items-center gap-1.5 bg-white border border-[#E2E8F0] rounded-xl px-3 py-1 shadow-xs">
            <span className="text-[10px] text-[#64748B] font-mono font-bold uppercase select-none">Risk</span>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="bg-transparent text-[#0F172A] text-xs font-bold focus:outline-none cursor-pointer py-1.5 border-none"
            >
              <option value="All">All Risks</option>
              <option value="Low Risk">Low Risk</option>
              <option value="Medium Risk">Medium Risk</option>
              <option value="High Risk">High Risk</option>
            </select>
          </div>

          {/* Project Type Filter */}
          <div className="flex items-center gap-1.5 bg-white border border-[#E2E8F0] rounded-xl px-3 py-1 shadow-xs max-w-xs overflow-hidden">
            <span className="text-[10px] text-[#64748B] font-mono font-bold uppercase select-none">Type</span>
            <select
              value={projectTypeFilter}
              onChange={(e) => setProjectTypeFilter(e.target.value)}
              className="bg-transparent text-[#0F172A] text-xs font-bold focus:outline-none cursor-pointer py-1.5 border-none truncate"
            >
              <option value="All">All Types</option>
              {projectTypes.filter(t => t !== "All").map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* State / Region Filter */}
          <div className="flex items-center gap-1.5 bg-white border border-[#E2E8F0] rounded-xl px-3 py-1 shadow-xs">
            <span className="text-[10px] text-[#64748B] font-mono font-bold uppercase select-none">Region</span>
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="bg-transparent text-[#0F172A] text-xs font-bold focus:outline-none cursor-pointer py-1.5 border-none"
            >
              <option value="All">All Regions</option>
              <option value="Telangana">Telangana</option>
              <option value="Andhra">Andhra Pradesh</option>
              <option value="Karnataka">Karnataka</option>
              <option value="Maharashtra">Maharashtra</option>
              <option value="Tamil">Tamil Nadu</option>
              <option value="Gujarat">Gujarat</option>
              <option value="Delhi">Delhi</option>
            </select>
          </div>

          {/* Date Range Recency Filter */}
          <div className="flex items-center gap-1.5 bg-white border border-[#E2E8F0] rounded-xl px-3 py-1 shadow-xs">
            <span className="text-[10px] text-[#64748B] font-mono font-bold uppercase select-none">Date</span>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent text-[#0F172A] text-xs font-bold focus:outline-none cursor-pointer py-1.5 border-none"
            >
              <option value="All">All Dates</option>
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="Last 90 Days">Last 90 Days</option>
              <option value="This Year">This Year</option>
            </select>
          </div>

          {/* Sort Control */}
          <div className="flex items-center gap-1.5 bg-white border border-[#E2E8F0] rounded-xl px-3 py-1 shadow-xs">
            <span className="text-[10px] text-[#64748B] font-mono font-bold uppercase select-none">Sort</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "newest" | "oldest")}
              className="bg-transparent text-[#0F172A] text-xs font-bold focus:outline-none cursor-pointer py-1.5 border-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        {/* Right Toggle Switch */}
        <div className="flex items-center self-start lg:self-auto gap-1 border border-[#E2E8F0] bg-[#F1F5F9] rounded-xl p-1 shrink-0">
          <button
            onClick={() => setViewMode("timeline")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === "timeline" ? "bg-white text-[#0F172A] shadow-xs" : "text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            <LayoutList className="w-3.5 h-3.5" />
            Timeline
          </button>
          <button
            onClick={() => setViewMode("table")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === "table" ? "bg-white text-[#0F172A] shadow-xs" : "text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            Table
          </button>
        </div>

      </div>

      {/* RENDER VIEW CONTROLS */}
      {allEstimations.length === 0 ? (
        <div id="history-empty-state" className="p-16 rounded-2xl border border-[#E2E8F0] bg-white text-center flex flex-col items-center justify-center gap-4 max-w-2xl mx-auto py-20 mt-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#4F46E5] shadow-inner mb-1">
            <FilePlus2 className="w-8 h-8 text-[#4F46E5]" />
          </div>
          <div>
            <h4 className="text-base font-bold text-[#0F172A]">No Estimations Yet</h4>
            <p className="text-xs text-[#64748B] font-semibold mt-1.5 max-w-md mx-auto leading-relaxed">
              Analyze your first corporate statutory project to generate extensive timelines, risk summaries, and analytical maps.
            </p>
          </div>
          <div className="flex gap-3 mt-2">
            <button
              onClick={() => onNavigate && onNavigate("estimator")}
              className="px-5 py-2.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-98"
            >
              <span>Create your first regulatory estimation</span>
            </button>
          </div>
        </div>
      ) : filteredEstimations.length === 0 ? (
        <div className="p-16 rounded-2xl border border-[#E2E8F0] bg-white text-center flex flex-col items-center justify-center gap-4 max-w-2xl mx-auto py-20">
          <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-450 shadow-inner">
            <Clock className="w-8 h-8 text-[#94A3B8]" />
          </div>
          <div>
            <h4 className="text-base font-bold text-[#0F172A]">No Historical Records Found</h4>
            <p className="text-xs text-[#64748B] font-semibold mt-1.5 max-w-md mx-auto leading-relaxed">
              We couldn't locate any estimations matching your defined filters (Search: "{search || "none"}", Risk: "{riskFilter}", Type: "{projectTypeFilter}", Region: "{stateFilter}", Date: "{dateFilter}"). Try adjusting your queries.
            </p>
          </div>
          <div className="flex gap-3 mt-2">
            {(search || riskFilter !== "All" || projectTypeFilter !== "All" || stateFilter !== "All" || dateFilter !== "All") && (
              <button
                onClick={() => {
                  setSearch("");
                  setRiskFilter("All");
                  setProjectTypeFilter("All");
                  setStateFilter("All");
                  setDateFilter("All");
                }}
                className="px-4 py-2 border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs font-bold text-[#0F172A] rounded-xl transition-all cursor-pointer active:scale-98"
              >
                Clear All Filters
              </button>
            )}
          </div>
        </div>
      ) : viewMode === "timeline" ? (
        
        /* CARD/TIMELINE LIST */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEstimations.map((item) => (
            <div 
              key={item.id}
              onClick={() => onSelectResult(item)}
              className="p-5 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] transition-all duration-150 cursor-pointer flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 group shadow-xs"
            >
              <div className="flex-1 w-full overflow-hidden">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className={`px-1.5 py-0.5 text-[8px] font-mono tracking-wider font-bold rounded uppercase border ${getRiskBadgeColor(item.riskLevel)}`}>
                    {item.riskLevel}
                  </span>
                  <span className="text-[9px] text-[#64748B] font-mono tracking-wide uppercase font-bold">{item.projectType}</span>
                </div>
                
                <h3 className="font-bold text-[#0F172A] text-sm truncate group-hover:text-[#4F46E5] transition-colors leading-tight">
                  {item.projectName}
                </h3>
                
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B] font-semibold mt-2.5">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {item.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {item.timestamp ? item.timestamp.split('T')[0] : "Recent"}
                  </span>
                </div>
              </div>

              {/* Score Indicator Bubble */}
              <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-[#F1F5F9] gap-3 flex-shrink-0">
                <div className="text-left sm:text-right">
                  <span className="text-sm font-extrabold text-[#0F172A] font-mono block leading-tight">{item.estimatedTimeline}</span>
                  <span className="text-[9px] text-[#94A3B8] block font-semibold mt-0.5">estimated</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg bg-[#FAFAFC] border border-[#E2E8F0] flex items-center justify-center text-xs font-bold text-[#4F46E5] group-hover:bg-[#EEF2FF] group-hover:text-[#4F46E5] transition-colors">
                    {item.riskScore}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeletingId(item.id);
                    }}
                    title="Delete record"
                    className="p-2 rounded-lg text-[#94A3B8] hover:text-[#DC2626] hover:bg-red-50 duration-150 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:translate-x-0.5 transition-transform hidden sm:block" />
                </div>
              </div>

            </div>
          ))}
        </div>

      ) : (

        /* DETAILED BUSINESS TABLE VIEW */
        <div className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-semibold">
              <thead>
                <tr className="bg-[#FAFAFC] text-[#475569] uppercase tracking-wider font-bold border-b border-[#E2E8F0]">
                  <th className="py-4 px-6 font-bold">Project</th>
                  <th className="py-4 px-3 font-bold">Type</th>
                  <th className="py-4 px-3 font-bold">Location</th>
                  <th className="py-4 px-3 text-right font-bold">Estimated Timeline</th>
                  <th className="py-4 px-3 text-center font-bold">Risk</th>
                  <th className="py-4 px-6 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-[#0F172A]">
                {filteredEstimations.map((item) => (
                  <tr 
                    key={item.id}
                    className="hover:bg-[#F8FAFC] duration-150 transition-colors"
                  >
                    <td className="py-4 px-6 font-bold text-[#0F172A] max-w-[200px] truncate">{item.projectName}</td>
                    <td className="py-4 px-3 text-[#64748B]">{item.projectType}</td>
                    <td className="py-4 px-3 text-[#64748B]">{item.location}</td>
                    <td className="py-4 px-3 text-right font-mono font-bold text-[#4F46E5]">{item.estimatedTimeline}</td>
                    <td className="py-4 px-3 text-center">
                      <span className={`px-2 py-0.5 text-[8px] font-bold rounded uppercase tracking-wider border ${getRiskBadgeColor(item.riskLevel)}`}>
                        {item.riskLevel}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end items-center gap-2.5">
                        <button 
                          onClick={() => onSelectResult(item)}
                          className="text-[#4F46E5] font-bold hover:text-[#4338CA] hover:underline cursor-pointer"
                        >
                          Open Result
                        </button>
                        <button 
                          onClick={() => setDeletingId(item.id)}
                          title="Delete record"
                          className="p-1.5 rounded hover:bg-red-50 text-[#94A3B8] hover:text-[#DC2626] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      )}

      {/* Reusable Delete Confirmation Dialog Modal overlay */}
      {deletingId && (
        <div id="delete-confirmation-overlay" className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xl max-w-sm w-full p-6 sm:p-8 text-center flex flex-col items-center gap-5">
            <div className="w-12 h-12 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-[#DC2626] shadow-inner mb-1">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">Are you sure?</h3>
              <p className="text-xs text-[#64748B] font-semibold mt-1.5 leading-relaxed">
                This action cannot be undone. It will permanently remove this assessment from your timeline records and audit registers.
              </p>
            </div>
            <div className="flex gap-3 w-full mt-2">
              <button
                onClick={() => setDeletingId(null)}
                disabled={isDeleting}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs font-bold text-[#334155] transition-all cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-xs font-bold text-white transition-all cursor-pointer shadow-sm disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {isDeleting ? "Deleting..." : "Delete Record"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
