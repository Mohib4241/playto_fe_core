import React from 'react';
import { motion } from 'framer-motion';
import { Bell, User, Activity, Sparkles } from 'lucide-react';

const Navbar = ({ onReset, resetting }) => {
  return (
    <motion.nav 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-4 z-50 mx-4 sm:mx-6 lg:mx-8 max-w-7xl xl:mx-auto rounded-2xl glass-panel px-6 py-3.5 transition-all duration-300 shadow-2xl border-white/10 bg-slate-950/40 backdrop-blur-md"
    >
      <div className="flex items-center justify-between">
        {/* Left Section: Logo & Title */}
        <div className="flex items-center space-x-4">
          <div className="relative flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-blue-600 p-0.5 shadow-lg shadow-indigo-500/30">
            <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-slate-950/80">
              <Sparkles className="h-5 w-5 text-indigo-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                PlaytoSaaS
              </span>
              <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-400 border border-indigo-500/20">
                PRO
              </span>
            </div>
            <p className="text-xs text-slate-400">Futuristic Payout Module</p>
          </div>
        </div>

        {/* Right Section: Status, Notifications, Avatar, Reset CTA */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          {/* Live Status Indicator */}
          <div className="hidden sm:flex items-center space-x-2 rounded-full bg-emerald-500/10 px-3 py-1 border border-emerald-500/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-medium text-emerald-400">System Live</span>
          </div>

          {/* Reset System Button */}
          <button
            onClick={onReset}
            disabled={resetting}
            className="relative group overflow-hidden rounded-xl p-[1px] focus:outline-none"
            title="Reset Database Ledger"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-red-500/40 to-amber-500/40 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
            <div className="relative flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-red-500/20 text-xs font-semibold text-red-400 group-hover:text-red-300 transition-colors">
              <Activity className={`h-3.5 w-3.5 ${resetting ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{resetting ? 'Resetting...' : 'Reset Vault'}</span>
            </div>
          </button>

          {/* Notifications */}
          <button className="relative rounded-xl p-2 text-slate-400 hover:text-white hover:bg-white/5 transition-colors border border-transparent hover:border-white/5">
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
          </button>

          {/* User Profile section */}
          <div className="flex items-center space-x-2 pl-1 sm:pl-2 border-l border-slate-800">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center p-[1px] shadow-md">
              <div className="h-full w-full rounded-full bg-slate-950 flex items-center justify-center overflow-hidden">
                <User className="h-4 w-4 text-slate-300" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
