import yargs from 'yargs';
import type { WizardOptions } from '../../src/utils/types';
import { describe, it, expect } from 'vitest';

describe('CLI Flag Parsing', () => {
  describe('Type definitions', () => {
    it('should accept all new WizardOptions fields', () => {
      const options: WizardOptions = {
        telemetryEnabled: true,
        quiet: true,
        enablePerformance: true,
        enableReplay: false,
        enableLogs: true,
        createExamplePage: true,
        createExampleComponent: false,
        deploymentPlatform: 'vercel',
        enableTunnelRoute: true,
        overwriteSentryConfig: false,
        enableFeedbackWidget: true,
        runPodInstall: true,
        packageManager: 'spm',
        configureFastlane: false,
        appBuildGradle: '/path/to/build.gradle',
        buildTool: 'webpack',
        skipVersionChecks: false,
        sveltekitTracingVersion: 'auto',
        runPrettier: true,
        configureMcp: false,
      };
      expect(options).toBeDefined();
      expect(options.enablePerformance).toBe(true);
      expect(options.deploymentPlatform).toBe('vercel');
    });

    it('should accept undefined values for all optional fields', () => {
      const options: WizardOptions = {
        telemetryEnabled: false,
      };
      expect(options.enablePerformance).toBeUndefined();
      expect(options.quiet).toBeUndefined();
    });
  });

  describe('Feature selection flags', () => {
    it('should parse --enable-performance', () => {
      const argv = yargs(['--enable-performance']).option(
        'enable-performance',
        { type: 'boolean' },
      ).argv;
      expect(argv.enablePerformance).toBe(true);
    });

    it('should parse --no-enable-performance', () => {
      const argv = yargs(['--no-enable-performance']).option(
        'enable-performance',
        { type: 'boolean' },
      ).argv;
      expect(argv.enablePerformance).toBe(false);
    });

    it('should parse --enable-replay', () => {
      const argv = yargs(['--enable-replay']).option('enable-replay', {
        type: 'boolean',
      }).argv;
      expect(argv.enableReplay).toBe(true);
    });

    it('should parse --enable-logs', () => {
      const argv = yargs(['--enable-logs']).option('enable-logs', {
        type: 'boolean',
      }).argv;
      expect(argv.enableLogs).toBe(true);
    });
  });

  describe('Example code flags', () => {
    it('should parse --create-example-page', () => {
      const argv = yargs(['--create-example-page']).option(
        'create-example-page',
        { type: 'boolean' },
      ).argv;
      expect(argv.createExamplePage).toBe(true);
    });

    it('should parse --no-create-example-page', () => {
      const argv = yargs(['--no-create-example-page']).option(
        'create-example-page',
        { type: 'boolean' },
      ).argv;
      expect(argv.createExamplePage).toBe(false);
    });

    it('should parse --create-example-component', () => {
      const argv = yargs(['--create-example-component']).option(
        'create-example-component',
        { type: 'boolean' },
      ).argv;
      expect(argv.createExampleComponent).toBe(true);
    });

    it('should parse --no-create-example-component', () => {
      const argv = yargs(['--no-create-example-component']).option(
        'create-example-component',
        { type: 'boolean' },
      ).argv;
      expect(argv.createExampleComponent).toBe(false);
    });
  });

  describe('Platform configuration flags', () => {
    it('should parse --deployment-platform with valid choices', () => {
      const argv = yargs(['--deployment-platform', 'vercel']).option(
        'deployment-platform',
        {
          type: 'string',
          choices: ['vercel', 'netlify', 'other'],
        },
      ).argv;
      expect(argv.deploymentPlatform).toBe('vercel');
    });

    it('should reject invalid deployment platform', () => {
      expect(() => {
        yargs(['--deployment-platform', 'invalid']).option(
          'deployment-platform',
          {
            type: 'string',
            choices: ['vercel', 'netlify', 'other'],
          },
        ).argv;
      }).toThrow();
    });

    it('should parse --enable-tunnel-route', () => {
      const argv = yargs(['--enable-tunnel-route']).option(
        'enable-tunnel-route',
        { type: 'boolean' },
      ).argv;
      expect(argv.enableTunnelRoute).toBe(true);
    });

    it('should parse --no-enable-tunnel-route', () => {
      const argv = yargs(['--no-enable-tunnel-route']).option(
        'enable-tunnel-route',
        { type: 'boolean' },
      ).argv;
      expect(argv.enableTunnelRoute).toBe(false);
    });

    it('should parse --overwrite-sentry-config', () => {
      const argv = yargs(['--overwrite-sentry-config']).option(
        'overwrite-sentry-config',
        { type: 'boolean' },
      ).argv;
      expect(argv.overwriteSentryConfig).toBe(true);
    });

    it('should parse --no-overwrite-sentry-config', () => {
      const argv = yargs(['--no-overwrite-sentry-config']).option(
        'overwrite-sentry-config',
        { type: 'boolean' },
      ).argv;
      expect(argv.overwriteSentryConfig).toBe(false);
    });
  });

  describe('Mobile-specific flags', () => {
    it('should parse --enable-feedback-widget', () => {
      const argv = yargs(['--enable-feedback-widget']).option(
        'enable-feedback-widget',
        { type: 'boolean' },
      ).argv;
      expect(argv.enableFeedbackWidget).toBe(true);
    });

    it('should parse --no-enable-feedback-widget', () => {
      const argv = yargs(['--no-enable-feedback-widget']).option(
        'enable-feedback-widget',
        { type: 'boolean' },
      ).argv;
      expect(argv.enableFeedbackWidget).toBe(false);
    });

    it('should parse --run-pod-install', () => {
      const argv = yargs(['--run-pod-install']).option('run-pod-install', {
        type: 'boolean',
      }).argv;
      expect(argv.runPodInstall).toBe(true);
    });

    it('should parse --no-run-pod-install', () => {
      const argv = yargs(['--no-run-pod-install']).option('run-pod-install', {
        type: 'boolean',
      }).argv;
      expect(argv.runPodInstall).toBe(false);
    });

    it('should parse --package-manager with valid choices', () => {
      const argv = yargs(['--package-manager', 'cocoapods']).option(
        'package-manager',
        {
          type: 'string',
          choices: ['spm', 'cocoapods'],
        },
      ).argv;
      expect(argv.packageManager).toBe('cocoapods');
    });

    it('should reject invalid package manager', () => {
      expect(() => {
        yargs(['--package-manager', 'invalid']).option('package-manager', {
          type: 'string',
          choices: ['spm', 'cocoapods'],
        }).argv;
      }).toThrow();
    });

    it('should parse --configure-fastlane', () => {
      const argv = yargs(['--configure-fastlane']).option(
        'configure-fastlane',
        { type: 'boolean' },
      ).argv;
      expect(argv.configureFastlane).toBe(true);
    });

    it('should parse --no-configure-fastlane', () => {
      const argv = yargs(['--no-configure-fastlane']).option(
        'configure-fastlane',
        { type: 'boolean' },
      ).argv;
      expect(argv.configureFastlane).toBe(false);
    });

    it('should parse --app-build-gradle', () => {
      const argv = yargs([
        '--app-build-gradle',
        '/path/to/build.gradle',
      ]).option('app-build-gradle', { type: 'string' }).argv;
      expect(argv.appBuildGradle).toBe('/path/to/build.gradle');
    });
  });

  describe('Build tool flags', () => {
    it('should parse --build-tool with valid choices', () => {
      const argv = yargs(['--build-tool', 'webpack']).option('build-tool', {
        type: 'string',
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
      }).argv;
      expect(argv.buildTool).toBe('webpack');
    });

    it('should reject invalid build tool', () => {
      expect(() => {
        yargs(['--build-tool', 'invalid']).option('build-tool', {
          type: 'string',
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
        }).argv;
      }).toThrow();
    });

    it('should parse --skip-version-checks', () => {
      const argv = yargs(['--skip-version-checks']).option(
        'skip-version-checks',
        { type: 'boolean' },
      ).argv;
      expect(argv.skipVersionChecks).toBe(true);
    });

    it('should parse --no-skip-version-checks', () => {
      const argv = yargs(['--no-skip-version-checks']).option(
        'skip-version-checks',
        { type: 'boolean' },
      ).argv;
      expect(argv.skipVersionChecks).toBe(false);
    });

    it('should parse --sveltekit-tracing-version with valid choices', () => {
      const argv = yargs(['--sveltekit-tracing-version', '>=2.31.0']).option(
        'sveltekit-tracing-version',
        {
          type: 'string',
          choices: ['>=2.31.0', '<2.31.0', 'auto'],
        },
      ).argv;
      expect(argv.sveltekitTracingVersion).toBe('>=2.31.0');
    });

    it('should reject invalid sveltekit-tracing-version', () => {
      expect(() => {
        yargs(['--sveltekit-tracing-version', 'invalid']).option(
          'sveltekit-tracing-version',
          {
            type: 'string',
            choices: ['>=2.31.0', '<2.31.0', 'auto'],
          },
        ).argv;
      }).toThrow();
    });
  });

  describe('Developer experience flags', () => {
    it('should parse --run-prettier', () => {
      const argv = yargs(['--run-prettier']).option('run-prettier', {
        type: 'boolean',
      }).argv;
      expect(argv.runPrettier).toBe(true);
    });

    it('should parse --no-run-prettier', () => {
      const argv = yargs(['--no-run-prettier']).option('run-prettier', {
        type: 'boolean',
      }).argv;
      expect(argv.runPrettier).toBe(false);
    });

    it('should parse --configure-mcp', () => {
      const argv = yargs(['--configure-mcp']).option('configure-mcp', {
        type: 'boolean',
      }).argv;
      expect(argv.configureMcp).toBe(true);
    });

    it('should parse --no-configure-mcp', () => {
      const argv = yargs(['--no-configure-mcp']).option('configure-mcp', {
        type: 'boolean',
      }).argv;
      expect(argv.configureMcp).toBe(false);
    });
  });

  describe('Combined flags', () => {
    it('should parse multiple flags together', () => {
      const argv = yargs([
        '--quiet',
        '--enable-performance',
        '--no-enable-replay',
        '--create-example-page',
        '--deployment-platform',
        'vercel',
        '--build-tool',
        'webpack',
      ])
        .option('quiet', { type: 'boolean' })
        .option('enable-performance', { type: 'boolean' })
        .option('enable-replay', { type: 'boolean' })
        .option('create-example-page', { type: 'boolean' })
        .option('deployment-platform', {
          type: 'string',
          choices: ['vercel', 'netlify', 'other'],
        })
        .option('build-tool', {
          type: 'string',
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
        }).argv;

      expect(argv.quiet).toBe(true);
      expect(argv.enablePerformance).toBe(true);
      expect(argv.enableReplay).toBe(false);
      expect(argv.createExamplePage).toBe(true);
      expect(argv.deploymentPlatform).toBe('vercel');
      expect(argv.buildTool).toBe('webpack');
    });
  });
});
