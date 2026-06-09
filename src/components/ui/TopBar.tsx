import { useState, useEffect } from 'react';
import { Shield, Clock, Activity, AlertTriangle, CheckCircle2, MapPin } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAppStore } from '../../store/useAppStore';

export default function TopBar() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const alerts = useAppStore(s => s.alerts);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const unreadCount = alerts.filter(a => !a.read).length;
  const criticalCount = alerts.filter(a => a.level === 'critical' && !a.read).length;
  const warningCount = alerts.filter(a => a.level === 'warning' && !a.read).length;

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return `${year}年${month}月${day}日 ${weekDays[date.getDay()]}`;
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', { hour12: false });
  };

  return (
    <header className="relative w-full h-20 z-50">
      <div
        className={cn(
          'absolute inset-0 bg-gradient-to-r from-space-deep via-space-blue to-space-deep',
          'backdrop-blur-2xl border-b border-tech-blue/30',
          'shadow-[0_4px_30px_rgba(0,212,255,0.15)]'
        )}
      />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-tech-blue/60 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-tech-blue/30 to-transparent" />
      <div className="absolute -top-20 left-1/4 w-96 h-40 bg-tech-blue/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -top-20 right-1/4 w-96 h-40 bg-tech-blue/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative h-full flex items-center justify-between px-6">
        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="relative">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-tech-blue/30 to-tech-blue/10 border border-tech-blue/50 flex items-center justify-center shadow-neon-blue">
              <Shield className="w-7 h-7 text-tech-blue" strokeWidth={2.2} />
            </div>
            <div className="absolute -inset-1 rounded-xl border border-tech-blue/20 animate-pulse pointer-events-none" />
          </div>
          <div>
            <h1 className="font-orbitron text-lg md:text-xl font-bold bg-gradient-to-r from-white via-tech-blue to-white bg-clip-text text-transparent tracking-wider">
              3D智慧重大活动安保与人群管理可视化平台
            </h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="flex items-center gap-1.5 text-xs text-gray-400">
                <MapPin size={12} className="text-safe-green" />
                <span>国家会展中心</span>
              </span>
              <span className="text-tech-blue/40 text-xs">|</span>
              <span className="text-xs text-gray-500">
                2026国际科技创新博览会
              </span>
            </div>
          </div>
        </div>

        <div className="hidden lg:flex flex-col items-center flex-shrink-0 mx-4">
          <div className="flex items-center gap-2 px-6 py-2 rounded-full bg-gradient-to-r from-tech-blue/10 via-space-blue/50 to-tech-blue/10 border border-tech-blue/30 backdrop-blur-md">
            <MapPin size={14} className="text-tech-blue" />
            <span className="text-sm text-gray-200 font-medium tracking-wide">
              2026国际科技创新博览会 · 主会场
            </span>
          </div>
          <div className="flex items-center gap-6 mt-1.5">
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-tech-blue/80" />
              <span className="font-orbitron text-xl md:text-2xl font-bold text-tech-blue tracking-widest">
                {formatTime(currentTime)}
              </span>
            </div>
            <span className="text-xs text-gray-500">{formatDate(currentTime)}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/10 border border-safe-green/30 backdrop-blur-md">
            <div className="relative">
              <CheckCircle2 size={16} className="text-safe-green" />
              <div className="absolute inset-0 rounded-full bg-safe-green/30 animate-ping" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider">系统状态</span>
              <span className="text-sm font-bold text-safe-green">运行正常</span>
            </div>
          </div>

          <div className="flex items-center gap-4 px-4 py-2 rounded-lg bg-space-blue/50 border border-tech-blue/20 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <Activity size={16} className="text-safe-green" />
              <div className="flex flex-col leading-tight">
                <span className="text-[10px] text-gray-400 uppercase tracking-wider">在线设备</span>
                <span className="font-orbitron text-sm font-bold text-safe-green">247/256</span>
              </div>
            </div>
            <div className="w-px h-8 bg-tech-blue/20" />
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className={warningCount > 0 ? 'text-warning-orange' : 'text-gray-500'} />
              <div className="flex flex-col leading-tight">
                <span className="text-[10px] text-gray-400 uppercase tracking-wider">预警</span>
                <span className={cn(
                  'font-orbitron text-sm font-bold',
                  warningCount > 0 ? 'text-warning-orange' : 'text-gray-400'
                )}>
                  {warningCount}
                </span>
              </div>
            </div>
            <div className="w-px h-8 bg-tech-blue/20" />
            <div className="relative">
              <div className="flex items-center gap-2">
                <AlertTriangle size={16} className={criticalCount > 0 ? 'text-alert-red' : 'text-gray-500'} />
                <div className="flex flex-col leading-tight">
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider">警报</span>
                  <span className={cn(
                    'font-orbitron text-sm font-bold',
                    criticalCount > 0 ? 'text-alert-red' : 'text-gray-400'
                  )}>
                    {criticalCount}
                  </span>
                </div>
              </div>
              {unreadCount > 0 && (
                <div className="absolute -top-3 -right-3 min-w-[20px] h-5 px-1.5 rounded-full bg-alert-red text-white text-[10px] font-bold flex items-center justify-center shadow-neon-red animate-pulse">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute left-0 top-0 w-16 h-full bg-gradient-to-r from-tech-blue/10 to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 w-16 h-full bg-gradient-to-l from-tech-blue/10 to-transparent pointer-events-none" />
    </header>
  );
}
