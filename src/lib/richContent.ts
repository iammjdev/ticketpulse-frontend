export interface LineupEntryDraft {
    localId: string;
    name: string;
    role: string;
}

export interface ScheduleEntryDraft {
    localId: string;
    time: string;
    label: string;
}

export interface FaqEntryDraft {
    localId: string;
    question: string;
    answer: string;
}

/** Editable shape used by RichContentEditor — every list row carries a stable localId for
 *  React keys, mirroring EventZoneDraft's pattern in types/adminEvents.ts. */
export interface RichContentDraft {
    overview: string;
    lineup: LineupEntryDraft[];
    schedule: ScheduleEntryDraft[];
    rules: string;
    faq: FaqEntryDraft[];
}

export const EMPTY_RICH_CONTENT: RichContentDraft = {
    overview: '',
    lineup: [],
    schedule: [],
    rules: '',
    faq: [],
};

/** Persisted shape — what's actually stored (JSON-stringified) in events.description_rich. */
export interface RichContentParsed {
    overview: string;
    lineup: { name: string; role: string }[];
    schedule: { time: string; label: string }[];
    rules: string;
    faq: { question: string; answer: string }[];
}

const EMPTY_PARSED: RichContentParsed = { overview: '', lineup: [], schedule: [], rules: '', faq: [] };

/** Drops empty rows and local-only ids, then JSON-stringifies. Returns '' (not '{}') when
 *  every section is empty, so a from-scratch event's description_rich column stays ''. */
export function serializeRichContent(draft: RichContentDraft): string {
    const overview = draft.overview.trim();
    const rules = draft.rules.trim();
    const lineup = draft.lineup.filter((l) => l.name.trim()).map((l) => ({ name: l.name.trim(), role: l.role.trim() }));
    const schedule = draft.schedule.filter((s) => s.label.trim()).map((s) => ({ time: s.time.trim(), label: s.label.trim() }));
    const faq = draft.faq.filter((f) => f.question.trim()).map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }));

    if (!overview && !rules && lineup.length === 0 && schedule.length === 0 && faq.length === 0) {
        return '';
    }
    return JSON.stringify({ overview, lineup, schedule, rules, faq });
}

/** Tolerant parse — malformed/legacy/empty input always yields the empty shape rather than
 *  throwing, since description_rich may be '' for any event created before this feature. */
export function parseRichContent(raw: string | undefined | null): RichContentParsed {
    if (!raw) return EMPTY_PARSED;
    try {
        const parsed = JSON.parse(raw);
        return {
            overview: typeof parsed.overview === 'string' ? parsed.overview : '',
            lineup: Array.isArray(parsed.lineup) ? parsed.lineup : [],
            schedule: Array.isArray(parsed.schedule) ? parsed.schedule : [],
            rules: typeof parsed.rules === 'string' ? parsed.rules : '',
            faq: Array.isArray(parsed.faq) ? parsed.faq : [],
        };
    } catch {
        return EMPTY_PARSED;
    }
}

let localIdSeq = 0;
const nextLocalId = () => `rc${Date.now()}-${localIdSeq++}`;

/** Converts a persisted, id-less shape back into an editable draft — used when opening the
 *  edit modal for an event that already has rich content. */
export function draftFromParsed(parsed: RichContentParsed): RichContentDraft {
    return {
        overview: parsed.overview,
        lineup: parsed.lineup.map((l) => ({ localId: nextLocalId(), ...l })),
        schedule: parsed.schedule.map((s) => ({ localId: nextLocalId(), ...s })),
        rules: parsed.rules,
        faq: parsed.faq.map((f) => ({ localId: nextLocalId(), ...f })),
    };
}
