import { Zap, User } from "lucide-react";

interface ModeToggleProps {
  isAutonomous: boolean;
  onToggle: () => void;
}

export function ModeToggle({ isAutonomous, onToggle }: ModeToggleProps) {
  return (
    <button
      onClick={onToggle}
      className={`panel-bg p-4 w-full text-left transition-all duration-300 cursor-pointer ${
        isAutonomous ? "border-glow-green" : "border-glow-red"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${
          isAutonomous ? "bg-neon-green/10" : "bg-neon-red/10"
        }`}>
          {isAutonomous
            ? <Zap className="w-5 h-5 text-neon-green" />
            : <User className="w-5 h-5 text-neon-red" />
          }
        </div>
        <div>
          <div className="font-display text-xs tracking-wider mb-0.5">
            {isAutonomous ? "LACE AUTONOMOUS" : "MANUAL COORDINATION"}
          </div>
          <div className="text-[10px] text-muted-foreground">
            {isAutonomous
              ? "AI agents negotiate in <1 second"
              : "Human operators coordinate via email"
            }
          </div>
        </div>
        <div className={`ml-auto w-10 h-5 rounded-full relative transition-colors ${
          isAutonomous ? "bg-neon-green/30" : "bg-neon-red/30"
        }`}>
          <div className={`absolute top-0.5 w-4 h-4 rounded-full transition-all ${
            isAutonomous ? "left-5 bg-neon-green" : "left-0.5 bg-neon-red"
          }`} />
        </div>
      </div>
    </button>
  );
}
