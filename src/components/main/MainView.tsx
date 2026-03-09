import React, { useState } from 'react';
import { useAppContext } from '../../hooks/useAppContext';
import { ThemeBanner } from '../layout/ThemeBanner';
import { TrendingUp, AlertCircle, Zap, Plus, Check, MoreVertical } from 'lucide-react';
import { getDb } from '../../lib/db';

export const MainView: React.FC = () => {
    const { balance, tasks, userName, streak, streakBonus, refreshData, completeTask, loading } = useAppContext();
    const [showAdd, setShowAdd] = useState(false);
    const [newTitle, setNewTitle] = useState('');

    const addTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTitle.trim()) return;

        const db = await getDb();
        await db.execute(
            'INSERT INTO tasks (id, title, recurrence, created_at) VALUES ($1, $2, $3, $4)',
            [crypto.randomUUID(), newTitle, 'daily', new Date().toISOString()]
        );

        setNewTitle('');
        setShowAdd(false);
        await refreshData();
    };

    if (loading) return (
        <div className="container flex-row items-center justify-center min-h-[400px]">
            <div className="animate-pulse text-[var(--text-secondary)]">Initializing Incent...</div>
        </div>
    );

    return (
        <div className="container animate-fade-in ">
            <ThemeBanner userName={userName} streak={streak} balance={balance?.total} />

            {/* Economy Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                <div className="card glass flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-white/5 to-transparent relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-[var(--accent)]/30" />
                    <p className="text-[var(--text-secondary)] text-[10px] uppercase font-bold tracking-[0.2em] mb-2 opacity-60">Daily Available</p>
                    <h2 className="text-6xl font-extrabold tracking-tighter mb-4">
                        ₹{balance?.total.toLocaleString('en-IN')}
                    </h2>
                    <div className="flex gap-4">
                        <div className="flex items-center gap-1.5 text-[var(--success)] text-[10px] font-bold bg-[var(--success)]/10 px-4 py-1.5 rounded-full border border-[var(--success)]/20 uppercase tracking-widest">
                            <TrendingUp size={12} />+₹{balance?.earned}
                        </div>
                        <div className="flex items-center gap-1.5 text-[var(--danger)] text-[10px] font-bold bg-[var(--danger)]/10 px-4 py-1.5 rounded-full border border-[var(--danger)]/20 uppercase tracking-widest">
                            <AlertCircle size={12} />-₹{balance?.penalties}
                        </div>
                    </div>
                </div>

                <div className="card glass flex flex-col items-center justify-center p-8 text-center bg-[var(--accent)]/5 border-[var(--accent)]/10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--accent)]/10 blur-3xl -mr-10 -mt-10" />
                    <p className="text-[var(--accent)] text-[10px] uppercase font-bold tracking-[0.2em] mb-2">Streak Bonus Accumulated</p>
                    <h2 className="text-5xl font-extrabold tracking-tighter mb-2 text-white">
                        ₹{streakBonus.toLocaleString('en-IN')}
                    </h2>
                    <p className="text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-widest opacity-40">Payload on weekend</p>
                </div>
            </div>

            {/* Tasks Section */}
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                    <Zap size={22} className="text-[var(--accent)]" />
                    Today's Tasks
                </h3>
                <button
                    onClick={() => setShowAdd(true)}
                    className="bg-[var(--accent)] text-white w-10 h-10 rounded-full flex items-center justify-center hover:scale-110 active:scale-90 transition-all shadow-lg"
                >
                    <Plus size={24} />
                </button>
            </div>

            {showAdd && (
                <form onSubmit={addTask} className="card glass mb-8 animate-fade-in border-[var(--accent)]/30">
                    <input
                        autoFocus
                        type="text"
                        placeholder="Focus for today..."
                        className="w-full bg-transparent border-none text-xl font-medium focus:outline-none mb-6 placeholder:text-[var(--text-secondary)]/50"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                    />
                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowAdd(false)}
                            className="pill text-[var(--text-secondary)] hover:text-white"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="pill bg-[var(--accent)] text-white shadow-lg shadow-[var(--accent)]/20"
                        >
                            Add Task
                        </button>
                    </div>
                </form>
            )}

            <div className="flex flex-col gap-4">
                {tasks.map((task) => (
                    <div key={task.id} className="card glass flex items-center justify-between hover:bg-white/5 transition-all group border-white/5">
                        <div className="flex items-center gap-5">
                            <button
                                onClick={() => completeTask(task.id)}
                                className="w-7 h-7 rounded-full border-2 border-white/20 flex items-center justify-center hover:border-[var(--success)] group-hover:scale-110 transition-all"
                            >
                                <Check size={14} className="text-transparent hover:text-[var(--success)]" />
                            </button>
                            <div>
                                <p className="font-semibold text-[17px]">{task.title}</p>
                                <div className="flex gap-2 items-center mt-1">
                                    <span className="text-[var(--text-secondary)] text-[10px] uppercase font-bold tracking-widest bg-white/5 px-2 py-0.5 rounded">
                                        {task.recurrence}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <button className="text-[var(--text-secondary)] opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreVertical size={20} />
                        </button>
                    </div>
                ))}
                {tasks.length === 0 && !loading && (
                    <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
                        <p className="text-[var(--text-secondary)] font-medium">No tasks defined. Start by adding one!</p>
                    </div>
                )}
            </div>
        </div>
    );
};
