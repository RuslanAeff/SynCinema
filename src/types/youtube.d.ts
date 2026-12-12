// YouTube IFrame API type definitions
declare namespace YT {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- intentional idiom: interface describes the instance shape of the external YT.Player global, class below supplies its `new` constructor signature.
    interface Player {
        playVideo(): void;
        pauseVideo(): void;
        stopVideo(): void;
        seekTo(seconds: number, allowSeekAhead: boolean): void;
        setVolume(volume: number): void;
        getVolume(): number;
        mute(): void;
        unMute(): void;
        isMuted(): boolean;
        getDuration(): number;
        getCurrentTime(): number;
        getPlayerState(): number;
        getPlaybackQuality(): string;
        getAvailableQualityLevels(): string[];
        /**
         * Deprecated by YouTube and a no-op on many videos — the player treats it as a
         * suggestion at best. Kept because it is the only quality lever the API exposes.
         */
        setPlaybackQuality(suggestedQuality: string): void;
        /** Same caveat as setPlaybackQuality; absent on some player builds. */
        setPlaybackQualityRange?(minQuality: string, maxQuality: string): void;
        getIframe(): HTMLIFrameElement;
        destroy(): void;
        /** Undocumented; used to keep YouTube's own captions off. */
        unloadModule?(module: string): void;
        /** Undocumented; used to keep YouTube's own captions off. */
        setOption?(module: string, option: string, value: unknown): void;
    }

    interface PlayerEvent {
        target: Player;
        data: number;
    }

    /** onPlaybackQualityChange reports a quality token, not a numeric state. */
    interface QualityChangeEvent {
        target: Player;
        data: string;
    }

    interface PlayerOptions {
        videoId?: string;
        width?: number | string;
        height?: number | string;
        playerVars?: {
            autoplay?: 0 | 1;
            controls?: 0 | 1;
            modestbranding?: 0 | 1;
            rel?: 0 | 1;
            showinfo?: 0 | 1;
            fs?: 0 | 1;
            playsinline?: 0 | 1;
            origin?: string;
            /** 0 asks YouTube not to force its captions on. Not enough on its own. */
            cc_load_policy?: 0 | 1;
            /** 3 hides video annotations. */
            iv_load_policy?: 1 | 3;
            /** Legacy quality hint. Modern players usually ignore it; harmless to send. */
            vq?: string;
        };
        events?: {
            onReady?: (event: PlayerEvent) => void;
            onStateChange?: (event: PlayerEvent) => void;
            onPlaybackQualityChange?: (event: QualityChangeEvent) => void;
            onError?: (event: PlayerEvent) => void;
        };
    }

    const PlayerState: {
        UNSTARTED: -1;
        ENDED: 0;
        PLAYING: 1;
        PAUSED: 2;
        BUFFERING: 3;
        CUED: 5;
    };

    // eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- intentional idiom: see interface Player above.
    class Player {
        constructor(element: HTMLElement | string, options: PlayerOptions);
    }
}
