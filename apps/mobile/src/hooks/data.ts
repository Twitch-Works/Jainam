import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import type {
  ActiveJourney,
  AskJainamCheckin,
  AskJainamOpenerResult,
  Avashyaka,
  BhajanDetail,
  BhajanSummary,
  CalendarEvent,
  ChatHistoryPage,
  ChatMessage,
  CompleteJourneyDayResult,
  ConsistencyPoint,
  JainSthanak,
  Journey,
  JourneyDayContent,
  JourneyDetail,
  KundliData,
  LibraryContent,
  Me,
  MeditationSound,
  PratikramanLength,
  PratikramanProgress,
  PratikramanStep,
  PratikramanType,
  PratikramanTypeId,
  RecordPracticeResult,
  RecordPracticeSessionInput,
  SadhanaPractice,
  ThoughtOfTheDay,
  TodaysSignificance,
  UpdatePreferencesInput,
  UpdateProfileInput,
  UserPreferences,
  UserStats,
} from "@jainam/shared";
import { api } from "@/lib/api";

// ── User ───────────────────────────────────────────────────────────────────
export const useMe = () => useQuery({ queryKey: ["me"], queryFn: () => api.get<Me>("/api/me") });

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => api.patch<Me>("/api/me", input),
    onSuccess: (me) => qc.setQueryData(["me"], me),
  });
}

export const useInsights = () =>
  useQuery({
    queryKey: ["insights"],
    queryFn: () => api.get<{ stats: UserStats; consistency: ConsistencyPoint[] }>("/api/insights"),
  });

// ── Preferences (synced app state that should survive a restart) ────────────
export const usePreferences = () =>
  useQuery({
    queryKey: ["preferences"],
    queryFn: () => api.get<{ preferences: UserPreferences }>("/api/me/preferences"),
    staleTime: 5 * 60_000,
  });

export function useSavePreferences() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: UpdatePreferencesInput) =>
      api.put<{ preferences: UserPreferences }>("/api/me/preferences", patch),
    onSuccess: (data) => qc.setQueryData(["preferences"], data),
  });
}

/** Log a completed practice session — updates stats / consistency / XP server-side. */
export function useRecordPractice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: RecordPracticeSessionInput) =>
      api.post<RecordPracticeResult>("/api/practice/sessions", input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["me"] });
      qc.invalidateQueries({ queryKey: ["insights"] });
    },
  });
}

// ── Sadhana ────────────────────────────────────────────────────────────────
export const useSadhana = (lang: "hi" | "en") =>
  useQuery({
    queryKey: ["sadhana", lang],
    queryFn: () =>
      api.get<{ practices: SadhanaPractice[]; suggested: SadhanaPractice | null }>(
        `/api/sadhana?lang=${lang}`,
      ),
  });

export const useMeditationSounds = () =>
  useQuery({
    queryKey: ["meditate", "sounds"],
    queryFn: () => api.get<{ sounds: MeditationSound[] }>("/api/meditate/sounds"),
    staleTime: 10 * 60_000,
  });

// ── Journeys ───────────────────────────────────────────────────────────────
export const useJourneys = () =>
  useQuery({
    queryKey: ["journeys"],
    queryFn: () => api.get<{ journeys: Journey[] }>("/api/journeys"),
    staleTime: 10 * 60_000,
  });

export const useJourney = (slug: string) =>
  useQuery({
    queryKey: ["journeys", slug],
    queryFn: () => api.get<JourneyDetail>(`/api/journeys/${slug}`),
    enabled: slug.length > 0,
    staleTime: 10 * 60_000,
  });

export const useJourneyDay = (slug: string, day: number) =>
  useQuery({
    queryKey: ["journeys", slug, "days", day],
    queryFn: () => api.get<JourneyDayContent>(`/api/journeys/${slug}/days/${day}`),
    enabled: slug.length > 0 && Number.isInteger(day) && day > 0,
  });

/** The user's most recently started, not-yet-completed journey — feeds Today's hero. */
export const useActiveJourney = () =>
  useQuery({
    queryKey: ["journeys", "active"],
    queryFn: () => api.get<{ active: ActiveJourney | null }>("/api/journeys/active"),
  });

export function useStartJourney() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (slug: string) => api.post<{ active: ActiveJourney }>(`/api/journeys/${slug}/start`),
    onSuccess: (data) => qc.setQueryData(["journeys", "active"], data),
  });
}

export function useCompleteJourneyDay(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ day, reflection }: { day: number; reflection: string }) =>
      api.post<CompleteJourneyDayResult>(`/api/journeys/${slug}/days/${day}/complete`, { reflection }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["journeys", "active"] });
      qc.invalidateQueries({ queryKey: ["journeys", slug] });
    },
  });
}

// ── Bhajans ────────────────────────────────────────────────────────────────
export const useBhajans = () =>
  useQuery({
    queryKey: ["bhajans"],
    queryFn: () => api.get<{ bhajans: BhajanSummary[] }>("/api/bhajans"),
    staleTime: 10 * 60_000,
  });

export const useBhajan = (number: number) =>
  useQuery({
    queryKey: ["bhajans", number],
    queryFn: () => api.get<BhajanDetail>(`/api/bhajans/${number}`),
    enabled: Number.isInteger(number) && number > 0,
    // The audio URL is a signed link valid ~6h; no need to refetch aggressively.
    staleTime: 60 * 60_000,
  });

// ── Wisdom ─────────────────────────────────────────────────────────────────
export const useThoughtOfTheDay = () =>
  useQuery({ queryKey: ["wisdom", "thought"], queryFn: () => api.get<ThoughtOfTheDay>("/api/wisdom/thought") });

export const useLibrary = () =>
  useQuery({ queryKey: ["wisdom", "library"], queryFn: () => api.get<LibraryContent>("/api/wisdom/library") });

// ── Kundli / Calendar ──────────────────────────────────────────────────────
export const useKundli = () =>
  useQuery({ queryKey: ["kundli"], queryFn: () => api.get<KundliData>("/api/kundli") });

export const useCalendar = () =>
  useQuery({
    queryKey: ["calendar"],
    queryFn: () => api.get<{ events: CalendarEvent[] }>("/api/calendar"),
  });

/** Device-local YYYY-MM-DD — "today" per the seeker's own clock, not UTC. */
function localDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Today's Jain-calendar occasion, or a "living today" tip if there isn't
 * one — computed fresh (via the AI providers) as soon as this is called, by
 * date, so it picks up automatically if the local day rolls over mid-session.
 */
export const useTodaysSignificance = () => {
  const date = localDateString();
  return useQuery({
    queryKey: ["calendar", "today", date],
    queryFn: () => api.get<TodaysSignificance>(`/api/calendar/today?date=${date}`),
    staleTime: 30 * 60_000,
  });
};

// ── Jain Sthanak Locator ─────────────────────────────────────────────────
/** `coords` omitted → seeded order, no distance. Given → nearest-first with `distanceKm`. */
export const useSthanaks = (coords: { lat: number; lng: number } | null) =>
  useQuery({
    queryKey: ["sthanaks", coords?.lat, coords?.lng],
    queryFn: () =>
      api.get<{ sthanaks: JainSthanak[] }>(
        coords ? `/api/sthanaks?lat=${coords.lat}&lng=${coords.lng}` : "/api/sthanaks",
      ),
    staleTime: 10 * 60_000,
  });

// ── Pratikramaṇa ───────────────────────────────────────────────────────────
export const usePratikramanTypes = () =>
  useQuery({
    queryKey: ["pratikraman", "types"],
    queryFn: () => api.get<{ types: PratikramanType[] }>("/api/pratikraman/types"),
  });

export const usePratikramanAvashyaka = () =>
  useQuery({
    queryKey: ["pratikraman", "avashyaka"],
    queryFn: () => api.get<{ avashyaka: Avashyaka[] }>("/api/pratikraman/avashyaka"),
  });

export const usePratikramanSteps = (
  type: PratikramanTypeId,
  length: PratikramanLength,
  lang: "hi" | "en",
) =>
  useQuery({
    queryKey: ["pratikraman", "steps", type, length, lang],
    queryFn: () =>
      api.get<{ steps: PratikramanStep[] }>(
        `/api/pratikraman/steps?type=${type}&length=${length}&lang=${lang}`,
      ),
  });

export const usePratikramanProgress = () =>
  useQuery({
    queryKey: ["pratikraman", "progress"],
    queryFn: () => api.get<{ progress: PratikramanProgress[] }>("/api/pratikraman/progress"),
  });

export function useSavePratikramanProgress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: PratikramanProgress) => api.put("/api/pratikraman/progress", input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pratikraman", "progress"] }),
  });
}

export const usePratikramanGoal = () =>
  useQuery({
    queryKey: ["pratikraman", "goal"],
    queryFn: () => api.get<{ goal: string }>("/api/pratikraman/goal"),
  });

export function useSavePratikramanGoal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (goal: string) => api.put<{ goal: string }>("/api/pratikraman/goal", { goal }),
    onSuccess: (data) => qc.setQueryData(["pratikraman", "goal"], data),
  });
}

// ── Ask Jainam ─────────────────────────────────────────────────────────────

/** The day's proactive companion prompt, if there's something concrete to say. */
export const useAskJainamCheckin = () =>
  useQuery({
    queryKey: ["ask-jainam", "checkin"],
    queryFn: () => api.get<AskJainamCheckin>("/api/ask-jainam/checkin"),
    staleTime: 30 * 60_000,
  });

const CHAT_KEY = ["ask-jainam", "messages"] as const;
const CHAT_PAGE_SIZE = 10;

/**
 * Ask Jainam history, paged newest-first. One page (10) loads on open; older
 * pages are pulled via `fetchNextPage()` as the user scrolls up. Flatten with
 * `data.pages.flatMap((p) => p.messages)` — the result is newest → oldest,
 * ready for an inverted list.
 */
export const useChatMessages = () =>
  useInfiniteQuery({
    queryKey: CHAT_KEY,
    queryFn: ({ pageParam }) =>
      api.get<ChatHistoryPage>(
        `/api/ask-jainam/messages?limit=${CHAT_PAGE_SIZE}` +
          (pageParam ? `&before=${encodeURIComponent(pageParam)}` : ""),
      ),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => (last.hasMore ? last.nextCursor : undefined),
  });

type ChatData = InfiniteData<ChatHistoryPage, string | null>;

/** Prepend messages to the newest (first) page, creating the page if needed. */
function prependToFirstPage(data: ChatData | undefined, msgs: ChatMessage[]): ChatData {
  if (!data || data.pages.length === 0) {
    return { pageParams: [null], pages: [{ messages: msgs, hasMore: false, nextCursor: null }] };
  }
  const [first, ...rest] = data.pages;
  return { ...data, pages: [{ ...first, messages: [...msgs, ...first.messages] }, ...rest] };
}

export function useSendChatMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (text: string) =>
      api.post<{ userMessage: ChatMessage | null; guruMessage: ChatMessage | null }>(
        "/api/ask-jainam/messages",
        { text },
      ),
    // Show the user's message immediately, before the guru reply comes back.
    onMutate: async (text: string) => {
      await qc.cancelQueries({ queryKey: CHAT_KEY });
      const prev = qc.getQueryData<ChatData>(CHAT_KEY);
      const optimisticId = `pending:${Date.now()}`;
      const optimistic: ChatMessage = {
        id: optimisticId,
        role: "user",
        text,
        createdAt: new Date().toISOString(),
      };
      qc.setQueryData<ChatData>(CHAT_KEY, (curr) => prependToFirstPage(curr, [optimistic]));
      return { prev, optimisticId };
    },
    onSuccess: (res, _text, ctx) => {
      const real = [res.guruMessage, res.userMessage].filter((m): m is ChatMessage => m !== null);
      qc.setQueryData<ChatData>(CHAT_KEY, (curr) => {
        if (!curr) return curr;
        // Swap the optimistic bubble for the persisted user + guru messages.
        const pruned: ChatData = {
          ...curr,
          pages: curr.pages.map((p) => ({
            ...p,
            messages: p.messages.filter((m) => m.id !== ctx?.optimisticId),
          })),
        };
        return prependToFirstPage(pruned, real);
      });
    },
    onError: (_err, _text, ctx) => {
      // Roll back the optimistic bubble.
      qc.setQueryData<ChatData>(CHAT_KEY, (curr) => {
        if (!curr) return ctx?.prev;
        return {
          ...curr,
          pages: curr.pages.map((p) => ({
            ...p,
            messages: p.messages.filter((m) => m.id !== ctx?.optimisticId),
          })),
        };
      });
    },
  });
}

/**
 * Ask the guru to proactively open today's conversation (a returning seeker,
 * companion mode — PLAN.md §4.2 addendum). Server-side no-ops (returns
 * `opener: null`) for a brand-new user or one who's already chatted today, so
 * this is safe to call unconditionally once history has loaded. Call it only
 * after `useChatMessages()` has data, so the prepend below has a real cache
 * to prepend onto rather than fabricating a bogus first page.
 */
export function useRequestAskJainamOpener() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<AskJainamOpenerResult>("/api/ask-jainam/opener"),
    onSuccess: (res) => {
      if (!res.opener) return;
      const opener = res.opener;
      qc.setQueryData<ChatData>(CHAT_KEY, (curr) => prependToFirstPage(curr, [opener]));
    },
  });
}
