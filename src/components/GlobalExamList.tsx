import React, { useState, useMemo } from 'react';
import { Student, Exam } from '../types';
import { 
  Award, Calendar, Users, Trophy, Percent, Search, 
  ArrowUpDown, Filter, Sparkles, ClipboardList, CheckCircle2, AlertTriangle, AlertCircle
} from 'lucide-react';
import { formatBatch } from '../utils/formatBatch';

interface GlobalExamListProps {
  exams: Exam[];
  students: Student[];
  onSelectStudent: (sid: string) => void;
}

export default function GlobalExamList({ exams, students, onSelectStudent }: GlobalExamListProps) {
  // Filters & State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudentSid, setSelectedStudentSid] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'percentage' | 'obtained'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Helper mapping: SID -> Student Object
  const studentMap = useMemo(() => {
    const map = new Map<string, Student>();
    students.forEach(s => map.set(s.sid, s));
    return map;
  }, [students]);

  // Toggle sorting helper
  const handleSort = (field: 'date' | 'name' | 'percentage' | 'obtained') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Filtered and sorted exams list
  const filteredExams = useMemo(() => {
    return exams
      .filter(ex => {
        const student = studentMap.get(ex.studentSid);
        const name = student ? student.name.toLowerCase() : '';
        const sid = ex.studentSid.toLowerCase();
        const topic = (ex.subjectAndTopic || '').toLowerCase();
        const remarks = (ex.remarks || '').toLowerCase();
        const comment = (ex.comment || '').toLowerCase();
        const search = searchTerm.toLowerCase();

        const matchesSearch = 
          name.includes(search) || 
          sid.includes(search) || 
          topic.includes(search) || 
          remarks.includes(search) || 
          comment.includes(search) ||
          ex.date.includes(search);

        const matchesStudent = selectedStudentSid === 'ALL' || ex.studentSid === selectedStudentSid;
        const matchesStatus = selectedStatus === 'ALL' || ex.status === selectedStatus;

        return matchesSearch && matchesStudent && matchesStatus;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortBy === 'date') {
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
        } else if (sortBy === 'name') {
          const nameA = studentMap.get(a.studentSid)?.name || '';
          const nameB = studentMap.get(b.studentSid)?.name || '';
          comparison = nameA.localeCompare(nameB);
        } else if (sortBy === 'obtained') {
          const obtA = a.obtainedMarks ?? 0;
          const obtB = b.obtainedMarks ?? 0;
          comparison = obtA - obtB;
        } else if (sortBy === 'percentage') {
          const pctA = a.totalMarks > 0 ? (a.obtainedMarks ?? 0) / a.totalMarks : 0;
          const pctB = b.totalMarks > 0 ? (b.obtainedMarks ?? 0) / b.totalMarks : 0;
          comparison = pctA - pctB;
        }

        if (comparison === 0) {
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        }

        return sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [exams, studentMap, searchTerm, selectedStudentSid, selectedStatus, sortBy, sortOrder]);

  // Aggregate stats on exams
  const stats = useMemo(() => {
    const total = filteredExams.length;
    if (total === 0) return { avgPercentage: 0, highestPercentage: 0, passCount: 0, failCount: 0, presentCount: 0 };

    const presentExams = filteredExams.filter(e => e.status === 'Present');
    const presentCount = presentExams.length;

    let totalPctSum = 0;
    let highestPct = 0;
    let passCount = 0; // > 50%
    let failCount = 0;

    presentExams.forEach(e => {
      const pct = e.totalMarks > 0 ? (e.obtainedMarks ?? 0) / e.totalMarks : 0;
      totalPctSum += pct;
      if (pct > highestPct) highestPct = pct;

      if (pct >= 0.5) {
        passCount++;
      } else {
        failCount++;
      }
    });

    const avgPercentage = presentCount > 0 ? Math.round((totalPctSum / presentCount) * 100) : 0;
    const highestPercentage = Math.round(highestPct * 100);

    return {
      avgPercentage,
      highestPercentage,
      passCount,
      failCount,
      presentCount,
      absentCount: total - presentCount
    };
  }, [filteredExams]);

  return (
    <div className="space-y-6" id="global-exams-dashboard">
      {/* Top Banner & Title */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800">Global Exams Dashboard</h2>
          <p className="text-xs text-slate-500 font-medium">Detailed grading history, success metrics, and class performance averages across all student evaluation tests.</p>
        </div>
        <div className="text-xs text-slate-400 bg-slate-100 font-bold px-3 py-1.5 rounded-xl font-mono">
          Total Exams Logged: {filteredExams.length}
        </div>
      </div>

      {/* Analytics Widgets Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Evaluations Held</span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-display font-black text-slate-800">{filteredExams.length}</span>
            <ClipboardList className="w-5 h-5 text-indigo-500" />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">{stats.presentCount} attended • {stats.absentCount} absent</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Average Exam Score</span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-display font-black text-indigo-600">{stats.avgPercentage}%</span>
            <Percent className="w-5 h-5 text-indigo-500" />
          </div>
          <div className="w-full bg-slate-100 h-1 rounded-full mt-2 overflow-hidden">
            <div className="bg-indigo-500 h-full" style={{ width: `${stats.avgPercentage}%` }}></div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Highest Score Achieved</span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-display font-black text-emerald-600">{stats.highestPercentage}%</span>
            <Trophy className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" /> Top tier evaluation results
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Pass/Improvement Split</span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-display font-black text-slate-800">
              {stats.passCount} <span className="text-xs text-slate-400">/ {stats.failCount}</span>
            </span>
            <Award className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Pass rate of 50% marks benchmark</p>
        </div>
      </div>

      {/* Filter and controls panel */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Text Search input */}
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search subject, topic, remarks..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Student Filter dropdown */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1">
            <Users className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={selectedStudentSid}
              onChange={(e) => setSelectedStudentSid(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
            >
              <option value="ALL">All Students</option>
              {students.map(s => (
                <option key={s.sid} value={s.sid}>{s.name} ({s.sid})</option>
              ))}
            </select>
          </div>

          {/* Attendance Status Filter select */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1">
            <Filter className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
            >
              <option value="ALL">All Attendance Statuses</option>
              <option value="Present">Attended (Present)</option>
              <option value="Absent">Unattended (Absent)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Exams Ledger View - Stacked Cards */}
      <div className="space-y-4">
        {filteredExams.length > 0 ? (
          <div className="space-y-4 flex flex-col">
            {filteredExams.map((ex) => {
              const student = studentMap.get(ex.studentSid);
              const isAbsent = ex.status === 'Absent';
              const scorePercentage = ex.status === 'Present' && ex.totalMarks > 0 
                ? Math.round(((ex.obtainedMarks || 0) / ex.totalMarks) * 100)
                : null;

              let scoreGrade = { label: 'Absent', color: 'bg-slate-100 text-slate-600 border-slate-200', barGradient: 'bg-slate-300' };
              let scoreBg = 'bg-gradient-to-r from-slate-50 to-slate-100/50 border-slate-200/80';
              let pctBadge = 'bg-slate-100 text-slate-700 border-slate-200';

              if (scorePercentage !== null) {
                if (scorePercentage >= 80) {
                  scoreGrade = { label: 'A+ (Excellent)', color: 'bg-emerald-600 text-white shadow-xs', barGradient: 'from-emerald-500 to-teal-400' };
                  scoreBg = 'bg-gradient-to-r from-emerald-50/90 via-teal-50/40 to-emerald-100/40 border-emerald-200/90';
                  pctBadge = 'bg-emerald-100/90 text-emerald-900 border-emerald-300 shadow-2xs';
                } else if (scorePercentage >= 60) {
                  scoreGrade = { label: 'B (Good)', color: 'bg-indigo-600 text-white shadow-xs', barGradient: 'from-indigo-500 to-violet-400' };
                  scoreBg = 'bg-gradient-to-r from-indigo-50/90 via-violet-50/40 to-indigo-100/40 border-indigo-200/90';
                  pctBadge = 'bg-indigo-100/90 text-indigo-900 border-indigo-300 shadow-2xs';
                } else if (scorePercentage >= 40) {
                  scoreGrade = { label: 'C (Average)', color: 'bg-amber-600 text-white shadow-xs', barGradient: 'from-amber-500 to-orange-400' };
                  scoreBg = 'bg-gradient-to-r from-amber-50/90 via-orange-50/40 to-amber-100/40 border-amber-200/90';
                  pctBadge = 'bg-amber-100/90 text-amber-900 border-amber-300 shadow-2xs';
                } else {
                  scoreGrade = { label: 'Needs Improvement', color: 'bg-rose-600 text-white shadow-xs', barGradient: 'from-rose-500 to-red-400' };
                  scoreBg = 'bg-gradient-to-r from-rose-50/90 via-red-50/40 to-rose-100/40 border-rose-200/90';
                  pctBadge = 'bg-rose-100/90 text-rose-900 border-rose-300 shadow-2xs';
                }
              }

              return (
                <div 
                  key={ex.eid} 
                  className="bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-3xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-md hover:border-indigo-300 transition-all relative group animate-fadeIn space-y-4"
                >
                  {/* Top Bar Header: EID, Student, Date, Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-mono font-black text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-2.5 py-1 rounded-xl shadow-2xs">
                        {ex.eid}
                      </span>

                      <button
                        onClick={() => onSelectStudent(ex.studentSid)}
                        className="flex items-center gap-2 bg-indigo-50/80 hover:bg-indigo-100/80 px-3 py-1 rounded-xl border border-indigo-200/80 text-left transition-all group/btn cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5 text-indigo-600" />
                        <span className="text-xs font-black text-indigo-950 group-hover/btn:text-indigo-600 transition-colors">
                          {student?.name || 'Unknown Student'}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-indigo-700 bg-white px-1.5 py-0.5 rounded border border-indigo-200">
                          {ex.studentSid}
                        </span>
                      </button>

                      <span className="text-xs font-black text-slate-700 bg-slate-100/90 px-3 py-1 rounded-xl border border-slate-200/80 font-mono flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {ex.date}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {scorePercentage !== null && (
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${scoreGrade.color}`}>
                          {scoreGrade.label}
                        </span>
                      )}
                      <span className={`px-3 py-1 rounded-xl text-xs font-black tracking-wider uppercase border shadow-2xs ${
                        isAbsent ? 'bg-rose-100 text-rose-800 border-rose-300' : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      }`}>
                        {ex.status}
                      </span>
                    </div>
                  </div>

                  {/* Main Exam Details & Scores Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    {/* Left: Subject & Topic (col-span-7) */}
                    <div className="md:col-span-7 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100 shrink-0">
                          <ClipboardList className="w-4.5 h-4.5" />
                        </div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Exam Topic / Syllabus</span>
                      </div>
                      <h4 className="font-display font-black text-slate-900 text-base leading-snug break-words pl-0.5">
                        {isAbsent ? (
                          <span className="text-slate-400 italic font-medium">No Exam (Absent)</span>
                        ) : (
                          ex.subjectAndTopic
                        )}
                      </h4>
                      <div className="text-xs text-slate-500 font-semibold flex items-center gap-2 pt-0.5">
                        <span className="text-indigo-600 font-bold">{student?.college || 'Institution N/A'}</span>
                        <span className="text-slate-300">•</span>
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold">{formatBatch(student?.hscBatch, 'HSC')}</span>
                      </div>
                    </div>

                    {/* Right: Score Box & Progress Bar (col-span-5) */}
                    {!isAbsent && (
                      <div className={`md:col-span-5 p-4 rounded-2xl border ${scoreBg} shadow-2xs space-y-2.5`}>
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Obtained Score</span>
                            <div className="flex items-baseline gap-1.5 mt-0.5">
                              <span className="text-2xl font-black text-slate-900 font-mono tracking-tight">
                                {ex.obtainedMarks ?? 0}
                              </span>
                              <span className="text-xs font-bold text-slate-500 font-mono">
                                / {ex.totalMarks} Total
                              </span>
                            </div>
                          </div>
                          {scorePercentage !== null && (
                            <div className={`text-sm px-3.5 py-1.5 rounded-2xl font-black font-mono border ${pctBadge}`}>
                              {scorePercentage}%
                            </div>
                          )}
                        </div>

                        {/* Smart Progress Bar */}
                        {scorePercentage !== null && (
                          <div className="space-y-1">
                            <div className="w-full bg-slate-200/80 rounded-full h-2 overflow-hidden p-0.5 shadow-inner">
                              <div 
                                className={`h-full rounded-full bg-gradient-to-r ${scoreGrade.barGradient} transition-all duration-700`}
                                style={{ width: `${Math.min(100, Math.max(0, scorePercentage))}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Remarks & Notes Footer */}
                  {(ex.remarks || ex.comment) && (
                    <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      {ex.remarks && (
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Tag:</span>
                          <span className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-900 rounded-xl text-xs font-black border border-purple-200/80 font-mono shadow-2xs">
                            <Sparkles className="w-3 h-3 text-purple-600 mr-1" />
                            {ex.remarks}
                          </span>
                        </div>
                      )}
                      {ex.comment && (
                        <p className="text-xs text-slate-800 font-semibold italic bg-slate-50 p-3 rounded-2xl border border-slate-200/80 leading-relaxed flex-grow">
                          "{ex.comment}"
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-16 text-center text-slate-400 bg-white rounded-3xl border border-slate-200/80 space-y-3">
            <div className="p-4 bg-slate-100 rounded-2xl w-14 h-14 flex items-center justify-center mx-auto text-slate-400">
              <Trophy className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <p className="text-sm text-slate-700 font-extrabold">No exam logs found matching criteria</p>
              <p className="text-xs text-slate-400">Try modifying your search or dropdown filters.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
