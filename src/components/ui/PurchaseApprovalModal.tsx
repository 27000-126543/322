import { useState } from 'react';
import { X, Check, XCircle, Pill, MapPin, Clock, User, FileText, Shield, Building2, HeartPulse } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { PurchaseRequest } from '../../types';

const APPROVAL_STEPS = [
  { role: '医疗组', key: 'pending_medical', index: 0, Icon: HeartPulse, color: '#00ff88' },
  { role: '安保指挥', key: 'pending_security', index: 1, Icon: Shield, color: '#00aaff' },
  { role: '市应急办', key: 'pending_emergency', index: 2, Icon: Building2, color: '#ffaa00' },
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

export default function PurchaseApprovalModal() {
  const selectedPurchaseId = useAppStore((s) => s.selectedPurchaseId);
  const purchaseRequests = useAppStore((s) => s.purchaseRequests);
  const closePurchaseApproval = useAppStore((s) => s.closePurchaseApproval);
  const approvePurchaseStep = useAppStore((s) => s.approvePurchaseStep);
  const rejectPurchase = useAppStore((s) => s.rejectPurchase);

  const [approverInputs, setApproverInputs] = useState<Record<string, string>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const request: PurchaseRequest | undefined = purchaseRequests.find((p) => p.id === selectedPurchaseId);

  if (!selectedPurchaseId || !request) return null;

  const currentStepIndex = (() => {
    switch (request.status) {
      case 'pending_medical':
        return 0;
      case 'pending_security':
        return 1;
      case 'pending_emergency':
        return 2;
      default:
        return -1;
    }
  })();

  const isFinalized = request.status === 'approved' || request.status === 'rejected';

  const handleApprove = (role: string) => {
    const approver = approverInputs[role]?.trim();
    const comment = commentInputs[role]?.trim();
    if (!approver) {
      alert('请输入审批人姓名');
      return;
    }
    approvePurchaseStep(request.id, role, approver, comment || '同意');
    setApproverInputs((prev) => ({ ...prev, [role]: '' }));
    setCommentInputs((prev) => ({ ...prev, [role]: '' }));
  };

  const handleReject = (role: string) => {
    const approver = approverInputs[role]?.trim();
    const comment = commentInputs[role]?.trim();
    if (!approver) {
      alert('请输入审批人姓名');
      return;
    }
    if (!comment) {
      alert('驳回时必须填写意见');
      return;
    }
    rejectPurchase(request.id, role, approver, comment);
    setApproverInputs((prev) => ({ ...prev, [role]: '' }));
    setCommentInputs((prev) => ({ ...prev, [role]: '' }));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={closePurchaseApproval}
      />
      <div
        className="relative w-[640px] max-w-[95vw] max-h-[90vh] overflow-y-auto rounded-2xl
          bg-gradient-to-br from-slate-900/95 via-slate-900/90 to-slate-950/95
          backdrop-blur-xl border shadow-2xl"
        style={{
          borderColor: 'rgba(0, 255, 170, 0.4)',
          boxShadow:
            '0 0 0 1px rgba(0, 255, 170, 0.15), 0 0 40px rgba(0, 255, 170, 0.12), 0 20px 60px rgba(0, 0, 0, 0.6)',
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-60"
          style={{
            background:
              'linear-gradient(135deg, rgba(0,255,170,0.08) 0%, transparent 40%, transparent 60%, rgba(0,170,255,0.08) 100%)',
          }}
        />

        <div className="relative p-6 pb-2">
          <div className="flex items-start justify-between mb-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: '#00ff88', boxShadow: '0 0 12px #00ff88' }}
                />
                <span className="text-xs font-medium" style={{ color: '#00ff88' }}>
                  采购审批流程
                </span>
              </div>
              <h2 className="text-xl font-bold text-white tracking-wide">
                药品采购三级审批
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                申请单号：{request.id.toUpperCase().slice(0, 16)}
              </p>
            </div>
            <button
              onClick={closePurchaseApproval}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div
            className="rounded-xl p-4 mb-5 border"
            style={{
              background:
                'linear-gradient(135deg, rgba(0,255,136,0.06) 0%, rgba(0,170,255,0.04) 100%)',
              borderColor: 'rgba(0, 255, 170, 0.2)',
            }}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(0, 255, 136, 0.15)' }}
                >
                  <Pill size={16} style={{ color: '#00ff88' }} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">药品名称</p>
                  <p className="text-sm font-semibold text-white">{request.medicineName}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(255, 170, 0, 0.15)' }}
                >
                  <FileText size={16} style={{ color: '#ffaa00' }} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">申请数量</p>
                  <p className="text-sm font-semibold text-white">{request.quantity} 单位</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(0, 170, 255, 0.15)' }}
                >
                  <MapPin size={16} style={{ color: '#00aaff' }} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">申请医疗点</p>
                  <p className="text-sm font-semibold text-white">{request.stationName}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(170, 136, 255, 0.15)' }}
                >
                  <Clock size={16} style={{ color: '#aa88ff' }} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">申请时间</p>
                  <p className="text-sm font-semibold text-white">
                    {formatDateTime(request.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-5">
            <div className="flex items-center justify-between mb-3">
              {APPROVAL_STEPS.map((step) => (
                <div key={step.role} className="flex-1 flex flex-col items-center relative">
                  {step.index < 2 && (
                    <div
                      className="absolute top-3 left-[60%] w-[80%] h-[2px] -z-0"
                      style={{
                        background:
                          currentStepIndex > step.index || isFinalized
                            ? `linear-gradient(90deg, ${step.color}, ${APPROVAL_STEPS[step.index + 1].color})`
                            : 'rgba(100, 116, 139, 0.3)',
                      }}
                    />
                  )}
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center relative z-10 border-2 transition-all"
                    style={{
                      borderColor:
                        step.index <= currentStepIndex || isFinalized ? step.color : '#475569',
                      background:
                        step.index < currentStepIndex ||
                        (isFinalized && request.status === 'approved')
                          ? step.color
                          : step.index === currentStepIndex
                          ? `${step.color}33`
                          : '#0f172a',
                      boxShadow:
                        step.index === currentStepIndex
                          ? `0 0 16px ${step.color}88`
                          : 'none',
                    }}
                  >
                    {step.index < currentStepIndex ||
                    (isFinalized && request.status === 'approved') ? (
                      <Check size={12} className="text-slate-900 font-bold" />
                    ) : isFinalized && request.status === 'rejected' ? (
                      <XCircle size={12} style={{ color: step.index <= currentStepIndex ? step.color : '#64748b' }} />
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
                    {step.role}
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
              style={{
                background:
                  request.status === 'approved'
                    ? 'rgba(0, 255, 136, 0.08)'
                    : 'rgba(255, 59, 48, 0.08)',
                borderColor:
                  request.status === 'approved'
                    ? 'rgba(0, 255, 136, 0.3)'
                    : 'rgba(255, 59, 48, 0.3)',
              }}
            >
              {request.status === 'approved' ? (
                <Check size={20} style={{ color: '#00ff88' }} />
              ) : (
                <XCircle size={20} style={{ color: '#ff3b30' }} />
              )}
              <div>
                <p
                  className="text-sm font-bold"
                  style={{
                    color: request.status === 'approved' ? '#00ff88' : '#ff3b30',
                  }}
                >
                  {request.status === 'approved' ? '审批已通过' : '申请已驳回'}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  三级审批流程已结束
                </p>
              </div>
            </div>
          )}

          <div className="space-y-4 mb-6">
            {APPROVAL_STEPS.map((step) => {
              const approval = request.approvals.find((a) => a.role === step.role);
              const isCurrentStep = currentStepIndex === step.index && !isFinalized;
              const isDone = !!approval;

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
                        <p className="text-sm font-semibold text-white">{step.role}审批</p>
                        {isDone && (
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                            style={{
                              background: approval!.approved
                                ? `${step.color}22`
                                : 'rgba(255,59,48,0.15)',
                              color: approval!.approved ? step.color : '#ff3b30',
                              border: `1px solid ${
                                approval!.approved ? `${step.color}44` : 'rgba(255,59,48,0.3)'
                              }`,
                            }}
                          >
                            {approval!.approved ? '已通过' : '已驳回'}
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
                            待处理
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        第 {step.index + 1} 级审批节点
                      </p>
                    </div>
                  </div>

                  {isDone ? (
                    <div className="pl-11 space-y-2">
                      <div className="flex items-center gap-2 text-xs">
                        <User size={12} className="text-slate-500" />
                        <span className="text-slate-400">审批人：</span>
                        <span className="text-white font-medium">{approval!.approver}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <Clock size={12} className="text-slate-500" />
                        <span className="text-slate-400">审批时间：</span>
                        <span className="text-white font-medium">
                          {formatDateTime(approval!.timestamp)}
                        </span>
                      </div>
                      <div className="flex items-start gap-2 text-xs">
                        <FileText size={12} className="text-slate-500 mt-0.5" />
                        <span className="text-slate-400 shrink-0">审批意见：</span>
                        <span className="text-slate-200">{approval!.comment}</span>
                      </div>
                    </div>
                  ) : isCurrentStep ? (
                    <div className="pl-11 space-y-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1.5">
                          <User size={11} className="inline mr-1" />
                          审批人姓名 <span className="text-red-400">*</span>
                        </label>
                        <input
                          type="text"
                          value={approverInputs[step.role] || ''}
                          onChange={(e) =>
                            setApproverInputs((prev) => ({
                              ...prev,
                              [step.role]: e.target.value,
                            }))
                          }
                          placeholder="请输入审批人姓名"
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
                          审批意见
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
                          placeholder="请输入审批意见（驳回时必填）"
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
                          驳回
                        </button>
                        <button
                          onClick={() => handleApprove(step.role)}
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
                          <Check size={14} />
                          通过
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pl-11">
                      <p className="text-xs text-slate-600 italic flex items-center gap-1.5">
                        <Clock size={11} />
                        尚未到达此审批节点
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div
            className="flex justify-end pt-4 border-t"
            style={{ borderColor: 'rgba(255,255,255,0.06)' }}
          >
            <button
              onClick={closePurchaseApproval}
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
