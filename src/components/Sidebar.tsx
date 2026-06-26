import { useState, useEffect } from "react";
import { 
  ClipboardList, 
  Clock, 
  BarChart3, 
  LayoutGrid, 
  MessageSquare, 
  FileText, 
  Sparkles, 
  ArrowLeft, 
  LogOut,
  X,
  User as UserIcon,
  Settings,
  ShieldCheck,
  HelpCircle,
  ChevronUp,
  ChevronDown
} from "lucide-react";
import { User } from "../types";

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  hasCurrentResult: boolean;
  user: User | null;
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
  onUpdateUser: (updatedUser: User) => void;
}

export default function Sidebar({ 
  currentView, 
  onNavigate, 
  hasCurrentResult, 
  user, 
  onLogout,
  isOpen,
  onClose,
  onUpdateUser
}: SidebarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<"profile" | "account" | "security" | "help" | null>(null);

  // Form edit states
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState("");

  // Change password form states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [changePassError, setChangePassError] = useState<string | null>(null);
  const [changePassSuccess, setChangePassSuccess] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const resetPasswordFields = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    setChangePassError(null);
    setChangePassSuccess(false);
  };

  const getPassChangeStrength = () => {
    if (!newPassword) return { label: "Empty", score: 0, color: "bg-gray-200", text: "text-slate-400" };
    
    let score = 0;
    if (newPassword.length >= 8) score += 1;
    if (newPassword.length >= 12) score += 1;
    if (/[A-Z]/.test(newPassword)) score += 1;
    if (/[a-z]/.test(newPassword)) score += 1;
    if (/[0-9]/.test(newPassword)) score += 1;
    if (/[^A-Za-z0-9]/.test(newPassword)) score += 1;

    switch (score) {
      case 1:
      case 2:
        return { label: "Weak (Needs mix of lowercase, uppercase, number, & special characters)", score: 25, color: "bg-red-500", text: "text-red-500" };
      case 3:
      case 4:
        return { label: "Medium (Add numbers and special characters)", score: 55, color: "bg-amber-400", text: "text-amber-500" };
      case 5:
        return { label: "Strong (Highly Secure)", score: 80, color: "bg-green-400", text: "text-green-500" };
      case 6:
        return { label: "Excellent Security Level", score: 100, color: "bg-green-600", text: "text-green-600" };
      default:
        return { label: "Weak", score: 10, color: "bg-red-500", text: "text-red-500" };
    }
  };

  const changePassStrength = getPassChangeStrength();

  const handlePasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangePassError(null);
    setChangePassSuccess(false);

    if (newPassword.length < 8) {
      setChangePassError("New password must be at least 8 characters long.");
      return;
    }
    if (!/[A-Z]/.test(newPassword)) {
      setChangePassError("New password must include at least one uppercase letter (A-Z).");
      return;
    }
    if (!/[a-z]/.test(newPassword)) {
      setChangePassError("New password must include at least one lowercase letter (a-z).");
      return;
    }
    if (!/[0-9]/.test(newPassword)) {
      setChangePassError("New password must include at least one number (0-9).");
      return;
    }
    if (!/[^A-Za-z0-9]/.test(newPassword)) {
      setChangePassError("New password must include at least one special character.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setChangePassError("New passwords do not match.");
      return;
    }

    setIsSavingPassword(true);
    try {
      const activeToken = localStorage.getItem("crownridge_auth_token") || localStorage.getItem("crownridge_jwt");
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeToken}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to change password.");
      }

      setChangePassSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setTimeout(() => {
        setActiveModal(null);
        resetPasswordFields();
      }, 1500);

    } catch (err: any) {
      console.error(err);
      setChangePassError(err.message || "Incorrect current password or server authentication failed.");
    } finally {
      setIsSavingPassword(false);
    }
  };

  useEffect(() => {
    if (user) {
      setEditName(user.fullName);
      setEditRole(user.role || "Project Analyst");
    }
    resetPasswordFields();
  }, [activeModal, user]);

  const menuItems = [
    { id: "estimator", label: "Estimator", icon: ClipboardList },
    ...(hasCurrentResult ? [{ id: "results", label: "Analysis", icon: FileText }] : []),
    { id: "history", label: "History", icon: Clock },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "templates", label: "Templates", icon: LayoutGrid },
    { id: "feedback", label: "Feedback", icon: MessageSquare },
  ];

  const getInitials = (name: string) => {
    if (!name) return "JD";
    const parts = name.trim().split(/\s+/);
    if (parts.length > 1) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return parts[0][0].toUpperCase();
  };

  const handleItemClick = (id: string) => {
    onNavigate(id);
    onClose();
  };

  return (
    <>
      <aside 
        id="app-sidebar" 
        className={`fixed top-0 left-0 h-screen w-64 bg-white border-r border-[#E2E8F0] flex flex-col justify-between py-6 text-[#64748B] z-50 font-sans transition-transform duration-350 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex flex-col gap-8 px-6">
          {/* Brand Header */}
          <div className="flex items-center justify-between">
            <div 
              onClick={() => handleItemClick("landing")} 
              className="flex items-center gap-3 cursor-pointer group transition-all"
            >
              <div className="w-9 h-9 rounded-lg bg-[#4F46E5] flex items-center justify-center p-2 text-white shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-[#0F172A] font-sans">Crownridge</h1>
                <span className="text-[9px] text-[#4F46E5] font-mono tracking-wider uppercase font-semibold block -mt-0.5">Regulatory AI</span>
              </div>
            </div>
            
            <button 
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
              title="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Back Link to Home */}
          <button
            onClick={() => handleItemClick("landing")}
            className="flex items-center gap-2 text-xs font-semibold text-[#64748B] hover:text-[#0F172A] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Portal
          </button>

          {/* Navigation Menu */}
          <nav className="flex flex-col gap-1">
            {menuItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  id={`sidebar-nav-${item.id}`}
                  onClick={() => handleItemClick(item.id)}
                  className={`relative flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all group cursor-pointer ${
                    isActive 
                      ? "bg-[#F1F5F9] text-[#0F172A] font-bold" 
                      : "hover:bg-[#F8FAFC] hover:text-[#0F172A] text-[#64748B]"
                  }`}
                >
                  {/* Purple Active Pill on the left */}
                  {isActive && (
                    <div className="absolute left-0 top-2.5 bottom-2.5 w-1 bg-[#4F46E5] rounded-r-md" />
                  )}
                  
                  <IconComponent className={`w-4 h-4 transition-transform group-hover:scale-102 ${
                    isActive ? "text-[#4F46E5]" : "text-[#94A3B8] group-hover:text-[#64748B]"
                  }`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Information with dropdown at bottom */}
        <div className="px-6 relative">
          {/* Dropdown Menu Popup (absolutely positioned above the card) */}
          {dropdownOpen && (
            <div 
              id="profile-dropdown-menu"
              className="absolute bottom-16 left-6 right-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl p-2 z-50 flex flex-col gap-1 font-sans mb-2"
            >
              <div className="px-3 py-2.5 border-b border-[#F1F5F9] select-none">
                <h5 className="text-[9px] font-mono font-bold tracking-wider text-[#4F46E5] uppercase">Officer Account</h5>
                <p className="text-xs font-bold text-[#0F172A] truncate mt-0.5">{user?.fullName || "Guest Officer"}</p>
                <p className="text-[10px] text-[#64748B] truncate font-medium mt-0.5">{user?.role || "Project Analyst"}</p>
              </div>
              
              <button
                onClick={() => { onNavigate("profile"); setDropdownOpen(false); onClose(); }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] flex items-center gap-2.5 transition-all cursor-pointer"
              >
                <UserIcon className="w-4 h-4 text-[#94A3B8]" />
                My Profile
              </button>
              
              <button
                onClick={() => { onNavigate("settings"); setDropdownOpen(false); onClose(); }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] flex items-center gap-2.5 transition-all cursor-pointer"
              >
                <Settings className="w-4 h-4 text-[#94A3B8]" />
                Account Settings
              </button>

              <button
                onClick={() => { setShowLogoutConfirm(true); setDropdownOpen(false); onClose(); }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-red-650 hover:bg-red-50 flex items-center gap-2.5 transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-red-500" />
                Sign Out
              </button>
            </div>
          )}

          {/* Profile Card Trigger Button */}
          <div 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] shadow-xs cursor-pointer select-none transition-all group"
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-[#E0E7FF] border border-[#C7D2FE] flex items-center justify-center text-[#4F46E5] font-bold text-xs flex-shrink-0">
                {user ? getInitials(user.fullName) : "JD"}
              </div>
              <div className="overflow-hidden select-none">
                <h4 className="text-xs font-bold text-[#0F172A] truncate leading-tight group-hover:text-[#4F46E5] transition-colors">
                  {user ? user.fullName : "Guest Officer"}
                </h4>
                <span className="text-[9px] text-[#64748B] font-semibold truncate block mt-0.5">
                  {user?.role || "Project Analyst"}
                </span>
              </div>
            </div>
            <div className="text-[#94A3B8] group-hover:text-[#64748B] transition-colors flex-shrink-0">
              {dropdownOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </div>
          </div>
        </div>
      </aside>

      {/* Active Modals Manager */}
      {activeModal && (
        <div 
          className="fixed inset-0 bg-black/50 z-55 flex items-center justify-center p-4 backdrop-blur-xs cursor-default"
          onClick={() => setActiveModal(null)}
        >
          {/* Modal Container */}
          <div 
            className="w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden font-sans text-[#0F172A] animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-[#F1F5F9] flex items-center justify-between bg-[#F8FAFC]">
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  {activeModal === "profile" && "Officer Profile Information"}
                  {activeModal === "account" && "Account Settings & Designation"}
                  {activeModal === "security" && "Session Integrity & Security"}
                  {activeModal === "help" && "Support & Regulatory Helpdesk"}
                </h3>
                <p className="text-[10px] text-[#64748B] font-medium mt-0.5">
                  {activeModal === "profile" && "Registered identity parameters under Crownridge statute."}
                  {activeModal === "account" && "Configure operational name and system clearance."}
                  {activeModal === "security" && "Cryptographic JWT session keys & verification state."}
                  {activeModal === "help" && "Enterprise support channels & system diagnostics."}
                </p>
              </div>
              <button 
                onClick={() => setActiveModal(null)}
                className="p-1 px-1.5 rounded-lg border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-white transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              
              {/* Profile Modal Body */}
              {activeModal === "profile" && user && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-4 pb-4 border-b border-[#F1F5F9]">
                    <div className="w-12 h-12 rounded-full bg-[#E0E7FF] border-2 border-[#C7D2FE] flex items-center justify-center text-[#4F46E5] font-extrabold text-base">
                      {getInitials(user.fullName)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#0F172A]">{user.fullName}</h4>
                      <p className="text-xs text-[#4F46E5] font-semibold">{user.role || "Project Analyst"}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-xs">
                    <div>
                      <span className="text-[9px] font-mono text-[#94A3B8] block uppercase">Email Address</span>
                      <span className="font-semibold text-[#334155] break-all">{user.email}</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-[#94A3B8] block uppercase">System Access</span>
                      <span className="font-semibold text-[#10B981] flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                        Authorized
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-[#94A3B8] block uppercase">Clearance Rank</span>
                      <span className="font-semibold text-[#334155]">L-2 Reviewer</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-[#94A3B8] block uppercase">Operational Node</span>
                      <span className="font-mono text-[#64748B] text-[10px]">CR-IND-3000</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 p-3 bg-slate-50 border border-slate-100 rounded-xl text-[10px] text-slate-500 font-mono leading-relaxed">
                    Clearance Scope: <span className="opacity-70 truncate block">Simulated Local Workspace Workspace Node (Offline Prototype Mode)</span>
                  </div>
                </div>
              )}

              {/* Account Settings Modal Body */}
              {activeModal === "account" && user && (
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!editName.trim()) return;
                    onUpdateUser({
                      ...user,
                      fullName: editName,
                      role: editRole
                    });
                    setActiveModal(null);
                  }}
                  className="flex flex-col gap-4"
                >
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-[#334155]">Full Name / Corporate Alias</label>
                    <input 
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] focus:border-[#4F46E5] text-xs font-semibold focus:outline-none transition-all placeholder-[#94A3B8] bg-[#FAFAFC]"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-[#334155]">Assigned Regulatory Designation</label>
                    <select
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value)}
                      className="px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] focus:border-[#4F46E5] text-xs font-semibold focus:outline-none transition-all bg-[#FAFAFC]"
                    >
                      <option value="Project Analyst">Project Analyst</option>
                      <option value="Infrastructure Planner">Infrastructure Planner</option>
                      <option value="Administrator">Administrator</option>
                      <option value="Regulatory Consultant">Regulatory Consultant</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-[#F1F5F9] mt-2 justify-end">
                    <button 
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="px-4 py-2 text-xs font-bold text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="px-4 py-2 text-xs font-bold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-xl transition-all cursor-pointer shadow-sm active:scale-98"
                    >
                      Save Settings
                    </button>
                  </div>
                </form>
              )}

              {/* Security Settings Modal Body */}
              {activeModal === "security" && (
                <div className="flex flex-col gap-4 max-h-[360px] overflow-y-auto pr-1">
                  <div className="p-3 bg-indigo-50 border border-indigo-100 text-indigo-850 rounded-xl flex items-start gap-2 text-xs">
                    <ShieldCheck className="w-4 h-4 text-[#4F46E5] flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block text-xs">Cryptographic Session Protected</span>
                      Your session is guarded with 256-bit signature. Reset your access password below.
                    </div>
                  </div>

                  {/* Password Modification Form */}
                  <form onSubmit={handlePasswordChangeSubmit} className="space-y-4 border-t border-[#F1F5F9] pt-3">
                    {changePassError && (
                      <div className="p-3 bg-red-50 border border-red-200 text-red-750 font-bold text-[10px] rounded-xl">
                        {changePassError}
                      </div>
                    )}
                    {changePassSuccess && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-850 font-bold text-[10px] rounded-xl flex items-center gap-1.5 animate-pulse">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping" />
                        Credentials changed successfully. Resetting modal...
                      </div>
                    )}

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider">Current Password</label>
                      <input 
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] focus:border-[#4F46E5] text-xs font-semibold focus:outline-none transition-all placeholder-[#94A3B8] bg-[#FAFAFC]"
                        placeholder="••••••••"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider">New Password</label>
                      <input 
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] focus:border-[#4F46E5] text-xs font-semibold focus:outline-none transition-all placeholder-[#94A3B8] bg-[#FAFAFC]"
                        placeholder="••••••••"
                      />
                      {newPassword && (
                        <div className="mt-1 pb-1">
                          <div className="flex justify-between items-center text-[10px] mb-1">
                            <span className="text-[#64748B] font-bold">Password Level:</span>
                            <span className={`font-extrabold ${changePassStrength.text}`}>{changePassStrength.label}</span>
                          </div>
                          <div className="w-full bg-[#F1F5F9] rounded-full h-1 overflow-hidden">
                            <div 
                              className={`h-1 transition-all duration-300 ${changePassStrength.color}`}
                              style={{ width: `${changePassStrength.score}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider">Confirm New Password</label>
                      <input 
                        type="password"
                        required
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        className="px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] focus:border-[#4F46E5] text-xs font-semibold focus:outline-none transition-all placeholder-[#94A3B8] bg-[#FAFAFC]"
                        placeholder="••••••••"
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-3 border-t border-[#F1F5F9] mt-2 justify-end">
                      <button 
                        type="button"
                        onClick={() => {
                          setActiveModal(null);
                          resetPasswordFields();
                        }}
                        className="px-4 py-2 text-xs font-bold text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        disabled={isSavingPassword}
                        className="px-4 py-2 text-xs font-bold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-xl transition-all cursor-pointer shadow-sm active:scale-98 disabled:opacity-50"
                      >
                        {isSavingPassword ? "Updating..." : "Update Password"}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Help & Support Modal Body */}
              {activeModal === "help" && (
                <div className="flex flex-col gap-4 text-xs">
                  <div className="p-4 bg-indigo-50 border border-indigo-100 text-indigo-850 rounded-xl">
                    <span className="font-bold block text-xs">Crownridge Advisory Suite Support</span>
                    <span className="block text-[10px] text-indigo-700 font-medium mt-0.5">Automated assessment assistance is fully integrated via our standard regulatory feedback pipeline.</span>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div>
                      <span className="font-bold text-[#334155] block">Direct Escalation Lines</span>
                      <p className="text-xs text-[#64748B] mt-1">For expedited filings and direct advice regarding statutory board rules, contact us:</p>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-[#4F46E5] font-semibold mt-1.5">
                        <li>Vetting desk: <span className="underline select-text">support@crownridge-advisory.com</span></li>
                        <li>Escalations: <span className="underline select-text">regulatory-pipelines-alert@crownridge.com</span></li>
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-[#F1F5F9]">
                      <span className="font-bold text-[#334155] block">Diagnostic Reference Code</span>
                      <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-[10px] font-mono text-[#64748B] mt-1 max-h-16 overflow-y-auto">
                        Node ID: SRV-3000-RUN-STABLE<br />
                        Service Latency: 42ms<br />
                        Environment ID: production
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 flex justify-end">
                    <button 
                      onClick={() => setActiveModal(null)}
                      className="px-4 py-2 text-xs font-bold text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Dialog */}
      {showLogoutConfirm && (
        <div 
          className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-xs cursor-default animate-fade-in"
          onClick={() => setShowLogoutConfirm(false)}
        >
          <div 
            className="w-full max-w-sm bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl p-6 font-sans text-[#0F172A] animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-bold text-[#0F172A]">Sign Out?</h3>
            <p className="text-xs text-[#64748B] font-medium mt-1.5 leading-relaxed">
              Are you sure you want to sign out?
            </p>
            <div className="flex items-center gap-3 mt-5 justify-end">
              <button 
                onClick={() => setShowLogoutConfirm(false)}
                className="px-4 py-2 text-xs font-bold text-[#64748B] hover:text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  setShowLogoutConfirm(false);
                  onLogout();
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-750 rounded-xl transition-all shadow-sm cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
