import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Line, Area, AreaChart,
} from 'recharts';
import {
  CalendarRange, BarChart3, PieChart as PieChartIcon,
  TrendingUp, Calendar
} from 'lucide-react';
import { WorkRecord, DateRange } from '../types';
import {
  calculateStats, formatHours, getWeeklyData, getMonthlyData,
  getWorkplaceData, getDailyData, getRecordsForRange,
  getRecordsForWeek, getRecordsForMonth, formatMinutes,
} from '../utils/helpers';
import { useTheme } from '../context/ThemeContext';

interface StatisticsProps {
  records: WorkRecord[];
}

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#14b8a6'];

export default function Statistics({ records }: StatisticsProps) {
  const { theme } = useTheme();
  const today = new Date().toISOString().split('T')[0];

  const [dateRange, setDateRange] = useState<DateRange>({ start: '', end: '' });
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'monthly' | 'workplace'>('daily');

  const rangeRecords = useMemo(
    () => (dateRange.start && dateRange.end ? getRecordsForRange(records, dateRange) : records),
    [records, dateRange]
  );
  const rangeStats = useMemo(() => calculateStats(rangeRecords), [rangeRecords]);

  const weekStats = useMemo(() => calculateStats(getRecordsForWeek(records, today)), [records, today]);
  const monthStats = useMemo(() => calculateStats(getRecordsForMonth(records, today)), [records, today]);

  const dailyData = useMemo(() => getDailyData(rangeRecords), [rangeRecords]);
  const weeklyData = useMemo(() => getWeeklyData(rangeRecords), [rangeRecords]);
  const monthlyData = useMemo(() => getMonthlyData(rangeRecords), [rangeRecords]);
  const workplaceData = useMemo(() => getWorkplaceData(rangeRecords), [rangeRecords]);

  const textColor = theme === 'dark' ? '#9ca3af' : '#6b7280';
  const gridColor = theme === 'dark' ? '#374151' : '#e5e7eb';

  const tabs = [
    { id: 'daily' as const, label: 'Daily', icon: Calendar },
    { id: 'weekly' as const, label: 'Weekly', icon: BarChart3 },
    { id: 'monthly' as const, label: 'Monthly', icon: TrendingUp },
    { id: 'workplace' as const, label: 'Workplace', icon: PieChartIcon },
  ];

  return (
    <div className="space-y-6">
      {/* Date Range Picker */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-5"
      >
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <CalendarRange className="w-5 h-5 text-indigo-500" />
          Custom Date Range
        </h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1 block">Start Date</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            />
          </div>
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1 block">End Date</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={() => setDateRange({ start: '', end: '' })}
              className="px-4 py-3 bg-gray-200 dark:bg-gray-700 rounded-xl text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Range Stats */}
        {dateRange.start && dateRange.end && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="text-center p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl">
                <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                  {formatHours(rangeStats.totalHours)}
                </p>
                <p className="text-xs text-gray-500">Total Hours</p>
              </div>
              <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                <p className="text-xl font-bold text-purple-600 dark:text-purple-400">
                  {rangeStats.totalDays}
                </p>
                <p className="text-xs text-gray-500">Work Days</p>
              </div>
              <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
                <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  {formatHours(rangeStats.averageHoursPerDay)}
                </p>
                <p className="text-xs text-gray-500">Avg/Day</p>
              </div>
              <div className="text-center p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
                <p className="text-xl font-bold text-amber-600 dark:text-amber-400">
                  {rangeStats.overtimeDays}
                </p>
                <p className="text-xs text-gray-500">Overtime Days</p>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Summary Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-5"
        >
          <h4 className="text-sm font-medium text-gray-500 mb-1">This Week</h4>
          <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
            {formatHours(weekStats.totalHours)}
          </p>
          <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
            <span>{weekStats.totalDays} days</span>
            <span>Avg: {formatHours(weekStats.averageHoursPerDay)}</span>
          </div>
          {/* Progress bar - 40h week target */}
          <div className="mt-3 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((weekStats.totalHours / 40) * 100, 100)}%` }}
              transition={{ duration: 1, delay: 0.5 }}
              className={`h-full rounded-full ${
                weekStats.totalHours > 40
                  ? 'bg-gradient-to-r from-amber-400 to-red-500'
                  : 'bg-gradient-to-r from-indigo-400 to-purple-500'
              }`}
            />
          </div>
          <p className="text-[10px] text-gray-400 mt-1">
            {Math.round((weekStats.totalHours / 40) * 100)}% of 40h week
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-5"
        >
          <h4 className="text-sm font-medium text-gray-500 mb-1">This Month</h4>
          <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
            {formatHours(monthStats.totalHours)}
          </p>
          <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
            <span>{monthStats.totalDays} days</span>
            <span>Avg: {formatHours(monthStats.averageHoursPerDay)}</span>
          </div>
          <div className="mt-3 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((monthStats.totalHours / 160) * 100, 100)}%` }}
              transition={{ duration: 1, delay: 0.5 }}
              className={`h-full rounded-full ${
                monthStats.totalHours > 160
                  ? 'bg-gradient-to-r from-amber-400 to-red-500'
                  : 'bg-gradient-to-r from-purple-400 to-pink-500'
              }`}
            />
          </div>
          <p className="text-[10px] text-gray-400 mt-1">
            {Math.round((monthStats.totalHours / 160) * 100)}% of 160h month
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-5"
        >
          <h4 className="text-sm font-medium text-gray-500 mb-1">All Time Summary</h4>
          <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {formatHours(rangeStats.totalHours)}
          </p>
          <div className="mt-2 space-y-1 text-xs text-gray-500">
            <div className="flex justify-between">
              <span>Total Days</span>
              <span className="font-medium">{rangeStats.totalDays}</span>
            </div>
            <div className="flex justify-between">
              <span>Overtime Days</span>
              <span className="font-medium text-amber-500">{rangeStats.overtimeDays}</span>
            </div>
            <div className="flex justify-between">
              <span>Break Time</span>
              <span className="font-medium">{formatMinutes(rangeStats.totalBreakTime)}</span>
            </div>
            <div className="flex justify-between">
              <span>Rest Time</span>
              <span className="font-medium">{formatMinutes(rangeStats.totalRestTime)}</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Chart Tabs */}
      <div className="glass-card p-5">
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="h-[350px]">
          {activeTab === 'daily' && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: textColor }} />
                <YAxis tick={{ fontSize: 11, fill: textColor }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                    color: theme === 'dark' ? '#e5e7eb' : '#1f2937',
                  }}
                  formatter={(value: any) => [formatHours(Number(value)), 'Hours']}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#colorHours)"
                />
                {/* Reference line for 8h */}
                <Line
                  type="monotone"
                  dataKey={() => 8}
                  stroke="#f59e0b"
                  strokeWidth={1}
                  strokeDasharray="5 5"
                  dot={false}
                  name="8h Standard"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}

          {activeTab === 'weekly' && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: textColor }} />
                <YAxis tick={{ fontSize: 11, fill: textColor }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                    color: theme === 'dark' ? '#e5e7eb' : '#1f2937',
                  }}
                  formatter={(value: any) => [formatHours(Number(value)), 'Hours']}
                />
                <Bar dataKey="hours" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}

          {activeTab === 'monthly' && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: textColor }} />
                <YAxis tick={{ fontSize: 11, fill: textColor }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                    color: theme === 'dark' ? '#e5e7eb' : '#1f2937',
                  }}
                  formatter={(value: any) => [formatHours(Number(value)), 'Hours']}
                />
                <Bar dataKey="hours" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}

          {activeTab === 'workplace' && (
            <div className="flex flex-col md:flex-row items-center gap-6 h-full">
              <div className="w-full md:w-1/2 h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={workplaceData}
                      dataKey="hours"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={50}
                      paddingAngle={3}
                      label={({ name, percent }: any) =>
                        `${name} ${((percent || 0) * 100).toFixed(0)}%`
                      }
                      labelLine={false}
                    >
                      {workplaceData.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                        border: 'none',
                        borderRadius: '12px',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                        color: theme === 'dark' ? '#e5e7eb' : '#1f2937',
                      }}
                      formatter={(value: any) => [formatHours(Number(value)), 'Hours']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full md:w-1/2 space-y-2">
                {workplaceData.map((wp, index) => (
                  <div
                    key={wp.name}
                    className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl"
                  >
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{wp.name}</p>
                      <p className="text-xs text-gray-500">
                        {wp.days} day{wp.days !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <span className="font-semibold text-sm">{formatHours(wp.hours)}</span>
                  </div>
                ))}
                {workplaceData.length === 0 && (
                  <p className="text-center text-gray-400 py-8">No data available</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
