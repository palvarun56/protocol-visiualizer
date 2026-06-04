import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";

// ----------------------------------------------------------
// DIJKSTRA SHORTEST PATH FOR DSR
// ----------------------------------------------------------
function generateGraphEdges(nodes: any[], range: number) {
  const edges = [];
  const dist = (a: any, b: any) => Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
  
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (dist(nodes[i], nodes[j]) <= range) {
        edges.push({ source: nodes[i].id, target: nodes[j].id, x1: nodes[i].x, y1: nodes[i].y, x2: nodes[j].x, y2: nodes[j].y });
      }
    }
  }
  return edges;
}

function findShortestPath(nodes: any[], edges: any[], source: string, destination: string) {
  const graph: Record<string, string[]> = {};
  nodes.forEach(n => graph[n.id] = []);
  
  edges.forEach(e => {
    graph[e.source].push(e.target);
    graph[e.target].push(e.source);
  });

  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  const unvisited = new Set<string>();

  nodes.forEach(n => {
    distances[n.id] = Infinity;
    previous[n.id] = null;
    unvisited.add(n.id);
  });

  distances[source] = 0;

  while (unvisited.size > 0) {
    let current: string | null = null;
    let minD = Infinity;
    for (const nodeId of unvisited) {
      if (distances[nodeId] < minD) {
        minD = distances[nodeId];
        current = nodeId;
      }
    }

    if (current === null) break;
    if (current === destination) break;

    unvisited.delete(current);

    for (const neighbor of graph[current]) {
      if (!unvisited.has(neighbor)) continue;

      const neighborNode = nodes.find(n => n.id === neighbor);
      const edgeWeight = neighborNode ? neighborNode.delay : 10;
      
      const alt = distances[current] + edgeWeight;
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        previous[neighbor] = current;
      }
    }
  }

  const path = [];
  let curr: string | null = destination;
  if (previous[curr] !== null || curr === source) {
    while (curr !== null) {
      path.unshift(curr);
      curr = previous[curr];
    }
  }

  // Fallback
  if (path.length === 0) {
      return [source, destination];
  }

  return path;
}

export const DSRVisualization = () => {
  const [configured, setConfigured] = useState(false);
  const [nodeCount, setNodeCount] = useState(4);
  const [nodesData, setNodesData] = useState<any[]>([]);
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");

  const [phase, setPhase] = useState<"discovery" | "reply" | "data">("discovery");
  const [hop, setHop] = useState(0);
  const [dynamicNodes, setDynamicNodes] = useState<any[]>([]);
  const [route, setRoute] = useState<string[]>([]);
  const [pathLinks, setPathLinks] = useState<any[]>([]);

  // ----------------------------------------------------------
  // START
  // ----------------------------------------------------------
  const handleStart = () => {
    if (!source || !destination)
      return alert("Please select source & destination!");

    if (nodesData.length < 2 || nodesData.length > 6)
      return alert("Require 2-6 nodes!");

    if (source === destination)
      return alert("Source and Destination must be different!");

    for (const node of nodesData) {
      if (!node.id || node.delay === undefined || node.delay < 0) {
        return alert("Please provide valid ID and positive delay for all nodes!");
      }
    }

    const rows = [150, 260, 360];
    const placed = nodesData.map((n, i) => ({
      ...n,
      x: 100 + i * 160,
      y: rows[Math.floor(Math.random() * rows.length)],
      label: n.id === source ? "Source" : n.id === destination ? "Destination" : `Node ${n.id}`
    }));
    setDynamicNodes(placed);

    const RANGE = 450;
    const edges = generateGraphEdges(placed, RANGE);
    setPathLinks(edges);

    const computedRoute = findShortestPath(placed, edges, source, destination);
    setRoute(computedRoute);

    setConfigured(true);
    setPhase("discovery");
    setHop(0);
  };

  // ----------------------------------------------------------
  // ANIMATION
  // ----------------------------------------------------------
  useEffect(() => {
    if (!configured) return;
    const interval = setInterval(() => {
      setPhase((p) =>
        p === "discovery" ? "reply" : p === "reply" ? "data" : "discovery"
      );
      setHop(0);
    }, 4500);
    return () => clearInterval(interval);
  }, [configured]);

  useEffect(() => {
    if (phase !== "discovery" || !configured) return;
    const h = setInterval(() => {
      setHop((prev) => (prev < route.length - 1 ? prev + 1 : prev));
    }, 1200);
    return () => clearInterval(h);
  }, [phase, configured, route]);

  const Bubble = ({ x, y, text }: { x: number, y: number, text: string }) => {
    const width = text.length * 7 + 40;
    const height = 40;

    return (
      <g transform={`translate(${x - width/2}, ${y - 80})`} className="animate-fade-in">
        <rect
          width={width}
          height={height}
          rx={10}
          ry={10}
          fill="hsl(var(--background))"
          stroke="hsl(var(--border))"
          style={{ filter: "drop-shadow(0px 4px 6px rgba(0,0,0,0.1))" }}
        />
        <polygon
          points={`${width / 2 - 8},${height} ${width / 2 + 8},${height} ${width / 2},${height + 12}`}
          fill="hsl(var(--background))"
          stroke="hsl(var(--border))"
        />
        <text
          x={width / 2}
          y={25}
          fontSize="12"
          fontWeight="600"
          fill="hsl(var(--foreground))"
          textAnchor="middle"
        >
          {text}
        </text>
      </g>
    );
  };

  // ----------------------------------------------------------
  // CONFIG SCREEN
  // ----------------------------------------------------------
  if (!configured) {
    return (
      <div className="flex items-center justify-center p-8 w-full min-h-[400px]">
        <Card className="w-full max-w-md p-6 space-y-6 bg-card/50 backdrop-blur border-border/40 shadow-xl">
          <div className="space-y-1 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">Setup DSR Network</h2>
            <p className="text-sm text-muted-foreground">Configure nodes for Dynamic Source Routing</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Number of Nodes</label>
              <input
                type="number"
                min="2"
                max="6"
                value={nodeCount}
                onChange={(e) => {
                  let v = Number(e.target.value);
                  if (v > 6) { alert("Max 6 nodes"); v = 6; }
                  setNodeCount(v);
                  const newData = [...nodesData];
                  while (newData.length < v) newData.push({ id: '', delay: 10 });
                  setNodesData(newData.slice(0, v));
                }}
                className="w-full p-2.5 bg-background border border-input rounded-md text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-foreground">Node Details (ID & Delay weight)</label>
              {[...Array(nodeCount)].map((_, i) => (
                <div key={i} className="flex gap-3">
                  <input
                    placeholder="Node ID"
                    className="w-1/2 p-2.5 bg-background border border-input rounded-md text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary uppercase"
                    maxLength={1}
                    value={nodesData[i]?.id || ''}
                    onChange={(e) => {
                      const arr = [...nodesData];
                      arr[i] = { ...arr[i], id: e.target.value.toUpperCase() };
                      setNodesData(arr);
                    }}
                  />
                  <input
                    placeholder="Delay (ms)"
                    type="number"
                    min="0"
                    value={nodesData[i]?.delay ?? ''}
                    className="w-1/2 p-2.5 bg-background border border-input rounded-md text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    onChange={(e) => {
                      const arr = [...nodesData];
                      arr[i] = { ...arr[i], delay: Number(e.target.value) };
                      setNodesData(arr);
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Source</label>
                <select className="w-full p-2.5 bg-background border border-input rounded-md text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" onChange={e => setSource(e.target.value)}>
                  <option value="">Select</option>
                  {nodesData.map((n, i) => n?.id && <option key={i} value={n.id}>{n.id}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Destination</label>
                <select className="w-full p-2.5 bg-background border border-input rounded-md text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" onChange={e => setDestination(e.target.value)}>
                  <option value="">Select</option>
                  {nodesData.map((n, i) => n?.id && <option key={i} value={n.id}>{n.id}</option>)}
                </select>
              </div>
            </div>

            <button 
              className="w-full py-3 px-4 mt-4 bg-primary text-primary-foreground font-medium rounded-md shadow hover:bg-primary/90 transition-colors"
              onClick={handleStart}
            >
              Start Visualization
            </button>
          </div>
        </Card>
      </div>
    );
  }

  // ----------------------------------------------------------
  // VISUALIZATION
  // ----------------------------------------------------------
  
  // Create path line data
  let routePathString = "";
  if (route.length > 0) {
    const startNode = dynamicNodes.find(n => n.id === route[0]);
    if (startNode) {
      routePathString = `M ${startNode.x} ${startNode.y}`;
      for (let i = 1; i < route.length; i++) {
        const nextNode = dynamicNodes.find(n => n.id === route[i]);
        if (nextNode) {
          routePathString += ` L ${nextNode.x} ${nextNode.y}`;
        }
      }
    }
  }

  return (
    <div className="w-full h-full min-h-[450px] flex flex-col items-center justify-center p-8 bg-card rounded-xl relative">
      <svg viewBox="0 0 1000 500" className="w-full max-w-6xl">
        
        {/* Source Route Header Display */}
        {phase === "data" && (
           <g transform="translate(400, 40)" className="animate-fade-in">
             <rect width={200} height={40} rx={8} fill="hsl(var(--tech-teal)/0.1)" stroke="hsl(var(--tech-teal))" />
             <text x={100} y={25} textAnchor="middle" fontSize={14} fontWeight="bold" fill="hsl(var(--tech-teal))">
               Source Route: [{route.join(" → ")}]
             </text>
           </g>
        )}

        {/* All possible links */}
        <g stroke="hsl(var(--border))" strokeWidth="2" strokeDasharray="4,4" opacity="0.4">
          {pathLinks.map((l, i) => (
             <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
          ))}
        </g>

        {/* Discovery with bubble */}
        {phase === "discovery" &&
          route.slice(0, hop + 1).map((_, i) => {
            if (i === hop && i < route.length - 1) {
              const from = dynamicNodes.find((n) => n.id === route[i]);
              const to = dynamicNodes.find((n) => n.id === route[i + 1]);
              
              if (!from || !to) return null;

              return (
                <g key={i}>
                  <line
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke="hsl(var(--accent))"
                    strokeWidth="4"
                    className="animate-pulse"
                  />
                  <Bubble
                    x={(from.x + to.x) / 2}
                    y={(from.y + to.y) / 2}
                    text={`Node ${to.id} chosen (RREQ)`}
                  />
                </g>
              );
            }
          })}

        {/* Reply */}
        {phase === "reply" && routePathString && (
          <path
            d={routePathString}
            stroke="hsl(var(--primary))"
            strokeWidth="3"
            fill="none"
            strokeDasharray="10,5"
            className="animate-pulse"
          />
        )}

        {/* Data */}
        {phase === "data" && routePathString && (
          <path
            d={routePathString}
            stroke="hsl(var(--tech-teal))"
            strokeWidth="4"
            fill="none"
            className="animate-pulse"
          />
        )}

        {/* Nodes */}
        {dynamicNodes.map((node) => {
          let fillClass = "hsl(var(--muted))";
          let labelText = "Rejected (High Delay)";
          let labelColor = "hsl(var(--muted-foreground))";

          if (node.id === source) {
            fillClass = "hsl(var(--primary))";
            labelText = "Source";
            labelColor = "hsl(var(--primary))";
          } else if (node.id === destination) {
            fillClass = "hsl(var(--tech-cyan))";
            labelText = "Destination";
            labelColor = "hsl(var(--tech-cyan))";
          } else if (route.includes(node.id)) {
            fillClass = "hsl(var(--tech-teal))";
            labelText = "Selected (Low Delay)";
            labelColor = "hsl(var(--tech-teal))";
          }
          
          return (
            <g key={node.id} className="transition-all duration-500">
              <text x={node.x} y={node.y - 35} fontSize="11" fontWeight="700" textAnchor="middle" fill={labelColor}>
                {labelText}
              </text>

              <circle cx={node.x} cy={node.y} r={28} fill={fillClass} className="shadow-lg" />
              
              <text x={node.x} y={node.y + 5} fontSize="14" fill="hsl(var(--background))" fontWeight="700" textAnchor="middle">
                {node.id}
              </text>
              
              <rect x={node.x - 24} y={node.y + 20} width="48" height="18" fill="hsl(var(--background))" rx="9" stroke="hsl(var(--border))" />
              <text x={node.x} y={node.y + 32} fontSize="10" fontWeight="600" textAnchor="middle" fill="hsl(var(--foreground))">
                {node.delay} ms
              </text>
            </g>
          );
        })}
      </svg>

      {/* Explanation Panel */}
      <div className="mt-8 p-5 bg-background/50 border border-border/50 rounded-lg text-sm text-foreground/90 w-full max-w-3xl leading-relaxed shadow-sm animate-fade-in">
        <h4 className="font-bold text-tech-teal mb-2 text-base">How DSR Source Routing Worked Here:</h4>
        <p>DSR (Dynamic Source Routing) is an on-demand protocol where the <strong>entire route is determined by the source node</strong>.</p>
        <p className="mt-2">Based on your input to connect <strong>Node {source}</strong> to <strong>Node {destination}</strong>, the protocol evaluated node weights and discovered the lowest-delay path: <strong>[{route.join(" → ")}]</strong>.</p>
        <p className="mt-2">Unlike other protocols where nodes keep large routing tables, in DSR, Node {source} places this <em>entire explicit route</em> into the header of the data packet (visible at the top right). Every intermediate node just forwards the packet to the next node listed in that header, without needing to make its own routing decisions. High-delay nodes were actively rejected during the Route Discovery phase.</p>
      </div>
    </div>
  );
};
