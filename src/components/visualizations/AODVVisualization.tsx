import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";

// ----------------------------------------------------------
// DIJKSTRA SHORTEST PATH FOR AODV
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
      // The cost to pass through a node is its delay weight.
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

  // Fallback if disconnected
  if (path.length === 0) {
      return [source, destination];
  }

  return path;
}

// ----------------------------------------------------------
// MAIN COMPONENT
// ----------------------------------------------------------
export const AODVVisualization = () => {
  const [configured, setConfigured] = useState(false);
  const [nodeCount, setNodeCount] = useState(4);
  const [nodesData, setNodesData] = useState<any[]>([]);
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");

  const [step, setStep] = useState(0);
  const [finalPath, setFinalPath] = useState<string[]>([]);
  const [dynamicNodes, setDynamicNodes] = useState<any[]>([]);
  const [pathLinks, setPathLinks] = useState<any[]>([]);

  // ----------------------------------------------------------
  // START
  // ----------------------------------------------------------
  const handleStart = () => {
    if (!source || !destination)
      return alert("Please select source & destination!");

    if (nodesData.length < 2 || nodesData.length > 6)
      return alert("Require 2-6 nodes!");

    // Check if source and destination are different
    if (source === destination)
      return alert("Source and Destination must be different!");

    // Check for valid weights
    for (const node of nodesData) {
      if (!node.id || node.delay === undefined || node.delay < 0) {
        return alert("Please provide valid ID and positive delay for all nodes!");
      }
    }

    // Place nodes dynamically
    const rows = [150, 260, 360];
    const placed = nodesData.map((n, i) => ({
      ...n,
      x: 150 + i * 150,
      y: rows[Math.floor(Math.random() * rows.length)],
    }));
    setDynamicNodes(placed);

    // compute graph
    const RANGE = 450;
    const edges = generateGraphEdges(placed, RANGE);
    setPathLinks(edges);

    // compute shortest path using Dijkstra
    const path = findShortestPath(placed, edges, source, destination);
    setFinalPath(path);

    setConfigured(true);
  };

  // ----------------------------------------------------------
  // ANIMATION
  // ----------------------------------------------------------
  useEffect(() => {
    if (!configured) return;
    const t = setInterval(() => setStep(s => (s + 1) % 3), 2500);
    return () => clearInterval(t);
  }, [configured]);

  const CloudBubble = ({ x, y, lines }: { x: number, y: number, lines: string[] }) => (
    <g transform={`translate(${x - 110}, ${y - 100})`} className="animate-fade-in">
      <rect width={220} height={lines.length * 18 + 30} rx="12" fill="hsl(var(--background))" stroke="hsl(var(--border))" style={{ filter: "drop-shadow(0px 4px 6px rgba(0,0,0,0.1))" }} />
      <polygon points={`100,${lines.length * 18 + 30} 120,${lines.length * 18 + 30} 110,${lines.length * 18 + 42}`} fill="hsl(var(--background))" stroke="hsl(var(--border))" />
      {lines.map((t, i) => (
        <text key={i} x={110} y={25 + i * 16} fontSize="11" fontWeight="600" textAnchor="middle" fill="hsl(var(--foreground))">
          {t}
        </text>
      ))}
    </g>
  );

  const reasons: any = {
    1: { node: finalPath[1] || destination, text: ["Checking neighbors", "Selecting minimum delay route"] },
    2: { node: destination, text: ["Destination reached via", "shortest path calculation"] },
  };

  // ----------------------------------------------------------
  // CONFIG SCREEN
  // ----------------------------------------------------------
  if (!configured) {
    return (
      <div className="flex items-center justify-center p-8 w-full min-h-[400px]">
        <Card className="w-full max-w-md p-6 space-y-6 bg-card/50 backdrop-blur border-border/40 shadow-xl">
          <div className="space-y-1 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">Setup Network</h2>
            <p className="text-sm text-muted-foreground">Configure nodes for AODV routing (Dijkstra)</p>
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
                  // adjust nodesData array length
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
                    placeholder="Node ID (e.g. A)"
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

  // Construct SVG path for the selected route to draw a continuous line
  let routePathString = "";
  if (finalPath.length > 0) {
    const startNode = dynamicNodes.find(n => n.id === finalPath[0]);
    if (startNode) {
      routePathString = `M ${startNode.x} ${startNode.y}`;
      for (let i = 1; i < finalPath.length; i++) {
        const nextNode = dynamicNodes.find(n => n.id === finalPath[i]);
        if (nextNode) {
          routePathString += ` L ${nextNode.x} ${nextNode.y}`;
        }
      }
    }
  }

  return (
    <div className="w-full min-h-[450px] p-8 flex flex-col items-center justify-center bg-card rounded-xl relative">
      {/* Route Header */}
      <div className="absolute top-6 flex gap-4">
        <div className="bg-tech-teal/10 border border-tech-teal/20 px-4 py-2 rounded-full shadow-sm backdrop-blur-sm">
          <p className="text-sm font-semibold text-tech-teal">
            Shortest Path: {finalPath.join(" → ")}
          </p>
        </div>
      </div>

      <svg viewBox="0 0 1000 500" className="w-full max-w-5xl mt-8">

        {/* Possible Path links (the graph) */}
        <g stroke="hsl(var(--border))" strokeWidth="2" strokeDasharray="4,4" opacity="0.4">
          {pathLinks.map((l, i) => (
            <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
          ))}
        </g>

        {/* Selected Route Path */}
        {routePathString && (
          <path
            d={routePathString}
            stroke="hsl(var(--tech-teal))"
            strokeWidth="4"
            fill="none"
            className="animate-pulse"
          />
        )}

        {/* Nodes */}
        {dynamicNodes.map(node => {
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
          } else if (finalPath.includes(node.id)) {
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

        {step > 0 && reasons[step] && (() => {
          const r = reasons[step];
          const obj = dynamicNodes.find(n => n.id === r.node);
          return obj ? <CloudBubble x={obj.x} y={obj.y} lines={r.text} /> : null;
        })()}
      </svg>

      {/* Explanation Panel */}
      <div className="mt-8 p-5 bg-background/50 border border-border/50 rounded-lg text-sm text-foreground/90 w-full max-w-3xl leading-relaxed shadow-sm animate-fade-in">
        <h4 className="font-bold text-primary mb-2 text-base">How AODV Routing Worked Here:</h4>
        <p>AODV is a reactive, on-demand routing protocol. Based on your input, you requested a path from <strong>Node {source}</strong> to <strong>Node {destination}</strong>.</p>
        <p className="mt-2">Instead of flooding blindly, AODV uses Route Requests (RREQ) to find paths. In this simulation, we mathematically compute the optimal route using Dijkstra's algorithm. The algorithm continuously evaluated the manually assigned "Delay (ms)" weights of each possible intermediate node.</p>
        <p className="mt-2">
          The shortest path was calculated as: <strong>[{finalPath.join(" → ")}]</strong>. 
          Nodes with high delays that were not part of this optimal path were aggressively rejected to ensure the fastest transmission time.
        </p>
      </div>
    </div>
  );
};
