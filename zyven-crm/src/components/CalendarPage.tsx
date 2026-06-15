import React, { useState } from 'react';
import { 
  X, Plus, Calendar as CalendarIcon, Clock, ChevronLeft, 
  ChevronRight, Sparkles, User, Info, AlertTriangle, Check 
} from 'lucide-react';
import { CalendarEvent } from '../types';

interface CalendarPageProps {
  events: CalendarEvent[];
  onAddEvent: (newEvent: CalendarEvent) => void;
}

export default function CalendarPage({ 
  events, 
  onAddEvent 
}: CalendarPageProps) {
  
  // States
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(5); // June (0-indexed: 5)

  // Add Event Form Inputs
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    time: '14:00',
    type: 'meeting' as CalendarEvent['type'],
    clientName: 'Sarah Jenkins'
  });

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Number of days in current month (June 2026 = 30)
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // First day of the month weekday offset (June 1st, 2026 is Monday = index 1)
  const getFirstDayOffset = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const totalDays = getDaysInMonth(currentYear, currentMonth);
  const offset = getFirstDayOffset(currentYear, currentMonth);

  // Generate blank squares & days array
  const calendarSquares: ({ dayNumber: number | null; dateString: string })[] = [];
  
  for (let i = 0; i < offset; i++) {
    calendarSquares.push({ dayNumber: null, dateString: '' });
  }

  for (let day = 1; day <= totalDays; day++) {
    const paddedMonth = String(currentMonth + 1).padStart(2, '0');
    const paddedDay = String(day).padStart(2, '0');
    const dateStr = `${currentYear}-${paddedMonth}-${paddedDay}`;
    calendarSquares.push({ dayNumber: day, dateString: dateStr });
  }

  const getEventsForDate = (dateStr: string) => {
    return events.filter(e => e.date === dateStr);
  };

  const getEventBadgeColor = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'meeting': return 'bg-sky-500/10 text-sky-400 border border-sky-500/20';
      case 'deadline': return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case 'milestone': return 'bg-purple-500/10 text-purple-400 border border-purple-500/20';
      case 'reminders': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30';
    }
  };

  const getDotColor = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'meeting': return 'bg-sky-400';
      case 'deadline': return 'bg-rose-400';
      case 'milestone': return 'bg-purple-400';
      case 'reminders': return 'bg-emerald-400';
    }
  };

  const handleDaySelect = (dateStr: string) => {
    setSelectedDateStr(dateStr);
    setIsAddModalOpen(true);
  };

  const handleAddEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !selectedDateStr) return;

    const newEvent: CalendarEvent = {
      id: 'event_' + Date.now(),
      title: formData.title,
      description: formData.description || 'Corporate action point.',
      date: selectedDateStr,
      time: formData.time,
      type: formData.type,
      clientName: formData.clientName
    };

    onAddEvent(newEvent);
    setIsAddModalOpen(false);

    // Reset Form
    setFormData({
      title: '',
      description: '',
      time: '14:00',
      type: 'meeting',
      clientName: 'Sarah Jenkins'
    });
  };

  // Simple Month navigations
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-sans font-bold bg-gradient-to-r from-white via-indigo-100 to-sky-200 bg-clip-text text-transparent">
            Corporate Calendar
          </h2>
          <p className="text-sm text-slate-400">
            Audit milestones, organize sync schedules, and coordinate partner meeting deliveries
          </p>
        </div>

        {/* Month Selector Buttons */}
        <div className="flex items-center gap-3 bg-slate-900/40 border border-white/10 rounded-xl px-4 py-2 backdrop-blur-md self-start">
          <button onClick={handlePrevMonth} className="text-slate-400 hover:text-white p-1 hover:bg-white/5 rounded-lg">
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <span className="text-xs font-mono font-bold text-white uppercase tracking-wider min-w-32 text-center select-none">
            {monthNames[currentMonth]} {currentYear}
          </span>

          <button onClick={handleNextMonth} className="text-slate-400 hover:text-white p-1 hover:bg-white/5 rounded-lg">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Calendar Grid Wrapper */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start" id="calendar-board-container">
        {/* Main Grid Card Board */}
        <div className="xl:col-span-3 rounded-2xl border border-white/10 bg-slate-900/30 p-5 backdrop-blur-xl shadow-2xl relative overflow-hidden">
          {/* Weekday columns labels */}
          <div className="grid grid-cols-7 text-center pb-3 border-b border-white/5 text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400" id="calendar-week-headings">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5 mt-3 min-h-[400px]" id="calendar-days-squares">
            {calendarSquares.map((sq, index) => {
              const dEvents = sq.dayNumber ? getEventsForDate(sq.dateString) : [];
              const isToday = sq.dateString === '2026-06-14'; // Simulated today date timestamp

              return (
                <div 
                  key={index}
                  onClick={() => sq.dayNumber && handleDaySelect(sq.dateString)}
                  className={`min-h-[70px] md:min-h-[85px] p-2 rounded-xl border flex flex-col justify-between transition-all select-none ${
                    sq.dayNumber 
                      ? 'cursor-pointer hover:border-indigo-500/50 hover:bg-slate-950/20' 
                      : 'border-transparent bg-transparent cursor-default'
                  } ${
                    isToday 
                      ? 'bg-indigo-500/5 border-indigo-500/40 relative shadow-[inset_0_0_12px_rgba(99,102,241,0.1)]' 
                      : 'bg-white/[0.01] border-white/5'
                  }`}
                >
                  {/* Square day numbers label */}
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-mono font-bold ${isToday ? 'text-indigo-300' : 'text-slate-500'}`}>
                      {sq.dayNumber}
                    </span>
                    {isToday && (
                      <span className="text-[7px] uppercase font-mono font-bold px-1.5 bg-indigo-500 text-white rounded leading-none py-0.5">Today</span>
                    )}
                  </div>

                  {/* Micro list events inside the squares */}
                  <div className="space-y-1 mt-1.5 overflow-hidden">
                    {dEvents.slice(0, 2).map((ev) => (
                      <div 
                        key={ev.id} 
                        className={`text-[8px] md:text-[9px] font-sans truncate px-1.5 py-0.5 rounded flex items-center gap-1 leading-none ${getEventBadgeColor(ev.type)}`}
                        title={`${ev.time} - ${ev.title}`}
                      >
                        <span className={`w-1 h-1 rounded-full ${getDotColor(ev.type)} shrink-0`} />
                        <span className="truncate">{ev.title}</span>
                      </div>
                    ))}
                    {dEvents.length > 2 && (
                      <div className="text-[8px] text-slate-500 font-mono text-center">+{dEvents.length - 2} more</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Side listings panel */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/30 p-6 backdrop-blur-xl shadow-2xl space-y-5" id="calendar-legend-sidebar">
          <div className="space-y-1 border-b border-white/5 pb-2">
            <h4 className="text-sm font-semibold text-white">Event Registers</h4>
            <p className="text-xs text-slate-400">Operational meetings & deadlines booked</p>
          </div>

          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
            {events.map((ev) => (
              <div key={ev.id} className="p-3 bg-white/5 border border-white/5 rounded-xl text-xs space-y-1.5 relative overflow-hidden">
                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${getDotColor(ev.type)}`} />
                </div>
                <div>
                  <span className="text-[9px] font-mono font-semibold text-indigo-400 uppercase tracking-wide">{ev.type} | {ev.time}</span>
                  <p className="font-semibold text-white mt-0.5">{ev.title}</p>
                </div>
                <p className="text-[11px] text-slate-400">{ev.description}</p>
                <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono pt-1">
                  <span>Date:</span>
                  <span className="text-slate-300 font-bold">{ev.date}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Quick instructions indicator */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-xs leading-relaxed text-slate-400">
            <div className="flex items-start gap-2">
              <span className="text-indigo-400 font-bold">✓</span>
              <span>Click on any valid calendar date square to instantly schedule operational events.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Schedule Event Form */}
      {isAddModalOpen && selectedDateStr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in" id="add-event-overlay-modal">
          <div className="relative w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl overflow-hidden text-xs">
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex items-start justify-between relative z-10 mb-5">
              <div>
                <h3 className="text-lg font-bold text-white font-sans">Schedule Event Session</h3>
                <p className="text-xs text-slate-400 mt-1">Book a meeting sync or deadline on <span className="text-indigo-300 font-mono">{selectedDateStr}</span>.</p>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg border border-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddEventSubmit} className="space-y-4 relative z-10">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold font-sans">Event Sync Title</label>
                <input 
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="E.g. Brand Typography Signoff Summit"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-550 focus:border-indigo-500 text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Event Agenda details</label>
                <input 
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Final review of logo variants and colors..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none focus:border-indigo-550 focus:border-indigo-500 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Class Category</label>
                  <select 
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    className="w-full bg-slate-800 border border-white/10 rounded-xl py-2 px-3 text-slate-300 focus:outline-none"
                  >
                    <option value="meeting">Video Meeting Sync</option>
                    <option value="deadline">Critical Day Deadline</option>
                    <option value="milestone">Project Milestone Target</option>
                    <option value="reminders">Daily Checkoff Reminder</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Session Timestamp (Time)</label>
                  <input 
                    type="text"
                    required
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    placeholder="E.g. 10:30 AM"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium font-sans">Direct Member / Client Link</label>
                <input 
                  type="text"
                  value={formData.clientName}
                  onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                  placeholder="E.g. Sarah Jenkins"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:outline-none text-white"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 text-xs">
                <button 
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 hover:bg-white/5 text-slate-300 rounded-xl font-medium border border-white/10 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-indigo-500 to-sky-500 text-white rounded-xl font-semibold hover:brightness-110 active:scale-95 transition-all shadow-[0_4px_15px_rgba(99,102,241,0.2)]"
                >
                  Schedule Event Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
