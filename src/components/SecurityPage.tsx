import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, 
  Lock, 
  Eye, 
  EyeOff, 
  Loader2, 
  Info, 
  CheckCircle, 
  Calendar, 
  Clock, 
  Activity, 
  KeyRound
} from "lucide-react";

interface SecurityPageProps {
  user: any;
  token: string | null;
  addToast: (message: string) => void;
  onRefreshUser?: () => void;
}

export default function SecurityPage({ user, token, addToast, onRefreshUser }: SecurityPageProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Show/hide eye overrides
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const getPassStrength = () => {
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
        return { label: "Weak (Need upper, lower, numbers, symbols)", score: 25, color: "bg-red-500", text: "text-red-500" };
      case 3:
      case 4:
        return { label: "Medium (Add numbers & special chars)", score: 55, color: "bg-amber-400", text: "text-amber-500" };
      case 5:
        return { label: "Strong (Highly Secure)", score: 80, color: "bg-green-400", text: "text-green-500" };
      case 6:
        return { label: "Excellent Security Level", score: 100, color: "bg-emerald-550", text: "text-emerald-600" };
      default:
        return { label: "Weak", score: 10, color: "bg-red-500", text: "text-red-500" };
    }
  };

  const strength = getPassStrength();

  const handlePasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[^A-Za-z0-9]/.test(newPassword)) {
      setError("New password must include at least one uppercase, lowercase, number, and special character.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Incorrect current password validation failed.");
      }

      setSuccess(true);
      addToast("Password settings changed successfully.");
      
      // Clean up fields
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // Notify App level to update state and update audit ledger
      if (onRefreshUser) {
        onRefreshUser();
      }

      setTimeout(() => {
        setSuccess(false);
      }, 3500);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Credential modification rejected by system.");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateInput: any) => {
    if (!dateInput) return "None Recorded";
    const d = new Date(dateInput);
    return d.toLocaleString(undefined, { 
      year: "numeric", 
      month: "short", 
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  };

  const formatSecurityDate = (dateInput: any) => {
    if (!dateInput) return "None Recorded";
    const d = new Date(dateInput);
    const day = d.getDate();
    const month = d.toLocaleString("en-US", { month: "long" });
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  };

  return (
    <div id="security-view-wrapper" className="p-4 md:p-8 max-w-4xl mx-auto font-sans text-[#0F172A] selection:bg-indigo-100 flex flex-col gap-6">
      
      {/* Title section */}
      <div>
        <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-[#0F172A]">Security Settings</h1>
        <p className="text-xs text-[#64748B] font-medium mt-1">
          Monitor access logs, review security metadata, and update credentials.
        </p>
      </div>

      {/* Security Status Indicators Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="bg-white border border-[#E2E8F0] shadow-xs rounded-2xl p-5 flex items-start gap-4">
          <div className="p-3 bg-indigo-50 text-[#4F46E5] rounded-xl">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">Last Login</span>
            <span className="text-xs font-extrabold text-[#0F172A] block mt-1">
              {formatSecurityDate(user?.lastLogin)}
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] shadow-xs rounded-2xl p-5 flex items-start gap-4">
          <div className="p-3 bg-indigo-50 text-[#4F46E5] rounded-xl">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">Account Creation Date</span>
            <span className="text-xs font-extrabold text-[#0F172A] block mt-1">
              {formatSecurityDate(user?.createdAt)}
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] shadow-xs rounded-2xl p-5 flex items-start gap-4">
          <div className="p-3 bg-indigo-50 text-[#4F46E5] rounded-xl">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">Password Last Updated</span>
            <span className="text-xs font-extrabold text-[#0F172A] block mt-1">
              {formatSecurityDate(user?.passwordLastUpdated)}
            </span>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Help Panel on left */}
        <div className="lg:col-span-1 bg-white border border-[#E2E8F0] shadow-xs rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#10B981]" />
              <span className="text-xs font-bold text-[#0F172A] uppercase font-mono">System Integrity</span>
            </div>
            <p className="text-xs text-[#64748B] font-medium leading-relaxed">
              Your access credentials are encrypted using secure bcryptjs server hashing. We recommend rotating passwords every 90 days.
            </p>
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-2 mt-2">
              <span className="text-[10px] text-[#334155] font-bold block">Password Policies:</span>
              <ul className="text-[10px] text-[#64748B] font-semibold space-y-1 pl-4 list-disc">
                <li>Minimum 8 characters</li>
                <li>At least 1 uppercase letter</li>
                <li>At least 1 lowercase letter</li>
                <li>At least 1 digit (0-9)</li>
                <li>At least 1 special character</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Change Password Panel on right */}
        <div className="lg:col-span-2 bg-white border border-[#E2E8F0] shadow-sm rounded-2xl p-6 md:p-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#4F46E5]" />
              <h3 className="text-sm font-bold text-[#0F172A]">Update Security Passphrase</h3>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-750 text-xs font-semibold leading-relaxed flex items-start gap-2.5">
                <Info className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold leading-relaxed flex items-start gap-2.5">
                <CheckCircle className="w-4.5 h-4.5 text-emerald-600 flex-shrink-0 mt-0.5 animate-pulse" />
                <span>Passphrase updated successfully. Credentials synced inside secure vaults.</span>
              </div>
            )}

            <form onSubmit={handlePasswordChangeSubmit} className="space-y-4">
              
              {/* Current Password Field */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#475569]">Current Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input 
                    required
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="pl-10 pr-10 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] text-xs font-semibold focus:outline-none transition-all rounded-xl placeholder-[#94A3B8]"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#94A3B8] hover:text-[#4F46E5] transition-colors"
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* New Password Field */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#475569]">New Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input 
                    required
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="pl-10 pr-10 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] text-xs font-semibold focus:outline-none transition-all rounded-xl placeholder-[#94A3B8]"
                    placeholder="Minimum 8 complex characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#94A3B8] hover:text-[#4F46E5] transition-colors"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {newPassword && (
                  <div className="mt-1.5 pb-1 select-none">
                    <div className="flex justify-between items-center text-[10px] mb-1">
                      <span className="text-[#64748B] font-bold">Password Entropy:</span>
                      <span className={`font-extrabold ${strength.text}`}>{strength.label}</span>
                    </div>
                    <div className="w-full bg-[#F1F5F9] rounded-full h-1 overflow-hidden">
                      <div 
                        className={`h-1 transition-all duration-305 ${strength.color}`}
                        style={{ width: `${strength.score}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password Field */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#475569]">Confirm New Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input 
                    required
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10 pr-10 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] text-xs font-semibold focus:outline-none transition-all rounded-xl placeholder-[#94A3B8]"
                    placeholder="Must match newly configured password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#94A3B8] hover:text-[#4F46E5] transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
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
                      <span>Saving Credentials...</span>
                    </>
                  ) : (
                    <>
                      <span>Update Password</span>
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
