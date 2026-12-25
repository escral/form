import { expect, it } from 'vitest'
import { isRecordableErrorsObject } from '~/utils/validation'

it.each([
    { email: 'Taken' },
    { email: ['Taken', 'Too short'] },
    { user: { name: ['Required'] } },
    { users: [{ name: ['Required'] }, { name: 'Required' }] },
    {},
])('takes %j for errors', (value) => {
    expect(isRecordableErrorsObject(value)).toBe(true)
})

it.each([
    'Something went wrong',
    null,
    [],
    ['Taken'],
    { email: null },
    { code: 'E1', status: 422 },
    { email: ['Taken', 1] },
    { email: ['Taken', { name: 'Required' }] },
])('does not take %j for errors', (value) => {
    expect(isRecordableErrorsObject(value)).toBe(false)
})
