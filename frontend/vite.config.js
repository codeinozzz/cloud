import { defineConfig } from 'vite';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
    server: {
        port: 8080,
        open: true,
        strictPort: false,
        proxy: {
            '/api': {
                target: 'http://localhost:3000',
                changeOrigin: true,
                secure: false,
            },
        },
    },
    build: {
        outDir: 'dist',
        sourcemap: true,
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
            },
        },
        assetsInlineLimit: 0,
    },
    publicDir: 'public',

    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: './test/setup.js',
        include: ['test/**/*.test.js'],
        reporters: ['verbose', 'junit'],
        outputFile: {
            junit: './junit.xml',
        },
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html', 'lcov', 'cobertura'],
            exclude: ['node_modules/', 'test/', '*.config.js'],
            reportsDirectory: './coverage',
        },
    },
});
