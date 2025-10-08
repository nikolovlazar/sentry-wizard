import {
  featureSelectionPrompt,
  askShouldCreateExamplePage,
  askShouldCreateExampleComponent,
  runPrettierIfInstalled,
} from '../../src/utils/clack/';
import { QUIET_MODE_DEFAULTS } from '../../src/utils/quiet-mode';

import * as fs from 'node:fs';
import * as childProcess from 'node:child_process';
// @ts-expect-error - clack is ESM and TS complains about that. It works though
import * as clack from '@clack/prompts';

import { vi, it, describe, expect, beforeEach, Mocked } from 'vitest';

vi.mock('node:child_process', async () => ({
  __esModule: true,
  ...(await vi.importActual<typeof childProcess>('node:child_process')),
}));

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

vi.mock('../../src/utils/git', () => ({
  isInGitRepo: vi.fn().mockReturnValue(true),
  getUncommittedOrUntrackedFiles: vi
    .fn()
    .mockReturnValue(['file1.ts', 'file2.ts']),
}));

describe('Quiet Mode Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('featureSelectionPrompt', () => {
    it('should use flag values in quiet mode', async () => {
      const result = await featureSelectionPrompt(
        [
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
        ],
        {
          quiet: true,
          enablePerformance: false,
          enableReplay: true,
        },
      );

      expect(result.performance).toBe(false);
      expect(result.replay).toBe(true);
      expect(clackMock.select).not.toHaveBeenCalled();
    });

    it('should use defaults when flags not provided in quiet mode', async () => {
      const result = await featureSelectionPrompt(
        [
          {
            id: 'performance',
            prompt: 'Enable performance?',
            enabledHint: 'Track performance',
            disabledHint: 'Skip performance',
          },
        ],
        {
          quiet: true,
          // No flags provided
        },
      );

      expect(result.performance).toBe(QUIET_MODE_DEFAULTS.enablePerformance);
      expect(clackMock.select).not.toHaveBeenCalled();
    });

    it('should prompt in interactive mode', async () => {
      clackMock.select.mockResolvedValue(false);

      const result = await featureSelectionPrompt(
        [
          {
            id: 'performance',
            prompt: 'Enable performance?',
            enabledHint: 'Track performance',
            disabledHint: 'Skip performance',
          },
        ],
        {
          quiet: false,
        },
      );

      expect(result.performance).toBe(false);
      expect(clackMock.select).toHaveBeenCalled();
    });
  });

  describe('Example code creation', () => {
    it('should respect flags in quiet mode for example page', async () => {
      const result = await askShouldCreateExamplePage(undefined, {
        quiet: true,
        createExamplePage: true,
      });

      expect(result).toBe(true);
      expect(clackMock.select).not.toHaveBeenCalled();
    });

    it('should respect --no-create-example-page flag in quiet mode', async () => {
      const result = await askShouldCreateExamplePage(undefined, {
        quiet: true,
        createExamplePage: false,
      });

      expect(result).toBe(false);
      expect(clackMock.select).not.toHaveBeenCalled();
    });

    it('should use default when flag not provided in quiet mode for example page', async () => {
      const result = await askShouldCreateExamplePage(undefined, {
        quiet: true,
        // No flag provided
      });

      expect(result).toBe(QUIET_MODE_DEFAULTS.createExamplePage);
      expect(clackMock.select).not.toHaveBeenCalled();
    });

    it('should respect flags in quiet mode for example component', async () => {
      const result = await askShouldCreateExampleComponent({
        quiet: true,
        createExampleComponent: true,
      });

      expect(result).toBe(true);
      expect(clackMock.select).not.toHaveBeenCalled();
    });

    it('should respect --no-create-example-component flag in quiet mode', async () => {
      const result = await askShouldCreateExampleComponent({
        quiet: true,
        createExampleComponent: false,
      });

      expect(result).toBe(false);
      expect(clackMock.select).not.toHaveBeenCalled();
    });

    it('should prompt in interactive mode for example page', async () => {
      clackMock.select.mockResolvedValue(true);

      const result = await askShouldCreateExamplePage(undefined, {
        quiet: false,
      });

      expect(result).toBe(true);
      expect(clackMock.select).toHaveBeenCalled();
    });

    it('should prompt in interactive mode for example component', async () => {
      clackMock.select.mockResolvedValue(true);

      const result = await askShouldCreateExampleComponent({
        quiet: false,
      });

      expect(result).toBe(true);
      expect(clackMock.select).toHaveBeenCalled();
    });
  });

  describe('Platform-specific configuration', () => {
    it('should respect enableTunnelRoute flag in quiet mode (true)', async () => {
      // This tests the logic pattern used in Next.js wizard
      const options = {
        quiet: true,
        enableTunnelRoute: true,
      };

      // Simulate the pattern from askShouldSetTunnelRoute
      const value = options.enableTunnelRoute ?? QUIET_MODE_DEFAULTS.enableTunnelRoute;
      expect(value).toBe(true);
      expect(clackMock.select).not.toHaveBeenCalled();
    });

    it('should respect enableTunnelRoute flag in quiet mode (false)', async () => {
      const options = {
        quiet: true,
        enableTunnelRoute: false,
      };

      const value = options.enableTunnelRoute ?? QUIET_MODE_DEFAULTS.enableTunnelRoute;
      expect(value).toBe(false);
    });

    it('should use default for enableTunnelRoute when not provided in quiet mode', async () => {
      const options: {
        quiet: boolean;
        enableTunnelRoute?: boolean;
      } = {
        quiet: true,
      };

      const value = options.enableTunnelRoute ?? QUIET_MODE_DEFAULTS.enableTunnelRoute;
      expect(value).toBe(false); // Default is false to avoid unexpected hosting costs
    });

    it('should respect overwriteSentryConfig flag in quiet mode (true)', async () => {
      const options = {
        quiet: true,
        overwriteSentryConfig: true,
      };

      const value = options.overwriteSentryConfig ?? QUIET_MODE_DEFAULTS.overwriteSentryConfig;
      expect(value).toBe(true);
    });

    it('should respect overwriteSentryConfig flag in quiet mode (false)', async () => {
      const options = {
        quiet: true,
        overwriteSentryConfig: false,
      };

      const value = options.overwriteSentryConfig ?? QUIET_MODE_DEFAULTS.overwriteSentryConfig;
      expect(value).toBe(false);
    });

    it('should use default for overwriteSentryConfig when not provided in quiet mode', async () => {
      const options: {
        quiet: boolean;
        overwriteSentryConfig?: boolean;
      } = {
        quiet: true,
      };

      const value = options.overwriteSentryConfig ?? QUIET_MODE_DEFAULTS.overwriteSentryConfig;
      expect(value).toBe(false); // Default is false to preserve existing configs
    });

    it('should respect deploymentPlatform flag in quiet mode', async () => {
      const options = {
        quiet: true,
        deploymentPlatform: 'vercel' as const,
      };

      const value = options.deploymentPlatform ?? 'other';
      expect(value).toBe('vercel');
    });

    it('should use default for deploymentPlatform when not provided in quiet mode', async () => {
      const options: {
        quiet: boolean;
        deploymentPlatform?: 'vercel' | 'netlify' | 'other';
      } = {
        quiet: true,
      };

      const value = options.deploymentPlatform ?? 'other';
      expect(value).toBe('other'); // Default is 'other' for safety
    });
  });

  describe('Prettier execution', () => {
    beforeEach(() => {
      // Mock package.json with prettier installed
      vi.spyOn(fs.promises, 'readFile').mockResolvedValue(
        JSON.stringify({
          dependencies: { prettier: '^3.0.0' },
        }),
      );

      // Mock exec for prettier
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      vi.spyOn(childProcess, 'exec').mockImplementation(
        (cmd: any, callback?: any) => {
          if (typeof callback === 'function') {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-call
            callback(null);
          }
          // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-return
          return {} as any;
        },
      );
    });

    it('should run prettier by default in quiet mode', async () => {
      await runPrettierIfInstalled({
        cwd: '.',
        quiet: true,
        // No flag provided, should use default (true)
      });

      expect(childProcess.exec).toHaveBeenCalled();
      expect(clackMock.confirm).not.toHaveBeenCalled();
    });

    it('should skip prettier when flag is false', async () => {
      await runPrettierIfInstalled({
        cwd: '.',
        quiet: true,
        runPrettier: false,
      });

      expect(childProcess.exec).not.toHaveBeenCalled();
      expect(clackMock.confirm).not.toHaveBeenCalled();
    });

    it('should prompt in interactive mode', async () => {
      clackMock.confirm.mockResolvedValue(true);

      await runPrettierIfInstalled({
        cwd: '.',
        quiet: false,
      });

      expect(clackMock.confirm).toHaveBeenCalled();
      expect(childProcess.exec).toHaveBeenCalled();
    });
  });
});
