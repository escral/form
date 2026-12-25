import type { AnyObject } from '~/types/utils'

export const updateProps = (oldProps: AnyObject, newProps: AnyObject): void => {
    for (const prop of Object.keys(newProps)) {
        oldProps[prop] = newProps[prop]
    }
}

export function getProp<T extends Array<any> | AnyObject>(item: T, path: string | string[]): unknown {
    const normalizedPath = Array.isArray(path) ? path : path.split('.')

    let result = item

    for (const key of normalizedPath) {
        if (result === undefined || result === null) {
            return
        }

        // @ts-ignore
        result = result[key]
    }

    return result
}

export function setProp<T extends AnyObject>(item: T, path: string | string[], value: any): void {
    const normalizedPath = Array.isArray(path) ? path : path.split('.')

    if (normalizedPath.length === 0) {
        return
    }

    const key = normalizedPath[0]

    if (normalizedPath.length === 1) {
        // @ts-ignore
        item[key] = value
    } else {
        if (typeof item[key] !== 'object' || item[key] === null) {
            // @ts-ignore
            item[key] = {}
        }

        setProp(item[key], normalizedPath.slice(1), value)
    }
}

export function isEqual(a: unknown, b: unknown): boolean {
    if (Object.is(a, b)) {
        return true
    }

    if (!isObject(a) || !isObject(b) || Array.isArray(a) !== Array.isArray(b) || a instanceof Blob || b instanceof Blob) {
        return false
    }

    if (a instanceof Date || b instanceof Date) {
        return a instanceof Date && b instanceof Date && Object.is(a.getTime(), b.getTime())
    }

    return Object.keys(a).every(key => isEqual(a[key], b[key]))
        && Object.keys(b).every(key => key in a || b[key] === undefined)
}

function isObject(value: unknown): value is AnyObject {
    return typeof value === 'object' && value !== null
}

export function isPlainObject(value: unknown): value is AnyObject {
    return isObject(value) && [Object.prototype, null].includes(Object.getPrototypeOf(value))
}
