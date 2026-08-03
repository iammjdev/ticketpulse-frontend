'use client';

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Input from '@/components/ui/Input';
import type { RichContentDraft, LineupEntryDraft, ScheduleEntryDraft, FaqEntryDraft } from '@/lib/richContent';

const textareaClass =
    'w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none';
const labelClass = 'block text-xs font-semibold text-ink mb-1.5';
const rowCardClass = 'rounded-xl border border-line bg-surface p-3 grid gap-2 items-end';

interface RichContentEditorProps {
    value: RichContentDraft;
    onChange: (next: RichContentDraft) => void;
}

/** Structured Step 4 / edit-modal builder for an event's optional rich content — overview
 *  copy, lineup, schedule timeline, rules, and FAQ — serialized to JSON by the caller via
 *  lib/richContent's serializeRichContent before it's sent to the API. Every section is
 *  optional; an empty editor serializes back to ''. */
export default function RichContentEditor({ value, onChange }: RichContentEditorProps) {
    const addLineup = () =>
        onChange({ ...value, lineup: [...value.lineup, { localId: `l${Date.now()}`, name: '', role: '' }] });
    const updateLineup = (localId: string, patch: Partial<LineupEntryDraft>) =>
        onChange({ ...value, lineup: value.lineup.map((l) => (l.localId === localId ? { ...l, ...patch } : l)) });
    const removeLineup = (localId: string) => onChange({ ...value, lineup: value.lineup.filter((l) => l.localId !== localId) });

    const addSchedule = () =>
        onChange({ ...value, schedule: [...value.schedule, { localId: `s${Date.now()}`, time: '', label: '' }] });
    const updateSchedule = (localId: string, patch: Partial<ScheduleEntryDraft>) =>
        onChange({ ...value, schedule: value.schedule.map((s) => (s.localId === localId ? { ...s, ...patch } : s)) });
    const removeSchedule = (localId: string) => onChange({ ...value, schedule: value.schedule.filter((s) => s.localId !== localId) });

    const addFaq = () => onChange({ ...value, faq: [...value.faq, { localId: `f${Date.now()}`, question: '', answer: '' }] });
    const updateFaq = (localId: string, patch: Partial<FaqEntryDraft>) =>
        onChange({ ...value, faq: value.faq.map((f) => (f.localId === localId ? { ...f, ...patch } : f)) });
    const removeFaq = (localId: string) => onChange({ ...value, faq: value.faq.filter((f) => f.localId !== localId) });

    return (
        <div className="space-y-6">
            {/* Overview */}
            <div>
                <label className={labelClass}>Overview</label>
                <textarea
                    rows={4}
                    value={value.overview}
                    onChange={(e) => onChange({ ...value, overview: e.target.value })}
                    placeholder="Deep-dive event overview shown on the client Overview tab…"
                    className={textareaClass}
                />
            </div>

            {/* Lineup */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <label className={labelClass}>Lineup Artists</label>
                    <button type="button" onClick={addLineup} className="flex items-center gap-1 text-[11px] font-bold text-primary hover:opacity-80">
                        <Plus className="w-3.5 h-3.5" />
                        Add Artist
                    </button>
                </div>
                {value.lineup.map((l) => (
                    <div key={l.localId} className={cn(rowCardClass, 'grid-cols-[1fr_1fr_auto]')}>
                        <Input value={l.name} onChange={(e) => updateLineup(l.localId, { name: e.target.value })} placeholder="Artist name" />
                        <Input value={l.role} onChange={(e) => updateLineup(l.localId, { role: e.target.value })} placeholder="Headliner / Support" />
                        <button type="button" onClick={() => removeLineup(l.localId)} className="p-2.5 rounded-lg text-muted hover:text-danger hover:bg-danger/10 transition" aria-label={`Remove ${l.name || 'artist'}`}>
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>

            {/* Schedule Timeline */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <label className={labelClass}>Schedule Timeline</label>
                    <button type="button" onClick={addSchedule} className="flex items-center gap-1 text-[11px] font-bold text-primary hover:opacity-80">
                        <Plus className="w-3.5 h-3.5" />
                        Add Entry
                    </button>
                </div>
                {value.schedule.map((s) => (
                    <div key={s.localId} className={cn(rowCardClass, 'grid-cols-[120px_1fr_auto]')}>
                        <Input value={s.time} onChange={(e) => updateSchedule(s.localId, { time: e.target.value })} placeholder="19:00" />
                        <Input value={s.label} onChange={(e) => updateSchedule(s.localId, { label: e.target.value })} placeholder="Gates open" />
                        <button type="button" onClick={() => removeSchedule(s.localId)} className="p-2.5 rounded-lg text-muted hover:text-danger hover:bg-danger/10 transition" aria-label="Remove schedule entry">
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>

            {/* Rules */}
            <div>
                <label className={labelClass}>Event Rules & Regulations</label>
                <textarea
                    rows={4}
                    value={value.rules}
                    onChange={(e) => onChange({ ...value, rules: e.target.value })}
                    placeholder={'One rule per line, e.g.\nNo outside food or drinks.\nRe-entry is not permitted.'}
                    className={textareaClass}
                />
            </div>

            {/* FAQ */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <label className={labelClass}>FAQ</label>
                    <button type="button" onClick={addFaq} className="flex items-center gap-1 text-[11px] font-bold text-primary hover:opacity-80">
                        <Plus className="w-3.5 h-3.5" />
                        Add Question
                    </button>
                </div>
                {value.faq.map((f) => (
                    <div key={f.localId} className={cn(rowCardClass, 'grid-cols-1')}>
                        <div className="flex items-start gap-2">
                            <div className="flex-1 space-y-2">
                                <Input value={f.question} onChange={(e) => updateFaq(f.localId, { question: e.target.value })} placeholder="Question" />
                                <textarea
                                    rows={2}
                                    value={f.answer}
                                    onChange={(e) => updateFaq(f.localId, { answer: e.target.value })}
                                    placeholder="Answer"
                                    className={textareaClass}
                                />
                            </div>
                            <button type="button" onClick={() => removeFaq(f.localId)} className="p-2.5 rounded-lg text-muted hover:text-danger hover:bg-danger/10 transition" aria-label="Remove FAQ entry">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
