import { useState } from "react";
import { 
  LayoutGrid, 
  MapPin, 
  ChevronRight,
  Trash2,
  AlertTriangle,
  FilePlus2
} from "lucide-react";
import { ProjectTemplate } from "../types";

// Polished Template definitions
export const templatePresets: ProjectTemplate[] = [
  {
    id: "temp-1",
    name: "Solar Power Plant Development",
    description: "Standard photovoltaic regulatory clearance block templates incorporating grid load studies, soil runoff design vetting, and TSPCB Consent to Establish.",
    projectType: "Solar Power Plant Development",
    location: "Hyderabad, Telangana",
    regulatoryAuthority: "TSPCB",
    requiredApprovals: ["TSPCB Consent to Establish", "Grid Integration Assent Code", "Soil Conservation Certificate"],
    projectDescription: "Setting up 80MW sustainable solar cells with energy capture batteries and high-tension sub-station integration.",
    additionalNotes: "Prioritize environmental screening 2 months pre-submission to identify potential local zoning hurdles.",
    estimatedTimeline: "1.5–2.5 Months",
    riskLevel: "Medium Risk",
    riskScore: 25
  },
  {
    id: "temp-2",
    name: "National Highway Expansion Corridor",
    description: "Inter-state highway regulatory approval templates including central MoEFCC environmental clearance, and state SPCB CTE clearances.",
    projectType: "Highway Expansion Project",
    location: "Vijayawada, Andhra Pradesh",
    regulatoryAuthority: "NHAI",
    requiredApprovals: ["MoEFCC Clearance", "APPCB Air Consent NOC", "NHAI Alignment review"],
    projectDescription: "Adding twin variable toll lanes and upgrading drainage runoff networks across national highway buffer zones.",
    additionalNotes: "Prioritize early public alignment meetings to satisfy local panchayat advisory requests.",
    estimatedTimeline: "6.0–8.5 Months",
    riskLevel: "High Risk",
    riskScore: 65
  },
  {
    id: "temp-3",
    name: "Bengaluru Metro Rail Extension",
    description: "State and central single-window regulatory approval mappings for urban rail transit corridors, including SEIAA Category B-2 permissions, local body structural layout assents, and preliminary fire NOC.",
    projectType: "Metro Rail Extension",
    location: "Bengaluru, Karnataka",
    regulatoryAuthority: "SPCB",
    requiredApprovals: ["SPCB Consent to Establish", "Urban Development Authority NOC", "Public Safety Vetting"],
    projectDescription: "Construction of concrete viaduct blocks and multi-level transfer lobbies across dense commercial neighborhoods.",
    additionalNotes: "Requires dense municipal vibration mapping with extensive geological soil testing.",
    estimatedTimeline: "6.0–8.0 Months",
    riskLevel: "High Risk",
    riskScore: 70
  },
  {
    id: "temp-4",
    name: "Industrial Manufacturing Facility",
    description: "State pollution control board Consent to Establish (CTE) and industrial fire safety codes compliance approval templates.",
    projectType: "Industrial Manufacturing Facility",
    location: "Visakhapatnam, Andhra Pradesh",
    regulatoryAuthority: "APPCB",
    requiredApprovals: ["APPCB Consent to Establish (CTE)", "State Fire No Objection Certificate", "Boiler Quality Clearance"],
    projectDescription: "Construction of refrigerated assembly depots and high-volume dispatch terminals with coastal economic zone utilities.",
    additionalNotes: "Accelerated track is active once local water/electrical reserves are verified.",
    estimatedTimeline: "3.0–4.5 Months",
    riskLevel: "Medium Risk",
    riskScore: 40
  },
  {
    id: "temp-5",
    name: "Grand Horizon Commercial Complex",
    description: "Urban local authority (GHMC) structural/layout vetting, provisional fire safety NOC, and water supply/sewage layout approvals.",
    projectType: "Commercial Complex",
    location: "Gachibowli, Hyderabad",
    regulatoryAuthority: "GHMC",
    requiredApprovals: ["GHMC Structural Sanction", "Fire Services NOC", "Groundwater Drawl Consent"],
    projectDescription: "Developing a twin-tower high-density IT park with multi-level basement car parking and integrated recycled wastewater treatment facility.",
    additionalNotes: "Must verify high-volume transit access alignments pre-development.",
    estimatedTimeline: "1.5–2.5 Months",
    riskLevel: "Low Risk",
    riskScore: 20
  },
  {
    id: "temp-6",
    name: "Water Treatment Plant and Reservoir",
    description: "Municipal water filtration regulatory permits pack, incorporating pollution board CTE and state groundwater extraction permissions.",
    projectType: "Water Treatment Plant",
    location: "Hyderabad, Telangana",
    regulatoryAuthority: "TSPCB",
    requiredApprovals: ["TSPCB Consent to Establish", "GHMC Integration Permit", "MoEFCC Clearance"],
    projectDescription: "Construction of high-volume chemical water purification cells and integration into municipal municipal pipelines.",
    additionalNotes: "Acoustic chiller/pump system designs and layouts must align with silence hours regulations.",
    estimatedTimeline: "3.5–5.0 Months",
    riskLevel: "Medium Risk",
    riskScore: 35
  }
];

interface TemplatesPageProps {
  onSelectTemplate: (template: ProjectTemplate) => void;
  onNavigate?: (view: string) => void;
  addToast?: (msg: string) => void;
}

export default function TemplatesPage({ 
  onSelectTemplate,
  onNavigate,
  addToast
}: TemplatesPageProps) {
  // Read deleted templates IDs from localStorage
  const [deletedTemplateIds, setDeletedTemplateIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("crownridge_deleted_templates") || "[]");
    } catch {
      return [];
    }
  });

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const activeTemplates = templatePresets.filter(t => !deletedTemplateIds.includes(t.id));

  const handleDeleteConfirm = () => {
    if (!deletingId) return;
    const updated = [...deletedTemplateIds, deletingId];
    setDeletedTemplateIds(updated);
    localStorage.setItem("crownridge_deleted_templates", JSON.stringify(updated));
    setDeletingId(null);
    if (addToast) {
      addToast("Template preset removed from workspace views.");
    }
  };

  const getRiskColorClass = (level: "Low Risk" | "Medium Risk" | "High Risk") => {
    if (level === "Low Risk") return "bg-green-50 text-[#16A34A] border border-green-200";
    if (level === "Medium Risk") return "bg-amber-50 text-[#D97706] border border-amber-200";
    return "bg-red-50 text-[#DC2626] border border-red-200";
  };

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto font-sans text-[#0F172A] min-h-screen">
      
      {/* Page Header */}
      <div className="mb-8 border-b border-[#E2E8F0] pb-5">
        <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] flex items-center gap-2.5">
          <LayoutGrid className="w-7 h-7 text-[#4F46E5]" />
          Template Presets
        </h2>
        <p className="text-xs text-[#64748B] mt-1 font-semibold">
          Select any verified preset template below to auto-fill the estimator form with common project settings.
        </p>
      </div>

      {/* Grid of presets */}
      {activeTemplates.length === 0 ? (
        <div id="templates-empty-state" className="p-6 sm:p-16 rounded-2xl border border-[#E2E8F0] bg-white text-center flex flex-col items-center justify-center gap-4 max-w-2xl mx-auto py-12 sm:py-20 mt-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#4F46E5] shadow-inner mb-1">
            <FilePlus2 className="w-8 h-8 text-[#4F46E5]" />
          </div>
          <div>
            <h4 className="text-base font-bold text-[#0F172A]">No Templates Found</h4>
            <p className="text-xs text-[#64748B] font-semibold mt-1.5 max-w-md mx-auto leading-relaxed">
              All statutory presets have been cleared. Would you like to start the estimation process or restore standard defaults?
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto mt-2 justify-center">
            <button
              onClick={() => onNavigate && onNavigate("estimator")}
              className="px-5 py-2.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-98 w-full sm:w-auto"
            >
              <span>Create regulatory estimation</span>
            </button>
            <button
              onClick={() => {
                setDeletedTemplateIds([]);
                localStorage.removeItem("crownridge_deleted_templates");
                if (addToast) addToast("Standard statutory templates successfully restored.");
              }}
              className="px-5 py-2.5 border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#334155] text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-98 w-full sm:w-auto"
            >
              Restore Defaults
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activeTemplates.map((temp) => (
            <div 
              key={temp.id}
              className="flex flex-col justify-between p-5 sm:p-6 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] hover:scale-[1.01] hover:shadow-sm transition-all duration-150 group h-full"
            >
              <div className="flex-grow flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5">
                    <span className="px-2 py-0.5 rounded bg-[#EEF2FF] border border-[#E0E7FF] text-[9px] sm:text-[10px] text-[#4F46E5] font-mono tracking-wider font-bold uppercase">
                      {temp.projectType}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-md text-[9px] sm:text-[10px] font-bold font-mono uppercase tracking-wider border ${getRiskColorClass(temp.riskLevel)}`}>
                        {temp.riskLevel}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingId(temp.id);
                        }}
                        title="Delete Template"
                        className="p-1 rounded-md text-[#94A3B8] hover:text-[#DC2626] hover:bg-red-50 duration-150 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-[#0F172A] group-hover:text-[#4F46E5] transition-colors leading-tight">
                    {temp.name}
                  </h3>
                  
                  <p className="text-xs text-[#64748B] font-semibold mt-2.5 leading-relaxed min-h-[52px] line-clamp-3">
                    {temp.description}
                  </p>
                </div>

                {/* Specs block */}
                <div className="mt-5 pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs font-semibold">
                  <div>
                    <span className="text-[#94A3B8] font-bold text-[10px] uppercase tracking-wider">Default Location</span>
                    <span className="text-[#475569] font-bold flex items-center gap-1 mt-1 break-words">
                      <MapPin className="w-3.5 h-3.5 text-[#94A3B8] flex-shrink-0" />
                      {temp.location}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#94A3B8] font-bold text-[10px] uppercase tracking-wider">Lead Authority</span>
                    <span className="text-[#475569] font-bold mt-1 block break-words" title={temp.regulatoryAuthority}>
                      {temp.regulatoryAuthority}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action submit button */}
              <div className="mt-6 pt-4 border-t border-[#E2E8F0]">
                <button
                  onClick={() => onSelectTemplate(temp)}
                  className="w-full bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-[0.98]"
                >
                  <span>Use Template</span>
                  <ChevronRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Delete template confirmation overlay modal */}
      {deletingId && (
        <div id="delete-template-overlay" className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xl max-w-sm w-full p-6 sm:p-8 text-center flex flex-col items-center gap-5 animate-scale-up">
            <div className="w-12 h-12 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-[#DC2626] shadow-inner mb-1">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">Are you sure?</h3>
              <p className="text-xs text-[#64748B] font-semibold mt-1.5 leading-relaxed">
                This action cannot be undone. It will permanently remove this template preset from your dashboard views.
              </p>
            </div>
            <div className="flex gap-3 w-full mt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs font-bold text-[#334155] transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-xs font-bold text-white transition-all cursor-pointer shadow-sm"
              >
                Delete Template
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
