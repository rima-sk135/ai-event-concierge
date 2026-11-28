import React, { useMemo, useState } from 'react';
import { Search, ArrowUpRight } from 'lucide-react';
import type { ConferenceSession } from '../shared/conferenceData.ts';

interface ScheduleExplorerProps {
  sessions: ConferenceSession[];
  onUseSessionAsQuery: (session: ConferenceSession) => void;
}

export const ScheduleExplorer: React.FC<ScheduleExplorerProps> = ({
  sessions,
  onUseSessionAsQuery,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [dayFilter, setDayFilter] = useState<'all' | 1 | 2>('all');
  const [trackFilter, setTrackFilter] = useState<string>('all');

  const availableTracks = useMemo(() => {
    return Array.from(new Set(sessions.map((s) => s.track)));
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return sessions
      .filter((s) => {
        if (dayFilter !== 'all' && s.day !== dayFilter) return false;
        if (trackFilter !== 'all' && s.track !== trackFilter) return false;
        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.speaker.toLowerCase().includes(q) ||
          s.speakerRole.toLowerCase().includes(q) ||
          s.track.toLowerCase().includes(q) ||
          s.room.toLowerCase().includes(q) ||
          s.abstract.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.day !== b.day) return a.day - b.day;
        return a.startTime.localeCompare(b.startTime);
      });
  }, [sessions, searchTerm, dayFilter, trackFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
              Conference Programme Directory
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Showing <span className="tabular-nums font-medium text-slate-800">{filteredSessions.length}</span> of{' '}
              <span className="tabular-nums font-medium text-slate-800">{sessions.length}</span> indexed sessions across 2 days.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            {(['all', 1, 2] as const).map((day) => (
              <button
                key={String(day)}
                type="button"
                onClick={() => setDayFilter(day)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  dayFilter === day
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {day === 'all' ? 'All Days' : day === 1 ? 'Day 1 · Nov 18' : 'Day 2 · Nov 19'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search sessions, speakers, rooms, or topics..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            <button
              type="button"
              onClick={() => setTrackFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                trackFilter === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              All Tracks
            </button>
            {availableTracks.map((track) => (
              <button
                key={track}
                type="button"
                onClick={() => setTrackFilter(track)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  trackFilter === track
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {track}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredSessions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-900">No sessions match your current filters.</p>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing the search query or switching back to All Tracks.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setDayFilter('all');
              setTrackFilter('all');
            }}
            className="mt-4 px-4 py-2 text-xs font-medium text-indigo-700 border border-indigo-200 rounded-lg hover:bg-indigo-50 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
          {filteredSessions.map((session) => (
            <article
              key={session.id}
              className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-start gap-4 md:gap-6"
            >
              <div className="md:w-36 shrink-0">
                <div className="font-mono text-xs font-medium text-slate-900 tabular-nums">
                  Day {session.day} · {session.startTime}–{session.endTime}
                </div>
                <div className="text-xs text-slate-500 mt-1">{session.room}</div>
                <div className="font-mono text-[11px] text-slate-400 mt-1 tabular-nums">
                  {session.id}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-xs font-medium text-indigo-700 mb-1">
                  <span>{session.track}</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-slate-500 font-normal">{session.date}</span>
                </div>
                <h3 className="text-base font-semibold text-slate-900 leading-snug">
                  {session.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {session.abstract}
                </p>
                <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">{session.speaker}</span>
                    <span className="text-slate-400 mx-1.5">—</span>
                    <span className="text-slate-600">{session.speakerRole}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUseSessionAsQuery(session)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:text-indigo-900 whitespace-nowrap shrink-0 self-start sm:self-auto"
                  >
                    Build itinerary around this topic
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
