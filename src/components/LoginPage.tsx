import React, { useState, useEffect } from "react";
import { Sparkles, ShieldCheck, Mail, Lock, ArrowRight, Loader2, Info, Eye, EyeOff } from "lucide-react";

interface LoginPageProps {
  onNavigate: (viewName: string) => void;
  onLoginSuccess: (user: any, token: string) => void;
  addToast: (message: string) => void;
}

export default function LoginPage({ onNavigate, onLoginSuccess, addToast }: LoginPageProps) {
  const [email, setEmail] = useState(() => localStorage.getItem("crownridge_remembered_email") || "");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(() => !!localStorage.getItem("crownridge_remembered_email"));
  
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Mismatched email or password combination. Please double check credentials.");
      }

      // Handle remember-me configuration
      if (rememberMe) {
        localStorage.setItem("crownridge_remembered_email", email.trim());
      } else {
        localStorage.removeItem("crownridge_remembered_email");
      }

      // Success
      addToast(`Authorization successful. Welcome back, ${data.user.fullName}!`);
      onLoginSuccess(data.user, data.token);

    } catch (err: any) {
      console.error("Login client error:", err);
      setError(err.message || "Unable to establish a secure connection. Please check your credentials or try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="login-container" className="min-h-screen bg-[#FAFAFC] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans antialiased text-[#0F172A] selection:bg-indigo-100">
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
          
          <h2 className="mt-6 text-center text-xl font-extrabold tracking-tight text-[#0F172A] max-w-xs md:max-w-sm">
            AI Regulatory Approval Timeline Estimator
          </h2>
          <p className="mt-2 text-center text-xs text-[#64748B] font-medium">
            Enter private corporate audit credentials.
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 border border-[#E2E8F0] shadow-xl rounded-2xl sm:px-10">
          
          {error && (
            <div 
              id="login-error-alert" 
              className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-750 text-xs font-semibold leading-relaxed flex items-start gap-2.5"
            >
              <Info className="w-4 h-4 mt-0.5 text-red-500 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form id="login-form" className="space-y-4" onSubmit={handleSubmit}>
            
            {/* Email field */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-email" className="text-xs font-bold text-[#475569]">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 pr-3.5 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] rounded-xl text-xs font-semibold focus:outline-none focus:ring-0 transition-all placeholder-[#94A3B8]"
                  placeholder="yourname@crownridge.com"
                />
              </div>
            </div>

            {/* Password field */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="login-password" className="text-xs font-bold text-[#475569]">
                  Password
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 py-2.5 w-full bg-[#FAFAFC] border border-[#E2E8F0] focus:border-[#4F46E5] rounded-xl text-xs font-semibold focus:outline-none focus:ring-0 transition-all placeholder-[#94A3B8]"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#94A3B8] hover:text-[#4F46E5] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            {/* Options bar: Remember me & Forgot Password */}
            <div className="flex items-center justify-between pt-1 select-none">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-[#E2E8F0] text-[#4F46E5] focus:ring-[#4F46E5] focus:ring-offset-0 cursor-pointer"
                />
                <span className="text-xs text-[#64748B] font-semibold">Remember Me</span>
              </label>
              <button
                type="button"
                onClick={() => onNavigate("forgot-password")}
                className="text-xs font-bold text-[#4F46E5] hover:text-[#4338CA] transition-colors"
              >
                Forgot Password?
              </button>
            </div>

            {/* Submit button */}
            <div className="pt-2">
              <button
                id="login-submit-btn"
                type="submit"
                disabled={isLoading}
                className="w-full h-11 flex justify-center items-center gap-2 px-4 py-2 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-[0.98] disabled:opacity-50 select-none cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Establishing Workspace...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Sign In</span>
                    <ArrowRight className="w-3.5 h-3.5 text-indigo-200" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Prompt/Redirect footer */}
          <div className="mt-6 pt-6 border-t border-[#F1F5F9] text-center select-none">
            <span className="text-xs text-[#64748B] font-medium">Don't have an audit account yet?</span>{" "}
            <button
              onClick={() => onNavigate("register")}
              className="text-xs font-bold text-[#4F46E5] hover:text-[#4338CA] transition-colors"
            >
              Sign Up
            </button>
          </div>
        </div>

        {/* Sandbox details */}
        <div className="text-center mt-6">
          <p className="text-[10px] font-mono text-[#94A3B8] max-w-xs mx-auto">
            Protected under secure AES standards. Database runs in unified cluster mode.
          </p>
        </div>
      </div>
    </div>
  );
}
