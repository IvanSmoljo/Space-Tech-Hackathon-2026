import { useState } from "react";
import { Rocket, Circle, ChevronRight } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

type OrbitBand = "LEO" | "MEO" | "SSO" | "VLEO";
type MissionType = "COMMS" | "EO" | "NAV" | "SCIENCE" | "IOD";
type SatStatus = "OPERATIONAL" | "STANDBY" | "MANEUVERING" | "DECOMMISSIONED";

interface Sat {
  name: string;
  operator: string;
  orbit: OrbitBand;
  mission: MissionType;
  maneuverCost: number;
  status: SatStatus;
  activeAlerts: number;
  altitude: number;
  inclination: number;
  constraints: string;
  recentNegotiations: { date: string; counterpart: string; outcome: string; deltaV: number }[];
}

const mockSats: Sat[] = [
  { name: "STARLINK-4471", operator: "SpaceX", orbit: "LEO", mission: "COMMS", maneuverCost: 0.12, status: "OPERATIONAL", activeAlerts: 2, altitude: 550, inclination: 53.0, constraints: "Max ΔV budget: 15 m/s remaining. Avoid maneuvers during Ka-band downlink windows (every 45 min).", recentNegotiations: [
    { date: "2025-07-13", counterpart: "COSMOS-2251 DEB", outcome: "Phase shift executed", deltaV: 0.12 },
    { date: "2025-07-10", counterpart: "FENGYUN-1C DEB", outcome: "No maneuver needed", deltaV: 0 },
  ]},
  { name: "ONEWEB-0312", operator: "OneWeb", orbit: "LEO", mission: "COMMS", maneuverCost: 0.08, status: "MANEUVERING", activeAlerts: 1, altitude: 1200, inclination: 87.9, constraints: "Polar orbit limits lateral maneuver options. Prefer along-track adjustments only.", recentNegotiations: [
    { date: "2025-07-14", counterpart: "FENGYUN-1C DEB", outcome: "Maneuver planned", deltaV: 0.08 },
  ]},
  { name: "SENTINEL-6A", operator: "ESA/EUMETSAT", orbit: "LEO", mission: "EO", maneuverCost: 0.45, status: "OPERATIONAL", activeAlerts: 1, altitude: 1336, inclination: 66.0, constraints: "High-priority science mission. Maneuvers require 48h advance coordination with ground segment. Strict orbit maintenance requirements.", recentNegotiations: [
    { date: "2025-07-08", counterpart: "SL-16 R/B", outcome: "Altitude raise", deltaV: 0.31 },
  ]},
  { name: "KUIPER-0088", operator: "Amazon", orbit: "LEO", mission: "COMMS", maneuverCost: 0.06, status: "OPERATIONAL", activeAlerts: 0, altitude: 590, inclination: 33.0, constraints: "New constellation satellite with full ΔV budget. Autonomous maneuver capable.", recentNegotiations: []},
  { name: "ASTRA-3B", operator: "Astra", orbit: "VLEO", mission: "IOD", maneuverCost: 0.22, status: "OPERATIONAL", activeAlerts: 1, altitude: 380, inclination: 97.4, constraints: "VLEO orbit with high drag. Limited remaining propellant. Prefer drag-based maneuvers over thruster burns.", recentNegotiations: [
    { date: "2025-07-14", counterpart: "COSMOS-1408 DEB", outcome: "Altitude raise planned", deltaV: 0.22 },
    { date: "2025-07-11", counterpart: "CZ-2C DEB", outcome: "Drag maneuver", deltaV: 0.01 },
  ]},
  { name: "TELESAT-LEO-12", operator: "Telesat", orbit: "LEO", mission: "COMMS", maneuverCost: 0.15, status: "OPERATIONAL", activeAlerts: 1, altitude: 1015, inclination: 98.9, constraints: "SSO-like orbit. Coordinate maneuvers with ground station pass schedule.", recentNegotiations: [
    { date: "2025-07-12", counterpart: "NOAA-17 DEB", outcome: "Co-op avoidance", deltaV: 0.09 },
  ]},
  { name: "GLOBALSTAR-FM15", operator: "Globalstar", orbit: "LEO", mission: "COMMS", maneuverCost: 0.30, status: "STANDBY", activeAlerts: 0, altitude: 1414, inclination: 52.0, constraints: "Legacy satellite. Limited propulsion capability. End-of-life deorbit within 2 years.", recentNegotiations: []},
  { name: "ICESAT-2", operator: "NASA", orbit: "SSO", mission: "SCIENCE", maneuverCost: 0.55, status: "OPERATIONAL", activeAlerts: 0, altitude: 496, inclination: 92.0, constraints: "Precision orbit for laser altimetry. Any maneuver degrades science data for 72h. Requires NASA HQ approval.", recentNegotiations: [
    { date: "2025-06-28", counterpart: "H-2A DEB", outcome: "Counterpart maneuvered", deltaV: 0 },
  ]},
];

const statusColor: Record<SatStatus, string> = {
  OPERATIONAL: "text-neon-green",
  STANDBY: "text-neon-amber",
  MANEUVERING: "text-neon-cyan",
  DECOMMISSIONED: "text-muted-foreground",
};

const statusDot: Record<SatStatus, string> = {
  OPERATIONAL: "fill-neon-green text-neon-green",
  STANDBY: "fill-neon-amber text-neon-amber",
  MANEUVERING: "fill-neon-cyan text-neon-cyan",
  DECOMMISSIONED: "fill-muted-foreground text-muted-foreground",
};

export default function Fleet() {
  const [selectedSat, setSelectedSat] = useState<Sat | null>(null);

  return (
    <div className="h-full flex flex-col p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
            <Rocket className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-wider text-foreground">FLEET</h1>
            <p className="text-xs text-muted-foreground">Tracked Satellites & Operational Status</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground font-display">
          <span className="flex items-center gap-1.5"><Circle className="w-2 h-2 fill-neon-green text-neon-green" />{mockSats.filter(s => s.status === "OPERATIONAL").length} OPS</span>
          <span className="flex items-center gap-1.5"><Circle className="w-2 h-2 fill-neon-cyan text-neon-cyan" />{mockSats.filter(s => s.status === "MANEUVERING").length} MNV</span>
          <span className="flex items-center gap-1.5"><Circle className="w-2 h-2 fill-neon-amber text-neon-amber" />{mockSats.filter(s => s.status === "STANDBY").length} STBY</span>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto">
        <div className="panel-bg overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">SATELLITE</th>
                <th className="text-left px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">OPERATOR</th>
                <th className="text-left px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">ORBIT</th>
                <th className="text-left px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">MISSION</th>
                <th className="text-right px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">MNV COST</th>
                <th className="text-left px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">STATUS</th>
                <th className="text-right px-4 py-3 font-display text-[10px] tracking-wider text-muted-foreground">ALERTS</th>
                <th className="px-2 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {mockSats.map(sat => (
                <tr
                  key={sat.name}
                  onClick={() => setSelectedSat(sat)}
                  className="border-b border-border/50 hover:bg-muted/20 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 font-display text-foreground">{sat.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{sat.operator}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded bg-muted/50 border border-border text-[10px] font-display text-foreground">
                      {sat.orbit}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground font-display">{sat.mission}</td>
                  <td className="px-4 py-3 text-right font-display text-foreground">{sat.maneuverCost.toFixed(2)} m/s</td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-1.5">
                      <Circle className={`w-2 h-2 ${statusDot[sat.status]}`} />
                      <span className={`text-[10px] font-display ${statusColor[sat.status]}`}>{sat.status}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {sat.activeAlerts > 0 ? (
                      <span className="px-2 py-0.5 rounded bg-neon-red/15 border border-neon-red/30 text-neon-red text-[10px] font-display font-bold">
                        {sat.activeAlerts}
                      </span>
                    ) : (
                      <span className="text-muted-foreground text-[10px]">—</span>
                    )}
                  </td>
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
      <Sheet open={!!selectedSat} onOpenChange={() => setSelectedSat(null)}>
        <SheetContent className="bg-card border-border w-[400px] sm:w-[450px]">
          {selectedSat && (
            <>
              <SheetHeader>
                <SheetTitle className="font-display text-sm tracking-wider text-primary">
                  {selectedSat.name}
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground">
                  {selectedSat.operator} — {selectedSat.mission} Mission
                </SheetDescription>
              </SheetHeader>

              <div className="mt-6 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-muted/30 rounded p-3">
                    <div className="text-[10px] text-muted-foreground mb-1">ALTITUDE</div>
                    <div className="text-xs font-display text-foreground">{selectedSat.altitude} km</div>
                  </div>
                  <div className="bg-muted/30 rounded p-3">
                    <div className="text-[10px] text-muted-foreground mb-1">INCLINATION</div>
                    <div className="text-xs font-display text-foreground">{selectedSat.inclination}°</div>
                  </div>
                  <div className="bg-muted/30 rounded p-3">
                    <div className="text-[10px] text-muted-foreground mb-1">STATUS</div>
                    <div className={`text-xs font-display font-bold ${statusColor[selectedSat.status]}`}>
                      {selectedSat.status}
                    </div>
                  </div>
                </div>

                <div className="bg-muted/30 rounded p-3">
                  <div className="text-[10px] text-muted-foreground mb-2">OPERATIONAL CONSTRAINTS</div>
                  <p className="text-xs text-foreground leading-relaxed">{selectedSat.constraints}</p>
                </div>

                <div>
                  <div className="text-[10px] text-muted-foreground font-display tracking-wider mb-2">RECENT NEGOTIATIONS</div>
                  {selectedSat.recentNegotiations.length === 0 ? (
                    <div className="bg-muted/30 rounded p-3 text-xs text-muted-foreground text-center">
                      No recent negotiations
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedSat.recentNegotiations.map((neg, i) => (
                        <div key={i} className="bg-muted/30 rounded p-3">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] text-muted-foreground font-display">{neg.date}</span>
                            <span className="text-[10px] font-display text-neon-cyan">{neg.deltaV > 0 ? `${neg.deltaV} m/s ΔV` : "0 ΔV"}</span>
                          </div>
                          <div className="text-xs text-foreground">
                            vs <span className="text-primary">{neg.counterpart}</span>
                          </div>
                          <div className="text-[10px] text-neon-green mt-0.5">{neg.outcome}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
