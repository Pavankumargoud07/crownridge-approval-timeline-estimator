import React, { useState } from "react";
import { 
  User, 
  Mail, 
  Briefcase, 
  CheckCircle, 
  Settings, 
  ChevronRight, 
  Lock, 
  LogOut, 
  ShieldAlert,
  Sparkles,
  Eye,
  EyeOff
} from "lucide-react";

interface AccountSettingsPageProps {
  user: any;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  addToast: (message: string) => void;
}

export default function AccountSettingsPage({ user, onNavigate, onLogout, addToast }: AccountSettingsPageProps) {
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
  
  const handleLogoutClick = () => {
    onLogout();
    addToast("Session terminated. You have logged out successfully.");
  };

  return (
    <div id="settings-view-wrapper" className="p-4 md:p-8 max-w-3xl mx-auto font-sans text-[#0F172A] selection:bg-indigo-100 flex flex-col gap-6">
      
      {/* Title section */}
      <div>
        <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-[#0F172A]">Account Settings</h1>
        <p className="text-xs text-[#64748B] font-medium mt-1">
          Review operational statuses, update profile forms, change signatures, and terminate sessions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left column status summary cards */}
        <div className="md:col-span-1 bg-white border border-[#E2E8F0] shadow-xs rounded-2xl p-6 flex flex-col gap-5">
          <h3 className="text-xs font-bold font-mono tracking-wider text-[#4F46E5] uppercase border-b border-[#F1F5F9] pb-2.5">
            Operational Health
          </h3>
          
          <div className="flex flex-col gap-4 text-xs">
            
            {/* Account Status Display */}
            <div>
              <span className="text-[9px] font-mono text-[#94A3B8] uppercase block tracking-wider">Account Status</span>
              <span className="inline-flex items-center gap-1.5 mt-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]">
                <CheckCircle className="w-3.5 h-3.5 text-[#059669]" />
                Active & Compliant
              </span>
            </div>

            <div>
              <span className="text-[9px] font-mono text-[#94A3B8] uppercase block tracking-wider">Client Ingress Node</span>
              <span className="font-mono text-[10px] text-[#334155] block mt-1">CR-EDGE-3000-NODE</span>
            </div>

            <div>
              <span className="text-[9px] font-mono text-[#94A3B8] uppercase block tracking-wider">Vetting Permission</span>
              <span className="font-semibold text-[#334155] block mt-1">Estimates & Timeline Audits Allowed</span>
            </div>

          </div>
        </div>

        {/* Right column detailed panels */}
        <div className="md:col-span-2 bg-white border border-[#E2E8F0] shadow-sm rounded-2xl p-6 md:p-8 flex flex-col gap-6">
          
          {/* User Parameters Display */}
          <div>
            <h3 className="text-xs font-bold font-mono tracking-wider text-[#4F46E5] uppercase border-b border-[#F1F5F9] pb-3 mb-4 flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Corporate Account Parameters
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4">
              <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center gap-3">
                <User className="w-4 h-4 text-[#4F46E5]" />
                <div className="overflow-hidden">
                  <span className="text-[9px] text-[#94A3B8] uppercase block leading-none font-semibold">Full Name</span>
                  <span className="text-xs font-bold text-[#0F172A] block mt-1 truncate">{user?.fullName || "N/A"}</span>
                </div>
              </div>

              <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#4F46E5] flex-shrink-0" />
                <div className="overflow-hidden w-full">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] text-[#94A3B8] uppercase block leading-none font-semibold">Registered Email</span>
                    <button 
                      type="button"
                      onClick={() => setIsEmailMasked(!isEmailMasked)}
                      className="text-[9px] font-bold text-[#4F46E5] hover:underline focus:outline-none flex items-center gap-0.5 cursor-pointer select-none"
                    >
                      {isEmailMasked ? <Eye className="w-2.5 h-2.5" /> : <EyeOff className="w-2.5 h-2.5" />}
                      <span>{isEmailMasked ? "Reveal" : "Hide"}</span>
                    </button>
                  </div>
                  <span className="text-xs font-bold text-[#0F172A] block mt-1 truncate select-all">{maskEmail(user?.email)}</span>
                </div>
              </div>

              <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center gap-3">
                <Briefcase className="w-4 h-4 text-[#4F46E5]" />
                <div className="overflow-hidden">
                  <span className="text-[9px] text-[#94A3B8] uppercase block leading-none font-semibold">Allocated Role</span>
                  <span className="text-xs font-bold text-[#0F172A] block mt-1 truncate">{user?.role || "Project Analyst"}</span>
                </div>
              </div>

              <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center gap-3">
                <Sparkles className="w-4 h-4 text-[#4F46E5]" />
                <div className="overflow-hidden">
                  <span className="text-[9px] text-[#94A3B8] uppercase block leading-none font-semibold">System Clearance</span>
                  <span className="text-xs font-bold text-[#0F172A] block mt-1">L-2 Advisory Master</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3.5 pt-4 border-t border-[#F1F5F9]">
            <h4 className="text-xs font-bold text-[#475569] uppercase tracking-wider">Configure Parameters</h4>
            
            {/* Quick navigators representing user actions */}
            <div className="flex flex-col gap-2.5">
              
              <button 
                onClick={() => onNavigate("profile")}
                className="w-full p-4 hover:bg-slate-50 border border-[#E2E8F0] rounded-xl flex items-center justify-between text-left transition-all active:scale-[0.99] group select-none cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 text-[#4F46E5] rounded-lg">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#4F46E5] transition-colors">Update Profile</span>
                    <p className="text-[10px] text-[#64748B] font-medium mt-0.5">Edit full name descriptor and system designation preferences.</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:transform group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button 
                onClick={() => onNavigate("security")}
                className="w-full p-4 hover:bg-slate-50 border border-[#E2E8F0] rounded-xl flex items-center justify-between text-left transition-all active:scale-[0.99] group select-none cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 text-[#4F46E5] rounded-lg">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#4F46E5] transition-colors">Change Verification Passphrase</span>
                    <p className="text-[10px] text-[#64748B] font-medium mt-0.5">Modify database security password hashes and cryptographic keys.</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:transform group-hover:translate-x-0.5 transition-transform" />
              </button>

              {/* Terminate Session direct button */}
              <button 
                onClick={handleLogoutClick}
                className="w-full p-4 hover:bg-red-50/70 border border-red-150 rounded-xl flex items-center justify-between text-left transition-all active:scale-[0.99] group select-none cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-50 text-red-650 rounded-lg">
                    <LogOut className="w-4 h-4 text-red-500" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-red-650">Sign Out of Vault</span>
                    <p className="text-[10px] text-red-400 font-medium mt-0.5">Clear signature cookies and terminate active secure corporate sessions.</p>
                  </div>
                </div>
                <LogOut className="w-4 h-4 text-red-400 group-hover:transform group-hover:translate-x-0.5 transition-transform" />
              </button>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
