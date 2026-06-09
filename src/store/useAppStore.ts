import { create } from 'zustand';
import type {
  SecurityGate, HeatmapZone, MedicalStation, Volunteer, Drone,
  TrafficControl, Evacuation, AlertMessage, PurchaseRequest,
  DailyReportData, CameraTarget, AlertLevel, AlertType
} from '../types';
import {
  initialSecurityGates, initialHeatmapZones, initialMedicalStations,
  initialVolunteers, initialDrones, initialTrafficControls,
  initialEvacuation, initialDailyReport, restrictedZoneBounds
} from '../utils/mockData';

interface AppState {
  securityGates: SecurityGate[];
  heatmapZones: HeatmapZone[];
  medicalStations: MedicalStation[];
  volunteers: Volunteer[];
  drones: Drone[];
  trafficControls: TrafficControl[];
  evacuation: Evacuation;
  purchaseRequests: PurchaseRequest[];
  alerts: AlertMessage[];
  dailyReport: DailyReportData;
  showHeatmap: boolean;
  showVolunteers: boolean;
  showDrones: boolean;
  cameraTarget: CameraTarget;
  selectedPurchaseId: string | null;
  selectedTrafficId: string | null;
  simulationTime: number;
  totalEntries: number;

  addAlert: (type: AlertType, level: AlertLevel, message: string, location?: [number, number, number] | null, targetId?: string) => void;
  markAlertRead: (id: string) => void;
  clearAllAlerts: () => void;
  updateSimulation: (deltaMs: number) => void;
  toggleHeatmap: () => void;
  toggleVolunteers: () => void;
  toggleDrones: () => void;
  setCameraTarget: (t: CameraTarget) => void;
  triggerEvacuation: () => void;
  stopEvacuation: () => void;
  openPurchaseApproval: (id: string) => void;
  closePurchaseApproval: () => void;
  approvePurchaseStep: (id: string, role: string, approver: string, comment: string) => void;
  rejectPurchase: (id: string, role: string, approver: string, comment: string) => void;
  openTrafficSign: (id: string) => void;
  closeTrafficSign: () => void;
  signTrafficStep: (id: string, role: 'traffic' | 'police' | 'government', signer: string, comment: string) => void;
  rejectTrafficStep: (id: string, role: 'traffic' | 'police' | 'government', signer: string, comment: string) => void;
  resubmitTrafficControl: (id: string) => void;
  resolveDroneAnomaly: (droneId: string, anomalyId: string) => void;
  markAlertsByTargetIdRead: (targetId: string) => void;
}

let alertIdCounter = 100;

const generateId = () => `alert-${++alertIdCounter}`;

const isInBounds = (pos: [number, number], bounds: [number, number, number, number]) => {
  return pos[0] >= bounds[0] && pos[0] <= bounds[2] && pos[1] >= bounds[1] && pos[1] <= bounds[3];
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPos = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)
];

export const useAppStore = create<AppState>((set, get) => ({
  securityGates: initialSecurityGates,
  heatmapZones: initialHeatmapZones,
  medicalStations: initialMedicalStations,
  volunteers: initialVolunteers,
  drones: initialDrones,
  trafficControls: initialTrafficControls,
  evacuation: initialEvacuation,
  purchaseRequests: [],
  alerts: [
    { id: 'alert-init-1', type: 'security', level: 'critical', message: '2号安检口排队人数超阈值(110人)，已自动开启备用通道', timestamp: new Date(Date.now() - 120000).toISOString(), location: initialSecurityGates[1].position, read: false, targetId: 'gate-2' },
    { id: 'alert-init-2', type: 'crowd', level: 'critical', message: '南侧入口区人群密度超限(88%)，已触发限流广播', timestamp: new Date(Date.now() - 90000).toISOString(), location: [0, 0, 28], read: false, targetId: 'zone-south' },
    { id: 'alert-init-3', type: 'drone', level: 'warning', message: '巡航无人机02号在西北区域发现可疑物品', timestamp: new Date(Date.now() - 60000).toISOString(), location: [-20, 0, -12], read: false, targetId: 'anomaly-2' },
    { id: 'alert-init-4', type: 'volunteer', level: 'warning', message: '志愿者刘芳进入禁入区域(主舞台后台)', timestamp: new Date(Date.now() - 30000).toISOString(), location: [8, 0, -8], read: false, targetId: 'vol-4' },
  ],
  dailyReport: initialDailyReport,
  showHeatmap: true,
  showVolunteers: true,
  showDrones: true,
  cameraTarget: 'overview',
  selectedPurchaseId: null,
  selectedTrafficId: null,
  simulationTime: 0,
  totalEntries: 28650,

  addAlert: (type, level, message, location = null, targetId) => {
    set(s => ({
      alerts: [{
        id: generateId(), type, level, message,
        timestamp: new Date().toISOString(),
        location, read: false, targetId
      }, ...s.alerts].slice(0, 100),
    }));
  },

  markAlertRead: (id) => set(s => ({
    alerts: s.alerts.map(a => a.id === id ? { ...a, read: true } : a)
  })),

  clearAllAlerts: () => set(s => ({ alerts: s.alerts.map(a => ({ ...a, read: true })) })),

  updateSimulation: (deltaMs) => {
    const delta = deltaMs / 1000;
    const state = get();
    const newAlerts: AlertMessage[] = [];

    // 更新安检口
    const updatedGates = state.securityGates.map(gate => {
      let qc = gate.queueCount + (Math.random() - 0.45) * 2 * delta;
      let rate = gate.passRate + (Math.random() - 0.5) * 0.5 * delta;
      qc = Math.max(10, Math.min(150, qc));
      rate = Math.max(8, Math.min(30, rate));
      
      let status: SecurityGate['status'] = 'normal';
      let backupOpen = gate.backupChannelOpen;
      let backupProg = gate.backupChannelProgress;

      if (qc > 100) {
        status = 'critical';
        if (!backupOpen && backupProg === 0) {
          newAlerts.push({
            id: generateId(), type: 'security', level: 'critical',
            message: `${gate.name}排队人数超阈值(${Math.round(qc)}人)，自动开启备用通道`,
            timestamp: new Date().toISOString(), location: gate.position, read: false, targetId: gate.id
          });
        }
        backupOpen = true;
        backupProg = Math.min(1, backupProg + delta * 0.5);
        qc = qc - delta * 2;
      } else if (qc > 70) {
        status = 'warning';
      } else if (backupOpen && qc < 50) {
        backupProg = Math.max(0, backupProg - delta * 0.3);
        if (backupProg === 0) backupOpen = false;
      }
      return { ...gate, queueCount: qc, passRate: rate, status, backupChannelOpen: backupOpen, backupChannelProgress: backupProg };
    });

    // 更新热力图区域
    const updatedZones = state.heatmapZones.map(zone => {
      let d = zone.density + (Math.random() - 0.5) * 3 * delta;
      d = Math.max(10, Math.min(98, d));
      const wasOver = zone.density > zone.threshold;
      const isOver = d > zone.threshold;
      if (!wasOver && isOver) {
        newAlerts.push({
          id: generateId(), type: 'crowd', level: 'critical',
          message: `${zone.name}人群密度超限(${Math.round(d)}%)，触发限流广播并通知安保人员`,
          timestamp: new Date().toISOString(),
          location: [(zone.bounds[0] + zone.bounds[2]) / 2, 0, (zone.bounds[1] + zone.bounds[3]) / 2],
          read: false, targetId: zone.id
        });
      }
      let color = '#00FF88';
      if (d > 70) color = '#FFD500';
      if (d > zone.threshold) color = '#FF3B30';
      return { ...zone, density: d, color };
    });

    // 更新医疗站库存
    let newPurchaseRequests = [...state.purchaseRequests];
    const updatedStations = state.medicalStations.map(station => {
      const newMeds = station.medicines.map(med => {
        let stock = med.currentStock - (med.dailyUsage / 3600) * delta * 60;
        if (stock < 0) stock = 0;
        const daysLeft = stock / med.dailyUsage;
        if (daysLeft < med.thresholdDays && !newPurchaseRequests.find(p => p.medicineId === med.id && p.status !== 'approved' && p.status !== 'rejected')) {
          newAlerts.push({
            id: generateId(), type: 'medical', level: 'warning',
            message: `${station.name}${med.name}库存不足(剩余${daysLeft.toFixed(1)}天用量)，已自动生成采购申请`,
            timestamp: new Date().toISOString(), location: station.position, read: false, targetId: med.id
          });
          newPurchaseRequests.push({
            id: `pr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            medicineId: med.id, medicineName: med.name, stationId: station.id, stationName: station.name,
            quantity: Math.ceil(med.dailyUsage * 30),
            status: 'pending_medical', approvals: [], createdAt: new Date().toISOString()
          });
        }
        return { ...med, currentStock: stock };
      });
      let occupied = station.occupiedBeds + (Math.random() - 0.48) * 0.5 * delta;
      occupied = Math.max(0, Math.min(station.totalBeds, occupied));
      return { ...station, medicines: newMeds, occupiedBeds: occupied };
    });

    // 更新志愿者位置
    const updatedVols = state.volunteers.map(vol => {
      let prog = vol.moveProgress + delta * 0.05;
      let curLoc = vol.currentLocation;
      let tgtLoc = vol.targetLocation;
      let inZone = vol.inRestrictedZone;
      if (prog >= 1) {
        prog = 0;
        curLoc = tgtLoc;
        tgtLoc = [
          (Math.random() - 0.5) * 80,
          0,
          (Math.random() - 0.5) * 70,
        ] as [number, number, number];
      }
      const newPos = lerpPos(curLoc, tgtLoc, prog);
      const newInZone = isInBounds([newPos[0], newPos[2]], restrictedZoneBounds);
      if (newInZone && !inZone) {
        newAlerts.push({
          id: generateId(), type: 'volunteer', level: 'warning',
          message: `志愿者${vol.name}(${vol.position})进入禁入区域`,
          timestamp: new Date().toISOString(), location: newPos, read: false, targetId: vol.id
        });
      }
      return { ...vol, moveProgress: prog, currentLocation: newPos, targetLocation: tgtLoc, inRestrictedZone: newInZone };
    });

    // 更新无人机位置
    const updatedDrones = state.drones.map(drone => {
      let prog = drone.progress + delta * 0.08;
      let idx = drone.currentWaypointIndex;
      const wps = drone.waypoints;
      if (prog >= 1) {
        prog = 0;
        idx = (idx + 1) % wps.length;
      }
      const curPos = wps[idx];
      const nextPos = wps[(idx + 1) % wps.length];
      const newPos = lerpPos(curPos, nextPos, prog);
      
      let anomalies = drone.anomalies;
      if (Math.random() < 0.0005 * delta && anomalies.filter(a => !a.resolved).length < 3) {
        const anomalyType = Math.random() > 0.5 ? 'gathering' : 'suspicious';
        const photoUrlMap = {
          gathering: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=aerial%20view%20dense%20crowd%20gathering%20concert%20night%20neon&image_size=landscape_16_9',
          suspicious: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=suspicious%20unclaimed%20black%20bag%20street%20night%20security%20alert&image_size=landscape_16_9',
        };
        anomalies = [...anomalies, {
          id: `anom-${Date.now()}`,
          type: anomalyType,
          position: [newPos[0] + (Math.random() - 0.5) * 20, 0, newPos[2] + (Math.random() - 0.5) * 20] as [number, number, number],
          photoUrl: photoUrlMap[anomalyType],
          timestamp: new Date().toISOString(),
          description: anomalyType === 'gathering' ? '检测到异常人群聚集' : '发现可疑无人认领物品',
          resolved: false,
        }];
        const a = anomalies[anomalies.length - 1];
        newAlerts.push({
          id: generateId(), type: 'drone', level: a.type === 'suspicious' ? 'warning' : 'info',
          message: `${drone.name}${a.description}，已拍照上传`,
          timestamp: a.timestamp, location: a.position, read: false, targetId: a.id
        });
      }
      return { ...drone, progress: prog, currentWaypointIndex: idx, position: newPos, anomalies };
    });

    const newEntries = state.totalEntries + Math.floor(Math.random() * 10 * delta);

    set({
      securityGates: updatedGates,
      heatmapZones: updatedZones,
      medicalStations: updatedStations,
      volunteers: updatedVols,
      drones: updatedDrones,
      purchaseRequests: newPurchaseRequests,
      simulationTime: state.simulationTime + deltaMs,
      totalEntries: newEntries,
      dailyReport: { ...state.dailyReport, totalEntries: newEntries },
      alerts: newAlerts.length > 0 ? [...newAlerts, ...state.alerts].slice(0, 100) : state.alerts,
    });
  },

  toggleHeatmap: () => set(s => ({ showHeatmap: !s.showHeatmap })),
  toggleVolunteers: () => set(s => ({ showVolunteers: !s.showVolunteers })),
  toggleDrones: () => set(s => ({ showDrones: !s.showDrones })),
  setCameraTarget: (t) => set({ cameraTarget: t }),

  triggerEvacuation: () => {
    const now = new Date();
    set(s => ({ evacuation: { ...s.evacuation, active: true, startTime: now.toISOString() } }));
    get().addAlert('system', 'critical', '【紧急疏散】应急疏散已启动，绿色为逃生路径，蓝色为救援路径，请通知所有人员立即疏散！', [0, 0, 0]);
  },
  stopEvacuation: () => set(s => ({ evacuation: { ...s.evacuation, active: false, startTime: null } })),

  openPurchaseApproval: (id) => set({ selectedPurchaseId: id }),
  closePurchaseApproval: () => set({ selectedPurchaseId: null }),
  approvePurchaseStep: (id, role, approver, comment) => set(s => {
    const req = s.purchaseRequests.find(p => p.id === id);
    if (!req) return s;
    const approval = { role, approver, approved: true, timestamp: new Date().toISOString(), comment };
    let status = req.status;
    if (role === '医疗组') status = 'pending_security';
    else if (role === '安保指挥') status = 'pending_emergency';
    else if (role === '市应急办') status = 'approved';
    get().addAlert('medical', 'info', `采购申请(${req.medicineName})${role}审批通过`, null, id);
    return { purchaseRequests: s.purchaseRequests.map(p => p.id === id ? { ...p, approvals: [...p.approvals, approval], status } : p) };
  }),
  rejectPurchase: (id, role, approver, comment) => set(s => {
    const req = s.purchaseRequests.find(p => p.id === id);
    if (!req) return s;
    const approval = { role, approver, approved: false, timestamp: new Date().toISOString(), comment };
    get().addAlert('medical', 'warning', `采购申请(${req.medicineName})被${role}驳回`, null, id);
    return { purchaseRequests: s.purchaseRequests.map(p => p.id === id ? { ...p, approvals: [...p.approvals, approval], status: 'rejected' } : p) };
  }),

  openTrafficSign: (id) => set({ selectedTrafficId: id }),
  closeTrafficSign: () => set({ selectedTrafficId: null }),
  signTrafficStep: (id, role, signer, comment) => set(s => {
    const tc = s.trafficControls.find(t => t.id === id);
    if (!tc) return s;
    const newSigs = tc.signatures.map(sig => sig.role === role ? { ...sig, signer, signed: true, timestamp: new Date().toISOString(), comment } : sig);
    let status = tc.status;
    if (role === 'traffic') status = 'pending_police';
    else if (role === 'police') status = 'pending_gov';
    else if (role === 'government') {
      status = 'active';
      get().addAlert('traffic', 'critical', `交通管制方案「${tc.name}」已通过三级会签，3D封路模拟已启动，请驾驶员注意绕行`, null, id);
    }
    return { trafficControls: s.trafficControls.map(t => t.id === id ? { ...t, signatures: newSigs, status } : t) };
  }),

  rejectTrafficStep: (id, role, signer, comment) => set(s => {
    const tc = s.trafficControls.find(t => t.id === id);
    if (!tc) return s;
    const roleLabel = role === 'traffic' ? '交警' : role === 'police' ? '公安' : '市政府';
    const newSigs = tc.signatures.map(sig => sig.role === role ? { ...sig, signer, signed: false, rejected: true, timestamp: new Date().toISOString(), comment } : sig);
    get().addAlert('traffic', 'warning', `交通管制方案「${tc.name}」被${roleLabel}拒绝：${comment}，3D封路未启动，建议修订后重新发起`, null, `${id}-reject`);
    return { trafficControls: s.trafficControls.map(t => t.id === id ? { ...t, signatures: newSigs, status: 'rejected' } : t) };
  }),

  resubmitTrafficControl: (id) => set(s => {
    const tc = s.trafficControls.find(t => t.id === id);
    if (!tc) return s;
    const version = (tc.version || 1) + 1;
    const newId = `tc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newTc: TrafficControl = {
      ...tc,
      id: newId,
      version,
      parentId: tc.parentId || id,
      status: 'draft',
      createdAt: new Date().toISOString(),
      name: `${tc.name.split(' (v')[0]} (v${version})`,
      signatures: tc.signatures.map(sig => ({ ...sig, signer: '', signed: false, rejected: false, timestamp: '', comment: '' })),
    };
    get().addAlert('traffic', 'info', `交通管制方案「${newTc.name}」重新发起，待交警签署`, null, newId);
    return {
      trafficControls: [...s.trafficControls, newTc],
      selectedTrafficId: newId,
    };
  }),

  resolveDroneAnomaly: (droneId, anomalyId) => set(s => {
    get().markAlertsByTargetIdRead(anomalyId);
    get().addAlert('drone', 'info', `无人机异常已处理完毕（ID: ${anomalyId.slice(-6)}）`, null, anomalyId);
    return {
      drones: s.drones.map(d => d.id === droneId ? {
        ...d, anomalies: d.anomalies.map(a => a.id === anomalyId ? { ...a, resolved: true } : a)
      } : d)
    };
  }),

  markAlertsByTargetIdRead: (targetId) => set(s => ({
    alerts: s.alerts.map(a => a.targetId === targetId ? { ...a, read: true } : a)
  })),
}));
