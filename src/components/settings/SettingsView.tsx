import React, { useEffect, useState } from 'react';
import { Shield, Database, Trash2, Github } from 'lucide-react';
import { getDb } from '../../lib/db';

export const SettingsView: React.FC = () => {
    const [settings, setSettings] = useState<any>({});

    useEffect(() => {
        const loadSettings = async () => {
            const db = await getDb();
            const rows = await db.select<any[]>('SELECT * FROM settings');
            const s: any = {};
            rows.forEach(r => s[r.key] = r.value);
            setSettings(s);
            setUserName(s.user_name || 'User');
        };
        loadSettings();
    }, []);

    const resetData = async () => {
        if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
            const db = await getDb();
            await db.execute('DELETE FROM task_logs');
            await db.execute('DELETE FROM journal_entries');
            await db.execute('DELETE FROM daily_balance');
            alert('Data reset successfully.');
            window.location.reload();
        }
    };

    const [isEditing, setIsEditing] = useState(false);
    const [userName, setUserName] = useState('');

    const saveUserName = async () => {
        try {
            const db = await getDb();
            await db.execute('INSERT OR REPLACE INTO settings (key, value) VALUES ("user_name", $1)', [userName]);
            setSettings((prev: any) => ({ ...prev, user_name: userName }));
            setIsEditing(false);
            window.dispatchEvent(new Event('settingsUpdated'));
        } catch (error) {
            console.error('Failed to save username:', error);
            alert('Failed to save settings. Please ensure you have granted storage permissions.');
        }
    };

    const [isEditingEconomy, setIsEditingEconomy] = useState(false);
    const [economy, setEconomy] = useState({
        daily_allowance: '',
        task_reward: '',
        penalty_amount: '',
        streak_bonus: '',
        streak_target_days: ''
    });

    const saveEconomy = async () => {
        try {
            const db = await getDb();
            await db.execute('INSERT OR REPLACE INTO settings (key, value) VALUES ("daily_allowance", $1)', [economy.daily_allowance]);
            await db.execute('INSERT OR REPLACE INTO settings (key, value) VALUES ("task_reward", $1)', [economy.task_reward]);
            await db.execute('INSERT OR REPLACE INTO settings (key, value) VALUES ("penalty_amount", $1)', [economy.penalty_amount]);
            await db.execute('INSERT OR REPLACE INTO settings (key, value) VALUES ("streak_bonus", $1)', [economy.streak_bonus]);
            await db.execute('INSERT OR REPLACE INTO settings (key, value) VALUES ("streak_target_days", $1)', [economy.streak_target_days]);
            setSettings((prev: any) => ({ ...prev, ...economy }));
            setIsEditingEconomy(false);
            window.dispatchEvent(new Event('settingsUpdated'));
        } catch (error) {
            console.error('Failed to save economy settings:', error);
            alert('Failed to save economy settings. Database access error.');
        }
    };

    return (
        <div className="container animate-fade-in relative">
            <h2 className="text-3xl font-bold mb-10 tracking-tight text-center">Settings</h2>

            <div className="flex flex-col gap-10">
                <section className="flex flex-col items-center">
                    <div className="w-24 h-24 rounded-full border-4 border-[var(--accent)]/30 p-1 flex items-center justify-center bg-white/5 backdrop-blur-xl shadow-2xl mb-6">
                        <div className="w-full h-full rounded-full bg-[var(--accent)] flex items-center justify-center text-4xl font-black text-white uppercase select-none">
                            {userName[0] || settings.user_name?.[0] || 'U'}
                        </div>
                    </div>

                    <div className="text-center w-full px-6">
                        {isEditing ? (
                            <div className="flex flex-col items-center gap-4">
                                <input
                                    className="w-full max-w-[240px] bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-[var(--accent)] text-center text-2xl font-black tracking-tight"
                                    value={userName}
                                    onChange={(e) => setUserName(e.target.value)}
                                    autoFocus
                                />
                                <div className="flex gap-2">
                                    <button onClick={() => setIsEditing(false)} className="pill bg-white/5 text-[var(--text-secondary)]">Cancel</button>
                                    <button onClick={saveUserName} className="pill bg-[var(--accent)] text-white font-bold">Save Name</button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center">
                                <h1 className="text-4xl font-black tracking-tighter mb-2">
                                    {settings.user_name || 'User'}
                                </h1>
                                <button
                                    onClick={() => {
                                        setUserName(settings.user_name || '');
                                        setIsEditing(true);
                                    }}
                                    className="text-[var(--accent)] text-xs font-black uppercase tracking-[0.2em] opacity-60 hover:opacity-100 transition-opacity"
                                >
                                    Edit Name
                                </button>
                            </div>
                        )}
                    </div>
                </section>

                <section>
                    <div className="flex justify-between items-center mb-6 px-1">
                        <h3 className="text-[var(--text-secondary)] text-[10px] uppercase font-bold tracking-[0.2em] flex items-center gap-2">
                            <Shield size={14} /> Economy & Streak
                        </h3>
                        <button
                            onClick={() => {
                                if (isEditingEconomy) saveEconomy();
                                else {
                                    setEconomy({
                                        daily_allowance: settings.daily_allowance,
                                        task_reward: settings.task_reward,
                                        penalty_amount: settings.penalty_amount,
                                        streak_bonus: settings.streak_bonus,
                                        streak_target_days: settings.streak_target_days
                                    });
                                    setIsEditingEconomy(true);
                                }
                            }}
                            className="text-[var(--accent)] text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[var(--accent)]/5 border border-[var(--accent)]/10"
                        >
                            {isEditingEconomy ? 'Save' : 'Edit Settings'}
                        </button>
                    </div>

                    <div className="card glass flex flex-col gap-6 p-7 shadow-2xl relative overflow-hidden">
                        <div className="flex justify-between items-center relative z-10">
                            <p className="text-[var(--text-secondary)] font-medium">Daily Allowance</p>
                            {isEditingEconomy ? (
                                <input
                                    type="number"
                                    className="w-24 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-right focus:outline-none focus:border-[var(--accent)] transition-all"
                                    value={economy.daily_allowance}
                                    onChange={(e) => setEconomy({ ...economy, daily_allowance: e.target.value })}
                                />
                            ) : (
                                <p className="font-extrabold text-2xl tracking-tighter">₹{settings.daily_allowance}</p>
                            )}
                        </div>

                        <div className="flex justify-between items-center relative z-10">
                            <p className="text-[var(--text-secondary)] font-medium">Task Reward</p>
                            {isEditingEconomy ? (
                                <input
                                    type="number"
                                    className="w-24 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-right focus:outline-none focus:border-[var(--accent)] transition-all"
                                    value={economy.task_reward}
                                    onChange={(e) => setEconomy({ ...economy, task_reward: e.target.value })}
                                />
                            ) : (
                                <p className="font-extrabold text-2xl tracking-tighter text-[var(--success)]">+₹{settings.task_reward}</p>
                            )}
                        </div>

                        <div className="flex justify-between items-center relative z-10">
                            <p className="text-[var(--text-secondary)] font-medium">Miss Penalty</p>
                            {isEditingEconomy ? (
                                <input
                                    type="number"
                                    className="w-24 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-right focus:outline-none focus:border-[var(--accent)] transition-all"
                                    value={economy.penalty_amount}
                                    onChange={(e) => setEconomy({ ...economy, penalty_amount: e.target.value })}
                                />
                            ) : (
                                <p className="font-extrabold text-2xl tracking-tighter text-[var(--danger)]">-₹{settings.penalty_amount}</p>
                            )}
                        </div>

                        <div className="border-t border-white/5 mt-2 pt-6 flex justify-between items-center relative z-10">
                            <p className="text-[var(--text-secondary)] font-medium">Streak Bonus</p>
                            {isEditingEconomy ? (
                                <input
                                    type="number"
                                    className="w-24 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-right focus:outline-none focus:border-[var(--accent)] transition-all"
                                    value={economy.streak_bonus}
                                    onChange={(e) => setEconomy({ ...economy, streak_bonus: e.target.value })}
                                />
                            ) : (
                                <p className="font-extrabold text-2xl tracking-tighter text-[var(--accent)]">₹{settings.streak_bonus}</p>
                            )}
                        </div>

                        <div className="flex justify-between items-center relative z-10">
                            <p className="text-[var(--text-secondary)] font-medium">Streak Target</p>
                            {isEditingEconomy ? (
                                <input
                                    type="number"
                                    className="w-24 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-right focus:outline-none focus:border-[var(--accent)] transition-all"
                                    value={economy.streak_target_days}
                                    onChange={(e) => setEconomy({ ...economy, streak_target_days: e.target.value })}
                                />
                            ) : (
                                <p className="font-extrabold text-2xl tracking-tighter">
                                    {settings.streak_target_days} <span className="text-sm font-bold opacity-40 uppercase">Days</span>
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                <section>
                    <h3 className="text-[var(--text-secondary)] text-xs uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Database size={14} /> Storage
                    </h3>
                    <div className="flex flex-col gap-2">
                        <button className="card flex items-center gap-3 text-[var(--danger)] hover:bg-[rgba(255,69,58,0.1)] transition-colors" onClick={resetData}>
                            <Trash2 size={20} />
                            <span className="font-medium">Reset All Data</span>
                        </button>
                    </div>
                </section>

                <div className="mt-10 text-center flex flex-col items-center gap-2 opacity-30">
                    <Github size={20} />
                    <p className="text-xs">Incent v1.0.0</p>
                </div>
            </div>
        </div>
    );
};
