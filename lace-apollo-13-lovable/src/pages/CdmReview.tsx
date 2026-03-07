import { useState } from "react";
import { Shield, AlertTriangle, ChevronRight, Filter, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
type Status = "ACTIVE" | "MONITORING" | "RESOLVED" | "MANEUVER_PLANNED";

interface CDM {
  id: string;
  satA: string;
  satB: string;
  severity: Severity;
  tca: string;
  missDistance: number;
  riskScore: number;
  status: Status;
  action: string;
  summary: string;
}

const mockCDMs: CDM[] = [
  { id: "CDM-2025-4471", satA: "STARLINK-4471", satB: "COSMOS-2251 DEB", severity: "CRITICAL", tca: "2025-07-14 03:22", missDistance: 48, riskScore: 0.94, status: "ACTIVE", action: "Immediate avoidance maneuver", summary: "Close approach between Starlink-4471 and Cosmos-2251 debris fragment. Miss distance below 50m threshold. LACE recommends immediate phase shift maneuver with ΔV cost of 0.12 m/s. Risk of secondary debris generation if unresolved." },
  { id: "CDM-2025-4472", satA: "ONEWEB-0312", satB: "FENGYUN-1C DEB", severity: "HIGH", tca: "2025-07-14 11:47", missDistance: 185, riskScore: 0.78, status: "MANEUVER_PLANNED", action: "Phase shift scheduled", summary: "Conjunction with FengYun-1C debris. LACE agents have negotiated a phase shift for OneWeb-0312. Maneuver window opens at T-30 min. Estimated ΔV: 0.08 m/s." },
  { id: "CDM-2025-4473", satA: "SENTINEL-6A", satB: "SL-8 R/B", severity: "MEDIUM", tca: "2025-07-15 07:13", missDistance: 420, riskScore: 0.45, status: "MONITORING", action: "Monitor — reassess at T-6h", summary: "Moderate conjunction risk with SL-8 rocket body. Current trajectory shows miss distance within monitoring threshold. LACE will reassess with updated TLE at T-6 hours." },
  { id: "CDM-2025-4474", satA: "STARLINK-5102", satB: "STARLINK-5211", severity: "HIGH", tca: "2025-07-14 18:30", missDistance: 95, riskScore: 0.82, status: "ACTIVE", action: "Co-op maneuver negotiation", summary: "Intra-constellation conjunction. Both satellites operated by same fleet. LACE agents coordinating cooperative avoidance — both satellites can share maneuver cost for optimal J-function outcome." },
  { id: "CDM-2025-4475", satA: "IRIDIUM-33 DEB", satB: "KUIPER-0088", severity: "LOW", tca: "2025-07-16 22:05", missDistance: 1200, riskScore: 0.15, status: "MONITORING", action: "No action required", summary: "Low-risk conjunction. Miss distance well above threshold. Monitoring for trajectory changes due to atmospheric drag variations." },
  { id: "CDM-2025-4476", satA: "ASTRA-3B", satB: "COSMOS-1408 DEB", severity: "CRITICAL", tca: "2025-07-14 06:18", missDistance: 32, riskScore: 0.97, status: "MANEUVER_PLANNED", action: "Altitude raise maneuver", summary: "Very close approach with Cosmos-1408 ASAT debris. LACE recommends +15m altitude raise. Maneuver burn scheduled for T-45 min. Fuel cost: 0.22 m/s ΔV." },
  { id: "CDM-2025-4477", satA: "TELESAT-LEO-12", satB: "CZ-6A DEB", severity: "MEDIUM", tca: "2025-07-15 14:50", missDistance: 350, riskScore: 0.52, status: "ACTIVE", action: "Evaluate maneuver options", summary: "Mid-risk conjunction with recent CZ-6A debris. LACE evaluating multiple avoidance strategies. J(phase_shift) = 0.31, J(altitude) = 0.44. Awaiting operator confirmation." },
  { id: "CDM-2025-4478", satA: "GLOBALSTAR-FM15", satB: "PEGASUS DEB", severity: "LOW", tca: "2025-07-17 09:30", missDistance: 2100, riskScore: 0.08, status: "RESOLVED", action: "Resolved — no maneuver needed", summary: "Initial conjunction warning resolved after updated ephemeris. Miss distance increased to safe range. No action required." },
];

const severityColor: Record<Severity, string> = {
  CRITICAL: "text-neon-red",
  HIGH: "text-neon-amber",
  MEDIUM: "text-foreground",
  LOW: "text-muted-foreground",
};

const severityBg: Record<Severity, string> = {
  CRITICAL: "bg-neon-red/15 border-neon-red/30",
  HIGH: "bg-neon-amber/15 border-neon-amber/30",
  MEDIUM: "bg-muted/50 border-border",
  LOW: "bg-muted/30 border-border",
};

const statusColor: Record<Status, string> = {
  ACTIVE: "text-neon-red",
  MONITORING: "text-neon-amber",
  MANEUVER_PLANNED: "text-neon-cyan",
  RESOLVED: "text-neon-green",
};

export default function CdmReview() {
  const [filterSeverity, setFilterSeverity] = useState<Severity | "ALL">("ALL");
  const [filterStatus, setFilterStatus] = useState<Status | "ALL">("ALL");
  const [selectedCDM, setSelectedCDM] = useState<CDM | null>(null);
  const navigate = useNavigate();

  const filtered = mockCDMs.filter(c => {
    if (filterSeverity !== "ALL" && c.severity !== filterSeverity) return false;
    if (filterStatus !== "ALL" && c.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="h-full flex flex-col p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-neon-amber/10 border border-neon-amber/20">
            <Shield className="w-5 h-5 text-neon-amber" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-wider text-foreground">CDM REVIEW</h1>
            <p className="text-xs text-muted-foreground">Conjunction Data Messages — Active Alerts</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <AlertTriangle className="w-3.5 h-3.5 text-neon-amber" />
          <span className="font-display">{mockCDMs.filter(c => c.status === "ACTIVE").length} ACTIVE</span>
          <span className="mx-1 text-border">|</span>
          <span className="font-display">{mockCDMs.length} TOTAL</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        <Filter className="w-3.5 h-3.5 text-muted-foreground" />
        <div className="flex gap-1">
          {(["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"] as const).map(s => (
            <button
              key={s}
              onClick={() => setFilterSeverity(s)}
              className={`px-2.5 py-1 rounded text-[10px] font-display tracking-wider border transition-all ${
                filterSeverity === s
                  ? "bg-primary/15 border-primary/30 text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="w-px h-4 bg-border" />
        <div className="flex gap-1">
          {(["ALL", "ACTIVE", "MONITORING", "MANEUVER_PLANNED", "RESOLVED"] as const).map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-2.5 py-1 rounded text-[10px] font-display tracking-wider border transition-all ${
                filterStatus === s
                  ? "bg-primary/15 border-primary/30 text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"
              }`}
            >
              {s.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto">
        <div className="panel-bg overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">ALERT ID</th>
                <th className="text-left px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">SATELLITE PAIR</th>
                <th className="text-left px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">SEVERITY</th>
                <th className="text-left px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">TCA</th>
                <th className="text-right px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">MISS DIST</th>
                <th className="text-right px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">RISK</th>
                <th className="text-left px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">STATUS</th>
                <th className="text-left px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">ACTION</th>
                <th className="px-2 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(cdm => (
                <tr
                  key={cdm.id}
                  onClick={() => setSelectedCDM(cdm)}
                  className="border-b border-border/50 hover:bg-muted/20 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 font-display text-foreground">{cdm.id}</td>
                  <td className="px-4 py-3">
                    <span className="text-foreground">{cdm.satA}</span>
                    <span className="text-muted-foreground mx-1">×</span>
                    <span className="text-foreground">{cdm.satB}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-display ${severityBg[cdm.severity]} ${severityColor[cdm.severity]}`}>
                      {cdm.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground font-display">{cdm.tca}</td>
                  <td className="px-4 py-3 text-right font-display text-foreground">{cdm.missDistance}m</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`font-display font-bold ${cdm.riskScore >= 0.8 ? "text-neon-red" : cdm.riskScore >= 0.4 ? "text-neon-amber" : "text-neon-green"}`}>
                      {cdm.riskScore.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] font-display ${statusColor[cdm.status]}`}>
                      {cdm.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{cdm.action}</td>
                  <td className="px-2 py-3">
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Drawer */}
      <Sheet open={!!selectedCDM} onOpenChange={() => setSelectedCDM(null)}>
        <SheetContent className="bg-card border-border w-[400px] sm:w-[450px]">
          {selectedCDM && (
            <>
              <SheetHeader>
                <SheetTitle className="font-display text-sm tracking-wider text-primary">
                  {selectedCDM.id}
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground">
                  Conjunction Data Message Detail
                </SheetDescription>
              </SheetHeader>

              <div className="mt-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-muted/30 rounded p-3">
                    <div className="text-[10px] text-muted-foreground mb-1">SATELLITE A</div>
                    <div className="text-xs font-display text-foreground">{selectedCDM.satA}</div>
                  </div>
                  <div className="bg-muted/30 rounded p-3">
                    <div className="text-[10px] text-muted-foreground mb-1">SATELLITE B</div>
                    <div className="text-xs font-display text-foreground">{selectedCDM.satB}</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-muted/30 rounded p-3">
                    <div className="text-[10px] text-muted-foreground mb-1">SEVERITY</div>
                    <div className={`text-xs font-display font-bold ${severityColor[selectedCDM.severity]}`}>
                      {selectedCDM.severity}
                    </div>
                  </div>
                  <div className="bg-muted/30 rounded p-3">
                    <div className="text-[10px] text-muted-foreground mb-1">MISS DISTANCE</div>
                    <div className="text-xs font-display text-foreground">{selectedCDM.missDistance}m</div>
                  </div>
                  <div className="bg-muted/30 rounded p-3">
                    <div className="text-[10px] text-muted-foreground mb-1">RISK SCORE</div>
                    <div className={`text-xs font-display font-bold ${selectedCDM.riskScore >= 0.8 ? "text-neon-red" : selectedCDM.riskScore >= 0.4 ? "text-neon-amber" : "text-neon-green"}`}>
                      {selectedCDM.riskScore.toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="bg-muted/30 rounded p-3">
                  <div className="text-[10px] text-muted-foreground mb-1">TCA</div>
                  <div className="text-xs font-display text-foreground">{selectedCDM.tca} UTC</div>
                </div>

                <div className="bg-muted/30 rounded p-3">
                  <div className="text-[10px] text-muted-foreground mb-2">ANALYSIS</div>
                  <p className="text-xs text-foreground leading-relaxed">{selectedCDM.summary}</p>
                </div>

                <div className="bg-muted/30 rounded p-3">
                  <div className="text-[10px] text-muted-foreground mb-1">RECOMMENDED ACTION</div>
                  <div className="text-xs text-foreground">{selectedCDM.action}</div>
                </div>

                <button
                  onClick={() => navigate(`/?demo=1&satA=${encodeURIComponent(selectedCDM.satA)}&satB=${encodeURIComponent(selectedCDM.satB)}`)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-display text-xs tracking-wider transition-all
                    bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 hover:border-primary/50"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  OPEN IN MISSION CONTROL
                </button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
