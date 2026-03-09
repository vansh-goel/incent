import React from 'react';
import { Home, Book, Settings } from 'lucide-react';
import { clsx } from 'clsx';

interface BottomNavProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

const tabs = [
    { id: 'main', icon: Home, label: 'Main' },
    { id: 'journal', icon: Book, label: 'Journal' },
    { id: 'settings', icon: Settings, label: 'Settings' }
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
    return (
        <nav className="fixed bottom-10 left-8 right-8 glass border border-white/10 p-4 flex items-center z-50 rounded-[40px] shadow-2xl backdrop-blur-3xl">
            {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={clsx(
                            'flex-1 flex flex-col items-center justify-center gap-1 transition-all duration-500 relative py-2',
                            isActive ? 'text-[var(--accent)] scale-110' : 'text-[var(--text-secondary)] opacity-40 hover:opacity-100'
                        )}
                    >
                        <div className={clsx(
                            'p-3 rounded-[24px] transition-all duration-500',
                            isActive && 'bg-[var(--accent)]/15 shadow-inner'
                        )}>
                            <Icon size={26} strokeWidth={isActive ? 2.5 : 1.5} />
                        </div>
                        {isActive && (
                            <div className="absolute -bottom-1 w-1.5 h-1.5 rounded-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]" />
                        )}
                    </button>
                );
            })}
        </nav>
    );
};
