/**
 * Quiet Mode Utilities
 *
 * These utilities handle the logic for determining when to prompt users
 * vs. when to use flag values or defaults in quiet mode.
 */

/**
 * Determines if we should prompt the user for a value.
 *
 * @param flagValue - The value from CLI flag (undefined if not provided)
 * @param quietMode - Whether quiet mode is enabled
 * @returns true if we should prompt, false if we should use flag/default
 */
export function shouldPrompt(flagValue: unknown, quietMode: boolean): boolean {
  if (!quietMode) {
    return true;
  }

  if (flagValue !== undefined) {
    return false;
  }

  // If quiet mode is on and flag is not provided, still don't prompt
  // (we'll use the default value)
  return false;
}

/**
 * Gets the value to use: flag value, default, or triggers prompt.
 *
 * @param flagValue - Value from CLI flag
 * @param defaultValue - Default value to use in quiet mode
 * @param quietMode - Whether quiet mode is enabled
 * @returns The value to use
 */
export function getValueOrDefault<T>(
  flagValue: T | undefined,
  defaultValue: T,
  quietMode: boolean,
): T | undefined {
  if (flagValue !== undefined) {
    return flagValue;
  }

  if (quietMode) {
    return defaultValue;
  }

  // If no flag value set or default defined, return undefined to trigger prompt
  return undefined;
}

/**
 * Validates that required flags are provided in quiet mode.
 * Throws an error with helpful message if missing.
 *
 * @param flagValue - The flag value to check
 * @param flagName - Name of the flag for error message
 * @param quietMode - Whether quiet mode is enabled
 * @throws Error if quiet mode is on and flag is missing
 */
export function ensureRequiredInQuietMode(
  flagValue: unknown,
  flagName: string,
  quietMode: boolean,
): void {
  if (quietMode && flagValue === undefined) {
    throw new Error(
      `The --${flagName} flag is required when using --quiet mode. ` +
        `Either provide the flag or run without --quiet for interactive mode.`,
    );
  }
}

/**
 * Default values for flags in quiet mode.
 * These are used when a flag is not provided in quiet mode.
 */
export const QUIET_MODE_DEFAULTS = {
  enablePerformance: true,
  enableReplay: true,
  enableLogs: true,

  createExamplePage: false,
  createExampleComponent: false,

  enableTunnelRoute: false, // Can increase hosting costs
  overwriteSentryConfig: false, // Don't destroy existing configs

  enableFeedbackWidget: false,
  runPodInstall: true,
  configureFastlane: false,

  skipVersionChecks: false, // Safety first

  runPrettier: true, // Safe, improves code quality
  configureMcp: false, // Optional dev tool
} as const;
