import { useEffect, useState } from "react";
import { MessageSquare, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

interface NegotiationOverlayProps {
  phase: "idle" | "alert" | "negotiating" | "resolved";
  isAutonomous: boolean;
  onComplete: () => void;
  onProgress?: (step: number, total: number) => void;
}

const autonomousMessages = [
  { agent: "A", text: "CONJUNCTION ALERT: TCA in 47 min. Miss distance: 120m.", type: "alert" as const, delay: 0 },
  { agent: "A", text: "Proposing +20m altitude increase. Cost: 0.8 m/s ΔV.", type: "proposal" as const, delay: 1200 },
  { agent: "B", text: "REJECTED. Counter: −5m phase shift. Cost: 0.1 m/s ΔV.", type: "reject" as const, delay: 2400 },
  { agent: "A", text: "Evaluating... J(phase_shift) = 0.12 < J(altitude) = 0.67", type: "analysis" as const, delay: 3600 },
  { agent: "A", text: "ACCEPTED. Executing optimal maneuver.", type: "accept" as const, delay: 4800 },
  { agent: "SYS", text: "Maneuver complete. New miss distance: 2.4 km. ✓ SAFE", type: "success" as const, delay: 6000 },
];

const manualMessages = [
  { agent: "SYS", text: "CONJUNCTION ALERT: TCA in 47 min. Miss distance: 120m.", type: "alert" as const, delay: 0 },
  { agent: "SYS", text: "Alerting Operator A via email...", type: "alert" as const, delay: 2000 },
  { agent: "SYS", text: "Waiting for response... (avg. 8–24 hrs)", type: "alert" as const, delay: 4000 },
  { agent: "SYS", text: "Operator A: \"Let me check with my team.\"", type: "proposal" as const, delay: 6000 },
  { agent: "SYS", text: "⚠ TCA approaching. No maneuver decision yet.", type: "reject" as const, delay: 8000 },
  { agent: "SYS", text: "RISK: Potential collision unresolved.", type: "reject" as const, delay: 10000 },
];

export function NegotiationOverlay({ phase, isAutonomous, onComplete, onProgress }: NegotiationOverlayProps) {
  const [visibleMessages, setVisibleMessages] = useState<number>(0);
  const messages = isAutonomous ? autonomousMessages : manualMessages;

  useEffect(() => {
    if (phase !== "negotiating") {
      if (phase === "idle") setVisibleMessages(0);
      return;
    }

    setVisibleMessages(0);
    const timers: NodeJS.Timeout[] = [];

    messages.forEach((msg, i) => {
      const timer = setTimeout(() => {
        setVisibleMessages(i + 1);
        onProgress?.(i, messages.length);
        if (i === messages.length - 1) {
          setTimeout(onComplete, 2000);
        }
      }, msg.delay);
      timers.push(timer);
    });

    return () => timers.forEach(clearTimeout);
  }, [phase, isAutonomous]);

  const getIcon = (type: string) => {
    switch (type) {
      case "alert": return <AlertTriangle className="w-3 h-3 text-neon-amber shrink-0 mt-0.5" />;
      case "reject": return <XCircle className="w-3 h-3 text-neon-red shrink-0 mt-0.5" />;
      case "accept":
      case "success": return <CheckCircle className="w-3 h-3 text-neon-green shrink-0 mt-0.5" />;
      default: return <MessageSquare className="w-3 h-3 text-primary shrink-0 mt-0.5" />;
    }
  };

  const getTextColor = (type: string) => {
    switch (type) {
      case "alert": return "text-neon-amber";
      case "reject": return "text-neon-red";
      case "accept":
      case "success": return "text-neon-green";
      default: return "text-foreground";
    }
  };

  const showPanel = phase !== "idle";

  return (
    <div className="panel-bg p-4">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border">
        <MessageSquare className="w-4 h-4 text-primary" />
        <span className="font-display text-xs text-primary tracking-wider">
          {isAutonomous ? "LACE NEGOTIATION" : "MANUAL COORDINATION"}
        </span>
        <span className={`ml-auto text-xs px-2 py-0.5 rounded ${
          isAutonomous
            ? "bg-neon-green/10 text-neon-green"
            : "bg-neon-red/10 text-neon-red"
        }`}>
          {isAutonomous ? "AUTONOMOUS" : "MANUAL"}
        </span>
      </div>

      <div className="space-y-2">
        {showPanel && visibleMessages > 0 ? (
          messages.slice(0, visibleMessages).map((msg, i) => (
            <div
              key={i}
              className="flex items-start gap-2 animate-in fade-in slide-in-from-right-2 duration-300"
            >
              {getIcon(msg.type)}
              <div className="flex-1 min-w-0">
                <span className="text-[10px] text-muted-foreground">
                  {msg.agent === "SYS" ? "SYSTEM" : `AGENT ${msg.agent}`}
                </span>
                <p className={`text-xs leading-relaxed ${getTextColor(msg.type)}`}>
                  {msg.text}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-xs text-muted-foreground text-center py-4">
            Press RUN DEMO to start negotiation
          </div>
        )}
      </div>

      {phase === "negotiating" && visibleMessages < messages.length && (
        <div className="mt-2 flex items-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse-glow" />
          <span className="text-[10px] text-muted-foreground">Processing...</span>
        </div>
      )}
    </div>
  );
}
