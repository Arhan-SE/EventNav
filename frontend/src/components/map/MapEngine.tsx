'use client';

import React, { useMemo } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { MapNode } from '@/services/map/map.service';
import { 
  LogOut, 
  Flame, 
  HelpCircle, 
  MapPin, 
  Compass, 
  Navigation,
  Activity,
  ShieldAlert,
  ArrowUpRight,
  TrendingUp
} from 'lucide-react';

interface MapEngineProps {
  currentFloor: number;
  nodes: MapNode[];
  edges: { from: string; to: string; distance: number }[];
  activeRoute: MapNode[] | null;
  startNodeId: string;
  endNodeId: string;
  onNodeSelect?: (nodeId: string) => void;
  friendLocations?: { friendId: string; name: string; avatar: string; lat: number; lng: number; floor: number }[];
  emergencyMode?: boolean;
}

export const MapEngine: React.FC<MapEngineProps> = ({
  currentFloor,
  nodes,
  edges,
  activeRoute,
  startNodeId,
  endNodeId,
  onNodeSelect,
  friendLocations = [],
  emergencyMode = false,
}) => {
  const { theme } = useTheme();

  // Coordinate scaling mapping boundaries
  const bounds = {
    minLng: -122.4210,
    maxLng: -122.4170,
    minLat: 37.7740,
    maxLat: 37.7762,
  };

  const getXY = (lat: number, lng: number) => {
    // Map GPS coords to 1000x800 local SVG viewport coordinates
    const x = 50 + ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * 900;
    const y = 750 - ((lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * 700;
    return { x: Math.round(x), y: Math.round(y) };
  };

  // Filter nodes & edges for current floor
  const floorNodes = useMemo(() => {
    return nodes.filter(n => n.floor === currentFloor);
  }, [nodes, currentFloor]);

  const floorEdges = useMemo(() => {
    const nodeIds = new Set(floorNodes.map(n => n.id));
    return edges.filter(e => nodeIds.has(e.from) && nodeIds.has(e.to));
  }, [edges, floorNodes]);

  // Determine path line coordinates
  const pathCoordinates = useMemo(() => {
    if (!activeRoute) return [];
    
    // We only want to draw path segments that correspond to the current floor
    const coords: { x: number; y: number; floor: number; id: string }[] = [];
    activeRoute.forEach(node => {
      const { x, y } = getXY(node.lat, node.lng);
      coords.push({ x, y, floor: node.floor, id: node.id });
    });
    return coords;
  }, [activeRoute]);

  // Render node icon helper
  const renderNodeIcon = (type: string, isEmergency: boolean) => {
    const iconClass = "w-4 h-4 text-white";
    if (isEmergency && type === 'EXIT') return <LogOut className={iconClass} />;
    
    switch (type) {
      case 'EXIT': return <LogOut className={iconClass} />;
      case 'MEDICAL': return <Activity className={iconClass} />;
      case 'SECURITY': return <ShieldAlert className={iconClass} />;
      default: return <MapPin className={iconClass} />;
    }
  };

  const renderNodeColor = (node: MapNode) => {
    const isSelected = node.id === startNodeId || node.id === endNodeId;
    
    if (isSelected) {
      return theme === 'glow' ? '#FF00E5' : '#2563EB';
    }

    if (emergencyMode && node.type === 'EXIT') return '#EF4444';
    if (emergencyMode && node.type === 'MEDICAL') return '#10B981';
    if (emergencyMode && node.type === 'SECURITY') return '#F59E0B';

    switch (node.type) {
      case 'EXIT': return '#EF4444';
      case 'MEDICAL': return '#10B981';
      case 'SECURITY': return '#F59E0B';
      case 'STAIRS':
      case 'ELEVATOR': return '#64748B';
      default: return theme === 'glow' ? '#00F0FF' : '#475569';
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center select-none overflow-hidden rounded-2xl border border-card-border bg-card-bg/25 shadow-2xl glass-panel">
      {/* Background SVG Canvas */}
      <svg
        viewBox="0 0 1000 800"
        className="w-full h-full transition-all duration-300"
        style={{
          background: theme === 'glow' 
            ? 'radial-gradient(circle at 50% 50%, #0c081e 0%, #020205 100%)' 
            : theme === 'dark' 
              ? '#0D1B2A' 
              : '#F8FAFC'
        }}
      >
        {/* Glow Mode Grid Lines */}
        {theme === 'glow' && (
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(0, 240, 255, 0.04)" strokeWidth="1" />
            </pattern>
            <radialGradient id="exitGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </radialGradient>
            <filter id="neonGlowPath" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
        )}
        
        {theme === 'glow' && <rect width="100%" height="100%" fill="url(#grid)" />}

        {/* Ambient Exit Glows during Emergency Evacuation */}
        {emergencyMode && floorNodes.filter(n => n.type === 'EXIT').map(exit => {
          const { x, y } = getXY(exit.lat, exit.lng);
          return (
            <circle
              key={`glow-${exit.id}`}
              cx={x}
              cy={y}
              r="80"
              fill="url(#exitGlow)"
              className="animate-pulse"
            />
          );
        })}

        {/* 1. Floor Layout Corridors & Edges (Background structures) */}
        {floorEdges.map((edge, idx) => {
          const fromNode = floorNodes.find(n => n.id === edge.from);
          const toNode = floorNodes.find(n => n.id === edge.to);
          if (!fromNode || !toNode) return null;

          const fromXY = getXY(fromNode.lat, fromNode.lng);
          const toXY = getXY(toNode.lat, toNode.lng);

          return (
            <line
              key={`edge-${idx}`}
              x1={fromXY.x}
              y1={fromXY.y}
              x2={toXY.x}
              y2={toXY.y}
              stroke={theme === 'glow' ? 'rgba(0, 240, 255, 0.15)' : theme === 'dark' ? 'rgba(100, 116, 139, 0.25)' : '#E2E8F0'}
              strokeWidth={8}
              strokeLinecap="round"
            />
          );
        })}

        {/* 2. Glow Mode / Dark Mode Active Route Lines */}
        {pathCoordinates.length > 1 && (
          <g>
            {/* Draw active floor route paths */}
            {pathCoordinates.map((pt, i) => {
              if (i === 0) return null;
              const prev = pathCoordinates[i - 1];
              
              // Only draw connection line if both nodes are on the current floor
              if (prev.floor !== currentFloor || pt.floor !== currentFloor) return null;

              return (
                <line
                  key={`route-seg-${i}`}
                  x1={prev.x}
                  y1={prev.y}
                  x2={pt.x}
                  y2={pt.y}
                  stroke={theme === 'glow' ? '#FF00E5' : '#2563EB'}
                  strokeWidth={6}
                  strokeLinecap="round"
                  filter={theme === 'glow' ? 'url(#neonGlowPath)' : undefined}
                  className={theme === 'glow' ? 'animate-pulse' : ''}
                />
              );
            })}

            {/* Glowing animated marching dash line overlay for Glow Mode */}
            {theme === 'glow' && pathCoordinates.map((pt, i) => {
              if (i === 0) return null;
              const prev = pathCoordinates[i - 1];
              if (prev.floor !== currentFloor || pt.floor !== currentFloor) return null;

              return (
                <line
                  key={`route-seg-flow-${i}`}
                  x1={prev.x}
                  y1={prev.y}
                  x2={pt.x}
                  y2={pt.y}
                  stroke="#00F0FF"
                  strokeWidth={3}
                  strokeDasharray="10 15"
                  strokeLinecap="round"
                  style={{
                    animation: 'marching-ants 1s linear infinite'
                  }}
                />
              );
            })}
          </g>
        )}

        {/* 3. Interactive Nodes */}
        {floorNodes.map((node) => {
          const { x, y } = getXY(node.lat, node.lng);
          const isSelected = node.id === startNodeId || node.id === endNodeId;
          const nodeColor = renderNodeColor(node);

          return (
            <g
              key={node.id}
              className="cursor-pointer group"
              onClick={() => onNodeSelect?.(node.id)}
            >
              {/* Outer pulsing ring for selected nodes */}
              {isSelected && (
                <circle
                  cx={x}
                  cy={y}
                  r="22"
                  fill="none"
                  stroke={nodeColor}
                  strokeWidth="2"
                  className="animate-ping"
                  style={{ animationDuration: '2s' }}
                />
              )}

              {/* Node shadow / glowing boundary */}
              <circle
                cx={x}
                cy={y}
                r="16"
                fill={theme === 'glow' ? 'rgba(8, 5, 20, 0.9)' : theme === 'dark' ? '#070F19' : '#FFFFFF'}
                stroke={nodeColor}
                strokeWidth={isSelected ? 3 : 2}
                className="transition-all duration-300 group-hover:scale-125"
                style={{
                  filter: theme === 'glow' ? `drop-shadow(0 0 6px ${nodeColor})` : undefined
                }}
              />

              {/* Icon rendering for special nodes, text abbreviation for rooms */}
              {node.type !== 'CORRIDOR' && node.type !== 'ROOM' && (
                <g transform={`translate(${x - 8}, ${y - 8})`}>
                  {renderNodeIcon(node.type, emergencyMode)}
                </g>
              )}

              {node.type === 'ROOM' && (
                <text
                  x={x}
                  y={y + 4}
                  fill={theme === 'glow' ? '#00F0FF' : theme === 'dark' ? '#94A3B8' : '#64748B'}
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                  className="pointer-events-none select-none"
                >
                  {node.name.split(' ').pop()?.slice(0, 4).toUpperCase()}
                </text>
              )}

              {/* Tooltip on hover */}
              <title>{node.name} (Floor {node.floor})</title>
            </g>
          );
        })}

        {/* 4. Live Friend Radars Overlay */}
        {friendLocations
          .filter(f => f.floor === currentFloor)
          .map((friend) => {
            const { x, y } = getXY(friend.lat, friend.lng);

            return (
              <g key={`radar-${friend.friendId}`} className="animate-float">
                {/* Ping ring */}
                <circle
                  cx={x}
                  cy={y}
                  r="28"
                  fill="none"
                  stroke="#00FF66"
                  strokeWidth="1.5"
                  className="animate-ping"
                  style={{ animationDuration: '3s' }}
                />

                {/* Pulse Glow Background */}
                <circle
                  cx={x}
                  cy={y}
                  r="18"
                  fill="rgba(0, 255, 102, 0.15)"
                />

                {/* Friend Avatar image container */}
                <foreignObject
                  x={x - 14}
                  y={y - 14}
                  width="28"
                  height="28"
                  className="rounded-full overflow-hidden border-2 border-success shadow-lg"
                >
                  <img
                    src={friend.avatar}
                    alt={friend.name}
                    className="w-full h-full object-cover bg-slate-800"
                  />
                </foreignObject>

                <title>{friend.name} (Live)</title>
              </g>
            );
          })}
      </svg>

      {/* Floating Floor Selector and Emergency Banner */}
      <div className="absolute bottom-4 left-4 flex gap-2">
        <button
          onClick={() => onNodeSelect?.('entry_1')}
          className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold shadow-md transition-all ${
            currentFloor === 1 
              ? 'bg-primary text-accent-foreground neon-border' 
              : 'bg-card-bg border border-card-border text-foreground'
          }`}
        >
          Floor 1
        </button>
        <button
          onClick={() => onNodeSelect?.('stairs_2_landing')}
          className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold shadow-md transition-all ${
            currentFloor === 2 
              ? 'bg-primary text-accent-foreground neon-border' 
              : 'bg-card-bg border border-card-border text-foreground'
          }`}
        >
          Floor 2
        </button>
      </div>

      {emergencyMode && (
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between bg-danger/90 px-4 py-2.5 rounded-lg text-white font-bold text-sm shadow-lg border border-red-500 animate-pulse">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5" />
            <span>EVACUATION PROTOCOL ACTIVE - FOLLOW RED EXIT PATHS</span>
          </div>
          <span className="text-xs bg-black/30 px-2 py-0.5 rounded">AUTO CONGESTION ROUTING</span>
        </div>
      )}

      {/* Marching ants keyframe styles (SVG animation fallback) */}
      <style jsx>{`
        @keyframes marching-ants {
          0% {
            stroke-dashoffset: 24;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </div>
  );
};
