import React, { useState } from "react";
import { Sparkles, Mail, ArrowLeft, ArrowRight, Loader2, Info, CheckCircle } from "lucide-react";

interface ForgotPasswordPageProps {
  onNavigate: (viewName: string) => void;
  addToast: (message: string) => void;
  onSetPrefills: (email: string, code: string) => void;
}

export default function ForgotPasswordPage({ onNavigate, addToast, onSetPrefills }: ForgotPasswordPageProps) {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessCode(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "No matching user found.");
      }

      setSuccessCode(data.sandboxBypassCode);
      addToast("Password recovery process initialized. Check the output below.");

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to submit recovery request.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBypassProceed = () => {
    if (successCode) {
      onSetPrefills(email, successCode);
      addToast("Transitioning to reset panel with prefilled OTP pin.");
      onNavigate("reset-password");
    }
  };

  return (
    <div id="forgot-password-container" className="min-h-screen bg-[#FAFAFC] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans antialiased text-[#0F172A] selection:bg-indigo-100">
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
            Recover Audit Password
          </h2>
          <p className="mt-2 text-center text-xs text-[#64748B] font-medium max-w-xs md:max-w-sm">
            Enter registered email. The system will process a direct verification bypass PIN.
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 border border-[#E2E8F0] shadow-xl rounded-2xl sm:px-10">
          
          {error && (
            <div 
              id="forgot-error-alert" 
              className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-750 text-xs font-semibold leading-relaxed flex items-start gap-2.5"
            >
              <Info className="w-4 h-4 mt-0.5 text-red-500 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successCode ? (
            <div id="forgot-success-block" className="space-y-5">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-850 text-xs leading-relaxed">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4.5 h-4.5 text-emerald-600 flex-shrink-0" />
                  <span className="font-bold text-sm">Security Code Issued</span>
                </div>
                <p className="font-medium">
                  We have generated a secure password reset bypass PIN inside our local container sandbox node.
                </p>
                
                <div className="my-4 p-3 bg-white border border-emerald-350 rounded-lg text-center shadow-xs">
                  <span className="text-[10px] font-mono text-[#64748B] tracking-wider uppercase block">Your OTP PIN Code</span>
                  <span className="text-lg font-mono font-black text-[#10B981] select-all">{successCode}</span>
                </div>

                <p className="font-medium text-[10px] text-emerald-700/80">
                  Since this is a client sandbox, you don't need real mail clients! You can click "Proceed to Password Reset" below to pre-fill.
                </p>
              </div>

              <button
                onClick={handleBypassProceed}
                type="button"
                className="w-full flex justify-center items-center gap-2 h-11 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-[0.98] select-none cursor-pointer"
              >
                <span>Proceed to Password Reset</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-200" />
              </button>

              <button
                onClick={() => setSuccessCode(null)}
                type="button"
                className="w-full text-center text-xs font-semibold text-[#64748B] hover:text-[#0F172A] transition-colors mt-2"
              >
                Send to another email
              </button>
            </div>
          ) : (
            <form id="forgot-form" className="space-y-4" onSubmit={handleSubmit}>
              
              {/* Email field */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="forgot-email" className="text-xs font-bold text-[#475569]">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="forgot-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 pr-3.5 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] rounded-xl text-xs font-semibold focus:outline-none focus:ring-0 transition-all placeholder-[#94A3B8]"
                    placeholder="Ken.Vance@crownridge.com"
                  />
                </div>
              </div>

              {/* Submit button */}
              <div className="pt-2">
                <button
                  id="forgot-submit-btn"
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 flex justify-center items-center gap-2 px-4 py-2 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-[0.98] disabled:opacity-50 select-none cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Generating Bypass Token...</span>
                    </>
                  ) : (
                    <>
                      <span>Issue Bypass PIN</span>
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
