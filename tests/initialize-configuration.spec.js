import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import initializeConfiguration from '../src/initialize-configuration.js';
import Deployator from '../src/Deployator.js';
import * as sinon from 'sinon';

describe('Initialize configuration', function () {
    afterEach(function () {
        // Un-stub console.info, if needed
        if (console.info.restore) {
            console.info.restore();
        }
        if (console.warn.restore) {
            console.warn.restore();
        }
    });

    it ('should create the configuration file when given a relative file path', function () {
        const relativeFilePath = '__test__deployator-configuration.js';

        // Create a stub to monitor calls to console.info. Using a stub instead of a spy ensures nothing is written to stdout.
        const consoleInfoStub = sinon.stub(console, 'info');

        // Do the job
        initializeConfiguration(relativeFilePath);

        // Check if the job was done correctly
        assert.ok(
            fs.existsSync(relativeFilePath),
            `A new deployator configuration file should have been written to "${relativeFilePath}"`
        );
        assert.ok(consoleInfoStub.called, 'console.info() should have been called');
        assert.ok(
            consoleInfoStub.calledWith(`✨  Created a boilerplate configuration file at ${relativeFilePath}`),
            `console.info should have been called with "✨  Created a boilerplate configuration file at ${relativeFilePath}"`
        );

        // Clean up
        fs.unlinkSync(relativeFilePath);
    });


    it ('should create the configuration file when given an absolute file path', function () {
        const absoluteFilePath = path.join(os.tmpdir(), `deployator-${process.pid}-${Date.now()}.js`);

        // Do the job
        initializeConfiguration(absoluteFilePath);

        // Check if the job was done correctly
        assert.ok(
            fs.existsSync(absoluteFilePath),
            `A new deployator configuration file should have been written to "${absoluteFilePath}"`
        );

        // Clean up
        fs.unlinkSync(absoluteFilePath);
    });


    it ('should create non-existing configuration file parent directories', function () {
        const baseDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'deployator-'));
        const absoluteFilePath = `${baseDirectory}/long/path/that/is/unlikely/to/exist/__test__deployator-configuration.js`;

        // Do the job
        initializeConfiguration(absoluteFilePath);

        // Check if the job was done correctly
        assert.ok(
            fs.existsSync(absoluteFilePath),
            `A new deployator configuration file should have been written to "${absoluteFilePath}"`
        );

        // Clean up
        fs.rmSync(baseDirectory, { recursive: true, force: true });
    });


    it ('should not overwrite an existing configuration file', function () {
        const relativeFilePath = '__test__deployator-configuration.js';

        // Create a stub to monitor calls to console.info. Using a stub instead of a spy ensures nothing is written to stdout.
        const consoleWarnStub = sinon.stub(console, 'warn');

        // Create a dummy configuration file to ensure next step fails
        fs.writeFileSync(relativeFilePath, 'module.exports = {};');

        // Do the job
        initializeConfiguration(relativeFilePath);

        // Check if the job was done correctly
        assert.ok(consoleWarnStub.calledWith(`File "${relativeFilePath}" exists. Aborting.`));

        // Clean up
        fs.unlinkSync(relativeFilePath);
    });


    describe('module format', function () {
        let baseDirectory;

        beforeEach(function () {
            baseDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'deployator-'));
            sinon.stub(console, 'info');
        });

        afterEach(function () {
            fs.rmSync(baseDirectory, { recursive: true, force: true });
        });

        for (const [description, packageJson, fileName, expectedSyntax] of [
            ['a .mjs file', null, 'config.mjs', 'export default'],
            ['a .cjs file', { type: 'module' }, 'config.cjs', 'module.exports'],
            ['a .js file in an ES module package', { type: 'module' }, 'config.js', 'export default'],
            ['a .js file in a CommonJS package', { name: 'project' }, 'config.js', 'module.exports'],
            ['a .js file outside of any package', null, 'config.js', 'module.exports'],
        ]) {
            it(`should create a loadable configuration file for ${description}`, function () {
                if (packageJson) {
                    fs.writeFileSync(path.join(baseDirectory, 'package.json'), JSON.stringify(packageJson));
                }
                const filePath = path.join(baseDirectory, 'sub', fileName);

                initializeConfiguration(filePath);

                assert.ok(fs.readFileSync(filePath, 'utf8').includes(expectedSyntax), `The file should use "${expectedSyntax}"`);

                let configuration;
                new Deployator(
                    { config: filePath, environment: 'review', branch: 'main' },
                    function (deployerConfiguration) { configuration = deployerConfiguration; }
                );
                assert.strictEqual(configuration.deployPath, '/path/to/review/main');
            });
        }
    });
});
