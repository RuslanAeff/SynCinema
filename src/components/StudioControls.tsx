import React from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Native <select> with the platform arrow replaced by a vector chevron.
 * Keeping the native element preserves keyboard, screen-reader and mobile
 * picker behaviour; only the drawing is ours, so the arrow matches every
 * other icon's stroke weight instead of depending on the font.
 */
export function StudioSelect({ className = '', children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
    return (
        <span className={`studio-select ${className}`}>
            <select {...props}>{children}</select>
            <ChevronDown size={14} strokeWidth={2} aria-hidden="true" />
        </span>
    );
}

/** Two-state switch; the whole pill is the hit area and reports itself as a switch. */
export function StudioSwitch({ checked, onChange, label }: { checked: boolean; onChange: (next: boolean) => void; label: string }) {
    return (
        <button type="button" role="switch" aria-checked={checked} aria-label={label} className="studio-switch" onClick={() => onChange(!checked)}>
            <span aria-hidden="true" />
        </button>
    );
}
