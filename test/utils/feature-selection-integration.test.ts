import { featureSelectionPrompt } from '../../src/utils/clack/';
import { QUIET_MODE_DEFAULTS } from '../../src/utils/quiet-mode';

// @ts-expect-error - clack is ESM and TS complains about that. It works though
import * as clack from '@clack/prompts';

import { vi, it, describe, expect, beforeEach, Mocked } from 'vitest';

vi.mock('@clack/prompts', () => ({
  log: {
    info: vi.fn(),
    success: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
  outro: vi.fn(),
  text: vi.fn(),
  confirm: vi.fn(),
  cancel: vi.fn(),
  isCancel: vi.fn().mockReturnValue(false),
  spinner: vi
    .fn()
    .mockImplementation(() => ({ start: vi.fn(), stop: vi.fn() })),
  select: vi.fn(),
}));

const clackMock = clack as Mocked<typeof clack>;

describe('Feature Selection Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('featureSelectionPrompt with all three features', () => {
    const features = [
      {
        id: 'performance',
        prompt: 'Enable performance?',
        enabledHint: 'Track performance',
        disabledHint: 'Skip performance',
      },
      {
        id: 'replay',
        prompt: 'Enable replay?',
        enabledHint: 'Track replays',
        disabledHint: 'Skip replays',
      },
      {
        id: 'logs',
        prompt: 'Enable logs?',
        enabledHint: 'Send logs',
        disabledHint: 'Skip logs',
      },
    ] as const;

    it('should use explicit flag values in quiet mode', async () => {
      const result = await featureSelectionPrompt(features, {
        quiet: true,
        enablePerformance: false,
        enableReplay: true,
        enableLogs: false,
      });

      expect(result.performance).toBe(false);
      expect(result.replay).toBe(true);
      expect(result.logs).toBe(false);
      expect(clackMock.select).not.toHaveBeenCalled();
    });

    it('should use defaults when flags not provided in quiet mode', async () => {
      const result = await featureSelectionPrompt(features, {
        quiet: true,
        // No flags provided
      });

      expect(result.performance).toBe(QUIET_MODE_DEFAULTS.enablePerformance);
      expect(result.replay).toBe(QUIET_MODE_DEFAULTS.enableReplay);
      expect(result.logs).toBe(QUIET_MODE_DEFAULTS.enableLogs);
      expect(clackMock.select).not.toHaveBeenCalled();
    });

    it('should prompt in interactive mode', async () => {
      clackMock.select
        .mockResolvedValueOnce(true) // performance
        .mockResolvedValueOnce(false) // replay
        .mockResolvedValueOnce(true); // logs

      const result = await featureSelectionPrompt(features, {
        quiet: false,
      });

      expect(result.performance).toBe(true);
      expect(result.replay).toBe(false);
      expect(result.logs).toBe(true);
      expect(clackMock.select).toHaveBeenCalledTimes(3);
    });

    it('should use flag value even when other flags missing in quiet mode', async () => {
      const result = await featureSelectionPrompt(features, {
        quiet: true,
        enablePerformance: false,
        // enableReplay not provided
        enableLogs: true,
      });

      expect(result.performance).toBe(false);
      expect(result.replay).toBe(QUIET_MODE_DEFAULTS.enableReplay); // uses default
      expect(result.logs).toBe(true);
      expect(clackMock.select).not.toHaveBeenCalled();
    });
  });

  describe('featureSelectionPrompt with performance and replay only', () => {
    const features = [
      {
        id: 'performance',
        prompt: 'Enable performance?',
        enabledHint: 'Track performance',
      },
      {
        id: 'replay',
        prompt: 'Enable replay?',
        enabledHint: 'Track replays',
      },
    ] as const;

    it('should use explicit flags in quiet mode (Next.js/Remix/Angular/SvelteKit/Nuxt pattern)', async () => {
      const result = await featureSelectionPrompt(features, {
        quiet: true,
        enablePerformance: true,
        enableReplay: false,
      });

      expect(result.performance).toBe(true);
      expect(result.replay).toBe(false);
      expect(clackMock.select).not.toHaveBeenCalled();
    });

    it('should prompt in interactive mode', async () => {
      clackMock.select
        .mockResolvedValueOnce(false) // performance
        .mockResolvedValueOnce(true); // replay

      const result = await featureSelectionPrompt(features, {
        quiet: false,
      });

      expect(result.performance).toBe(false);
      expect(result.replay).toBe(true);
      expect(clackMock.select).toHaveBeenCalledTimes(2);
    });
  });

  describe('featureSelectionPrompt with logs only (Apple pattern)', () => {
    const features = [
      {
        id: 'logs',
        prompt: 'Enable logs?',
        enabledHint: 'Send logs',
      },
    ] as const;

    it('should use explicit flag in quiet mode', async () => {
      const result = await featureSelectionPrompt(features, {
        quiet: true,
        enableLogs: false,
      });

      expect(result.logs).toBe(false);
      expect(clackMock.select).not.toHaveBeenCalled();
    });

    it('should use default when flag not provided in quiet mode', async () => {
      const result = await featureSelectionPrompt(features, {
        quiet: true,
        // No flag provided
      });

      expect(result.logs).toBe(QUIET_MODE_DEFAULTS.enableLogs);
      expect(clackMock.select).not.toHaveBeenCalled();
    });

    it('should prompt in interactive mode', async () => {
      clackMock.select.mockResolvedValueOnce(true);

      const result = await featureSelectionPrompt(features, {
        quiet: false,
      });

      expect(result.logs).toBe(true);
      expect(clackMock.select).toHaveBeenCalledTimes(1);
    });
  });

  describe('Mixed mode scenarios', () => {
    const features = [
      {
        id: 'performance',
        prompt: 'Enable performance?',
      },
      {
        id: 'replay',
        prompt: 'Enable replay?',
      },
      {
        id: 'logs',
        prompt: 'Enable logs?',
      },
    ] as const;

    it('should handle quiet=false with flags provided (flags ignored, prompts shown)', async () => {
      clackMock.select
        .mockResolvedValueOnce(true)
        .mockResolvedValueOnce(true)
        .mockResolvedValueOnce(true);

      const result = await featureSelectionPrompt(features, {
        quiet: false,
        enablePerformance: false, // Should be ignored in interactive mode
        enableReplay: false, // Should be ignored in interactive mode
        enableLogs: false, // Should be ignored in interactive mode
      });

      // User selections from prompts should win
      expect(result.performance).toBe(true);
      expect(result.replay).toBe(true);
      expect(result.logs).toBe(true);
      expect(clackMock.select).toHaveBeenCalledTimes(3);
    });

    it('should handle all flags as false in quiet mode', async () => {
      const result = await featureSelectionPrompt(features, {
        quiet: true,
        enablePerformance: false,
        enableReplay: false,
        enableLogs: false,
      });

      expect(result.performance).toBe(false);
      expect(result.replay).toBe(false);
      expect(result.logs).toBe(false);
      expect(clackMock.select).not.toHaveBeenCalled();
    });

    it('should handle all flags as true in quiet mode', async () => {
      const result = await featureSelectionPrompt(features, {
        quiet: true,
        enablePerformance: true,
        enableReplay: true,
        enableLogs: true,
      });

      expect(result.performance).toBe(true);
      expect(result.replay).toBe(true);
      expect(result.logs).toBe(true);
      expect(clackMock.select).not.toHaveBeenCalled();
    });
  });
});
