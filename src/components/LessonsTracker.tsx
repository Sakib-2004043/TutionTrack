import React, { useState, useEffect } from 'react';
import { Student, Activity } from '../types';
import { generateActivityId } from '../utils/id';
import { 
  Plus, X, Calendar, Clock, Edit, Trash2, BookOpen 
} from 'lucide-react';

interface LessonsTrackerProps {
  student: Student;
  activities: Activity[];
  onAddActivity: (activity: Activity) => void;
  onDeleteActivity: (aid: string) => void;
  onUpdateActivity: (activity: Activity) => void;
}

export default function LessonsTracker({
  student,
  activities,
  onAddActivity,
  onDeleteActivity,
  onUpdateActivity,
}: LessonsTrackerProps) {
  const [showLogForm, setShowLogForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'subject' | 'hw' | 'cw' | 'status'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filterDate, setFilterDate] = useState('');
  const [filterMonth, setFilterMonth] = useState('');

  // New/Editing Activity form states
  const [actDate, setActDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [actStatus, setActStatus] = useState<string>('Present');
  const [actSubjectTuitioned, setActSubjectTuitioned] = useState('');
  const [actHwMarks, setActHwMarks] = useState('');
  const [actCwMarks, setActCwMarks] = useState('');
  const [isHwNull, setIsHwNull] = useState(false);
  const [isCwNull, setIsCwNull] = useState(false);
  const [actComment, setActComment] = useState('');
  const [formError, setFormError] = useState('');
  const [editingActivityAid, setEditingActivityAid] = useState<string | undefined>(undefined);
  const [activityToDelete, setActivityToDelete] = useState<Activity | null>(null);
  
  // Auto-generated activity ID (AID) starting with "D_"
  const [tempAid, setTempAid] = useState(() => generateActivityId());

  const formatMarkValue = (value?: number | null) => {
    if (value === undefined || value === null) {
      return '';
    }

    return value.toFixed(2);
  };

  const parseMarkValue = (value: string) => {
    if (value.trim() === '') {
      return undefined;
    }

    const parsedValue = Number(value);
    if (!Number.isFinite(parsedValue)) {
      return undefined;
    }

    return Math.round(parsedValue * 100) / 100;
  };

  const resetForm = () => {
    setActSubjectTuitioned('');
    setActComment('');
    setActHwMarks('');
    setActCwMarks('');
    setIsHwNull(false);
    setIsCwNull(false);
    setActStatus('Present');
    setEditingActivityAid(undefined);
    setFormError('');
    setShowLogForm(false);
  };

  const toggleLogForm = () => {
    if (showLogForm) {
      resetForm();
    } else {
      setTempAid(generateActivityId());
      setShowLogForm(true);
    }
  };

  // Reset local form/filters when active student changes
  useEffect(() => {
    resetForm();
    setActivityToDelete(null);
    setSearchTerm('');
    setFilterDate('');
    setFilterMonth('');
  }, [student.sid]);

  // Filter and sort activities
  const studentActivities = activities
    .filter(a => a.studentSid === student.sid)
    .filter(a => {
      // 1. Text Search Filter (subject, comment, status, date strings)
      let matchesText = true;
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const sub = (a.subjectTuitioned || '').toLowerCase();
        const com = (a.comment || '').toLowerCase();
        const statusStr = a.status.toLowerCase();
        const dateStr = a.date.toLowerCase();
        
        // Map months to support textual queries like "July"
        const monthNames = [
          'january', 'february', 'march', 'april', 'may', 'june',
          'july', 'august', 'september', 'october', 'november', 'december'
        ];
        const monthShortNames = [
          'jan', 'feb', 'mar', 'apr', 'may', 'jun',
          'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
        ];
        
        let matchesMonthText = false;
        const matchedMonthIdx = monthNames.findIndex(m => m.includes(term)) !== -1
          ? monthNames.findIndex(m => m.includes(term))
          : monthShortNames.findIndex(m => m.includes(term));
          
        if (matchedMonthIdx !== -1) {
          const formattedMonth = String(matchedMonthIdx + 1).padStart(2, '0');
          matchesMonthText = dateStr.includes(`-${formattedMonth}-`);
        }

        matchesText = sub.includes(term) || 
                      com.includes(term) || 
                      statusStr.includes(term) || 
                      dateStr.includes(term) ||
                      matchesMonthText;
      }

      // 2. Specific Date Filter (YYYY-MM-DD)
      let matchesDate = true;
      if (filterDate) {
        matchesDate = a.date === filterDate;
      }

      // 3. Month & Year Filter (YYYY-MM)
      let matchesMonth = true;
      if (filterMonth) {
        matchesMonth = a.date.startsWith(filterMonth);
      }

      return matchesText && matchesDate && matchesMonth;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'date') {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortBy === 'subject') {
        const subA = a.subjectTuitioned || '';
        const subB = b.subjectTuitioned || '';
        comparison = subA.localeCompare(subB);
      } else if (sortBy === 'hw') {
        const hwA = a.hwMarks !== undefined && a.hwMarks !== null ? a.hwMarks : 0;
        const hwB = b.hwMarks !== undefined && b.hwMarks !== null ? b.hwMarks : 0;
        comparison = hwA - hwB;
      } else if (sortBy === 'cw') {
        const cwA = a.cwMarks !== undefined && a.cwMarks !== null ? a.cwMarks : 0;
        const cwB = b.cwMarks !== undefined && b.cwMarks !== null ? b.cwMarks : 0;
        comparison = cwA - cwB;
      } else if (sortBy === 'status') {
        comparison = a.status.localeCompare(b.status);
      }

      // Safe fallback stable sort
      if (comparison === 0) {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (actStatus === 'Present' && !actSubjectTuitioned.trim()) {
      setFormError('Subject & Tuitioned Topic is required when Present.');
      return;
    }

    const isAbsent = actStatus === 'Absent';
    const finalActivity: Activity = {
      aid: tempAid,
      studentSid: student.sid,
      date: actDate,
      status: actStatus,
      subjectTuitioned: isAbsent ? 'N/A' : actSubjectTuitioned.trim(),
      hwMarks: isAbsent ? 0 : (isHwNull ? null : parseMarkValue(actHwMarks)),
      cwMarks: isAbsent ? 0 : (isCwNull ? null : parseMarkValue(actCwMarks)),
      comment: actComment.trim() || undefined,
    };

    if (editingActivityAid) {
      onUpdateActivity(finalActivity);
    } else {
      onAddActivity(finalActivity);
    }

    resetForm();
  };

  const startEditActivity = (act: Activity) => {
    setEditingActivityAid(act.aid);
    setTempAid(act.aid);
    setActDate(act.date);
    setActStatus(act.status);
    setActSubjectTuitioned(act.status === 'Absent' ? '' : (act.subjectTuitioned || ''));
    
    const hwIsNull = act.hwMarks === null || act.hwMarks === undefined;
    setIsHwNull(act.status === 'Absent' ? false : hwIsNull);
    setActHwMarks(act.status === 'Absent' ? '0.00' : (hwIsNull ? '' : formatMarkValue(act.hwMarks)));

    const cwIsNull = act.cwMarks === null || act.cwMarks === undefined;
    setIsCwNull(act.status === 'Absent' ? false : cwIsNull);
    setActCwMarks(act.status === 'Absent' ? '0.00' : (cwIsNull ? '' : formatMarkValue(act.cwMarks)));

    setActComment(act.comment || '');
    setShowLogForm(true);
    setFormError('');
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-2xs space-y-6 animate-fadeIn" id="activity-logs-panel">
      {/* Activities Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-slate-800 text-base">Daily Activity Tracker</h3>
          <p className="text-xs text-slate-500">Log lesson topics, homework completion levels, and quiz marks</p>
        </div>

        <button
          onClick={toggleLogForm}
          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto transition-all cursor-pointer shadow-3xs"
        >
          {showLogForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          {showLogForm ? (editingActivityAid ? 'Cancel Editing' : 'Close Tracker') : 'Log Daily Progress'}
        </button>
      </div>

      {/* Quick Log Form */}
      {showLogForm && (
        <form onSubmit={handleLogSubmit} className="p-5 bg-slate-50 rounded-xl border border-slate-100 space-y-4 animate-slideDown">
          <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
            {editingActivityAid ? `Edit Activity Log Entry (${editingActivityAid})` : 'Log Daily Activity Entry'}
          </h4>
          
          {formError && (
            <div className="p-2.5 bg-rose-50 text-rose-700 text-xs rounded-lg font-medium">{formError}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Activity ID (AID) - NOT EDITABLE */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                Activity ID (AID) <span className="text-[9px] text-slate-400 font-normal">(Non-editable)</span>
              </label>
              <input
                type="text"
                value={tempAid}
                disabled
                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-500 cursor-not-allowed focus:outline-hidden"
              />
            </div>

            {/* Student ID (SID) - NOT EDITABLE */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                Student ID (SID) <span className="text-[9px] text-slate-400 font-normal">(Non-editable)</span>
              </label>
              <input
                type="text"
                value={student.sid}
                disabled
                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-500 cursor-not-allowed focus:outline-hidden"
              />
            </div>

            {/* Date Picker */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Date of Lesson</label>
              <input
                type="date"
                value={actDate}
                onChange={(e) => setActDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:outline-hidden"
              />
            </div>

            {/* Present or Absent Selector */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Attendance Status</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActStatus('Present')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                    actStatus === 'Present'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-3xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Present
                </button>
                <button
                  type="button"
                  onClick={() => setActStatus('Absent')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                    actStatus === 'Absent'
                      ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-3xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Absent
                </button>
              </div>
            </div>

            {/* Subject Tuitioned */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Subject Tuitioned</label>
              <input
                type="text"
                value={actStatus === 'Absent' ? 'N/A' : actSubjectTuitioned}
                onChange={(e) => setActSubjectTuitioned(e.target.value)}
                disabled={actStatus === 'Absent'}
                placeholder="e.g. Physics - Circular Motion basics"
                className="w-full px-3 py-2 bg-white disabled:bg-slate-100 disabled:text-slate-400 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:outline-hidden"
              />
            </div>

            {/* Homework Marks */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-slate-600 uppercase tracking-wider">Homework Marks</label>
                <label className="flex items-center gap-1.5 cursor-pointer text-[10px] font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 px-2 py-0.5 rounded-lg border border-amber-200/80 transition-all select-none">
                  <input
                    type="checkbox"
                    checked={isHwNull}
                    disabled={actStatus === 'Absent'}
                    onChange={(e) => {
                      setIsHwNull(e.target.checked);
                      if (e.target.checked) setActHwMarks('');
                    }}
                    className="w-3 h-3 accent-amber-600 rounded cursor-pointer"
                  />
                  Null / Not Graded
                </label>
              </div>
              {isHwNull ? (
                <input
                  type="text"
                  value="Null / Not Graded"
                  disabled
                  className="w-full px-3 py-2 bg-amber-50/70 border border-amber-200 rounded-xl text-xs font-mono font-bold text-amber-800 cursor-not-allowed shadow-inner"
                />
              ) : (
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={actStatus === 'Absent' ? '0.00' : actHwMarks}
                  onChange={(e) => setActHwMarks(e.target.value)}
                  disabled={actStatus === 'Absent'}
                  placeholder="e.g. 8.53"
                  className="w-full px-3 py-2 bg-white disabled:bg-slate-100 disabled:text-slate-400 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-3 focus:ring-indigo-100 focus:border-indigo-500 focus:outline-hidden"
                />
              )}
            </div>

            {/* Classwork Marks */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-slate-600 uppercase tracking-wider">Classwork Marks</label>
                <label className="flex items-center gap-1.5 cursor-pointer text-[10px] font-bold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded-lg border border-indigo-200/80 transition-all select-none">
                  <input
                    type="checkbox"
                    checked={isCwNull}
                    disabled={actStatus === 'Absent'}
                    onChange={(e) => {
                      setIsCwNull(e.target.checked);
                      if (e.target.checked) setActCwMarks('');
                    }}
                    className="w-3 h-3 accent-indigo-600 rounded cursor-pointer"
                  />
                  Null / Not Graded
                </label>
              </div>
              {isCwNull ? (
                <input
                  type="text"
                  value="Null / Not Graded"
                  disabled
                  className="w-full px-3 py-2 bg-indigo-50/70 border border-indigo-200 rounded-xl text-xs font-mono font-bold text-indigo-800 cursor-not-allowed shadow-inner"
                />
              ) : (
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={actStatus === 'Absent' ? '0.00' : actCwMarks}
                  onChange={(e) => setActCwMarks(e.target.value)}
                  disabled={actStatus === 'Absent'}
                  placeholder="e.g. 8.53"
                  className="w-full px-3 py-2 bg-white disabled:bg-slate-100 disabled:text-slate-400 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-3 focus:ring-indigo-100 focus:border-indigo-500 focus:outline-hidden"
                />
              )}
            </div>

            {/* Comment / Remarks */}
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Comment / Remarks</label>
              <textarea
                value={actComment}
                onChange={(e) => setActComment(e.target.value)}
                placeholder="Add performance remarks, weak areas, parent feedback, or reasons for absence..."
                rows={2.5}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:outline-hidden resize-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-200/50">
            <button
              type="button"
              onClick={resetForm}
              className="px-3.5 py-1.5 border border-slate-200 text-slate-500 hover:bg-white text-xs font-bold rounded-lg transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all cursor-pointer shadow-3xs"
            >
              {editingActivityAid ? 'Save Changes' : 'Log Entry'}
            </button>
          </div>
        </form>
      )}

      {/* Timeline Log Flow */}
      <div className="space-y-6" id="activity-timeline">
        {/* Filter and sorting control bar */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
          {/* Search & Date Filters Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Text search */}
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search text, topic, status..."
                className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-100/50 transition-all placeholder:text-slate-400 font-medium font-sans"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer flex items-center"
                  type="button"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter by Specific Date */}
            <div className="relative flex items-center bg-white border border-slate-200 rounded-lg px-2.5 h-9 focus-within:ring-2 focus-within:ring-indigo-100/50 transition-all min-w-0">
              <Calendar className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
              <input
                type="date"
                value={filterDate}
                onChange={(e) => {
                  setFilterDate(e.target.value);
                  setFilterMonth(''); // Clear month filter if specific date is selected
                }}
                className="min-w-0 w-full h-full bg-transparent text-xs text-slate-700 focus:outline-hidden font-medium cursor-pointer py-0"
                title="Filter by Specific Date"
              />
              {filterDate && (
                <button
                  onClick={() => setFilterDate('')}
                  className="ml-1.5 text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
                  title="Clear Date Filter"
                  type="button"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter by Month + Year */}
            <div className="relative flex items-center bg-white border border-slate-200 rounded-lg px-2.5 h-9 focus-within:ring-2 focus-within:ring-indigo-100/50 transition-all min-w-0">
              <Clock className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
              <input
                type="month"
                value={filterMonth}
                onChange={(e) => {
                  setFilterMonth(e.target.value);
                  setFilterDate(''); // Clear specific date filter if month is selected
                }}
                className="min-w-0 w-full h-full bg-transparent text-xs text-slate-700 focus:outline-hidden font-medium cursor-pointer py-0"
                title="Filter by Month & Year"
              />
              {filterMonth && (
                <button
                  onClick={() => setFilterMonth('')}
                  className="ml-1.5 text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
                  title="Clear Month Filter"
                  type="button"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Sort Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-200/50">
            <div className="flex items-center gap-2 text-xs">
              {(filterDate || filterMonth || searchTerm) && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setFilterDate('');
                    setFilterMonth('');
                  }}
                  className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-md transition-all cursor-pointer"
                  type="button"
                >
                  Reset Filters
                </button>
              )}
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Showing {studentActivities.length} logs
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-100/50 transition-all cursor-pointer"
              >
                <option value="date">Date</option>
                <option value="subject">Subject / Topic</option>
                <option value="hw">Homework Marks</option>
                <option value="cw">Classwork Marks</option>
                <option value="status">Status (Present/Absent)</option>
              </select>

              <button
                type="button"
                onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 active:bg-slate-100 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1 transition-all cursor-pointer shadow-3xs"
                title={sortOrder === 'asc' ? 'Sorting Ascending' : 'Sorting Descending'}
              >
                {sortOrder === 'asc' ? '▲ Asc' : '▼ Desc'}
              </button>
            </div>
          </div>
        </div>

        {studentActivities.length > 0 ? (
          <div className="relative border-l-2 border-slate-100 pl-5 ml-2.5 space-y-6">
            {studentActivities.map((act) => {
              const isAbsent = act.status === 'Absent';
              return (
                <div key={act.aid} className="relative group animate-fadeIn">
                  {/* Timeline Node dot */}
                  <div className={`absolute -left-[29px] top-1.5 w-4.5 h-4.5 rounded-full border-3 border-white shadow-xs flex items-center justify-center ${
                    isAbsent ? 'bg-rose-500' : 'bg-emerald-500'
                  }`} />

                  <div className="space-y-2 bg-slate-50/50 hover:bg-slate-50 p-4 rounded-2xl border border-slate-200/60 transition-all shadow-2xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-black uppercase rounded-lg bg-slate-200/80 text-slate-800 px-2 py-0.5 font-mono shadow-2xs">
                          {act.date}
                        </span>
                        <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-lg border uppercase tracking-wider ${
                          isAbsent ? 'bg-rose-100 text-rose-800 border-rose-200' : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        }`}>
                          {act.status}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100/80" title="Activity ID">
                          {act.aid}
                        </span>
                        <h4 className="font-sans font-extrabold text-slate-900 text-sm">
                          {isAbsent ? 'No Lesson (Absent)' : (act.subjectTuitioned || 'General Session')}
                        </h4>
                      </div>

                      {/* Nicely placed Edit / Delete activity action buttons */}
                      <div className="flex items-center gap-1.5 shrink-0 ml-auto font-sans">
                        <button
                          onClick={() => startEditActivity(act)}
                          className="px-2.5 py-1 bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 font-extrabold rounded-xl border border-slate-200/80 hover:border-indigo-200 transition-all cursor-pointer text-xs flex items-center gap-1 shadow-2xs"
                          title="Edit activity entry"
                        >
                          <Edit className="w-3.5 h-3.5 text-indigo-600" />
                          Edit
                        </button>
                        <button
                          onClick={() => setActivityToDelete(act)}
                          className="px-2.5 py-1 bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 font-extrabold rounded-xl border border-slate-200/80 hover:border-rose-200 transition-all cursor-pointer text-xs flex items-center gap-1 shadow-2xs"
                          title="Delete activity entry"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Bold HW & CW Marks badges */}
                    {!isAbsent && (
                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        {act.hwMarks !== undefined && act.hwMarks !== null && (
                          <span className="text-xs font-black px-3 py-1 rounded-xl bg-indigo-100/80 text-indigo-900 border border-indigo-200/80 flex items-center gap-1.5 shadow-2xs font-mono">
                            <span className="text-[10px] font-sans font-bold text-indigo-700 uppercase">HW Marks:</span>
                            {act.hwMarks.toFixed(2)}
                          </span>
                        )}
                        {act.cwMarks !== undefined && act.cwMarks !== null && (
                          <span className="text-xs font-black px-3 py-1 rounded-xl bg-amber-100/80 text-amber-900 border border-amber-200/80 flex items-center gap-1.5 shadow-2xs font-mono">
                            <span className="text-[10px] font-sans font-bold text-amber-700 uppercase">CW Marks:</span>
                            {act.cwMarks.toFixed(2)}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Description Notes */}
                    {act.comment && (
                      <p className="text-xs text-slate-700 font-semibold leading-relaxed bg-white p-3 rounded-xl border border-slate-200/70 shadow-inner">
                        {act.comment}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <div className="p-3 bg-slate-50 rounded-full w-12 h-12 flex items-center justify-center mx-auto text-slate-300">
              <BookOpen className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium">No activity entries yet</p>
            <p className="text-xs">Click "Log Daily Progress" to log lessons and homework checks.</p>
          </div>
        )}
      </div>

      {/* Custom Detailed Warning Window for Activity Deletion */}
      {activityToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden animate-scaleIn">
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="p-3 bg-rose-50 text-rose-600 rounded-xl shrink-0">
                  <Trash2 className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-slate-800 text-base">Delete Activity Log Entry?</h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    You are about to permanently remove this daily progress ledger record. This action cannot be undone.
                  </p>
                </div>
              </div>

              {/* Detailed warning metadata container */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs space-y-2.5 font-medium text-slate-600">
                <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                  <span className="text-slate-400">Activity ID (AID)</span>
                  <span className="font-mono font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-100">{activityToDelete.aid}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                  <span className="text-slate-400">Student ID (SID)</span>
                  <span className="font-mono font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-100">{student.sid}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                  <span className="text-slate-400">Student Name</span>
                  <span className="text-slate-800 font-bold">{student.name}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                  <span className="text-slate-400">Lesson Date</span>
                  <span className="text-slate-800 font-bold">{activityToDelete.date}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                  <span className="text-slate-400">Status</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    activityToDelete.status === 'Absent' 
                      ? 'bg-rose-100 text-rose-700' 
                      : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {activityToDelete.status}
                  </span>
                </div>
                {activityToDelete.status !== 'Absent' && (
                  <>
                    <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                      <span className="text-slate-400">Subject Tuitioned</span>
                      <span className="text-slate-800 font-semibold">{activityToDelete.subjectTuitioned || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                      <span className="text-slate-400">Homework Marks</span>
                      <span className="text-slate-800 font-bold">{(activityToDelete.hwMarks ?? 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                      <span className="text-slate-400">Classwork Marks</span>
                      <span className="text-slate-800 font-bold">{(activityToDelete.cwMarks ?? 0).toFixed(2)}</span>
                    </div>
                  </>
                )}
                {activityToDelete.comment && (
                  <div className="flex flex-col gap-1.5 pt-1">
                    <span className="text-slate-400">Comment / Remarks</span>
                    <p className="text-slate-600 bg-white p-2.5 rounded-lg border border-slate-150/70 leading-relaxed italic text-[11px]">
                      "{activityToDelete.comment}"
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setActivityToDelete(null)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
                >
                  Cancel, Keep Log
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteActivity(activityToDelete.aid);
                    setActivityToDelete(null);
                  }}
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer text-center shadow-xs shadow-rose-200"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
