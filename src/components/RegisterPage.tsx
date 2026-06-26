import React, { useState } from "react";
import { Sparkles, ShieldCheck, Mail, Lock, User as UserIcon, ArrowRight, Loader2, Info, CheckCircle, Eye, EyeOff, Check } from "lucide-react";

interface RegisterPageProps {
  onNavigate: (viewName: string) => void;
  onRegisterSuccess: (user: any, token: string) => void;
  addToast: (message: string) => void;
}

export default function RegisterPage({ onNavigate, onRegisterSuccess, addToast }: RegisterPageProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("Project Analyst");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Live rules status metrics
  const liveRules = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const getPassChangeStrength = () => {
    if (!password) return { label: "Empty", score: 0, color: "bg-gray-200", text: "text-slate-400" };
    
    let score = 0;
    if (liveRules.length) score += 1;
    if (password.length >= 12) score += 1;
    if (liveRules.upper) score += 1;
    if (liveRules.lower) score += 1;
    if (liveRules.number) score += 1;
    if (liveRules.special) score += 1;

    switch (score) {
      case 1:
      case 2:
        return { label: "Weak (Need upper, lower, number, symbol)", score: 25, color: "bg-red-500", text: "text-red-500" };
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

    // Initial validations
    if (!liveRules.length) {
      setError("Password must contain at least 8 characters.");
      return;
    }
    if (!liveRules.upper || !liveRules.lower || !liveRules.number || !liveRules.special) {
      setError("Password must contain an uppercase letter, lowercase letter, number, and special character.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Confirmation password does not match original.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, fullName, role })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to complete registration. Please ensure your inputs are correct.");
      }

      addToast("Compliance workspace created. Session authorized successfully.");
      onRegisterSuccess(data.user, data.token);

    } catch (err: any) {
      console.error("Registration client error:", err);
      setError(err.message || "Unable to process your registration request at this time.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="register-container" className="min-h-screen bg-[#FAFAFC] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans antialiased text-[#0F172A] selection:bg-indigo-100">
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
          
          <h2 className="mt-5 text-center text-xl font-extrabold tracking-tight text-[#0F172A] max-w-sm">
            Create Compliance Workspace
          </h2>
          <p className="mt-1 text-center text-xs text-[#64748B] font-medium">
            Register your consulting persona to save simulations.
          </p>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-6 px-4 border border-[#E2E8F0] shadow-xl rounded-2xl sm:px-10">
          
          {error && (
            <div 
              id="register-error-alert" 
              className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold leading-relaxed flex items-start gap-2.5"
            >
              <Info className="w-4 h-4 mt-0.5 text-red-500 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form id="register-form" className="space-y-4" onSubmit={handleSubmit}>
            
            {/* Full name field */}
            <div className="flex flex-col gap-1">
              <label htmlFor="reg-fullname" className="text-xs font-bold text-[#475569]">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  id="reg-fullname"
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="pl-10 pr-3.5 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] rounded-xl text-xs font-semibold focus:outline-none focus:ring-0 transition-all placeholder-[#94A3B8]"
                  placeholder="e.g. Kenneth Vance"
                />
              </div>
            </div>

            {/* Email field */}
            <div className="flex flex-col gap-1">
              <label htmlFor="reg-email" className="text-xs font-bold text-[#475569]">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="reg-email"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 pr-3.5 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] rounded-xl text-xs font-semibold focus:outline-none focus:ring-0 transition-all placeholder-[#94A3B8]"
                  placeholder="name@crownridge.com"
                />
              </div>
            </div>

            {/* Role dropdown */}
            <div className="flex flex-col gap-1">
              <label htmlFor="reg-role" className="text-xs font-bold text-[#475569]">
                Assigned Designation
              </label>
              <select
                id="reg-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="px-3.5 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] text-xs font-semibold focus:outline-none transition-all rounded-xl cursor-pointer"
              >
                <option value="Project Analyst">Project Analyst (Default Team Clearance)</option>
                <option value="Infrastructure Planner">Infrastructure Planner</option>
                <option value="Administrator">Administrator (Audit Clearance Level)</option>
                <option value="Regulatory Consultant">Regulatory Consultant</option>
              </select>
            </div>

            {/* Password field */}
            <div className="flex flex-col gap-1">
              <label htmlFor="reg-password" className="text-xs font-bold text-[#475569]">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="reg-password"
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] rounded-xl text-xs font-semibold focus:outline-none focus:ring-0 transition-all placeholder-[#94A3B8]"
                  placeholder="At least 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#94A3B8] hover:text-[#4F46E5] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>

              {password && (
                <div className="mt-2.5 p-3.5 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
                  <div className="flex justify-between items-center text-[10px] mb-1">
                    <span className="text-[#64748B] font-bold">Strength Metric:</span>
                    <span className={`font-extrabold ${strength.text}`}>{strength.label}</span>
                  </div>
                  <div className="w-full bg-[#E2E8F0] rounded-full h-1 overflow-hidden">
                    <div 
                      className={`h-1 transition-all duration-305 ${strength.color}`}
                      style={{ width: `${strength.score}%` }}
                    />
                  </div>

                  {/* Criteria grid */}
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
              <label htmlFor="reg-pw-confirm" className="text-xs font-bold text-[#475569]">
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="reg-pw-confirm"
                  required
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pl-10 pr-10 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] rounded-xl text-xs font-semibold focus:outline-none focus:ring-0 transition-all placeholder-[#94A3B8]"
                  placeholder="Mismatches will block submit"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#94A3B8] hover:text-[#4F46E5] transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>

              {confirmPassword && (
                <div className="mt-1 flex items-center gap-1 select-none">
                  {confirmPassword === password ? (
                    <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1.5 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                      <Check className="w-3 h-3 text-emerald-600" /> Confirm Passwords Match
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1.5 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                       Mismatched (does not match original)
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Submit button */}
            <div className="pt-2">
              <button
                id="register-submit-btn"
                type="submit"
                disabled={isLoading}
                className="w-full h-11 flex justify-center items-center gap-2 px-4 py-2 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-[0.98] disabled:opacity-50 select-none cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Spinning Up Audit Environment...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Create Free Account</span>
                    <ArrowRight className="w-3.5 h-3.5 text-indigo-300" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Prompt/Redirect footer */}
          <div className="mt-5 pt-5 border-t border-[#F1F5F9] text-center select-none">
            <span className="text-xs text-[#64748B] font-medium">Already registered at Crownridge?</span>{" "}
            <button
              onClick={() => onNavigate("login")}
              className="text-xs font-bold text-[#4F46E5] hover:text-[#4338CA] transition-colors"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
