import { describe, it, expect, vi } from 'vitest';
import { suppressNativeCaptions } from './youtubeCaptions';

describe('suppressNativeCaptions', () => {
    it('clears the track and unloads both caption module names', () => {
        const player = { unloadModule: vi.fn(), setOption: vi.fn() };

        suppressNativeCaptions(player);

        expect(player.setOption).toHaveBeenCalledWith('captions', 'track', {});
        expect(player.setOption).toHaveBeenCalledWith('cc', 'track', {});
        expect(player.unloadModule).toHaveBeenCalledWith('captions');
        expect(player.unloadModule).toHaveBeenCalledWith('cc');
    });

    it('still unloads the module when clearing the track throws', () => {
        const player = {
            unloadModule: vi.fn(),
            setOption: vi.fn(() => { throw new Error('module not loaded'); }),
        };

        expect(() => suppressNativeCaptions(player)).not.toThrow();
        expect(player.unloadModule).toHaveBeenCalledWith('captions');
    });

    it('tolerates a player build without these calls', () => {
        expect(() => suppressNativeCaptions({})).not.toThrow();
        expect(() => suppressNativeCaptions(null)).not.toThrow();
    });
});
