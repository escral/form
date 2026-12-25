# @escral/form

Forms for Vue: data, validation, errors and submit. The same package validates data on the server, and the errors it
returns show up at the right fields.

```bash
pnpm add @escral/form
```

Validate with your own functions or with a schema from [zod](https://zod.dev), [Valibot](https://valibot.dev),
[ArkType](https://arktype.io) or any other library that supports [Standard Schema](https://standardschema.dev).

## Client

```vue
<script setup lang="ts">
import { useSchemaValidation } from '@escral/form'
import { useForm } from '@escral/form/vue'
import { ofetch } from 'ofetch'
import { z } from 'zod'

const form = useForm({ email: '', password: '' }, useSchemaValidation(z.object({
    email: z.email('Enter a valid email'),
    password: z.string().min(8, 'At least 8 characters'),
})))

const submit = form.useSubmit(async (data) => {
    await ofetch('/api/register', { method: 'POST', body: data })
}, { silent: true })
</script>

<template>
    <form @submit.prevent="submit">
        <input v-model="form.data.email" type="email" @change="form.validateField('email')">
        <p v-if="form.errors.has('email')">{{ form.errors.first('email') }}</p>

        <input v-model="form.data.password" type="password" @change="form.validateField('password')">
        <p v-if="form.errors.has('password')">{{ form.errors.first('password') }}</p>

        <button :disabled="form.loading.value">Register</button>
        <p v-if="form.sent.value">Done!</p>
    </form>
</template>
```

`submit` validates the form and calls your function with the data the schema returns. Without `validateField` errors
appear only on submit. They go away as soon as the value is corrected.

## Server

```ts
import { ValidationError, validateDataUsingSchemaAsync } from '@escral/form'
import { z } from 'zod'

const schema = z.object({
    email: z.email('Enter a valid email'),
    password: z.string().min(8, 'At least 8 characters'),
}).refine(async ({ email }) => !await userExists(email), {
    path: ['email'],
    message: 'This email is taken',
})

export async function register(request: Request): Promise<Response> {
    try {
        const { email, password } = await validateDataUsingSchemaAsync(await request.json(), schema)

        await createUser(email, password)

        return Response.json({ ok: true })
    } catch (error) {
        if (error instanceof ValidationError) {
            return Response.json({ errors: error.errors.all() }, { status: 422 })
        }

        throw error
    }
}
```

The form finds `errors` in the failed response of `ofetch`, Nuxt `$fetch` or axios and shows them at the fields. For
another format pass `errorParser` to `useSubmit`.

If the schema converts values, such as `''` to `null`, and the server uses the same schema, send `form.data`: `data` in
`useSubmit` is already converted.

The form is synchronous, so checks that need a database belong here. Without them use `validateDataUsingSchema`.

## Another library

```ts
import * as v from 'valibot'

const form = useForm({ email: '', password: '' }, useSchemaValidation(v.object({
    email: v.pipe(v.string(), v.email('Enter a valid email')),
    password: v.pipe(v.string(), v.minLength(8, 'At least 8 characters')),
})))
```

## Your own validators

A rule returns a message, or nothing when the value is fine:

```ts
import { useCallbacksFormValidation } from '@escral/form'

type Data = { password: string, repeat: string }

const form = useForm({ password: '', repeat: '' }, useCallbacksFormValidation<Data>({
    password: value => value ? undefined : '{field} is required',
    passwordsMatch: (_value, _field, data) => data.password === data.repeat ? undefined : 'Passwords differ',
}))

form.errors.has('passwordsMatch')
```

`{field}` becomes the name of the field: "Password is required". A rule does not have to match a field, like
`passwordsMatch` here. Rules can be nested, and a field can have a list of them.

## Form

| | |
|---|---|
| `data` | Current values, reactive |
| `errors` | `has('user')`, `get('user.name')`, `first()`, `any()`, `add()`, `clear()` |
| `hasChanges` | Whether the data differs from the initial data |
| `loading`, `sent`, `error` | Refs with the state of the last submit |
| `updateData(data)` | Change some of the values |
| `updateInitialData(data?)` | Make these values, or the current ones, the new starting point |
| `reset()` | Go back to the initial data and clear the errors |
| `validate()`, `validateField(path)` | Validate by hand |

Options of `useSubmit(fn, options)`:

| | |
|---|---|
| `silent` | Do not throw when `fn` fails, only set `form.error` |
| `resetOnSuccess` | Reset the form after a successful submit |
| `onError(error, validationError)` | Return `false` to stop the error from being thrown. `validationError` is set when the errors went to the fields |
| `onAfterValidate()` | Return `false` to cancel the submit |
| `validate` | `false` submits without validation |
| `errorParser(error)` | Turn an error of your API into a `ValidationError` |

`useFormFields(form)` returns fields with `value`, `error` and `hasError`, validated on every change.

## Development

```bash
pnpm install
pnpm test
pnpm build
pnpm release
```

## License

MIT
