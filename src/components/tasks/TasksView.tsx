import React, { useState } from 'react';
import { useAppContext } from '../../hooks/useAppContext';
import { Plus, Check, MoreVertical } from 'lucide-react';
import { getDb } from '../../lib/db';

export const TasksView: React.FC = () => {
    const { tasks, refreshData, completeTask } = useAppContext();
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
        refreshData();
    };

    return (
        <div className="container animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Tasks</h2>
                <button
                    onClick={() => setShowAdd(true)}
                    className="bg-[var(--accent)] text-white p-2 rounded-full hover:opacity-90 active:scale-90"
                >
                    <Plus size={24} />
                </button>
            </div>

            {showAdd && (
                <form onSubmit={addTask} className="card glass mb-6 animate-fade-in">
                    <input
                        autoFocus
                        type="text"
                        placeholder="What do you want to achieve?"
                        className="w-full bg-transparent border-none text-lg focus:outline-none mb-4"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setShowAdd(false)}
                            className="px-4 py-2 text-[var(--text-secondary)]"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="bg-[var(--accent)] px-4 py-2 rounded-lg font-semibold"
                        >
                            Create Task
                        </button>
                    </div>
                </form>
            )}

            <div className="flex flex-col gap-3">
                {tasks.map((task) => (
                    <div key={task.id} className="card flex items-center justify-between hover:bg-[var(--surface-hover)] transition-colors">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => completeTask(task.id)}
                                className="w-8 h-8 rounded-full border-2 border-[var(--border)] flex items-center justify-center hover:border-[var(--accent)]"
                            >
                                <Check size={16} className="text-transparent hover:text-[var(--accent)]" />
                            </button>
                            <div>
                                <p className="font-medium">{task.title}</p>
                                <p className="text-[var(--text-secondary)] text-xs uppercase tracking-wider">{task.recurrence}</p>
                            </div>
                        </div>
                        <button className="text-[var(--text-secondary)]">
                            <MoreVertical size={20} />
                        </button>
                    </div>
                ))}
                {tasks.length === 0 && (
                    <div className="text-center py-10 opacity-50">
                        <p>No tasks for today. Chill or add some!</p>
                    </div>
                )}
            </div>
        </div>
    );
};
