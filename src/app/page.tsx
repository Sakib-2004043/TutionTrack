'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Student, Activity, Exam, Payment } from '../types.ts';
import StatsDashboard from '../components/StatsDashboard.tsx';
import { 
  UserPlus, AlertTriangle, RefreshCcw, 
  BarChart2, RefreshCw 
} from 'lucide-react';
import { motion } from 'motion/react';

export default function DashboardPage() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [resStudents, resActivities, resExams, resPayments] = await Promise.all([
        fetch('/api/students', { cache: 'no-store' }),
        fetch('/api/activities', { cache: 'no-store' }),
        fetch('/api/exams', { cache: 'no-store' }),
        fetch('/api/payments', { cache: 'no-store' })
      ]);

      if (!resStudents.ok || !resActivities.ok || !resExams.ok || !resPayments.ok) {
        throw new Error('Failed to load ledger data from server.');
      }

      setStudents(await resStudents.json());
      setActivities(await resActivities.json());
      setExams(await resExams.json());
      setPayments(await resPayments.json());
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Connection lost to the server database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <RefreshCw className="w-8 h-8 text-indigo-650 animate-spin" />
        <p className="text-xs text-slate-500 font-medium font-sans">Loading ledger analytics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-rose-50 border border-rose-100 py-3 px-4 rounded-xl text-xs font-medium text-rose-700 flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{error}</span>
          <button onClick={fetchData} className="underline hover:text-rose-900 font-bold ml-1 flex items-center gap-1">
            <RefreshCcw className="w-3 h-3" /> Retry Load
          </button>
        </div>
      )}

      {/* Dashboard Welcome Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-display font-bold text-slate-800">Tutor HQ Dashboard Overview</h2>
          <p className="text-xs text-slate-500 font-medium font-sans">Keep track of students, daily lessons, homework completion, and exam grades in one place.</p>
        </div>

        <button
          onClick={() => router.push('/students?add=true')}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer hover:shadow-md"
        >
          <UserPlus className="w-4 h-4" />
          Add New Student
        </button>
      </div>

      {/* General Stats Dashboard */}
      <StatsDashboard
        students={students}
        activities={activities}
        exams={exams}
        payments={payments}
        onSelectStudent={(sid) => {
          router.push(`/students?sid=${sid}`);
        }}
      />
    </div>
  );
}
