import { useState } from 'react';
import {
  Shield, Users, HeartPulse, UserRound, Plane, Car, Cpu,
  Bell, CheckCheck, Clock, MapPin, ChevronRight, CircleCheck,
  AlertTriangle, AlertCircle, Info
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAppStore } from '../../store/useAppStore';
import type { AlertType, AlertLevel, AlertMessage, DroneAnomaly } from '../../types';

const typeIconMap: Record<AlertType, typeof Shield> = {
  security: Shield,
  crowd: Users,
  medical: HeartPulse,
  volunteer: UserRound,
  drone: Plane,
  traffic: Car,
  system: Cpu,
};

const typeLabelMap: Record<AlertType, string> = {
  security: '安检',
  crowd: '人群',
  medical: '医疗',
  volunteer: '志愿者',
  drone: '无人机',
  traffic: '交通',
  system: '系统',
};

const levelStyles: Record<AlertLevel, { border: string; bg: string; text: string; dot: string; shadow: string; icon: typeof AlertTriangle; label: string }> = {
  info: {
    border: 'border-tech-blue/40',
    bg: 'from-tech-blue/15 to-tech-blue/5',
    text: 'text-tech-blue',
    dot: 'bg-tech-blue',
    shadow: '',
    icon: Info,
    label: '通知',
  },
  warning: {
    border: 'border-warning-orange/50',
    bg: 'from-warning-orange/15 to-warning-orange/5',
    text: 'text-warning-orange',
    dot: 'bg-warning-orange',
    shadow: 'shadow-[0_0_15px_rgba(255,149,0,0.15)]',
    icon: AlertCircle,
    label: '预警',
  },
  critical: {
    border: 'border-alert-red/60',
    bg: 'from-alert-red/20 to-alert-red/5',
    text: 'text-alert-red',
    dot: 'bg-alert-red',
    shadow: 'shadow-[0_0_20px_rgba(255,59,48,0.2)]',
    icon: AlertTriangle,
    label: '警报',
  },
};

function formatTimeAgo(timestamp: string): string {
  const now = new Date();
  const date = new Date(timestamp);
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);

  if (diffSec < 60) return `${diffSec}秒前`;
  if (diffMin < 60) return `${diffMin}分钟前`;
  if (diffHour < 24) return `${diffHour}小时前`;
  return date.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function formatTimestamp(timestamp: string): string {
  return new Date(timestamp).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

interface AlertItemProps {
  alert: AlertMessage;
  onClick: () => void;
  onResolveDrone?: (alert: AlertMessage) => void;
  findAnomaly?: (targetId: string) => { droneId: string; anomaly: DroneAnomaly } | null;
}

function AlertItem({ alert, onClick, onResolveDrone, findAnomaly }: AlertItemProps) {
  const styles = levelStyles[alert.level];
  const TypeIcon = typeIconMap[alert.type];
  const LevelIcon = styles.icon;

  const isDroneEnhanced = alert.type === 'drone' && alert.level !== 'info' && findAnomaly;
  const anomalyInfo = isDroneEnhanced && alert.targetId ? findAnomaly(alert.targetId) : null;

  const gatheringImgUrl = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=crowd%20gathering%20aerial%20view%20event%20security&image_size=landscape_16_9";
  const suspiciousImgUrl = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=suspicious%20unclaimed%20bag%20public%20place%20security&image_size=landscape_16_9";

  return (
    <div
      className={cn(
        'relative w-full text-left rounded-xl border backdrop-blur-md p-4',
        'transition-all duration-300 hover:scale-[1.01] hover:border-opacity-80',
        'bg-gradient-to-br group overflow-hidden',
        styles.border,
        styles.bg,
        styles.shadow,
        !alert.read && 'ring-1 ring-offset-0 ring-offset-transparent'
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/3 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />

      <div className="relative flex items-start gap-3">
        <button onClick={onClick} className="flex-shrink-0 mt-0.5 focus:outline-none">
          <div className={cn(
            'w-10 h-10 rounded-xl flex items-center justify-center border',
            styles.border,
            `bg-gradient-to-br ${styles.bg}`,
            alert.level === 'critical' && !alert.read && 'animate-pulse'
          )}>
            <TypeIcon size={20} className={styles.text} />
          </div>
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <div className={cn('flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold', `bg-gradient-to-r ${styles.bg}`, styles.text, styles.border, 'border')}>
                <LevelIcon size={12} />
                <span>{styles.label}</span>
              </div>
              <span className="text-xs text-gray-400 bg-space-deep/40 px-2 py-0.5 rounded-md border border-tech-blue/10">
                {typeLabelMap[alert.type]}
              </span>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {!alert.read && (
                <span className="w-2.5 h-2.5 rounded-full bg-alert-red shadow-[0_0_8px_rgba(255,59,48,0.8)] animate-pulse" />
              )}
              <button onClick={onClick} className="focus:outline-none">
                <ChevronRight size={16} className="text-gray-500 group-hover:text-tech-blue group-hover:translate-x-0.5 transition-all" />
              </button>
            </div>
          </div>

          <button onClick={onClick} className="mt-2 text-left focus:outline-none w-full">
            <p className={cn(
              'text-sm leading-relaxed line-clamp-2',
              alert.read ? 'text-gray-400' : 'text-gray-100'
            )}>
              {alert.message}
            </p>
          </button>

          {isDroneEnhanced && anomalyInfo && (
            <div className="mt-3 flex gap-3 items-start">
              <img
                src={anomalyInfo.anomaly.type === 'gathering' ? gatheringImgUrl : suspiciousImgUrl}
                alt={anomalyInfo.anomaly.type === 'gathering' ? '人群聚集' : '可疑物品'}
                className="flex-shrink-0 w-[110px] h-[66px] object-cover rounded-lg border border-tech-blue/30 shadow-lg"
              />
              <div className="flex-1 min-w-0 flex flex-col justify-between h-[66px]">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <span>📷</span>
                    <span>拍摄时间</span>
                    <span className="text-gray-300">{formatTimestamp(alert.timestamp)}</span>
                  </div>
                  <div className="text-xs">
                    <span className="text-gray-500">异常类型：</span>
                    <span className={cn(
                      'font-semibold',
                      anomalyInfo.anomaly.type === 'gathering' ? 'text-warning-orange' : 'text-alert-red'
                    )}>
                      {anomalyInfo.anomaly.type === 'gathering' ? '人群聚集' : '可疑物品'}
                    </span>
                  </div>
                </div>
                {onResolveDrone && !anomalyInfo.anomaly.resolved && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onResolveDrone(alert);
                    }}
                    className={cn(
                      'self-start inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium',
                      'text-tech-blue border border-tech-blue/50 bg-tech-blue/10',
                      'hover:bg-tech-blue/20 hover:shadow-neon-blue transition-all duration-300 active:scale-[0.97]'
                    )}
                  >
                    <CircleCheck size={12} />
                    <span>标记已处理</span>
                  </button>
                )}
                {anomalyInfo.anomaly.resolved && (
                  <div className="self-start inline-flex items-center gap-1 text-[11px] text-safe-green">
                    <CircleCheck size={12} />
                    <span>已处理</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mt-3 flex items-center gap-4 flex-wrap text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Clock size={12} />
              <span>{formatTimeAgo(alert.timestamp)}</span>
            </div>
            <div className="hidden sm:flex items-center gap-1">
              <span className="opacity-50">{formatTimestamp(alert.timestamp)}</span>
            </div>
            {alert.location && (
              <div className={cn('flex items-center gap-1', styles.text, 'opacity-70')}>
                <MapPin size={12} />
                <span className="font-mono text-[11px]">
                  [{alert.location[0].toFixed(1)}, {alert.location[2].toFixed(1)}]
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {!alert.read && (
        <div className={cn('absolute left-0 top-0 bottom-0 w-1 rounded-l-xl', styles.dot)} />
      )}
    </div>
  );
}

type TabKey = 'all' | AlertType;
type StatusFilter = 'unresolved' | 'resolved';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'security', label: '安检' },
  { key: 'crowd', label: '人群' },
  { key: 'medical', label: '医疗' },
  { key: 'volunteer', label: '志愿者' },
  { key: 'drone', label: '无人机' },
  { key: 'traffic', label: '交通' },
];

export default function AlertCenter() {
  const alerts = useAppStore(s => s.alerts);
  const drones = useAppStore(s => s.drones);
  const markAlertRead = useAppStore(s => s.markAlertRead);
  const clearAllAlerts = useAppStore(s => s.clearAllAlerts);
  const resolveDroneAnomaly = useAppStore(s => s.resolveDroneAnomaly);

  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('unresolved');

  const findAnomaly = (targetId: string): { droneId: string; anomaly: DroneAnomaly } | null => {
    for (const drone of drones) {
      const anomaly = drone.anomalies.find(a => a.id === targetId);
      if (anomaly) return { droneId: drone.id, anomaly };
    }
    return null;
  };

  const isAlertResolved = (alert: AlertMessage): boolean => {
    if (alert.type === 'drone' && alert.targetId) {
      const info = findAnomaly(alert.targetId);
      if (info) return alert.read && info.anomaly.resolved;
    }
    return alert.read;
  };

  const filteredAlerts = alerts.filter(alert => {
    if (activeTab !== 'all' && alert.type !== activeTab) return false;
    const resolved = isAlertResolved(alert);
    if (statusFilter === 'unresolved') return !resolved;
    return resolved;
  });

  const sortedAlerts = [...filteredAlerts].sort((a, b) =>
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const getTabUnreadCount = (key: TabKey): number => {
    return alerts.filter(a => {
      const typeMatch = key === 'all' ? true : a.type === key;
      return typeMatch && !isAlertResolved(a);
    }).length;
  };

  const unreadCount = alerts.filter(a => !a.read).length;
  const criticalCount = alerts.filter(a => a.level === 'critical' && !a.read).length;
  const warningCount = alerts.filter(a => a.level === 'warning' && !a.read).length;
  const infoCount = alerts.filter(a => a.level === 'info' && !a.read).length;

  const handleAlertClick = (alert: AlertMessage) => {
    markAlertRead(alert.id);
    console.log(
      `[定位3D场景] 警报ID: ${alert.id}, 类型: ${typeLabelMap[alert.type]}, ` +
      `位置: ${alert.location ? `[${alert.location.join(', ')}]` : '无'}, 消息: ${alert.message}`
    );
  };

  const handleResolveDrone = (alert: AlertMessage) => {
    if (!alert.targetId) return;
    const info = findAnomaly(alert.targetId);
    if (info) {
      resolveDroneAnomaly(info.droneId, info.anomaly.id);
      markAlertRead(alert.id);
      console.log(`[无人机异常处理] 警报ID: ${alert.id}, 异常ID: ${info.anomaly.id}`);
    }
  };

  const handleMarkAllRead = () => {
    clearAllAlerts();
    console.log('[警报中心] 已将所有警报标记为已读');
  };

  return (
    <div className="fixed top-20 left-0 w-[380px] max-w-[32%] h-[calc(100vh-5rem)] z-40 flex flex-col">
      <div className="absolute inset-0 bg-gradient-to-bl from-space-deep/80 via-space-blue/60 to-space-deep/80 backdrop-blur-2xl border-r border-tech-blue/30 border-b border-tech-blue/20" />
      <div className="absolute top-0 right-0 w-px h-full bg-gradient-to-b from-tech-blue/50 via-tech-blue/20 to-transparent" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-tech-blue/5 rounded-full blur-3xl pointer-events-none translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-40 h-40 bg-tech-blue/5 rounded-full blur-3xl pointer-events-none translate-x-1/2 translate-y-1/2" />

      <div className="relative flex-shrink-0 p-5 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-alert-red/30 to-warning-orange/20 border border-alert-red/40 flex items-center justify-center shadow-[0_0_15px_rgba(255,59,48,0.2)]">
                <Bell className="w-5 h-5 text-alert-red" />
              </div>
              {unreadCount > 0 && (
                <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-alert-red text-white text-[10px] font-bold flex items-center justify-center shadow-[0_0_10px_rgba(255,59,48,0.6)] animate-pulse">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </div>
              )}
            </div>
            <div>
              <h2 className="font-orbitron text-lg font-bold text-white tracking-wider">报警中心</h2>
              <p className="text-xs text-gray-400">Alert & Notification Center</p>
            </div>
          </div>
          <button
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium',
              'transition-all duration-300 active:scale-[0.97]',
              unreadCount > 0
                ? 'text-tech-blue border border-tech-blue/40 bg-tech-blue/10 hover:bg-tech-blue/20 hover:shadow-neon-blue'
                : 'text-gray-500 border border-gray-700/40 bg-space-blue/20 cursor-not-allowed opacity-60'
            )}
          >
            <CheckCheck size={14} />
            <span>全部已读</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className={cn(
            'p-3 rounded-xl border backdrop-blur-md',
            criticalCount > 0
              ? 'border-alert-red/50 bg-gradient-to-br from-alert-red/20 to-alert-red/5 shadow-[0_0_15px_rgba(255,59,48,0.15)]'
              : 'border-tech-blue/20 bg-space-blue/30'
          )}>
            <div className="flex items-center gap-1.5 mb-1">
              <AlertTriangle size={12} className={criticalCount > 0 ? 'text-alert-red' : 'text-gray-500'} />
              <span className="text-[10px] uppercase tracking-wider text-gray-400">警报</span>
            </div>
            <div className={cn(
              'font-orbitron font-bold text-2xl',
              criticalCount > 0 ? 'text-alert-red' : 'text-gray-500'
            )}>
              {criticalCount}
            </div>
          </div>
          <div className={cn(
            'p-3 rounded-xl border backdrop-blur-md',
            warningCount > 0
              ? 'border-warning-orange/50 bg-gradient-to-br from-warning-orange/20 to-warning-orange/5 shadow-[0_0_15px_rgba(255,149,0,0.15)]'
              : 'border-tech-blue/20 bg-space-blue/30'
          )}>
            <div className="flex items-center gap-1.5 mb-1">
              <AlertCircle size={12} className={warningCount > 0 ? 'text-warning-orange' : 'text-gray-500'} />
              <span className="text-[10px] uppercase tracking-wider text-gray-400">预警</span>
            </div>
            <div className={cn(
              'font-orbitron font-bold text-2xl',
              warningCount > 0 ? 'text-warning-orange' : 'text-gray-500'
            )}>
              {warningCount}
            </div>
          </div>
          <div className={cn(
            'p-3 rounded-xl border backdrop-blur-md',
            'border-tech-blue/30 bg-gradient-to-br from-tech-blue/15 to-tech-blue/5'
          )}>
            <div className="flex items-center gap-1.5 mb-1">
              <Info size={12} className="text-tech-blue/80" />
              <span className="text-[10px] uppercase tracking-wider text-gray-400">通知</span>
            </div>
            <div className="font-orbitron font-bold text-2xl text-tech-blue">
              {infoCount}
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
            {TABS.map(tab => {
              const count = getTabUnreadCount(tab.key);
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'relative flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-300 active:scale-[0.97]',
                    'border',
                    isActive
                      ? 'text-tech-blue border-tech-blue/60 bg-tech-blue/15 shadow-[0_0_12px_rgba(0,163,255,0.25)]'
                      : 'text-gray-400 border-tech-blue/15 bg-space-blue/20 hover:text-gray-200 hover:border-tech-blue/30 hover:bg-tech-blue/5'
                  )}
                >
                  <span>{tab.label}</span>
                  {count > 0 && (
                    <span className={cn(
                      'absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] px-1 rounded-full text-[9px] font-bold flex items-center justify-center',
                      isActive
                        ? 'bg-alert-red text-white shadow-[0_0_8px_rgba(255,59,48,0.7)]'
                        : 'bg-alert-red/80 text-white'
                    )}>
                      {count > 99 ? '99+' : count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 flex items-center gap-3">
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-space-blue/30 border border-tech-blue/15">
              <button
                onClick={() => setStatusFilter('unresolved')}
                className={cn(
                  'px-2.5 py-1 rounded-md text-[11px] font-medium transition-all duration-200',
                  statusFilter === 'unresolved'
                    ? 'text-tech-blue bg-tech-blue/15 border border-tech-blue/30'
                    : 'text-gray-400 hover:text-gray-200'
                )}
              >
                未处理
              </button>
              <button
                onClick={() => setStatusFilter('resolved')}
                className={cn(
                  'px-2.5 py-1 rounded-md text-[11px] font-medium transition-all duration-200',
                  statusFilter === 'resolved'
                    ? 'text-tech-blue bg-tech-blue/15 border border-tech-blue/30'
                    : 'text-gray-400 hover:text-gray-200'
                )}
              >
                已处理
              </button>
            </div>
            <span className="text-[10px] text-gray-500">
              {sortedAlerts.length} 条
            </span>
          </div>
        </div>
      </div>

      <div className="relative w-full h-px bg-gradient-to-r from-transparent via-tech-blue/30 to-transparent" />

      <div className="relative flex-1 overflow-y-auto overflow-x-hidden px-5 py-4 space-y-3">
        {sortedAlerts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 rounded-full bg-tech-blue/10 border border-tech-blue/20 flex items-center justify-center mb-4">
              <Bell size={28} className="text-tech-blue/40" />
            </div>
            <h3 className="text-sm font-semibold text-gray-400 mb-1">
              {statusFilter === 'resolved' ? '暂无已处理消息' : '暂无报警消息'}
            </h3>
            <p className="text-xs text-gray-500">
              {statusFilter === 'resolved' ? '尚未有警报被标记为已处理' : '系统运行正常，所有指标在安全范围内'}
            </p>
          </div>
        ) : (
          sortedAlerts.map((alert) => (
            <AlertItem
              key={alert.id}
              alert={alert}
              onClick={() => handleAlertClick(alert)}
              onResolveDrone={handleResolveDrone}
              findAnomaly={findAnomaly}
            />
          ))
        )}
        <div className="h-4" />
      </div>

      <div className="relative flex-shrink-0 px-5 py-3 border-t border-tech-blue/15 bg-space-deep/30 backdrop-blur-md">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>共 {alerts.length} 条消息</span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-safe-green animate-pulse" />
            实时监控中
          </span>
        </div>
      </div>
    </div>
  );
}
