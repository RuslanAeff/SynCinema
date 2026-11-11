import React from 'react';
import { RotateCcw, Play, Pause } from 'lucide-react';

/**
 * Presentational pieces shared by the local and YouTube players, so both
 * transport bars draw the same buttons, ranges and icon weights. Playback
 * logic stays in the players.
 */

type HudButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean };

export function HudButton({ label, active = false, className = '', children, ...props }: HudButtonProps) {
    return (
        <button type="button" aria-label={label} title={label} aria-pressed={active || undefined} className={`hud-btn ${active ? 'is-active' : ''} ${className}`} {...props}>
            {children}
        </button>
    );
}

/** Circular arrow with the step drawn inside it, centred on the arrow's visual middle. */
export function SkipButton({ direction, label, onClick, disabled }: { direction: 'back' | 'forward'; label: string; onClick: () => void; disabled?: boolean }) {
    return (
        <HudButton label={label} onClick={onClick} disabled={disabled} className="hud-skip">
            <RotateCcw size={24} strokeWidth={1.6} className={direction === 'forward' ? '-scale-x-100' : ''} aria-hidden="true" />
            <span aria-hidden="true">10</span>
        </HudButton>
    );
}

export function PlayButton({ isPlaying, label, onClick, disabled }: { isPlaying: boolean; label: string; onClick: () => void; disabled?: boolean }) {
    return (
        <button type="button" className="hud-play" aria-label={label} title={label} onClick={onClick} disabled={disabled}>
            {/* The play triangle's mass sits left of its box; nudge it so it reads as centred. */}
            {isPlaying
                ? <Pause size={20} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                : <Play size={20} fill="currentColor" strokeWidth={0} style={{ marginLeft: 2 }} aria-hidden="true" />}
        </button>
    );
}

type HudRangeProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & { value: number; max: number; label: string };

/** Range input whose filled part is painted from a CSS variable, so the thumb and fill never drift apart. */
export function HudRange({ value, max, label, className = '', style, ...props }: HudRangeProps) {
    const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
    return (
        <input
            type="range"
            aria-label={label}
            value={value}
            max={max}
            className={`hud-range ${className}`}
            style={{ ...style, ['--p' as string]: `${percent}%` }}
            {...props}
        />
    );
}
