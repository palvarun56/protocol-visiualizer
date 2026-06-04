import { useEffect, useState } from "react";
import { Smartphone, Server, Wifi, ShieldAlert, CheckCircle2 } from "lucide-react";

export const TCPMobileVisualization = () => {
  const [packetPosition, setPacketPosition] = useState(0);
  const [congestionWindow, setCongestionWindow] = useState(1);
  const [isTimeout, setIsTimeout] = useState(false);

  // Animation logic
  useEffect(() => {
    const interval = setInterval(() => {
      setPacketPosition((prev) => {
        const next = (prev + 1) % 4;
        if (next === 3) {
          setIsTimeout(true);
          setTimeout(() => setIsTimeout(false), 1200);
        }
        return next;
      });

      setCongestionWindow((prev) => {
        if (packetPosition === 3) return 1; // Drop to 1 on timeout
        return Math.min(prev + 1, 8); // Additive increase
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [packetPosition]);

  return (
    <div className="w-full h-full min-h-[450px] flex flex-col items-center justify-center p-8 bg-card relative overflow-hidden rounded-xl">
      <div className="absolute top-4 right-6 flex items-center gap-4 bg-background/80 backdrop-blur px-4 py-2 rounded-full border border-border/50 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-tech-cyan animate-pulse" />
          <span className="text-xs font-semibold">Data Packet</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <span className="text-xs font-semibold">ACK</span>
        </div>
      </div>

      <svg viewBox="0 0 850 450" className="w-full max-w-4xl">
        {/* ========== BACKGROUND CONNECTIONS ========== */}
        <path d="M 150 200 C 250 200, 300 200, 425 200" stroke="hsl(var(--primary))" strokeWidth="2" strokeDasharray="6,6" fill="none" opacity="0.3" />
        <path d="M 425 200 C 550 200, 600 200, 700 200" stroke="hsl(var(--primary))" strokeWidth="2" fill="none" opacity="0.3" />

        {/* ========== NETWORK CLOUD ========== */}
        <g>
          <ellipse cx="425" cy="200" rx="90" ry="60" fill="hsl(var(--accent))" opacity="0.1" />
          <ellipse cx="425" cy="200" rx="110" ry="75" fill="hsl(var(--accent))" opacity="0.05" />
          <foreignObject x="395" y="150" width="60" height="60">
            <div className="flex items-center justify-center w-full h-full text-accent">
              <Wifi className="w-10 h-10 opacity-70" />
            </div>
          </foreignObject>
          <text x="425" y="245" textAnchor="middle" fontSize="14" fontWeight="600" fill="hsl(var(--foreground))">
            Wireless Network
          </text>
          <text x="425" y="265" textAnchor="middle" fontSize="11" fill="hsl(var(--muted-foreground))">
            (Variable Delay / Loss)
          </text>
        </g>

        {/* ========== MOBILE DEVICE ========== */}
        <g>
          <rect x="70" y="130" width="160" height="220" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="2" rx="16" className="shadow-lg" />
          <foreignObject x="110" y="150" width="80" height="80">
            <div className="flex items-center justify-center w-full h-full text-primary bg-primary/10 rounded-full">
              <Smartphone className="w-12 h-12" />
            </div>
          </foreignObject>
          <text x="150" y="260" textAnchor="middle" fontSize="16" fontWeight="700" fill="hsl(var(--foreground))">
            Mobile Sender
          </text>
          <text x="150" y="280" textAnchor="middle" fontSize="12" fill="hsl(var(--muted-foreground))" fontWeight="500">
            TCP Source
          </text>
        </g>

        {/* ========== SERVER ========== */}
        <g>
          <rect x="620" y="130" width="160" height="220" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="2" rx="16" />
          <foreignObject x="660" y="150" width="80" height="80">
            <div className="flex items-center justify-center w-full h-full text-tech-teal bg-tech-teal/10 rounded-full">
              <Server className="w-12 h-12" />
            </div>
          </foreignObject>
          <text x="700" y="260" textAnchor="middle" fontSize="16" fontWeight="700" fill="hsl(var(--foreground))">
            Fixed Server
          </text>
          <text x="700" y="280" textAnchor="middle" fontSize="12" fill="hsl(var(--muted-foreground))" fontWeight="500">
            TCP Receiver
          </text>
        </g>

        {/* ========== DATA PACKET HOPS ========== */}
        {packetPosition === 1 && (
          <g>
            <circle cx="280" cy="200" r="14" fill="hsl(var(--tech-cyan))" className="animate-pulse" />
            <text x="280" y="204" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">D</text>
            <rect x="230" y="140" width="100" height="24" fill="hsl(var(--background))" stroke="hsl(var(--border))" rx="12" />
            <text x="280" y="156" textAnchor="middle" fontSize="11" fontWeight="600" fill="hsl(var(--foreground))">Sending Data</text>
          </g>
        )}
        
        {packetPosition === 2 && (
          <g>
            <circle cx="580" cy="200" r="14" fill="hsl(var(--tech-cyan))" className="animate-pulse" />
            <text x="580" y="204" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">D</text>
            <rect x="530" y="140" width="100" height="24" fill="hsl(var(--background))" stroke="hsl(var(--border))" rx="12" />
            <text x="580" y="156" textAnchor="middle" fontSize="11" fontWeight="600" fill="hsl(var(--foreground))">Received</text>
          </g>
        )}

        {/* ACK RETURN */}
        {packetPosition === 3 && (
          <g>
            <circle cx="425" cy="200" r="14" fill="hsl(var(--primary))" />
            <text x="425" y="204" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">A</text>
            <rect x="365" y="100" width="120" height="24" fill="hsl(var(--destructive)/0.1)" stroke="hsl(var(--destructive)/0.5)" rx="12" />
            <text x="425" y="116" textAnchor="middle" fontSize="11" fontWeight="600" fill="hsl(var(--destructive))">Packet Dropped!</text>
          </g>
        )}

        {/* ========== CWND BARS ========== */}
        <g>
          <rect x="70" y="380" width="710" height="60" fill="hsl(var(--muted)/0.3)" rx="8" />
          <text x="150" y="415" textAnchor="middle" fontSize="14" fontWeight="700" fill="hsl(var(--foreground))">
            Congestion Window (cwnd):
          </text>
          <text x="250" y="415" textAnchor="start" fontSize="14" fontWeight="700" fill="hsl(var(--primary))">
            {congestionWindow} MSS
          </text>

          <g transform="translate(350, 395)">
            {[...Array(8)].map((_, i) => (
              <rect
                key={i}
                x={i * 35}
                y="0"
                width="25"
                height="30"
                fill={i < congestionWindow ? "hsl(var(--primary))" : "hsl(var(--muted))"}
                opacity={i < congestionWindow ? 1 : 0.3}
                rx="4"
                className="transition-all duration-300"
              />
            ))}
          </g>
        </g>

        {/* Timeout / Action Indicator */}
        {isTimeout && (
          <g transform="translate(425, 300)" className="animate-fade-in">
            <circle cx="0" cy="0" r="30" fill="hsl(var(--destructive)/0.1)" />
            <foreignObject x="-20" y="-20" width="40" height="40">
              <ShieldAlert className="w-10 h-10 text-destructive" />
            </foreignObject>
            <rect x="-60" y="40" width="120" height="24" fill="hsl(var(--background))" stroke="hsl(var(--destructive))" rx="12" />
            <text x="0" y="56" textAnchor="middle" fontSize="11" fontWeight="700" fill="hsl(var(--destructive))">
              Timeout → cwnd = 1
            </text>
          </g>
        )}
        
        {packetPosition === 0 && !isTimeout && (
          <g transform="translate(425, 300)" className="animate-fade-in">
            <circle cx="0" cy="0" r="30" fill="hsl(var(--tech-teal)/0.1)" />
            <foreignObject x="-20" y="-20" width="40" height="40">
              <CheckCircle2 className="w-10 h-10 text-tech-teal" />
            </foreignObject>
            <rect x="-60" y="40" width="120" height="24" fill="hsl(var(--background))" stroke="hsl(var(--tech-teal))" rx="12" />
            <text x="0" y="56" textAnchor="middle" fontSize="11" fontWeight="700" fill="hsl(var(--tech-teal))">
              Additive Increase
            </text>
          </g>
        )}
      </svg>

      {/* Explanation Panel */}
      <div className="mt-8 p-5 bg-background/50 border border-border/50 rounded-lg text-sm text-foreground/90 w-full max-w-3xl leading-relaxed shadow-sm animate-fade-in">
        <h4 className="font-bold text-destructive mb-2 text-base">How TCP behaves in Mobile Environments:</h4>
        <p>TCP was designed for wired networks where packet loss almost always means <strong>network congestion</strong>. However, in wireless environments, packet loss is frequently caused by poor signal, interference, or handoffs.</p>
        <p className="mt-2">When the Mobile Sender experiences a timeout (due to a wireless drop), standard TCP wrongly assumes congestion. It immediately <strong>drastically reduces its Congestion Window (cwnd)</strong> and goes into slow-start. This causes massive, unnecessary drops in throughput in mobile networks, which is why specialized mobile TCP variants (like I-TCP or Snoop TCP) are required to hide wireless losses from the TCP sender.</p>
      </div>
    </div>
  );
};
