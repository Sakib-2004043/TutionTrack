import React from 'react';
import { Student, Exam } from '../types';
import {
  Phone, Calendar, Layers, Hash, BookOpen, MapPin, Trophy, FileText, Download
} from 'lucide-react';
import { formatBatch } from '../utils/formatBatch';

interface StudentDossierProps {
  student: Student;
  studentExams: Exam[];
  reportMonth: string;
  setReportMonth: (month: string) => void;
  isGeneratingPdf: boolean;
  onGeneratePdf: () => void;
}

export default function StudentDossier({
  student,
  studentExams,
  reportMonth,
  setReportMonth,
  isGeneratingPdf,
  onGeneratePdf,
}: StudentDossierProps) {
  return (
    <div className="lg:col-span-4 space-y-6">
      {/* Student Profile Metadata Card */}
      <div className="bg-white/95 backdrop-blur-xl p-5 rounded-3xl border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-5" id="profile-meta-card">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-display font-black text-slate-900 text-sm tracking-tight">Student Dossier</h3>
          <span className="text-[10px] font-black text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md font-mono">
            ID : {student.sid}
          </span>
        </div>

        <div className="space-y-4 text-xs text-slate-700 font-medium">
          {/* College */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100/60 shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-400 block font-bold text-[10px] uppercase tracking-wider">College / Institution</span>
              <span className="font-extrabold text-slate-900 text-xs">{student.college || 'N/A'}</span>
            </div>
          </div>

          {/* HSC Batch */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-violet-50 text-violet-600 rounded-xl border border-violet-100/60 shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-400 block font-bold text-[10px] uppercase tracking-wider">HSC Batch</span>
              <span className="font-extrabold text-slate-900 text-xs">{formatBatch(student.hscBatch)}</span>
            </div>
          </div>

          {/* Group */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-50 text-cyan-600 rounded-xl border border-cyan-100/60 shrink-0">
              <Hash className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-400 block font-bold text-[10px] uppercase tracking-wider">Academic Group</span>
              <span className="font-extrabold text-slate-900 text-xs">{student.group || 'N/A'}</span>
            </div>
          </div>

          {/* Subject */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl border border-amber-100/60 shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-400 block font-bold text-[10px] uppercase tracking-wider">Tuitioned Subject</span>
              <span className="font-extrabold text-slate-900 text-xs">{student.subject || 'N/A'}</span>
            </div>
          </div>

          {/* Mobile */}
          {student.mobile && (
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100/60 shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <span className="text-slate-400 block font-bold text-[10px] uppercase tracking-wider">Mobile Number</span>
                <span className="font-black text-slate-900 text-xs font-mono">{student.mobile}</span>
              </div>
            </div>
          )}

          {/* Guardians Phone */}
          {student.guardiansPhone && (
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-50 text-rose-600 rounded-xl border border-rose-100/60 shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <span className="text-slate-400 block font-bold text-[10px] uppercase tracking-wider">Guardian's Contact</span>
                <span className="font-black text-slate-900 text-xs font-mono">{student.guardiansPhone}</span>
              </div>
            </div>
          )}

          {/* Address */}
          {student.address && (
            <div className="flex items-start gap-3 border-t border-slate-100 pt-3">
              <div className="p-2 bg-slate-100 text-slate-600 rounded-xl shrink-0 mt-0.5">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-slate-400 block font-bold text-[10px] uppercase tracking-wider">Residence Address</span>
                <span className="font-semibold text-slate-800 text-xs leading-relaxed">{student.address}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Smart Exam Stats */}
      {studentExams.length > 0 && (
        <div className="bg-white/95 backdrop-blur-xl p-5 rounded-3xl border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4 animate-fadeIn" id="smart-exam-stats">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
              <Trophy className="w-4 h-4" />
            </div>
            <h3 className="font-display font-black text-slate-900 text-sm">Exam Summary</h3>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3 bg-gradient-to-br from-amber-50 to-orange-50/50 rounded-2xl border border-amber-200/60">
              <span className="text-[10px] text-amber-800 block font-bold uppercase tracking-wider">Average Score</span>
              <span className="text-lg font-display font-black text-amber-900">
                {(() => {
                  const presentExams = studentExams.filter(e => e.status === 'Present');
                  if (presentExams.length === 0) return 'N/A';
                  const avgPct = presentExams.reduce((acc, curr) => {
                    const pct = curr.totalMarks > 0 ? (curr.obtainedMarks || 0) / curr.totalMarks : 0;
                    return acc + pct;
                  }, 0) / presentExams.length;
                  return `${Math.round(avgPct * 100)}%`;
                })()}
              </span>
            </div>

            <div className="p-3 bg-gradient-to-br from-indigo-50 to-violet-50/50 rounded-2xl border border-indigo-200/60">
              <span className="text-[10px] text-indigo-800 block font-bold uppercase tracking-wider font-sans">Attendance</span>
              <span className="text-lg font-display font-black text-indigo-900">
                {(() => {
                  const total = studentExams.length;
                  const present = studentExams.filter(e => e.status === 'Present').length;
                  return total > 0 ? `${Math.round((present / total) * 100)}%` : '0%';
                })()}
              </span>
            </div>
          </div>

          <div className="text-xs text-slate-600 font-medium space-y-2 pt-2 border-t border-slate-100">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-semibold">Total Exams Logged:</span>
              <span className="text-slate-900 font-black font-mono">{studentExams.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-semibold">Highest Score:</span>
              <span className="text-emerald-700 font-black font-mono bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                {(() => {
                  const presentExams = studentExams.filter(e => e.status === 'Present' && e.obtainedMarks !== undefined && e.obtainedMarks !== null);
                  if (presentExams.length === 0) return 'N/A';
                  const maxPct = Math.max(...presentExams.map(e => e.totalMarks > 0 ? (e.obtainedMarks || 0) / e.totalMarks : 0));
                  return `${Math.round(maxPct * 100)}%`;
                })()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Academic Report Card (PDF) */}
      <div className="bg-white/95 backdrop-blur-xl p-5 rounded-3xl border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4 animate-fadeIn" id="pdf-report-card">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
            <FileText className="w-4 h-4" />
          </div>
          <h3 className="font-display font-black text-slate-900 text-sm">Academic Report (PDF)</h3>
        </div>
        <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
          Generate a graphical PDF performance report card for this student for a specific month.
        </p>
        <div className="space-y-3 pt-1">
          <div>
            <label htmlFor="report-month" className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
              Select Month
            </label>
            <input
              id="report-month"
              type="month"
              value={reportMonth}
              onChange={(e) => setReportMonth(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs font-bold bg-slate-50/80 border border-slate-200 rounded-2xl focus:outline-hidden focus:ring-3 focus:ring-indigo-100 focus:border-indigo-500 text-slate-800"
            />
          </div>
          <button
            type="button"
            onClick={onGeneratePdf}
            disabled={isGeneratingPdf}
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-50 text-white font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-indigo-200"
          >
            <Download className="w-4 h-4" />
            {isGeneratingPdf ? 'Generating PDF...' : 'Download Report (PDF)'}
          </button>
        </div>
      </div>
    </div>
  );
}
