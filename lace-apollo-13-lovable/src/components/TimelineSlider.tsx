import { Calendar } from "lucide-react";

interface TimelineSliderProps {
  year: number;
  onChange: (year: number) => void;
}

export function TimelineSlider({ year, onChange }: TimelineSliderProps) {
  return (
    <div className="panel-bg p-4">
      <div className="flex items-center gap-2 mb-3">
        <Calendar className="w-4 h-4 text-primary" />
        <span className="font-display text-xs text-primary tracking-wider">TIMELINE</span>
        <span className="ml-auto font-display text-lg font-bold text-foreground">{year}</span>
      </div>

      <input
        type="range"
        min={2025}
        max={2075}
        value={year}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-muted rounded-full appearance-none cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:h-4
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-primary
          [&::-webkit-slider-thumb]:shadow-[0_0_10px_hsl(180_100%_50%_/_0.5)]
          [&::-webkit-slider-thumb]:cursor-pointer"
      />

      <div className="flex justify-between mt-1">
        <span className="text-[10px] text-muted-foreground">2025</span>
        <span className="text-[10px] text-muted-foreground">2040</span>
        <span className="text-[10px] text-muted-foreground">2075</span>
      </div>
    </div>
  );
}
