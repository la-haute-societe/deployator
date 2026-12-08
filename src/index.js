#!/usr/bin/env node

import Deployator, { listEnvironments } from './Deployator.js';
import Deployer from 'ssh-deploy-release';
import chalk from 'chalk';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import initializeConfiguration from './initialize-configuration.js';

yargs(hideBin(process.argv))
    .scriptName('deployator')
    .command({
        command: 'list [--config]',
        desc: 'List available environments',
        handler: (argv) => run(() => {
          listEnvironments(argv);
        })
    })
    .command({
        command: 'deploy [--config] [--environment] [--debug] [--synchronize]',
        desc: 'Deploy release to the remote server',
        handler: (argv) => run(() => {
            const deployator = new Deployator(argv, Deployer);
            deployator.deploy(setExitCode);
        })
    })
    .command({
        command: 'remove [--config] [--environment] [--debug]',
        desc: 'Remove release from the remote server',
        handler: (argv) => run(() => {
            const deployator = new Deployator(argv, Deployer);
            deployator.remove(setExitCode);
        })
    })
    .command({
        command: 'rollback [--config] [--environment] [--debug]',
        desc: 'Rollback to the previous release',
        handler: (argv) => run(() => {
          const deployator = new Deployator(argv, Deployer);
          deployator.rollback(setExitCode);
        })
    })
    .command({
        command: 'init [--config]',
        desc: 'Initialize configuration file',
        handler: (argv) => run(() => {
            initializeConfiguration(argv.config);
        })
    })
    .demandCommand()
    .option('config', {
        alias: 'c',
        describe: 'path of configuration file',
    })
    .option('environment', {
        alias: 'e',
        describe: 'environment name (example: review, preproduction)',
    })
    .option('debug', {
        alias: 'd',
        describe: 'Enable debug mode',
        boolean: true,
    })
    .option('synchronize', {
        alias: 's',
        describe: 'Enable synchronize mode',
        boolean: true,
    })
    .help()
    .showHelpOnFail()
    .parse();

/**
 * Run a command handler, displaying errors without stack trace
 * @param handler
 */
function run(handler) {
    try {
        handler();
    } catch (error) {
        console.error(chalk.red(error.message));
        process.exit(1);
    }
}

/**
 * Set a failure exit code if an operation failed
 * The error has already been displayed by ssh-deploy-release
 * @param error
 */
function setExitCode(error) {
    if (error) {
        process.exitCode = 1;
    }
}
