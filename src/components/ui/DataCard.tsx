import { type LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '../../lib/utils';

export type DataCardColor = 'blue' | 'green' | 'orange' | 'red';
export type TrendDirection = 'up' | 'down' | 'flat';

interface DataCardProps {
  title: string;
  value: number | string;
  unit?: string;
  color?: DataCardColor;
  icon?: LucideIcon;
  trend?: TrendDirection;
  trendValue?: string;
  className?: string;
}

const colorMap: Record<DataCardColor, { border: string; glow: string; text: string; bg: string; dot: string }> = {
  blue: {
    border: 'border-tech-blue/50',
    glow: 'shadow-neon-blue',
    text: 'text-tech-blue',
    bg: 'from-tech-blue/10 to-tech-blue/5',
    dot: 'bg-tech-blue',
  },
  green: {
    border: 'border-safe-green/50',
    glow: 'shadow-neon-green',
    text: 'text-safe-green',
    bg: 'from-safe-green/10 to-safe-green/5',
    dot: 'bg-safe-green',
  },
  orange: {
    border: 'border-warning-orange/50',
    glow: 'shadow-neon-orange',
    text: 'text-warning-orange',
    bg: 'from-warning-orange/10 to-warning-orange/5',
    dot: 'bg-warning-orange',
  },
  red: {
    border: 'border-alert-red/50',
    glow: 'shadow-neon-red',
    text: 'text-alert-red',
    bg: 'from-alert-red/10 to-alert-red/5',
    dot: 'bg-alert-red',
  },
};

const trendIconMap: Record<TrendDirection, LucideIcon> = {
  up: TrendingUp,
  down: TrendingDown,
  flat: Minus,
};

const trendColorMap: Record<TrendDirection, string> = {
  up: 'text-safe-green',
  down: 'text-alert-red',
  flat: 'text-gray-400',
};

export default function DataCard({
  title,
  value,
  unit,
  color = 'blue',
  icon: Icon,
  trend,
  trendValue,
  className,
}: DataCardProps) {
  const colors = colorMap[color];
  const TrendIcon = trend ? trendIconMap[trend] : null;
  const trendColor = trend ? trendColorMap[trend] : '';

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border backdrop-blur-xl p-4',
        'bg-gradient-to-br transition-all duration-300 hover:scale-[1.02]',
        colors.border,
        colors.glow,
        colors.bg,
        className
      )}
    >
      <div
        className={cn(
          'absolute inset-0 opacity-20 pointer-events-none',
          `bg-gradient-to-r ${colors.bg}`
        )}
      />
      <div className="absolute top-2 left-2 flex items-center gap-1.5">
        <span className={cn('w-1.5 h-1.5 rounded-full animate-pulse', colors.dot)} />
        <span className="text-xs text-gray-400 uppercase tracking-wider font-medium">
          {title}
        </span>
      </div>
      {Icon && (
        <div className={cn('absolute top-3 right-3 opacity-40', colors.text)}>
          <Icon size={18} />
        </div>
      )}
      <div className="mt-6 flex items-baseline gap-2">
        <span className={cn('font-orbitron font-bold text-3xl md:text-4xl', colors.text)}>
          {value}
        </span>
        {unit && (
          <span className="text-gray-400 text-sm font-medium">{unit}</span>
        )}
      </div>
      {(TrendIcon || trendValue) && (
        <div className="mt-2 flex items-center gap-1.5">
          {TrendIcon && <TrendIcon size={14} className={trendColor} />}
          {trendValue && (
            <span className={cn('text-xs font-medium', trendColor)}>
              {trendValue}
            </span>
          )}
        </div>
      )}
      <div
        className={cn(
          'absolute bottom-0 left-0 h-0.5 w-full opacity-60',
          colors.dot,
          'animate-pulse'
        )}
      />
    </div>
  );
}
