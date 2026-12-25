import ValidationError from '~/error/ValidationError'
import type { ValidationMessage, ValidationRule, ValidationRulesSet } from '~/types/validation'
import Errors from '~/lib/Errors'
import { getObjectProp } from '~/utils/object'
import { templateString, toHumanPhrase } from '~/helpers/string'

/**
 * @throws ValidationError
 */
export function validateDataUsingCallbacks<T>(data: unknown, validationRulesSet: ValidationRulesSet, message?: string): T {
    if (typeof data !== 'object' || data === null) {
        throw new Error('Validation data must be an object')
    }

    const errors = new Errors()

    collectErrors(data, validationRulesSet, data, [], errors)

    if (errors.any()) {
        throw new ValidationError(errors, message)
    }

    return data as T
}

function collectErrors(
    data: object,
    rules: ValidationRulesSet[string] | ReturnType<ValidationRule>,
    value: any,
    path: string[],
    errors: Errors,
): void {
    if (!rules) {
        return
    }

    const field = path.at(-1) ?? ''
    const fullPath = path.join('.')

    if (isMessages(rules)) {
        for (const message of [rules].flat()) {
            errors.add({ [fullPath]: templateString(message, { field: toHumanPhrase(field) }) })
        }

        return
    }

    if (isCallbacks(rules)) {
        const parent = getObjectProp(data, path.slice(0, -1)) ?? data

        for (const rule of [rules].flat()) {
            collectErrors(data, rule(value, field, parent), value, path, errors)

            // The next rules expect a value
            if (value === undefined && errors.has(fullPath)) {
                return
            }
        }

        return
    }

    for (const [key, nestedRules] of Object.entries(rules)) {
        collectErrors(data, nestedRules, value?.[key], [...path, key], errors)
    }
}

function isMessages(rules: unknown): rules is string | string[] {
    return [rules].flat().every(rule => typeof rule === 'string')
}

function isCallbacks(rules: ValidationRulesSet[string] | ValidationMessage): rules is ValidationRule | ValidationRule[] {
    return [rules].flat().every(rule => typeof rule === 'function')
}
