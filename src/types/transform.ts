/** Recursive JSON value type used as transform input/output. */
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

/** Example custom variables available inside transform expressions. */
export interface Variables {
  productId: string;
}

export type TransformFn = (value: JsonValue, variables: Variables) => JsonValue;