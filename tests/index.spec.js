import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import chalk from 'chalk';

import Deployator, { listEnvironments } from '../src/Deployator.js';
import * as sinon from 'sinon';


describe('Index', function () {

    function createRequiredOptions() {
        return {

            config: 'tests/config.cjs',
            environment: 'review',
        };
    }

    function createFakeDeployer(stubs) {

        if (!stubs) {
            stubs = {
                deployRelease: () => {
                },
                removeRelease: () => {
                },
                rollbackToPreviousRelease: () => {
                }
            };
        }

        return function (configuration) {
            return stubs;
        };
    }


    it('should not throw exception when configuration file exists', function () {
        assert.doesNotThrow(
            () => {
                new Deployator(
                    createRequiredOptions(),
                    createFakeDeployer()
                )
            }
        );
    });

    it('should throw exception when configuration file not exists', function () {
        assert.throws(
            () => {
                new Deployator(
                    {...createRequiredOptions(), ...{
                        config: 'file/that/does/not/exist/at/all.js',
                    }},
                    createFakeDeployer()
                )
            }
        );
    });

    it('should not throw exception when configuration file path is absolute and exists', function () {
        assert.doesNotThrow(
            () => {
                new Deployator(
                    {...createRequiredOptions(), ...{
                        config: path.join(import.meta.dirname, 'config.cjs'),
                    }},
                    createFakeDeployer()
                )
            }
        );
    });

    it('should throw exception when configuration file path is absolute and not exists', function () {
        assert.throws(
            () => {
                new Deployator(
                    {...createRequiredOptions(), ...{
                        config: path.join(import.meta.dirname, 'file/that/does/not/exist/at/all.js'),
                    }},
                    createFakeDeployer()
                )
            }
        );
    });

    it('should throw exception when environment not exists', function () {
        assert.throws(
            () => {
                new Deployator(
                    {...createRequiredOptions(), ...{
                        environment: 'weirdoEnvironmentName',
                    }},
                    createFakeDeployer()
                );
            }
        );
    });

    it('should call deployRelease', function () {

        let stubs               = {
            deployRelease: () => {
            },
            removeRelease: () => {
            },
            rollbackToPreviousRelease: () => {
            }
        };
        let fakeDeployer        = createFakeDeployer(stubs);
        const stubDeployRelease = sinon.spy(stubs, 'deployRelease');

        const deployator = new Deployator(
            createRequiredOptions(),
            fakeDeployer
        );
        deployator.deploy();

        assert.ok(stubDeployRelease.called);
    });

    it('should call removeRelease', function () {

        let stubs               = {
            deployRelease: () => {
            },
            removeRelease: () => {
            },
            rollbackToPreviousRelease: () => {
            }
        };
        let fakeDeployer        = createFakeDeployer(stubs);
        const stubRemoveRelease = sinon.spy(stubs, 'removeRelease');

        const deployator = new Deployator(
            {...createRequiredOptions(), ...{
                remove: true
            }},
            fakeDeployer
        );
        deployator.remove();

        assert.ok(stubRemoveRelease.called);
    });

    it('should call rollbackToPreviousRelease', function () {

        let stubs               = {
            deployRelease: () => {
            },
            removeRelease: () => {
            },
            rollbackToPreviousRelease: () => {
            }
        };
        let fakeDeployer        = createFakeDeployer(stubs);
        const stubRollbackToPreviousRelease = sinon.spy(stubs, 'rollbackToPreviousRelease');

        const deployator = new Deployator(
            {...createRequiredOptions(), ...{
                remove: true
            }},
            fakeDeployer
        );
        deployator.rollback();

        assert.ok(stubRollbackToPreviousRelease.called);
    });


    it('should enable debug option', function () {

        let fakeDeployer = createFakeDeployer();
        const spy        = sinon.spy(fakeDeployer);

        new Deployator(
            {...createRequiredOptions(), ...{
                debug: true
            }},
            spy
        );

        assert.ok(spy.getCall(0).args[0].debug);
    });

    it('should enable synchronize mode', function () {

        let fakeDeployer = createFakeDeployer();
        const spy        = sinon.spy(fakeDeployer);

        new Deployator(
            {...createRequiredOptions(), ...{
                synchronize: true
            }},
            spy
        );

        assert.strictEqual(spy.getCall(0).args[0].mode, 'synchronize');
    });

    it('should merge common and environment configuration', function () {

        let fakeDeployer = createFakeDeployer();
        const spy        = sinon.spy(fakeDeployer);

        new Deployator(
            {...createRequiredOptions(), ...{
                environment: 'preproduction'
            }},
            spy
        );

        let expectedConfiguration = {
            localPath: 'www',
            share: {},
            deployPath: '/opt/bitnami/apache2/htdocs/maxime/deployator/',
            host: 'preprod.example.com',
            username: 'user',
        };
        assert.deepStrictEqual(spy.getCall(0).args[0], expectedConfiguration);
    });

    it('should display a list of environments defined in the configuration file', function () {

        const argv = { config: path.join(import.meta.dirname, 'config.cjs') };
        const spy = sinon.spy(console, 'log');

        listEnvironments(argv);
        spy.restore();

        assert.strictEqual(spy.getCall(0).args[0], 'Available environments:');

        if (chalk.level > 0) {
            assert.strictEqual(spy.getCall(1).args[0], 'review        \u001b[32mroot\u001b[39m@\u001b[33mexample.test\u001b[39m:\u001b[31m/opt/bitnami/apache2/htdocs/maxime/deployator/undefined\u001b[39m\npreproduction \u001b[32muser\u001b[39m@\u001b[33mpreprod.example.com\u001b[39m:\u001b[31m/opt/bitnami/apache2/htdocs/maxime/deployator/\u001b[39m  ');
        } else {
            assert.strictEqual(spy.getCall(1).args[0], 'review        root@example.test:/opt/bitnami/apache2/htdocs/maxime/deployator/undefined\npreproduction user@preprod.example.com:/opt/bitnami/apache2/htdocs/maxime/deployator/  ');
        }
    });

    it('should pass the callback to the deployer', function () {

        const stubs = {
            deployRelease: sinon.stub(),
            removeRelease: sinon.stub(),
            rollbackToPreviousRelease: sinon.stub(),
        };
        const deployator = new Deployator(createRequiredOptions(), createFakeDeployer(stubs));
        const done       = () => {};

        deployator.deploy(done);
        deployator.remove(done);
        deployator.rollback(done);

        assert.ok(stubs.deployRelease.calledOnceWith(done));
        assert.ok(stubs.removeRelease.calledOnceWith(done));
        assert.ok(stubs.rollbackToPreviousRelease.calledOnceWith(done));
    });

    it('should load an ES module configuration file', function () {

        let fakeDeployer = createFakeDeployer();
        const spy        = sinon.spy(fakeDeployer);

        new Deployator(
            {...createRequiredOptions(), config: 'tests/config.mjs', branch: 'feature'},
            spy
        );

        assert.strictEqual(spy.getCall(0).args[0].deployPath, '/var/www/review/feature');
    });

    it('should display a message when no environment is defined', function () {

        const argv = { config: path.join(import.meta.dirname, 'config-without-environment.cjs') };
        const spy  = sinon.stub(console, 'log');

        listEnvironments(argv);
        spy.restore();

        assert.strictEqual(spy.getCall(0).args[0], 'There are no environments defined in the configuration file.');
    });
});
