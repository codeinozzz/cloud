import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import jsdoc from 'eslint-plugin-jsdoc';
import globals from 'globals';

export default [
    // Basic configuration and ignores
    {
        ignores: ['node_modules/', 'dist/', 'build/', 'coverage/'],
    },

    // Main configuration for all JS files
    {
        files: ['**/*.js'],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: 'module',
            globals: {
                ...globals.browser,
                ...globals.es2021,
                HTMLElement: 'readonly',
                customElements: 'readonly',
                DOMParser: 'readonly',
                fetch: 'readonly',
                alert: 'readonly',
                setInterval: 'readonly',
                clearInterval: 'readonly',
                window: 'readonly',
            },
        },
        plugins: {
            jsdoc,
        },
        rules: {
            ...js.configs.recommended.rules,

            // Functional programming friendly rules
            'no-var': 'error',
            'prefer-const': 'error',
            'no-param-reassign': 'error',
            'prefer-arrow-callback': 'error',
            'arrow-body-style': ['error', 'as-needed'],

            // Code quality
            camelcase: ['error', { properties: 'always' }],
            'new-cap': [
                'error',
                {
                    newIsCap: true,
                    capIsNew: true,
                    capIsNewExceptions: ['Router'],
                },
            ],
            'no-unused-vars': 'warn',
            'no-console': 'off',

            // JSDoc - relaxed for FP
            'jsdoc/require-jsdoc': 'off',
            'jsdoc/require-param': 'off',
            'jsdoc/require-param-type': 'off',
            'jsdoc/require-returns': 'off',
            'jsdoc/require-returns-type': 'off',
            'jsdoc/check-tag-names': 'off',
            'jsdoc/check-param-names': 'off',
            'jsdoc/check-alignment': 'warn',
            'jsdoc/require-description': 'off',
            'jsdoc/tag-lines': ['warn', 'any', { startLines: 1 }],
            'valid-jsdoc': 'off',
        },
    },

    // Test files configuration
    {
        files: [
            'jest.config.js',
            'jest.setup.js',
            'babel.config.js',
            '**/*.test.js',
            '**/*.spec.js',
        ],
        languageOptions: {
            globals: {
                ...globals.jest,
                jest: 'readonly',
                describe: 'readonly',
                test: 'readonly',
                expect: 'readonly',
                beforeEach: 'readonly',
                afterEach: 'readonly',
                beforeAll: 'readonly',
                afterAll: 'readonly',
                it: 'readonly',
            },
        },
    },

    // Prettier must be last to override other rules
    prettier,
];
