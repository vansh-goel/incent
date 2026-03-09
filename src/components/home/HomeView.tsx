import React from 'react';
import { useAppContext } from '../../hooks/useAppContext';
import { ThemeBanner } from '../layout/ThemeBanner';
import { TrendingUp, AlertCircle, Zap } from 'lucide-react';

export const HomeView: React.FC = () => {
    const { balance, loading } = useAppContext();

    if (loading) return <div className="p-6">Loading...</div>;

    return (
        <div className="container animate-fade-in">
            <ThemeBanner />

            <div className="grid grid-cols-1 gap-4 mb-6">
                <div className="card glass flex flex-col items-center justify-center p-8 text-center">
                    <p className="text-[var(--text-secondary)] text-sm uppercase tracking-widest mb-1">Current Balance</p>
                    <h2 className="text-5xl font-bold text-[var(--text-primary)]">
                        ₹{balance?.total.toLocaleString('en-IN')}
                    </h2>
                    <div className="flex gap-4 mt-4">
                        <div className="flex items-center gap-1 text-[var(--success)] text-xs font-semibold bg-[var(--success-soft)] px-3 py-1 rounded-full">
                            <TrendingUp size={14} />
                            +₹{balance?.earned} Earned
                        </div>
                        <div className="flex items-center gap-1 text-[var(--danger)] text-xs font-semibold bg-[rgba(255,69,58,0.15)] px-3 py-1 rounded-full">
                            <AlertCircle size={14} />
                            -₹{balance?.penalties} Penalties
                        </div>
                    </div>
                </div>
            </div>

            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Zap size={20} className="text-[var(--accent)]" />
                Daily Summary
            </h3>

            <div className="grid grid-cols-2 gap-4">
                <div className="card">
                    <p className="text-[var(--text-secondary)] text-xs uppercase mb-1">Streak</p>
                    <p className="text-2xl font-bold">5 Days</p>
                </div>
                <div className="card">
                    <p className="text-[var(--text-secondary)] text-xs uppercase mb-1">Tasks Done</p>
                    <p className="text-2xl font-bold">3 / 5</p>
                </div>
            </div>
        </div>
    );
};
