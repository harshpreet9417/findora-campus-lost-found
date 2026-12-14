import React from 'react';
import { Heart, ShieldCheck, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white font-bold">
                <MapPin className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                Findora
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Smart Campus Lost &amp; Found System designed for Chitkara University to
              standardize reporting, protect student privacy, and streamline item claim verification.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400 pt-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Private Proof Verification Architecture</span>
            </div>
          </div>

          {/* Project Details */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100 mb-3">
              Academic Details
            </h4>
            <ul className="text-xs space-y-2 text-slate-400">
              <li>Course: <span className="text-slate-200">BEE-II (24CSE0315)</span></li>
              <li>Batch: <span className="text-slate-200">2024 | July – Dec 2026</span></li>
              <li>Department: <span className="text-slate-200">Computer Science &amp; Engg.</span></li>
              <li>Supervision: <span className="text-slate-200">Dr. Himanshu Gupta</span></li>
            </ul>
          </div>

          {/* Project Team */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100 mb-3">
              Project Team
            </h4>
            <ul className="text-xs space-y-1.5 text-slate-400">
              <li>• Harekam Kaur <span className="text-[10px] text-slate-500 font-mono">(2410990324)</span></li>
              <li>• Harshpreet Kaur <span className="text-[10px] text-slate-500 font-mono">(2410990339)</span></li>
              <li>• Rushil Latawa <span className="text-[10px] text-slate-500 font-mono">(2410990622)</span></li>
              <li>• Sukhbir Singh <span className="text-[10px] text-slate-500 font-mono">(2410990636)</span></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Findora — Chitkara University, Punjab. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Developed with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> by Group CSE-BEE-II
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
