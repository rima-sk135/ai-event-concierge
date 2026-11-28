import React, { useState } from 'react';
import { CalendarCheck2, Upload } from 'lucide-react';
import {
  BUILT_IN_SESSIONS,
  DEFAULT_CONFERENCE_META,
  type ConciergeResponse,
  type ConferenceSession,
} from './shared/conferenceData.ts';
import { ConciergeResults } from './components/ConciergeResults.tsx';
import { ScheduleExplorer } from './components/ScheduleExplorer.tsx';
import { UploadScheduleModal } from './components/UploadScheduleModal.tsx';

type ActiveView = 'workspace' | 'schedule';

const SAMPLE_LINKEDIN_BIO =
  'VP of Platform Engineering at a Bengaluru B2B payments & lending fintech processing 45M monthly UPI transactions. Leading a 35-person team building Account Aggregator underwriting pipelines, multi-agent dispute automation, and DPDP Act compliance architecture.';

const QUICK_QUERIES = [
  'Agentic AI workflows in UPI, MSME underwriting, and DPDP compliance',
  'Zero-trust API security, mule account detection, and CERT-In readiness',
  'Cross-border UPI corridors, ONDC financial services, and CBDC pilots',
];

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('workspace');
  const [sessions, setSessions] = useState<ConferenceSession[]>(BUILT_IN_SESSIONS);
  const [isCustomSchedule, setIsCustomSchedule] = useState(false);
  const [customSourceName, setCustomSourceName] = useState<string>('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [query, setQuery] = useState('');
  const [linkedinBio, setLinkedinBio] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ConciergeResponse | null>(null);

  const runConcierge = async (
    overrideQuery?: string,
    overrideSessions?: ConferenceSession[],
    useCustomFlag?: boolean
  ) => {
    const activeQuery = (overrideQuery ?? query).trim();
    if (!activeQuery) {
      setError('Please describe what topics, tracks, or speakers you want to prioritize.');
      return;
    }

    const dataset = overrideSessions ?? sessions;
    const sendingCustom = useCustomFlag ?? isCustomSchedule;

    setActiveView('workspace');
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: activeQuery,
          linkedinBio: linkedinBio.trim(),
          sessions: sendingCustom ? dataset : undefined,
        }),
      });

      const data = (await response.json()) as ConciergeResponse & { error?: string };
      if (!response.ok) {
        throw new Error(data.error || `Request failed with status ${response.status}`);
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the concierge service. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runConcierge();
  };

  const handleNavSection = (sectionId: string) => {
    setActiveView('workspace');
    window.requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const handleApplyCustomSchedule = (
    customSessions: ConferenceSession[],
    sourceName: string
  ) => {
    setSessions(customSessions);
    setIsCustomSchedule(true);
    setCustomSourceName(sourceName);
    setResult(null);
    setError(null);
  };

  const handleResetDefaultSchedule = () => {
    setSessions(BUILT_IN_SESSIONS);
    setIsCustomSchedule(false);
    setCustomSourceName('');
    setResult(null);
    setError(null);
  };

  const handleUseSessionAsQuery = (session: ConferenceSession) => {
    const focusedQuery = `Focus on "${session.title}" (${session.track}) and related sessions across Day 1 and Day 2.`;
    setQuery(focusedQuery);
    void runConcierge(focusedQuery);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('workspace')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left"
          >
            FinStack Concierge
          </button>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveView('workspace')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeView === 'workspace'
                  ? 'border-indigo-700 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Workspace
            </button>
            <button
              type="button"
              onClick={() => handleNavSection('itinerary-section')}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors"
            >
              Itinerary
            </button>
            <button
              type="button"
              onClick={() => handleNavSection('networking-section')}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors"
            >
              Networking
            </button>
            <button
              type="button"
              onClick={() => setActiveView('schedule')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeView === 'schedule'
                  ? 'border-indigo-700 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Schedule ({sessions.length})
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5 text-slate-600" />
              Upload Schedule
            </button>
          </div>
        </div>

        {/* Mobile view switcher (within 15% mobile sticky cap) */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-2 bg-white">
          <button
            type="button"
            onClick={() => setActiveView('workspace')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
              activeView === 'workspace'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Concierge
          </button>
          <button
            type="button"
            onClick={() => setActiveView('schedule')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
              activeView === 'schedule'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Schedule ({sessions.length})
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {activeView === 'schedule' ? (
          <ScheduleExplorer
            sessions={sessions}
            onUseSessionAsQuery={handleUseSessionAsQuery}
          />
        ) : (
          <div className="flex flex-col lg:flex-row items-start gap-8">
            {/* Left Concierge Control Rail */}
            <aside className="w-full lg:w-[380px] xl:w-[400px] shrink-0 lg:sticky lg:top-24 space-y-5">
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="border-b border-slate-100 pb-4">
                  <p className="text-xs font-medium text-indigo-700">
                    {isCustomSchedule ? `Custom Schedule · ${customSourceName}` : DEFAULT_CONFERENCE_META.name}
                  </p>
                  <h1 className="text-lg font-semibold text-slate-900 mt-1 tracking-tight">
                    AI Event Concierge
                  </h1>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1.5">
                    <span className="font-mono tabular-nums text-slate-700">
                      {sessions.length} sessions
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>2 Days</span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => setActiveView('schedule')}
                      className="text-indigo-700 hover:text-indigo-900 font-medium"
                    >
                      Browse directory
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="concierge-query"
                      className="block text-xs font-semibold text-slate-800 mb-1.5"
                    >
                      What do you want out of the conference?
                    </label>
                    <textarea
                      id="concierge-query"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      rows={4}
                      placeholder="e.g., Agentic AI workflows in UPI, DPDP compliance for vector databases, and real-time fraud defense..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-colors"
                    />

                    <div className="mt-2.5 space-y-1.5">
                      <span className="block text-[11px] font-medium text-slate-500">
                        Quick focus presets
                      </span>
                      <div className="flex flex-col gap-1.5">
                        {QUICK_QUERIES.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setQuery(preset)}
                            className="text-left text-xs text-slate-600 hover:text-indigo-800 hover:bg-indigo-50/60 border border-slate-200 rounded-lg px-3 py-1.5 transition-colors line-clamp-1"
                            title={preset}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="linkedin-bio"
                        className="block text-xs font-semibold text-slate-800"
                      >
                        LinkedIn Bio or Role Profile{' '}
                        <span className="font-normal text-slate-400">(Optional)</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setLinkedinBio(linkedinBio ? '' : SAMPLE_LINKEDIN_BIO)
                        }
                        className="text-xs font-medium text-indigo-700 hover:text-indigo-900 whitespace-nowrap shrink-0"
                      >
                        {linkedinBio ? 'Clear bio' : 'Use sample bio'}
                      </button>
                    </div>
                    <textarea
                      id="linkedin-bio"
                      value={linkedinBio}
                      onChange={(e) => setLinkedinBio(e.target.value)}
                      rows={4}
                      placeholder="Paste your role, company focus, or LinkedIn summary to personalize speaker networking matches and intro messages..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-700 rounded-lg hover:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <CalendarCheck2 className="w-4 h-4" />
                    {loading ? 'Building Itinerary...' : 'Build Conflict-Free Itinerary'}
                  </button>
                </form>
              </div>
            </aside>

            {/* Right Results Viewport */}
            <div className="flex-1 min-w-0 w-full">
              <ConciergeResults
                result={result}
                loading={loading}
                error={error}
                conferenceName={
                  isCustomSchedule && customSourceName
                    ? `Custom Schedule (${customSourceName})`
                    : DEFAULT_CONFERENCE_META.name
                }
                onSelectPresetQuery={(presetQuery) => {
                  setQuery(presetQuery);
                  void runConcierge(presetQuery);
                }}
                onRetry={() => void runConcierge()}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            {DEFAULT_CONFERENCE_META.name} · {DEFAULT_CONFERENCE_META.venue}
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveView('schedule')}
              className="hover:text-slate-900 transition-colors"
            >
              Browse All Sessions
            </button>
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(true)}
              className="hover:text-slate-900 transition-colors"
            >
              Upload Custom JSON
            </button>
          </div>
        </div>
      </footer>

      <UploadScheduleModal
        isOpen={isUploadModalOpen}
        isCustomActive={isCustomSchedule}
        currentCount={sessions.length}
        onClose={() => setIsUploadModalOpen(false)}
        onApplySchedule={handleApplyCustomSchedule}
        onResetDefault={handleResetDefaultSchedule}
      />
    </div>
  );
}
