import type { StandardSchemaV1 } from '@standard-schema/spec'
import { validateDataUsingSchema } from '~/schema/validateDataUsingSchema'

export function useSchemaValidation<T>(schema: StandardSchemaV1<unknown, T>): (data: unknown) => T {
    return (data: unknown) => validateDataUsingSchema(data, schema)
}
