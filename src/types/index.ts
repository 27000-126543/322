export interface SecurityGate {
  id: string;
  name: string;
  queueCount: number;
  passRate: number;
  status: 'normal' | 'warning' | 'critical';
  backupChannelOpen: boolean;
  backupChannelProgress: number;
  position: [number, number, number];
  rotation: number;
}

export interface HeatmapZone {
  id: string;
  name: string;
  density: number;
  threshold: number;
  color: string;
  bounds: [number, number, number, number];
  crowdPositions: [number, number][];
}

export interface MedicineStock {
  id: string;
  name: string;
  currentStock: number;
  dailyUsage: number;
  thresholdDays: number;
  unit: string;
}

export interface ApprovalRecord {
  role: string;
  approver: string;
  approved: boolean;
  timestamp: string;
  comment: string;
}

export interface PurchaseRequest {
  id: string;
  medicineId: string;
  medicineName: string;
  quantity: number;
  stationId: string;
  stationName: string;
  status: 'pending_medical' | 'pending_security' | 'pending_emergency' | 'approved' | 'rejected';
  approvals: ApprovalRecord[];
  createdAt: string;
}

export interface MedicalStation {
  id: string;
  name: string;
  totalBeds: number;
  occupiedBeds: number;
  medicines: MedicineStock[];
  position: [number, number, number];
}

export interface Volunteer {
  id: string;
  name: string;
  position: string;
  currentLocation: [number, number, number];
  targetLocation: [number, number, number];
  inRestrictedZone: boolean;
  moveProgress: number;
}

export interface DroneAnomaly {
  id: string;
  type: 'gathering' | 'suspicious';
  position: [number, number, number];
  photoUrl: string;
  timestamp: string;
  description: string;
  resolved: boolean;
}

export interface Drone {
  id: string;
  name: string;
  waypoints: [number, number, number][];
  currentWaypointIndex: number;
  position: [number, number, number];
  progress: number;
  anomalies: DroneAnomaly[];
}

export interface RoadSegment {
  id: string;
  start: [number, number, number];
  end: [number, number, number];
  width: number;
}

export interface SignatureRecord {
  role: 'traffic' | 'police' | 'government';
  signer: string;
  signed: boolean;
  rejected?: boolean;
  timestamp: string;
  comment: string;
}

export interface TrafficControl {
  id: string;
  name: string;
  roadSegments: RoadSegment[];
  detourPath: [number, number, number][];
  status: 'draft' | 'pending_traffic' | 'pending_police' | 'pending_gov' | 'active' | 'closed' | 'rejected';
  signatures: SignatureRecord[];
  createdAt: string;
  parentId?: string;
  version?: number;
}

export interface Evacuation {
  active: boolean;
  escapeRoutes: [number, number, number][][];
  rescueRoutes: [number, number, number][][];
  startTime: string | null;
}

export type AlertType = 'security' | 'crowd' | 'medical' | 'volunteer' | 'drone' | 'traffic' | 'system';
export type AlertLevel = 'info' | 'warning' | 'critical';

export interface AlertMessage {
  id: string;
  type: AlertType;
  level: AlertLevel;
  message: string;
  timestamp: string;
  location: [number, number, number] | null;
  read: boolean;
  targetId?: string;
}

export interface EquipmentFault {
  id: string;
  name: string;
  count: number;
}

export interface DailyReportData {
  date: string;
  totalEntries: number;
  peakEntries: number;
  medicalEvents: { id: string; type: string; time: string; station: string }[];
  volunteerAttendance: { total: number; present: number; absent: number; late: number };
  equipmentFaults: EquipmentFault[];
}

export type CameraTarget = 'overview' | 'stage' | 'gates' | 'medical' | 'crowd' | 'traffic';
