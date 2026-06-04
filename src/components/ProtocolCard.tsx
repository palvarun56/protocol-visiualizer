import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface ProtocolCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  onClick: () => void;
  isActive: boolean;
}

export const ProtocolCard = ({ title, description, icon: Icon, onClick, isActive }: ProtocolCardProps) => {
  return (
    <Card
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className={`protocol-card cursor-pointer outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 overflow-hidden relative group transition-all duration-500 ${
        isActive 
          ? "border-primary bg-primary/5 ring-1 ring-primary/20" 
          : "border-border/40 hover:border-primary/30 glassmorphism hover:bg-card/80"
      }`}
    >
      {/* Subtle hover gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      
      <CardHeader className="relative z-10 pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl mb-2 flex items-center gap-2 font-medium tracking-tight">
              <div className={`p-2 rounded-md transition-colors duration-300 ${isActive ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"}`}>
                <Icon className="h-5 w-5" />
              </div>
              <span className={isActive ? "text-primary font-semibold" : ""}>{title}</span>
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed">{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="relative z-10 pt-0">
        <div className={`text-xs font-medium transition-colors duration-300 ${isActive ? "text-primary" : "text-muted-foreground/60 group-hover:text-primary/70"}`}>
          {isActive ? "Viewing visualization" : "Click to view visualization"}
        </div>
      </CardContent>
    </Card>
  );
};
