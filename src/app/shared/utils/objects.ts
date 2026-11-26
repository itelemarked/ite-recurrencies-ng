
export function omitProperty<T extends Record<string, unknown>, K extends PropertyKey>(
  obj: T,
  property: K
): Omit<T, K> {
  const copy: Record<PropertyKey, unknown> = { ...obj };
  delete copy[property];
  return copy as Omit<T, K>;
}


export const isPlainObject = (val: unknown): val is Record<string, unknown> => {
  if (typeof val !== 'object' || val === null) {
    return false;
  }
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
};