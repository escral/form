export type AnyObject = Record<string, any>

// `string & {}` allows any path and still lets the editor suggest the keys
export type PropsPathSimple<TObject extends AnyObject> = Extract<keyof TObject, string> | (string & {})

type PropAt<T, Key extends string> =
    Key extends keyof T
        ? T[Key]
        : T extends ReadonlyArray<infer Item>
            ? Key extends `${number}` ? Item : unknown
            : unknown

export type PropType<T, Path extends string> =
    Path extends ''
        ? T
        : Path extends `${infer Key}.${infer Rest}`
            ? PropType<PropAt<T, Key>, Rest>
            : PropAt<T, Path>
