import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        // automation/tests usa node:test (npm run test:alertas); el pipeline, unittest de Python.
        exclude: ['node_modules/**', '.next/**', 'automation/**'],
    },
});
