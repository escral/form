import type { StandardSchemaV1 } from '@standard-schema/spec'
import ValidationError from '~/error/ValidationError'
import Errors from '~/lib/Errors'

/**
 * Accepts a schema of any library that supports Standard Schema: zod, Valibot, ArkType.
 *
 * @throws ValidationError
 */
export function validateDataUsingSchema<T>(data: unknown, schema: StandardSchemaV1<unknown, T>, message?: string): T {
    const result = schema['~standard'].validate(data)

    if (result instanceof Promise) {
        throw new Error('The schema is async, use validateDataUsingSchemaAsync')
    }

    return getValidData(result, message)
}

/**
 * @throws ValidationError
 */
export async function validateDataUsingSchemaAsync<T>(data: unknown, schema: StandardSchemaV1<unknown, T>, message?: string): Promise<T> {
    return getValidData(await schema['~standard'].validate(data), message)
}

function getValidData<T>(result: StandardSchemaV1.Result<T>, message?: string): T {
    if (!result.issues) {
        return result.value
    }

    const errors = new Errors()

    for (const issue of result.issues) {
        const path = (issue.path ?? []).map(segment => String(typeof segment === 'object' ? segment.key : segment))

        errors.add({ [path.join('.')]: issue.message })
    }

    throw new ValidationError(errors, message)
}
