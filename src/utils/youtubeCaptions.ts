/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  SynCinema - YouTube Caption Suppression
 *  @author Ruslan Aliyev
 *
 *  YouTube turns its own captions on by itself — when the video's language
 *  differs from the browser's, or when the viewer's account says "always show
 *  captions". With our controls hidden nobody can switch them off, and they
 *  pile up underneath SynCinema's own subtitles.
 *
 *  cc_load_policy=0 alone does not stop that, and the captions module is only
 *  loaded once playback starts, so it is unloaded again on every PLAYING.
 * ═══════════════════════════════════════════════════════════════════════════
 */

/** Current players call the module "captions"; older HTML5 builds used "cc". */
const CAPTION_MODULES = ['captions', 'cc'] as const;

/** The two undocumented IFrame API calls this relies on. */
export interface CaptionControllablePlayer {
    unloadModule?: (module: string) => void;
    setOption?: (module: string, option: string, value: unknown) => void;
}

/**
 * Hide YouTube's own captions. Never throws: the calls are undocumented and
 * may be missing or reject on some player builds, and a failure here must not
 * break playback.
 */
export const suppressNativeCaptions = (player: CaptionControllablePlayer | null | undefined): void => {
    if (!player) return;

    for (const module of CAPTION_MODULES) {
        try {
            // An empty track switches the captions off even if the module stays loaded.
            player.setOption?.(module, 'track', {});
        } catch {
            // Module not loaded yet or not supported by this build.
        }
        try {
            player.unloadModule?.(module);
        } catch {
            // Same as above.
        }
    }
};
