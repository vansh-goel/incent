import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createEditor, Descendant } from 'slate';
import { Slate, Editable, withReact } from 'slate-react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { format, isPast, isToday } from 'date-fns';
import { Calendar as CalendarIcon, Save, BookOpen, Zap } from 'lucide-react';
import { getDb } from '../../lib/db';
import { clsx } from 'clsx';
import { invoke } from '@tauri-apps/api/core';

export const JournalView: React.FC = () => {
    const [date, setDate] = useState<Date>(new Date());
    const editor = useMemo(() => withReact(createEditor()), []);
    const [value, setValue] = useState<Descendant[]>([
        {
            type: 'paragraph',
            children: [{ text: '' }],
        } as any,
    ]);
    const [isSaving, setIsSaving] = useState(false);
    const [hasContent, setHasContent] = useState(false);
    const [entryDates, setEntryDates] = useState<string[]>([]);
    const [showCalendar, setShowCalendar] = useState(false);

    const dateStr = format(date, 'yyyy-MM-dd');

    // Load existing entry dates for markers
    const loadMarkers = async () => {
        try {
            // Using Rust invoke for "Safe async commands" as requested
            const rows = await invoke<any[]>('get_journal_entry_dates');
            setEntryDates(rows.map(r => r.date));
        } catch (e) {
            console.error('Failed to load markers via Rust:', e);
            // Fallback to direct plugin
            const db = await getDb();
            const rows = await db.select<{ date: string }[]>('SELECT date FROM journal_entries');
            setEntryDates(rows.map(r => r.date));
        }
    };

    useEffect(() => {
        loadMarkers();
    }, []);

    useEffect(() => {
        const loadEntry = async () => {
            const db = await getDb();
            const entries = await db.select<any[]>(
                'SELECT content FROM journal_entries WHERE date = $1',
                [dateStr]
            );
            if (entries.length > 0) {
                try {
                    const content = JSON.parse(entries[0].content);
                    setValue(content);
                    setHasContent(true);
                } catch (e) {
                    setValue([{ type: 'paragraph', children: [{ text: '' }] } as any]);
                    setHasContent(false);
                }
            } else {
                setValue([{ type: 'paragraph', children: [{ text: '' }] } as any]);
                setHasContent(false);
            }
        };
        loadEntry();
    }, [dateStr]);

    const saveEntry = async (contentOverride?: any) => {
        const contentToSave = contentOverride || value;
        const text = contentToSave.map((n: any) => n.children?.map((c: any) => c.text).join('')).join('').trim();
        if (!text && !hasContent) return;

        setIsSaving(true);
        const db = await getDb();
        const content = JSON.stringify(contentToSave);

        try {
            // Using Rust invoke for "Safe async commands"
            await invoke('save_journal_entry', {
                id: crypto.randomUUID(),
                date: dateStr,
                content,
                timestamp: new Date().toISOString()
            });
        } catch (e) {
            console.error('Failed to save via Rust:', e);
            // Fallback
            await db.execute(
                `INSERT INTO journal_entries (id, date, content, created_at, updated_at) 
         VALUES ($1, $2, $3, $4, $4)
         ON CONFLICT(date) DO UPDATE SET content = $3, updated_at = $4`,
                [crypto.randomUUID(), dateStr, content, new Date().toISOString()]
            );
        }

        loadMarkers();
        setTimeout(() => setIsSaving(false), 800);
    };

    // Modern Apple-style Calendar Component
    const renderCalendar = () => (
        <div className="card glass p-4 animate-scale-in mb-6 overflow-hidden">
            <DayPicker
                mode="single"
                selected={date}
                onSelect={(d) => { if (d) { setDate(d); setShowCalendar(false); } }}
                captionLayout="dropdown"
                startMonth={new Date(2020, 0)}
                endMonth={new Date(2030, 11)}
                modifiers={{
                    hasEntry: entryDates.map(d => new Date(d))
                }}
                modifiersClassNames={{
                    hasEntry: 'has-entry-marker'
                }}
                className="mx-auto"
            />
        </div>
    );

    const isEntryEmpty = value.map((n: any) => n.children?.map((c: any) => c.text).join('')).join('').trim().length === 0;
    const isPastWithoutNote = isPast(date) && !isToday(date) && !hasContent && isEntryEmpty;

    const saveTimeoutRef = useRef<any>(null);

    const onEditorChange = (val: Descendant[]) => {
        setValue(val);
        // Clear any existing timeout
        if (saveTimeoutRef.current) {
            clearTimeout(saveTimeoutRef.current);
        }
        // Set a new timeout for autosave
        saveTimeoutRef.current = setTimeout(() => saveEntry(val), 2000);
    };

    return (
        <div className="container animate-fade-in pb-32">
            <div className="flex flex-col gap-6 mb-8">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setShowCalendar(!showCalendar)}
                            className={clsx(
                                "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
                                showCalendar ? "bg-[var(--accent)] text-white" : "bg-[var(--accent)]/10 text-[var(--accent)]"
                            )}
                        >
                            <CalendarIcon size={24} />
                        </button>
                        <div>
                            <h2 className="text-2xl font-bold">{format(date, 'MMMM yyyy')}</h2>
                            <p className="text-[var(--text-secondary)] font-medium">{format(date, 'EEEE, do')}</p>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={() => saveEntry()}
                            disabled={isSaving}
                            className={`pill flex items-center gap-2 px-6 py-3 transition-all ${isSaving ? 'bg-[var(--success)] text-white' : 'bg-[var(--accent)] text-white shadow-lg shadow-[var(--accent)]/20'
                                }`}
                        >
                            {isSaving ? <Zap size={18} className="animate-spin" /> : <Save size={18} />}
                            {isSaving ? 'Saved' : 'Save'}
                        </button>
                    </div>
                </div>

                {showCalendar && renderCalendar()}
            </div>

            {isPastWithoutNote ? (
                <div className="card glass flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 text-[var(--text-secondary)]">
                        <BookOpen size={32} />
                    </div>
                    <h3 className="text-xl font-bold mb-2">No note available</h3>
                    <p className="text-[var(--text-secondary)] max-w-[200px]">You didn't write anything for this day.</p>
                    <button
                        onClick={() => setValue([{ type: 'paragraph', children: [{ text: '' }] } as any])}
                        className="mt-6 text-[var(--accent)] font-bold flex items-center gap-2"
                    >
                        Create one anyway
                    </button>
                </div>
            ) : (
                <div className="card glass min-h-[450px] p-8 shadow-2xl border-white/10 focus-within:border-[var(--accent)]/50 transition-all rounded-[32px] relative">
                    <Slate editor={editor} initialValue={value} onChange={onEditorChange}>
                        <Editable
                            placeholder="Start tracking your journey..."
                            className="focus:outline-none min-h-[400px] text-lg leading-relaxed placeholder:text-white/10"
                        />
                    </Slate>

                    {isSaving && (
                        <div className="absolute top-4 right-4 animate-fade-in">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--success)]">Auto-syncing...</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
