import { toRaw } from 'vue'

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

    return structuredClone(raw) as T
}

function isPlainObject(value: unknown): value is object {
    return typeof value === 'object' && value !== null && [Object.prototype, null].includes(Object.getPrototypeOf(value))
}
