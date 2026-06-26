import { useState } from "react";
import { motion } from "motion/react";
import { 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Cpu, 
  Files, 
  LineChart, 
  Mail, 
  Phone, 
  MapPin, 
  Send,
  LogOut
} from "lucide-react";
import { User } from "../types";

interface LandingPageProps {
  onStartEstimating: () => void;
  onViewTemplates: () => void;
  user: User | null;
  onNavigateToLogin: () => void;
  onNavigateToRegister: () => void;
  onLogout: () => void;
}

export default function LandingPage({ 
  onStartEstimating, 
  onViewTemplates,
  user,
  onNavigateToLogin,
  onNavigateToRegister,
  onLogout
}: LandingPageProps) {
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const features = [
    {
      title: "Timeline Prediction",
      desc: "AI-powered estimations of regulatory approval milestones and timelines with 94% historical accuracy.",
      icon: Cpu,
      textColor: "text-[#4F46E5]",
      bgColor: "bg-[#EEF2FF]",
      borderColor: "border-[#E0E7FF]"
    },
    {
      title: "Risk Assessment",
      desc: "Comprehensive analysis of local environmental, municipal planning and statutory risk factors.",
      icon: ShieldCheck,
      textColor: "text-[#16A34A]",
      bgColor: "bg-[#ECFDF5]",
      borderColor: "border-[#D1FAE5]"
    },
    {
      title: "Smart Analytics",
      desc: "Track global project characteristics, monthly comparison metrics, and jurisdictional density trends.",
      icon: LineChart,
      textColor: "text-[#2563EB]",
      bgColor: "bg-[#EFF6FF]",
      borderColor: "border-[#DBEAFE]"
    },
    {
      title: "Template Library",
      desc: "Pre-assembled statutory templates with pre-configured parameters for instantaneous loading.",
      icon: Files,
      textColor: "text-[#D97706]",
      bgColor: "bg-[#FEF3C7]",
      borderColor: "border-[#FEF3C7]"
    }
  ];

  const statistics = [
    { number: "10,000+", label: "Projects Analyzed", desc: "Across 200+ global statutory frameworks." },
    { number: "94%", label: "Prediction Accuracy", desc: "Validated using actual historical review times." },
    { number: "45%", label: "Time Saved", desc: "Reduced research times during preliminary design phases." },
    { number: "200+", label: "Jurisdictions", desc: "Full planning regulations database integrated." }
  ];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg("Success! Thank you for contacting Crownridge LLP. Our team will get back to you shortly.");
    setTimeout(() => {
      setSuccessMsg(null);
    }, 5000);
  };

  return (
    <div className="relative min-h-screen bg-[#FAFAFC] text-[#0F172A] selection:bg-[#4F46E5]/10 selection:text-[#4F46E5] font-sans scroll-smooth">
      {/* Subtle grid background pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 sm:px-8 md:px-12 relative z-10">
        
        {/* Landing Navbar */}
        <header className="py-6 flex flex-col sm:flex-row gap-4 items-center justify-between border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#4F46E5] flex items-center justify-center p-2 text-white shadow-sm flex-shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-lg font-bold tracking-tight text-[#0F172A] leading-none">
                Crownridge
              </span>
              <span className="text-[9px] font-mono tracking-wider font-semibold uppercase text-[#4F46E5] mt-1">
                Advisory Group
              </span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-8 text-[#64748B]">
            <a href="#features" className="text-sm font-semibold hover:text-[#0F172A] transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm font-semibold hover:text-[#0F172A] transition-colors">How it works</a>
            <a href="#statistics" className="text-sm font-semibold hover:text-[#0F172A] transition-colors">Statistics</a>
            <a href="#contact" className="text-sm font-semibold hover:text-[#0F172A] transition-colors">Contact</a>
          </nav>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-center sm:justify-end">
            <button 
              onClick={onStartEstimating}
              className="w-full sm:w-auto text-center bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer active:scale-98 whitespace-nowrap"
            >
              Go to Estimator Dashboard
            </button>
          </div>
        </header>

        {/* Hero Section */}
        <section className="pt-12 pb-12 text-center md:pt-28 md:pb-24">
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.5 }}
            className="inline-flex max-w-full items-center gap-2 px-4 py-2 rounded-full bg-[#EEF2FF] border border-[#E0E7FF] text-xs font-bold text-[#4F46E5] mb-8 text-center"
          >
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#4F46E5] font-mono leading-normal text-wrap">
              AI Regulatory Approval Timeline Estimator (India Portfolio)
            </span>
          </motion.div>

          <motion.h2 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.2] sm:leading-[1.1] mb-6 font-sans text-[#0F172A]"
          >
            Predict Regulatory <br className="hidden sm:inline" />
            <span className="text-[#4F46E5]">
              Approval Timelines.
            </span>
          </motion.h2>

          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xs sm:text-base md:text-lg text-[#64748B] max-w-2xl mx-auto font-medium leading-relaxed mb-8 px-2 sm:px-0"
          >
            Harness Crownridge LLP's custom predictive AI models to accurately analyze regulatory approval timelines for infrastructure projects in Telangana, Andhra Pradesh, and PAN India. 
            Reduce planning uncertainty, control budgets, and accelerate milestones under NHAI, MoEFCC, state SPCBs, and local municipal corporations.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14 px-4 sm:px-0"
          >
            <button 
              onClick={onStartEstimating}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold transition-all shadow-sm flex items-center justify-center gap-2 group cursor-pointer active:scale-98 text-xs sm:text-sm"
            >
              Start Estimating
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button 
              onClick={onViewTemplates}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] font-bold transition-all flex items-center justify-center cursor-pointer active:scale-98 text-xs sm:text-sm"
            >
              View Templates
            </button>
          </motion.div>

          {/* Quick trust metrics */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-bold text-[#64748B] uppercase tracking-wider font-mono"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              <span>No pre-setup required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              <span>Instant AI Predictions</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              <span>Export and Share Ready</span>
            </div>
          </motion.div>
        </section>

        {/* Features Grid Section */}
        <section id="features" className="py-20 border-t border-[#E2E8F0]">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-[#4F46E5] block mb-2 font-mono">Platform Features</span>
            <h3 className="text-3xl font-extrabold tracking-tight text-[#0F172A] mb-3">
              Standardized planning intelligence
            </h3>
            <p className="text-[#64748B] max-w-lg mx-auto text-sm font-medium">
              We coordinate statutory databases and actual local metrics to predict scheduling paths effortlessly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feat, idx) => {
              const IconComp = feat.icon;
              return (
                <div 
                  key={idx}
                  className="p-6 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] flex flex-col items-start gap-4 hover:scale-[1.01] hover:shadow-md transition-all duration-200"
                >
                  <div className={`p-2.5 rounded-xl ${feat.bgColor} border ${feat.borderColor} ${feat.textColor}`}>
                    <IconComp className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-bold text-[#0F172A]">{feat.title}</h4>
                  <p className="text-xs text-[#64748B] leading-relaxed font-semibold">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How it Works / Benefits Section */}
        <section id="how-it-works" className="py-20 border-t border-[#E2E8F0]">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-[#4F46E5] block mb-2 font-mono">Calculation Workflow</span>
            <h3 className="text-3xl font-extrabold tracking-tight text-[#0F172A]">
              Three simple steps
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {[
              { num: "01", title: "Enter Project Details", desc: "Select project type, locations, regulatory boards, and input descriptive outlines." },
              { num: "02", title: "Core AI Analysis", desc: "Our localized models execute planning calculations, contrasting dynamic variables directly." },
              { num: "03", title: "Obtain Statutory Timeline", desc: "Generate granular results panels illustrating expected stages, risks, and next steps." }
            ].map((step, idx) => (
              <div key={idx} className="relative p-6 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] transition-all flex flex-col gap-3">
                <span className="text-4xl font-extrabold text-[#E0E7FF] font-mono tracking-tighter">
                  {step.num}
                </span>
                <h4 className="text-base font-bold text-[#0F172A]">{step.title}</h4>
                <p className="text-xs text-[#64748B] leading-relaxed font-semibold">{step.desc}</p>
              </div>
            ))}
          </div>

          {/* Value comparison */}
          <div className="rounded-2xl bg-white border border-[#E2E8F0] p-8 md:p-12 flex flex-col lg:flex-row items-center gap-12 shadow-sm">
            <div className="lg:w-1/2 flex flex-col gap-6">
              <span className="text-xs font-bold text-[#4F46E5] uppercase tracking-widest font-mono">Value Proposition</span>
              <h4 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#0F172A]">Why choose Crownridge LLP?</h4>
              
              <ul className="flex flex-col gap-5">
                {[
                  "Governance: Enterprise grade alignment across municipal boards",
                  "Breadth: Database tracks 200+ statutory regulatory authorities",
                  "Efficiency: Machine Learning models optimize scheduling logic"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#16A34A] flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#0F172A] text-sm block font-bold">{item.split(":")[0]}</strong>
                      <span className="text-xs text-[#64748B] font-semibold">{item.split(":")[1]}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Simulated UI graphic preview */}
            <div className="lg:w-1/2 w-full p-6 rounded-xl bg-[#FAFAFC] border border-[#E2E8F0] flex flex-col gap-4 shadow-sm relative">
              <div className="flex items-center gap-1.5 pb-2 border-b border-[#E2E8F0] text-xs font-mono text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-400/80" />
                <span className="ml-2 font-mono text-[10px] text-[#64748B]">compliance_engine_v2.py</span>
              </div>
              <div className="flex justify-between items-center text-xs font-semibold">
                <span className="text-[#64748B]">Expected Approval Timeline</span>
                <span className="text-[#4F46E5] font-bold">12–18 Months</span>
              </div>
              <div className="w-full bg-[#E2E8F0] rounded-full h-1.5 overflow-hidden">
                <div className="bg-[#4F46E5] h-1.5 rounded-full w-4/6" />
              </div>
              <div className="flex justify-between items-center text-xs font-semibold">
                <span className="text-[#64748B]">Risk Level Assessment</span>
                <span className="text-[#D97706] font-bold">Medium Risk</span>
              </div>
              <div className="p-3 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#64748B] leading-relaxed font-mono">
                "Parallelizing geotechnical surveys could reduce regulatory approval phases by 15%."
              </div>
            </div>
          </div>
        </section>

        {/* Statistics section */}
        <section id="statistics" className="py-20 border-t border-[#E2E8F0]">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-[#4F46E5] block mb-2 font-mono">Platform Scale</span>
            <h3 className="text-3xl font-extrabold tracking-tight text-[#0F172A]">
              Statutory analytics scale
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {statistics.map((stat, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] duration-150 text-center shadow-xs">
                <span className="text-4xl font-extrabold tracking-tight text-[#4F46E5] font-mono leading-none">
                  {stat.number}
                </span>
                <h4 className="text-xs font-bold text-[#0F172A] mt-3 mb-1 uppercase tracking-wider">{stat.label}</h4>
                <p className="text-xs text-[#64748B] leading-relaxed font-semibold">{stat.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact section */}
        <section id="contact" className="py-20 border-t border-[#E2E8F0]">
          <div className="p-8 md:p-12 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
              <div className="lg:col-span-5 flex flex-col justify-between gap-8">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#4F46E5] block mb-2 font-mono">Contact Details</span>
                  <h3 className="text-3xl font-extrabold tracking-tight text-[#0F172A] mb-3">
                    Streamline approvals
                  </h3>
                  <p className="text-[#64748B] text-sm leading-relaxed font-medium">
                    Have any questions regarding our AI Regulatory Approval Timeline Estimator frameworks or legal parameters? Our enterprise consulting staff is here to help optimize your regulatory steps.
                  </p>
                </div>

                <div className="flex flex-col gap-4 text-xs text-[#64748B] font-mono font-semibold">
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#4F46E5]" />
                    <span>partner@crownridge.com</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-[#4F46E5]" />
                    <span>+91 40 4968 2800</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-[#4F46E5]" />
                    <span>Headquarters: Hyderabad (Telangana) | Regional Offices: Vijayawada, Visakhapatnam & Bengaluru</span>
                  </div>
                </div>
              </div>

              {/* Contact Form Element */}
              <form onSubmit={handleSendMessage} className="lg:col-span-7 p-6 rounded-2xl bg-[#FAFAFC] border border-[#E2E8F0] flex flex-col gap-4">
                {successMsg ? (
                  <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-750 text-xs font-bold font-mono">
                    {successMsg}
                  </div>
                ) : null}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-[#0F172A] font-bold uppercase tracking-wider">Name</label>
                    <input 
                      required
                      type="text" 
                      placeholder="e.g. Alexis Carter" 
                      className="bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 placeholder-[#94A3B8] text-xs focus:outline-none focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5] text-[#0F172A] transition-all font-semibold"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-[#0F172A] font-bold uppercase tracking-wider">Email</label>
                    <input 
                      required
                      type="email" 
                      placeholder="you@company.com" 
                      className="bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 placeholder-[#94A3B8] text-xs focus:outline-none focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5] text-[#0F172A] transition-all font-semibold"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[#0F172A] font-bold uppercase tracking-wider">Message</label>
                  <textarea 
                    required
                    rows={4}
                    placeholder="Provide any project specifications or consulting requests..." 
                    className="bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 placeholder-[#94A3B8] text-xs focus:outline-none focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5] text-[#0F172A] resize-none transition-all font-semibold"
                  />
                </div>
                <button 
                  type="submit"
                  className="bg-[#4F46E5] hover:bg-[#4338CA] border border-[#4F46E5]/20 text-white font-bold text-xs py-3.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* Page Footer */}
        <footer className="py-10 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between text-xs text-[#64748B] gap-4 font-semibold">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#4F46E5]" />
            <span className="font-bold text-[#0F172A]">Crownridge LLP</span>
            <span>© 2026 Crownridge LLP. All rights reserved. Brand of Crownridge Advisory Group.</span>
          </div>

          <div className="flex items-center gap-6">
            <span className="hover:text-[#0F172A] cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-[#0F172A] cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-[#0F172A] cursor-pointer transition-colors">Compliance Licensing</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
