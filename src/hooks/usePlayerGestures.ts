import { useCallback, useEffect, useRef, useState } from 'react';

/** Window in which a second tap turns a single tap into a double tap. */
export const DOUBLE_TAP_MS = 260;

/**
 * Tells a single tap/click apart from a double one.
 *
 * The single action waits out the double-tap window instead of firing on the
 * first tap: a double tap would otherwise pause and resume playback in quick
 * succession, and every synced external audio track would stutter with it.
 */
export function useTapGesture<T>(onSingle: (info: T) => void, onDouble: (info: T) => void) {
    const timerRef = useRef<number | null>(null);
    const singleRef = useRef(onSingle);
    const doubleRef = useRef(onDouble);

    useEffect(() => {
        singleRef.current = onSingle;
        doubleRef.current = onDouble;
    });

    useEffect(() => () => {
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    }, []);

    return useCallback((info: T) => {
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
            doubleRef.current(info);
            return;
        }
        timerRef.current = window.setTimeout(() => {
            timerRef.current = null;
            singleRef.current(info);
        }, DOUBLE_TAP_MS);
    }, []);
}

/** Subscribes to a media query and re-renders when it flips. */
export function useMediaQuery(query: string) {
    const [matches, setMatches] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches);
    useEffect(() => {
        if (!window.matchMedia) return;
        const mq = window.matchMedia(query);
        const update = () => setMatches(mq.matches);
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, [query]);
    return matches;
}

/** Above this width the controls float over the picture; below it they dock under it. */
export const FLOATING_HUD_QUERY = '(min-width: 641px)';
