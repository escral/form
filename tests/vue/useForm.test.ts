import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { z } from 'zod'
import Errors from '~/lib/Errors'
import ValidationError from '~/error/ValidationError'
import { useSchemaValidation } from '~/schema/useSchemaValidation'
import { useCallbacksFormValidation } from '~/validation/useCallbacksFormValidation'
import { useForm } from '~/vue/composables/useForm'

const schema = z.object({
    email: z.email('Invalid'),
    name: z.string().min(1, 'Required'),
    tags: z.array(z.string()).min(1, 'Empty'),
})

function createForm() {
    return useForm({ email: '', name: '', tags: [] as string[] }, useSchemaValidation(schema))
}

describe('useForm', () => {
    it('drops an error once the value is corrected, and only at its field', async () => {
        const form = createForm()
        form.validate()
        await nextTick()

        form.data.email = 'a'
        await nextTick()
        expect(form.errors.has('email')).toBe(true)

        form.data.email = 'a@b.com'
        await nextTick()
        expect(form.errors.has('email')).toBe(false)
        expect(form.errors.has('name')).toBe(true)
    })

    it('shows no error at a field that is being typed in', async () => {
        const form = createForm()

        form.data.email = 'a'
        await nextTick()

        expect(form.errors.any()).toBe(false)
    })

    it('notices a change inside a list', async () => {
        const form = createForm()
        form.validate()
        await nextTick()

        form.data.tags.push('new')
        await nextTick()

        expect(form.errors.has('tags')).toBe(false)
    })

    it('keeps an error of the server until its own field changes', async () => {
        const form = useForm({ email: 'a@b.com', name: 'Ann' })
        await form.useSubmit(() => {
            throw new ValidationError(new Errors({ email: 'Taken' }))
        }, { silent: true })()
        await nextTick()

        form.data.name = 'Bob'
        await nextTick()
        expect(form.errors.first('email')).toBe('Taken')

        form.data.email = 'b@b.com'
        await nextTick()
        expect(form.errors.any()).toBe(false)
    })

    it('shows no errors at a row that has just been added', async () => {
        const form = useForm({ rows: [] as { name: string }[] }, useSchemaValidation(z.object({
            rows: z.array(z.object({ name: z.string().min(1, 'Required') })).min(1, 'Empty'),
        })))
        form.validate()
        await nextTick()

        form.data.rows.push({ name: '' })
        await nextTick()

        expect(form.errors.all()).toEqual({})
    })

    it('drops an error corrected in another field', async () => {
        const form = useForm({ password: 'a', repeat: 'b' }, useCallbacksFormValidation({
            repeat: (value, _field, data) => (value === data.password ? undefined : 'Differ'),
            passwordsMatch: (_value, _field, data) => (data.password === data.repeat ? undefined : 'Differ'),
        }))
        form.validate()
        await nextTick()

        form.data.password = 'b'
        await nextTick()

        expect(form.errors.all()).toEqual({})
    })

    it('updates the message of an error', async () => {
        const form = useForm({ name: '' }, useCallbacksFormValidation({
            name: value => (value ? (value.length < 3 ? 'Too short' : undefined) : 'Required'),
        }))
        form.validate()
        await nextTick()

        form.data.name = 'a'
        await nextTick()

        expect(form.errors.all()).toEqual({ name: ['Too short'] })
    })

    it('keeps an error of the server when the validator finds another one', async () => {
        const form = createForm()
        form.updateData({ email: 'a@b.com', name: 'Ann', tags: ['a'] })
        await form.useSubmit(() => {
            throw new ValidationError(new Errors({ email: 'Taken' }))
        }, { silent: true })()
        await nextTick()

        form.data.name = ''
        await nextTick()
        form.data.name = 'Bob'
        await nextTick()

        expect(form.errors.all()).toEqual({ email: ['Taken'] })
    })

    it('takes values that cannot be cloned', async () => {
        const format = () => 'a'
        const form = useForm<{ format: unknown }>({ format: null }, useCallbacksFormValidation({
            format: value => (value ? undefined : 'Required'),
        }))
        form.validate()
        await nextTick()

        form.data.format = format
        await nextTick()

        expect(form.errors.any()).toBe(false)
        expect(form.hasChanges).toBe(true)

        form.updateInitialData()

        expect(form.initialData.format).toBe(format)
        expect(form.hasChanges).toBe(false)
    })
})
