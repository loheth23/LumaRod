import { useState } from 'react';
import type { CorridorNode, CorridorProfile, SeverityLevel } from '../../types/lumarod';
import { StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface CorridorMapProps {
  corridor: CorridorProfile;
  selectedNodeId: string;
  onSelectNode: (node: CorridorNode) => void;
}

type LayerFilter = 'all' | 'camera' | 'radar' | 'luminaire' | 'signal' | 'weather';

const STATUS_COLOR: Record<SeverityLevel, string> = {
  nominal: '#22c55e',
  advisory: '#f59e0b',
  critical: '#ef4444',
};

export function CorridorMap({
  corridor,
  selectedNodeId,
  onSelectNode,
}: CorridorMapProps) {
  const [layer, setLayer] = useState<LayerFilter>('all');

  const visibleNodes =
    layer === 'all'
      ? corridor.nodes
      : corridor.nodes.filter((node) => node.kind === layer);

  return (
    <section className="lr-map-shell" aria-label={`Corridor schematic map for ${corridor.name}`}>
      <div className="lr-map-toolbar">
        <div>
          <span className="t-label muted">Corridor schematic · {corridor.code}</span>
          <h2 className="t-card" style={{ marginTop: 4 }}>
            {corridor.name} ({corridor.lengthKm} km)
          </h2>
        </div>

        <div className="tabs" role="tablist" aria-label="Sensor layer filter">
          {(['all', 'camera', 'radar', 'luminaire', 'signal'] as LayerFilter[]).map((item) => (
            <Button
              key={item}
              variant={layer === item ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setLayer(item)}
            >
              {item === 'all' ? 'All nodes' : item.charAt(0).toUpperCase() + item.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      <div className="lr-map-stage">
        <svg
          className="lr-map-svg"
          viewBox="0 0 1000 320"
          role="img"
          aria-label={`Roadway schematic showing ${visibleNodes.length} active telemetry nodes`}
        >
          {/* Subtle roadway coordinate grid */}
          {[80, 160, 240].map((y) => (
            <line
              key={y}
              x1="40"
              y1={y}
              x2="960"
              y2={y}
              stroke="currentColor"
              strokeOpacity="0.06"
              strokeWidth="1"
            />
          ))}
          {[160, 320, 480, 640, 800].map((x) => (
            <line
              key={x}
              x1={x}
              y1="28"
              x2={x}
              y2="292"
              stroke="currentColor"
              strokeOpacity="0.06"
              strokeWidth="1"
            />
          ))}

          {/* Dual carriageway schematic spine */}
          <path
            d="M 60 165 C 240 120, 460 198, 680 144 C 790 118, 880 156, 940 162"
            fill="none"
            stroke="#2a1f27"
            strokeWidth="36"
            strokeLinecap="round"
          />
          <path
            d="M 60 165 C 240 120, 460 198, 680 144 C 790 118, 880 156, 940 162"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeDasharray="10 10"
          />

          {/* Corridor edge nodes */}
          {visibleNodes.map((node) => {
            const cx = (node.xPercent / 100) * 900 + 50;
            const cy = (node.yPercent / 100) * 240 + 40;
            const isSelected = node.id === selectedNodeId;
            const color = STATUS_COLOR[node.status];

            return (
              <g
                key={node.id}
                className="lr-map-node-btn"
                onClick={() => onSelectNode(node)}
                role="button"
                tabIndex={0}
                aria-label={`${node.label}, ${node.kmMarker}, ${node.status}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectNode(node);
                  }
                }}
              >
                {isSelected && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="20"
                    fill="none"
                    stroke="#ff488b"
                    strokeWidth="2"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r="11"
                  fill="#0d060b"
                  stroke={color}
                  strokeWidth="2.5"
                />
                <circle cx={cx} cy={cy} r="4" fill={color} />
                <text
                  x={cx}
                  y={cy - 18}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="500"
                >
                  {node.id}
                </text>
                <text
                  x={cx}
                  y={cy + 28}
                  textAnchor="middle"
                  fill="#9a8f97"
                  fontSize="11"
                >
                  {node.kmMarker}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="lr-map-legend">
        <StatusBadge tone="nominal" label="Nominal flow" />
        <StatusBadge tone="advisory" label="Advisory slowdown" />
        <StatusBadge tone="critical" label="Hazard / queue" />
        <span className="muted" style={{ marginLeft: 'auto' }}>
          Click any corridor node to inspect simulated telemetry
        </span>
      </div>
    </section>
  );
}
