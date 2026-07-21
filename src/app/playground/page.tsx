'use client';

import React, { useState } from 'react';
import { 
  Database, Terminal, ShieldCheck, Play, FileSpreadsheet, 
  AlertTriangle, CheckCircle2 
} from 'lucide-react';

const SQL_PRESETS = [
  { label: "List Students", sql: "SELECT sid, name, college, hsc_batch, subject, student_group, mobile FROM students ORDER BY sid;" },
  { label: "List Activities", sql: "SELECT aid, student_sid, date, subject_tuitioned, hw_marks, cw_marks FROM student_activities ORDER BY date DESC;" },
  { label: "List Exams", sql: "SELECT eid, student_sid, date, subject_and_topic, status, total_marks, obtained_marks FROM exams ORDER BY date DESC;" },
  { label: "List Payments", sql: "SELECT pid, student_sid, date, amount, payment_month FROM payments ORDER BY date DESC;" },
];

type QueryResult = {
  command: string;
  rowCount: number | null;
  rows: any[];
  fields: { name: string }[];
  error?: string;
};

export default function PlaygroundPage() {
  const [sqlQuery, setSqlQuery] = useState<string>('SELECT * FROM students LIMIT 5;');
  const [sqlLoading, setSqlLoading] = useState(false);
  const [sqlResult, setSqlResult] = useState<QueryResult | null>(null);

  const handleExecuteQuery = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!sqlQuery.trim()) return;

    setSqlLoading(true);
    setSqlResult(null);

    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: sqlQuery })
      });

      const resJson = await res.json();
      if (!res.ok) {
        setSqlResult({ command: '', rowCount: null, rows: [], fields: [], error: resJson.error || 'Database execution error' });
      } else {
        setSqlResult({
          command: resJson.command || 'SELECT',
          rowCount: resJson.rowCount,
          rows: resJson.rows || [],
          fields: resJson.fields || []
        });
      }
    } catch (err: any) {
      setSqlResult({ command: '', rowCount: null, rows: [], fields: [], error: err.message || 'Network error' });
    } finally {
      setSqlLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto w-full" id="sql-playground-view">
      
      {/* Header Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">PostgreSQL DML Console</h2>
            <p className="text-xs text-slate-500 font-medium">Direct connection pool terminal for raw SQL queries.</p>
          </div>
        </div>

        <div className="bg-amber-50/50 border border-amber-100/80 p-4 rounded-xl flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 leading-relaxed font-medium">
            <strong className="text-amber-950 block mb-0.5">DML Playground Permissions & Safety:</strong>
            You can execute all Data Manipulation queries (<code className="bg-amber-100 text-amber-950 px-1 rounded">SELECT</code>, <code className="bg-amber-100 text-amber-950 px-1 rounded">INSERT</code>, <code className="bg-amber-100 text-amber-950 px-1 rounded">UPDATE</code>, <code className="bg-amber-100 text-amber-950 px-1 rounded">DELETE</code>).
            DDL statements like (<code className="bg-rose-100 text-rose-900 px-1 rounded font-bold">CREATE</code>, <code className="bg-rose-100 text-rose-900 px-1 rounded font-bold">DROP</code>, <code className="bg-rose-100 text-rose-900 px-1 rounded font-bold">ALTER</code>) are strictly blocked for security.
          </div>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="space-y-2">
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Helper Query Presets</h4>
        <div className="flex items-center gap-2 flex-wrap">
          {SQL_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => { setSqlQuery(preset.sql); setSqlResult(null); }}
              className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl transition-all shadow-xs cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* SQL Input Form */}
      <form onSubmit={handleExecuteQuery} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Terminal className="w-4 h-4 text-indigo-500" /> Write your SQL query below
          </span>
          <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md uppercase font-mono">
            Schema: public
          </span>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-hidden focus-within:ring-4 focus-within:ring-indigo-100 transition-all">
          <textarea
            value={sqlQuery}
            onChange={(e) => setSqlQuery(e.target.value)}
            placeholder="SELECT * FROM students;"
            rows={6}
            className="w-full p-4 bg-slate-900 text-slate-100 font-mono text-xs focus:outline-none leading-relaxed resize-y"
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setSqlQuery('')}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-500 text-xs font-semibold rounded-xl transition-all"
          >
            Clear Terminal
          </button>

          <button
            type="submit"
            disabled={sqlLoading || !sqlQuery.trim()}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Play className={`w-3.5 h-3.5 ${sqlLoading ? 'animate-pulse' : ''}`} />
            {sqlLoading ? 'Executing...' : 'Execute DML Statement'}
          </button>
        </div>
      </form>

      {/* Results */}
      {sqlResult && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              {sqlResult.error ? (
                <AlertTriangle className="w-4 h-4 text-rose-500" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              )}
              <span>
                {sqlResult.error
                  ? 'Query execution rejected'
                  : `Statement executed: ${sqlResult.command}`}
              </span>
            </div>
            {!sqlResult.error && sqlResult.rowCount !== null && (
              <span className="text-[10px] bg-slate-200 text-slate-700 font-semibold px-2 py-0.5 rounded-full">
                {sqlResult.rowCount} rows
              </span>
            )}
          </div>

          {sqlResult.error ? (
            <div className="p-6 bg-rose-50/50 text-rose-700 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-rose-600" /> Error:
              </p>
              <pre className="text-xs bg-slate-900 text-rose-400 p-4 rounded-xl font-mono overflow-x-auto border border-slate-800 leading-relaxed whitespace-pre-wrap">
                {sqlResult.error}
              </pre>
            </div>
          ) : (
            <div className="p-6 space-y-4">
              {sqlResult.rows.length > 0 ? (
                <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                  <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
                    <table className="w-full border-collapse text-left text-xs text-slate-700 font-medium">
                      <thead className="bg-slate-100 font-bold text-slate-800 border-b border-slate-200">
                        <tr>
                          {sqlResult.fields.map((field, index) => (
                            <th key={index} className="px-4 py-3 font-mono whitespace-nowrap">{field.name}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {sqlResult.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-50/80 transition-all font-mono text-[11px]">
                            {sqlResult.fields.map((field, fIdx) => {
                              const val = row[field.name];
                              return (
                                <td key={fIdx} className="px-4 py-2.5 truncate max-w-[200px]" title={val !== null ? String(val) : 'NULL'}>
                                  {val === null ? (
                                    <span className="text-slate-300 italic">NULL</span>
                                  ) : typeof val === 'object' ? (
                                    JSON.stringify(val)
                                  ) : (
                                    String(val)
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-slate-400 space-y-2">
                  <div className="p-3 bg-slate-50 rounded-full w-12 h-12 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  </div>
                  <p className="text-sm font-semibold text-slate-700">Query executed successfully</p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">No rows returned. Typical for INSERT, UPDATE, or DELETE operations.</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
