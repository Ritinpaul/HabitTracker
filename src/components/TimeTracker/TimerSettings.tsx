import React, { useState } from 'react';
import { X, Save, Clock } from 'lucide-react';

interface TimerSettingsProps {
    focusDuration: number;
    shortBreakDuration: number;
    longBreakDuration: number;
    onUpdate: (mode: 'FOCUS' | 'SHORT_BREAK' | 'LONG_BREAK', seconds: number) => void;
    onClose: () => void;
}

export const TimerSettings: React.FC<TimerSettingsProps> = ({
    focusDuration,
    shortBreakDuration,
    longBreakDuration,
    onUpdate,
    onClose
}) => {
    // Local state for inputs (in minutes)
    const [focus, setFocus] = useState(Math.floor(focusDuration / 60));
    const [short, setShort] = useState(Math.floor(shortBreakDuration / 60));
    const [long, setLong] = useState(Math.floor(longBreakDuration / 60));

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        onUpdate('FOCUS', focus * 60);
        onUpdate('SHORT_BREAK', short * 60);
        onUpdate('LONG_BREAK', long * 60);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-bg-card border border-border-subtle p-6 rounded-2xl w-full max-w-sm shadow-xl animate-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold flex items-center gap-2 text-text-primary">
                        <Clock size={20} className="text-brand-primary" />
                        Timer Settings
                    </h2>
                    <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSave} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-text-secondary">Focus Duration (minutes)</label>
                        <input
                            type="number"
                            min="1"
                            max="60"
                            value={focus}
                            onChange={(e) => setFocus(Number(e.target.value))}
                            className="w-full px-4 py-2 bg-bg-input border border-border-strong rounded-lg focus:ring-2 focus:ring-brand-primary/50 outline-none text-text-primary"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-text-secondary">Short Break (minutes)</label>
                        <input
                            type="number"
                            min="1"
                            max="30"
                            value={short}
                            onChange={(e) => setShort(Number(e.target.value))}
                            className="w-full px-4 py-2 bg-bg-input border border-border-strong rounded-lg focus:ring-2 focus:ring-brand-primary/50 outline-none text-text-primary"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-text-secondary">Long Break (minutes)</label>
                        <input
                            type="number"
                            min="1"
                            max="60"
                            value={long}
                            onChange={(e) => setLong(Number(e.target.value))}
                            className="w-full px-4 py-2 bg-bg-input border border-border-strong rounded-lg focus:ring-2 focus:ring-brand-primary/50 outline-none text-text-primary"
                        />
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            className="w-full py-2.5 bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold rounded-lg shadow-md transition-all flex items-center justify-center gap-2"
                        >
                            <Save size={18} />
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
