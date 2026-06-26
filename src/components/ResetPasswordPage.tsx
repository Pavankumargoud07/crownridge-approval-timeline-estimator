import React, { useState, useEffect } from "react";
import { Sparkles, Mail, Lock, Key, ArrowRight, ArrowLeft, Loader2, Info, CheckCircle, Eye, EyeOff, Check } from "lucide-react";

interface ResetPasswordPageProps {
  onNavigate: (viewName: string) => void;
  addToast: (message: string) => void;
  prefillEmail?: string;
  prefillCode?: string;
}

export default function ResetPasswordPage({ onNavigate, addToast, prefillEmail = "", prefillCode = "" }: ResetPasswordPageProps) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Sync prefills
  useEffect(() => {
    if (prefillEmail) setEmail(prefillEmail);
    if (prefillCode) setCode(prefillCode);
  }, [prefillEmail, prefillCode]);

  // Live status verification metrics
  const liveRules = {
    length: newPassword.length >= 8,
    upper: /[A-Z]/.test(newPassword),
    lower: /[a-z]/.test(newPassword),
    number: /[0-9]/.test(newPassword),
    special: /[^A-Za-z0-9]/.test(newPassword),
  };

  const getPassChangeStrength = () => {
    if (!newPassword) return { label: "Empty", score: 0, color: "bg-gray-200", text: "text-slate-400" };
    
    let score = 0;
    if (liveRules.length) score += 1;
    if (newPassword.length >= 12) score += 1;
    if (liveRules.upper) score += 1;
    if (liveRules.lower) score += 1;
    if (liveRules.number) score += 1;
    if (liveRules.special) score += 1;

    switch (score) {
      case 1:
      case 2:
        return { label: "Weak (Need upper, numbers, symbols)", score: 25, color: "bg-red-500", text: "text-red-500" };
      case 3:
      case 4:
        return { label: "Medium (Add numbers & special chars)", score: 55, color: "bg-amber-400", text: "text-amber-500" };
      case 5:
        return { label: "Strong (Highly Secure)", score: 80, color: "bg-emerald-500", text: "text-emerald-500" };
      case 6:
        return { label: "Excellent Security Level", score: 100, color: "bg-green-600", text: "text-green-600" };
      default:
        return { label: "Weak", score: 10, color: "bg-red-500", text: "text-red-500" };
    }
  };

  const strength = getPassChangeStrength();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Initial checks
    if (!email || !code || !newPassword) {
      setError("Please fill in email, verification pin and password.");
      return;
    }
    if (!liveRules.length) {
      setError("Password must contain at least 8 characters.");
      return;
    }
    if (!liveRules.upper || !liveRules.lower || !liveRules.number || !liveRules.special) {
      setError("Password must contain an uppercase letter, lowercase letter, number, and special character.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Confirmation password does not match original.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, newPassword })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Reset failed. The bypass pin might have expired.");
      }

      setIsSuccess(true);
      addToast("Password changed successfully. Proceeding back to credentials portal.");
      setTimeout(() => {
        onNavigate("login");
      }, 2000);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to finalize password change.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="reset-password-container" className="min-h-screen bg-[#FAFAFC] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans antialiased text-[#0F172A] selection:bg-indigo-100">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        
        {/* Brand visual header */}
        <div className="flex flex-col items-center">
          <div onClick={() => onNavigate("landing")} className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition-opacity">
            <div className="w-10 h-10 rounded-xl bg-[#4F46E5] flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5.5 h-5.5" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-[#0F172A]">Crownridge</span>
              <span className="block text-[10px] text-[#4F46E5] font-mono tracking-widest uppercase font-bold -mt-1">Advisory Group</span>
            </div>
          </div>
          
          <h2 className="mt-6 text-center text-xl font-extrabold tracking-tight text-[#0F172A]">
            Reset Audit Credentials
          </h2>
          <p className="mt-2 text-center text-xs text-[#64748B] font-medium">
            Configure secure 256-bit passphrase tokens.
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 border border-[#E2E8F0] shadow-xl rounded-2xl sm:px-10">
          
          {error && (
            <div 
              id="reset-error-alert" 
              className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-750 text-xs font-semibold leading-relaxed flex items-start gap-2.5"
            >
              <Info className="w-4 h-4 mt-0.5 text-red-500 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isSuccess ? (
            <div id="reset-success-block" className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-850 text-xs text-center flex flex-col items-center gap-3">
              <CheckCircle className="w-10 h-10 text-emerald-600" />
              <span className="font-bold text-sm">Credentials Synchronized</span>
              <p className="font-semibold leading-relaxed">
                Your passphrase has been updated in our database. Redirecting you to the authentication portal...
              </p>
            </div>
          ) : (
            <form id="reset-form" className="space-y-4" onSubmit={handleSubmit}>
              
              {/* Email field */}
              <div className="flex flex-col gap-1">
                <label htmlFor="reset-email" className="text-xs font-bold text-[#475569]">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="reset-email"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 pr-3.5 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] rounded-xl text-xs font-semibold focus:outline-none focus:ring-0 transition-all placeholder-[#94A3B8]"
                    placeholder="Ken.Vance@crownridge.com"
                  />
                </div>
              </div>

              {/* Pin Code field */}
              <div className="flex flex-col gap-1">
                <label htmlFor="reset-code" className="text-xs font-bold text-[#475569]">
                  Bypass PIN / Security Code
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                    <Key className="w-4 h-4" />
                  </div>
                  <input
                    id="reset-code"
                    required
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="pl-10 pr-3.5 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] rounded-xl text-xs font-mono font-bold tracking-wider focus:outline-none focus:ring-0 transition-all placeholder-[#94A3B8]"
                    placeholder="RESET-XXXXXX"
                  />
                </div>
              </div>

              {/* Password field */}
              <div className="flex flex-col gap-1">
                <label htmlFor="reset-password" className="text-xs font-bold text-[#475569]">
                  New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                    <Lock className="w-4 h-4 text-[#94A3B8]" />
                  </div>
                  <input
                    id="reset-password"
                    required
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="pl-10 pr-10 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] rounded-xl text-xs font-semibold focus:outline-none focus:ring-0 transition-all placeholder-[#94A3B8]"
                    placeholder="At least 8 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#94A3B8] hover:text-[#4F46E5] transition-colors bg-transparent border-0 cursor-pointer text-xs"
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>

                {newPassword && (
                  <div className="mt-2.5 p-3.5 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
                    <div className="flex justify-between items-center text-[10px] mb-1">
                      <span className="text-[#64748B] font-bold">Entropy Score:</span>
                      <span className={`font-extrabold ${strength.text}`}>{strength.label}</span>
                    </div>
                    <div className="w-full bg-[#E2E8F0] rounded-full h-1 overflow-hidden">
                      <div 
                        className={`h-1 transition-all duration-305 ${strength.color}`}
                        style={{ width: `${strength.score}%` }}
                      />
                    </div>

                    {/* Criteria checklist */}
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 pt-1.5 border-t border-slate-100">
                      <div className="flex items-center gap-1.5 text-[10px] select-none">
                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${liveRules.length ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-slate-100/80 text-slate-400 border border-slate-200"}`}>
                          <Check className="w-2.5 h-2.5 font-bold" />
                        </div>
                        <span className={`font-semibold ${liveRules.length ? "text-emerald-700" : "text-slate-400"}`}>8+ Characters</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-[10px] select-none">
                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${liveRules.upper ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-slate-100/80 text-slate-400 border border-slate-200"}`}>
                          <Check className="w-2.5 h-2.5 font-bold" />
                        </div>
                        <span className={`font-semibold ${liveRules.upper ? "text-emerald-700" : "text-slate-400"}`}>Uppercase Letter</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-[10px] select-none">
                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${liveRules.lower ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-slate-100/80 text-slate-400 border border-slate-200"}`}>
                          <Check className="w-2.5 h-2.5 font-bold" />
                        </div>
                        <span className={`font-semibold ${liveRules.lower ? "text-emerald-700" : "text-slate-400"}`}>Lowercase Letter</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-[10px] select-none">
                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${liveRules.number ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-slate-100/80 text-slate-400 border border-slate-200"}`}>
                          <Check className="w-2.5 h-2.5 font-bold" />
                        </div>
                        <span className={`font-semibold ${liveRules.number ? "text-emerald-700" : "text-slate-400"}`}>Has Number</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-[10px] select-none col-span-2">
                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${liveRules.special ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-slate-100/80 text-slate-400 border border-slate-200"}`}>
                          <Check className="w-2.5 h-2.5 font-bold" />
                        </div>
                        <span className={`font-semibold ${liveRules.special ? "text-emerald-700" : "text-slate-400"}`}>Special Character (symbol)</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm password field */}
              <div className="flex flex-col gap-1">
                <label htmlFor="reset-pw-confirm" className="text-xs font-bold text-[#475569]">
                  Confirm New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                    <Lock className="w-4 h-4 text-[#94A3B8]" />
                  </div>
                  <input
                    id="reset-pw-confirm"
                    required
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10 pr-10 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] rounded-xl text-xs font-semibold focus:outline-none focus:ring-0 transition-all placeholder-[#94A3B8]"
                    placeholder="Confirm matching"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#94A3B8] hover:text-[#4F46E5] transition-colors bg-transparent border-0 cursor-pointer text-xs"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>

                {confirmPassword && (
                  <div className="mt-1 flex items-center gap-1 select-none">
                    {confirmPassword === newPassword ? (
                      <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1.5 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                        <Check className="w-3 h-3 text-emerald-600" /> Passwords Match
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1.5 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                        Passwords do not match yet
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Submit button */}
              <div className="pt-2">
                <button
                  id="reset-submit-btn"
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 flex justify-center items-center gap-2 px-4 py-2 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-[0.98] disabled:opacity-50 select-none cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Updating Database Node...</span>
                    </>
                  ) : (
                    <>
                      <span>Update Credentials</span>
                      <ArrowRight className="w-3.5 h-3.5 text-indigo-300" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Prompt/Redirect footer */}
          <div className="mt-6 pt-5 border-t border-[#F1F5F9] text-center select-none">
            <button
              onClick={() => onNavigate("login")}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#64748B] hover:text-[#0F172A] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Login</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
