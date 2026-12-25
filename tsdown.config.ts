import { defineConfig } from 'tsdown'

export default defineConfig({
    // Built together so that all entries share the same `Errors` and `ValidationError` classes
    entry: {
        index: 'src/index.ts',
        'vue/index': 'src/vue/index.ts',
        'zod/index': 'src/zod/index.ts',
    },
    format: 'esm',
    dts: true,
    fixedExtension: false,
}) as any
