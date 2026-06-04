import { useEffect, useState } from "react";
import { Laptop, RadioReceiver } from "lucide-react";

export const MACAVisualization = () => {
  const [phase, setPhase] = useState<"idle" | "rts" | "cts" | "data" | "ack">("idle");

  useEffect(() => {
    const cycle = ["idle", "rts", "cts", "data", "ack"] as const;
    let currentIndex = 0;

    const interval = setInterval(() => {
      currentIndex = (currentIndex + 1) % cycle.length;
      setPhase(cycle[currentIndex]);
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  const nodes = {
    A: { x: 150, y: 200, label: "Node A (Sender)", color: "hsl(var(--primary))" },
    B: { x: 425, y: 200, label: "Node B (Receiver)", color: "hsl(var(--tech-cyan))" },
    C: { x: 700, y: 200, label: "Node C (Hidden from A)", color: "hsl(var(--muted-foreground))" },
  };

  const Bubble = ({ x, y, text, color = "hsl(var(--background))", textColor = "hsl(var(--foreground))", borderColor = "hsl(var(--border))" }: any) => {
    const width = text.length * 7 + 40;
    return (
      <g transform={`translate(${x - width / 2}, ${y - 80})`} className="animate-fade-in">
        <rect width={width} height={36} rx={12} fill={color} stroke={borderColor} strokeWidth={2} style={{ filter: "drop-shadow(0px 4px 6px rgba(0,0,0,0.1))" }} />
        <polygon points={`${width / 2 - 8},36 ${width / 2 + 8},36 ${width / 2},48`} fill={color} stroke={borderColor} strokeWidth={2} />
        <rect x={width / 2 - 7} y={34} width={14} height={4} fill={color} />
        <text x={width / 2} y={23} fontSize={12} fontWeight={700} fill={textColor} textAnchor="middle">
          {text}
        </text>
      </g>
    );
  };

  const SignalWave = ({ cx, cy, color, delay = 0, size = 150 }: any) => (
    <g className="animate-pulse-slow" style={{ animationDelay: `${delay}s` }}>
      <circle cx={cx} cy={cy} r={size} fill="none" stroke={color} strokeWidth="2" opacity="0.4" strokeDasharray="10,10" />
      <circle cx={cx} cy={cy} r={size * 0.7} fill="none" stroke={color} strokeWidth="2" opacity="0.6" strokeDasharray="10,10" />
      <circle cx={cx} cy={cy} r={size * 0.4} fill={color} opacity="0.1" />
    </g>
  );

  return (
    <div className="w-full h-full min-h-[450px] flex flex-col items-center justify-center p-8 bg-card relative overflow-hidden rounded-xl">
      <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-background/80 backdrop-blur px-6 py-3 rounded-full border border-border shadow-sm">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
          Phase: 
          <span className="text-primary uppercase tracking-wider">{phase}</span>
        </h3>
      </div>

      <svg viewBox="0 0 850 400" className="w-full max-w-4xl">
        
        {/* Connection range visualization (static background) */}
        <path d="M 150 200 C 250 120, 300 120, 425 200" stroke="hsl(var(--border))" strokeWidth={2} strokeDasharray="5,5" fill="none" opacity={0.5} />
        <path d="M 425 200 C 550 120, 600 120, 700 200" stroke="hsl(var(--border))" strokeWidth={2} strokeDasharray="5,5" fill="none" opacity={0.5} />
        
        <text x={287} y={150} textAnchor="middle" fontSize={10} fill="hsl(var(--muted-foreground))" fontWeight={600}>Radio Range</text>
        <text x={562} y={150} textAnchor="middle" fontSize={10} fill="hsl(var(--muted-foreground))" fontWeight={600}>Radio Range</text>

        {/* Phase Animations */}
        {phase === "rts" && (
          <>
            <SignalWave cx={nodes.A.x} cy={nodes.A.y} color={nodes.A.color} />
            <Bubble x={nodes.A.x} y={nodes.A.y} text="Sending RTS (Request To Send)" borderColor={nodes.A.color} />
          </>
        )}

        {phase === "cts" && (
          <>
            <SignalWave cx={nodes.B.x} cy={nodes.B.y} color={nodes.B.color} />
            <Bubble x={nodes.B.x} y={nodes.B.y} text="Sending CTS (Clear To Send)" borderColor={nodes.B.color} />
            <Bubble x={nodes.C.x} y={nodes.C.y} text="Hears CTS → Defers Transmission" color="hsl(var(--destructive)/0.1)" textColor="hsl(var(--destructive))" borderColor="hsl(var(--destructive))" />
          </>
        )}

        {phase === "data" && (
          <>
            <g className="animate-pulse">
              <path d="M 150 200 L 425 200" stroke={nodes.A.color} strokeWidth={4} />
              <rect x={240} y={185} width={90} height={30} fill="hsl(var(--background))" stroke={nodes.A.color} strokeWidth={2} rx={6} />
              <text x={285} y={205} textAnchor="middle" fontSize={12} fontWeight={700} fill={nodes.A.color}>DATA Packet</text>
            </g>
            <g transform={`translate(${nodes.C.x - 30}, ${nodes.C.y - 70})`} className="animate-fade-in text-destructive">
               <rect width={60} height={30} fill="hsl(var(--background))" stroke="hsl(var(--destructive))" rx={4}/>
               <text x={30} y={20} fontSize={10} fontWeight={600} textAnchor="middle" fill="hsl(var(--destructive))">Waiting...</text>
            </g>
          </>
        )}

        {phase === "ack" && (
          <>
            <g className="animate-pulse">
              <path d="M 425 200 L 150 200" stroke={nodes.B.color} strokeWidth={4} strokeDasharray="8,4" />
              <rect x={240} y={185} width={90} height={30} fill="hsl(var(--background))" stroke={nodes.B.color} strokeWidth={2} rx={6} />
              <text x={285} y={205} textAnchor="middle" fontSize={12} fontWeight={700} fill={nodes.B.color}>ACK Packet</text>
            </g>
          </>
        )}

        {/* Nodes */}
        {Object.entries(nodes).map(([key, node]) => (
          <g key={key} className="transition-all duration-500">
            {/* Device Background */}
            <circle cx={node.x} cy={node.y} r={35} fill="hsl(var(--card))" stroke={node.color} strokeWidth={3} className="shadow-lg" />
            
            {/* Icon */}
            <foreignObject x={node.x - 16} y={node.y - 16} width={32} height={32}>
              <div className="flex items-center justify-center w-full h-full" style={{ color: node.color }}>
                {key === 'A' ? <Laptop className="w-7 h-7" /> : <RadioReceiver className="w-7 h-7" />}
              </div>
            </foreignObject>

            <text x={node.x} y={node.y + 60} textAnchor="middle" fontSize={14} fontWeight={700} fill="hsl(var(--foreground))">
              {node.label}
            </text>
          </g>
        ))}

        {/* C Node Status when Idle */}
        {phase === "idle" && (
          <Bubble x={nodes.A.x} y={nodes.A.y} text="Ready to send" color="hsl(var(--background))" borderColor="hsl(var(--border))" />
        )}
      </svg>

      {/* Explanation Panel */}
      <div className="mt-8 p-5 bg-background/50 border border-border/50 rounded-lg text-sm text-foreground/90 w-full max-w-3xl leading-relaxed shadow-sm animate-fade-in">
        <h4 className="font-bold text-primary mb-2 text-base">How MACA Works (Hidden Terminal Problem):</h4>
        <p>MACA (Multiple Access with Collision Avoidance) uses a 4-way handshake to prevent collisions in wireless networks where not all nodes can hear each other.</p>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          <li><strong>RTS:</strong> Node A sends a Request-To-Send to B.</li>
          <li><strong>CTS:</strong> Node B broadcasts a Clear-To-Send. Crucially, Node C (which cannot hear A, but <em>can</em> hear B) hears this CTS.</li>
          <li><strong>Deferral:</strong> Node C knows B is about to receive data, so C stays quiet, preventing a collision.</li>
          <li><strong>DATA & ACK:</strong> A sends the data safely, and B replies with an Acknowledgement.</li>
        </ul>
      </div>
    </div>
  );
};
