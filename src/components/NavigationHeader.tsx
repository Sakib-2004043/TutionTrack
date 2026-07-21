'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  GraduationCap, Database, RefreshCw, BarChart3, Users, 
  CalendarCheck, Trophy, CreditCard, Terminal, HardDrive
} from 'lucide-react';
import { motion } from 'motion/react';

export default function NavigationHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    router.refresh();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };

  const navItems = [
    { id: 'dashboard', href: '/', label: 'Overview', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'students', href: '/students', label: 'Students', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'tracking', href: '/tracking', label: 'Daily Log', icon: <CalendarCheck className="w-3.5 h-3.5" /> },
    { id: 'exams', href: '/exams', label: 'Exams', icon: <Trophy className="w-3.5 h-3.5" /> },
    { id: 'payments', href: '/payments', label: 'Payments', icon: <CreditCard className="w-3.5 h-3.5" /> },
    { id: 'playground', href: '/playground', label: 'Playground', icon: <Terminal className="w-3.5 h-3.5" /> },
    { id: 'backup', href: '/backup', label: 'Backup', icon: <HardDrive className="w-3.5 h-3.5" /> }
  ];

  return (
    <header className="bg-white/85 backdrop-blur-xl border-b border-slate-200/60 sticky top-0 z-30 shrink-0 shadow-xs" id="tutor-tracker-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        
        {/* Logo Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="p-2.5 bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 text-white rounded-2xl shadow-[0_4px_14px_rgba(99,102,241,0.35)] group-hover:scale-105 transition-all duration-200">
            <GraduationCap className="w-5.5 h-5.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-display font-black text-slate-900 tracking-tight flex items-center gap-1.5">
                Tutor<span className="text-indigo-600">HQ</span>
              </h1>
              <span className="text-[10px] bg-emerald-50 border border-emerald-200/80 text-emerald-700 font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-2xs font-mono">
                <span className="pulse-dot bg-emerald-500"></span>
                MongoDB
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-semibold tracking-wide uppercase font-mono">Academic Student Ledger</p>
          </div>
        </Link>

        {/* Navigation Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="bg-slate-100/90 p-1.5 rounded-2xl flex items-center gap-1 flex-wrap border border-slate-200/60 shadow-inner">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all relative ${
                    isActive ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTabBackground"
                      className="absolute inset-0 bg-white rounded-xl shadow-xs border border-slate-200/80"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5 font-sans font-extrabold">
                    {item.icon}
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Refresh database state button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2.5 text-slate-500 hover:text-indigo-600 bg-white hover:bg-indigo-50/50 rounded-2xl border border-slate-200/80 transition-all disabled:opacity-50 cursor-pointer shadow-xs hover:border-indigo-200"
            title="Refresh database connection & data"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
          </motion.button>
        </div>
      </div>
    </header>
  );
}
