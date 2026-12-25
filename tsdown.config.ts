import { defineConfig } from 'tsdown'

export default defineConfig({
    // One build for all entries: they share chunks, so `Errors` and `ValidationError`
    // stay the same classes for `instanceof` whichever entry they are imported from.
    entry: {
        index: 'src/index.ts',
        'vue/index': 'src/vue/index.ts',
        'zod/index': 'src/zod/index.ts',
    },
    format: 'esm',
    dts: true,
    fixedExtension: false,
}) as any
