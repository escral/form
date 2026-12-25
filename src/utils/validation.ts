import { isPlainObject } from '~/helpers/object'
import type { UnparsedErrorsObject } from '~/lib/Errors'

export function isRecordableErrorsObject(rawErrors: unknown): rawErrors is UnparsedErrorsObject {
    return isPlainObject(rawErrors) && Object.values(rawErrors).every(isFieldErrors)
}

function isFieldErrors(value: unknown): boolean {
    if (Array.isArray(value)) {
        return value.every(item => typeof item === 'string') || value.every(isRecordableErrorsObject)
    }

    return typeof value === 'string' || isRecordableErrorsObject(value)
}
