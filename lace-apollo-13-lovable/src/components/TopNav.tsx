import { Satellite, Shield, Rocket } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const navItems = [
  { label: "MISSION CONTROL", path: "/", icon: Satellite },
  { label: "CDM REVIEW", path: "/cdm-review", icon: Shield },
  { label: "FLEET", path: "/fleet", icon: Rocket },
];

export function TopNav() {
  const location = useLocation();

  return (
    <nav className="h-11 flex items-center px-4 border-b border-border bg-background/90 backdrop-blur-sm z-30 shrink-0">
      <div className="flex items-center gap-2 mr-6">
        <div className="p-1 rounded bg-primary/10">
          <Satellite className="w-4 h-4 text-primary" />
        </div>
        <span className="font-display text-xs font-bold tracking-widest text-primary glow-cyan">
          LACE
        </span>
      </div>

      <div className="flex items-center gap-1">
        {navItems.map(({ label, path, icon: Icon }) => {
          const active = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-display tracking-wider transition-all ${
                active
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/30 border border-transparent"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </Link>
          );
        })}
      </div>

      <div className="ml-auto text-[10px] text-muted-foreground font-display">
        {new Date().toISOString().slice(0, 19).replace("T", " ")} UTC
      </div>
    </nav>
  );
}
