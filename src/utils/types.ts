export interface SentryProjectData {
  id: string;
  slug: string;
  organization: {
    id: string;
    name: string;
    slug: string;
  };
  keys: [{ dsn: { public: string } }];
}

export type PreselectedProject = {
  project: SentryProjectData;
  authToken: string;
  selfHosted: boolean;
};

export type WizardOptions = {
  /**
   * Controls whether the wizard should send telemetry data to Sentry.
   */
  telemetryEnabled: boolean;

  /**
   * The promo code to use while signing up for Sentry.
   * This can be passed via the --promo-code arg.
   */
  promoCode?: string;

  /**
   * The url of the Sentry instance to use.
   * This can be passed via the `-u` or `--url` arg.
   */
  url?: string;

  /**
   * The org to pre-select in the wizard.
   * This can be passed via the `--org` arg.
   * Example: `--org my-org`
   */
  orgSlug?: string;

  /**
   * Project slug to pre-select in the wizard.
   * This can be passed via the `--project` arg.
   * Example: `--project my-project`
   */
  projectSlug?: string;

  /**
   * If this option is set, the wizard will skip the self-hosted or SaaS
   * selection step and directly assume that the wizard is used for Sentry SaaS.
   */
  saas?: boolean;

  /**
   * If this is set, the wizard will skip the login and project selection step.
   */
  preSelectedProject?: PreselectedProject;

  /**
   * Sentry auth token for API access. Required in quiet mode to bypass browser login.
   * Can also be provided via SENTRY_AUTH_TOKEN environment variable.
   */
  authToken?: string;

  /**
   * Sentry project DSN. Required in quiet mode along with auth token.
   */
  dsn?: string;

  /**
   * Force-install the SDK package to continue with the installation in case
   * any package manager checks are failing (e.g. peer dependency versions).
   *
   * Use with caution and only if you know what you're doing.
   *
   * Does not apply to all wizard flows (currently NPM only)
   */
  forceInstall?: boolean;

  /**
   * Used when the wizard command is copied from partner sites (e.g. Vercel)
   * to display login/signup instructions specific to organizations provisioned
   * through the partner.
   */
  comingFrom?: string;

  /**
   * If this is set, the wizard will ignore any git changes in the project and not prompt for confirmation.
   */
  ignoreGitChanges?: boolean;

  // ===== NON-INTERACTIVE MODE FLAGS =====

  /**
   * Quiet mode flag - when enabled, the wizard will not prompt for user input
   * and will use flag values or defaults instead.
   */
  quiet?: boolean;

  // Feature selection
  /**
   * Enable performance monitoring/tracing.
   * Default in quiet mode: true
   */
  enablePerformance?: boolean;

  /**
   * Enable session replay (web and mobile).
   * Default in quiet mode: true
   */
  enableReplay?: boolean;

  /**
   * Enable log collection.
   * Default in quiet mode: true
   */
  enableLogs?: boolean;

  // Example code
  /**
   * Create example test page.
   * Default in quiet mode: false
   */
  createExamplePage?: boolean;

  /**
   * Create example component.
   * Default in quiet mode: false
   */
  createExampleComponent?: boolean;

  // Platform configuration
  /**
   * Deployment platform selection (Nuxt only).
   * Options: 'vercel', 'netlify', 'other'
   * Default in quiet mode: 'other'
   */
  deploymentPlatform?: 'vercel' | 'netlify' | 'other';

  /**
   * Route Sentry requests through Next.js server (Next.js only).
   * Default in quiet mode: false
   */
  enableTunnelRoute?: boolean;

  /**
   * Overwrite existing Sentry configuration files.
   * Default in quiet mode: false
   */
  overwriteSentryConfig?: boolean;

  // Mobile specific
  /**
   * Enable user feedback widget (React Native only).
   * Default in quiet mode: false
   */
  enableFeedbackWidget?: boolean;

  /**
   * Run pod install for iOS (React Native only).
   * Default in quiet mode: true
   */
  runPodInstall?: boolean;

  /**
   * Package manager to use for iOS.
   * Options: 'spm', 'cocoapods'
   * Default in quiet mode: 'spm'
   */
  packageManager?: 'spm' | 'cocoapods';

  /**
   * Configure Fastlane lane for iOS debug symbols upload.
   * Default in quiet mode: false
   */
  configureFastlane?: boolean;

  /**
   * Path to app's build.gradle file (Android only).
   */
  appBuildGradle?: string;

  // Build tools
  /**
   * Build tool or bundler to use for source maps.
   * Options: 'angular', 'webpack', 'vite', 'rollup', 'esbuild', 'tsc',
   *          'create-react-app', 'wrangler', 'sentry-cli', 'no-tool'
   * Required when using source maps wizard in quiet mode.
   */
  buildTool?:
    | 'angular'
    | 'webpack'
    | 'vite'
    | 'rollup'
    | 'esbuild'
    | 'tsc'
    | 'create-react-app'
    | 'wrangler'
    | 'sentry-cli'
    | 'no-tool';

  /**
   * Skip version compatibility checks.
   * Default in quiet mode: false
   */
  skipVersionChecks?: boolean;

  /**
   * SvelteKit tracing version override.
   * Options: '>=2.31.0', '<2.31.0', 'auto'
   * Default in quiet mode: 'auto'
   */
  sveltekitTracingVersion?: '>=2.31.0' | '<2.31.0' | 'auto';

  // Dev experience
  /**
   * Run Prettier on modified files.
   * Default in quiet mode: true
   */
  runPrettier?: boolean;

  /**
   * Configure MCP server integration.
   * Default in quiet mode: false
   */
  configureMcp?: boolean;
};

export interface Feature {
  id: string;
  prompt: string;
  enabledHint?: string;
  disabledHint?: string;
}
