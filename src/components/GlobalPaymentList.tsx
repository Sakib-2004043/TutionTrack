import React, { useState, useMemo } from 'react';
import { Student, Payment } from '../types';
import { 
  Banknote, Calendar, Users, TrendingUp, DollarSign, Search, 
  ArrowUpDown, Filter, Landmark, Receipt, FileText, CheckCircle2, Sparkles
} from 'lucide-react';
import { formatBatch } from '../utils/formatBatch';

interface GlobalPaymentListProps {
  payments: Payment[];
  students: Student[];
  onSelectStudent: (sid: string) => void;
}

export default function GlobalPaymentList({ payments, students, onSelectStudent }: GlobalPaymentListProps) {
  // Filters & State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudentSid, setSelectedStudentSid] = useState<string>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'amount'>('date');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  // Helper mapping: SID -> Student Object
  const studentMap = useMemo(() => {
    const map = new Map<string, Student>();
    students.forEach(s => map.set(s.sid, s));
    return map;
  }, [students]);

  // Unique list of billing months (Y-M format)
  const billingMonths = useMemo(() => {
    const months = payments.map(p => p.paymentMonth);
    return Array.from(new Set(months)).sort().reverse();
  }, [payments]);

  // Toggle sorting helper
  const handleSort = (field: 'date' | 'name' | 'amount') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Filtered and sorted payments list
  const filteredPayments = useMemo(() => {
    return payments
      .filter(p => {
        const student = studentMap.get(p.studentSid);
        const name = student ? student.name.toLowerCase() : '';
        const sid = p.studentSid.toLowerCase();
        const comment = (p.comment || '').toLowerCase();
        const search = searchTerm.toLowerCase();

        const matchesSearch = 
          name.includes(search) || 
          sid.includes(search) || 
          comment.includes(search) || 
          p.date.includes(search) ||
          p.paymentMonth.includes(search);

        const matchesStudent = selectedStudentSid === 'ALL' || p.studentSid === selectedStudentSid;
        const matchesMonth = selectedMonth === 'ALL' || p.paymentMonth === selectedMonth;

        return matchesSearch && matchesStudent && matchesMonth;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortBy === 'date') {
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
        } else if (sortBy === 'name') {
          const nameA = studentMap.get(a.studentSid)?.name || '';
          const nameB = studentMap.get(b.studentSid)?.name || '';
          comparison = nameA.localeCompare(nameB);
        } else if (sortBy === 'amount') {
          comparison = a.amount - b.amount;
        }

        if (comparison === 0) {
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        }

        return sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [payments, studentMap, searchTerm, selectedStudentSid, selectedMonth, sortBy, sortOrder]);

  // Compute aggregate billing stats
  const stats = useMemo(() => {
    const totalCollected = filteredPayments.reduce((sum, p) => sum + p.amount, 0);
    const count = filteredPayments.length;
    const averagePayment = count > 0 ? Math.round(totalCollected / count) : 0;

    return {
      totalCollected,
      count,
      averagePayment
    };
  }, [filteredPayments]);

  // Formatter for month name string (e.g., "2026-07" -> "July 2026")
  const formatMonthName = (monthStr: string) => {
    if (!monthStr || monthStr.length < 7) return monthStr;
    const [year, month] = monthStr.split('-');
    const date = new Date(Number(year), Number(month) - 1, 1);
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="space-y-6" id="global-payments-dashboard">
      {/* Top Banner & Title */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800">Unified Payments Ledger</h2>
          <p className="text-xs text-slate-500 font-medium font-sans">Complete record of tuition fees collected, monthly bill logs, and tuition invoices across all students.</p>
        </div>
        <div className="text-xs text-slate-400 bg-slate-100 font-bold px-3 py-1.5 rounded-xl font-mono">
          Logs Found: {filteredPayments.length}
        </div>
      </div>

      {/* Stats Widget Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-sm flex items-start justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Total Tuition Collected</span>
            <h3 className="text-2xl font-display font-black text-emerald-400 mt-1">৳ {stats.totalCollected.toLocaleString()} BDT</h3>
            <p className="text-[10px] text-slate-300 mt-1">Sum of filtered collections</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Banknote className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-start justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Transaction Count</span>
            <h3 className="text-2xl font-display font-bold text-slate-800 mt-1">{stats.count} Receipts</h3>
            <p className="text-[10px] text-slate-500 mt-1">Logged tuition payments</p>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-start justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Average Paid Fees</span>
            <h3 className="text-2xl font-display font-bold text-slate-800 mt-1">৳ {stats.averagePayment.toLocaleString()} BDT</h3>
            <p className="text-[10px] text-slate-500 mt-1">Mean amount per transaction</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Landmark className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and controls toolbar */}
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
              placeholder="Search comments, dates, or months..."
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

          {/* Payment Month Filter dropdown */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
            >
              <option value="ALL">All Billing Months</option>
              {billingMonths.map(m => (
                <option key={m} value={m}>{formatMonthName(m)}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Sort Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <span className="text-xs font-bold text-slate-500 font-mono">
          Showing {filteredPayments.length} payment receipts
        </span>
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-extrabold uppercase text-slate-400 mr-1 font-mono">Sort by:</span>
          {(['date', 'name', 'amount'] as const).map((field) => (
            <button
              key={field}
              onClick={() => handleSort(field)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer border ${
                sortBy === field
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>
                {field === 'date' ? 'Receipt Date' : field === 'name' ? 'Student' : 'Amount BDT'}
              </span>
              {sortBy === field && (
                <ArrowUpDown className="w-3 h-3" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Main Payments Responsive Cards List */}
      <div className="space-y-4">
        {filteredPayments.length > 0 ? (
          <div className="space-y-4 flex flex-col">
            {filteredPayments.map((p) => {
              const student = studentMap.get(p.studentSid);

              return (
                <div
                  key={p.pid}
                  className="bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-3xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-md hover:border-emerald-300 transition-all relative group animate-fadeIn space-y-4"
                >
                  {/* Top Bar Header: PID, Student Link, Date, Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-mono font-black text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl shadow-2xs">
                        {p.pid}
                      </span>

                      <button
                        onClick={() => onSelectStudent(p.studentSid)}
                        className="flex items-center gap-2 bg-indigo-50/80 hover:bg-indigo-100/80 px-3 py-1 rounded-xl border border-indigo-200/80 text-left transition-all group/btn cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5 text-indigo-600" />
                        <span className="text-xs font-black text-indigo-950 group-hover/btn:text-indigo-600 transition-colors">
                          {student?.name || 'Unknown Student'}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-indigo-700 bg-white px-1.5 py-0.5 rounded border border-indigo-200">
                          ID : {p.studentSid}
                        </span>
                      </button>

                      <span className="text-xs font-black text-slate-700 bg-slate-100/90 px-3 py-1 rounded-xl border border-slate-200/80 font-mono flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {p.date}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-xl text-xs font-black tracking-wider uppercase border border-emerald-300 bg-emerald-100 text-emerald-800 shadow-2xs flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Paid Receipt
                      </span>
                    </div>
                  </div>

                  {/* Main Payment Details & Amount Box (2 Columns Grid) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    
                    {/* Left Column: Billing Cycle & Student Info (col-span-7) */}
                    <div className="md:col-span-7 space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100 shrink-0">
                          <Receipt className="w-4.5 h-4.5" />
                        </div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Tuition Billing Month</span>
                      </div>

                      <h4 className="font-display font-black text-slate-900 text-base leading-snug break-words pl-0.5">
                        {formatMonthName(p.paymentMonth)}
                      </h4>

                      {/* Elementwise Badges */}
                      <div className="flex items-center gap-2 flex-wrap pt-1">
                        <span className="bg-emerald-100/90 text-emerald-900 px-2.5 py-1 rounded-lg border border-emerald-300 font-mono text-[11px] font-bold">
                          Cycle: {p.paymentMonth}
                        </span>
                        <span className="bg-slate-100 text-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 font-mono text-[11px] font-bold">
                          {formatBatch(student?.hscBatch)}
                        </span>
                        {student?.subject && (
                          <span className="bg-violet-100 text-violet-900 px-2.5 py-1 rounded-lg border border-violet-200 font-bold text-[11px]">
                            {student.subject}
                          </span>
                        )}
                        {student?.college && (
                          <span className="bg-sky-100 text-sky-900 px-2.5 py-1 rounded-lg border border-sky-200 font-bold text-[11px]">
                            {student.college}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right Column: Dark Emerald Gradient Amount Box (col-span-5) */}
                    <div className="md:col-span-5 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-4.5 rounded-2xl border border-emerald-800/60 shadow-md text-white space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider block">Tuition Fee Collected</span>
                        <Banknote className="w-4 h-4 text-emerald-400" />
                      </div>

                      <div className="text-2xl font-black text-emerald-400 font-display tracking-tight">
                        ৳ {p.amount.toLocaleString()} <span className="text-xs text-slate-300 font-mono font-normal">BDT</span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] pt-1">
                        <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-mono font-bold">
                          Verified Payment
                        </span>
                        <span className="text-slate-400 font-mono">
                          Ref: {p.pid}
                        </span>
                      </div>
                    </div>

                  </div>

                  {/* Comment & Remarks Footer */}
                  {p.comment && (
                    <div className="pt-3 border-t border-slate-100">
                      <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 flex items-start gap-2.5">
                        <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md font-mono shrink-0 border border-emerald-200">
                          Payment Remark
                        </span>
                        <p className="text-xs text-slate-800 font-semibold italic leading-relaxed">
                          "{p.comment}"
                        </p>
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-16 text-center text-slate-400 bg-white rounded-3xl border border-slate-200/80 space-y-3">
            <div className="p-4 bg-slate-100 rounded-2xl w-14 h-14 flex items-center justify-center mx-auto text-slate-400">
              <Receipt className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <p className="text-sm text-slate-700 font-extrabold">No payment receipts found matching criteria</p>
              <p className="text-xs text-slate-400">Try modifying your search or dropdown filters.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
