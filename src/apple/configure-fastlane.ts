// @ts-expect-error - clack is ESM and TS complains about that. It works though
import clack from '@clack/prompts';
import * as Sentry from '@sentry/node';
import chalk from 'chalk';
import { traceStep } from '../telemetry';
import { abortIfCancelled } from '../utils/clack';
import { debug } from '../utils/debug';
import {
  shouldPrompt,
  getValueOrDefault,
  QUIET_MODE_DEFAULTS,
} from '../utils/quiet-mode';
import * as fastlane from './fastlane';

export async function configureFastlane({
  projectDir,
  orgSlug,
  projectSlug,
  quiet,
  configureFastlane: configureFastlaneFlag,
}: {
  projectDir: string;
  orgSlug: string;
  projectSlug: string;
  quiet?: boolean;
  configureFastlane?: boolean;
}) {
  debug(`Checking if Fastfile exists in directory: ${chalk.cyan(projectDir)}`);
  const isFastlaneAvailable = fastlane.fastFile(projectDir);
  Sentry.setTag('fastlane-exists', isFastlaneAvailable);
  if (!isFastlaneAvailable) {
    debug(`Fastfile not found, not configuring Fastlane`);
    // If fastlane is not available, we don't need to configure it and exit early.
    return;
  }

  let shouldAddLane: boolean;

  if (shouldPrompt(configureFastlaneFlag, quiet ?? false)) {
    debug(`Fastfile found, asking user if they want to configure Fastlane`);
    shouldAddLane = await abortIfCancelled(
      clack.confirm({
        message:
          'Found a Fastfile in your project. Do you want to configure a lane to upload debug symbols to Sentry?',
      }),
    );
    debug(`User wants to add lane: ${chalk.cyan(shouldAddLane.toString())}`);
  } else {
    shouldAddLane =
      getValueOrDefault(
        configureFastlaneFlag,
        QUIET_MODE_DEFAULTS.configureFastlane,
        quiet ?? false,
      ) ?? false;
    debug(`Using flag/default for Fastlane: ${chalk.cyan(shouldAddLane.toString())}`);
  }

  Sentry.setTag('fastlane-desired', shouldAddLane);

  if (shouldAddLane) {
    debug(`Adding Sentry lane to Fastlane`);
    const added = await traceStep('Configure fastlane', () =>
      fastlane.addSentryToFastlane(projectDir, orgSlug, projectSlug),
    );
    Sentry.setTag('fastlane-added', added);
    debug(`Fastlane added: ${chalk.cyan(added.toString())}`);

    if (added) {
      clack.log.step(
        'A new step was added to your fastlane file. Now and you build your project with fastlane, debug symbols and source context will be uploaded to Sentry.',
      );
    } else {
      clack.log.warn(
        'Could not edit your fastlane file to upload debug symbols to Sentry. Please follow the instructions at https://docs.sentry.io/platforms/apple/guides/ios/dsym/#fastlane',
      );
    }
  }
}
