import { type } from 'arktype'
import * as v from 'valibot'
import { describe, expect, expectTypeOf, it } from 'vitest'
import { z } from 'zod'
import ValidationError from '~/error/ValidationError'
import { useSchemaValidation } from '~/schema/useSchemaValidation'
import { validateDataUsingSchema, validateDataUsingSchemaAsync } from '~/schema/validateDataUsingSchema'
import Form from '~/vue/lib/Form'

type User = { name: string, tags: { id: number }[] }

const schemas = {
    zod: z.object({ name: z.string().min(2), tags: z.array(z.object({ id: z.number() })) }),
    valibot: v.object({ name: v.pipe(v.string(), v.minLength(2)), tags: v.array(v.object({ id: v.number() })) }),
    arktype: type({ name: 'string >= 2', tags: type({ id: 'number' }).array() }),
}

describe.each(Object.entries(schemas))('%s schema', (_name, schema) => {
    const valid = { name: 'John', tags: [{ id: 1 }] }
    const invalid = { name: 'J', tags: [{ id: 1 }, { id: 'a' }] }

    it('returns valid data', async () => {
        expect(validateDataUsingSchema<User>(valid, schema)).toEqual(valid)
        expect(await validateDataUsingSchemaAsync<User>(valid, schema)).toEqual(valid)
    })

    it('throws errors by field', async () => {
        const error = await validateDataUsingSchemaAsync<User>(invalid, schema).catch(e => e)

        expect(error).toBeInstanceOf(ValidationError)
        expect(Object.keys(error.errors.all())).toEqual(['name', 'tags.1.id'])
        expect(() => validateDataUsingSchema<User>(invalid, schema)).toThrow(ValidationError)
    })

    it('validates a form', () => {
        const form = new Form(invalid, useSchemaValidation<User>(schema))

        expect(form.validateField('tags')).toBe(false)
        expect(form.errors.has('tags.1.id')).toBe(true)
        expect(form.errors.has('name')).toBe(false)
    })
})

describe('validateDataUsingSchema', () => {
    it('returns transformed data', () => {
        expect(validateDataUsingSchema({ name: ' John ' }, z.object({ name: z.string().trim() }))).toEqual({ name: 'John' })
    })

    it('keeps all messages of a field and errors of the whole data', () => {
        const schema = z.object({ name: z.string().min(5, 'Too short').regex(/\d/, 'Needs a digit') })
        const whole = z.object({}).refine(() => false, 'Wrong')

        expect(() => validateDataUsingSchema({ name: 'a' }, schema)).toThrow(expect.objectContaining({
            errors: expect.objectContaining({ errors: { name: ['Too short', 'Needs a digit'] } }),
        }))
        expect(() => validateDataUsingSchema({}, whole)).toThrow(expect.objectContaining({
            errors: expect.objectContaining({ errors: { '': ['Wrong'] } }),
        }))
    })

    it('runs async schemas only in the async version', async () => {
        const schema = z.object({ email: z.string().refine(async email => email !== 'taken', 'Taken') })

        expect(() => validateDataUsingSchema({ email: 'taken' }, schema)).toThrow('use validateDataUsingSchemaAsync')
        await expect(validateDataUsingSchemaAsync({ email: 'taken' }, schema)).rejects.toThrow('Taken')
        expect(await validateDataUsingSchemaAsync({ email: 'free' }, schema)).toEqual({ email: 'free' })
    })

    it('infers the type of valid data', () => {
        expectTypeOf(useSchemaValidation(schemas.zod)).returns.toEqualTypeOf<User>()
        expectTypeOf(useSchemaValidation(schemas.valibot)).returns.toEqualTypeOf<User>()
        expectTypeOf(useSchemaValidation(schemas.arktype)).returns.toEqualTypeOf<User>()
    })
})
