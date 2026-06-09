import { useEffect } from 'react';
import SceneContainer from '@/components/three/SceneContainer';
import TopBar from '@/components/ui/TopBar';
import CommandPanel from '@/components/ui/CommandPanel';
import AlertCenter from '@/components/ui/AlertCenter';
import PurchaseApprovalModal from '@/components/ui/PurchaseApprovalModal';
import TrafficSignModal from '@/components/ui/TrafficSignModal';
import { useAppStore } from '@/store/useAppStore';
import { motion, AnimatePresence } from 'framer-motion';

export default function Dashboard() {
  const { evacuation } = useAppStore();

  useEffect(() => {
    document.title = '3D智慧重大活动安保与人群管理可视化平台';
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-space-deep">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className="absolute inset-0"
      >
        <SceneContainer />
      </motion.div>

      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse at top, rgba(0, 212, 255, 0.05) 0%, transparent 50%),
              radial-gradient(ellipse at bottom, rgba(0, 136, 255, 0.04) 0%, transparent 50%),
              linear-gradient(to bottom, rgba(0, 0, 0, 0.3) 0%, transparent 8%, transparent 92%, rgba(0, 0, 0, 0.5) 100%)
            `,
          }}
        />
        <div
          className="absolute top-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(to right, transparent, #00D4FF, transparent)' }}
        />
        <div
          className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(to right, transparent, #00D4FF, transparent)' }}
        />
      </div>

      <motion.div
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6, ease: 'easeOut' }}
        className="absolute top-0 left-0 right-0 z-20 pointer-events-auto"
      >
        <TopBar />
      </motion.div>

      <motion.div
        initial={{ x: 120, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.7, ease: 'easeOut' }}
        className="absolute right-4 top-20 bottom-28 w-[420px] z-20 pointer-events-auto"
      >
        <CommandPanel />
      </motion.div>

      <motion.div
        initial={{ y: 120, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.7, ease: 'easeOut' }}
        className="absolute left-4 bottom-4 w-[480px] max-h-[320px] z-20 pointer-events-auto"
      >
        <AlertCenter />
      </motion.div>

      <AnimatePresence>
        {evacuation.active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="px-10 py-4 rounded-xl border-2 border-alert-red"
              style={{
                background: 'linear-gradient(135deg, rgba(120, 0, 0, 0.95), rgba(60, 0, 0, 0.95))',
                boxShadow: '0 0 40px rgba(255, 59, 48, 0.6), inset 0 0 20px rgba(255, 59, 48, 0.2)',
              }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center blink"
                  style={{ background: 'rgba(255, 59, 48, 0.3)', border: '2px solid #FF3B30' }}
                >
                  <svg className="w-7 h-7 text-alert-red" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                    <line x1="12" y1="9" x2="12" y2="13"/>
                    <line x1="12" y1="17" x2="12.01" y2="17"/>
                  </svg>
                </div>
                <div>
                  <div className="text-2xl font-bold text-alert-red font-orbitron tracking-wider number-glow">
                    紧 急 疏 散 已 启 动
                  </div>
                  <div className="text-white/80 text-sm mt-1">
                    请立即引导人员沿绿色逃生路径撤离，蓝色为救援通道 · 开始时间: {evacuation.startTime ? new Date(evacuation.startTime).toLocaleTimeString('zh-CN') : ''}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <PurchaseApprovalModal />
      <TrafficSignModal />

      <div className="absolute bottom-4 right-4 z-10 text-white/40 text-xs font-orbitron">
        <div>© 2026 Smart Security Command Platform</div>
        <div className="text-right">v3.2.2 · 3D VISUALIZATION SYSTEM</div>
      </div>
    </div>
  );
}
