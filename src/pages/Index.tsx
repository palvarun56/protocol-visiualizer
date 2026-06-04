import { useState, useRef, useEffect } from "react";
import { ProtocolCard } from "@/components/ProtocolCard";
import { AboutModal } from "@/components/AboutModal";
import { MobileIPVisualization } from "@/components/visualizations/MobileIPVisualization";
import { AODVVisualization } from "@/components/visualizations/AODVVisualization";
import { DSRVisualization } from "@/components/visualizations/DSRVisualization";
import { TCPMobileVisualization } from "@/components/visualizations/TCPMobileVisualization";
import { HandoffVisualization } from "@/components/visualizations/HandoffVisualization";
import { MACAVisualization } from "@/components/visualizations/MACAVisualization";
import { Network, Radio, Route, Wifi, WifiOff, RadioReceiver } from "lucide-react";
import { Card } from "@/components/ui/card";

type Protocol = "mobile-ip" | "aodv" | "dsr" | "tcp-mobile" | "handoff" | "maca" | null;

const protocols = [
  {
    id: "mobile-ip" as Protocol,
    title: "Mobile IP",
    description: "Protocol for mobile host routing across different networks while maintaining a permanent IP address",
    icon: Network,
  },
  {
    id: "aodv" as Protocol,
    title: "AODV",
    description: "Ad Hoc On-Demand Distance Vector routing protocol for mobile ad hoc networks",
    icon: Radio,
  },
  {
    id: "dsr" as Protocol,
    title: "DSR",
    description: "Dynamic Source Routing protocol using source routing for packet delivery in ad hoc networks",
    icon: Route,
  },
  {
    id: "tcp-mobile" as Protocol,
    title: "TCP in Mobile",
    description: "TCP behavior and challenges in mobile computing scenarios with packet loss and handoffs",
    icon: WifiOff,
  },
  {
    id: "handoff" as Protocol,
    title: "Mobile Handoff",
    description: "Process of transferring ongoing connections between base stations as mobile devices move",
    icon: Wifi,
  },
  {
    id: "maca" as Protocol,
    title: "MACA Protocol",
    description: "Multiple Access with Collision Avoidance protocol handling the hidden terminal problem",
    icon: RadioReceiver,
  },
];

const Index = () => {
  const [selectedProtocol, setSelectedProtocol] = useState<Protocol>(null);
  const visualizationRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (selectedProtocol) {
      setTimeout(() => {
        visualizationRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    }
  }, [selectedProtocol]);

  const handleProtocolSelect = (id: Protocol) => {
    setSelectedProtocol(id);
  };

  const renderVisualization = () => {
    switch (selectedProtocol) {
      case "mobile-ip":
        return <MobileIPVisualization />;
      case "aodv":
        return <AODVVisualization />;
      case "dsr":
        return <DSRVisualization />;
      case "tcp-mobile":
        return <TCPMobileVisualization />;
      case "handoff":
        return <HandoffVisualization />;
      case "maca":
        return <MACAVisualization />;
      default:
        return (
          <div className="flex items-center justify-center min-h-[400px] text-center p-8">
            <div className="space-y-6 animate-fade-in max-w-lg mx-auto">
              <div className="w-24 h-24 mx-auto bg-primary/10 rounded-full flex items-center justify-center animate-float">
                <span className="text-5xl">📡</span>
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold tracking-tight text-foreground">
                  Select a protocol to visualize
                </h3>
                <p className="text-base text-muted-foreground">
                  Click on any protocol card above to see an interactive animation showing how it works in real-time.
                </p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background selection:bg-primary/20 selection:text-primary">
      {/* Premium Header */}
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-xl sticky top-0 z-50 transition-all duration-300">
        <div className="container mx-auto px-4 lg:px-8 py-5 flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => { setSelectedProtocol(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-tech-teal flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70 group-hover:opacity-80 transition-opacity">
                Protocol Visualizer
              </h1>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-0.5">
                Mobile Computing
              </p>
            </div>
          </div>
          <AboutModal />
        </div>
      </header>

      <main className="container mx-auto px-4 lg:px-8 py-10 space-y-12">
        {/* Protocol Cards Grid */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground flex items-center gap-2">
              Available Protocols
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
            {protocols.map((protocol) => (
              <ProtocolCard
                key={protocol.id}
                title={protocol.title}
                description={protocol.description}
                icon={protocol.icon}
                onClick={() => handleProtocolSelect(protocol.id)}
                isActive={selectedProtocol === protocol.id}
              />
            ))}
          </div>
        </section>

        {/* Visualization Area */}
        <section ref={visualizationRef} className="space-y-6 scroll-mt-24">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            {selectedProtocol ? protocols.find(p => p.id === selectedProtocol)?.title + " Visualization" : "Visualization Area"}
          </h2>
          <Card className={`overflow-hidden transition-all duration-500 glassmorphism ${selectedProtocol ? 'border-primary/20 shadow-xl shadow-primary/5' : 'border-border/40 shadow-sm'}`}>
            <div className="relative bg-dot-pattern">
              {/* Subtle grid background pattern */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
              <div className="absolute inset-0 bg-background/80 backdrop-blur-[1px]"></div>
              <div className="relative z-10">
                {renderVisualization()}
              </div>
            </div>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 mt-20 py-8 bg-muted/30">
        <div className="container mx-auto px-4 text-center space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Mobile Computing Protocol Visualizations</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
