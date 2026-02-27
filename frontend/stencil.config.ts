import { Config } from '@stencil/core';

export const config: Config = {
    namespace: 'crystal-bestiary',
    globalStyle: 'src/global/app.css',
    outputTargets: [
        {
            type: 'www',
            serviceWorker: null,
            baseUrl: 'http://localhost:3333',
            copy: [
                { src: 'global/pixel-theme.css', dest: 'global/pixel-theme.css' },
                { src: 'assets/party/**', dest: 'assets/party' },
                { src: 'assets/background/**', dest: 'assets/background' },
            ],
        },
    ],
    devServer: {
        port: 3333,
        openBrowser: false,
        reloadStrategy: 'pageReload',
        historyApiFallback: { index: 'index.html' },
    },
    testing: {
        browserHeadless: 'new',
    },
};
