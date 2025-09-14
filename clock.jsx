/*
JEE Countdown Stopwatch — Single-file React component (Tailwind + Framer Motion)

How to use:
1. Create a React app (Vite or CRA).
2. Install Tailwind CSS (official setup) and Framer Motion:
   npm install framer-motion
3. Drop this file as Countdown.jsx and import it in your App.
4. To change the exam date, edit the `EXAM_DATE_ISO` constant below.

This component shows:
- Live countdown (days, hours, minutes, seconds)
- Progress bar + circular progress
- Smooth animations using Framer Motion
- Toggle between stopwatch (count-up) and countdown modes
- A pinned reminder card with exam day/time details
*/

import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Set your actual JEE exam datetime here (ISO format).
// Example: April 15, 2026 at 9:00 AM IST => "2026-04-15T09:00:00+05:30"
const EXAM_DATE_ISO = "2026-04-15T09:00:00+05:30";

function pad(n) {
  return String(n).padStart(2, "0");
}

export default function JeeCountdown() {
  const examDate = new Date(EXAM_DATE_ISO);
  const [now, setNow] = useState(new Date());
  const [mode, setMode] = useState("countdown"); // 'countdown' or 'stopwatch'
  const intervalRef = useRef(null);

  useEffect(() => {
    // update every 250ms for smooth seconds animation
    intervalRef.current = setInterval(() => setNow(new Date()), 250);
    return () => clearInterval(intervalRef.current);
  }, []);

  const diffMs = mode === "countdown" ? examDate - now : now - examDate;
  const isPast = diffMs < 0;
  const absMs = Math.abs(diffMs);

  const totalDays = Math.floor(absMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((absMs / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((absMs / (1000 * 60)) % 60);
  const seconds = Math.floor((absMs / 1000) % 60);

  // Progress toward the exam in current year span (optional heuristic)
  // We compute percentage between today and exam within a 1-year window ending at exam
  const yearWindowStart = new Date(examDate);
  yearWindowStart.setFullYear(examDate.getFullYear() - 1);
  const totalWindow = examDate - yearWindowStart;
  const elapsedWindow = now - yearWindowStart;
  const windowPct = Math.max(0, Math.min(1, elapsedWindow / totalWindow));

  // Circular progress variables
  const circleRadius = 54;
  const circ = 2 * Math.PI * circleRadius;
  const progress = windowPct;
  const dashoffset = circ * (1 - progress);

  // Nice formatted exam date/time strings
  const examDateStr = examDate.toLocaleString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-indigo-900 to-purple-900 text-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl bg-white/5 backdrop-blur-md rounded-2xl shadow-2xl p-6 grid gap-6 md:grid-cols-2">
        {/* Left: visual countdown */}
        <div className="flex flex-col items-center justify-between gap-6">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 90, damping: 14 }}
            className="flex items-center gap-6"
          >
            <div className="relative">
              <svg width="140" height="140" viewBox="0 0 140 140">
                <defs />
                <g transform="translate(70,70)">
                  <circle r={circleRadius} fill="rgba(255,255,255,0.04)" />
                  <circle
                    r={circleRadius}
                    fill="transparent"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="10"
                  />
                  <motion.circle
                    r={circleRadius}
                    fill="transparent"
                    strokeWidth="10"
                    stroke="url(#grad)"
                    strokeLinecap="round"
                    style={{
                      strokeDasharray: circ,
                      strokeDashoffset: dashoffset,
                      transform: "rotate(-90deg)",
                      transformOrigin: "center",
                    }}
                  />
                </g>
                <defs>
                  <linearGradient id="grad" x1="0%" x2="100%">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-center">
                  <div className="text-sm uppercase tracking-wide text-slate-300">Time</div>
                  <div className="text-2xl font-bold">{totalDays}</div>
                  <div className="text-xs text-slate-400">days</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="text-sm text-slate-300">Countdown to JEE</div>
              <div className="flex items-baseline gap-3">
                <div className="text-5xl font-extrabold tabular-nums">
                  {pad(hours)}:{pad(minutes)}:{pad(seconds)}
                </div>
              </div>
              <div className="text-xs text-slate-400 mt-1">Mode: {mode === "countdown" ? (isPast ? 'Passed' : 'Counting down') : 'Stopwatch (since exam date)'}</div>
            </div>
          </motion.div>

          {/* Animated progress bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="w-full"
          >
            <div className="text-xs text-slate-300 mb-2">Progress (1-year window toward exam)</div>
            <div className="w-full bg-white/6 rounded-full h-3 overflow-hidden">
              <motion.div
                style={{ width: `${Math.round(progress * 100)}%` }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.round(progress * 100)}%` }}
                transition={{ type: "spring", stiffness: 60, damping: 18 }}
                className="h-3 rounded-full bg-gradient-to-r from-indigo-500 to-teal-400"
              />
            </div>
            <div className="flex justify-between text-xs text-slate-400 mt-2">
              <div>{Math.round(progress * 100)}%</div>
              <div>{yearWindowStart.toLocaleDateString()} → {examDate.toLocaleDateString()}</div>
            </div>
          </motion.div>

          <div className="flex gap-3 w-full">
            <button
              onClick={() => setMode((m) => (m === "countdown" ? "stopwatch" : "countdown"))}
              className="flex-1 py-2 rounded-xl bg-white/6 hover:bg-white/10 transition text-sm font-medium"
            >
              Toggle Mode
            </button>
            <button
              onClick={() => navigator.clipboard?.writeText(examDate.toString())}
              className="py-2 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-400 text-slate-900 font-semibold text-sm"
            >
              Copy Exam Time
            </button>
          </div>
        </div>

        {/* Right: details card */}
        <div className="flex flex-col gap-6">
          <motion.div
            initial={{ x: 30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 80, damping: 12 }}
            className="bg-white/4 rounded-2xl p-5"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-slate-300">Pinned Reminder</div>
                <div className="text-xl font-bold mt-1">JEE Exam</div>
                <div className="text-sm text-slate-300 mt-2">{examDateStr}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-300">Days left</div>
                <div className="text-3xl font-extrabold tabular-nums">{totalDays}</div>
              </div>
            </div>

            <div className="mt-4 text-sm text-slate-300">
              {isPast && mode === 'countdown'
                ? "Your exam date is in the past — switch to Stopwatch to see time since exam."
                : "Stay focused: consistent daily practice + mock tests will maximize score. Use this widget to track time left."}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/4 rounded-2xl p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-300">Countdown breakdown</div>
              <div className="text-xs text-slate-400">live</div>
            </div>

            <div className="grid grid-cols-4 gap-3 mt-2">
              <Stat label="Days" value={totalDays} />
              <Stat label="Hours" value={hours} />
              <Stat label="Minutes" value={minutes} />
              <Stat label="Seconds" value={seconds} />
            </div>

            <div className="mt-2 text-xs text-slate-400">Local time now: {now.toLocaleString()}</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-r from-indigo-700/30 to-teal-600/30 rounded-2xl p-4 text-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-300">Quick actions</div>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => alert('Set daily reminder using your phone calendar or an alarm app!')}
                    className="px-3 py-1 rounded-md bg-white/6"
                  >
                    Remind me daily
                  </button>

                  <button
                    onClick={() => window.open('https://calendar.google.com', '_blank')}
                    className="px-3 py-1 rounded-md bg-white/6"
                  >
                    Open Calendar
                  </button>
                </div>
              </div>

              <div className="text-xs text-slate-300 text-right">
                <div>Exam timezone:</div>
                <div className="mt-1 font-medium">{examDate.toLocaleTimeString(undefined, {timeZoneName:'short'})}</div>
              </div>
            </div>
          </motion.div>

          <div className="text-xs text-slate-400">Tip: change EXAM_DATE_ISO at the top to your exact JEE date/time.</div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="bg-white/6 rounded-lg p-3 text-center">
      <div className="text-2xl font-bold tabular-nums">{value}</div>
      <div className="text-xs text-slate-300 mt-1">{label}</div>
    </div>
  );
}
