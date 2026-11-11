import React, { useState } from 'react';
import { Bookmark, ChevronDown, Plus, X } from 'lucide-react';
import { useI18n } from '../../context/I18nContext';

interface MarkerSectionProps {
    videoFile: File | null;
    markers: { id: string; time: number; label: string }[];
    onAddMarker: () => void;
    onDeleteMarker: (id: string) => void;
    onSeekToMarker: (time: number) => void;
}

const MarkerSectionComponent: React.FC<MarkerSectionProps> = ({
    videoFile,
    markers,
    onAddMarker,
    onDeleteMarker,
    onSeekToMarker,
}) => {
    const { t } = useI18n();
    const [isMarkersCollapsed, setIsMarkersCollapsed] = useState(false);

    if (!videoFile) return null;

    return (
        <div className="marker-panel">
            <div className="audio-section-header">
                <button onClick={() => setIsMarkersCollapsed(!isMarkersCollapsed)} aria-expanded={!isMarkersCollapsed} className="audio-section-toggle">
                    <Bookmark size={15} /><span>{t.sidebar.markers}</span><span className="audio-count">{markers.length}</span>
                    <ChevronDown size={14} className={isMarkersCollapsed ? '-rotate-90' : ''} />
                </button>
                <button onClick={onAddMarker} className="icon-button" title={t.sidebar.addMarker} aria-label={t.sidebar.addMarker}><Plus size={16} /></button>
            </div>

            {/* Collapsible Content */}
            <div
                className={`transition-all duration-300 ease-in-out overflow-hidden ${isMarkersCollapsed ? 'max-h-0 opacity-0' : 'max-h-96 opacity-100'}`}
            >
                <div className="px-4 pb-4">
                    {markers.length === 0 ? (
                        <p className="text-xs text-gray-500 dark:text-gray-500 text-center py-2">{t.sidebar.noMarkers}</p>
                    ) : (
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                            {markers.map((marker) => {
                                const time = marker.time || 0;
                                const minutes = Math.floor(time / 60);
                                const seconds = Math.floor(time % 60);
                                const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
                                return (
                                    <div key={marker.id} className="flex items-center justify-between bg-gray-900/50 rounded p-2 group">
                                        <button
                                            onClick={() => onSeekToMarker(marker.time)}
                                            className="flex items-center gap-2 text-left hover:text-primary-400 transition-colors flex-1"
                                        >
                                            <span className="text-xs font-mono text-primary-400">{timeStr}</span>
                                            <span className="text-xs text-gray-300 truncate">{marker.label}</span>
                                        </button>
                                        <button
                                            aria-label={`${t.common.delete}: ${marker.label}`}
                                            onClick={() => onDeleteMarker(marker.id)}
                                            className="text-gray-600 hover:text-red-400 opacity-60 hover:opacity-100 focus-visible:opacity-100 transition-opacity text-xs"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Memoized: all props from Sidebar are referentially stable, so this section
// skips re-rendering on playback ticks that only move `currentTime`.
export const MarkerSection = React.memo(MarkerSectionComponent);
