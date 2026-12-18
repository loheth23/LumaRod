import { useEffect, useMemo, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { CorridorMap } from '../components/map/CorridorMap';
import { StatusBadge } from '../components/ui/Badge';
import { Button, ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DataTable, type TableColumn } from '../components/ui/Table';
import {
  CORRIDOR_PROFILES,
  DISPATCH_TICKETS,
  HAZARD_DETECTIONS,
  LIGHTING_ZONES,
  SIGNAL_JUNCTIONS,
  SIMULATED_NOTICE,
} from '../data/roadSimulationData';
import type {
  CorridorNode,
  DispatchTicket,
  HazardDetection,
  LightingZone,
  ModuleId,
  SignalJunction,
} from '../types/lumarod';

interface DashboardPageProps {
  moduleId: ModuleId;
}

const MODULE_COPY: Record<ModuleId, { title: string; subtitle: string }> = {
  overview: {
    title: 'Corridor Command Overview',
    subtitle:
      'Unified operational view of roadway speed, edge sensor health, pavement hazards, and lighting savings.',
  },
  corridor: {
    title: 'Live Corridor Twin',
    subtitle:
      'Interactive roadway schematic showing active cameras, radar loops, luminaire arrays, and signal nodes.',
  },
  hazards: {
    title: 'Hazard & Pavement Vision',
    subtitle:
      'Review edge-detected potholes, debris, and standing water before assigning field crews.',
  },
  lighting: {
    title: 'Adaptive Lighting Grid',
    subtitle:
      'Monitor luminaire health, ambient lux readings, and corridor dimming schedules.',
  },
  signals: {
    title: 'Signal & Flow Optimization',
    subtitle:
      'Compare adaptive green-split plans against fixed backup timing across key junctions.',
  },
  dispatch: {
    title: 'Maintenance & Dispatch Ops',
    subtitle:
      'Track open roadway repair orders, assigned field crews, and SLA countdowns.',
  },
  reports: {
    title: 'Safety, Energy & Audit Reports',
    subtitle:
      'Corridor safety index, nighttime energy savings, and simulated audit log summaries.',
  },
};

export function DashboardPage({ moduleId }: DashboardPageProps) {
  const [selectedCorridorId, setSelectedCorridorId] = useState(CORRIDOR_PROFILES[0].id);
  const activeCorridor = useMemo(
    () => CORRIDOR_PROFILES.find((c) => c.id === selectedCorridorId) ?? CORRIDOR_PROFILES[0],
    [selectedCorridorId]
  );

  const [selectedNode, setSelectedNode] = useState<CorridorNode>(activeCorridor.nodes[0]);
  const [hazards, setHazards] = useState<HazardDetection[]>(HAZARD_DETECTIONS);
  const [selectedHazardId, setSelectedHazardId] = useState<string>(HAZARD_DETECTIONS[0].id);
  const [lightingZones, setLightingZones] = useState<LightingZone[]>(LIGHTING_ZONES);
  const [signals, setSignals] = useState<SignalJunction[]>(SIGNAL_JUNCTIONS);
  const [tickets, setTickets] = useState<DispatchTicket[]>(DISPATCH_TICKETS);

  useEffect(() => {
    setSelectedNode(activeCorridor.nodes[0]);
  }, [activeCorridor]);

  const corridorHazards = useMemo(
    () =>
      moduleId === 'overview'
        ? hazards
        : hazards.filter((h) => h.corridorId === activeCorridor.id || moduleId === 'hazards'),
    [hazards, activeCorridor.id, moduleId]
  );

  const selectedHazard =
    hazards.find((h) => h.id === selectedHazardId) ?? corridorHazards[0] ?? hazards[0];

  const unverifiedCount = hazards.filter((h) => h.status === 'Unverified').length;

  const advanceHazardStatus = (id: string) => {
    setHazards((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status:
                item.status === 'Unverified'
                  ? 'Dispatched'
                  : item.status === 'Dispatched'
                    ? 'Resolved'
                    : 'Resolved',
            }
          : item
      )
    );
  };

  const toggleLightingMode = (id: string) => {
    setLightingZones((prev) =>
      prev.map((zone) => {
        if (zone.id !== id) return zone;
        const nextMode = zone.mode === 'Adaptive' ? 'Override' : 'Adaptive';
        return {
          ...zone,
          mode: nextMode,
          outputPct: nextMode === 'Override' ? 100 : 60,
        };
      })
    );
  };

  const toggleSignalMode = (id: string) => {
    setSignals((prev) =>
      prev.map((sig) =>
        sig.id === id
          ? {
              ...sig,
              mode: sig.mode === 'Adaptive' ? 'Fixed backup' : 'Adaptive',
            }
          : sig
      )
    );
  };

  const advanceTicketState = (id: string) => {
    setTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === id
          ? {
              ...ticket,
              state:
                ticket.state === 'Open'
                  ? 'En route'
                  : ticket.state === 'En route'
                    ? 'Cleared'
                    : 'Cleared',
            }
          : ticket
      )
    );
  };

  const hazardColumns: TableColumn<HazardDetection>[] = [
    {
      key: 'id',
      header: 'Detection',
      render: (row) => (
        <div>
          <span className="mono t-small">{row.id}</span>
          <div className="t-small muted">{row.corridorCode}</div>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Hazard type',
      render: (row) => (
        <div>
          <span style={{ fontWeight: 500 }}>{row.hazardType}</span>
          <div className="t-small muted">{row.lane}</div>
        </div>
      ),
    },
    {
      key: 'marker',
      header: 'Location',
      render: (row) => <span className="tabular-nums">{row.kmMarker}</span>,
    },
    {
      key: 'confidence',
      header: 'Confidence',
      align: 'right',
      render: (row) => <span className="tabular-nums">{row.confidencePct}%</span>,
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (row) => (
        <StatusBadge
          tone={row.severity}
          label={row.severity.charAt(0).toUpperCase() + row.severity.slice(1)}
        />
      ),
    },
    {
      key: 'status',
      header: 'Queue state',
      render: (row) => (
        <StatusBadge
          tone={row.status === 'Resolved' ? 'nominal' : row.status === 'Dispatched' ? 'accent' : 'advisory'}
          label={row.status}
        />
      ),
    },
  ];

  const lightingColumns: TableColumn<LightingZone>[] = [
    {
      key: 'zone',
      header: 'Lighting zone',
      render: (row) => (
        <div>
          <span style={{ fontWeight: 500 }}>{row.zoneName}</span>
          <div className="t-small muted">{row.kmRange}</div>
        </div>
      ),
    },
    {
      key: 'online',
      header: 'Luminaires',
      render: (row) => (
        <span className="tabular-nums">
          {row.luminairesOnline} / {row.luminairesTotal}
        </span>
      ),
    },
    {
      key: 'output',
      header: 'Output',
      align: 'right',
      render: (row) => <span className="tabular-nums">{row.outputPct}%</span>,
    },
    {
      key: 'saved',
      header: 'Saved (24h)',
      align: 'right',
      render: (row) => <span className="tabular-nums">{row.energySavedKwh} kWh</span>,
    },
    {
      key: 'mode',
      header: 'Control mode',
      render: (row) => (
        <Button
          size="sm"
          variant={row.mode === 'Override' ? 'primary' : 'secondary'}
          onClick={(e) => {
            e.stopPropagation();
            toggleLightingMode(row.id);
          }}
        >
          {row.mode}
        </Button>
      ),
    },
  ];

  const signalColumns: TableColumn<SignalJunction>[] = [
    {
      key: 'junction',
      header: 'Junction',
      render: (row) => <span style={{ fontWeight: 500 }}>{row.junctionName}</span>,
    },
    {
      key: 'splits',
      header: 'NS / EW split',
      render: (row) => (
        <span className="tabular-nums">
          {row.nsGreenSec}s / {row.ewGreenSec}s (Cycle {row.cycleSec}s)
        </span>
      ),
    },
    {
      key: 'delay',
      header: 'Mean delay',
      align: 'right',
      render: (row) => (
        <span className="tabular-nums">
          {row.mode === 'Adaptive' ? row.avgDelaySec : row.baselineDelaySec} s
        </span>
      ),
    },
    {
      key: 'queue',
      header: 'Queue',
      align: 'right',
      render: (row) => <span className="tabular-nums">{row.queueLengthVeh} veh</span>,
    },
    {
      key: 'mode',
      header: 'Plan',
      render: (row) => (
        <Button
          size="sm"
          variant={row.mode === 'Adaptive' ? 'primary' : 'secondary'}
          onClick={() => toggleSignalMode(row.id)}
        >
          {row.mode}
        </Button>
      ),
    },
  ];

  const ticketColumns: TableColumn<DispatchTicket>[] = [
    {
      key: 'id',
      header: 'Work order',
      render: (row) => (
        <div>
          <span className="mono t-small">{row.id}</span>
          <div className="t-small muted">{row.corridorCode}</div>
        </div>
      ),
    },
    {
      key: 'title',
      header: 'Task',
      render: (row) => (
        <div>
          <span style={{ fontWeight: 500 }}>{row.title}</span>
          <div className="t-small muted">
            {row.category} · {row.assignedCrew}
          </div>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row) => (
        <StatusBadge
          tone={row.priority}
          label={row.priority.charAt(0).toUpperCase() + row.priority.slice(1)}
        />
      ),
    },
    {
      key: 'sla',
      header: 'SLA',
      render: (row) => <span className="tabular-nums">{row.slaTarget}</span>,
    },
    {
      key: 'state',
      header: 'Crew status',
      render: (row) => (
        <Button
          size="sm"
          variant={row.state === 'Cleared' ? 'secondary' : 'primary'}
          onClick={() => advanceTicketState(row.id)}
        >
          {row.state}
        </Button>
      ),
    },
  ];

  const meta = MODULE_COPY[moduleId];

  return (
    <AppShell
      selectedCorridorId={selectedCorridorId}
      onSelectCorridor={setSelectedCorridorId}
    >
      <div className="lr-page-head">
        <div>
          <StatusBadge tone="simulated" label={SIMULATED_NOTICE} />
          <h1 style={{ marginTop: '12px' }}>{meta.title}</h1>
          <p>{meta.subtitle}</p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <ButtonLink to="/app/live#report">Report Hazard</ButtonLink>
          <StatusBadge tone="nominal" label={`${activeCorridor.activeNodes}/${activeCorridor.totalNodes} nodes online`} />
          <StatusBadge tone="accent" label={`Safety index ${activeCorridor.safetyIndex}/100`} />
        </div>
      </div>

      {/* KPI Row */}
      <section className="lr-kpi-grid" aria-label="Simulated corridor indicators">
        <div className="lr-kpi-card">
          <span className="lr-kpi-card__label">Active edge nodes</span>
          <span className="lr-kpi-card__value">
            {activeCorridor.activeNodes} / {activeCorridor.totalNodes}
          </span>
          <span className="lr-kpi-card__meta">{activeCorridor.region}</span>
        </div>

        <div className="lr-kpi-card">
          <span className="lr-kpi-card__label">Mean corridor speed</span>
          <span className="lr-kpi-card__value">{activeCorridor.avgSpeedKmh} km/h</span>
          <span className="lr-kpi-card__meta">
            Free-flow baseline {activeCorridor.freeFlowKmh} km/h
          </span>
        </div>

        <div className="lr-kpi-card">
          <span className="lr-kpi-card__label">Unverified hazards</span>
          <span className="lr-kpi-card__value">{unverifiedCount}</span>
          <span className="lr-kpi-card__meta">Simulated edge vision queue</span>
        </div>

        <div className="lr-kpi-card">
          <span className="lr-kpi-card__label">Lighting energy saved</span>
          <span className="lr-kpi-card__value">{activeCorridor.energySavedPct}%</span>
          <span className="lr-kpi-card__meta">
            Surface: {activeCorridor.surfaceCondition}
          </span>
        </div>
      </section>

      {/* Primary Module Content */}
      {(moduleId === 'overview' || moduleId === 'corridor') && (
        <div className="lr-split-grid">
          <CorridorMap
            corridor={activeCorridor}
            selectedNodeId={selectedNode.id}
            onSelectNode={setSelectedNode}
          />

          <Card
            title={`${selectedNode.id} · ${selectedNode.label}`}
            subtitle={`Simulated node readout at ${selectedNode.kmMarker} (${selectedNode.kind})`}
          >
            <div style={{ display: 'flex', gap: '8px', marginTop: '4px', marginBottom: '12px' }}>
              <StatusBadge
                tone={selectedNode.status}
                label={selectedNode.status.charAt(0).toUpperCase() + selectedNode.status.slice(1)}
              />
              <StatusBadge tone="simulated" label="Local demo node" />
            </div>

            {selectedNode.activeAlert && (
              <p
                className="t-small"
                style={{
                  padding: '10px 12px',
                  borderRadius: 'var(--r-sm)',
                  background: 'var(--lr-warn-soft)',
                  border: '1px solid color-mix(in oklab, var(--lr-warn) 32%, transparent)',
                  marginBottom: '12px',
                }}
              >
                {selectedNode.activeAlert}
              </p>
            )}

            <ul className="rows">
              <li>
                <span className="rows__name">Observed lane speed</span>
                <span className="rows__value tabular-nums">{selectedNode.avgSpeedKmh} km/h</span>
              </li>
              <li>
                <span className="rows__name">Traffic volume</span>
                <span className="rows__value tabular-nums">{selectedNode.flowVehPerHr} veh/hr</span>
              </li>
              <li>
                <span className="rows__name">Round-trip latency</span>
                <span className="rows__value tabular-nums">{selectedNode.latencyMs} ms</span>
              </li>
              <li>
                <span className="rows__name">Luminaire output</span>
                <span className="rows__value tabular-nums">{selectedNode.lightingOutputPct}%</span>
              </li>
            </ul>
          </Card>
        </div>
      )}

      {(moduleId === 'overview' || moduleId === 'hazards') && (
        <section style={{ display: 'grid', gap: '16px' }} aria-label="Hazard review queue">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
            <div>
              <h2 className="t-h3">Hazard verification queue</h2>
              <p className="t-small muted">
                Select any row to inspect simulated frame metadata and advance its triage status.
              </p>
            </div>
            {selectedHazard && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => advanceHazardStatus(selectedHazard.id)}
              >
                {selectedHazard.status === 'Unverified'
                  ? `Dispatch ${selectedHazard.id}`
                  : selectedHazard.status === 'Dispatched'
                    ? `Resolve ${selectedHazard.id}`
                    : `${selectedHazard.id} Resolved`}
              </Button>
            )}
          </div>

          <div className="lr-split-grid">
            <DataTable
              caption="Simulated hazard detections"
              columns={hazardColumns}
              rows={corridorHazards}
              rowKey={(r) => r.id}
              selectedId={selectedHazard?.id}
              onRowSelect={(row) => setSelectedHazardId(row.id)}
            />

            {selectedHazard && (
              <Card
                title={`${selectedHazard.id} · ${selectedHazard.hazardType}`}
                subtitle={selectedHazard.frameSummary}
              >
                <ul className="rows" style={{ marginTop: '8px' }}>
                  <li>
                    <span className="rows__name">Corridor &amp; marker</span>
                    <span className="rows__value tabular-nums">
                      {selectedHazard.corridorCode} · {selectedHazard.kmMarker}
                    </span>
                  </li>
                  <li>
                    <span className="rows__name">Lane position</span>
                    <span className="rows__value">{selectedHazard.lane}</span>
                  </li>
                  <li>
                    <span className="rows__name">Vision confidence</span>
                    <span className="rows__value tabular-nums">
                      {selectedHazard.confidencePct}%
                    </span>
                  </li>
                  <li>
                    <span className="rows__name">Detection time</span>
                    <span className="rows__value tabular-nums">{selectedHazard.detectedAt}</span>
                  </li>
                </ul>
              </Card>
            )}
          </div>
        </section>
      )}

      {moduleId === 'lighting' && (
        <section style={{ display: 'grid', gap: '16px' }} aria-label="Adaptive lighting grid">
          <h2 className="t-h3">Corridor luminaire zones</h2>
          <DataTable
            caption="Simulated adaptive street lighting zones"
            columns={lightingColumns}
            rows={lightingZones}
            rowKey={(r) => r.id}
          />
        </section>
      )}

      {moduleId === 'signals' && (
        <section style={{ display: 'grid', gap: '16px' }} aria-label="Signal phase optimization">
          <h2 className="t-h3">Junction timing plans</h2>
          <DataTable
            caption="Simulated junction timing plans"
            columns={signalColumns}
            rows={signals}
            rowKey={(r) => r.id}
          />
        </section>
      )}

      {moduleId === 'dispatch' && (
        <section style={{ display: 'grid', gap: '16px' }} aria-label="Maintenance dispatch queue">
          <h2 className="t-h3">Field crew work orders</h2>
          <DataTable
            caption="Simulated field dispatch tickets"
            columns={ticketColumns}
            rows={tickets}
            rowKey={(r) => r.id}
          />
        </section>
      )}

      {moduleId === 'reports' && (
        <section className="lr-split-grid" aria-label="Safety and energy audit summary">
          <Card
            title="Corridor audit ledger (Simulated)"
            subtitle="Summary indicators computed locally from demonstration datasets."
          >
            <ul className="rows" style={{ marginTop: '8px' }}>
              <li>
                <span className="rows__name">Total monitored roadway</span>
                <span className="rows__value tabular-nums">53.6 km across 3 corridors</span>
              </li>
              <li>
                <span className="rows__name">Aggregate luminaire energy saved</span>
                <span className="rows__value tabular-nums">416 kWh (last 24h)</span>
              </li>
              <li>
                <span className="rows__name">Mean adaptive signal delay gain</span>
                <span className="rows__value tabular-nums">-36% vs fixed timing</span>
              </li>
              <li>
                <span className="rows__name">Open critical work orders</span>
                <span className="rows__value tabular-nums">
                  {tickets.filter((t) => t.priority === 'critical' && t.state !== 'Cleared').length}
                </span>
              </li>
            </ul>
          </Card>

          <Card
            title="Integration readiness boundary"
            subtitle="Phase 1 operates strictly on local simulated data without external API calls."
          >
            <p className="t-small muted" style={{ marginTop: '8px' }}>
              Telemetry adapters in <code>src/data/roadSimulationData.ts</code> are typed for future
              WebSocket or REST endpoints without embedding mock backend servers or hardcoded network
              keys.
            </p>
          </Card>
        </section>
      )}
    </AppShell>
  );
}
