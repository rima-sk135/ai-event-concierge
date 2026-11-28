import React, { useMemo, useState } from 'react';
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
  AlertCircle,
  ArrowRight,
  Clock,
  MapPin,
  UserCheck,
} from 'lucide-react';
import type { ConciergeResponse, ItineraryItem } from '../shared/conferenceData.ts';
import { downloadIcsFile } from '../utils/ics.ts';

interface ConciergeResultsProps {
  result: ConciergeResponse | null;
  loading: boolean;
  error: string | null;
  conferenceName: string;
  onSelectPresetQuery: (query: string) => void;
  onRetry: () => void;
}

const STARTER_SCENARIOS = [
  {
    title: 'Agentic AI & DPDP Guardrails',
    query:
      'Multi-agent AI workflows for lending and underwriting, DPDP Act compliance in vector memory, and preventing prompt injection in banking.',
  },
  {
    title: 'UPI 3.0 & Cross-Border DPI',
    query:
      'Scaling UPI 3.0 autonomous payments, Account Aggregator 2.0 wealth flows, ONDC financial services, and Singapore/UAE cross-border settlement.',
  },
  {
    title: 'CISO & Fraud Defense Track',
    query:
      'Real-time UPI mule account detection, zero-trust API security, CERT-In 6-hour incident response, and deepfake defense for Video KYC.',
  },
];

export const ConciergeResults: React.FC<ConciergeResultsProps> = ({
  result,
  loading,
  error,
  conferenceName,
  onSelectPresetQuery,
  onRetry,
}) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  const groupedItinerary = useMemo(() => {
    if (!result) return { day1: [] as ItineraryItem[], day2: [] as ItineraryItem[] };
    return {
      day1: result.itinerary.filter((item) => item.day === 1),
      day2: result.itinerary.filter((item) => item.day === 2),
    };
  }, [result]);

  const handleCopyIntro = async (index: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      window.setTimeout(() => {
        setCopiedIndex((prev) => (prev === index ? null : prev));
      }, 2000);
    } catch {
      // Fallback if clipboard API is restricted
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedIndex(index);
      window.setTimeout(() => {
        setCopiedIndex((prev) => (prev === index ? null : prev));
      }, 2000);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6" aria-live="polite" aria-busy="true">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Running In-Memory RAG & Conflict-Free Scheduler
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Embedding conference sessions and query via <span className="font-mono text-xs text-slate-700">gemini-embedding-001</span>, computing cosine similarity, and verifying zero-overlap slots.
              </p>
            </div>
          </div>
          <div className="mt-5 space-y-3 animate-pulse">
            <div className="h-4 bg-slate-100 rounded w-3/4" />
            <div className="h-4 bg-slate-100 rounded w-1/2" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 animate-pulse">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="p-5 flex gap-6">
              <div className="w-24 h-5 bg-slate-100 rounded shrink-0" />
              <div className="flex-1 space-y-2.5">
                <div className="h-4 bg-slate-100 rounded w-2/3" />
                <div className="h-3.5 bg-slate-100 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-red-200 rounded-xl p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h2 className="text-base font-semibold text-slate-900">
              Unable to Generate Itinerary
            </h2>
            <p className="text-sm text-red-700 mt-1 leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
            >
              Retry Generation
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-7">
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight text-balance">
            Build your personalized, conflict-free 2-day summit plan
          </h2>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
            Describe your engineering, regulatory, or fintech goals on the left and optionally paste your LinkedIn bio. The server embeds all conference sessions and your query using{' '}
            <span className="font-mono text-xs text-slate-800">gemini-embedding-001</span>, ranks the top 10 matches by cosine similarity, and synthesizes a zero-overlap schedule with speaker intro drafts and calendar export.
          </p>

          <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <div className="font-mono text-xs font-medium text-indigo-700 tabular-nums">01. Semantic Retrieval</div>
              <p className="text-sm font-medium text-slate-900 mt-1">Top 10 Ranked Matches</p>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Exact cosine similarity scores across speaker bios, tracks, and session abstracts.
              </p>
            </div>
            <div>
              <div className="font-mono text-xs font-medium text-indigo-700 tabular-nums">02. Schedule Synthesis</div>
              <p className="text-sm font-medium text-slate-900 mt-1">Zero Overlapping Slots</p>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Resolves parallel track collisions across Day 1 and Day 2 with downloadable .ics export.
              </p>
            </div>
            <div>
              <div className="font-mono text-xs font-medium text-indigo-700 tabular-nums">03. Speaker Outreach</div>
              <p className="text-sm font-medium text-slate-900 mt-1">Top 3 Networking Intros</p>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Tailored post-session meetup windows and copy-ready outreach drafts grounded in your bio.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-slate-900">
            Start with a curated summit scenario
          </h3>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            {STARTER_SCENARIOS.map((preset) => (
              <button
                key={preset.title}
                type="button"
                onClick={() => onSelectPresetQuery(preset.query)}
                className="text-left p-4 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-colors flex flex-col justify-between gap-3 group"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900 group-hover:text-indigo-800">
                    {preset.title}
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed line-clamp-3">
                    {preset.query}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700">
                  Run Concierge
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const renderItineraryDay = (dayNumber: 1 | 2, items: ItineraryItem[], dateLabel: string) => (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Day {dayNumber} Schedule <span className="text-slate-400 font-normal mx-1.5">·</span>{' '}
            <span className="font-mono text-xs text-slate-600 tabular-nums">{dateLabel}</span>
          </h3>
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {items.length} {items.length === 1 ? 'session' : 'sessions'}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="px-6 py-8 text-sm text-slate-500">
          No top-10 retrieved sessions fell on Day {dayNumber} without overlapping a higher-ranked slot. Inspect the Top 10 RAG table below to adjust focus.
        </div>
      ) : (
        <div className="divide-y divide-slate-200">
          {items.map((item) => {
            const isExpanded = expandedSessionId === item.sessionId;
            const fullSession = result.retrievedSessions.find((s) => s.id === item.sessionId);
            return (
              <div key={item.sessionId} className="p-5 sm:px-6 flex flex-col sm:flex-row gap-4 sm:gap-6">
                <div className="sm:w-32 shrink-0">
                  <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {item.startTime} – {item.endTime}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>IST</span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1.5 flex items-start gap-1">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                    <span>{item.room}</span>
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-indigo-700">{item.track}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      {(item.similarityScore * 100).toFixed(1)}% cosine match
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-slate-400">{item.sessionId}</span>
                  </div>

                  <h4 className="text-base font-semibold text-slate-900 mt-1 leading-snug">
                    {item.title}
                  </h4>

                  <div className="text-xs text-slate-700 mt-1.5">
                    <span className="font-medium text-slate-900">{item.speaker}</span>
                    <span className="text-slate-400 mx-1.5">—</span>
                    <span>{item.speakerRole}</span>
                  </div>

                  <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                    {item.rationale}
                  </p>

                  {fullSession && (
                    <div className="mt-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSessionId(isExpanded ? null : item.sessionId)
                        }
                        className="text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
                      >
                        {isExpanded ? 'Hide abstract & speaker bio' : 'View abstract & speaker bio'}
                      </button>
                      {isExpanded && (
                        <div className="mt-2.5 pt-2.5 border-t border-slate-100 text-xs text-slate-600 space-y-1.5 leading-relaxed">
                          <p>
                            <span className="font-medium text-slate-800">Abstract:</span>{' '}
                            {fullSession.abstract}
                          </p>
                          <p>
                            <span className="font-medium text-slate-800">Speaker Bio:</span>{' '}
                            {fullSession.speakerBio}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-8">
      {/* 1. Conflict-Free 2-Day Itinerary */}
      <section id="itinerary-section" className="space-y-4 scroll-mt-20">
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 mb-1.5">
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Zero overlapping sessions verified
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {result.pipelineStats.scheduledCount} scheduled from Top {result.pipelineStats.retrievedCount}
              </span>
              {result.pipelineStats.conflictsResolved > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {result.pipelineStats.conflictsResolved} slot conflict resolved
                  </span>
                </>
              )}
            </div>
            <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
              Your Conflict-Free 2-Day Itinerary
            </h2>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">{result.summary}</p>
          </div>

          <button
            type="button"
            onClick={() => downloadIcsFile(result.itinerary, conferenceName)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-indigo-700 rounded-lg hover:bg-indigo-800 transition-colors whitespace-nowrap shrink-0"
          >
            <CalendarPlus className="w-4 h-4" />
            Download .ics Calendar
          </button>
        </div>

        <div className="space-y-4">
          {renderItineraryDay(
            1,
            groupedItinerary.day1,
            groupedItinerary.day1[0]?.date ?? '2026-11-18'
          )}
          {renderItineraryDay(
            2,
            groupedItinerary.day2,
            groupedItinerary.day2[0]?.date ?? '2026-11-19'
          )}
        </div>
      </section>

      {/* 2. Top 3 Networking Matches */}
      <section id="networking-section" className="space-y-4 scroll-mt-20">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
              Top 3 Speaker Networking Matches
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              High-leverage introductions tailored to your query and profile, with copy-ready outreach notes.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {result.networkingMatches.map((match, idx) => {
            const isCopied = copiedIndex === idx;
            return (
              <div
                key={`${match.sessionId}-${match.speaker}`}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-mono font-medium text-indigo-700 tabular-nums">
                      <UserCheck className="w-3.5 h-3.5" />
                      Match 0{idx + 1}
                    </span>
                    <span className="font-mono tabular-nums text-slate-400">{match.sessionId}</span>
                  </div>

                  <h3 className="text-base font-semibold text-slate-900 mt-2">
                    {match.speaker}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">{match.speakerRole}</p>

                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                    <div className="font-medium text-slate-700 line-clamp-2">
                      {match.sessionTitle}
                    </div>
                    <div className="font-mono text-[11px] tabular-nums text-slate-500">
                      {match.meetingWindow} · {match.room}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                    {match.whyConnect}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-700">Draft Intro Message</span>
                    <button
                      type="button"
                      onClick={() => handleCopyIntro(idx, match.introMessage)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Intro</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 leading-relaxed select-all">
                    {match.introMessage}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Top 10 RAG Retrieved Sessions with Similarity Scores */}
      <section id="rag-section" className="space-y-4 scroll-mt-20">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
              Top 10 Semantic RAG Retrieval Results
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Ranked from <span className="tabular-nums font-medium text-slate-700">{result.pipelineStats.totalIndexedSessions}</span> sessions using{' '}
              <span className="font-mono text-xs text-slate-700">{result.pipelineStats.embeddingModel}</span> cosine similarity.
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-3 px-4 w-16">Rank</th>
                  <th className="py-3 px-4 w-36">Cosine Score</th>
                  <th className="py-3 px-4">Session & Speaker</th>
                  <th className="py-3 px-4 w-44">Schedule Slot</th>
                  <th className="py-3 px-4 w-48">Itinerary Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {result.retrievedSessions.map((session) => {
                  const pct = Math.max(0, Math.min(100, session.similarityScore * 100));
                  return (
                    <tr key={session.id} className="hover:bg-slate-50/70 transition-colors align-top">
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                        #{String(session.rank).padStart(2, '0')}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {session.similarityScore.toFixed(4)}
                          <span className="text-slate-400 font-normal ml-1.5">
                            ({pct.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="mt-1.5 w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-600 rounded-full"
                            style={{ width: `${Math.max(8, pct)}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-4 min-w-[260px]">
                        <div className="text-xs font-medium text-indigo-700">
                          {session.track}
                          <span className="text-slate-300 mx-1.5">·</span>
                          <span className="font-mono text-slate-400">{session.id}</span>
                        </div>
                        <div className="font-medium text-slate-900 mt-0.5 leading-snug">
                          {session.title}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {session.speaker} — {session.speakerRole}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-mono text-xs text-slate-800 tabular-nums">
                          Day {session.day} · {session.startTime}–{session.endTime}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">{session.room}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        {session.includedInItinerary ? (
                          <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            Scheduled
                          </span>
                        ) : (
                          <span className="text-slate-500 leading-snug block">
                            {session.skipReason || 'Not selected'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
