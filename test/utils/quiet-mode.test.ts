import {
  shouldPrompt,
  getValueOrDefault,
  ensureRequiredInQuietMode,
  QUIET_MODE_DEFAULTS,
} from '../../src/utils/quiet-mode';

import { describe, it, expect } from 'vitest';

describe('Quiet Mode Utilities', () => {
  describe('shouldPrompt', () => {
    it('should prompt when quiet mode is off', () => {
      expect(shouldPrompt(undefined, false)).toBe(true);
      expect(shouldPrompt(true, false)).toBe(true);
      expect(shouldPrompt(false, false)).toBe(true);
    });

    it('should not prompt when quiet mode is on', () => {
      expect(shouldPrompt(undefined, true)).toBe(false);
      expect(shouldPrompt(true, true)).toBe(false);
      expect(shouldPrompt(false, true)).toBe(false);
    });
  });

  describe('getValueOrDefault', () => {
    it('should use flag value when provided', () => {
      expect(getValueOrDefault(true, false, false)).toBe(true);
      expect(getValueOrDefault(false, true, true)).toBe(false);
    });

    it('should use default in quiet mode when flag not provided', () => {
      expect(getValueOrDefault(undefined, true, true)).toBe(true);
      expect(getValueOrDefault(undefined, false, true)).toBe(false);
    });

    it('should return undefined in interactive mode when flag not provided', () => {
      expect(getValueOrDefault(undefined, true, false)).toBe(undefined);
    });
  });

  describe('ensureRequiredInQuietMode', () => {
    it('should not throw in interactive mode', () => {
      expect(() => ensureRequiredInQuietMode(undefined, 'test', false)).not.toThrow();
    });

    it('should not throw when flag provided in quiet mode', () => {
      expect(() => ensureRequiredInQuietMode('value', 'test', true)).not.toThrow();
    });

    it('should throw when flag missing in quiet mode', () => {
      expect(() => ensureRequiredInQuietMode(undefined, 'org-slug', true)).toThrow(
        /--org-slug/,
      );
    });

    it('should include helpful error message', () => {
      expect(() => ensureRequiredInQuietMode(undefined, 'url', true)).toThrow(
        /Either provide the flag or run without --quiet for interactive mode/,
      );
    });
  });

  describe('QUIET_MODE_DEFAULTS', () => {
    it('should have safe defaults', () => {
      expect(QUIET_MODE_DEFAULTS.enablePerformance).toBe(true);
      expect(QUIET_MODE_DEFAULTS.createExamplePage).toBe(false);
      expect(QUIET_MODE_DEFAULTS.overwriteSentryConfig).toBe(false);
    });

    it('should enable recommended Sentry features by default', () => {
      expect(QUIET_MODE_DEFAULTS.enablePerformance).toBe(true);
      expect(QUIET_MODE_DEFAULTS.enableReplay).toBe(true);
      expect(QUIET_MODE_DEFAULTS.enableLogs).toBe(true);
    });

    it('should not modify user code without permission', () => {
      expect(QUIET_MODE_DEFAULTS.createExamplePage).toBe(false);
      expect(QUIET_MODE_DEFAULTS.createExampleComponent).toBe(false);
      expect(QUIET_MODE_DEFAULTS.overwriteSentryConfig).toBe(false);
    });

    it('should have safe platform defaults', () => {
      expect(QUIET_MODE_DEFAULTS.enableTunnelRoute).toBe(false);
    });

    it('should run prettier by default (safe operation)', () => {
      expect(QUIET_MODE_DEFAULTS.runPrettier).toBe(true);
    });

    it('should not configure optional dev tools by default', () => {
      expect(QUIET_MODE_DEFAULTS.configureMcp).toBe(false);
      expect(QUIET_MODE_DEFAULTS.configureFastlane).toBe(false);
    });
  });
});
