export type SeverityLevel = 'nominal' | 'advisory' | 'critical';

export type ModuleId =
  | 'overview'
  | 'corridor'
  | 'hazards'
  | 'lighting'
  | 'signals'
  | 'dispatch'
  | 'reports';

export interface CorridorNode {
  id: string;
  label: string;
  kmMarker: string;
  kind: 'camera' | 'radar' | 'luminaire' | 'signal' | 'weather';
  status: SeverityLevel;
  xPercent: number;
  yPercent: number;
  avgSpeedKmh: number;
  flowVehPerHr: number;
  latencyMs: number;
  lightingOutputPct: number;
  activeAlert?: string;
}

export interface CorridorProfile {
  id: string;
  code: string;
  name: string;
  region: string;
  lengthKm: number;
  activeNodes: number;
  totalNodes: number;
  avgSpeedKmh: number;
  freeFlowKmh: number;
  visibilityMeters: number;
  surfaceCondition: string;
  energySavedPct: number;
  safetyIndex: number;
  nodes: CorridorNode[];
}

export interface HazardDetection {
  id: string;
  corridorId: string;
  corridorCode: string;
  hazardType: 'Pothole' | 'Road debris' | 'Stalled vehicle' | 'Standing water' | 'Faded lane mark';
  severity: SeverityLevel;
  kmMarker: string;
  lane: string;
  confidencePct: number;
  detectedAt: string;
  status: 'Unverified' | 'Dispatched' | 'Resolved';
  frameSummary: string;
}

export interface LightingZone {
  id: string;
  corridorId: string;
  zoneName: string;
  kmRange: string;
  luminairesOnline: number;
  luminairesTotal: number;
  outputPct: number;
  ambientLux: number;
  motionTriggersLastHr: number;
  energySavedKwh: number;
  mode: 'Adaptive' | 'Scheduled' | 'Override';
}

export interface SignalJunction {
  id: string;
  corridorId: string;
  junctionName: string;
  cycleSec: number;
  nsGreenSec: number;
  ewGreenSec: number;
  avgDelaySec: number;
  baselineDelaySec: number;
  queueLengthVeh: number;
  mode: 'Adaptive' | 'Fixed backup' | 'Preemption';
}

export interface DispatchTicket {
  id: string;
  corridorCode: string;
  title: string;
  category: 'Pavement' | 'Lighting' | 'Signal' | 'Sensor';
  priority: SeverityLevel;
  assignedCrew: string;
  slaTarget: string;
  state: 'Open' | 'En route' | 'Cleared';
}
