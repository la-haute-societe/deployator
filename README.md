# Deployator

[![npm version](https://img.shields.io/npm/v/deployator.svg)](https://www.npmjs.com/package/deployator)
[![npm beta version](https://img.shields.io/npm/v/deployator/beta.svg)](https://www.npmjs.com/package/deployator?activeTab=versions)
[![npm downloads](https://img.shields.io/npm/dm/deployator.svg)](https://www.npmjs.com/package/deployator)
[![Node.js version](https://img.shields.io/node/v/deployator.svg)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/npm/l/deployator.svg)](LICENSE)

> Deploy releases over SSH with rsync, archive ZIP / TAR, symlinks, SFTP...

The command line interface of [ssh-deploy-release](https://github.com/la-haute-societe/ssh-deploy-release):
describe your environments (review, preproduction, production...) in a configuration file, then deploy,
roll back or remove releases with a single command.

Example of directory tree after deployment on your server:

```
/deployPath
    |
    ├── www --> symlink to ./releases/<currentRelease>  -- It's the webroot
    |
    ├── releases
    |   ├── 2017-02-08-17-14-21-867-UTC
    |   ├── ...
    |   └── 2017-02-09-18-01-10-765-UTC
    |       ├── ...
    |       └── logs --> symlink to shared/logs
    |
    ├── synchronized --> folder synchronized with rsync
    |
    └── shared
        └── logs
```


## Table of contents

- [Requirements](#requirements)
- [Installation](#installation)
- [Usage](#usage)
- [Configuration file](#configuration-file)
- [Custom parameters](#custom-parameters)
- [Exit codes](#exit-codes)
- [Contributing](#contributing)
- [Changelog](#changelog)
- [License](#license)


## Requirements

- **Node.js 22.17 or later** (Node.js 26 LTS recommended)
- The [requirements of ssh-deploy-release](https://github.com/la-haute-societe/ssh-deploy-release#requirements)
  (`tar` / `unzip` / `rsync` on the server, `rsync` and `sshpass` locally for the synchronize mode)


## Installation

According to the installation method, __locally__ or __globally__, the path to the
`deployator` binary will be different:

### Locally

```sh
npm install -D deployator
```

Use `npx` to run the `deployator` binary installed in the `node_modules` folder:

```sh
npx deployator init
```

or add `deployator` in the `scripts` section of your `package.json`:

```json
"scripts": {
    "deployator": "deployator"
}
```

and use it like this:

```sh
npm run deployator -- init --config ...
```

### Globally

```sh
npm install -g deployator
```

Use `deployator` like this:

```sh
deployator init --config ...
```


## Usage

> In the following examples, let's assume that you installed deployator globally. If you installed it locally, you'll
> need to adjust the path. See [above](#locally).


### Initialize configuration file

```
deployator init [--config]

Options:
  --config, -c       Path of configuration file
```

This command will create a new configuration file in the current folder.

By default, the file will be named `deployment-config.js` but it is possible to change it with the parameter `config`:

```sh
deployator init --config path/to/another-config-file-name.js
```

The file uses the ES module syntax (`export default`) for `.mjs` files and `.js` files in a package having
`"type": "module"`, and the CommonJS syntax (`module.exports`) otherwise.


### Deploy release

```
deployator deploy [--config] [--environment] [--debug] [--synchronize]

Options:
  --config, -c       Path of configuration file
  --environment, -e  Environment name (example: review, preproduction)
  --debug, -d        Enable debug mode
  --synchronize, -s  Enable synchronize mode
```

This command will deploy a new release using the configuration contained in the `deployment-config.js` file.
You must specify the parameter `environment` to indicate on which environment the release should be deployed.

```sh
deployator deploy --environment review
```

You can specify another configuration file with the `config` parameter.

```sh
deployator deploy --config path/to/config.js --environment review
```


### Remove release

```
deployator remove [--config] [--environment] [--debug]

Options:
  --config, -c       Path of configuration file
  --environment, -e  Environment name (example: review, preproduction)
  --debug, -d        Enable debug mode
```

To use this command, the [`allowRemove` option](https://github.com/la-haute-societe/ssh-deploy-release#optionsallowremove) must be enabled.

```sh
deployator remove --environment review
```

Again, you can specify another configuration file with the `config` parameter, like with the `deploy` command.


### Rollback to previous release

```
deployator rollback [--config] [--environment] [--debug]

Options:
  --config, -c       Path of configuration file
  --environment, -e  Environment name (example: review, preproduction)
  --debug, -d        Enable debug mode
```

This command will rollback to the previous release on the specified environment.

The previous release will be renamed before updating the symlink of the current version, for example
`2019-01-09-10-53-35-265-UTC` will become `2019-01-09-13-46-45-457-UTC_rollback-to_2019-01-09-10-53-35-265-UTC`.

If this command is called several times, the current version will switch between the last two releases.
The current date + `_rollback-to_` will be prepended to the release name on each call of this command so be careful
not to exceed the size limit of the folder name.

```sh
deployator rollback --environment review
```


### List available environments

```
deployator list [--config]

Options:
  --config, -c       Path of configuration file
```

This command displays the list of environments available in the configuration file.


## Configuration file

> See all the available options in the [ssh-deploy-release documentation](https://github.com/la-haute-societe/ssh-deploy-release#options).

The configuration file exports a function returning the configuration. The `common` options are merged with the
options of the selected environment.

Example:

```js
module.exports = function (options) {

    // @see https://www.npmjs.com/package/ssh-deploy-release

    return {

        // Common configuration
        // These options will be merged with those specific to the environment
        common: {
            localPath: 'www',
            share: {},
            exclude: [],
            create: []
        },


        // Environment specific configuration
        environments: {

            review: {
                host: 'my.server.com',
                username: 'username',
                password: 'password',
                deployPath: '/path/to/review/' + options.get('branch'),
                allowRemove: true,
            },

            preproduction: {
                host: 'my.server.com',
                username: 'username',
                password: 'password',
                deployPath: '/path/to',
            },

            production: {
                host: 'my.server.com',
                username: 'username',
                password: 'password',
                deployPath: '/path/to',
            }

        }
    }
};
```

ES modules are supported too: use `export default function (options) { ... }` in a `.mjs` file, or in a `.js` file
of a package having `"type": "module"`.

> [!TIP]
> Avoid committing credentials: read them from environment variables, for example
> `password: process.env.DEPLOY_PASSWORD`.


## Custom parameters

All parameters passed to `deployator` can be read with `options.get('optionName')`.

Example: Deploy to a different folder depending on the git branch

```sh
deployator deploy --config ... --branch master
```

In the configuration file:

```js
{
    environments: {
        review: {
            // ...
            deployPath: '/path/to/review/' + options.get('branch'),
            // ...
        },
    }
}
```


## Exit codes

`deployator` exits with code `0` on success, and with code `1` if the configuration file is invalid or if an
operation failed (connection error, failing remote command, removal not allowed...), so it can be used safely in a
CI pipeline.


## Contributing

Issues and pull requests are welcome on [GitHub](https://github.com/la-haute-societe/deployator).

```sh
# Install dependencies
npm install

# Launch tests (Node.js test runner + Sinon.JS)
npm test

# Launch tests + watch
npm test -- --watch
```

The source code is published as-is (native ES modules, no build step).


## Changelog

See [CHANGELOG.md](CHANGELOG.md).


## License

[MIT](LICENSE) © [La Haute Société](https://www.lahautesociete.com)
