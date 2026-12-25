import { toRaw } from 'vue'
import { isPlainObject } from '~/helpers/object'

/**
 * `structuredClone` that accepts reactive objects at any depth.
 */
export function cloneRaw<T>(value: T): T {
    const raw: unknown = toRaw(value)

    if (Array.isArray(raw)) {
        return raw.map(cloneRaw) as T
    }

    if (isPlainObject(raw)) {
        return Object.fromEntries(Object.entries(raw).map(([key, item]) => [key, cloneRaw(item)])) as T
    }

    // Files are immutable, and the same reference lets `hasChanges` compare them
    if (raw instanceof Blob) {
        return raw as T
    }

    try {
        return structuredClone(raw) as T
    } catch {
        // Functions, DOM elements
        return raw as T
    }
}
