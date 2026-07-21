'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Student, Activity, Exam, Payment } from '../../types.ts';
import StudentList from '../../components/StudentList.tsx';
import StudentDetail from '../../components/StudentDetail.tsx';
import StudentForm from '../../components/StudentForm.tsx';
import { BookOpen, AlertTriangle, RefreshCcw, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function StudentsPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sidParam = searchParams.get('sid');
  const addParam = searchParams.get('add');

  const [students, setStudents] = useState<Student[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedStudentSid, setSelectedStudentSid] = useState<string | null>(sidParam);
  const [isAddingStudent, setIsAddingStudent] = useState(addParam === 'true');
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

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

      if (!resStudents.ok) throw new Error('Failed to load students ledger');
      setStudents(await resStudents.json());
      if (resActivities.ok) setActivities(await resActivities.json());
      if (resExams.ok) setExams(await resExams.json());
      if (resPayments.ok) setPayments(await resPayments.json());
    } catch (err: any) {
      setError(err.message || 'Connection lost to the server database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveStudent = async (formData: Student, originalSid?: string) => {
    setError(null);
    try {
      const isEdit = !!originalSid;
      if (isEdit) {
        const res = await fetch(`/api/students/${originalSid}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
        const resJson = await res.json();
        if (!res.ok) throw new Error(resJson.error || 'Failed to update student profile');
        setSelectedStudentSid(formData.sid);
      } else {
        const res = await fetch('/api/students', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
        const resJson = await res.json();
        if (!res.ok) throw new Error(resJson.error || 'Failed to create student profile');
        setSelectedStudentSid(formData.sid);
      }
      await fetchData();
      setIsAddingStudent(false);
      setEditingStudent(null);
    } catch (err: any) {
      setError(err.message || 'Failed to save student profile.');
    }
  };

  const handleDeleteStudent = async (sid: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/students/${sid}`, { method: 'DELETE' });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || 'Failed to delete student');
      setSelectedStudentSid(null);
      await fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete student profile.');
    }
  };

  const handleAddActivity = async (actData: Activity) => {
    const res = await fetch('/api/activities', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(actData) });
    const resJson = await res.json();
    if (!res.ok) throw new Error(resJson.error || 'Failed to log activity');
    await fetchData();
  };

  const handleDeleteActivity = async (aid: string) => {
    const res = await fetch(`/api/activities/${aid}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete activity');
    await fetchData();
  };

  const handleUpdateActivity = async (actData: Activity) => {
    const res = await fetch(`/api/activities/${actData.aid}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(actData) });
    if (!res.ok) throw new Error('Failed to update activity');
    await fetchData();
  };

  const handleAddExam = async (examData: Exam) => {
    const res = await fetch('/api/exams', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(examData) });
    const resJson = await res.json();
    if (!res.ok) throw new Error(resJson.error || 'Failed to log exam');
    await fetchData();
  };

  const handleDeleteExam = async (eid: string) => {
    const res = await fetch(`/api/exams/${eid}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete exam');
    await fetchData();
  };

  const handleUpdateExam = async (examData: Exam) => {
    const res = await fetch(`/api/exams/${examData.eid}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(examData) });
    if (!res.ok) throw new Error('Failed to update exam');
    await fetchData();
  };

  const handleAddPayment = async (payData: Payment) => {
    const res = await fetch('/api/payments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payData) });
    const resJson = await res.json();
    if (!res.ok) throw new Error(resJson.error || 'Failed to log payment');
    await fetchData();
  };

  const handleDeletePayment = async (pid: string) => {
    const res = await fetch(`/api/payments/${pid}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete payment');
    await fetchData();
  };

  const handleUpdatePayment = async (payData: Payment) => {
    const res = await fetch(`/api/payments/${payData.pid}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payData) });
    if (!res.ok) throw new Error('Failed to update payment');
    await fetchData();
  };

  const currentStudent = students.find(s => s.sid === selectedStudentSid);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Loading student profiles...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-rose-50 border border-rose-100 py-3 px-4 rounded-xl text-xs font-medium text-rose-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{error}</span>
          <button onClick={fetchData} className="underline hover:text-rose-900 font-bold ml-1 flex items-center gap-1">
            <RefreshCcw className="w-3 h-3" /> Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Side List */}
        <div className={`lg:col-span-4 h-full ${selectedStudentSid || isAddingStudent || editingStudent ? 'hidden lg:block' : 'block'}`}>
          <StudentList
            students={students}
            selectedStudentId={selectedStudentSid}
            onSelectStudent={(sid) => {
              setSelectedStudentSid(sid);
              setIsAddingStudent(false);
              setEditingStudent(null);
            }}
            onAddStudentClick={() => {
              setIsAddingStudent(true);
              setSelectedStudentSid(null);
              setEditingStudent(null);
            }}
          />
        </div>

        {/* Content Panel */}
        <div className={`lg:col-span-8 space-y-6 ${!selectedStudentSid && !isAddingStudent && !editingStudent ? 'lg:col-span-12' : ''}`}>
          <AnimatePresence mode="wait">
            {(isAddingStudent || editingStudent) && (
              <motion.div
                key="student-form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <StudentForm
                  student={editingStudent || undefined}
                  onSave={handleSaveStudent}
                  onCancel={() => {
                    setIsAddingStudent(false);
                    setEditingStudent(null);
                    if (students.length > 0) setSelectedStudentSid(students[0].sid);
                  }}
                  existingSids={students.map(s => s.sid)}
                />
              </motion.div>
            )}

            {!isAddingStudent && !editingStudent && selectedStudentSid && currentStudent && (
              <motion.div
                key={`student-detail-${selectedStudentSid}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <StudentDetail
                  student={currentStudent}
                  activities={activities}
                  exams={exams}
                  payments={payments}
                  onEditStudent={(student) => setEditingStudent(student)}
                  onDeleteStudent={handleDeleteStudent}
                  onAddActivity={handleAddActivity}
                  onDeleteActivity={handleDeleteActivity}
                  onUpdateActivity={handleUpdateActivity}
                  onAddExam={handleAddExam}
                  onDeleteExam={handleDeleteExam}
                  onUpdateExam={handleUpdateExam}
                  onAddPayment={handleAddPayment}
                  onDeletePayment={handleDeletePayment}
                  onUpdatePayment={handleUpdatePayment}
                  onBackToList={() => setSelectedStudentSid(null)}
                />
              </motion.div>
            )}

            {!isAddingStudent && !editingStudent && !selectedStudentSid && (
              <motion.div
                key="select-student-prompt"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-2xl p-10 border border-slate-100 shadow-xs text-center space-y-4"
              >
                <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full w-14 h-14 flex items-center justify-center mx-auto">
                  <BookOpen className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-display font-bold text-slate-800">Student Profiles & Ledger</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">Select a student from the directory on the left to view, edit, or log their lessons, test marks, and payments.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default function StudentsPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Loading...</p>
      </div>
    }>
      <StudentsPageInner />
    </Suspense>
  );
}
