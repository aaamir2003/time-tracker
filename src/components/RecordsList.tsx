import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, Edit3, Trash2, Clock, Building2, Calendar,
  ChevronDown, ChevronUp, Download, FileSpreadsheet, FileText,
  AlertTriangle, Coffee, Armchair
} from 'lucide-react';
import { WorkRecord } from '../types';
import { formatHours, calculateStats } from '../utils/helpers';
import { exportToExcel, exportToPDF } from '../utils/exportUtils';

interface RecordsListProps {
  records: WorkRecord[];
  onEdit: (record: WorkRecord) => void;
  onDelete: (id: string) => void;
}

export default function RecordsList({ records, onEdit, onDelete }: RecordsListProps) {
  const [search, setSearch] = useState('');
  const [filterWorkplace, setFilterWorkplace] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'hours' | 'workplace'>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [showExport, setShowExport] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const workplaces = useMemo(
    () => Array.from(new Set(records.map((r) => r.workplace))).sort(),
    [records]
  );

  const filteredRecords = useMemo(() => {
    let result = [...records];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.workplace.toLowerCase().includes(q) ||
          r.date.includes(q) ||
          r.dayOfWeek.toLowerCase().includes(q) ||
          r.notes.toLowerCase().includes(q)
      );
    }

    if (filterWorkplace) {
      result = result.filter((r) => r.workplace === filterWorkplace);
    }

    result.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'date') cmp = a.date.localeCompare(b.date);
      else if (sortBy === 'hours') cmp = a.totalHours - b.totalHours;
      else cmp = a.workplace.localeCompare(b.workplace);
      return sortDir === 'desc' ? -cmp : cmp;
    });

    return result;
  }, [records, search, filterWorkplace, sortBy, sortDir]);

  const stats = useMemo(() => calculateStats(filteredRecords), [filteredRecords]);

  const toggleSort = (field: 'date' | 'hours' | 'workplace') => {
    if (sortBy === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('desc');
    }
  };

  const handleDelete = (id: string) => {
    if (deleteConfirm === id) {
      onDelete(id);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter Bar */}
      <div className="glass-card p-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search records..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="!pl-10"
            />
          </div>
          <div className="flex gap-3">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={filterWorkplace}
                onChange={(e) => setFilterWorkplace(e.target.value)}
                className="!pl-10 min-w-[160px]"
              >
                <option value="">All Workplaces</option>
                {workplaces.map((wp) => (
                  <option key={wp} value={wp}>
                    {wp}
                  </option>
                ))}
              </select>
            </div>
            <div className="relative">
              <button
                onClick={() => setShowExport(!showExport)}
                className="flex items-center gap-2 px-4 py-3 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 rounded-xl hover:bg-indigo-200 dark:hover:bg-indigo-900 transition-colors font-medium"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export</span>
              </button>
              <AnimatePresence>
                {showExport && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className="absolute right-0 top-full mt-2 z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl overflow-hidden min-w-[160px]"
                  >
                    <button
                      onClick={() => {
                        exportToExcel(filteredRecords);
                        setShowExport(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-green-500" />
                      Export to Excel
                    </button>
                    <button
                      onClick={() => {
                        exportToPDF(filteredRecords);
                        setShowExport(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm"
                    >
                      <FileText className="w-4 h-4 text-red-500" />
                      Export to PDF
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-1.5 text-sm">
            <span className="text-gray-500">Records:</span>
            <span className="font-semibold">{filteredRecords.length}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <span className="text-gray-500">Total Hours:</span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              {formatHours(stats.totalHours)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <span className="text-gray-500">Days:</span>
            <span className="font-semibold">{stats.totalDays}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <span className="text-gray-500">Avg/Day:</span>
            <span className="font-semibold">{formatHours(stats.averageHoursPerDay)}</span>
          </div>
        </div>
      </div>

      {/* Sort Buttons */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(['date', 'hours', 'workplace'] as const).map((field) => (
          <button
            key={field}
            onClick={() => toggleSort(field)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              sortBy === field
                ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {field.charAt(0).toUpperCase() + field.slice(1)}
            {sortBy === field &&
              (sortDir === 'desc' ? (
                <ChevronDown className="w-3 h-3" />
              ) : (
                <ChevronUp className="w-3 h-3" />
              ))}
          </button>
        ))}
      </div>

      {/* Records */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredRecords.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-12 text-center"
            >
              <Search className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-gray-500 dark:text-gray-400 text-lg">No records found</p>
              <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
                {records.length > 0 ? 'Try adjusting your search or filters' : 'Start by adding your first work record'}
              </p>
            </motion.div>
          ) : (
            filteredRecords.map((record, index) => (
              <motion.div
                key={record.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ delay: index * 0.03 }}
                className={`glass-card p-4 md:p-5 hover:shadow-xl transition-all duration-300 ${
                  record.totalHours > 8 ? 'border-l-4 !border-l-amber-400' : ''
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-5">
                  {/* Date Section */}
                  <div className="flex items-center gap-3 md:min-w-[140px]">
                    <div className="flex flex-col items-center justify-center w-12 h-12 bg-indigo-100 dark:bg-indigo-900/50 rounded-xl">
                      <Calendar className="w-4 h-4 text-indigo-500 mb-0.5" />
                      <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                        {record.dayOfWeek.substring(0, 3)}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{record.date}</p>
                      <p className="text-xs text-gray-500">{record.dayOfWeek}</p>
                    </div>
                  </div>

                  {/* Workplace */}
                  <div className="flex items-center gap-2 md:min-w-[140px]">
                    <Building2 className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="font-medium text-sm truncate">{record.workplace}</span>
                  </div>

                  {/* Times */}
                  <div className="flex items-center gap-4 text-sm flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-green-400"></span>
                      <span className="text-gray-600 dark:text-gray-400">{record.entryTime}</span>
                    </div>
                    <span className="text-gray-300 dark:text-gray-600">→</span>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-400"></span>
                      <span className="text-gray-600 dark:text-gray-400">{record.exitTime}</span>
                    </div>
                    {record.breakTime > 0 && (
                      <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                        <Coffee className="w-3 h-3" />
                        <span className="text-xs">{record.breakTime}m</span>
                      </div>
                    )}
                    {record.restTime > 0 && (
                      <div className="flex items-center gap-1 text-teal-600 dark:text-teal-400">
                        <Armchair className="w-3 h-3" />
                        <span className="text-xs">{record.restTime}m</span>
                      </div>
                    )}
                  </div>

                  {/* Total Hours */}
                  <div className="flex items-center gap-2 md:ml-auto">
                    <div
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold text-sm ${
                        record.totalHours > 8
                          ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
                          : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      {formatHours(record.totalHours)}
                      {record.totalHours > 8 && (
                        <AlertTriangle className="w-3 h-3" />
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-1">
                      <button
                        onClick={() => onEdit(record)}
                        className="p-2 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(record.id)}
                        className={`p-2 rounded-lg transition-colors ${
                          deleteConfirm === record.id
                            ? 'bg-red-100 dark:bg-red-900/50 text-red-600'
                            : 'hover:bg-red-100 dark:hover:bg-red-900/50 text-gray-400 hover:text-red-600'
                        }`}
                        title={deleteConfirm === record.id ? 'Click again to confirm' : 'Delete'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {record.notes && (
                  <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                    <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      {record.notes}
                    </p>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
