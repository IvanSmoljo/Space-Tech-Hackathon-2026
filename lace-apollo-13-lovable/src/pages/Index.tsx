import { useState, useCallback, useEffect } from "react";
import { Radio, Play, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { EarthGlobe } from "@/components/EarthGlobe";
import { NegotiationOverlay } from "@/components/NegotiationOverlay";
import { JFunctionPanel } from "@/components/JFunctionPanel";
import { MetricsPanel } from "@/components/MetricsPanel";
import { TimelineSlider } from "@/components/TimelineSlider";
import { ModeToggle } from "@/components/ModeToggle";

function getSatelliteCount(year: number): number {
  if (year <= 2025) return 12000;
  if (year <= 2040) {
    const t = (year - 2025) / 15;
    return Math.round(12000 + t * 88000);
  }
  const t = (year - 2040) / 35;
  return Math.round(100000 + t * 80000);
}

function getCollisionsPrevented(year: number): number {
  if (year <= 2025) return 847;
  const yearsElapsed = year - 2025;
  return Math.round(847 + yearsElapsed * 42 + yearsElapsed * yearsElapsed * 1.8);
}

function getDeltaVSaved(year: number): number {
  if (year <= 2025) return 423.7;
  const yearsElapsed = year - 2025;
  return Math.round((423.7 + yearsElapsed * 28 + yearsElapsed * yearsElapsed * 0.9) * 10) / 10;
}

const jSteps = [
  { risk: 0.82, cost: 0.35, loss: 0.21, alpha: 0.50, beta: 0.30, gamma: 0.20, jValue: 0.517 },
  { risk: 0.95, cost: 0.35, loss: 0.60, alpha: 0.50, beta: 0.30, gamma: 0.20, jValue: 0.700 },
  { risk: 0.70, cost: 0.80, loss: 0.40, alpha: 0.50, beta: 0.30, gamma: 0.20, jValue: 0.670 },
  { risk: 0.45, cost: 0.10, loss: 0.25, alpha: 0.50, beta: 0.30, gamma: 0.20, jValue: 0.305 },
  { risk: 0.20, cost: 0.10, loss: 0.10, alpha: 0.50, beta: 0.30, gamma: 0.20, jValue: 0.150 },
  { risk: 0.12, cost: 0.08, loss: 0.06, alpha: 0.50, beta: 0.30, gamma: 0.20, jValue: 0.120 },
  { risk: 0.12, cost: 0.08, loss: 0.06, alpha: 0.50, beta: 0.30, gamma: 0.20, jValue: 0.120 },
];

export default function Index() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [year, setYear] = useState(2025);
  const [isAutonomous, setIsAutonomous] = useState(true);
  const [conflictPhase, setConflictPhase] = useState<"idle" | "alert" | "negotiating" | "resolved">("idle");
  const [conflictPair, setConflictPair] = useState<[number, number] | null>(null);
  const [extraCollisions, setExtraCollisions] = useState(0);
  const [extraDeltaV, setExtraDeltaV] = useState(0);
  const [jStep, setJStep] = useState(0);
  const [demoSatNames, setDemoSatNames] = useState<[string, string]>(["SAT-A", "SAT-B"]);

  const inDemo = conflictPhase !== "idle";
  const satelliteCount = getSatelliteCount(year);
  const collisionsPrevented = getCollisionsPrevented(year) + extraCollisions;
  const deltaVSaved = getDeltaVSaved(year) + extraDeltaV;

  const currentJ = jSteps[Math.min(jStep, jSteps.length - 1)];
  const isOptimal = jStep >= 5;

  // Auto-start demo from CDM Review link
  useEffect(() => {
    if (searchParams.get("demo") === "1" && conflictPhase === "idle") {
      const satA = searchParams.get("satA") || "SAT-A";
      const satB = searchParams.get("satB") || "SAT-B";
      setDemoSatNames([satA, satB]);
      setSearchParams({}, { replace: true });
      const i1 = Math.floor(Math.random() * 5000);
      const i2 = Math.floor(Math.random() * 5000);
      setConflictPair([i1, i2]);
      setConflictPhase("alert");
      setJStep(1);
      setTimeout(() => setConflictPhase("negotiating"), 1500);
    }
  }, [searchParams]);

  const handleRunDemo = useCallback(() => {
    if (conflictPhase !== "idle") return;
    setDemoSatNames(["STARLINK-4471", "COSMOS-2251 DEB"]);
    const i1 = Math.floor(Math.random() * Math.min(satelliteCount, 5000));
    const i2 = Math.floor(Math.random() * Math.min(satelliteCount, 5000));
    setConflictPair([i1, i2]);
    setConflictPhase("alert");
    setJStep(1);
    setTimeout(() => setConflictPhase("negotiating"), 1500);
  }, [conflictPhase, satelliteCount]);

  const handleNegotiationProgress = useCallback((step: number) => {
    setJStep(step + 1);
  }, []);

  const handleNegotiationComplete = useCallback(() => {
    setConflictPhase("resolved");
    setJStep(6);
    if (isAutonomous) {
      setExtraCollisions(p => p + 1);
      setExtraDeltaV(d => d + Math.random() * 2);
    }
  }, [isAutonomous]);

  const handleExitDemo = useCallback(() => {
    setConflictPhase("idle");
    setConflictPair(null);
    setJStep(0);
    setDemoSatNames(["SAT-A", "SAT-B"]);
  }, []);

  return (
    <div className="h-full w-full relative">
      {/* Mission Control sub-header */}
      <div className="absolute top-0 left-0 right-0 z-20 px-6 py-2 flex items-center justify-end bg-background/60 backdrop-blur-sm pointer-events-auto">
        <div className="flex items-center gap-4">
          {!inDemo ? (
            <button
              onClick={handleRunDemo}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg font-display text-xs tracking-wider transition-all
                bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 hover:border-primary/50"
            >
              <Play className="w-3.5 h-3.5" />
              RUN DEMO
            </button>
          ) : (
            <button
              onClick={handleExitDemo}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg font-display text-xs tracking-wider transition-all
                bg-destructive/10 border border-destructive/30 text-destructive hover:bg-destructive/20 hover:border-destructive/50"
            >
              <X className="w-3.5 h-3.5" />
              EXIT DEMO
            </button>
          )}
          <div className="flex items-center gap-2">
            <Radio className={`w-3 h-3 ${inDemo ? "text-neon-red animate-pulse-glow" : "text-neon-green"}`} />
            <span className="text-[10px] text-muted-foreground">
              {inDemo ? "CONJUNCTION ALERT" : "ALL CLEAR"}
            </span>
          </div>
        </div>
      </div>

      {/* 3D Globe */}
      <div className="absolute inset-0 z-0">
        <EarthGlobe
          satelliteCount={satelliteCount}
          conflictPair={conflictPair}
          conflictPhase={conflictPhase}
          isAutonomous={isAutonomous}
          satNames={demoSatNames}
        />
      </div>

      {/* Left Panel */}
      <div className="absolute left-4 top-12 bottom-4 w-80 z-10 flex flex-col gap-3 pointer-events-none">
        {!inDemo ? (
          <>
            <div className="pointer-events-auto">
              <ModeToggle isAutonomous={isAutonomous} onToggle={() => setIsAutonomous(!isAutonomous)} />
            </div>
            <div className="pointer-events-auto">
              <TimelineSlider year={year} onChange={setYear} />
            </div>
            <div className="pointer-events-auto">
              <MetricsPanel
                collisionsPrevented={collisionsPrevented}
                deltaVSaved={deltaVSaved}
                satelliteCount={satelliteCount}
                isAutonomous={isAutonomous}
              />
            </div>
          </>
        ) : (
          <>
            <div className="pointer-events-auto">
              <JFunctionPanel
                risk={currentJ.risk}
                cost={currentJ.cost}
                loss={currentJ.loss}
                alpha={currentJ.alpha}
                beta={currentJ.beta}
                gamma={currentJ.gamma}
                jValue={currentJ.jValue}
                isOptimal={isOptimal}
              />
            </div>
            <div className="pointer-events-auto">
              <NegotiationOverlay
                phase={conflictPhase}
                isAutonomous={isAutonomous}
                onComplete={handleNegotiationComplete}
                onProgress={handleNegotiationProgress}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
