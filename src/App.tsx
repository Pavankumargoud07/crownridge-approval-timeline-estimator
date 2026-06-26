import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import LandingPage from "./components/LandingPage";
import EstimatorPage from "./components/EstimatorPage";
import ResultsPage from "./components/ResultsPage";
import HistoryPage from "./components/HistoryPage";
import TemplatesPage from "./components/TemplatesPage";
import FeedbackPage from "./components/FeedbackPage";
import AnalyticsPage from "./components/AnalyticsPage";
import PageNotFound from "./components/PageNotFound";
import LoginPage from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage";
import ForgotPasswordPage from "./components/ForgotPasswordPage";
import ResetPasswordPage from "./components/ResetPasswordPage";
import ProfilePage from "./components/ProfilePage";
import AccountSettingsPage from "./components/AccountSettingsPage";
import { EstimationResult, ProjectTemplate, User } from "./types";
import { Sparkles, X, Loader2 } from "lucide-react";

export default function App() {
  
  // App views: "landing" | "estimator" | "results" | "history" | "analytics" | "templates" | "feedback" | "login" | "register" | "forgot-password" | "reset-password" | "profile" | "settings"
  const [currentView, setCurrentView] = useState<string>("landing");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  
  // Login / Auth States
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isVerifyingSession, setIsVerifyingSession] = useState(true);

  // Custom user calculation lists
  const [estimations, setEstimations] = useState<EstimationResult[]>([]);
  
  // Active estimation details visible in results screen
  const [currentResult, setCurrentResult] = useState<EstimationResult | null>(null);
  
  // Prefill variables for reset password flow
  const [resetPrefillEmail, setResetPrefillEmail] = useState("");
  const [resetPrefillCode, setResetPrefillCode] = useState("");
  
  // Template loads
  const [selectedTemplate, setSelectedTemplate] = useState<ProjectTemplate | null>(null);
  
  // Loading indicators
  const [isLoading, setIsLoading] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);

  // Floating notifications/toast states
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);

  // Push notifications helper
  const addToast = (message: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message }]);
    
    // Auto remove after 3.5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Synchronous API fetching for User's Historics
  const fetchEstimations = async (forceToken?: string | null) => {
    const activeToken = forceToken !== undefined ? forceToken : token;
    if (!activeToken) return;

    try {
      const res = await fetch("/api/estimations", {
        headers: {
          "Authorization": `Bearer ${activeToken}`
        }
      });
      if (res.ok) {
        const list = await res.json();
        setEstimations(list);
      }
    } catch (err) {
      console.error("Failed to load historical database estimates:", err);
    }
  };

  // Navigations routing controller and protection
  const handleNavigate = (viewName: string) => {
    setCurrentView(viewName);
    
    // Update browser URL path using HTML5 pushState
    const path = viewName === "landing" ? "/" : `/${viewName}`;
    if (window.location.pathname !== path) {
      window.history.pushState(null, "", path);
    }
    
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Session token parsing and startup verification flow
  useEffect(() => {
    const verifyAndLoad = async () => {
      const storedToken = localStorage.getItem("crownridge_auth_token");
      const initialPath = window.location.pathname;
      let checkView = "landing";
      
      if (initialPath && initialPath !== "/") {
        const pStr = initialPath.substring(1);
        if (pStr) checkView = pStr;
      }

      if (storedToken) {
        try {
          const res = await fetch("/api/auth/me", {
            headers: {
              "Authorization": `Bearer ${storedToken}`
            }
          });
          if (res.ok) {
            const data = await res.json();
            setUser(data.user);
            setToken(storedToken);
            await fetchEstimations(storedToken);
            
            // Logged in users visiting registration paths can access estimator
            if (checkView === "landing" || checkView === "login" || checkView === "register") {
              checkView = "estimator";
            }
          } else {
            localStorage.removeItem("crownridge_auth_token");
          }
        } catch (err) {
          console.error("Session verification encountered error:", err);
        }
      }

      setCurrentView(checkView);
      
      const targetPath = checkView === "landing" ? "/" : `/${checkView}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, "", targetPath);
      }
      setIsVerifyingSession(false);
    };

    verifyAndLoad();
  }, []);

  // Back/Forward native browser navigation popped state controller
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      let targetView = "landing";
      if (path !== "/") {
        targetView = path.substring(1) || "landing";
      }
      setCurrentView(targetView);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Secure path redirects guard
  useEffect(() => {
    if (!isVerifyingSession) {
      const publicViews = ["landing", "login", "register", "forgot-password", "reset-password"];
      if (!user && !publicViews.includes(currentView)) {
        setCurrentView("login");
        if (window.location.pathname !== "/login") {
          window.history.pushState(null, "", "/login");
        }
      }
    }
  }, [user, currentView, isVerifyingSession]);

  const handleLoginSuccess = (signedUser: User, signedToken: string) => {
    setUser(signedUser);
    setToken(signedToken);
    localStorage.setItem("crownridge_auth_token", signedToken);
    fetchEstimations(signedToken);
    handleNavigate("estimator");
  };

  const handleRegisterSuccess = (signedUser: User, signedToken: string) => {
    setUser(signedUser);
    setToken(signedToken);
    localStorage.setItem("crownridge_auth_token", signedToken);
    fetchEstimations(signedToken);
    handleNavigate("estimator");
  };

  // Auth helper callbacks and account modifier
  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("crownridge_auth_token");
    setEstimations([]);
    setCurrentResult(null);
    addToast("Session cleared. You have been securely logged out.");
    handleNavigate("landing");
  };

  // Template pre-fill trigger
  const handleSelectTemplate = (template: ProjectTemplate) => {
    setSelectedTemplate(template);
    // Switch to estimator form view
    handleNavigate("estimator");
    addToast(`"${template.name}" template pre-loaded successfully!`);
  };

  // Perform backend query call
  const triggerEstimation = async (formData: any) => {
    setIsLoading(true);
    try {
      const headers: Record<string, string> = { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      };
      const response = await fetch("/api/estimate", {
        method: "POST",
        headers,
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) {
        let errorMessage = "Timeline Verification Rejected";
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errData = await response.json();
            errorMessage = errData.message || errData.error || errorMessage;
          } else {
            const text = await response.text();
            errorMessage = text || errorMessage;
          }
        } catch (parseErr) {
          console.error("Failed to parse error response:", parseErr);
        }
        throw new Error(errorMessage);
      }

      const rawResult = await response.json();
      const finalResult: EstimationResult = rawResult;
      
      // Store in active result & save into custom user runs
      setCurrentResult(finalResult);
      setEstimations((prev) => [finalResult, ...prev]);
      
      // Show success results screen
      handleNavigate("results");
      addToast("AI regulatory timeline estimation completed successfully.");

    } catch (error: any) {
      console.error("API error during estimation execution:", error);
      addToast(error.message || "Failed to run estimation.");
    } finally {
      setIsLoading(false);
    }
  };

  // Regeneration helper inside results view
  const handleRegenerate = async () => {
    if (!currentResult) return;
    setIsRegenerating(true);
    try {
      const payload = {
        projectName: currentResult.projectName,
        projectType: currentResult.projectType,
        location: currentResult.location,
        regulatoryAuthority: currentResult.regulatoryAuthority,
        requiredApprovals: currentResult.requiredApprovals,
        projectDescription: currentResult.projectDescription,
        startDate: currentResult.startDate,
        notes: currentResult.notes
      };

      const headers: Record<string, string> = { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      };
      const response = await fetch("/api/estimate", {
        method: "POST",
        headers,
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        let errorMessage = "Regeneration failed.";
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errData = await response.json();
            errorMessage = errData.message || errData.error || errorMessage;
          } else {
            const text = await response.text();
            errorMessage = text || errorMessage;
          }
        } catch (parseErr) {
          console.error("Failed to parse error response:", parseErr);
        }
        throw new Error(errorMessage);
      }

      const refreshed = await response.json();
      setCurrentResult(refreshed);
      setEstimations((prev) => [refreshed, ...prev]);
      addToast("Analysis regenerated and refreshed successfully.");

    } catch (err: any) {
      console.error("Regeneration run failed:", err);
      addToast(err.message || "Failed to regenerate timeline results.");
    } finally {
      setIsRegenerating(false);
    }
  };

  // Choose a historical result to details
  const handleSelectResult = (result: EstimationResult) => {
    setCurrentResult(result);
    handleNavigate("results");
    addToast(`Viewing calculation results for: ${result.projectName}`);
  };

  // Delete an estimation record
  const handleDeleteEstimation = async (id: string): Promise<boolean> => {
    try {
      if (id.startsWith("hist-")) {
        // Hide default sandbox evaluations in local persistence
        const hiddenIds = JSON.parse(localStorage.getItem("crownridge_hidden_history") || "[]");
        localStorage.setItem("crownridge_hidden_history", JSON.stringify([...hiddenIds, id]));
        addToast("Sandbox assessment removed from history dashboard.");
        // Remotely trigger standard refetch of estimations
        await fetchEstimations();
        return true;
      }

      const response = await fetch(`/api/estimations/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to expunge record from database.");
      }

      setEstimations((prev) => prev.filter(item => item.id !== id));
      if (currentResult && currentResult.id === id) {
        setCurrentResult(null);
      }
      addToast("Regulatory timeline record successfully expunged.");
      return true;
    } catch (err: any) {
      console.error("Deletion error:", err);
      addToast(err.message || "Failed to delete record.");
      return false;
    }
  };

  // Full Page loading state for dynamic session authorizations Checks
  if (isVerifyingSession) {
    return (
      <div id="session-verifier-loader" className="p-8 max-w-5xl mx-auto font-sans text-[#0F172A] min-h-screen flex flex-col items-center justify-center gap-4 bg-[#FAFAFC]">
        <Loader2 className="w-10 h-10 text-[#4F46E5] animate-spin" />
        <span className="text-xs text-[#64748B] font-mono tracking-wider animate-pulse uppercase">Verifying Enterprise Session ...</span>
      </div>
    );
  }

  // Layout switcher
  const isAuthView = ["landing", "login", "register", "forgot-password", "reset-password"].includes(currentView);

  return (
    <div id="reguflow-root" className="min-h-screen bg-[#FAFAFC] text-[#0F172A] antialiased font-sans flex flex-col lg:flex-row select-none">
      
      {/* Mobile Navigation Header */}
      {!isAuthView && (
        <header className="lg:hidden fixed top-0 right-0 left-0 h-16 bg-white border-b border-[#E2E8F0] px-4 flex items-center justify-between z-40">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-2 rounded-lg hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
              title="Open navigation menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div onClick={() => handleNavigate("landing")} className="flex items-center gap-2 cursor-pointer">
              <div className="w-7 h-7 rounded-md bg-[#4F46E5] flex items-center justify-center p-1.5 text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-bold text-sm text-[#0F172A]">Crownridge</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#E0E7FF] border border-[#C7D2FE] flex items-center justify-center text-[#4F46E5] font-bold text-[10px] select-none">
              {user ? user.fullName.trim().split(/\s+/).slice(0, 2).map(n => n[0]).join("").toUpperCase() : "JD"}
            </div>
          </div>
        </header>
      )}

      {/* Sidebar Backdrop Overlay on Mobile */}
      {!isAuthView && isMobileSidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/45 z-45 backdrop-blur-xs transition-opacity duration-300"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}
      
      {/* Dynamic Sidebar navigation if inside workspaces pages */}
      {!isAuthView && (
        <Sidebar 
          currentView={currentView} 
          onNavigate={handleNavigate}
          hasCurrentResult={currentResult !== null}
          user={user}
          onLogout={handleLogout}
          isOpen={isMobileSidebarOpen}
          onClose={() => setIsMobileSidebarOpen(false)}
          onUpdateUser={handleUpdateUser}
        />
      )}

       {/* Main page content container */}
      <main className={`flex-1 transition-all duration-355 ${
        isAuthView 
          ? "pl-0" 
          : "pl-0 lg:pl-64 pt-16 lg:pt-0"
      }`}>
         
        {/* Render separate views based on state */}
        {currentView === "landing" && (
          <LandingPage 
            onStartEstimating={() => handleNavigate("estimator")} 
            onViewTemplates={() => handleNavigate("templates")} 
            user={user}
            onNavigateToLogin={() => handleNavigate("login")}
            onNavigateToRegister={() => handleNavigate("register")}
            onLogout={handleLogout}
          />
        )}

        {currentView === "login" && (
          <LoginPage 
            onNavigate={handleNavigate}
            onLoginSuccess={handleLoginSuccess}
            addToast={addToast}
          />
        )}

        {currentView === "register" && (
          <RegisterPage 
            onNavigate={handleNavigate}
            onRegisterSuccess={handleRegisterSuccess}
            addToast={addToast}
          />
        )}

        {currentView === "forgot-password" && (
          <ForgotPasswordPage 
            onNavigate={handleNavigate}
            addToast={addToast}
            onSetPrefills={(email, code) => {
              setResetPrefillEmail(email);
              setResetPrefillCode(code);
            }}
          />
        )}

        {currentView === "reset-password" && (
          <ResetPasswordPage 
            onNavigate={handleNavigate}
            addToast={addToast}
            prefillEmail={resetPrefillEmail}
            prefillCode={resetPrefillCode}
          />
        )}

        {currentView === "profile" && (
          <ProfilePage 
            user={user}
            onUpdateUser={handleUpdateUser}
            addToast={addToast}
            token={token}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === "settings" && (
          <AccountSettingsPage 
            user={user}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
            addToast={addToast}
          />
        )}

        {currentView === "estimator" && (
          <EstimatorPage 
            onEstimate={triggerEstimation}
            selectedTemplate={selectedTemplate}
            clearTemplateSelection={() => setSelectedTemplate(null)}
            isLoading={isLoading}
            user={user}
            estimationsCount={estimations.length}
          />
        )}

        {currentView === "results" && currentResult && (
          <ResultsPage 
            result={currentResult}
            onNavigateToEstimator={() => handleNavigate("estimator")}
            onNavigateToHistory={() => handleNavigate("history")}
            onRegenerate={handleRegenerate}
            isRegenerating={isRegenerating}
            addToast={addToast}
          />
        )}

        {currentView === "history" && (
          <HistoryPage 
            estimations={estimations}
            onSelectResult={handleSelectResult} 
            onDeleteEstimation={handleDeleteEstimation}
            onNavigate={handleNavigate}
            addToast={addToast}
          />
        )}

        {currentView === "templates" && (
          <TemplatesPage 
            onSelectTemplate={handleSelectTemplate} 
            onNavigate={handleNavigate}
            addToast={addToast}
          />
        )}

        {currentView === "feedback" && (
          <FeedbackPage 
            token={token}
            user={user}
            addToast={addToast} 
          />
        )}

        {currentView === "analytics" && (
          <AnalyticsPage 
            onNavigate={handleNavigate}
            token={token}
          />
        )}

        {/* 404 Fallback routing handler */}
        {!["landing", "login", "register", "forgot-password", "reset-password", "profile", "settings", "estimator", "results", "history", "templates", "feedback", "analytics"].includes(currentView) && (
          <PageNotFound 
            onNavigate={handleNavigate} 
            user={user} 
          />
        )}

      </main>

      {/* Floating Notifications / Toast overlay */}
      <div id="notifications-overlay" className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full font-sans pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="p-4 rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] shadow-lg flex items-center justify-between gap-3 pointer-events-auto cursor-pointer pr-3 animate-slide-up hover:scale-[1.01] hover:border-[#CBD5E1] transition-all font-medium text-xs leading-normal"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#4F46E5] flex-shrink-0" />
              <span>{toast.message}</span>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                removeToast(toast.id);
              }}
              className="p-1 rounded-md text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

    </div>
  );
}
