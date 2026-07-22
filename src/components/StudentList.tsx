import React, { useState } from 'react';
import { Student } from '../types';
import { Search, Plus, BookOpen, GraduationCap, UserPlus, Phone, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { formatBatch } from '../utils/formatBatch';

interface StudentListProps {
  students: Student[];
  selectedStudentId: string | null;
  onSelectStudent: (sid: string) => void;
  onAddStudentClick: () => void;
}

export default function StudentList({
  students,
  selectedStudentId,
  onSelectStudent,
  onAddStudentClick,
}: StudentListProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // Filter students based on search term
  const filteredStudents = students.filter(student => {
    const term = searchTerm.toLowerCase();
    return (
      student.name.toLowerCase().includes(term) ||
      student.sid.toLowerCase().includes(term) ||
      (student.college && student.college.toLowerCase().includes(term)) ||
      (student.subject && student.subject.toLowerCase().includes(term)) ||
      (student.hscBatch && student.hscBatch.toLowerCase().includes(term))
    );
  });

  return (
    <div className="bg-white/95 backdrop-blur-xl rounded-3xl border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.03)] h-full flex flex-col overflow-hidden" id="student-list-container">

      {/* Search & Actions Bar */}
      <div className="p-5 border-b border-slate-100 space-y-4 shrink-0 bg-gradient-to-b from-slate-50/80 to-white">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="font-display font-black text-slate-900 text-base tracking-tight">Student Roster</h3>
            <p className="text-[11px] text-slate-400 font-semibold font-sans">Select profile for detailed ledger</p>
          </div>
          <span className="text-[11px] bg-indigo-50 border border-indigo-200/80 text-indigo-700 font-black px-3 py-1 rounded-full font-mono shadow-2xs">
            {filteredStudents.length} / {students.length}
          </span>
        </div>

        <div className="flex gap-2">
          {/* Search Input */}
          <div className="relative flex-grow">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-indigo-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, SID, college, batch..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50/70 border border-slate-200/80 rounded-2xl text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-3 focus:ring-indigo-100 focus:border-indigo-500 focus:bg-white transition-all shadow-inner"
            />
          </div>

          {/* Add Student Quick Button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.02 }}
            onClick={onAddStudentClick}
            className="px-3.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-2xl transition-all cursor-pointer shadow-md shadow-indigo-200 flex items-center justify-center gap-1.5 shrink-0 font-extrabold text-xs"
            title="Register new student"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Student</span>
          </motion.button>
        </div>
      </div>

      {/* Student Cards List */}
      <div className="flex-grow overflow-y-auto p-3.5 space-y-2.5">
        {filteredStudents.length > 0 ? (
          filteredStudents.map((student, index) => {
            const isSelected = student.sid === selectedStudentId;
            return (
              <motion.div
                key={student.sid}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.3) }}
                whileHover={{ y: -1 }}
                onClick={() => onSelectStudent(student.sid)}
                className={`p-4 rounded-2xl cursor-pointer text-left transition-all relative border ${isSelected
                    ? 'bg-gradient-to-r from-indigo-50/90 to-violet-50/40 border-indigo-300 shadow-md shadow-indigo-100/50'
                    : 'bg-white border-slate-200/70 hover:bg-slate-50/80 hover:border-slate-300 shadow-2xs'
                  }`}
              >
                {/* Active Indicator bar */}
                {isSelected && (
                  <motion.div
                    layoutId="activeStudentIndicator"
                    className="absolute left-0 top-3 bottom-3 w-1.5 bg-indigo-600 rounded-r-full shadow-xs"
                  />
                )}

                <div className="space-y-2.5 pl-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black text-indigo-700 bg-indigo-100/80 border border-indigo-200/80 px-2 py-0.5 rounded-lg uppercase tracking-wider font-mono shadow-2xs inline-block">
                        ID : {student.sid}
                      </span>
                      <h4 className="font-sans font-extrabold text-slate-900 text-sm leading-tight">
                        {student.name}
                      </h4>
                    </div>
                    <span className="text-[10px] font-extrabold text-indigo-800 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-lg shrink-0 uppercase tracking-wider font-mono">
                      {formatBatch(student.hscBatch, 'HSC')}
                    </span>
                  </div>

                  {/* College and Subject */}
                  <div className="space-y-1.5 text-xs text-slate-600 font-medium">
                    {student.college && (
                      <div className="flex items-center gap-2 text-slate-700 font-semibold">
                        <div className="p-1 bg-indigo-50 text-indigo-600 rounded-md shrink-0">
                          <GraduationCap className="w-3.5 h-3.5" />
                        </div>
                        <span className="truncate">{student.college}</span>
                      </div>
                    )}
                    {student.subject && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <div className="p-1 bg-amber-50 text-amber-600 rounded-md shrink-0">
                          <BookOpen className="w-3.5 h-3.5" />
                        </div>
                        <span className="truncate">{student.subject}</span>
                      </div>
                    )}
                  </div>

                  {/* Group / Mobile Footer */}
                  <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100/80">
                    <span className="font-semibold">
                      Group: <span className="text-slate-900 font-extrabold">{student.group || 'N/A'}</span>
                    </span>
                    {student.mobile && (
                      <span className="flex items-center gap-1 text-slate-700 font-bold font-mono bg-slate-100/80 px-2 py-0.5 rounded-md">
                        <Phone className="w-3 h-3 text-indigo-500" />
                        {student.mobile}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="py-16 px-4 text-center text-slate-400 space-y-3">
            <div className="p-3 bg-slate-100 border border-slate-200/80 rounded-2xl w-12 h-12 flex items-center justify-center mx-auto text-slate-400">
              <UserPlus className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-extrabold text-slate-700">No student matched</p>
              <p className="text-[11px]">Adjust search filter or spelling</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
