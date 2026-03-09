import React, { createContext, useContext, useEffect, useState } from 'react';
import { getDb } from '../lib/db';
import { format } from 'date-fns';

interface Task {
    id: string;
    title: string;
    description: string;
    recurrence: string;
    active: boolean;
}

interface DailyStats {
    date: string;
    starting_balance: number;
    earned: number;
    penalties: number;
    total: number;
}

interface AppContextType {
    balance: DailyStats | null;
    tasks: Task[];
    userName: string;
    streak: number;
    streakBonus: number;
    refreshData: () => Promise<void>;
    completeTask: (taskId: string) => Promise<void>;
    loading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [balance, setBalance] = useState<DailyStats | null>(null);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [userName, setUserName] = useState('User');
    const [streak, setStreak] = useState(0);
    const [streakBonus, setStreakBonus] = useState(0);
    const [loading, setLoading] = useState(true);

    const refreshData = async () => {
        try {
            const db = await getDb();
            const today = format(new Date(), 'yyyy-MM-dd');

            // 3. Get configuration from settings
            const settingsRows = await db.select<{ key: string, value: string }[]>('SELECT * FROM settings');
            const appSettings: any = {};
            settingsRows.forEach(r => appSettings[r.key] = r.value);

            setUserName(appSettings.user_name || 'User');
            setStreak(parseInt(appSettings.streak_count || '0'));
            setStreakBonus(parseFloat(appSettings.streak_accumulated_reward || '0'));

            const dailyAllowance = parseFloat(appSettings.daily_allowance || '200') || 200;
            const penaltyBase = parseFloat(appSettings.penalty_amount || '10') || 10;

            // 1. Get last check date from settings
            const lastCheckRows = await db.select<{ value: string }[]>(
                'SELECT value FROM settings WHERE key = "last_check_date"'
            );
            let lastCheck = lastCheckRows[0]?.value;

            if (!lastCheck) {
                // First run, set last check to yesterday
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                lastCheck = format(yesterday, 'yyyy-MM-dd');
                await db.execute('INSERT OR REPLACE INTO settings (key, value) VALUES ("last_check_date", $1)', [lastCheck]);
            }

            // 2. If days have passed, process penalties and streaks
            if (lastCheck !== today) {
                const allTasks = await db.select<Task[]>('SELECT * FROM tasks WHERE active = 1');
                let totalPenalty = 0;
                let dayPassedTasksAllCompleted = true;

                for (const task of allTasks) {
                    const logs = await db.select<any[]>(
                        'SELECT * FROM task_logs WHERE task_id = $1 AND date = $2',
                        [task.id, lastCheck]
                    );

                    if (logs.length === 0 || !logs[0].completed) {
                        dayPassedTasksAllCompleted = false;
                        const lastMissStreak = logs[0]?.miss_streak || 0;
                        const currentMissStreak = lastMissStreak + 1;
                        const penalty = penaltyBase * currentMissStreak;
                        totalPenalty += penalty;

                        await db.execute(
                            'INSERT INTO task_logs (id, task_id, date, completed, penalty_applied, miss_streak) VALUES ($1, $2, $3, 0, $4, $5)',
                            [crypto.randomUUID(), task.id, lastCheck, penalty, currentMissStreak]
                        );
                    }
                }

                // Streak Management
                let currentStreak = parseInt(appSettings.streak_count || '0');
                let accumulatedBonus = parseFloat(appSettings.streak_accumulated_reward || '0');
                const targetDays = parseInt(appSettings.streak_target_days || '7');
                const streakBonus = parseFloat(appSettings.streak_bonus || '150');

                if (dayPassedTasksAllCompleted && allTasks.length > 0) {
                    currentStreak += 1;
                    if (currentStreak >= targetDays) {
                        accumulatedBonus += streakBonus;
                        currentStreak = 0; // Reset streak count after payout
                    }
                } else {
                    currentStreak = 0; // Streak broken
                }

                await db.execute('INSERT OR REPLACE INTO settings (key, value) VALUES ("streak_count", $1)', [currentStreak.toString()]);
                await db.execute('INSERT OR REPLACE INTO settings (key, value) VALUES ("streak_accumulated_reward", $1)', [accumulatedBonus.toString()]);

                // Update yesterday's balance with the final penalties
                await db.execute(
                    'UPDATE daily_balance SET penalties = $1, total = total - $1 WHERE date = $2',
                    [totalPenalty, lastCheck]
                );

                await db.execute('INSERT OR REPLACE INTO settings (key, value) VALUES ("last_check_date", $1)', [today]);
            }

            // 4. Get or Init today's balance
            let todayBalance = await db.select<DailyStats[]>(
                'SELECT * FROM daily_balance WHERE date = $1',
                [today]
            );

            if (todayBalance.length === 0) {
                // Get most recent past balance
                const prevBalanceRows = await db.select<DailyStats[]>(
                    'SELECT * FROM daily_balance WHERE date < $1 ORDER BY date DESC LIMIT 1',
                    [today]
                );

                let carryover = 0;
                if (prevBalanceRows.length > 0) {
                    const lastTotal = prevBalanceRows[0].total;
                    // RULE: Negative balances carry over, Positives do NOT (they are lost/reset)
                    if (lastTotal < 0) {
                        carryover = lastTotal;
                    }
                }

                // Initial total for the new day: allowance + any negative carryover
                const totalBalance = dailyAllowance + carryover;

                await db.execute(
                    'INSERT INTO daily_balance (date, starting_balance, total, earned, penalties) VALUES ($1, $2, $3, 0, 0)',
                    [today, dailyAllowance, totalBalance]
                );
                todayBalance = await db.select<DailyStats[]>(
                    'SELECT * FROM daily_balance WHERE date = $1',
                    [today]
                );
            }
            setBalance(todayBalance[0]);

            // 5. Load active tasks
            const activeTasks = await db.select<Task[]>(
                'SELECT * FROM tasks WHERE active = 1'
            );
            setTasks(activeTasks);
            setLoading(false);
        } catch (error) {
            console.error('Failed to initialize Incent:', error);
            // Fallback: at least stop loading so the UI shows something
            setLoading(false);
        }
    };

    const completeTask = async (taskId: string) => {
        const db = await getDb();
        const today = format(new Date(), 'yyyy-MM-dd');

        // Get reward from settings
        const settingsRows = await db.select<{ value: string }[]>(
            'SELECT value FROM settings WHERE key = "task_reward"'
        );
        const reward = parseFloat(settingsRows[0]?.value || '50') || 50;

        // Record completion
        await db.execute(
            'INSERT INTO task_logs (id, task_id, date, completed) VALUES ($1, $2, $3, $4)',
            [crypto.randomUUID(), taskId, today, 1]
        );

        // Update balance
        await db.execute(
            'UPDATE daily_balance SET earned = earned + $1, total = total + $1 WHERE date = $2',
            [reward, today]
        );

        await refreshData();
    };

    useEffect(() => {
        const handler = () => refreshData();
        window.addEventListener('settingsUpdated', handler);
        return () => window.removeEventListener('settingsUpdated', handler);
    }, []);

    useEffect(() => {
        refreshData();
    }, []);

    return (
        <AppContext.Provider value={{ balance, tasks, userName, streak, streakBonus, refreshData, completeTask, loading }}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) throw new Error('useAppContext must be used within AppProvider');
    return context;
};
