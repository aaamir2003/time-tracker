import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, X, Clock, Building2, Calendar, FileText, Coffee, Armchair } from 'lucide-react';
import { WorkRecord } from '../types';
import { getDayOfWeek, calculateTotalHours, generateId, formatHours } from '../utils/helpers';

interface RecordFormProps {
  onSave: (record: WorkRecord) => void;
  onCancel: () => void;
  editRecord?: WorkRecord | null;
  workplaces: string[];
}

export default function RecordForm({ onSave, onCancel, editRecord, workplaces }: RecordFormProps) {
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    date: today,
    workplace: '',
    entryTime: '09:00',
    exitTime: '17:00',
    breakTime: 0,
    restTime: 0,
    notes: '',
  });

  const [previewHours, setPreviewHours] = useState(0);

  useEffect(() => {
    if (editRecord) {
      setForm({
        date: editRecord.date,
        workplace: editRecord.workplace,
        entryTime: editRecord.entryTime,
        exitTime: editRecord.exitTime,
        breakTime: editRecord.breakTime,
        restTime: editRecord.restTime,
        notes: editRecord.notes,
      });
    }
  }, [editRecord]);

  useEffect(() => {
    const hours = calculateTotalHours(form.entryTime, form.exitTime, form.breakTime, form.restTime);
    setPreviewHours(hours);
  }, [form.entryTime, form.exitTime, form.breakTime, form.restTime]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.workplace.trim() || !form.date || !form.entryTime || !form.exitTime) return;

    const record: WorkRecord = {
      id: editRecord?.id || generateId(),
      date: form.date,
      dayOfWeek: getDayOfWeek(form.date),
      workplace: form.workplace.trim(),
      entryTime: form.entryTime,
      exitTime: form.exitTime,
      breakTime: form.breakTime,
      restTime: form.restTime,
      notes: form.notes.trim(),
      totalHours: calculateTotalHours(form.entryTime, form.exitTime, form.breakTime, form.restTime),
    };

    onSave(record);
  };

  const isOvertime = previewHours > 8;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="max-w-2xl mx-auto"
    >
      <div className="glass-card p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold gradient-text">
            {editRecord ? 'Edit Record' : 'Add Work Record'}
          </h2>
          <button
            onClick={onCancel}
            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Preview */}
        <motion.div
          className={`mb-6 p-4 rounded-xl border-2 transition-colors ${
            isOvertime
              ? 'border-amber-400 bg-amber-50 dark:bg-amber-900/20'
              : 'border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/20'
          }`}
          animate={{ scale: [1, 1.01, 1] }}
          transition={{ duration: 0.3 }}
          key={previewHours}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className={`w-5 h-5 ${isOvertime ? 'text-amber-500' : 'text-indigo-500'}`} />
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Calculated Work Time
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-2xl font-bold ${isOvertime ? 'text-amber-600 dark:text-amber-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                {formatHours(previewHours)}
              </span>
              {isOvertime && (
                <span className="px-2 py-0.5 text-xs font-semibold bg-amber-200 dark:bg-amber-800 text-amber-800 dark:text-amber-200 rounded-full">
                  OVERTIME
                </span>
              )}
            </div>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Date */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Calendar className="w-4 h-4 text-indigo-500" />
                Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
              {form.date && (
                <p className="mt-1 text-xs text-indigo-500 font-medium">
                  {getDayOfWeek(form.date)}
                </p>
              )}
            </div>

            {/* Workplace */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Building2 className="w-4 h-4 text-indigo-500" />
                Workplace / Company
              </label>
              <div className="relative">
                <input
                  type="text"
                  list="workplaces-list"
                  placeholder="Enter workplace name"
                  value={form.workplace}
                  onChange={(e) => setForm({ ...form, workplace: e.target.value })}
                  required
                />
                <datalist id="workplaces-list">
                  {workplaces.map((wp) => (
                    <option key={wp} value={wp} />
                  ))}
                </datalist>
              </div>
            </div>

            {/* Entry Time */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Clock className="w-4 h-4 text-green-500" />
                Entry Time
              </label>
              <input
                type="time"
                value={form.entryTime}
                onChange={(e) => setForm({ ...form, entryTime: e.target.value })}
                required
              />
            </div>

            {/* Exit Time */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Clock className="w-4 h-4 text-red-500" />
                Exit Time
              </label>
              <input
                type="time"
                value={form.exitTime}
                onChange={(e) => setForm({ ...form, exitTime: e.target.value })}
                required
              />
            </div>

            {/* Break Time */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Coffee className="w-4 h-4 text-amber-500" />
                Break Time (minutes)
              </label>
              <input
                type="number"
                min="0"
                max="480"
                placeholder="0"
                value={form.breakTime || ''}
                onChange={(e) => setForm({ ...form, breakTime: parseInt(e.target.value) || 0 })}
              />
            </div>

            {/* Rest Time */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Armchair className="w-4 h-4 text-teal-500" />
                Rest Time (minutes)
              </label>
              <input
                type="number"
                min="0"
                max="480"
                placeholder="0"
                value={form.restTime || ''}
                onChange={(e) => setForm({ ...form, restTime: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <FileText className="w-4 h-4 text-purple-500" />
              Notes (optional)
            </label>
            <textarea
              rows={3}
              placeholder="Add any notes about this work session..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="resize-none"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-shadow"
            >
              <Save className="w-5 h-5" />
              {editRecord ? 'Update Record' : 'Save Record'}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={onCancel}
              className="px-6 py-3 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </motion.button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
