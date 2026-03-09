import React, { useEffect, useState } from 'react';
import { Sun, Moon, Sunrise, Sunset, Zap } from 'lucide-react';

export const ThemeBanner: React.FC<{ userName?: string, streak?: number, balance?: number }> = ({ userName, streak, balance }) => {
    const [timeState, setTimeState] = useState<'morning' | 'noon' | 'evening' | 'night'>('morning');

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) setTimeState('morning');
        else if (hour >= 12 && hour < 17) setTimeState('noon');
        else if (hour >= 17 && hour < 20) setTimeState('evening');
        else setTimeState('night');
    }, []);

    const getIcon = () => {
        switch (timeState) {
            case 'morning': return <Sunrise size={48} className="text-orange-200/40" />;
            case 'noon': return <Sun size={48} className="text-yellow-100/30" />;
            case 'evening': return <Sunset size={48} className="text-pink-200/40" />;
            case 'night': return <Moon size={48} className="text-indigo-200/30" />;
        }
    };

    const getGradient = () => {
        switch (timeState) {
            case 'morning': return 'from-[#FF9D6C] to-[#BB4E75]'; // Soft warm orange/pink
            case 'noon': return 'from-[#4FACFE] to-[#00F2FE]';    // Bright sky blue
            case 'evening': return 'from-[#6A11CB] to-[#2575FC]'; // Sunset purple/blue
            case 'night': return 'from-[#0F2027] via-[#203A43] to-[#2C5364]'; // Deep night blue
        }
    };

    return (
        <div className={`relative w-full rounded-[40px] overflow-hidden mb-10 bg-gradient-to-br ${getGradient()} p-8 shadow-2xl transition-all duration-1000`}>
            {/* Top Bar: Profile & Date */}
            <div className="flex justify-between items-start relative z-10 mb-6">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-white/20 border border-white/30 p-1 flex items-center justify-center overflow-hidden backdrop-blur-md shadow-lg">
                        <div className="w-full h-full rounded-full bg-white/20 flex items-center justify-center text-2xl font-black text-white uppercase">
                            {userName?.[0] || 'U'}
                        </div>
                    </div>
                    <div>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest leading-none mb-1.5 px-0.5">
                            {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                        </p>
                        <div className="flex items-center gap-2">
                            <h2 className="text-white text-xl font-bold tracking-tight">
                                {timeState === 'morning' ? 'Good Morning' : timeState === 'noon' ? 'Good Afternoon' : timeState === 'evening' ? 'Good Evening' : 'Good Night'}
                            </h2>
                            <div className="bg-white/10 p-1.5 rounded-lg backdrop-blur-sm -mt-0.5 border border-white/10 flex items-center justify-center">
                                {React.cloneElement(getIcon() as any, { size: 18, className: "text-white" })}
                            </div>
                        </div>
                    </div>
                </div>

                {streak !== undefined && streak > 0 && (
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-white/20 text-white rounded-full border border-white/30 text-[10px] font-extrabold uppercase tracking-widest backdrop-blur-md">
                        <Zap size={10} fill="currentColor" /> {streak} Day Streak
                    </div>
                )}
            </div>

            {/* Bottom Section: Greeting & Balance */}
            <div className="relative z-10 flex justify-between items-end mt-4">
                <div>
                    <h1 className="text-white text-4xl font-black tracking-tighter mb-1">
                        Hi, {userName}!
                    </h1>
                </div>
                <div className="text-right">
                    <p className="text-white/60 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Total Available</p>
                    <p className="text-white text-3xl font-black tracking-tighter">
                        ₹{balance?.toLocaleString('en-IN') || '0'}
                    </p>
                </div>
            </div>
        </div>
    );
};
