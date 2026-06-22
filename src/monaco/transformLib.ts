export const TRANSFORM_TYPE_LIB = `
type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

interface Variables {
  productId: string;
}

declare const value: JsonValue;
declare const variables: Variables;
`;

export const TRANSFORM_TYPE_LIB_URI = "file:///transform-types.d.ts";

export const TRANSFORM_SIGNATURE = `function transform(value: JsonValue, variables: Variables): JsonValue {
  return `;

export const TRANSFORM_CLOSING = `;
}`;