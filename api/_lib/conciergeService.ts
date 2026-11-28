import crypto from 'node:crypto';
import { GoogleGenAI, Type } from '@google/genai';
import {
  normalizeAndValidateSessions,
  sessionsOverlap,
  timeToMinutes,
  type ConciergeResponse,
  type ConferenceSession,
  type ItineraryItem,
  type NetworkingMatch,
  type RetrievedSession,
} from '../../src/shared/conferenceData.ts';

const EMBEDDING_MODEL = 'gemini-embedding-001';
const GENERATOR_MODEL = 'gemini-4-hydrogen';
const MAX_EMBEDDING_CACHE_SIZE = 1000;

// In-memory vector cache keyed by SHA-256 hash of canonical session text
const embeddingCache = new Map<string, number[]>();

export interface ApiRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string | string[]) => void;
}

export class HttpError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

function hashText(text: string): string {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function buildSessionDocument(s: ConferenceSession): string {
  return [
    `Title: ${s.title}`,
    `Track: ${s.track}`,
    `Schedule: Day ${s.day} (${s.date}) ${s.startTime}-${s.endTime} IST`,
    `Room: ${s.room}`,
    `Speaker: ${s.speaker} — ${s.speakerRole}`,
    `Speaker Bio: ${s.speakerBio}`,
    `Abstract: ${s.abstract}`,
  ].join('\n');
}

function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (denom === 0) return 0;
  return dot / denom;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new HttpError(
      500,
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in environment secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function embedSessionsWithCache(
  ai: GoogleGenAI,
  sessions: ConferenceSession[]
): Promise<Map<string, number[]>> {
  const resultMap = new Map<string, number[]>();
  const missing: { session: ConferenceSession; hash: string; doc: string }[] = [];

  for (const session of sessions) {
    const doc = buildSessionDocument(session);
    const hash = hashText(doc);
    const cached = embeddingCache.get(hash);
    if (cached) {
      resultMap.set(session.id, cached);
    } else {
      missing.push({ session, hash, doc });
    }
  }

  const CHUNK_SIZE = 25;
  for (let i = 0; i < missing.length; i += CHUNK_SIZE) {
    const chunk = missing.slice(i, i + CHUNK_SIZE);
    const response = await ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: chunk.map((c) => c.doc),
    });

    const embeddings = response.embeddings ?? [];
    if (embeddings.length !== chunk.length) {
      throw new Error(
        `Embedding count mismatch: expected ${chunk.length}, received ${embeddings.length}.`
      );
    }

    for (let j = 0; j < chunk.length; j++) {
      const values = embeddings[j]?.values;
      if (!values || values.length === 0) {
        throw new Error(`Empty embedding vector returned for session ${chunk[j].session.id}.`);
      }
      if (embeddingCache.size >= MAX_EMBEDDING_CACHE_SIZE) {
        const oldestKey = embeddingCache.keys().next().value;
        if (oldestKey !== undefined) {
          embeddingCache.delete(oldestKey);
        }
      }
      embeddingCache.set(chunk[j].hash, values);
      resultMap.set(chunk[j].session.id, values);
    }
  }

  return resultMap;
}

async function embedQuery(ai: GoogleGenAI, query: string): Promise<number[]> {
  const response = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: query,
  });
  const values = response.embeddings?.[0]?.values;
  if (!values || values.length === 0) {
    throw new Error('Failed to generate embedding vector for your query.');
  }
  return values;
}

interface GeneratedPlanPayload {
  summary?: string;
  selectedSessions?: Array<{
    sessionId?: string;
    rationale?: string;
  }>;
  networkingMatches?: Array<{
    sessionId?: string;
    whyConnect?: string;
    introMessage?: string;
  }>;
}

function addMinutesToTime(hhmm: string, deltaMinutes: number): string {
  const total = timeToMinutes(hhmm);
  if (total < 0) return hhmm;
  const next = Math.min(23 * 60 + 59, total + deltaMinutes);
  const h = String(Math.floor(next / 60)).padStart(2, '0');
  const m = String(next % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export async function runConciergePipeline(
  rawBody: unknown,
  defaultSessions: ConferenceSession[]
): Promise<ConciergeResponse> {
  let bodyObj: Record<string, unknown> | null = null;
  if (typeof rawBody === 'string') {
    if (Buffer.byteLength(rawBody, 'utf8') > 1024 * 1024) {
      throw new HttpError(413, 'Request body exceeds 1 MB limit.');
    }
    try {
      const parsed: unknown = JSON.parse(rawBody);
      if (parsed && typeof parsed === 'object') {
        bodyObj = parsed as Record<string, unknown>;
      }
    } catch {
      throw new HttpError(400, 'Invalid JSON request body.');
    }
  } else if (rawBody && typeof rawBody === 'object') {
    bodyObj = rawBody as Record<string, unknown>;
  }

  if (!bodyObj) {
    throw new HttpError(400, 'Invalid request body.');
  }

  const query = typeof bodyObj.query === 'string' ? bodyObj.query.trim().slice(0, 1200) : '';
  if (!query) {
    throw new HttpError(400, 'Please enter a natural-language query or focus area.');
  }

  const linkedinBio =
    typeof bodyObj.linkedinBio === 'string' ? bodyObj.linkedinBio.trim().slice(0, 3000) : '';

  let activeSessions: ConferenceSession[] = defaultSessions;
  if (bodyObj.sessions !== undefined && bodyObj.sessions !== null) {
    const validation = normalizeAndValidateSessions(bodyObj.sessions);
    if (!validation.valid) {
      throw new HttpError(400, validation.error || 'Invalid custom sessions dataset.');
    }
    activeSessions = validation.sessions;
  }

  const ai = getGeminiClient();

  const [sessionVectors, queryVector] = await Promise.all([
    embedSessionsWithCache(ai, activeSessions),
    embedQuery(ai, query),
  ]);

  const scored = activeSessions
    .map((session) => {
      const vec = sessionVectors.get(session.id) ?? [];
      const score = cosineSimilarity(queryVector, vec);
      return { session, score };
    })
    .sort((a, b) => b.score - a.score);

  const topK = Math.min(10, scored.length);
  const topRetrievedRaw = scored.slice(0, topK);
  const topSessionById = new Map<
    string,
    { session: ConferenceSession; score: number; rank: number }
  >();
  topRetrievedRaw.forEach((item, idx) => {
    topSessionById.set(item.session.id, {
      session: item.session,
      score: item.score,
      rank: idx + 1,
    });
  });

  const sessionContextForModel = topRetrievedRaw.map((item, idx) => ({
    rank: idx + 1,
    similarityScore: Number(item.score.toFixed(4)),
    id: item.session.id,
    title: item.session.title,
    track: item.session.track,
    day: item.session.day,
    date: item.session.date,
    startTime: item.session.startTime,
    endTime: item.session.endTime,
    room: item.session.room,
    speaker: item.session.speaker,
    speakerRole: item.session.speakerRole,
    speakerBio: item.session.speakerBio,
    abstract: item.session.abstract,
  }));

  const systemInstruction = [
    'You are an expert executive conference concierge for an Indian fintech, AI, and digital public infrastructure summit.',
    'You MUST construct a strictly conflict-free 2-day conference itinerary using ONLY the provided Top 10 retrieved sessions.',
    'Hard constraint: NO two selected sessions on the same day may overlap in time (a.startTime < b.endTime AND b.startTime < a.endTime is strictly forbidden).',
    'Maximize coverage across Day 1 and Day 2 when non-overlapping retrieved sessions exist for both days.',
    'Also select the Top 3 high-leverage networking matches (3 distinct speakers from the provided sessions) tailored to the attendee query and LinkedIn bio.',
    'Write crisp, specific, authentic intro messages (2-3 sentences each) that reference the speaker’s actual topic and the attendee’s background if provided. Avoid hype or clichés.',
  ].join(' ');

  const userPrompt = [
    `Attendee Query: ${query}`,
    linkedinBio
      ? `Attendee LinkedIn Bio / Background:\n${linkedinBio}`
      : 'Attendee LinkedIn Bio / Background: Not provided (tailor networking messages around the attendee query).',
    `\nTop ${topK} Retrieved Conference Sessions (ranked by cosine similarity):\n${JSON.stringify(sessionContextForModel, null, 2)}`,
  ].join('\n\n');

  const generationResponse = await ai.models.generateContent({
    model: GENERATOR_MODEL,
    contents: userPrompt,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.STRING,
            description:
              'A concise 2-sentence executive summary of how this 2-day itinerary aligns with the attendee goals.',
          },
          selectedSessions: {
            type: Type.ARRAY,
            description:
              'Conflict-free list of session IDs chosen from the provided Top 10 sessions. Zero time overlaps allowed on the same day.',
            items: {
              type: Type.OBJECT,
              properties: {
                sessionId: {
                  type: Type.STRING,
                  description: 'Exact session id from the provided Top 10 list.',
                },
                rationale: {
                  type: Type.STRING,
                  description: '1-2 concise sentences explaining why this session fits the attendee.',
                },
              },
              required: ['sessionId', 'rationale'],
            },
          },
          networkingMatches: {
            type: Type.ARRAY,
            description: 'Top 3 distinct speaker networking recommendations from the provided sessions.',
            items: {
              type: Type.OBJECT,
              properties: {
                sessionId: {
                  type: Type.STRING,
                  description: 'Exact session id of the speaker to meet.',
                },
                whyConnect: {
                  type: Type.STRING,
                  description: '1-2 sentences explaining the strategic overlap with the attendee.',
                },
                introMessage: {
                  type: Type.STRING,
                  description:
                    'Ready-to-send LinkedIn/DM outreach message (under 65 words) referencing their session.',
                },
              },
              required: ['sessionId', 'whyConnect', 'introMessage'],
            },
          },
        },
        required: ['summary', 'selectedSessions', 'networkingMatches'],
      },
    },
  });

  let parsedPlan: GeneratedPlanPayload = {};
  try {
    parsedPlan = JSON.parse((generationResponse.text ?? '{}').trim()) as GeneratedPlanPayload;
  } catch {
    throw new Error('Model returned malformed JSON while building itinerary.');
  }

  const candidateSelections = Array.isArray(parsedPlan.selectedSessions)
    ? parsedPlan.selectedSessions
    : [];

  const validCandidates: Array<{
    session: ConferenceSession;
    score: number;
    rationale: string;
  }> = [];
  const seenCandidateIds = new Set<string>();

  for (const pick of candidateSelections) {
    const id = typeof pick.sessionId === 'string' ? pick.sessionId.trim() : '';
    const found = topSessionById.get(id);
    if (found && !seenCandidateIds.has(id)) {
      seenCandidateIds.add(id);
      validCandidates.push({
        session: found.session,
        score: found.score,
        rationale:
          typeof pick.rationale === 'string' && pick.rationale.trim()
            ? pick.rationale.trim()
            : `High semantic relevance (${(found.score * 100).toFixed(1)}%) to your query.`,
      });
    }
  }

  if (validCandidates.length === 0) {
    for (const item of topRetrievedRaw) {
      validCandidates.push({
        session: item.session,
        score: item.score,
        rationale: `Ranked #${topSessionById.get(item.session.id)?.rank ?? 1} in semantic retrieval for your query.`,
      });
    }
  }

  const sortedForConflictCheck = [...validCandidates].sort((a, b) => b.score - a.score);
  const acceptedItinerary: ItineraryItem[] = [];
  const conflictReasons = new Map<string, string>();
  let conflictsResolved = 0;

  for (const candidate of sortedForConflictCheck) {
    const overlapping = acceptedItinerary.find((existing) =>
      sessionsOverlap(existing, candidate.session)
    );
    if (overlapping) {
      conflictsResolved++;
      conflictReasons.set(
        candidate.session.id,
        `Overlaps with ${overlapping.sessionId} (${overlapping.startTime}–${overlapping.endTime})`
      );
      continue;
    }
    acceptedItinerary.push({
      sessionId: candidate.session.id,
      day: candidate.session.day,
      date: candidate.session.date,
      startTime: candidate.session.startTime,
      endTime: candidate.session.endTime,
      title: candidate.session.title,
      track: candidate.session.track,
      room: candidate.session.room,
      speaker: candidate.session.speaker,
      speakerRole: candidate.session.speakerRole,
      similarityScore: candidate.score,
      rationale: candidate.rationale,
    });
  }

  acceptedItinerary.sort((a, b) => {
    if (a.day !== b.day) return a.day - b.day;
    return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
  });

  const scheduledIds = new Set(acceptedItinerary.map((i) => i.sessionId));

  const retrievedSessions: RetrievedSession[] = topRetrievedRaw.map((item, index) => {
    const isIncluded = scheduledIds.has(item.session.id);
    let skipReason: string | undefined;
    if (!isIncluded) {
      const overlapTarget = acceptedItinerary.find((scheduled) =>
        sessionsOverlap(scheduled, item.session)
      );
      if (conflictReasons.has(item.session.id)) {
        skipReason = conflictReasons.get(item.session.id);
      } else if (overlapTarget) {
        skipReason = `Time overlap with ${overlapTarget.sessionId} (${overlapTarget.startTime}–${overlapTarget.endTime})`;
      } else {
        skipReason = 'Held as alternate';
      }
    }
    return {
      ...item.session,
      rank: index + 1,
      similarityScore: item.score,
      includedInItinerary: isIncluded,
      skipReason,
    };
  });

  const rawMatches = Array.isArray(parsedPlan.networkingMatches)
    ? parsedPlan.networkingMatches
    : [];
  const networkingMatches: NetworkingMatch[] = [];
  const seenSpeakers = new Set<string>();
  const allSessionsById = new Map(activeSessions.map((s) => [s.id, s]));

  for (const match of rawMatches) {
    if (networkingMatches.length >= 3) break;
    const id = typeof match.sessionId === 'string' ? match.sessionId.trim() : '';
    const session = topSessionById.get(id)?.session ?? allSessionsById.get(id);
    if (!session) continue;
    if (seenSpeakers.has(session.speaker)) continue;
    seenSpeakers.add(session.speaker);

    networkingMatches.push({
      speaker: session.speaker,
      speakerRole: session.speakerRole,
      sessionId: session.id,
      sessionTitle: session.title,
      meetingWindow: `Day ${session.day} · ${session.endTime}–${addMinutesToTime(session.endTime, 15)} IST (post-session)`,
      room: session.room,
      whyConnect:
        typeof match.whyConnect === 'string' && match.whyConnect.trim()
          ? match.whyConnect.trim()
          : `Leads "${session.title}" in the ${session.track} track.`,
      introMessage:
        typeof match.introMessage === 'string' && match.introMessage.trim()
          ? match.introMessage.trim()
          : `Hi ${session.speaker.split(' ')[0]}, looking forward to your FinStack session on "${session.title}". Would love to connect briefly right after at ${session.room} to compare notes.`,
    });
  }

  for (const item of topRetrievedRaw) {
    if (networkingMatches.length >= 3) break;
    const s = item.session;
    if (seenSpeakers.has(s.speaker)) continue;
    seenSpeakers.add(s.speaker);
    networkingMatches.push({
      speaker: s.speaker,
      speakerRole: s.speakerRole,
      sessionId: s.id,
      sessionTitle: s.title,
      meetingWindow: `Day ${s.day} · ${s.endTime}–${addMinutesToTime(s.endTime, 15)} IST (post-session)`,
      room: s.room,
      whyConnect: `High topical overlap (${(item.score * 100).toFixed(1)}% match) on ${s.track}.`,
      introMessage: `Hi ${s.speaker.split(' ')[0]}, I'm attending your session "${s.title}" on Day ${s.day}. Would welcome a quick 5-minute chat afterwards near ${s.room}.`,
    });
  }

  return {
    query,
    retrievedSessions,
    itinerary: acceptedItinerary,
    networkingMatches,
    summary:
      typeof parsedPlan.summary === 'string' && parsedPlan.summary.trim()
        ? parsedPlan.summary.trim()
        : `Built a conflict-free ${acceptedItinerary.length}-session itinerary across Day 1 and Day 2 from the top ${topK} semantically matched sessions.`,
    pipelineStats: {
      embeddingModel: EMBEDDING_MODEL,
      generatorModel: GENERATOR_MODEL,
      totalIndexedSessions: activeSessions.length,
      retrievedCount: retrievedSessions.length,
      scheduledCount: acceptedItinerary.length,
      conflictsResolved,
      zeroConflictsVerified: true,
    },
  };
}
