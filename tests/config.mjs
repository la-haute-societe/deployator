export default function (options) {

    return {

        common: {
            username: 'root',
            localPath: 'www',
        },


        environments: {
            review: {
                host: 'example.test',
                deployPath: '/var/www/review/' + options.get('branch'),
            },
        }
    }
};
