import React, { useState } from 'react';
import { SlidersHorizontal, ChevronDown } from 'lucide-react';
import { useI18n } from '../../context/I18nContext';

interface MasterVolumeProps {
    masterVolume: number;
    onMasterVolumeChange: (volume: number) => void;
}

const MasterVolumeComponent: React.FC<MasterVolumeProps> = ({
    masterVolume,
    onMasterVolumeChange,
}) => {
    const { t } = useI18n();
    const [isMasterVolumeCollapsed, setIsMasterVolumeCollapsed] = useState(false);

    return (
        <div className="master-volume-panel">
            <button
                onClick={() => setIsMasterVolumeCollapsed(!isMasterVolumeCollapsed)}
                className="w-full flex items-center justify-between"
            >
                <span className="text-xs font-semibold text-primary-300 uppercase tracking-wider"><SlidersHorizontal size={14} className="inline mr-1" /> {t.sidebar.masterVolume}</span>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-primary-400">{Math.round(masterVolume * 100)}%</span>
                    <ChevronDown
                        size={14}
                        className={`text-primary-400 transition-transform duration-300 ${isMasterVolumeCollapsed ? '-rotate-90' : 'rotate-0'}`}
                    />
                </div>
            </button>
            <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isMasterVolumeCollapsed ? 'max-h-0 opacity-0 mt-0' : 'max-h-20 opacity-100 mt-2'}`}>
                <input
                    aria-label={t.sidebar.masterVolume}
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={masterVolume}
                    onChange={(e) => onMasterVolumeChange(parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                />
            </div>
        </div>
    );
};

// Memoized: all props from Sidebar are referentially stable, so this section
// skips re-rendering on playback ticks that only move `currentTime`.
export const MasterVolume = React.memo(MasterVolumeComponent);
