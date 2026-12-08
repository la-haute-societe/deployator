import fs from 'node:fs';
import path from 'node:path';

export default function (newConfigurationFilePath) {
    if (!newConfigurationFilePath) {
        newConfigurationFilePath = 'deployment-config.js';
    }

    if (fs.existsSync(newConfigurationFilePath)) {
        console.warn(`File "${newConfigurationFilePath}" exists. Aborting.`);
        return;
    }

    fs.mkdirSync(path.dirname(newConfigurationFilePath), { recursive: true });

    const templateFileName = isESModule(newConfigurationFilePath) ? 'deployator-config.mjs' : 'deployator-config.cjs';
    const templateFilePath = path.resolve(import.meta.dirname, 'templates', templateFileName);
    fs.copyFileSync(templateFilePath, newConfigurationFilePath);
    console.info('✨  Created a boilerplate configuration file at ' + newConfigurationFilePath);
}

/**
 * Check if Node.js will load the file as an ES module
 * (".mjs" extension, or ".js" extension in a package having "type": "module")
 * @param filePath
 * @return {boolean}
 */
function isESModule(filePath) {
    const extension = path.extname(filePath);

    if (extension === '.mjs' || extension === '.cjs') {
        return extension === '.mjs';
    }

    let directory = path.dirname(path.resolve(filePath));
    while (true) {
        const packageJsonPath = path.join(directory, 'package.json');

        if (fs.existsSync(packageJsonPath)) {
            try {
                return JSON.parse(fs.readFileSync(packageJsonPath, 'utf8')).type === 'module';
            } catch {
                return false;
            }
        }

        const parentDirectory = path.dirname(directory);
        if (parentDirectory === directory) {
            return false;
        }
        directory = parentDirectory;
    }
}
