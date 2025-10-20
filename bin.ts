#!/usr/bin/env node
import { satisfies } from 'semver';
import { red } from './lib/Helper/Logging';

import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';

const NODE_VERSION_RANGE = '>=18.20.0';

// Have to run this above the other imports because they are importing clack that
// has the problematic imports.
if (!satisfies(process.version, NODE_VERSION_RANGE)) {
  red(
    `Sentry wizard requires Node.js ${NODE_VERSION_RANGE}. You are using Node.js ${process.version}. Please upgrade your Node.js version.`,
  );
  process.exit(1);
}

import { Integration, Platform } from './lib/Constants';
import { run } from './src/run';
import { WIZARD_VERSION } from './src/version';

export * from './lib/Setup';

const PRESELECTED_PROJECT_OPTIONS: Record<string, yargs.Options> = {
  'preSelectedProject.authToken': {
    describe: 'Preselected project auth token',
    hidden: true,
  },
  'preSelectedProject.selfHosted': {
    describe: 'Preselected project is self-hosted',
    hidden: true,
  },
  'preSelectedProject.dsn': {
    describe: 'Preselected project DSN',
    hidden: true,
  },
  'preSelectedProject.id': {
    describe: 'Preselected project id',
    hidden: true,
  },
  'preSelectedProject.projectSlug': {
    describe: 'Preselected project slug',
    hidden: true,
  },
  'preSelectedProject.projectName': {
    describe: 'Preselected project name',
    hidden: true,
  },
  'preSelectedProject.orgId': {
    describe: 'Preselected organization id',
    hidden: true,
  },
  'preSelectedProject.orgName': {
    describe: 'Preselected organization name',
    hidden: true,
  },
  'preSelectedProject.orgSlug': {
    describe: 'Preselected organization slug',
    hidden: true,
  },
};
const xcodeProjectDirOption: yargs.Options = {
  default: undefined,
  describe:
    'Path to the project containing the Xcode project file. Only applies to the Apple wizard.',
  type: 'string',
  // This is a hidden option because it is used as an internal option
  hidden: true,
};

// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
const argv = yargs(hideBin(process.argv), process.cwd())
  .options({
    debug: {
      default: false,
      describe: 'Enable verbose logging\nenv: SENTRY_WIZARD_DEBUG',
      type: 'boolean',
    },
    uninstall: {
      default: false,
      describe: 'Revert project setup process\nenv: SENTRY_WIZARD_UNINSTALL',
      type: 'boolean',
    },
    'skip-connect': {
      default: false,
      describe:
        'Skips the connection to the server\nenv: SENTRY_WIZARD_SKIP_CONNECT',
      type: 'boolean',
    },
    quiet: {
      default: false,
      describe:
        'Do not fallback to prompting user asking questions\nenv: SENTRY_WIZARD_QUIET',
      type: 'boolean',
    },
    i: {
      alias: 'integration',
      choices: Object.keys(Integration),
      describe:
        'Choose the integration to setup\nenv: SENTRY_WIZARD_INTEGRATION',
    },
    p: {
      alias: 'platform',
      choices: Object.keys(Platform),
      describe: 'Choose platform(s)\nenv: SENTRY_WIZARD_PLATFORM',
      type: 'array',
    },
    u: {
      alias: 'url',
      describe: 'The url to your Sentry installation\nenv: SENTRY_WIZARD_URL',
    },
    project: {
      type: 'string',
      describe: 'The Sentry project slug to use',
      defaultDescription: 'Select project during setup',
      default: undefined,
    },
    org: {
      type: 'string',
      describe: 'The Sentry org slug to use',
      defaultDescription: 'Select org during setup',
      default: undefined,
    },
    saas: {
      default: false,
      describe: 'Skip the self-hosted or SaaS URL selection process',
      defaultDescription: 'Select self-hosted or SaaS during setup',
      type: 'boolean',
    },
    'auth-token': {
      type: 'string',
      describe:
        'Sentry auth token for API access (required in quiet mode)\nenv: SENTRY_AUTH_TOKEN',
      default: undefined,
    },
    dsn: {
      type: 'string',
      describe: 'Sentry project DSN (required in quiet mode)',
      default: undefined,
    },
    s: {
      alias: 'signup',
      default: false,
      describe: 'Redirect to signup page if not logged in',
      type: 'boolean',
    },
    'disable-telemetry': {
      default: false,
      describe: "Don't send telemetry data to Sentry",
      type: 'boolean',
    },
    'promo-code': {
      alias: 'promo-code',
      describe: 'A promo code that will be applied during signup',
      type: 'string',
    },
    'force-install': {
      default: false,
      describe: 'Force install the SDK NPM package',
      type: 'boolean',
    },
    'ignore-git-changes': {
      default: false,
      describe: 'Ignore git changes in the project',
      type: 'boolean',
    },
    'xcode-project-dir': xcodeProjectDirOption,
    ...PRESELECTED_PROJECT_OPTIONS,

    // ===== NON-INTERACTIVE MODE FLAGS =====
    // All flags below are hidden until their implementation phase

    // Feature selection flags
    'enable-performance': {
      type: 'boolean',
      describe: 'Enable performance monitoring/tracing',
      default: undefined,
      hidden: false,
    },
    'enable-replay': {
      type: 'boolean',
      describe: 'Enable session replay (web and mobile)',
      default: undefined,
      hidden: false,
    },
    'enable-logs': {
      type: 'boolean',
      describe: 'Enable log collection',
      default: undefined,
      hidden: false,
    },

    // Example code flags
    'create-example-page': {
      type: 'boolean',
      describe: 'Create example test page',
      default: undefined,
      hidden: false,
    },
    'create-example-component': {
      type: 'boolean',
      describe: 'Create example component',
      default: undefined,
      hidden: false,
    },

    // Platform configuration flags
    'deployment-platform': {
      type: 'string',
      describe: 'Deployment platform (vercel, netlify, other) - Nuxt only',
      choices: ['vercel', 'netlify', 'other'],
      default: undefined,
      hidden: false,
    },
    'enable-tunnel-route': {
      type: 'boolean',
      describe: 'Route Sentry requests through Next.js server - Next.js only',
      default: undefined,
      hidden: false,
    },
    'overwrite-sentry-config': {
      type: 'boolean',
      describe: 'Overwrite existing Sentry configuration files',
      default: undefined,
      hidden: false,
    },

    // Mobile-specific flags
    'enable-feedback-widget': {
      type: 'boolean',
      describe: 'Enable user feedback widget - React Native only',
      default: undefined,
      hidden: false,
    },
    'run-pod-install': {
      type: 'boolean',
      describe: 'Run pod install for iOS - React Native only',
      default: undefined,
      hidden: false,
    },
    'package-manager': {
      type: 'string',
      describe: 'Package manager to use (spm, cocoapods) - iOS only',
      choices: ['spm', 'cocoapods'],
      default: undefined,
      hidden: false,
    },
    'configure-fastlane': {
      type: 'boolean',
      describe:
        'Configure Fastlane lane for iOS debug symbols upload - iOS only',
      default: undefined,
      hidden: false,
    },
    'app-build-gradle': {
      type: 'string',
      describe: 'Path to app build.gradle file - Android only',
      default: undefined,
      hidden: false,
    },

    // Build tool flags
    'build-tool': {
      type: 'string',
      describe: 'Build tool or bundler to use',
      choices: [
        'angular',
        'webpack',
        'vite',
        'rollup',
        'esbuild',
        'tsc',
        'create-react-app',
        'wrangler',
        'sentry-cli',
        'no-tool',
      ],
      default: undefined,
      hidden: false,
    },
    'skip-version-checks': {
      type: 'boolean',
      describe: 'Skip version compatibility checks',
      default: undefined,
      hidden: false,
    },
    'sveltekit-tracing-version': {
      type: 'string',
      describe: 'SvelteKit tracing version to use - SvelteKit only',
      choices: ['>=2.31.0', '<2.31.0', 'auto'],
      default: undefined,
      hidden: false,
    },

    // Dev experience flags
    'run-prettier': {
      type: 'boolean',
      describe: 'Run Prettier on modified files',
      default: undefined,
      hidden: false,
    },
    'configure-mcp': {
      type: 'boolean',
      describe: 'Configure MCP server integration',
      default: undefined,
      hidden: false,
    },
  })
  // This prevents `yargs` from trying to read the local package.json
  // as it's not available in the Node Single Executable Binary artifacts versions
  .version(WIZARD_VERSION).argv;

// @ts-expect-error - for some reason TS doesn't recognize the aliases as valid properties
// meaning it only knows e.g. u but not url. Maybe a bug in this old version of yargs?
// Can't upgrade yargs though without dropping support for Node 14.
void run(argv);
