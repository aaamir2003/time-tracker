import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Clock, Calendar, TrendingUp, AlertTriangle, Coffee,
  Armchair, Building2, BarChart3
} from 'lucide-react';
import { WorkRecord } from '../types';
import {
  calculateStats, formatHours, formatMinutes,
  getRecordsForWeek, getRecordsForMonth
} from '../utils/helpers';

interface DashboardProps {
  records: WorkRecord[];
}

export default function Dashboard({ records }: DashboardProps) {
  const today = new Date().toISOString().split('T')[0];

  const allStats = useMemo(() => calculateStats(records), [records]);
  const weekRecords = useMemo(() => getRecordsForWeek(records, today), [records, today]);
  const weekStats = useMemo(() => calculateStats(weekRecords), [weekRecords]);
  const monthRecords = useMemo(() => getRecordsForMonth(records, today), [records, today]);
  const monthStats = useMemo(() => calculateStats(monthRecords), [monthRecords]);

  const todayRecords = useMemo(
    () => records.filter((r) => r.date === today),
    [records, today]
  );
  const todayHours = todayRecords.reduce((sum, r) => sum + r.totalHours, 0);

  const uniqueWorkplaces = useMemo(
    () => new Set(records.map((r) => r.workplace)).size,
    [records]
  );

  const recentRecords = useMemo(
    () => [...records].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    [records]
  );

  const statCards = [
    {
      title: 'Today',
      value: formatHours(todayHours),
      sub: `${todayRecords.length} session${todayRecords.length !== 1 ? 's' : ''}`,
      icon: Clock,
      color: 'from-blue-500 to-cyan-500',
      bgLight: 'bg-blue-50',
      bgDark: 'dark:bg-blue-900/20',
    },
    {
      title: 'This Week',
      value: formatHours(weekStats.totalHours),
      sub: `${weekStats.totalDays} day${weekStats.totalDays !== 1 ? 's' : ''}`,
      icon: Calendar,
      color: 'from-indigo-500 to-purple-500',
      bgLight: 'bg-indigo-50',
      bgDark: 'dark:bg-indigo-900/20',
    },
    {
      title: 'This Month',
      value: formatHours(monthStats.totalHours),
      sub: `${monthStats.totalDays} day${monthStats.totalDays !== 1 ? 's' : ''}`,
      icon: BarChart3,
      color: 'from-purple-500 to-pink-500',
      bgLight: 'bg-purple-50',
      bgDark: 'dark:bg-purple-900/20',
    },
    {
      title: 'All Time',
      value: formatHours(allStats.totalHours),
      sub: `${allStats.totalDays} day${allStats.totalDays !== 1 ? 's' : ''}`,
      icon: TrendingUp,
      color: 'from-emerald-500 to-teal-500',
      bgLight: 'bg-emerald-50',
      bgDark: 'dark:bg-emerald-900/20',
    },
  ];

  const detailCards = [
    {
      title: 'Average Hours/Day',
      value: formatHours(allStats.averageHoursPerDay),
      icon: Clock,
      color: 'text-blue-500',
    },
    {
      title: 'Overtime Days',
      value: allStats.overtimeDays.toString(),
      icon: AlertTriangle,
      color: 'text-amber-500',
    },
    {
      title: 'Total Break Time',
      value: formatMinutes(allStats.totalBreakTime),
      icon: Coffee,
      color: 'text-orange-500',
    },
    {
      title: 'Total Rest Time',
      value: formatMinutes(allStats.totalRestTime),
      icon: Armchair,
      color: 'text-teal-500',
    },
    {
      title: 'Workplaces',
      value: uniqueWorkplaces.toString(),
      icon: Building2,
      color: 'text-purple-500',
    },
    {
      title: 'Total Records',
      value: records.length.toString(),
      icon: BarChart3,
      color: 'text-indigo-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Main Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="glass-card p-5 group hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2.5 rounded-xl ${card.bgLight} ${card.bgDark} group-hover:scale-110 transition-transform`}>
                <card.icon className={`w-5 h-5 bg-gradient-to-r ${card.color} bg-clip-text`} style={{ color: 'inherit' }} />
              </div>
            </div>
            <p className="text-2xl md:text-3xl font-bold bg-gradient-to-r ${card.color} mb-1">
              {card.value}
            </p>
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {card.title}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500">{card.sub}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Detail Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {detailCards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 + index * 0.05 }}
            className="glass-card p-4 text-center hover:shadow-lg transition-all"
          >
            <card.icon className={`w-5 h-5 mx-auto mb-2 ${card.color}`} />
            <p className="text-lg font-bold">{card.value}</p>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">{card.title}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Records */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="glass-card p-5"
      >
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-500" />
          Recent Activity
        </h3>
        {recentRecords.length === 0 ? (
          <p className="text-center text-gray-400 dark:text-gray-500 py-8">
            No records yet. Start tracking your work time!
          </p>
        ) : (
          <div className="space-y-3">
            {recentRecords.map((record) => (
              <div
                key={record.id}
                className={`flex items-center gap-4 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 ${
                  record.totalHours > 8 ? 'border-l-3 border-amber-400' : ''
                }`}
              >
                <div className="hidden sm:flex flex-col items-center justify-center w-10 h-10 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg flex-shrink-0">
                  <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                    {record.dayOfWeek.substring(0, 3)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm truncate">{record.workplace}</p>
                    {record.totalHours > 8 && (
                      <AlertTriangle className="w-3 h-3 text-amber-500 flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    {record.date} · {record.entryTime} - {record.exitTime}
                  </p>
                </div>
                <span className={`text-sm font-semibold ${
                  record.totalHours > 8 ? 'text-amber-600 dark:text-amber-400' : 'text-indigo-600 dark:text-indigo-400'
                }`}>
                  {formatHours(record.totalHours)}
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
