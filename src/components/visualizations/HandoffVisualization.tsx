import { useEffect, useState } from "react";
import { RadioTower, Smartphone, Signal, SignalLow, SignalMedium, SignalHigh } from "lucide-react";

export const HandoffVisualization = () => {
  const [position, setPosition] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPosition((prev) => (prev + 1) % 5);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const baseStations = [
    { id: "BS1", x: 150, y: 220, label: "Cell Tower Alpha" },
    { id: "BS2", x: 425, y: 220, label: "Cell Tower Beta" },
    { id: "BS3", x: 700, y: 220, label: "Cell Tower Gamma" },
  ];

  const mobileX = 100 + position * 137.5;

  const reasons: Record<number, any> = {
    0: { text: "Strong Signal from Alpha", signal: 3 },
    1: { text: "Moving away from Alpha, scanning...", signal: 2 },
    2: { text: "Handoff to Beta initiated", signal: 1 },
    3: { text: "Connected to Beta. Signal strong", signal: 3 },
    4: { text: "Handoff to Gamma", signal: 2 },
  };

  const getActiveBS = (pos: number) => {
    if (pos <= 1) return 0;
    if (pos >= 2 && pos <= 3) return 1;
    if (pos >= 4) return 2;
    return 0;
  };

  const activeBS = getActiveBS(position);

  const SignalIcon = ({ level, className }: { level: number, className?: string }) => {
    if (level === 3) return <SignalHigh className={className} />;
    if (level === 2) return <SignalMedium className={className} />;
    if (level === 1) return <SignalLow className={className} />;
    return <Signal className={className} />;
  };

  return (
    <div className="w-full h-full min-h-[450px] flex flex-col items-center justify-center p-8 bg-card relative overflow-hidden rounded-xl">
      <svg viewBox="0 0 850 450" className="w-full max-w-4xl">
        
        {/* Coverage Areas (Overlapping circles) */}
        {baseStations.map((bs, idx) => {
          const isActive = activeBS === idx;
          const isNext = activeBS + 1 === idx && (position === 1 || position === 3);
          
          let fillClass = "hsl(var(--muted))";
          let opacity = "0.05";
          
          if (isActive) {
            fillClass = "hsl(var(--primary))";
            opacity = "0.15";
          } else if (isNext) {
            fillClass = "hsl(var(--accent))";
            opacity = "0.1";
          }

          return (
            <g key={`coverage-${bs.id}`} className="transition-all duration-1000">
              <circle cx={bs.x} cy={bs.y} r="180" fill={fillClass} opacity={opacity} />
              <circle cx={bs.x} cy={bs.y} r="140" fill={fillClass} opacity={opacity} />
            </g>
          );
        })}

        {/* Base Stations (Towers) */}
        {baseStations.map((bs, idx) => {
          const isActive = activeBS === idx;
          return (
            <g key={bs.id}>
              {isActive && (
                <circle cx={bs.x} cy={bs.y - 40} r="30" fill="hsl(var(--primary))" opacity="0.1" className="animate-pulse" />
              )}
              <foreignObject x={bs.x - 24} y={bs.y - 64} width="48" height="48">
                <div className={`flex items-center justify-center w-full h-full rounded-full transition-colors duration-500 ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                  <RadioTower className="w-10 h-10" />
                </div>
              </foreignObject>
              <rect x={bs.x - 50} y={bs.y - 10} width="100" height="24" fill="hsl(var(--background))" stroke={isActive ? "hsl(var(--primary))" : "hsl(var(--border))"} rx="12" />
              <text x={bs.x} y={bs.y + 6} textAnchor="middle" fontSize="11" fontWeight="700" fill={isActive ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))"}>
                {bs.id}
              </text>
              <text x={bs.x} y={bs.y + 30} textAnchor="middle" fontSize="12" fontWeight="500" fill="hsl(var(--foreground))">
                {bs.label}
              </text>
            </g>
          );
        })}

        {/* Handoff Indicator */}
        {(position === 2 || position === 4) && (
          <g className="animate-pulse transition-all duration-500">
            <line x1={baseStations[activeBS - 1]?.x} y1="220" x2={baseStations[activeBS].x} y2="220" stroke="hsl(var(--accent))" strokeWidth="4" strokeDasharray="8,8" opacity="0.5" />
            <rect x={mobileX - 60} y="80" width="120" height="30" fill="hsl(var(--accent)/0.1)" stroke="hsl(var(--accent))" rx="15" />
            <text x={mobileX} y="100" textAnchor="middle" fontSize="12" fontWeight="700" fill="hsl(var(--accent))">
              Executing Handoff
            </text>
          </g>
        )}

        {/* Mobile Device */}
        <g className="transition-all duration-[2000ms] ease-in-out">
          {/* Signal Connection Line */}
          <line 
            x1={mobileX} 
            y1="220" 
            x2={baseStations[activeBS].x} 
            y2="220" 
            stroke="hsl(var(--primary))" 
            strokeWidth="3" 
            strokeDasharray="4,4" 
            opacity="0.6"
          />
          
          <rect x={mobileX - 24} y="196" width="48" height="48" fill="hsl(var(--card))" stroke="hsl(var(--primary))" strokeWidth="2" rx="12" className="shadow-lg" />
          <foreignObject x={mobileX - 20} y="200" width="40" height="40">
            <div className="flex items-center justify-center w-full h-full text-primary">
              <Smartphone className="w-6 h-6" />
            </div>
          </foreignObject>
          
          {/* Status Box */}
          <g transform={`translate(${mobileX}, 265)`}>
            <rect x="-80" y="0" width="160" height="44" fill="hsl(var(--background))" stroke="hsl(var(--border))" rx="8" className="shadow-sm" />
            <foreignObject x="-70" y="12" width="20" height="20">
              <SignalIcon level={reasons[position].signal} className="w-5 h-5 text-primary" />
            </foreignObject>
            <text x="-40" y="20" textAnchor="start" fontSize="10" fontWeight="600" fill="hsl(var(--foreground))">
              Status:
            </text>
            <text x="-40" y="34" textAnchor="start" fontSize="10" fill="hsl(var(--muted-foreground))">
              {reasons[position].text}
            </text>
          </g>
        </g>
      </svg>

      {/* Explanation Panel */}
      <div className="mt-8 p-5 bg-background/50 border border-border/50 rounded-lg text-sm text-foreground/90 w-full max-w-3xl leading-relaxed shadow-sm animate-fade-in">
        <h4 className="font-bold text-accent mb-2 text-base">How Mobile Handoff Works:</h4>
        <p>A Mobile Handoff (or Handover) is the process of transferring an ongoing active connection from one Base Station (Cell Tower) to another as the user moves.</p>
        <p className="mt-2">The mobile device continuously measures the signal strength of nearby towers. When it enters an overlapping coverage area, the signal from Tower A drops while the signal from Tower B strengthens. Once Tower B's signal is sufficiently stronger (and stays strong), the network coordinates a seamless switch. This allows the user to maintain their call or data session without interruption.</p>
      </div>
    </div>
  );
};
