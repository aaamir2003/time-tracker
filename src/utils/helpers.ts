import { WorkRecord, Stats, DateRange } from '../types';
import {
  format,
  parseISO,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  getDay,
} from 'date-fns';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function getDayOfWeek(dateStr: string): string {
  const date = parseISO(dateStr);
  return DAYS[getDay(date)];
}

export function calculateTotalHours(
  entryTime: string,
  exitTime: string,
  breakTime: number,
  restTime: number
): number {
  const [entryH, entryM] = entryTime.split(':').map(Number);
  const [exitH, exitM] = exitTime.split(':').map(Number);

  let totalMinutes = (exitH * 60 + exitM) - (entryH * 60 + entryM);
  if (totalMinutes < 0) totalMinutes += 24 * 60; // overnight shift

  totalMinutes -= (breakTime + restTime);
  if (totalMinutes < 0) totalMinutes = 0;

  return Math.round((totalMinutes / 60) * 100) / 100;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export function getRecordsForWeek(records: WorkRecord[], dateStr: string): WorkRecord[] {
  const date = parseISO(dateStr);
  const weekStart = startOfWeek(date, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(date, { weekStartsOn: 1 });

  return records.filter((r) => {
    const d = parseISO(r.date);
    return isWithinInterval(d, { start: weekStart, end: weekEnd });
  });
}

export function getRecordsForMonth(records: WorkRecord[], dateStr: string): WorkRecord[] {
  const date = parseISO(dateStr);
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);

  return records.filter((r) => {
    const d = parseISO(r.date);
    return isWithinInterval(d, { start: monthStart, end: monthEnd });
  });
}

export function getRecordsForRange(records: WorkRecord[], range: DateRange): WorkRecord[] {
  if (!range.start || !range.end) return records;
  const start = parseISO(range.start);
  const end = parseISO(range.end);

  return records.filter((r) => {
    const d = parseISO(r.date);
    return isWithinInterval(d, { start, end });
  });
}

export function calculateStats(records: WorkRecord[]): Stats {
  if (records.length === 0) {
    return {
      totalHours: 0,
      totalDays: 0,
      averageHoursPerDay: 0,
      overtimeDays: 0,
      totalBreakTime: 0,
      totalRestTime: 0,
    };
  }

  const totalHours = records.reduce((sum, r) => sum + r.totalHours, 0);
  const uniqueDays = new Set(records.map((r) => r.date)).size;
  const overtimeDays = records.filter((r) => r.totalHours > 8).length;
  const totalBreakTime = records.reduce((sum, r) => sum + r.breakTime, 0);
  const totalRestTime = records.reduce((sum, r) => sum + r.restTime, 0);

  return {
    totalHours: Math.round(totalHours * 100) / 100,
    totalDays: uniqueDays,
    averageHoursPerDay: Math.round((totalHours / uniqueDays) * 100) / 100,
    overtimeDays,
    totalBreakTime,
    totalRestTime,
  };
}

export function getWeeklyData(records: WorkRecord[]): { week: string; hours: number }[] {
  const weekMap = new Map<string, number>();

  records.forEach((r) => {
    const date = parseISO(r.date);
    const ws = startOfWeek(date, { weekStartsOn: 1 });
    const key = format(ws, 'MMM dd');
    weekMap.set(key, (weekMap.get(key) || 0) + r.totalHours);
  });

  return Array.from(weekMap.entries())
    .map(([week, hours]) => ({ week, hours: Math.round(hours * 100) / 100 }))
    .sort((a, b) => a.week.localeCompare(b.week));
}

export function getMonthlyData(records: WorkRecord[]): { month: string; hours: number }[] {
  const monthMap = new Map<string, number>();

  records.forEach((r) => {
    const date = parseISO(r.date);
    const key = format(date, 'MMM yyyy');
    monthMap.set(key, (monthMap.get(key) || 0) + r.totalHours);
  });

  return Array.from(monthMap.entries())
    .map(([month, hours]) => ({ month, hours: Math.round(hours * 100) / 100 }));
}

export function getWorkplaceData(records: WorkRecord[]): { name: string; hours: number; days: number }[] {
  const wpMap = new Map<string, { hours: number; days: Set<string> }>();

  records.forEach((r) => {
    if (!wpMap.has(r.workplace)) {
      wpMap.set(r.workplace, { hours: 0, days: new Set() });
    }
    const entry = wpMap.get(r.workplace)!;
    entry.hours += r.totalHours;
    entry.days.add(r.date);
  });

  return Array.from(wpMap.entries())
    .map(([name, data]) => ({
      name,
      hours: Math.round(data.hours * 100) / 100,
      days: data.days.size,
    }));
}

export function getDailyData(records: WorkRecord[]): { date: string; hours: number; overtime: boolean }[] {
  const dayMap = new Map<string, number>();

  records.forEach((r) => {
    dayMap.set(r.date, (dayMap.get(r.date) || 0) + r.totalHours);
  });

  return Array.from(dayMap.entries())
    .map(([date, hours]) => ({
      date: format(parseISO(date), 'MMM dd'),
      hours: Math.round(hours * 100) / 100,
      overtime: hours > 8,
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30); // last 30 days
}

export function formatHours(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
}

export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}
