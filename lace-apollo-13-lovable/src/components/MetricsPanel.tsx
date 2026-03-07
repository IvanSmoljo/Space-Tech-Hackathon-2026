import { Fuel, Shield, Satellite, Clock } from "lucide-react";
import { useEffect, useState } from "react";

interface MetricsPanelProps {
  collisionsPrevented: number;
  deltaVSaved: number;
  satelliteCount: number;
  isAutonomous: boolean;
}

function AnimatedNumber({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const step = (value - display) / 10;
    if (Math.abs(value - display) < 0.1) {
      setDisplay(value);
      return;
    }
    const timer = setTimeout(() => setDisplay(d => d + step), 30);
    return () => clearTimeout(timer);
  }, [value, display]);

  return <>{decimals > 0 ? display.toFixed(decimals) : Math.round(display).toLocaleString()}</>;
}

export function MetricsPanel({ collisionsPrevented, deltaVSaved, satelliteCount, isAutonomous }: MetricsPanelProps) {
  return (
    <div className="panel-bg p-4">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border">
        <Shield className="w-4 h-4 text-primary" />
        <span className="font-display text-xs text-primary tracking-wider">SUSTAINABILITY METRICS</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-muted/30 rounded p-3">
          <div className="flex items-center gap-1 mb-1">
            <Shield className="w-3 h-3 text-neon-green" />
            <span className="text-[10px] text-muted-foreground">COLLISIONS PREVENTED</span>
          </div>
          <span className="text-xl font-display font-bold text-neon-green glow-green">
            <AnimatedNumber value={collisionsPrevented} />
          </span>
        </div>

        <div className="bg-muted/30 rounded p-3">
          <div className="flex items-center gap-1 mb-1">
            <Fuel className="w-3 h-3 text-neon-cyan" />
            <span className="text-[10px] text-muted-foreground">DELTA-V SAVED</span>
          </div>
          <span className="text-xl font-display font-bold text-neon-cyan glow-cyan">
            <AnimatedNumber value={deltaVSaved} decimals={1} />
          </span>
          <span className="text-[10px] text-muted-foreground ml-1">m/s</span>
        </div>

        <div className="bg-muted/30 rounded p-3">
          <div className="flex items-center gap-1 mb-1">
            <Satellite className="w-3 h-3 text-foreground" />
            <span className="text-[10px] text-muted-foreground">ACTIVE SATELLITES</span>
          </div>
          <span className="text-xl font-display font-bold">
            <AnimatedNumber value={satelliteCount} />
          </span>
        </div>

        <div className="bg-muted/30 rounded p-3">
          <div className="flex items-center gap-1 mb-1">
            <Clock className="w-3 h-3 text-neon-amber" />
            <span className="text-[10px] text-muted-foreground">AVG. RESPONSE</span>
          </div>
          <span className={`text-xl font-display font-bold ${isAutonomous ? "text-neon-green glow-green" : "text-neon-red glow-red"}`}>
            {isAutonomous ? "0.3s" : "18h"}
          </span>
        </div>
      </div>
    </div>
  );
}
