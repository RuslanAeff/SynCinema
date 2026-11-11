/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  SynCinema - Video Player Component
 *  @author Ruslan Aliyev
 *  Full-featured video player with detach mode and subtitle overlay
 * ═══════════════════════════════════════════════════════════════════════════
 */

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Play, RotateCcw, Film, Maximize, Minimize, Volume2, VolumeX, Expand, Shrink, PictureInPicture2, Sun } from 'lucide-react';
import { formatTime } from '../utils/formatTime';
import { useI18n } from '../context/I18nContext';
import { SubtitleStyle } from '../types';
import { SubtitleOverlay } from './SubtitleOverlay';
import { EmptyStage } from './EmptyStage';
import { HudButton, HudRange, PlayButton, SkipButton } from './PlayerHud';
import { useTapGesture, useMediaQuery, FLOATING_HUD_QUERY } from '../hooks/usePlayerGestures';
import { useWorkspaceCopy } from '../i18n/workspace';

interface VideoPlayerProps {
    onVideoUpload: (file: File) => void;
    onUrlLoaderOpen: () => void;
    videoFile: File | null;
    videoObjectUrl: string | null;
    isPlaying: boolean;
    currentTime: number;
    duration: number;
    videoRef: React.RefObject<HTMLVideoElement | null>;
    togglePlay: () => void;
    handleSeek: (time: number) => void;
    setIsPlaying: (playing: boolean) => void;
    setCurrentTime: (time: number) => void;
    setDuration: (duration: number) => void;
    subtitleCues?: { id: string, startTime: number, endTime: number, text: string }[];
    subtitleOffset?: number;
    subtitleStyle?: SubtitleStyle;
    /** Video volume, owned by useVideoPlayer — the single source of truth shared with the sidebar. */
    videoVolume: number;
    videoMuted: boolean;
    onVideoVolumeChange: (volume: number) => void;
    onVideoMutedChange: (muted: boolean) => void;
    onTrackEvent?: (event: string) => void;
    onTrackWatchTime?: (seconds: number) => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
    videoFile,
    onVideoUpload,
    onUrlLoaderOpen,
    videoObjectUrl,
    isPlaying,
    currentTime,
    duration,
    videoRef,
    togglePlay,
    handleSeek,
    setIsPlaying,
    setCurrentTime,
    setDuration,
    subtitleCues = [],
    subtitleOffset = 0,
    subtitleStyle,
    videoVolume,
    videoMuted,
    onVideoVolumeChange,
    onVideoMutedChange,
    onTrackEvent,
    onTrackWatchTime,
}) => {
    const { t } = useI18n();
    const hud = useWorkspaceCopy().hud;
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showControls, setShowControls] = useState(true);
    // Video scaling: 'contain' keeps full frame (letterbox), 'cover' fills the screen (crops edges).
    // Default to 'cover' on touch devices so ultra-wide phones aren't letterboxed out of the box.
    const [fillMode, setFillMode] = useState<'contain' | 'cover'>(
        () => (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches ? 'cover' : 'contain')
    );
    const [isPiPActive, setIsPiPActive] = useState(false);
    // Software brightness (CSS filter on the video) — adjustable via left-edge vertical swipe
    const [brightness, setBrightness] = useState(1);
    // Orientation + input type drive the immersive (overlay-controls) layout and swipe gestures
    const [isLandscape, setIsLandscape] = useState(false);
    const [isTouchDevice, setIsTouchDevice] = useState(false);
    // Transient on-screen indicator for touch gestures (brightness / volume / seek feedback)
    const [gestureHint, setGestureHint] = useState<{ icon: 'vol' | 'bright' | 'fwd' | 'rwd'; value: string } | null>(null);
    const gestureHintTimeoutRef = useRef<number | null>(null);
    const controlsTimeoutRef = useRef<number | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Immersive = real fullscreen, or a touch device held in landscape.
    // In this mode controls overlay the video (so it fills the screen) and swipe gestures are active.
    const isImmersive = isFullscreen || (isTouchDevice && isLandscape);
    // Controls float over the picture (and auto-hide) everywhere except a narrow
    // portrait window, where they dock below the video so they never cover it.
    const isWideViewport = useMediaQuery(FLOATING_HUD_QUERY);
    const hudFloating = isImmersive || isWideViewport;

    // Touch gesture tracking (double-tap seek, vertical-swipe brightness/volume, single-tap controls)
    const touchStateRef = useRef({ startX: 0, startY: 0, startTime: 0, startVolume: 1, startBrightness: 1, side: 'right' as 'left' | 'right', isVerticalSwipe: false, moved: false });
    const lastTouchEndRef = useRef<number>(0);
    // Volume reached during a swipe, applied straight to the element for frame-accurate
    // feedback and committed to shared state once the gesture ends.
    const pendingVolumeRef = useRef<number | null>(null);
    const syncChannelRef = useRef<BroadcastChannel | null>(null);
    const sessionTokenRef = useRef<string>('');

    // Progress bar hover preview
    const [hoverTime, setHoverTime] = useState<number | null>(null);
    const [hoverPosition, setHoverPosition] = useState<number>(0);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const previewVideoRef = useRef<HTMLVideoElement>(null);
    const previewCanvasRef = useRef<HTMLCanvasElement>(null);
    const progressBarRef = useRef<HTMLDivElement>(null);
    const previewSeekTimeoutRef = useRef<number | null>(null);

    // Refs to hold current state for BroadcastChannel handler (avoids stale closures)
    const stateRef = useRef({
        videoObjectUrl,
        currentTime,
        isPlaying,
        duration,
        subtitleCues,
        subtitleOffset,
        subtitleStyle
    });

    // Keep refs updated
    useEffect(() => {
        stateRef.current = {
            videoObjectUrl,
            currentTime,
            isPlaying,
            duration,
            subtitleCues,
            subtitleOffset,
            subtitleStyle
        };
    }, [videoObjectUrl, currentTime, isPlaying, duration, subtitleCues, subtitleOffset, subtitleStyle]);

    // Track watch time when video is playing
    useEffect(() => {
        if (!isPlaying || !onTrackWatchTime) return;

        const interval = setInterval(() => {
            onTrackWatchTime(1); // Track 1 second of watch time
        }, 1000);

        return () => clearInterval(interval);
    }, [isPlaying, onTrackWatchTime]);

    // Initialize BroadcastChannel for detached player sync (runs once)
    useEffect(() => {
        // Generate a unique session token for secure BroadcastChannel communication
        const sessionToken = crypto.randomUUID();
        sessionTokenRef.current = sessionToken;

        const channel = new BroadcastChannel('syncinema-player-sync');
        syncChannelRef.current = channel;

        // Listen for messages from detached window
        channel.onmessage = (event: MessageEvent) => {
            const { type, payload, token } = event.data;

            // Reject messages without a valid session token
            if (token !== sessionTokenRef.current) return;

            const state = stateRef.current; // Always get fresh state from ref

            switch (type) {
                case 'DETACHED_READY':
                    // Detached window is ready - send current state
                    console.log('[Main] Detached window connected, sending state:', {
                        hasVideo: !!state.videoObjectUrl,
                        isPlaying: state.isPlaying,
                        currentTime: state.currentTime
                    });
                    if (state.videoObjectUrl) {
                        channel.postMessage({ type: 'SYNC_VIDEO_URL', payload: state.videoObjectUrl, token: sessionToken, timestamp: Date.now() });
                    }
                    channel.postMessage({
                        type: 'SYNC_STATE',
                        payload: { currentTime: state.currentTime, isPlaying: state.isPlaying, duration: state.duration },
                        token: sessionToken,
                        timestamp: Date.now()
                    });
                    if (state.subtitleCues.length > 0) {
                        channel.postMessage({
                            type: 'SYNC_SUBTITLES',
                            payload: { cues: state.subtitleCues, offset: state.subtitleOffset, style: state.subtitleStyle },
                            token: sessionToken,
                            timestamp: Date.now()
                        });
                    }
                    break;
                case 'DETACHED_PLAY':
                    if (!state.isPlaying) togglePlay();
                    break;
                case 'DETACHED_PAUSE':
                    if (state.isPlaying) togglePlay();
                    break;
                case 'DETACHED_SEEK':
                    handleSeek(payload);
                    break;
            }
        };

        return () => {
            channel.close();
        };
    }, [togglePlay, handleSeek]); // Only stable function references

    // Broadcast video URL when it changes
    useEffect(() => {
        if (syncChannelRef.current && videoObjectUrl) {
            syncChannelRef.current.postMessage({
                type: 'SYNC_VIDEO_URL',
                payload: videoObjectUrl,
                token: sessionTokenRef.current,
                timestamp: Date.now()
            });
        }
    }, [videoObjectUrl]);

    // Broadcast play/pause state
    useEffect(() => {
        if (syncChannelRef.current) {
            syncChannelRef.current.postMessage({
                type: isPlaying ? 'SYNC_PLAY' : 'SYNC_PAUSE',
                token: sessionTokenRef.current,
                timestamp: Date.now()
            });
        }
    }, [isPlaying]);

    // Broadcast subtitles (including style, so the detached window reflects live changes)
    useEffect(() => {
        if (syncChannelRef.current && subtitleCues.length > 0) {
            syncChannelRef.current.postMessage({
                type: 'SYNC_SUBTITLES',
                payload: { cues: subtitleCues, offset: subtitleOffset, style: subtitleStyle },
                token: sessionTokenRef.current,
                timestamp: Date.now()
            });
        }
    }, [subtitleCues, subtitleOffset, subtitleStyle]);

    // Broadcast seek periodically (for time sync)
    useEffect(() => {
        if (syncChannelRef.current && isPlaying) {
            const interval = setInterval(() => {
                syncChannelRef.current?.postMessage({
                    type: 'SYNC_STATE',
                    payload: { currentTime, isPlaying, duration },
                    token: sessionTokenRef.current,
                    timestamp: Date.now()
                });
            }, 2000); // Sync every 2 seconds
            return () => clearInterval(interval);
        }
    }, [currentTime, isPlaying, duration]);

    // Open detached window - pass session token via URL
    const openDetachedWindow = useCallback(() => {
        window.open(`/detached.html?token=${sessionTokenRef.current}`, 'SynCinema_Detached', 'width=960,height=600,resizable=yes');
    }, []);



    const handleUserActivity = useCallback(() => {
        setShowControls(true);
        if (controlsTimeoutRef.current) window.clearTimeout(controlsTimeoutRef.current);
        // Only auto-hide while actually playing — keep controls reachable when paused.
        // 5s of no interaction → slide the panel away (stable, consistent everywhere).
        if (isPlaying && hudFloating) {
            controlsTimeoutRef.current = window.setTimeout(() => setShowControls(false), 3000);
        }
    }, [isPlaying, hudFloating]);

    // Leaving the player while it plays tucks the controls away sooner.
    const handleMouseLeave = useCallback(() => {
        if (!isPlaying || !hudFloating) return;
        if (controlsTimeoutRef.current) window.clearTimeout(controlsTimeoutRef.current);
        controlsTimeoutRef.current = window.setTimeout(() => setShowControls(false), 700);
    }, [isPlaying, hudFloating]);

    // Double tap / double click: dismiss the control panel, or bring it back.
    const toggleControlsPanel = useCallback(() => {
        if (showControls) {
            if (controlsTimeoutRef.current) window.clearTimeout(controlsTimeoutRef.current);
            setShowControls(false);
        } else {
            handleUserActivity();
        }
    }, [showControls, handleUserActivity]);

    // Desktop mouse movement reveals the controls; ignore the synthetic mousemove a touch
    // tap emits right after touchend, otherwise it fights the single-tap show/hide toggle.
    const handleMouseMove = useCallback(() => {
        if (Date.now() - lastTouchEndRef.current < 800) return;
        handleUserActivity();
    }, [handleUserActivity]);

    useEffect(() => {
        if (isPlaying) handleUserActivity();
        else {
            setShowControls(true);
            if (controlsTimeoutRef.current) window.clearTimeout(controlsTimeoutRef.current);
        }
        return () => { if (controlsTimeoutRef.current) window.clearTimeout(controlsTimeoutRef.current); };
    }, [isPlaying, isImmersive, handleUserActivity]);

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
            setShowControls(true);
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    // Track orientation + pointer type to decide when to switch to the immersive (overlay) layout
    useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return;
        const mqLandscape = window.matchMedia('(orientation: landscape)');
        const mqCoarse = window.matchMedia('(pointer: coarse)');
        const update = () => {
            setIsLandscape(mqLandscape.matches);
            setIsTouchDevice(mqCoarse.matches);
        };
        update();
        mqLandscape.addEventListener('change', update);
        mqCoarse.addEventListener('change', update);
        return () => {
            mqLandscape.removeEventListener('change', update);
            mqCoarse.removeEventListener('change', update);
        };
    }, []);

    const toggleFullscreen = useCallback(async () => {
        if (!containerRef.current) return;
        if (!document.fullscreenElement) {
            try {
                await containerRef.current.requestFullscreen();
                // On mobile, lock to landscape for a proper cinema view (no-op/throws on desktop)
                const orientation = screen.orientation as (ScreenOrientation & { lock?: (o: string) => Promise<void> }) | undefined;
                if (orientation?.lock) {
                    orientation.lock('landscape').catch(() => { /* unsupported on desktop — ignore */ });
                }
            } catch (err) { console.error(err); }
        } else {
            try { screen.orientation?.unlock?.(); } catch { /* ignore */ }
            if (document.exitFullscreen) await document.exitFullscreen();
        }
    }, []);

    // Native Picture-in-Picture toggle
    const togglePiP = useCallback(async () => {
        const video = videoRef.current;
        if (!video) return;
        try {
            if (document.pictureInPictureElement) {
                await document.exitPictureInPicture();
            } else if (document.pictureInPictureEnabled) {
                await video.requestPictureInPicture();
            }
        } catch (err) {
            console.error('[PiP] Failed to toggle Picture-in-Picture:', err);
        }
    }, [videoRef]);

    // Keep PiP button state in sync with the browser
    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        const onEnter = () => setIsPiPActive(true);
        const onLeave = () => setIsPiPActive(false);
        video.addEventListener('enterpictureinpicture', onEnter);
        video.addEventListener('leavepictureinpicture', onLeave);
        return () => {
            video.removeEventListener('enterpictureinpicture', onEnter);
            video.removeEventListener('leavepictureinpicture', onLeave);
        };
    }, [videoRef, videoObjectUrl]);

    // Clean up gesture timers on unmount (VideoPlayer unmounts when switching to YouTube)
    useEffect(() => {
        return () => {
            if (gestureHintTimeoutRef.current) window.clearTimeout(gestureHintTimeoutRef.current);
            if (previewSeekTimeoutRef.current) window.clearTimeout(previewSeekTimeoutRef.current);
        };
    }, []);

    // Show a brief on-screen gesture hint (volume / seek), then fade out
    const flashGestureHint = useCallback((icon: 'vol' | 'bright' | 'fwd' | 'rwd', value: string) => {
        setGestureHint({ icon, value });
        if (gestureHintTimeoutRef.current) window.clearTimeout(gestureHintTimeoutRef.current);
        gestureHintTimeoutRef.current = window.setTimeout(() => setGestureHint(null), 700);
    }, []);

    // ─── Tap gestures ──────────────────────────────────────────────────────
    // One tap or click anywhere on the picture plays/pauses. A double tap hides or
    // reveals the control panel; on touch, the outer thirds seek ±10s instead.
    const registerTap = useTapGesture<{ x: number; touch: boolean }>(
        () => {
            togglePlay();
            onTrackEvent?.('playPauseCount');
        },
        ({ x, touch }) => {
            const video = videoRef.current;
            if (touch && isImmersive && video && (x < 1 / 3 || x > 2 / 3)) {
                const forward = x > 2 / 3;
                video.currentTime = forward
                    ? Math.min(video.duration || Infinity, video.currentTime + 10)
                    : Math.max(0, video.currentTime - 10);
                setCurrentTime(video.currentTime);
                flashGestureHint(forward ? 'fwd' : 'rwd', forward ? '+10s' : '-10s');
                onTrackEvent?.('seekCount');
                return;
            }
            toggleControlsPanel();
        },
    );

    const handleScreenClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        // Touch taps are handled in handleTouchEnd; skip the synthetic click that follows them.
        if (!videoObjectUrl || Date.now() - lastTouchEndRef.current < 600) return;
        const rect = e.currentTarget.getBoundingClientRect();
        registerTap({ x: (e.clientX - rect.left) / rect.width, touch: false });
    }, [videoObjectUrl, registerTap]);

    // ─── Touch gesture handlers (mobile) ───────────────────────────────────
    const handleTouchStart = useCallback((e: React.TouchEvent) => {
        if (e.touches.length !== 1) return;
        const touch = e.touches[0];
        const rect = containerRef.current?.getBoundingClientRect();
        const width = rect?.width || window.innerWidth;
        const relX = touch.clientX - (rect?.left ?? 0);
        pendingVolumeRef.current = null; // discard anything left by an interrupted swipe
        touchStateRef.current = {
            startX: touch.clientX,
            startY: touch.clientY,
            startTime: Date.now(),
            startVolume: videoRef.current?.volume ?? 1,
            startBrightness: brightness,
            // Which half the swipe began in: left = brightness, right = volume
            side: relX < width / 2 ? 'left' : 'right',
            isVerticalSwipe: false,
            moved: false,
        };
    }, [videoRef, brightness]);

    const handleTouchMove = useCallback((e: React.TouchEvent) => {
        if (e.touches.length !== 1) return;
        // Brightness/volume swipes only in the immersive cinema layout — keep normal page scroll in portrait
        if (!isImmersive) return;
        const touch = e.touches[0];
        const state = touchStateRef.current;
        const dx = touch.clientX - state.startX;
        const dy = touch.clientY - state.startY;

        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) state.moved = true;

        // Lock into a vertical-swipe gesture once it's clearly vertical
        if (!state.isVerticalSwipe && Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx) * 1.5) {
            state.isVerticalSwipe = true;
        }

        if (state.isVerticalSwipe) {
            const rect = containerRef.current?.getBoundingClientRect();
            const height = rect?.height || window.innerHeight;
            const delta = -dy / height; // swipe up = increase
            if (state.side === 'left') {
                // Left half → screen brightness (software, via CSS filter on the video)
                const next = Math.max(0.2, Math.min(1.5, state.startBrightness + delta * 1.3));
                setBrightness(next);
                flashGestureHint('bright', `${Math.round(next * 100)}%`);
            } else if (videoRef.current) {
                // Right half → volume
                const next = Math.max(0, Math.min(1, state.startVolume + delta));
                videoRef.current.volume = next;
                pendingVolumeRef.current = next;
                flashGestureHint('vol', `${Math.round(next * 100)}%`);
            }
        }
    }, [isImmersive, videoRef, flashGestureHint]);

    const handleTouchEnd = useCallback((e: React.TouchEvent) => {
        const state = touchStateRef.current;
        // Mark the moment a touch ended so the synthetic mouse-click that follows can be ignored
        lastTouchEndRef.current = Date.now();

        // A vertical brightness/volume swipe consumes the gesture — no tap handling.
        // Commit the swiped volume now so the sidebar slider agrees with the player.
        if (state.isVerticalSwipe) {
            if (pendingVolumeRef.current !== null) {
                onVideoVolumeChange(pendingVolumeRef.current);
                pendingVolumeRef.current = null;
                onTrackEvent?.('volumeAdjustments');
            }
            return;
        }
        if (state.moved) return; // a horizontal drag / scroll, not a tap

        const tapX = e.changedTouches[0]?.clientX ?? state.startX;
        const rect = containerRef.current?.getBoundingClientRect();
        const width = rect?.width || window.innerWidth;
        registerTap({ x: (tapX - (rect?.left ?? 0)) / width, touch: true });
    }, [onTrackEvent, onVideoVolumeChange, registerTap]);

    // Keyboard Shortcuts (Pro Workflow)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Ignore when typing in inputs
            if ((e.target as HTMLElement).closest('input, textarea, select, button, [role="tab"], [contenteditable="true"], [role="dialog"]')) return;

            const video = videoRef.current;
            if (!video && !['Space', 'KeyK'].includes(e.code)) return;

            switch (e.code) {
                // Play/Pause
                case 'Space':
                case 'KeyK':
                    e.preventDefault();
                    togglePlay();
                    onTrackEvent?.('playPauseCount');
                    break;

                // Seek 5 seconds
                case 'ArrowLeft':
                    e.preventDefault();
                    if (video) {
                        video.currentTime = Math.max(0, video.currentTime - 5);
                        setCurrentTime(video.currentTime);
                        onTrackEvent?.('seekCount');
                    }
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    if (video) {
                        video.currentTime = Math.min(video.duration, video.currentTime + 5);
                        setCurrentTime(video.currentTime);
                        onTrackEvent?.('seekCount');
                    }
                    break;

                // J-K-L Playback (Pro editing style)
                case 'KeyJ':
                    e.preventDefault();
                    if (video) {
                        // Rewind: decrease playback rate or seek back
                        if (video.playbackRate > 0) {
                            video.playbackRate = Math.max(0.25, video.playbackRate - 0.5);
                        }
                        video.currentTime = Math.max(0, video.currentTime - 2);
                    }
                    break;
                case 'KeyL':
                    e.preventDefault();
                    if (video) {
                        // Fast forward: increase playback rate or seek forward
                        if (video.paused) {
                            video.play();
                        }
                        video.playbackRate = Math.min(4, video.playbackRate + 0.5);
                        video.currentTime = Math.min(video.duration, video.currentTime + 2);
                    }
                    break;

                // Frame stepping (requires pause)
                case 'Comma': // < key - Previous frame
                    e.preventDefault();
                    if (video) {
                        video.pause();
                        // Typically 1 frame ≈ 1/30 second (assuming 30fps)
                        video.currentTime = Math.max(0, video.currentTime - (1 / 30));
                        setCurrentTime(video.currentTime);
                    }
                    break;
                case 'Period': // > key - Next frame
                    e.preventDefault();
                    if (video) {
                        video.pause();
                        video.currentTime = Math.min(video.duration, video.currentTime + (1 / 30));
                        setCurrentTime(video.currentTime);
                    }
                    break;

                // Volume control — routed through shared state so the sidebar slider
                // and the player slider never drift apart. The element's own value is
                // kept in sync by useVideoPlayer, so it's a safe read for the delta.
                case 'ArrowUp':
                    e.preventDefault();
                    if (video) onVideoVolumeChange(Math.min(1, video.volume + 0.1));
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    if (video) onVideoVolumeChange(Math.max(0, video.volume - 0.1));
                    break;

                // Jump to start/end
                case 'Home':
                    e.preventDefault();
                    if (video) {
                        video.currentTime = 0;
                        setCurrentTime(0);
                    }
                    break;
                case 'End':
                    e.preventDefault();
                    if (video) {
                        video.currentTime = video.duration;
                        setCurrentTime(video.duration);
                    }
                    break;

                // Fullscreen
                case 'KeyF':
                    e.preventDefault();
                    toggleFullscreen();
                    break;

                // Mute toggle
                case 'KeyM':
                    e.preventDefault();
                    if (video) onVideoMutedChange(!video.muted);
                    break;

                // Reset playback speed
                case 'Backspace':
                    e.preventDefault();
                    if (video) video.playbackRate = 1;
                    break;

                // Number keys (0-9) - Jump to percentage
                case 'Digit0':
                case 'Digit1':
                case 'Digit2':
                case 'Digit3':
                case 'Digit4':
                case 'Digit5':
                case 'Digit6':
                case 'Digit7':
                case 'Digit8':
                case 'Digit9':
                    e.preventDefault();
                    if (video && video.duration) {
                        const percent = parseInt(e.code.replace('Digit', '')) / 10;
                        video.currentTime = video.duration * percent;
                        setCurrentTime(video.currentTime);
                    }
                    break;
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [togglePlay, toggleFullscreen, onVideoVolumeChange, onVideoMutedChange]); // videoRef is ref, stable

    // Progress bar hover preview handlers
    const handleProgressHover = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (!progressBarRef.current || !duration) return;

        const rect = progressBarRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percentage = Math.max(0, Math.min(1, x / rect.width));
        const time = percentage * duration;

        setHoverTime(time);
        setHoverPosition(x);

        // Each seek on the hidden preview video costs a decode, so debounce: a fast
        // sweep across the bar should decode where the pointer settles, not every
        // pixel it passed over. The time label above still follows the pointer live.
        if (previewVideoRef.current && videoObjectUrl) {
            if (previewSeekTimeoutRef.current) window.clearTimeout(previewSeekTimeoutRef.current);
            previewSeekTimeoutRef.current = window.setTimeout(() => {
                previewSeekTimeoutRef.current = null;
                if (previewVideoRef.current) previewVideoRef.current.currentTime = time;
            }, 120);
        }
    }, [duration, videoObjectUrl]);

    const handleProgressLeave = useCallback(() => {
        if (previewSeekTimeoutRef.current) {
            window.clearTimeout(previewSeekTimeoutRef.current);
            previewSeekTimeoutRef.current = null;
        }
        setHoverTime(null);
        setPreviewImage(null);
    }, []);

    // Capture frame when preview video seeks
    useEffect(() => {
        const previewVideo = previewVideoRef.current;
        const canvas = previewCanvasRef.current;

        // Only attach if video is loaded
        if (!previewVideo || !canvas || !videoObjectUrl) return;

        const handleSeeked = () => {
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Ensure video has dimensions
            if (previewVideo.videoWidth === 0 || previewVideo.videoHeight === 0) return;

            // Set canvas size to match video aspect ratio
            const aspectRatio = previewVideo.videoWidth / previewVideo.videoHeight;
            canvas.width = 160;
            canvas.height = Math.round(160 / aspectRatio);

            // Draw current frame
            ctx.drawImage(previewVideo, 0, 0, canvas.width, canvas.height);

            try {
                setPreviewImage(canvas.toDataURL('image/jpeg', 0.7));
            } catch (e) {
                console.error('[Preview] Failed to capture frame:', e);
            }
        };

        // Also capture immediately if video is already seeked
        const handleLoadedData = () => {
            if (previewVideo.readyState >= 2) {
                handleSeeked();
            }
        };

        previewVideo.addEventListener('seeked', handleSeeked);
        previewVideo.addEventListener('loadeddata', handleLoadedData);

        return () => {
            previewVideo.removeEventListener('seeked', handleSeeked);
            previewVideo.removeEventListener('loadeddata', handleLoadedData);
        };
    }, [videoObjectUrl]); // Re-run when video changes

    const seekBy = (delta: number) => {
        const video = videoRef.current;
        if (!video) return;
        video.currentTime = Math.max(0, Math.min(video.duration || Infinity, video.currentTime + delta));
        setCurrentTime(video.currentTime);
        onTrackEvent?.('seekCount');
    };
    const hudHidden = hudFloating && !showControls;

    return (
        <div
            ref={containerRef}
            data-tour="video-area"
            className={`cinema-player flex-1 min-h-0 flex flex-col relative bg-black ${hudFloating ? 'has-floating-hud' : ''} ${isFullscreen && !showControls ? 'cursor-none' : ''}`}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            <div
                className={`cinema-screen flex-1 min-h-0 flex items-center justify-center relative overflow-hidden ${isImmersive ? 'touch-none' : 'touch-manipulation'} ${videoObjectUrl ? 'cursor-pointer' : ''}`}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onClick={handleScreenClick}
            >
                {videoObjectUrl ? (
                    <video
                        ref={videoRef}
                        src={videoObjectUrl}
                        playsInline
                        className={`absolute inset-0 w-full h-full ${fillMode === 'cover' ? 'object-cover' : 'object-contain'}`}
                        style={{ filter: brightness !== 1 ? `brightness(${brightness})` : undefined }}
                        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                        onEnded={() => setIsPlaying(false)}
                    />
                ) : (
                    <EmptyStage onVideoUpload={onVideoUpload} onUrlLoaderOpen={onUrlLoaderOpen} />
                )}
                {/* Paused indicator — purely visual; the tap itself is handled by the screen. */}
                {videoObjectUrl && !isPlaying && (
                    <div className="hud-paused" aria-hidden="true">
                        <span><Play size={34} fill="currentColor" strokeWidth={0} style={{ marginLeft: 4 }} /></span>
                    </div>
                )}

                {/* Subtitle Overlay — positioned relative to the video area, distance adjustable */}
                <SubtitleOverlay
                    cues={subtitleCues}
                    currentTime={currentTime}
                    offset={subtitleOffset}
                    style={subtitleStyle}
                    liftForControls={hudFloating && showControls && !!videoObjectUrl}
                />

                {/* Touch gesture hint (volume / seek feedback) */}
                {gestureHint && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-40">
                        <div className="hud-toast">
                            {gestureHint.icon === 'vol' && <Volume2 size={22} />}
                            {gestureHint.icon === 'bright' && <Sun size={22} />}
                            {gestureHint.icon === 'fwd' && <RotateCcw size={22} className="-scale-x-100" />}
                            {gestureHint.icon === 'rwd' && <RotateCcw size={22} />}
                            <span>{gestureHint.value}</span>
                        </div>
                    </div>
                )}
            </div>

            {videoObjectUrl && hudFloating && <div className={`hud-scrim ${hudHidden ? 'is-hidden' : ''}`} aria-hidden="true" />}

            {/* Transport — a floating glass panel over the picture, docked below it on narrow portrait screens */}
            {videoObjectUrl && (
            <div
                className={`player-hud ${hudFloating ? 'is-floating' : 'is-docked'} ${hudHidden ? 'is-hidden' : ''}`}
                onMouseEnter={handleUserActivity}
                onPointerDown={handleUserActivity}
                aria-hidden={hudHidden || undefined}
            >
                {/* Timeline with hover preview */}
                <div className="hud-timeline">
                    <span className="hud-time">{formatTime(currentTime)}</span>
                    <div ref={progressBarRef} className="hud-track">
                        {hoverTime !== null && (
                            <div className="hud-preview" style={{ left: hoverPosition }}>
                                {previewImage
                                    ? <img src={previewImage} alt="" />
                                    : <div className="hud-preview-empty" />}
                                <span>{formatTime(hoverTime)}</span>
                            </div>
                        )}

                        {/* Hover/click layer over the range: drives the preview and seeks on click */}
                        <div
                            className="absolute inset-x-0 -inset-y-2 z-10 cursor-pointer"
                            onMouseMove={handleProgressHover}
                            onMouseLeave={handleProgressLeave}
                            onClick={(e) => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                handleSeek(((e.clientX - rect.left) / rect.width) * duration);
                            }}
                        />

                        <HudRange
                            min={0}
                            max={duration || 0}
                            step="any"
                            value={currentTime}
                            label={hud.position}
                            onChange={(e) => handleSeek(parseFloat(e.target.value))}
                            className="hud-scrubber pointer-events-none"
                            tabIndex={-1}
                        />
                    </div>
                    <span className="hud-time is-end">{formatTime(duration)}</span>
                </div>

                <div className="hud-row">
                    <div className="hud-group">
                        <div className="hud-volume">
                            <HudButton label={videoMuted ? hud.unmute : hud.mute} onClick={() => onVideoMutedChange(!videoMuted)}>
                                {videoMuted || videoVolume === 0 ? <VolumeX size={20} strokeWidth={1.75} /> : <Volume2 size={20} strokeWidth={1.75} />}
                            </HudButton>
                            <HudRange
                                min={0}
                                max={1}
                                step={0.05}
                                value={videoMuted ? 0 : videoVolume}
                                label={hud.volume}
                                onChange={(e) => { onVideoVolumeChange(parseFloat(e.target.value)); onTrackEvent?.('volumeAdjustments'); }}
                                className="hud-volume-range"
                            />
                        </div>
                    </div>

                    <div className="hud-group hud-group-center">
                        <SkipButton direction="back" label={hud.back} onClick={() => seekBy(-10)} />
                        <PlayButton isPlaying={isPlaying} label={isPlaying ? t.player.pause : t.player.play} onClick={() => { togglePlay(); onTrackEvent?.('playPauseCount'); }} />
                        <SkipButton direction="forward" label={hud.forward} onClick={() => seekBy(10)} />
                    </div>

                    <div className="hud-group hud-group-end">
                        {/* Fill / Fit — fixes letterboxing on ultra-wide phones */}
                        <HudButton label={fillMode === 'cover' ? hud.fit : hud.fill} active={fillMode === 'cover'} onClick={() => setFillMode(m => (m === 'cover' ? 'contain' : 'cover'))}>
                            {fillMode === 'cover' ? <Shrink size={19} strokeWidth={1.75} /> : <Expand size={19} strokeWidth={1.75} />}
                        </HudButton>
                        <HudButton label={hud.pip} active={isPiPActive} onClick={togglePiP} className="hud-desktop-only">
                            <PictureInPicture2 size={19} strokeWidth={1.75} />
                        </HudButton>
                        <HudButton label={t.player.detach} onClick={() => { openDetachedWindow(); onTrackEvent?.('detachOpened'); }} className="hud-desktop-only">
                            <Film size={19} strokeWidth={1.75} />
                        </HudButton>
                        <HudButton label={isFullscreen ? t.player.exitFullscreen : t.player.fullscreen} onClick={() => { toggleFullscreen(); onTrackEvent?.('fullscreenToggles'); }}>
                            {isFullscreen ? <Minimize size={19} strokeWidth={1.75} /> : <Maximize size={19} strokeWidth={1.75} />}
                        </HudButton>
                    </div>
                </div>
            </div>
            )}

            {/* Hidden Preview Video for Thumbnail Extraction */}
            {videoObjectUrl && (
                <>
                    <video
                        ref={previewVideoRef}
                        src={videoObjectUrl}
                        className="hidden"
                        muted
                        preload="metadata"
                    />
                    <canvas ref={previewCanvasRef} className="hidden" />
                </>
            )}
        </div>
    );
};
