import { useState } from 'react';
import { X, Check, XCircle, FileSignature, Route, Navigation, Clock, User, FileText, Car, Shield, Building, RefreshCw } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { TrafficControl, SignatureRecord } from '../../types';

const SIGN_STEPS: {
  role: SignatureRecord['role'];
  label: string;
  key: string;
  index: number;
  Icon: typeof Car;
  color: string;
}[] = [
  { role: 'traffic', label: '交警发起', key: 'pending_traffic', index: 0, Icon: Car, color: '#00aaff' },
  { role: 'police', label: '公安会签', key: 'pending_police', index: 1, Icon: Shield, color: '#ffaa00' },
  { role: 'government', label: '市政府审批', key: 'pending_gov', index: 2, Icon: Building, color: '#ff5577' },
];

function formatDateTime(iso: string) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatCoord(coord: [number, number, number]) {
  return `(${coord[0].toFixed(1)}, ${coord[2].toFixed(1)})`;
}

export default function TrafficSignModal() {
  const selectedTrafficId = useAppStore((s) => s.selectedTrafficId);
  const trafficControls = useAppStore((s) => s.trafficControls);
  const closeTrafficSign = useAppStore((s) => s.closeTrafficSign);
  const signTrafficStep = useAppStore((s) => s.signTrafficStep);
  const rejectTrafficStep = useAppStore((s) => s.rejectTrafficStep);
  const resubmitTrafficControl = useAppStore((s) => s.resubmitTrafficControl);

  const [signerInputs, setSignerInputs] = useState<Record<string, string>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const control: TrafficControl | undefined = trafficControls.find((t) => t.id === selectedTrafficId);

  if (!selectedTrafficId || !control) return null;

  const currentStepIndex = (() => {
    switch (control.status) {
      case 'pending_traffic':
        return 0;
      case 'pending_police':
        return 1;
      case 'pending_gov':
        return 2;
      default:
        return -1;
    }
  })();

  const isFinalized = control.status === 'active' || control.status === 'closed' || control.status === 'rejected';

  const rejectedSignature = control.signatures.find((s) => s.rejected);

  const handleSign = (role: SignatureRecord['role']) => {
    const signer = signerInputs[role]?.trim();
    const comment = commentInputs[role]?.trim();
    if (!signer) {
      alert('请输入签署人姓名');
      return;
    }
    signTrafficStep(control.id, role, signer, comment || '同意实施');
    setSignerInputs((prev) => ({ ...prev, [role]: '' }));
    setCommentInputs((prev) => ({ ...prev, [role]: '' }));
  };

  const handleReject = (role: SignatureRecord['role']) => {
    const signer = signerInputs[role]?.trim();
    const comment = commentInputs[role]?.trim();
    if (!signer) {
      alert('请输入签署人姓名');
      return;
    }
    if (!comment) {
      alert('拒绝时必须填写意见');
      return;
    }
    rejectTrafficStep(control.id, role, signer, comment);
    setSignerInputs((prev) => ({ ...prev, [role]: '' }));
    setCommentInputs((prev) => ({ ...prev, [role]: '' }));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={closeTrafficSign}
      />
      <div
        className="relative w-[660px] max-w-[95vw] max-h-[90vh] overflow-y-auto rounded-2xl
          bg-gradient-to-br from-slate-900/95 via-slate-900/90 to-slate-950/95
          backdrop-blur-xl border shadow-2xl"
        style={{
          borderColor: 'rgba(0, 170, 255, 0.4)',
          boxShadow:
            '0 0 0 1px rgba(0, 170, 255, 0.15), 0 0 40px rgba(0, 170, 255, 0.12), 0 20px 60px rgba(0, 0, 0, 0.6)',
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-60"
          style={{
            background:
              'linear-gradient(135deg, rgba(0,170,255,0.08) 0%, transparent 40%, transparent 60%, rgba(255,85,119,0.08) 100%)',
          }}
        />

        <div className="relative p-6 pb-2">
          <div className="flex items-start justify-between mb-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: '#00aaff', boxShadow: '0 0 12px #00aaff' }}
                />
                <span className="text-xs font-medium" style={{ color: '#00aaff' }}>
                  交通管制会签流程
                </span>
              </div>
              <h2 className="text-xl font-bold text-white tracking-wide">
                交通管制三级会签
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                方案编号：{control.id.toUpperCase().slice(0, 16)}
              </p>
            </div>
            <button
              onClick={closeTrafficSign}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div
            className="rounded-xl p-4 mb-5 border"
            style={{
              background:
                'linear-gradient(135deg, rgba(0,170,255,0.06) 0%, rgba(255,170,0,0.04) 100%)',
              borderColor: 'rgba(0, 170, 255, 0.2)',
            }}
          >
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(0, 170, 255, 0.15)' }}
                >
                  <FileSignature size={16} style={{ color: '#00aaff' }} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">方案名称</p>
                  <p className="text-sm font-semibold text-white">{control.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(255, 85, 119, 0.15)' }}
                >
                  <Route size={16} style={{ color: '#ff5577' }} />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-slate-400 mb-1.5">管制路段（{control.roadSegments.length} 段）</p>
                  <div className="space-y-1">
                    {control.roadSegments.map((seg) => (
                      <div
                        key={seg.id}
                        className="flex items-center gap-2 text-xs px-2.5 py-1.5 rounded-lg"
                        style={{
                          background: 'rgba(255, 85, 119, 0.08)',
                          border: '1px solid rgba(255, 85, 119, 0.2)',
                        }}
                      >
                        <div
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: '#ff5577', boxShadow: '0 0 6px #ff5577' }}
                        />
                        <span className="text-slate-200 font-mono">
                          {formatCoord(seg.start)} → {formatCoord(seg.end)}
                        </span>
                        <span className="ml-auto text-slate-400 text-[10px]">
                          宽{seg.width}m
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(0, 255, 136, 0.15)' }}
                >
                  <Navigation size={16} style={{ color: '#00ff88' }} />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-slate-400 mb-1.5">绕行路径</p>
                  <div
                    className="flex flex-wrap items-center gap-1 px-2.5 py-1.5 rounded-lg"
                    style={{
                      background: 'rgba(0, 255, 136, 0.06)',
                      border: '1px solid rgba(0, 255, 136, 0.2)',
                    }}
                  >
                    {control.detourPath.map((pt, i) => (
                      <div key={i} className="flex items-center gap-1">
                        <span className="text-xs text-slate-200 font-mono">
                          {formatCoord(pt)}
                        </span>
                        {i < control.detourPath.length - 1 && (
                          <Navigation
                            size={11}
                            className="text-slate-500 shrink-0 mx-0.5"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-5">
            <div className="flex items-center justify-between mb-3">
              {SIGN_STEPS.map((step) => (
                <div key={step.role} className="flex-1 flex flex-col items-center relative">
                  {step.index < 2 && (
                    <div
                      className="absolute top-3 left-[60%] w-[80%] h-[2px] -z-0"
                      style={{
                        background:
                          currentStepIndex > step.index || isFinalized
                            ? `linear-gradient(90deg, ${step.color}, ${SIGN_STEPS[step.index + 1].color})`
                            : 'rgba(100, 116, 139, 0.3)',
                      }}
                    />
                  )}
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center relative z-10 border-2 transition-all"
                    style={{
                      borderColor:
                        step.index <= currentStepIndex || isFinalized
                          ? control.status === 'rejected' && step.index === currentStepIndex
                            ? '#FF3B30'
                            : step.color
                          : '#475569',
                      background:
                        step.index < currentStepIndex ||
                        (isFinalized && control.status === 'active')
                          ? step.color
                          : isFinalized && control.status === 'rejected' && step.index === currentStepIndex
                          ? 'rgba(255,59,48,0.2)'
                          : step.index === currentStepIndex
                          ? `${step.color}33`
                          : '#0f172a',
                      boxShadow:
                        step.index === currentStepIndex
                          ? control.status === 'rejected'
                            ? '0 0 16px rgba(255,59,48,0.5)'
                            : `0 0 16px ${step.color}88`
                          : 'none',
                    }}
                  >
                    {step.index < currentStepIndex ||
                    (isFinalized && control.status === 'active') ? (
                      <Check size={12} className="text-slate-900 font-bold" />
                    ) : isFinalized && control.status === 'rejected' && step.index === currentStepIndex ? (
                      <XCircle size={12} style={{ color: '#FF3B30' }} />
                    ) : (
                      <step.Icon
                        size={12}
                        style={{
                          color: step.index === currentStepIndex ? step.color : '#64748b',
                        }}
                      />
                    )}
                  </div>
                  <p
                    className="text-xs mt-2 font-medium"
                    style={{
                      color: step.index <= currentStepIndex || isFinalized ? step.color : '#64748b',
                    }}
                  >
                    {step.label}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {step.index + 1}级
                  </p>
                </div>
              ))}
            </div>
          </div>

          {isFinalized && (
            <div
              className="mb-5 rounded-lg px-4 py-3 border flex items-center gap-3"
              style={
                control.status === 'rejected'
                  ? {
                      background: 'rgba(255, 59, 48, 0.08)',
                      borderColor: 'rgba(255, 59, 48, 0.3)',
                    }
                  : {
                      background: 'rgba(0, 255, 136, 0.08)',
                      borderColor: 'rgba(0, 255, 136, 0.3)',
                    }
              }
            >
              {control.status === 'rejected' ? (
                <XCircle size={20} style={{ color: '#FF3B30' }} />
              ) : (
                <Check size={20} style={{ color: '#00ff88' }} />
              )}
              <div>
                <p
                  className="text-sm font-bold"
                  style={{ color: control.status === 'rejected' ? '#FF3B30' : '#00ff88' }}
                >
                  {control.status === 'rejected' ? '方案已拒绝' : '会签已完成'}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {control.status === 'active'
                    ? '交通管制方案已生效，3D封路模拟已启动'
                    : control.status === 'rejected'
                    ? `拒绝原因：${rejectedSignature?.comment || '无'}`
                    : '管制已结束'}
                </p>
              </div>
            </div>
          )}

          <div className="space-y-4 mb-6">
            {SIGN_STEPS.map((step) => {
              const signature = control.signatures.find((s) => s.role === step.role);
              const isCurrentStep = currentStepIndex === step.index && !isFinalized;
              const isDone = !!signature && signature.signed;

              return (
                <div
                  key={step.role}
                  className="rounded-xl p-4 border transition-all"
                  style={{
                    background: isCurrentStep
                      ? `linear-gradient(135deg, ${step.color}12 0%, ${step.color}05 100%)`
                      : isDone
                      ? 'rgba(255,255,255,0.02)'
                      : 'rgba(15, 23, 42, 0.5)',
                    borderColor: isCurrentStep
                      ? `${step.color}66`
                      : isDone
                      ? 'rgba(255,255,255,0.08)'
                      : 'rgba(255,255,255,0.04)',
                    boxShadow: isCurrentStep
                      ? `0 0 24px ${step.color}22, inset 0 0 0 1px ${step.color}11`
                      : 'none',
                  }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{
                        background: `${step.color}22`,
                        border: `1px solid ${step.color}44`,
                      }}
                    >
                      <step.Icon size={14} style={{ color: step.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-white">{step.label}</p>
                        {isDone && (
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                            style={{
                              background: `${step.color}22`,
                              color: step.color,
                              border: `1px solid ${step.color}44`,
                            }}
                          >
                            已签署
                          </span>
                        )}
                        {isCurrentStep && (
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full font-medium animate-pulse"
                            style={{
                              background: `${step.color}22`,
                              color: step.color,
                              border: `1px solid ${step.color}44`,
                            }}
                          >
                            待签署
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        第 {step.index + 1} 级会签节点
                      </p>
                    </div>
                  </div>

                  {isDone ? (
                    <div className="pl-11 space-y-2">
                      <div className="flex items-center gap-2 text-xs">
                        <User size={12} className="text-slate-500" />
                        <span className="text-slate-400">签署人：</span>
                        <span className="text-white font-medium">{signature!.signer}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <Clock size={12} className="text-slate-500" />
                        <span className="text-slate-400">签署时间：</span>
                        <span className="text-white font-medium">
                          {formatDateTime(signature!.timestamp)}
                        </span>
                      </div>
                      <div className="flex items-start gap-2 text-xs">
                        <FileText size={12} className="text-slate-500 mt-0.5" />
                        <span className="text-slate-400 shrink-0">会签意见：</span>
                        <span className="text-slate-200">{signature!.comment}</span>
                      </div>
                    </div>
                  ) : isCurrentStep ? (
                    <div className="pl-11 space-y-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1.5">
                          <User size={11} className="inline mr-1" />
                          签署人姓名 <span className="text-red-400">*</span>
                        </label>
                        <input
                          type="text"
                          value={signerInputs[step.role] || ''}
                          onChange={(e) =>
                            setSignerInputs((prev) => ({
                              ...prev,
                              [step.role]: e.target.value,
                            }))
                          }
                          placeholder="请输入签署人姓名"
                          className="w-full px-3 py-2 rounded-lg text-sm text-white
                            bg-slate-900/70 border border-slate-700/60
                            focus:outline-none focus:border-[color:var(--step-color)] transition-colors
                            placeholder:text-slate-600"
                          style={
                            {
                              ['--step-color' as string]: step.color,
                            } as React.CSSProperties
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1.5">
                          <FileText size={11} className="inline mr-1" />
                          会签意见
                        </label>
                        <textarea
                          rows={2}
                          value={commentInputs[step.role] || ''}
                          onChange={(e) =>
                            setCommentInputs((prev) => ({
                              ...prev,
                              [step.role]: e.target.value,
                            }))
                          }
                          placeholder="请输入会签意见（拒绝时必填）"
                          className="w-full px-3 py-2 rounded-lg text-sm text-white
                            bg-slate-900/70 border border-slate-700/60
                            focus:outline-none focus:border-[color:var(--step-color)] transition-colors
                            placeholder:text-slate-600 resize-none"
                          style={
                            {
                              ['--step-color' as string]: step.color,
                            } as React.CSSProperties
                          }
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleReject(step.role)}
                          className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg
                            text-sm font-medium transition-all border
                            hover:brightness-110 active:scale-[0.98]"
                          style={{
                            background: 'rgba(255, 59, 48, 0.12)',
                            borderColor: 'rgba(255, 59, 48, 0.4)',
                            color: '#ff3b30',
                          }}
                        >
                          <XCircle size={14} />
                          拒绝
                        </button>
                        <button
                          onClick={() => handleSign(step.role)}
                          className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg
                            text-sm font-semibold transition-all border
                            hover:brightness-110 active:scale-[0.98]"
                          style={{
                            background: `linear-gradient(135deg, ${step.color}33 0%, ${step.color}1a 100%)`,
                            borderColor: `${step.color}66`,
                            color: step.color,
                            boxShadow: `0 0 20px ${step.color}22`,
                          }}
                        >
                          <FileSignature size={14} />
                          签署
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pl-11">
                      <p className="text-xs text-slate-600 italic flex items-center gap-1.5">
                        <Clock size={11} />
                        尚未到达此会签节点
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div
            className="flex justify-end gap-2 pt-4 border-t"
            style={{ borderColor: 'rgba(255,255,255,0.06)' }}
          >
            {control.status === 'rejected' && (
              <button
                onClick={() => resubmitTrafficControl(control.id)}
                className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg
                  text-sm font-semibold transition-all border
                  hover:brightness-110 active:scale-[0.98]"
                style={{
                  background: 'linear-gradient(135deg, rgba(0,170,255,0.25) 0%, rgba(0,170,255,0.1) 100%)',
                  borderColor: 'rgba(0,170,255,0.5)',
                  color: '#00aaff',
                  boxShadow: '0 0 16px rgba(0,170,255,0.2)',
                }}
              >
                <RefreshCw size={14} />
                重新发起方案
              </button>
            )}
            <button
              onClick={closeTrafficSign}
              className="px-5 py-2 rounded-lg text-sm font-medium text-slate-300
                bg-white/5 hover:bg-white/10 border border-white/10
                transition-all hover:text-white"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
