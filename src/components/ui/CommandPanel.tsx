import {
  Users, Thermometer, HeartPulse, BellRing,
  Flame, UserRound, Plane, Eye, EyeOff,
  Map, Mic2, Scan, Ambulance, Users2, Car,
  AlertOctagon, FileSpreadsheet, Radio, StopCircle,
  ClipboardList, Route, RefreshCw
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAppStore } from '../../store/useAppStore';
import DataCard from './DataCard';
import { exportDailyReportToExcel } from '../../utils/excelExport';
import type { CameraTarget } from '../../types';

interface ViewButton {
  id: CameraTarget;
  label: string;
  icon: typeof Map;
}

const viewButtons: ViewButton[] = [
  { id: 'overview', label: '总览', icon: Map },
  { id: 'stage', label: '主舞台', icon: Mic2 },
  { id: 'gates', label: '安检口', icon: Scan },
  { id: 'medical', label: '医疗点', icon: Ambulance },
  { id: 'crowd', label: '人群区', icon: Users2 },
  { id: 'traffic', label: '交通区', icon: Car },
];

interface LayerToggle {
  key: 'showHeatmap' | 'showVolunteers' | 'showDrones';
  label: string;
  icon: typeof Flame;
  color: string;
}

const layerToggles: LayerToggle[] = [
  { key: 'showHeatmap', label: '热力图', icon: Flame, color: 'warning-orange' },
  { key: 'showVolunteers', label: '志愿者', icon: UserRound, color: 'safe-green' },
  { key: 'showDrones', label: '无人机', icon: Plane, color: 'tech-blue' },
];

export default function CommandPanel() {
  const totalEntries = useAppStore(s => s.totalEntries);
  const heatmapZones = useAppStore(s => s.heatmapZones);
  const medicalStations = useAppStore(s => s.medicalStations);
  const alerts = useAppStore(s => s.alerts);
  const dailyReport = useAppStore(s => s.dailyReport);
  const evacuation = useAppStore(s => s.evacuation);

  const showHeatmap = useAppStore(s => s.showHeatmap);
  const showVolunteers = useAppStore(s => s.showVolunteers);
  const showDrones = useAppStore(s => s.showDrones);
  const cameraTarget = useAppStore(s => s.cameraTarget);

  const toggleHeatmap = useAppStore(s => s.toggleHeatmap);
  const toggleVolunteers = useAppStore(s => s.toggleVolunteers);
  const toggleDrones = useAppStore(s => s.toggleDrones);
  const setCameraTarget = useAppStore(s => s.setCameraTarget);
  const triggerEvacuation = useAppStore(s => s.triggerEvacuation);
  const stopEvacuation = useAppStore(s => s.stopEvacuation);

  const purchaseRequests = useAppStore(s => s.purchaseRequests);
  const trafficControls = useAppStore(s => s.trafficControls);
  const openPurchaseApproval = useAppStore(s => s.openPurchaseApproval);
  const openTrafficSign = useAppStore(s => s.openTrafficSign);
  const resubmitTrafficControl = useAppStore(s => s.resubmitTrafficControl);

  const toggleMap: Record<string, () => void> = {
    showHeatmap: toggleHeatmap,
    showVolunteers: toggleVolunteers,
    showDrones: toggleDrones,
  };

  const valueMap: Record<string, boolean> = {
    showHeatmap,
    showVolunteers,
    showDrones,
  };

  const maxDensity = Math.max(...heatmapZones.map(z => z.density), 0);
  const unhandledAlerts = alerts.filter(a => !a.read).length;
  const medicalEventCount = dailyReport.medicalEvents.length;
  const pendingPurchaseCount = purchaseRequests.filter(
    p => p.status === 'pending_medical' || p.status === 'pending_security' || p.status === 'pending_emergency'
  ).length;
  const pendingTrafficCount = trafficControls.filter(
    t => t.status === 'pending_traffic' || t.status === 'pending_police' || t.status === 'pending_gov'
  ).length;

  const handleExport = () => {
    const fileName = exportDailyReportToExcel(dailyReport);
    console.log(`[导出日报] 文件已生成: ${fileName}`);
  };

  const handleEvacuation = () => {
    if (evacuation.active) {
      stopEvacuation();
      console.log('[疏散] 已停止应急疏散');
    } else {
      triggerEvacuation();
    }
  };

  return (
    <aside className="fixed top-20 right-0 h-[calc(100vh-5rem)] w-[calc(100%-70%)] max-w-[480px] z-40 flex flex-col">
      <div className="absolute inset-0 bg-gradient-to-br from-space-deep/80 via-space-blue/60 to-space-deep/80 backdrop-blur-2xl border-l border-tech-blue/30 border-b border-tech-blue/20" />
      <div className="absolute top-0 left-0 w-px h-full bg-gradient-to-b from-tech-blue/50 via-tech-blue/20 to-transparent" />
      <div className="absolute top-0 left-0 w-32 h-32 bg-tech-blue/5 rounded-full blur-3xl pointer-events-none -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 left-0 w-40 h-40 bg-tech-blue/5 rounded-full blur-3xl pointer-events-none -translate-x-1/2 translate-y-1/2" />

      <div className="relative flex-1 overflow-y-auto overflow-x-hidden p-5 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-tech-blue/30 to-tech-blue/10 border border-tech-blue/40 flex items-center justify-center shadow-neon-blue">
            <Radio className="w-5 h-5 text-tech-blue" />
          </div>
          <div>
            <h2 className="font-orbitron text-lg font-bold text-white tracking-wider">指挥中心</h2>
            <p className="text-xs text-gray-400">Command & Control Panel</p>
          </div>
        </div>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-5 bg-gradient-to-b from-tech-blue to-tech-blue/30 rounded-full" />
            <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">实时数据看板</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <DataCard
              title="累计入场人数"
              value={totalEntries.toLocaleString()}
              unit="人"
              color="blue"
              icon={Users}
              trend="up"
              trendValue="+12.5% 较上小时"
            />
            <DataCard
              title="当前最大密度"
              value={Math.round(maxDensity)}
              unit="%"
              color={maxDensity > 80 ? 'red' : maxDensity > 65 ? 'orange' : 'green'}
              icon={Thermometer}
              trend={maxDensity > 70 ? 'up' : 'flat'}
              trendValue={maxDensity > 80 ? '超限警戒' : maxDensity > 65 ? '偏高' : '正常范围'}
            />
            <DataCard
              title="医疗事件数"
              value={medicalEventCount}
              unit="起"
              color={medicalEventCount > 5 ? 'orange' : 'green'}
              icon={HeartPulse}
              trend="flat"
              trendValue="今日累计"
            />
            <DataCard
              title="未处理警报"
              value={unhandledAlerts}
              unit="条"
              color={unhandledAlerts > 5 ? 'red' : unhandledAlerts > 0 ? 'orange' : 'green'}
              icon={BellRing}
              trend={unhandledAlerts > 0 ? 'up' : 'flat'}
              trendValue={unhandledAlerts > 0 ? '待处理' : '全部已处理'}
            />
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-5 bg-gradient-to-b from-tech-blue to-tech-blue/30 rounded-full" />
            <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">图层开关</h3>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {layerToggles.map((layer) => {
              const isActive = valueMap[layer.key];
              const IconOn = layer.icon;
              const IconOff = EyeOff;
              const Icon = isActive ? IconOn : IconOff;
              const colorClasses = {
                'tech-blue': {
                  active: 'border-tech-blue/60 bg-tech-blue/15 text-tech-blue shadow-neon-blue',
                  inactive: 'border-tech-blue/20 bg-space-blue/30 text-gray-500',
                },
                'safe-green': {
                  active: 'border-safe-green/60 bg-safe-green/15 text-safe-green shadow-neon-green',
                  inactive: 'border-safe-green/20 bg-space-blue/30 text-gray-500',
                },
                'warning-orange': {
                  active: 'border-warning-orange/60 bg-warning-orange/15 text-warning-orange shadow-neon-orange',
                  inactive: 'border-warning-orange/20 bg-space-blue/30 text-gray-500',
                },
              }[layer.color];

              return (
                <button
                  key={layer.key}
                  onClick={toggleMap[layer.key]}
                  className={cn(
                    'relative flex flex-col items-center gap-2 p-3 rounded-xl border backdrop-blur-md',
                    'transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]',
                    isActive ? colorClasses.active : colorClasses.inactive
                  )}
                >
                  <div className="relative">
                    <Icon size={22} className={isActive ? 'animate-pulse-slow' : ''} />
                    {isActive && (
                      <div className="absolute -inset-2 rounded-lg opacity-30 animate-ping pointer-events-none"
                        style={{
                          backgroundColor: layer.color === 'tech-blue' ? 'rgba(0,212,255,0.3)' :
                            layer.color === 'safe-green' ? 'rgba(0,255,136,0.3)' : 'rgba(255,149,0,0.3)'
                        }}
                      />
                    )}
                  </div>
                  <span className="text-xs font-semibold whitespace-nowrap">{layer.label}</span>
                  <div className={cn(
                    'w-3 h-3 rounded-full border-2 transition-all duration-300',
                    isActive
                      ? layer.color === 'tech-blue' ? 'bg-tech-blue border-tech-blue' :
                        layer.color === 'safe-green' ? 'bg-safe-green border-safe-green' :
                          'bg-warning-orange border-warning-orange'
                      : 'bg-transparent border-gray-600'
                  )} />
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-5 bg-gradient-to-b from-tech-blue to-tech-blue/30 rounded-full" />
            <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">视角快捷跳转</h3>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {viewButtons.map((btn) => {
              const Icon = btn.icon;
              const isActive = cameraTarget === btn.id;
              return (
                <button
                  key={btn.id}
                  onClick={() => {
                    setCameraTarget(btn.id);
                    console.log(`[视角切换] 已跳转到: ${btn.label}`);
                  }}
                  className={cn(
                    'relative flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border backdrop-blur-md',
                    'transition-all duration-300 hover:scale-[1.03] active:scale-[0.97]',
                    isActive
                      ? 'border-tech-blue/70 bg-gradient-to-br from-tech-blue/20 to-tech-blue/5 text-tech-blue shadow-neon-blue'
                      : 'border-tech-blue/20 bg-space-blue/30 text-gray-300 hover:border-tech-blue/40 hover:text-tech-blue'
                  )}
                >
                  <Icon size={18} className={isActive ? 'animate-pulse-slow' : ''} />
                  <span className="text-xs font-medium whitespace-nowrap">{btn.label}</span>
                  {isActive && (
                    <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-tech-blue shadow-[0_0_8px_rgba(0,212,255,0.8)] animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-5 bg-gradient-to-b from-tech-blue to-tech-blue/30 rounded-full" />
            <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">应急指挥</h3>
          </div>
          <div className="space-y-3">
            <button
              onClick={handleEvacuation}
              className={cn(
                'relative w-full py-4 px-6 rounded-xl border font-bold text-base',
                'transition-all duration-300 active:scale-[0.98] overflow-hidden group',
                evacuation.active
                  ? 'border-alert-red bg-gradient-to-r from-alert-red/30 via-alert-red/20 to-alert-red/30 text-alert-red shadow-neon-red'
                  : 'border-alert-red/60 bg-gradient-to-r from-alert-red/20 via-alert-red/10 to-alert-red/20 text-alert-red shadow-[0_0_20px_rgba(255,59,48,0.2)] hover:shadow-neon-red hover:from-alert-red/30 hover:to-alert-red/30'
              )}
            >
              {evacuation.active && (
                <div className="absolute inset-0 bg-alert-red/10 animate-pulse pointer-events-none" />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <div className="relative flex items-center justify-center gap-3">
                {evacuation.active ? (
                  <>
                    <StopCircle size={24} className="animate-pulse" />
                    <span className="font-orbitron tracking-wider">停止疏散</span>
                  </>
                ) : (
                  <>
                    <AlertOctagon size={24} />
                    <span className="font-orbitron tracking-wider">一键疏散</span>
                  </>
                )}
              </div>
              <div className={cn(
                'absolute bottom-0 left-0 h-0.5 w-full',
                evacuation.active ? 'bg-alert-red/80 animate-pulse' : 'bg-alert-red/50'
              )} />
            </button>

            <button
              onClick={handleExport}
              className={cn(
                'relative w-full py-3.5 px-6 rounded-xl border font-semibold text-sm',
                'transition-all duration-300 active:scale-[0.98] overflow-hidden group',
                'border-tech-blue/50 bg-gradient-to-r from-tech-blue/15 via-tech-blue/5 to-tech-blue/15',
                'text-tech-blue hover:shadow-neon-blue hover:from-tech-blue/25 hover:to-tech-blue/25'
              )}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <div className="relative flex items-center justify-center gap-2.5">
                <FileSpreadsheet size={20} />
                <span className="font-orbitron tracking-wider">导出日报</span>
              </div>
            </button>

            {evacuation.active && evacuation.startTime && (
              <div className="p-4 rounded-xl border border-alert-red/40 bg-alert-red/10 backdrop-blur-md">
                <div className="flex items-center gap-2 mb-2">
                  <AlertOctagon size={16} className="text-alert-red animate-pulse" />
                  <span className="text-sm font-bold text-alert-red">疏散进行中</span>
                </div>
                <div className="text-xs text-gray-300 space-y-1">
                  <div>开始时间: <span className="text-alert-red font-mono">{new Date(evacuation.startTime).toLocaleTimeString('zh-CN')}</span></div>
                  <div>逃生路径: <span className="text-safe-green">{evacuation.escapeRoutes.length}条</span> | 救援路径: <span className="text-tech-blue">{evacuation.rescueRoutes.length}条</span></div>
                </div>
              </div>
            )}

            <div className="p-4 rounded-xl border border-tech-blue/20 bg-space-blue/30 backdrop-blur-md">
              <div className="flex items-center gap-2 mb-2">
                <Users size={16} className="text-tech-blue" />
                <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">医疗资源</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {medicalStations.map((station) => {
                  const occupancy = Math.round((station.occupiedBeds / station.totalBeds) * 100);
                  const occupancyColor = occupancy > 80 ? 'text-alert-red' : occupancy > 60 ? 'text-warning-orange' : 'text-safe-green';
                  return (
                    <div key={station.id} className="p-2.5 rounded-lg bg-space-deep/50 border border-tech-blue/15">
                      <div className="text-xs text-gray-400 mb-1 truncate">{station.name}</div>
                      <div className="flex items-baseline gap-1">
                        <span className={cn('font-orbitron font-bold text-lg', occupancyColor)}>
                          {Math.round(station.occupiedBeds)}
                        </span>
                        <span className="text-xs text-gray-500">/{station.totalBeds} 床位</span>
                      </div>
                      <div className="mt-1.5 h-1.5 bg-space-blue/60 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all duration-500',
                            occupancy > 80 ? 'bg-alert-red' : occupancy > 60 ? 'bg-warning-orange' : 'bg-safe-green'
                          )}
                          style={{ width: `${Math.min(occupancy, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-1 h-5 bg-gradient-to-b from-safe-green to-safe-green/30 rounded-full" />
              <div className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-safe-green" />
                <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">药品采购审批</h3>
              </div>
            </div>
            {pendingPurchaseCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-safe-green/20 text-safe-green border border-safe-green/40 shadow-neon-green">
                {pendingPurchaseCount}
              </span>
            )}
          </div>
          <div className="space-y-2.5">
            {purchaseRequests.length === 0 ? (
              <div className="p-6 rounded-xl border border-safe-green/15 bg-space-blue/30 backdrop-blur-md text-center">
                <ClipboardList className="w-8 h-8 text-safe-green/40 mx-auto mb-2" />
                <p className="text-sm text-gray-500">暂无采购申请</p>
              </div>
            ) : (
              purchaseRequests.map((req) => {
                const statusConfig: Record<string, { label: string; classes: string; icon?: string }> = {
                  pending_medical: { label: '待医疗组', classes: 'bg-safe-green/15 text-safe-green border-safe-green/40' },
                  pending_security: { label: '待安保指挥', classes: 'bg-tech-blue/15 text-tech-blue border-tech-blue/40' },
                  pending_emergency: { label: '待应急办', classes: 'bg-warning-orange/15 text-warning-orange border-warning-orange/40' },
                  approved: { label: '✅已通过', classes: 'bg-safe-green/20 text-safe-green border-safe-green/50' },
                  rejected: { label: '❌已驳回', classes: 'bg-alert-red/15 text-alert-red border-alert-red/40' },
                };
                const sc = statusConfig[req.status];
                return (
                  <div
                    key={req.id}
                    onClick={() => openPurchaseApproval(req.id)}
                    className="p-3.5 rounded-xl border border-safe-green/20 bg-gradient-to-br from-space-blue/40 to-space-deep/60 backdrop-blur-md cursor-pointer transition-all duration-300 hover:border-safe-green/50 hover:bg-safe-green/5 hover:scale-[1.01] active:scale-[0.99] group"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-white truncate group-hover:text-safe-green transition-colors">
                          {req.medicineName}
                          <span className="text-xs text-gray-400 font-normal ml-2">×{req.quantity}</span>
                        </div>
                      </div>
                      <span className={cn('px-2 py-0.5 rounded-md text-[10px] font-semibold border whitespace-nowrap shrink-0', sc.classes)}>
                        {sc.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-400 truncate">
                        📍 {req.stationName}
                      </span>
                      <span className="text-gray-500 font-mono shrink-0 ml-2">
                        {new Date(req.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-1 h-5 bg-gradient-to-b from-tech-blue to-tech-blue/30 rounded-full" />
              <div className="flex items-center gap-2">
                <Route className="w-4 h-4 text-tech-blue" />
                <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">交通管制会签</h3>
              </div>
            </div>
            {pendingTrafficCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-tech-blue/20 text-tech-blue border border-tech-blue/40 shadow-neon-blue">
                {pendingTrafficCount}
              </span>
            )}
          </div>
          <div className="space-y-2.5">
            {trafficControls.length === 0 ? (
              <div className="p-6 rounded-xl border border-tech-blue/15 bg-space-blue/30 backdrop-blur-md text-center">
                <Route className="w-8 h-8 text-tech-blue/40 mx-auto mb-2" />
                <p className="text-sm text-gray-500">暂无管制方案</p>
              </div>
            ) : (
              [...trafficControls]
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((tc) => {
                  const statusConfig: Record<string, { label: string; classes: string }> = {
                    draft: { label: '草稿', classes: 'bg-gray-500/15 text-gray-400 border-gray-500/30' },
                    pending_traffic: { label: '待交警', classes: 'bg-tech-blue/15 text-tech-blue border-tech-blue/40' },
                    pending_police: { label: '待公安', classes: 'bg-warning-orange/15 text-warning-orange border-warning-orange/40' },
                    pending_gov: { label: '待政府', classes: 'bg-pink-500/15 text-pink-400 border-pink-500/40' },
                    active: { label: '🔴实施中', classes: 'bg-alert-red/20 text-alert-red border-alert-red/50 animate-pulse-slow' },
                    rejected: { label: '❌已拒绝', classes: 'bg-gray-500/15 text-gray-400 border-gray-500/30' },
                    closed: { label: '已关闭', classes: 'bg-gray-500/15 text-gray-500 border-gray-500/30' },
                  };
                  const sc = statusConfig[tc.status];
                  const signedCount = tc.signatures.filter(s => s.signed).length;
                  const totalSigns = tc.signatures.length;
                  const versionMatch = tc.name.match(/\(v(\d+)\)$/);
                  const versionNum = versionMatch ? parseInt(versionMatch[1]) : (tc.version || 1);
                  const displayName = versionMatch ? tc.name.replace(/\s*\(v\d+\)$/, '') : tc.name;
                  return (
                    <div
                      key={tc.id}
                      className="p-3.5 rounded-xl border border-tech-blue/20 bg-gradient-to-br from-space-blue/40 to-space-deep/60 backdrop-blur-md transition-all duration-300 hover:border-tech-blue/50 hover:bg-tech-blue/5 group"
                    >
                      <div
                        onClick={() => openTrafficSign(tc.id)}
                        className="cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-semibold text-white truncate group-hover:text-tech-blue transition-colors">
                                {displayName}
                              </span>
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-tech-blue/20 text-tech-blue border border-tech-blue/40 shrink-0">
                                v{versionNum}
                              </span>
                            </div>
                          </div>
                          <span className={cn('px-2 py-0.5 rounded-md text-[10px] font-semibold border whitespace-nowrap shrink-0', sc.classes)}>
                            {sc.label}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-tech-blue/10 border border-tech-blue/30">
                              <span className="text-tech-blue font-mono font-bold">{signedCount}</span>
                              <span className="text-gray-500">/</span>
                              <span className="text-gray-400 font-mono">{totalSigns}</span>
                              <span className="text-gray-500 ml-0.5">签署</span>
                            </div>
                            <div className="w-16 h-1.5 bg-space-blue/60 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-tech-blue/80 to-tech-blue rounded-full transition-all duration-500"
                                style={{ width: `${totalSigns > 0 ? (signedCount / totalSigns) * 100 : 0}%` }}
                              />
                            </div>
                          </div>
                          <span className="text-gray-500 font-mono shrink-0 ml-2">
                            {new Date(tc.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                      {tc.status === 'rejected' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            resubmitTrafficControl(tc.id);
                          }}
                          className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-warning-orange/40 bg-warning-orange/10 text-warning-orange text-xs font-semibold transition-all duration-300 hover:bg-warning-orange/20 hover:border-warning-orange/60 hover:shadow-neon-orange active:scale-[0.98]"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          重新发起
                        </button>
                      )}
                    </div>
                  );
                })
            )}
          </div>
        </section>

        <div className="h-6" />
      </div>
    </aside>
  );
}
