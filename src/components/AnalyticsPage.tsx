import { useState, useEffect } from "react";
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  Zap,
  Loader2
} from "lucide-react";

interface KPIItem {
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
  sub: string;
}

interface TrendPoint {
  month: string;
  value: number;
  risk: number;
}

interface MonthlyCompare {
  m: string;
  valueTY: number;
  valueLY: number;
}

interface ApprovalPattern {
  name: string;
  count: number;
  pct: number;
}

interface RiskDistribution {
  total: number;
  lowPct: number;
  medPct: number;
  highPct: number;
}

interface ActivityItem {
  type: string;
  text: string;
  details: string;
  time: string;
  level: string;
}

interface AnalyticsPayload {
  kpis: KPIItem[];
  trendPoints: TrendPoint[];
  monthlyCompares: MonthlyCompare[];
  approvalPatterns: ApprovalPattern[];
  riskDistribution: RiskDistribution;
  recentActivity: ActivityItem[];
}

interface AnalyticsPageProps {
  onNavigate?: (view: string) => void;
  token?: string | null;
}

export default function AnalyticsPage({ onNavigate, token }: AnalyticsPageProps) {
  const [activeTrendDot, setActiveTrendDot] = useState<number | null>(null);
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchPayload() {
      try {
        const activeToken = token || localStorage.getItem("crownridge_auth_token") || localStorage.getItem("crownridge_jwt");
        const headers: Record<string, string> = {};
        if (activeToken) {
          headers["Authorization"] = `Bearer ${activeToken}`;
        }
        const res = await fetch("/api/analytics", { headers });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Unable to acquire analytical reports. Please try again later.");
        }
        const json = await res.json();
        if (active) {
          setData(json);
          setIsLoading(false);
        }
      } catch (err: any) {
        if (active) {
          setError(err?.message || "Analytical metrics are temporarily unavailable. Standard estimations remain fully operational.");
          setIsLoading(false);
        }
      }
    }
    fetchPayload();
    return () => {
      active = false;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="p-4 sm:p-8 max-w-5xl mx-auto font-sans text-[#0F172A] min-h-screen animate-pulse pointer-events-none">
        {/* Page Header Skeleton */}
        <div className="mb-8 border-b border-[#E2E8F0] pb-5">
          <div className="h-7 w-56 bg-slate-200/70 rounded-lg" />
          <div className="h-3.5 w-80 bg-slate-100 rounded-md mt-2" />
        </div>

        {/* 4 KPI Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-5 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col justify-between h-34 shadow-xs">
              <div>
                <div className="h-3 w-20 bg-slate-200/70 rounded-md" />
                <div className="h-6 w-16 bg-slate-100/80 rounded-lg mt-3.5" />
              </div>
              <div className="h-3 w-28 bg-slate-50/90 rounded-md mt-3" />
            </div>
          ))}
        </div>

        {/* Split Grid Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-[#E2E8F0] h-96 flex flex-col justify-between shadow-xs">
            <div className="space-y-2">
              <div className="h-3.5 w-32 bg-slate-200/70 rounded-md" />
              <div className="h-2.5 w-44 bg-slate-100 rounded-md" />
            </div>
            <div className="flex-1 w-full flex items-end gap-3 mt-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="flex-1 bg-slate-100 rounded-t-lg" style={{ height: `${i * 15}%` }} />
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-[#E2E8F0] h-96 flex flex-col justify-between shadow-xs">
            <div className="space-y-2">
              <div className="h-3.5 w-40 bg-slate-200/70 rounded-md" />
              <div className="h-2.5 w-56 bg-slate-100 rounded-md" />
            </div>
            <div className="flex-1 flex items-center justify-center">
              <div className="w-36 h-36 rounded-full border-[10px] border-slate-100/80 flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-slate-200/60" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-4 sm:p-8 max-w-5xl mx-auto font-sans text-[#0F172A] min-h-screen flex flex-col items-center justify-center gap-3">
        <AlertTriangle className="w-10 h-10 text-[#D97706]" />
        <span className="text-sm font-bold text-[#475569]">{error || "Unable to load analytical metrics right now."}</span>
        <button 
          onClick={() => { setIsLoading(true); setError(null); }}
          className="mt-2 bg-[#4F46E5] hover:bg-[#4338CA] text-white px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const { kpis, trendPoints, monthlyCompares, approvalPatterns, riskDistribution, recentActivity } = data;

  if (kpis && kpis[0] && kpis[0].value === "0") {
    return (
      <div className="p-4 sm:p-8 max-w-5xl mx-auto font-sans text-[#0F172A] min-h-screen">
        {/* Page Header */}
        <div className="mb-8 border-b border-[#E2E8F0] pb-5">
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] flex items-center gap-2.5">
            <BarChart3 className="w-7 h-7 text-[#4F46E5]" />
            Analytics Dashboard
          </h2>
          <p className="text-xs text-[#64748B] mt-1 font-semibold">
            Insights and trends from your regulatory estimations.
          </p>
        </div>

        <div id="analytics-empty-state" className="p-16 rounded-2xl border border-[#E2E8F0] bg-white text-center flex flex-col items-center justify-center gap-4 max-w-2xl mx-auto py-20 mt-4 shadow-sm animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#4F46E5] shadow-inner mb-1">
            <BarChart3 className="w-8 h-8 text-[#4F46E5]" />
          </div>
          <div>
            <h4 className="text-base font-bold text-[#0F172A]">No Estimations Found</h4>
            <p className="text-xs text-[#64748B] font-semibold mt-1.5 max-w-md mx-auto leading-relaxed">
              No project estimations have been registered under this account. Run your first valuation to populate trend lines, risk indices, and lead authorities.
            </p>
          </div>
          <div className="flex gap-3 mt-2">
            <button
              onClick={() => onNavigate && onNavigate("estimator")}
              className="px-5 py-2.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-98"
            >
              <span>Create regulatory estimation</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Compute scale coordinates for the SVG Line trend chart
  const maxVal = Math.max(...trendPoints.map(p => p.value), 4);
  const mappedPoints = trendPoints.map((pt, idx) => {
    const x = 50 + idx * 90;
    // Map values (0 to maxVal) to SVG high-low grid limits (y=130 for 0, y=15 for peak)
    const yVal = 130 - (pt.value / maxVal) * 110;
    // Map risk (0 to 100) to SVG limits (y=130 for 0, y=20 for 100)
    const yRisk = 130 - (pt.risk / 100) * 100;
    return { ...pt, x, yVal, yRisk };
  });

  // SVG Paths
  const dEstimationsLine = "M " + mappedPoints.map(p => `${p.x},${p.yVal}`).join(" L ");
  const dEstimationsArea = `M 50,130 L ` + mappedPoints.map(p => `${p.x},${p.yVal}`).join(" L ") + ` L 500,130 Z`;

  const dRiskLine = "M " + mappedPoints.map(p => `${p.x},${p.yRisk}`).join(" L ");
  const dRiskArea = `M 50,130 L ` + mappedPoints.map(p => `${p.x},${p.yRisk}`).join(" L ") + ` L 500,130 Z`;

  // Scale compares bars
  const maxCompMetric = Math.max(...monthlyCompares.map(c => Math.max(c.valueTY || 0, c.valueLY || 0, 1)));

  // Circle perimeter calculations for segment donut arcs
  const lowPct = riskDistribution?.lowPct ?? 42;
  const medPct = riskDistribution?.medPct ?? 38;
  const highPct = riskDistribution?.highPct ?? 20;

  const perimeter = 219.9;
  const offsetLow = perimeter * (1 - lowPct / 100);
  const offsetMed = perimeter * (1 - medPct / 100);
  const offsetHigh = perimeter * (1 - highPct / 100);

  const rotateLow = -90;
  const rotateMed = -90 + (lowPct * 3.6);
  const rotateHigh = -90 + ((lowPct + medPct) * 3.6);

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto font-sans text-[#0F172A] min-h-screen">
      
      {/* Page Header */}
      <div className="mb-8 border-b border-[#E2E8F0] pb-5">
        <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] flex items-center gap-2.5">
          <BarChart3 className="w-7 h-7 text-[#4F46E5]" />
          Analytics Dashboard
        </h2>
        <p className="text-xs text-[#64748B] mt-1 font-semibold">
          Insights and trends from your regulatory estimations.
        </p>
      </div>

      {/* Grid of KPI Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpis.map((kpi, idx) => (
          <div key={idx} className="p-5 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col justify-between shadow-xs">
            <div>
              <span className="text-xs text-[#64748B] font-bold block">{kpi.label}</span>
              <h3 className="text-2xl font-extrabold text-[#0F172A] tracking-tight mt-1.5">{kpi.value}</h3>
            </div>
            <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-[#F1F5F9]">
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border flex items-center gap-0.5 ${
                kpi.isPositive ? "bg-green-50 text-[#16A34A] border-green-200" : "bg-red-50 text-[#DC2626] border-red-200"
              }`}>
                {kpi.isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {kpi.change}
              </span>
              <span className="text-[10px] text-[#94A3B8] font-bold truncate">{kpi.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Split layout: Trends vs Monthly compares */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        
        {/* Trend line SVG graph component */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-[#0F172A]">Timeline Trends</h3>
              <div className="flex items-center gap-4 text-[9px] font-mono tracking-wider text-[#64748B] uppercase font-bold">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#4F46E5]" /> Estimations</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#D97706]" /> Avg Risk</span>
              </div>
            </div>
            <span className="text-[#94A3B8] text-[9px] uppercase font-mono mt-0.5 block font-bold">Estimated output curves</span>
          </div>

          {/* SVG Canvas drawing */}
          <div className="relative mt-6 h-48 w-full">
            <svg viewBox="0 0 550 150" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="estimations-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.1"/>
                  <stop offset="100%" stopColor="#4F46E5" stopOpacity="0"/>
                </linearGradient>
                <linearGradient id="risk-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D97706" stopOpacity="0.08"/>
                  <stop offset="100%" stopColor="#D97706" stopOpacity="0"/>
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="10" y1="130" x2="540" y2="130" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3" />
              <line x1="10" y1="90" x2="540" y2="90" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3" />
              <line x1="10" y1="50" x2="540" y2="50" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3" />
              <line x1="10" y1="10" x2="540" y2="10" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3" />

              {/* Shaded Area for Estimations */}
              <path 
                d={dEstimationsArea} 
                fill="url(#estimations-grad)" 
              />

              {/* Shaded Area for Risk */}
              <path 
                d={dRiskArea} 
                fill="url(#risk-grad)" 
              />

              {/* Estimations Line */}
              <path 
                d={dEstimationsLine} 
                fill="none" 
                stroke="#4F46E5" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
              />

              {/* Risk Line */}
              <path 
                d={dRiskLine} 
                fill="none" 
                stroke="#D97706" 
                strokeWidth="2" 
                strokeLinecap="round" 
              />

              {/* Interaction Circles */}
              {mappedPoints.map((pt, idx) => (
                <g key={idx}>
                  <circle 
                    cx={pt.x} 
                    cy={pt.yVal} 
                    r="4" 
                    fill="#fff" 
                    stroke="#4F46E5" 
                    strokeWidth="2.5"
                    className="cursor-pointer hover:scale-125 transition-all outline-hidden"
                    onMouseEnter={() => setActiveTrendDot(idx)}
                    onMouseLeave={() => setActiveTrendDot(null)}
                  />
                  <circle 
                    cx={pt.x} 
                    cy={pt.yRisk} 
                    r="3.5" 
                    fill="#fff" 
                    stroke="#D97706" 
                    strokeWidth="2"
                    className="cursor-pointer"
                  />
                  <text x={pt.x} y="145" fill="#94A3B8" fontSize="9" textAnchor="middle" fontFamily="monospace">
                    {pt.month}
                  </text>
                </g>
              ))}

            </svg>

            {/* Simulated Tooltip */}
            {activeTrendDot !== null && (
              <div 
                className="absolute bg-white p-2.5 border border-[#E2E8F0] rounded-xl shadow-lg text-[9px] font-mono leading-none flex gap-3 text-[#0F172A] pointer-events-none z-10"
                style={{ 
                  left: `${(mappedPoints[activeTrendDot].x / 550) * 100}%`, 
                  top: `${(mappedPoints[activeTrendDot].yVal / 150) * 100 - 30}%`,
                  transform: 'translateX(-50%)'
                }}
              >
                <div>Estimations: <span className="text-[#4F46E5] font-bold">{mappedPoints[activeTrendDot].value}</span></div>
                <div>Risk: <span className="text-[#D97706] font-bold">{mappedPoints[activeTrendDot].risk}%</span></div>
              </div>
            )}
          </div>

        </div>

        {/* Monthly Comparison Bar graphs and indicators */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-[#0F172A]">Monthly Comparison</h3>
              <div className="flex items-center gap-3 text-[9px] font-mono tracking-wider text-[#64748B] uppercase font-bold">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-[#4F46E5]" /> This Year</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-[#CBD5E1]" /> Last Year</span>
              </div>
            </div>
            <span className="text-[#94A3B8] text-[9px] uppercase font-mono mt-0.5 block font-bold">Project approvals year over year</span>
          </div>

          <div className="flex justify-between items-end gap-2.5 mt-8 h-36 border-b border-[#F1F5F9] pb-1.5">
            {monthlyCompares.map((col, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex justify-center items-end gap-1 h-28">
                  {/* Last Year Bar */}
                  <div 
                    className="w-1.5 sm:w-2 bg-[#E2E8F0] rounded-t" 
                    style={{ height: `${(col.valueLY / maxCompMetric) * 100}%` }} 
                  />
                  {/* This Year Bar */}
                  <div 
                    className="w-2 sm:w-2.5 bg-[#4F46E5] rounded-t hover:bg-[#4338CA] duration-150 transition-colors" 
                    style={{ height: `${(col.valueTY / maxCompMetric) * 100}%` }} 
                  />
                </div>
                <span className="text-[9px] font-mono text-[#94A3B8] font-bold">{col.m}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Grid bottom row: Approval patterns Progress Bars vs Risk Pie Chart */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left progress bars stats */}
        <div className="md:col-span-4 p-6 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col gap-5 shadow-xs">
          <div>
            <h3 className="text-sm font-bold text-[#0F172A]">Approval Patterns</h3>
            <p className="text-[10px] text-[#64748B] font-bold mt-0.5">Most common categories analysed</p>
          </div>

          <div className="space-y-4">
            {approvalPatterns.map((pat, idx) => (
              <div key={idx} className="text-xs">
                <div className="flex justify-between items-center text-[#475569] font-semibold mb-1.5">
                  <span className="truncate pr-3">{pat.name}</span>
                  <span className="font-mono text-[#64748B] font-bold">{pat.count}</span>
                </div>
                <div className="w-full bg-[#F1F5F9] rounded-full h-1 overflow-hidden">
                  <div 
                    className="h-1 bg-[#4F46E5] rounded-full transition-all" 
                    style={{ width: `${pat.pct}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center circular donut risk assessment chart block */}
        <div className="md:col-span-4 p-6 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col gap-4 items-center shadow-xs">
          <div className="w-full">
            <h3 className="text-sm font-bold text-[#0F172A] text-left">Risk Distribution</h3>
            <p className="text-[10px] text-[#64748B] font-bold mt-0.5 text-left">Vulnerability level classifications</p>
          </div>

          {/* SVG concentric Donut block */}
          <div className="relative w-32 h-32 mt-2 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {/* Base Ring */}
              <circle cx="50" cy="50" r="35" fill="none" stroke="#F1F5F9" strokeWidth="8"/>
              
              {/* Low Risk Segment */}
              <circle 
                cx="50" 
                cy="50" 
                r="35" 
                fill="none" 
                stroke="#16A34A" 
                strokeWidth="8" 
                strokeDasharray="219.9"
                strokeDashoffset={offsetLow}
                strokeLinecap="round"
                className="origin-center transition-all duration-500"
                style={{ transform: `rotate(${rotateLow}deg)` }}
              />
              {/* Medium Risk Segment */}
              <circle 
                cx="50" 
                cy="50" 
                r="35" 
                fill="none" 
                stroke="#D97706" 
                strokeWidth="8" 
                strokeDasharray="219.9"
                strokeDashoffset={offsetMed}
                strokeLinecap="round"
                className="origin-center transition-all duration-500"
                style={{ transform: `rotate(${rotateMed}deg)` }}
              />
              {/* High Risk Segment */}
              <circle 
                cx="50" 
                cy="50" 
                r="35" 
                fill="none" 
                stroke="#DC2626" 
                strokeWidth="8" 
                strokeDasharray="219.9"
                strokeDashoffset={offsetHigh}
                strokeLinecap="round"
                className="origin-center transition-all duration-500"
                style={{ transform: `rotate(${rotateHigh}deg)` }}
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-extrabold text-[#0F172A] leading-none font-mono">{riskDistribution.total}</span>
              <span className="text-[8px] text-[#94A3B8] uppercase tracking-wider font-bold mt-1">Total Runs</span>
            </div>
          </div>

          {/* Donut Legend Indicators */}
          <div className="grid grid-cols-3 gap-3 text-[9px] font-mono tracking-wider uppercase font-bold text-[#64748B] mt-2 w-full text-center">
            <span className="flex flex-col items-center"><span className="w-2 h-2 rounded-full bg-[#16A34A] mb-1" /> Low {lowPct}%</span>
            <span className="flex flex-col items-center"><span className="w-2 h-2 rounded-full bg-[#D97706] mb-1" /> Med {medPct}%</span>
            <span className="flex flex-col items-center"><span className="w-2 h-2 rounded-full bg-[#DC2626] mb-1" /> High {highPct}%</span>
          </div>

        </div>

        {/* Right Recent Activity feed log */}
        <div className="md:col-span-4 p-6 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col gap-4 shadow-xs">
          <div>
            <h3 className="text-sm font-bold text-[#0F172A]">Recent Activity</h3>
            <p className="text-[10px] text-[#64748B] font-bold mt-0.5">Real-time estimations and pipeline logs</p>
          </div>

          <div className="flex flex-col gap-3.5 text-slate-700">
            {recentActivity.map((act, idx) => (
              <div key={idx} className="flex gap-2.5 text-[11px] leading-normal font-semibold">
                {act.type === "complete" && <CheckCircle className="w-4 h-4 text-[#16A34A] flex-shrink-0 mt-0.5" />}
                {act.type === "template" && <Zap className="w-4 h-4 text-[#4F46E5] flex-shrink-0 mt-0.5" />}
                {act.type === "alert" && <AlertTriangle className="w-4 h-4 text-[#DC2626] flex-shrink-0 mt-0.5" />}
                
                <div className="flex-1 overflow-hidden">
                  <div className="text-[#0F172A] font-bold truncate leading-tight">{act.text}</div>
                  <div className="text-[#64748B] truncate mt-0.5 text-[10px]">{act.details}</div>
                </div>
                
                <span className="text-[9px] text-[#94A3B8] font-mono text-right flex-shrink-0 ml-2 mt-0.5 font-bold">
                  {act.time}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
