import * as XLSX from 'xlsx';
import type { DailyReportData } from '../types';

export const exportDailyReportToExcel = (report: DailyReportData) => {
  const wb = XLSX.utils.book_new();

  const overviewData = [
    ['重大活动安保日报'],
    [''],
    ['日期', report.date],
    ['累计入场人数', report.totalEntries],
    ['峰值入场人数(人/小时)', report.peakEntries],
    ['医疗事件总数', report.medicalEvents.length],
    ['志愿者应到人数', report.volunteerAttendance.total],
    ['志愿者实到人数', report.volunteerAttendance.present],
    ['志愿者缺勤人数', report.volunteerAttendance.absent],
    ['志愿者迟到人数', report.volunteerAttendance.late],
    ['设备故障总数', report.equipmentFaults.reduce((s, e) => s + e.count, 0)],
    [''],
    ['报告生成时间', new Date().toLocaleString('zh-CN')],
  ];
  const ws1 = XLSX.utils.aoa_to_sheet(overviewData);
  ws1['!cols'] = [{ wch: 25 }, { wch: 30 }];
  ws1['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }];
  XLSX.utils.book_append_sheet(wb, ws1, '总体概览');

  const medicalHeader = ['序号', '事件类型', '发生时间', '处理医疗点'];
  const medicalRows = report.medicalEvents.map((e, i) => [i + 1, e.type, e.time, e.station]);
  const ws2 = XLSX.utils.aoa_to_sheet([medicalHeader, ...medicalRows]);
  ws2['!cols'] = [{ wch: 8 }, { wch: 15 }, { wch: 12 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, ws2, '医疗事件记录');

  const volHeader = ['统计项', '人数', '占比'];
  const { total, present, absent, late } = report.volunteerAttendance;
  const volRows = [
    ['应到人数', total, '100%'],
    ['实到人数', present, total ? `${(present / total * 100).toFixed(1)}%` : '0%'],
    ['缺勤人数', absent, total ? `${(absent / total * 100).toFixed(1)}%` : '0%'],
    ['迟到人数', late, total ? `${(late / total * 100).toFixed(1)}%` : '0%'],
  ];
  const ws3 = XLSX.utils.aoa_to_sheet([volHeader, ...volRows]);
  ws3['!cols'] = [{ wch: 15 }, { wch: 12 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, ws3, '志愿者出勤');

  const eqHeader = ['序号', '设备名称', '故障次数'];
  const eqRows = report.equipmentFaults.map((e, i) => [i + 1, e.name, e.count]);
  const ws4 = XLSX.utils.aoa_to_sheet([eqHeader, ...eqRows]);
  ws4['!cols'] = [{ wch: 8 }, { wch: 25 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, ws4, '设备故障统计');

  const fileName = `安保日报_${report.date}.xlsx`;
  XLSX.writeFile(wb, fileName);
  return fileName;
};
