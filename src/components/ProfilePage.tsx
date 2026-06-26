import React, { useState, useEffect } from "react";
import { 
  User, 
  ShieldCheck, 
  Mail, 
  UserCheck, 
  Calendar, 
  Bookmark, 
  Briefcase, 
  Loader2, 
  Info, 
  CheckCircle,
  KeyRound,
  Fingerprint,
  Clock,
  ArrowRight,
  Eye,
  EyeOff
} from "lucide-react";

interface ProfilePageProps {
  user: any;
  onUpdateUser: (updatedUser: any) => void;
  addToast: (message: string) => void;
  token: string | null;
  onNavigate: (view: string) => void;
}

export default function ProfilePage({ user, onUpdateUser, addToast, token, onNavigate }: ProfilePageProps) {
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("Project Analyst");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isEmailMasked, setIsEmailMasked] = useState(true);

  const maskEmail = (emailStr: string | null | undefined) => {
    if (!emailStr) return "N/A";
    if (!isEmailMasked) return emailStr;
    const parts = emailStr.split("@");
    if (parts.length !== 2) return emailStr;
    const [name, domain] = parts;
    if (name.length <= 2) {
      return `${name[0]}***@${domain}`;
    }
    return `${name.slice(0, 2)}••••@${domain}`;
  };

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
      setRole(user.role || "Project Analyst");
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setError("Please input a valid full name with at least 2 characters.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ fullName, role })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update profile.");
      }

      // Sync active client states
      onUpdateUser(data.user);
      
      // If renewed token is returned, update client localStorage
      if (data.token) {
        localStorage.setItem("crownridge_auth_token", data.token);
      }

      setSuccess(true);
      addToast("Profile metrics synchronized successfully!");
      
      setTimeout(() => {
        setSuccess(false);
      }, 3000);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to update profile statistics.");
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = (nameStr: string) => {
    if (!nameStr) return "JD";
    const parts = nameStr.trim().split(/\s+/);
    if (parts.length > 1) {
       return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return parts[0][0].toUpperCase();
  };

  const formatDate = (dateVal: any) => {
    if (!dateVal) return "Retrieving network logs...";
    const date = new Date(dateVal);
    return date.toLocaleString(undefined, { 
      year: "numeric", 
      month: "long", 
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const formatDateMonthYear = (dateVal: any) => {
    if (!dateVal) return "N/A";
    const date = new Date(dateVal);
    const month = date.toLocaleString("en-US", { month: "long" });
    const year = date.getFullYear();
    return `${month} ${year}`;
  };

  return (
    <div id="profile-view-wrapper" className="p-4 md:p-8 max-w-4xl mx-auto font-sans text-[#0F172A] selection:bg-indigo-100 flex flex-col gap-6">
      
      {/* Visual top badge element */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#E2E8F0] shadow-xs rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#E0E7FF] border-2 border-[#C7D2FE] flex items-center justify-center text-[#4F46E5] font-black text-xl shadow-inner select-none">
            {getInitials(fullName)}
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#0F172A]">{user?.fullName || "Consulting Officer"}</h2>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#EFEEFF] text-[#4F46E5]">
                <ShieldCheck className="w-3 h-3" />
                {user?.role || "Project Analyst"}
              </span>
              <span className="text-[10px] text-[#64748B] font-medium">• Active Session</span>
            </div>
          </div>
        </div>
        <div className="text-right flex flex-col gap-0.5 text-xs font-semibold text-[#64748B]">
          <div>Reference Node ID: <span className="font-mono text-xs text-[#0F172A]">{user?.id?.substring(0, 8) || "N/A"}</span></div>
          <div>Jurisdictional Clearance: <span className="text-[#4E46E5] font-bold">Standard Suite L-2</span></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column info items */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          
          {/* SECTION 3: ACCOUNT INFORMATION */}
          <div className="bg-white border border-[#E2E8F0] shadow-sm rounded-2xl p-6 flex flex-col gap-4">
            <h3 className="text-xs font-bold font-mono tracking-wider text-[#4F46E5] uppercase flex items-center gap-1.5 pb-2 border-b border-[#F1F5F9]">
              <Fingerprint className="w-4 h-4" />
              Account Information
            </h3>
            
            <div className="flex flex-col gap-3.5 text-xs font-medium">
               <div>
                 <div className="flex items-center justify-between">
                   <span className="text-[9px] font-mono text-[#94A3B8] block uppercase tracking-wider">Email Vector Address</span>
                   <button 
                     type="button"
                     onClick={() => setIsEmailMasked(!isEmailMasked)}
                     className="text-[9px] font-bold text-[#4F46E5] hover:underline hover:text-[#4338CA] focus:outline-none flex items-center gap-1 cursor-pointer select-none"
                   >
                     {isEmailMasked ? <Eye className="w-2.5 h-2.5" /> : <EyeOff className="w-2.5 h-2.5" />}
                     <span>{isEmailMasked ? "Reveal" : "Hide"}</span>
                   </button>
                 </div>
                 <span className="text-xs font-bold text-[#334155] select-all truncate block">{maskEmail(user?.email)}</span>
               </div>
              
              <div>
                <span className="text-[9px] font-mono text-[#94A3B8] block uppercase tracking-wider">Designation Scope</span>
                <span className="text-xs font-bold text-[#334155] block">{user?.role || "Project Analyst"}</span>
              </div>

              <div>
                <span className="text-[9px] font-mono text-[#94A3B8] block uppercase tracking-wider">Account Creation Date</span>
                <span className="text-xs font-bold text-[#334155] flex items-center gap-1.5 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                  {formatDate(user?.createdAt)}
                </span>
              </div>

              <div>
                <span className="text-[9px] font-mono text-[#94A3B8] block uppercase tracking-wider">Member Since</span>
                <span className="text-xs font-extrabold text-[#4F46E5] flex items-center gap-1.5 mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#4F46E5]" />
                  {formatDateMonthYear(user?.createdAt)}
                </span>
              </div>

              <div>
                <span className="text-[9px] font-mono text-[#94A3B8] block uppercase tracking-wider">Last Authorized Login</span>
                <span className="text-xs font-bold text-[#334155] flex items-center gap-1.5 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                  {formatDate(user?.lastLogin)}
                </span>
              </div>
            </div>
          </div>

          {/* SECTION 2: SECURITY SETTINGS SHIELD */}
          <div className="bg-white border border-[#E2E8F0] shadow-sm rounded-2xl p-6 flex flex-col gap-3">
            <h3 className="text-xs font-bold font-mono tracking-wider text-[#4F46E5] uppercase flex items-center gap-1.5 pb-2 border-b border-[#F1F5F9]">
              <KeyRound className="w-4 h-4" />
              Security Settings
            </h3>
            <p className="text-[11px] text-[#64748B] font-medium leading-relaxed">
              Verify security parameters or update cryptographic passphrase controls.
            </p>
            <div className="mt-1">
              <button
                onClick={() => onNavigate("security")}
                className="w-full text-center py-2 bg-indigo-50 hover:bg-indigo-100 text-[#4F46E5] text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 select-none"
              >
                <span>Manage Passwords</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

        {/* Right column Form section: Personal Information */}
        <div className="lg:col-span-2 bg-white border border-[#E2E8F0] shadow-sm rounded-2xl p-6 md:p-8 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold font-mono tracking-wider text-[#4F46E5] uppercase flex items-center gap-1.5 pb-3 border-b border-[#F1F5F9] mb-4">
              <User className="w-4 h-4" />
              Personal Information
            </h3>

            {error && (
              <div className="p-4 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-750 text-xs font-semibold flex items-start gap-2.5">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-4 mb-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-start gap-2.5 leading-relaxed">
                <CheckCircle className="w-4.5 h-4.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>Your identity configurations have been securely synchronized.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Full Name field */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#475569]">Full Name / Corporate Alias</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <input 
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="pl-10 pr-3.5 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] text-xs font-semibold focus:outline-none transition-all rounded-xl placeholder-[#94A3B8]"
                  />
                </div>
              </div>

              {/* Email (Immutable Display) */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-[#475569]">Email Vector address (Read-Only)</label>
                  <button 
                    type="button"
                    onClick={() => setIsEmailMasked(!isEmailMasked)}
                    className="text-[10px] font-bold text-[#4F46E5] hover:underline focus:outline-none flex items-center gap-1 cursor-pointer select-none"
                  >
                    {isEmailMasked ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    <span>{isEmailMasked ? "Reveal" : "Hide"}</span>
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input 
                    disabled
                    type="text"
                    value={maskEmail(user?.email)}
                    className="pl-10 pr-3.5 py-2.5 w-full bg-slate-50 border border-[#E2E8F0] text-xs font-semibold text-slate-400 select-all cursor-not-allowed rounded-xl"
                  />
                </div>
                <p className="text-[10px] text-[#64748B] font-medium leading-relaxed">
                  To preserve system records, changing your authorized registered email address is not permitted.
                </p>
              </div>

              {/* Role Dropdown Designation Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#475569]">Assigned Designation Scope</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="pl-10 pr-3.5 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] text-xs font-semibold focus:outline-none transition-all rounded-xl cursor-pointer"
                  >
                    <option value="Project Analyst">Project Analyst (L-1 Clearance)</option>
                    <option value="Infrastructure Planner">Infrastructure Planner</option>
                    <option value="Administrator">Administrator (Audit Master)</option>
                    <option value="Regulatory Consultant">Regulatory Consultant</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-[#F1F5F9] flex justify-end">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-5 py-2.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-[0.98] disabled:opacity-50 select-none cursor-pointer flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
