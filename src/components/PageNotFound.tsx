import { ShieldAlert, Home, LayoutGrid } from "lucide-react";

interface PageNotFoundProps {
  onNavigate: (view: string) => void;
  user: any;
}

export default function PageNotFound({ onNavigate, user }: PageNotFoundProps) {
  return (
    <div id="404-container" className="min-h-screen bg-[#FAFAFC] flex flex-col items-center justify-center p-6 text-center font-sans text-[#0F172A]">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#E2E8F0] shadow-xl p-8 sm:p-12 flex flex-col items-center gap-6 animate-scale-up">
        {/* Animated Warning Emblem */}
        <div className="w-16 h-16 rounded-full bg-red-50 border border-red-150 flex items-center justify-center text-red-500 shadow-inner animate-pulse">
          <ShieldAlert className="w-8 h-8" />
        </div>

        {/* 404 Title */}
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-[#0F172A] font-sans">404</h1>
          <span className="text-[10px] text-red-500 font-mono tracking-wider uppercase font-bold block mt-0.5">
            Resource Out Of Statutory Scope
          </span>
        </div>

        {/* Page Not Found Description */}
        <div className="space-y-2">
          <h3 className="text-base font-bold text-[#334155]">Page Not Found</h3>
          <p className="text-xs text-[#64748B] font-semibold leading-relaxed">
            The requested routing path is unavailable or has expired. Please verify your clearance levels or return to secure endpoints below.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 w-full mt-2">
          <button
            onClick={() => onNavigate("landing")}
            className="flex-1 px-4 py-3 rounded-xl border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs font-bold text-[#334155] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-98"
          >
            <Home className="w-4 h-4 text-[#94A3B8]" />
            Return Home
          </button>
          
          <button
            onClick={() => onNavigate(user ? "estimator" : "login")}
            className="flex-1 px-4 py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-xs font-bold text-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-98"
          >
            <LayoutGrid className="w-4 h-4" />
            {user ? "Return Dashboard" : "Go to Login"}
          </button>
        </div>
      </div>
    </div>
  );
}
