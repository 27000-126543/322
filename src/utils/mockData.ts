import type {
  SecurityGate, HeatmapZone, MedicalStation, Volunteer, Drone,
  TrafficControl, Evacuation, DailyReportData
} from '../types';

export const initialSecurityGates: SecurityGate[] = [
  { id: 'gate-1', name: '1号安检口(东)', queueCount: 45, passRate: 18, status: 'normal', backupChannelOpen: false, backupChannelProgress: 0, position: [-35, 0, 25], rotation: Math.PI / 2 },
  { id: 'gate-2', name: '2号安检口(南)', queueCount: 110, passRate: 15, status: 'critical', backupChannelOpen: true, backupChannelProgress: 1, position: [0, 0, 40], rotation: Math.PI },
  { id: 'gate-3', name: '3号安检口(西)', queueCount: 62, passRate: 20, status: 'normal', backupChannelOpen: false, backupChannelProgress: 0, position: [35, 0, 25], rotation: -Math.PI / 2 },
  { id: 'gate-4', name: '4号安检口(北)', queueCount: 35, passRate: 22, status: 'normal', backupChannelOpen: false, backupChannelProgress: 0, position: [0, 0, -35], rotation: 0 },
];

export const initialHeatmapZones: HeatmapZone[] = [
  {
    id: 'zone-stage',
    name: '主舞台区域',
    density: 78,
    threshold: 85,
    color: '#FF9500',
    bounds: [-18, -18, 18, 18],
    crowdPositions: [],
  },
  {
    id: 'zone-east',
    name: '东侧观演区',
    density: 45,
    threshold: 80,
    color: '#00FF88',
    bounds: [-40, -20, -20, 20],
    crowdPositions: [],
  },
  {
    id: 'zone-west',
    name: '西侧观演区',
    density: 52,
    threshold: 80,
    color: '#00FF88',
    bounds: [20, -20, 40, 20],
    crowdPositions: [],
  },
  {
    id: 'zone-south',
    name: '南侧入口区',
    density: 88,
    threshold: 80,
    color: '#FF3B30',
    bounds: [-20, 15, 20, 40],
    crowdPositions: [],
  },
];

const createRandomPositions = (bounds: [number, number, number, number], count: number): [number, number][] => {
  const positions: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    positions.push([
      bounds[0] + Math.random() * (bounds[2] - bounds[0]),
      bounds[1] + Math.random() * (bounds[3] - bounds[1]),
    ]);
  }
  return positions;
};

initialHeatmapZones.forEach(zone => {
  zone.crowdPositions = createRandomPositions(zone.bounds, Math.floor(zone.density * 0.8));
});

export const initialMedicalStations: MedicalStation[] = [
  {
    id: 'med-1',
    name: '1号医疗点(东南)',
    totalBeds: 20,
    occupiedBeds: 8,
    position: [25, 0, 25],
    medicines: [
      { id: 'med-a1', name: '急救肾上腺素', currentStock: 25, dailyUsage: 3, thresholdDays: 7, unit: '支' },
      { id: 'med-a2', name: '硝酸甘油', currentStock: 80, dailyUsage: 10, thresholdDays: 7, unit: '片' },
      { id: 'med-a3', name: '止血绷带', currentStock: 45, dailyUsage: 5, thresholdDays: 7, unit: '卷' },
      { id: 'med-a4', name: '消毒酒精', currentStock: 30, dailyUsage: 4, thresholdDays: 7, unit: '瓶' },
    ],
  },
  {
    id: 'med-2',
    name: '2号医疗点(西北)',
    totalBeds: 15,
    occupiedBeds: 5,
    position: [-30, 0, -20],
    medicines: [
      { id: 'med-b1', name: '急救肾上腺素', currentStock: 18, dailyUsage: 2, thresholdDays: 7, unit: '支' },
      { id: 'med-b2', name: '硝酸甘油', currentStock: 55, dailyUsage: 8, thresholdDays: 7, unit: '片' },
      { id: 'med-b3', name: '止血绷带', currentStock: 20, dailyUsage: 4, thresholdDays: 7, unit: '卷' },
      { id: 'med-b4', name: '消毒酒精', currentStock: 15, dailyUsage: 3, thresholdDays: 7, unit: '瓶' },
    ],
  },
];

export const initialVolunteers: Volunteer[] = [
  { id: 'vol-1', name: '张伟', position: '引导员', currentLocation: [-30, 0, 15], targetLocation: [-35, 0, 25], inRestrictedZone: false, moveProgress: 0.3 },
  { id: 'vol-2', name: '李娜', position: '安检协助', currentLocation: [-10, 0, 35], targetLocation: [0, 0, 40], inRestrictedZone: false, moveProgress: 0.7 },
  { id: 'vol-3', name: '王强', position: '医疗协助', currentLocation: [22, 0, 22], targetLocation: [25, 0, 25], inRestrictedZone: false, moveProgress: 0.5 },
  { id: 'vol-4', name: '刘芳', position: '秩序维护', currentLocation: [8, 0, -8], targetLocation: [0, 0, 0], inRestrictedZone: true, moveProgress: 0.2 },
  { id: 'vol-5', name: '陈明', position: '引导员', currentLocation: [28, 0, 18], targetLocation: [35, 0, 25], inRestrictedZone: false, moveProgress: 0.8 },
  { id: 'vol-6', name: '赵静', position: '咨询服务', currentLocation: [-25, 0, -18], targetLocation: [-30, 0, -20], inRestrictedZone: false, moveProgress: 0.4 },
  { id: 'vol-7', name: '杨洋', position: '秩序维护', currentLocation: [-5, 0, 10], targetLocation: [-8, 0, 8], inRestrictedZone: false, moveProgress: 0.6 },
  { id: 'vol-8', name: '黄磊', position: '安检协助', currentLocation: [30, 0, 28], targetLocation: [35, 0, 25], inRestrictedZone: false, moveProgress: 0.1 },
];

const droneWaypoints1: [number, number, number][] = [
  [-45, 18, -25], [-30, 18, 30], [30, 18, 30], [45, 18, -25], [0, 18, -40], [-45, 18, -25],
];

const droneWaypoints2: [number, number, number][] = [
  [0, 22, 45], [45, 22, 0], [0, 22, -45], [-45, 22, 0], [0, 22, 45],
];

export const initialDrones: Drone[] = [
  {
    id: 'drone-1',
    name: '巡航无人机01号',
    waypoints: droneWaypoints1,
    currentWaypointIndex: 0,
    position: droneWaypoints1[0],
    progress: 0,
    anomalies: [
      {
        id: 'anomaly-1',
        type: 'gathering',
        position: [8, 0, 25],
        photoUrl: '',
        timestamp: new Date(Date.now() - 180000).toISOString(),
        description: '检测到异常人群聚集，约35人集中',
        resolved: false,
      },
    ],
  },
  {
    id: 'drone-2',
    name: '巡航无人机02号',
    waypoints: droneWaypoints2,
    currentWaypointIndex: 0,
    position: droneWaypoints2[0],
    progress: 0,
    anomalies: [
      {
        id: 'anomaly-2',
        type: 'suspicious',
        position: [-20, 0, -12],
        photoUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=suspicious%20unclaimed%20black%20bag%20street%20night%20security%20alert&image_size=landscape_16_9',
        timestamp: new Date(Date.now() - 60000).toISOString(),
        description: '发现可疑无人认领物品',
        resolved: false,
      },
    ],
  },
];

export const initialTrafficControls: TrafficControl[] = [
  {
    id: 'tc-1',
    name: '主会场周边道路管制',
    roadSegments: [
      { id: 'road-1', start: [-60, 0.01, 35], end: [60, 0.01, 35], width: 4 },
      { id: 'road-2', start: [-60, 0.01, -45], end: [60, 0.01, -45], width: 4 },
    ],
    detourPath: [[-70, 0.02, 0], [-70, 0.02, 55], [70, 0.02, 55], [70, 0.02, 0]],
    status: 'pending_police',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    signatures: [
      { role: 'traffic', signer: '王警官', signed: true, timestamp: new Date(Date.now() - 3600000).toISOString(), comment: '同意，建议提前2小时实施' },
      { role: 'police', signer: '', signed: false, timestamp: '', comment: '' },
      { role: 'government', signer: '', signed: false, timestamp: '', comment: '' },
    ],
  },
];

export const initialEvacuation: Evacuation = {
  active: false,
  escapeRoutes: [
    [[0, 0.05, 0], [-35, 0.05, 25], [-55, 0.05, 25]],
    [[0, 0.05, 0], [0, 0.05, 40], [0, 0.05, 60]],
    [[0, 0.05, 0], [35, 0.05, 25], [55, 0.05, 25]],
    [[0, 0.05, 0], [0, 0.05, -35], [0, 0.05, -55]],
  ],
  rescueRoutes: [
    [[-55, 0.05, 25], [-35, 0.05, 25], [25, 0.05, 25]],
    [[-55, 0.05, 25], [-30, 0.05, -20], [0, 0.05, 0]],
  ],
  startTime: null,
};

export const initialDailyReport: DailyReportData = {
  date: new Date().toISOString().split('T')[0],
  totalEntries: 28650,
  peakEntries: 4580,
  medicalEvents: [
    { id: 'me-1', type: '轻微擦伤', time: '09:15', station: '1号医疗点' },
    { id: 'me-2', type: '中暑', time: '11:32', station: '1号医疗点' },
    { id: 'me-3', type: '头晕', time: '13:45', station: '2号医疗点' },
    { id: 'me-4', type: '轻微擦伤', time: '15:20', station: '2号医疗点' },
    { id: 'me-5', type: '心脏不适', time: '16:08', station: '1号医疗点' },
  ],
  volunteerAttendance: { total: 120, present: 115, absent: 3, late: 2 },
  equipmentFaults: [
    { id: 'eq-1', name: 'X光安检机', count: 1 },
    { id: 'eq-2', name: '监控摄像头', count: 2 },
    { id: 'eq-3', name: '广播系统', count: 1 },
  ],
};

export const restrictedZoneBounds: [number, number, number, number] = [-12, -12, 12, 12];
