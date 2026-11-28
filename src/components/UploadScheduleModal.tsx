import React, { useEffect, useRef, useState } from 'react';
import { Upload, X, FileJson, RotateCcw, Download, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  normalizeAndValidateSessions,
  type ConferenceSession,
} from '../shared/conferenceData.ts';

interface UploadScheduleModalProps {
  isOpen: boolean;
  isCustomActive: boolean;
  currentCount: number;
  onClose: () => void;
  onApplySchedule: (sessions: ConferenceSession[], sourceName: string) => void;
  onResetDefault: () => void;
}

const SAMPLE_JSON_TEMPLATE = [
  {
    id: 'CUSTOM-01',
    title: 'Agentic Payment Gateways & RBI Tokenization Architecture',
    track: 'Agentic AI',
    day: 1,
    date: '2026-11-18',
    startTime: '09:30',
    endTime: '10:15',
    room: 'Hall B',
    speaker: 'Aditi Rao',
    speakerRole: 'VP Platform Engineering, FinScale',
    speakerBio: 'Leads real-time payment routing and card-on-file tokenization systems.',
    abstract:
      'Architecting compliant autonomous payment orchestration workflows under RBI tokenization mandates.',
  },
  {
    id: 'CUSTOM-02',
    title: 'DPDP Act Implementation for Financial Data Fiduciaries',
    track: 'RegTech & DPDP',
    day: 2,
    date: '2026-11-19',
    startTime: '11:00',
    endTime: '11:45',
    room: 'Policy Studio',
    speaker: 'Vikram Menon',
    speakerRole: 'Chief Privacy Officer, PayAxis',
    speakerBio: 'Advises NBFCs and payment aggregators on privacy engineering.',
    abstract:
      'Building itemised consent managers and verifiable deletion pipelines for customer financial records.',
  },
];

export const UploadScheduleModal: React.FC<UploadScheduleModalProps> = ({
  isOpen,
  isCustomActive,
  currentCount,
  onClose,
  onApplySchedule,
  onResetDefault,
}) => {
  const [jsonText, setJsonText] = useState('');
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [previewSessions, setPreviewSessions] = useState<ConferenceSession[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validateText = (text: string, sourceLabel = 'Pasted JSON') => {
    setError(null);
    setPreviewSessions(null);
    if (!text.trim()) return;
    try {
      const parsed: unknown = JSON.parse(text);
      const result = normalizeAndValidateSessions(parsed);
      if (!result.valid) {
        setError(result.error || 'Invalid schedule JSON format.');
        return;
      }
      setPreviewSessions(result.sessions);
      if (sourceLabel) setFileName(sourceLabel);
    } catch (err) {
      setError(err instanceof Error ? `JSON parse error: ${err.message}` : 'Invalid JSON syntax.');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setError('File exceeds 1 MB limit.');
      return;
    }
    const text = await file.text();
    setJsonText(text);
    validateText(text, file.name);
  };

  const handleDownloadSample = () => {
    const blob = new Blob([JSON.stringify(SAMPLE_JSON_TEMPLATE, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample-conference-schedule.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleApply = () => {
    if (!previewSessions || previewSessions.length === 0) return;
    onApplySchedule(previewSessions, fileName || 'Custom JSON');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="upload-modal-title" className="text-lg font-semibold text-slate-900">
              Custom Conference Schedule JSON
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Currently indexing <span className="tabular-nums font-medium text-slate-700">{currentCount}</span> sessions
              {isCustomActive ? ' from custom upload' : ' from built-in FinStack India dataset'}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Upload className="w-4 h-4 text-slate-600" />
                Choose JSON File
              </button>
              <button
                type="button"
                onClick={handleDownloadSample}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-indigo-700 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                Sample Schema
              </button>
            </div>

            {isCustomActive && (
              <button
                type="button"
                onClick={() => {
                  onResetDefault();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                Restore Built-in 25 Sessions
              </button>
            )}
          </div>

          <div>
            <label htmlFor="schedule-json-input" className="block text-xs font-medium text-slate-600 mb-1.5">
              Paste JSON array of sessions (fields: title, track, day [1|2], startTime, endTime, room, speaker, speakerBio, abstract)
            </label>
            <textarea
              id="schedule-json-input"
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                validateText(e.target.value, 'Pasted JSON');
              }}
              rows={9}
              placeholder='[{"id":"S01","title":"...","track":"Agentic AI","day":1,"startTime":"09:30","endTime":"10:15","room":"Hall A","speaker":"...","speakerRole":"...","speakerBio":"...","abstract":"..."}]'
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-colors"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg border border-red-200 bg-red-50 text-sm text-red-800">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {previewSessions && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg border border-emerald-200 bg-emerald-50 text-sm text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">
                  Validated <span className="tabular-nums">{previewSessions.length}</span> sessions from {fileName}
                </p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Tracks: {Array.from(new Set(previewSessions.map((s) => s.track))).join(' · ')}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-200/60 transition-colors whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!previewSessions}
            onClick={handleApply}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-700 rounded-lg hover:bg-indigo-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <FileJson className="w-4 h-4" />
            Index Custom Schedule
          </button>
        </div>
      </div>
    </div>
  );
};
