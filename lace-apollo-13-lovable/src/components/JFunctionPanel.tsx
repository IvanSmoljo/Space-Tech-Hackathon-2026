import { Activity, TrendingDown } from "lucide-react";

interface JFunctionPanelProps {
  risk: number;
  cost: number;
  loss: number;
  alpha: number;
  beta: number;
  gamma: number;
  jValue: number;
  isOptimal?: boolean;
}

export function JFunctionPanel({ risk, cost, loss, alpha, beta, gamma, jValue, isOptimal }: JFunctionPanelProps) {
  return (
    <div className="panel-bg p-4">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border">
        <Activity className="w-4 h-4 text-primary" />
        <span className="font-display text-xs text-primary tracking-wider">COST FUNCTION</span>
      </div>

      {/* Formula */}
      <div className="bg-muted/50 rounded p-3 mb-3 text-center">
        <span className="text-xs text-muted-foreground">J = </span>
        <span className="text-xs text-neon-cyan">α</span>
        <span className="text-xs text-muted-foreground"> · Risk + </span>
        <span className="text-xs text-neon-green">β</span>
        <span className="text-xs text-muted-foreground"> · Cost + </span>
        <span className="text-xs text-neon-amber">γ</span>
        <span className="text-xs text-muted-foreground"> · Loss</span>
      </div>

      {/* Parameters */}
      <div className="space-y-2 mb-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-neon-cyan">α (RISK WEIGHT)</span>
          <span className="text-xs font-bold transition-all duration-500">{alpha.toFixed(2)}</span>
        </div>
        <div className="w-full bg-muted rounded-full h-1">
          <div className="bg-neon-cyan h-1 rounded-full transition-all duration-500" style={{ width: `${risk * 100}%` }} />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[10px] text-neon-green">β (COST WEIGHT)</span>
          <span className="text-xs font-bold transition-all duration-500">{beta.toFixed(2)}</span>
        </div>
        <div className="w-full bg-muted rounded-full h-1">
          <div className="bg-neon-green h-1 rounded-full transition-all duration-500" style={{ width: `${cost * 100}%` }} />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[10px] text-neon-amber">γ (LOSS WEIGHT)</span>
          <span className="text-xs font-bold transition-all duration-500">{gamma.toFixed(2)}</span>
        </div>
        <div className="w-full bg-muted rounded-full h-1">
          <div className="bg-neon-amber h-1 rounded-full transition-all duration-500" style={{ width: `${loss * 100}%` }} />
        </div>
      </div>

      {/* Result */}
      <div className={`rounded p-3 flex items-center justify-between transition-all duration-500 ${isOptimal ? "bg-neon-green/10 border border-neon-green/30" : "bg-muted/30"}`}>
        <div className="flex items-center gap-2">
          <TrendingDown className={`w-4 h-4 transition-colors duration-500 ${isOptimal ? "text-neon-green" : "text-muted-foreground"}`} />
          <span className="text-xs text-muted-foreground">{isOptimal ? "J(optimal)" : "J(current)"}</span>
        </div>
        <span className={`text-lg font-display font-bold transition-all duration-500 ${isOptimal ? "text-neon-green glow-green" : "text-foreground"}`}>
          {jValue.toFixed(3)}
        </span>
      </div>
    </div>
  );
}
