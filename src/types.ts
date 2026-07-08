export interface WorkRecord {
  id: string;
  date: string; // YYYY-MM-DD
  dayOfWeek: string;
  workplace: string;
  entryTime: string; // HH:MM
  exitTime: string; // HH:MM
  breakTime: number; // minutes
  restTime: number; // minutes
  notes: string;
  totalHours: number; // calculated
}

export interface DateRange {
  start: string;
  end: string;
}

export interface Stats {
  totalHours: number;
  totalDays: number;
  averageHoursPerDay: number;
  overtimeDays: number;
  totalBreakTime: number;
  totalRestTime: number;
}

export type ViewMode = 'dashboard' | 'records' | 'add' | 'stats';
export type ThemeMode = 'light' | 'dark';
