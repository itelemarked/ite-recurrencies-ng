export type Guard<T = unknown> = (value: unknown) => value is T;

export type Literal = string | number | boolean | bigint | symbol | null | undefined;



// --- Primitives, Literals & Built-ins ---

export const isString: Guard<string> = (v): v is string => typeof v === 'string';

/**
 * Any number except `NaN`.
 * `Infinity` and `-Infinity` are accepted.
 */
export const isNumber: Guard<number> = (v): v is number =>
  typeof v === 'number' && !Number.isNaN(v);

export const isBoolean: Guard<boolean> = (v): v is boolean => typeof v === 'boolean';

export const isFunction: Guard<(...args: unknown[]) => unknown> = (v): v is (...args: unknown[]) => unknown => typeof v === 'function';

export const isNull: Guard<null> = (v): v is null => v === null;

export const isUndefined: Guard<undefined> = (v): v is undefined => v === undefined;

/**
 * Matches objects whose prototype is `Object.prototype` or `null`
 * (object literals, `new Object()`, `Object.create(null)`).
 * Class instances, arrays, `Date`, `Map`, etc. are rejected, and so are plain
 * objects created in another realm (iframe, `vm` context), because their
 * prototype is a different `Object.prototype`.
 */
export const isPlainObject: Guard<Record<PropertyKey, unknown>> = (v): v is Record<PropertyKey, unknown> => {
  if (typeof v !== 'object' || v === null) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === null || proto === Object.prototype;
};

/**
 * Marker guard for `isInterface` and `isTuple` configs: the key (or element)
 * may be omitted, or present with the value `undefined`. Any other value must
 * still satisfy one of the other guards in its list.
 *
 * Do not use standalone or inside `isArray`: it always returns `false` at runtime.
 */
export const isOptional: Guard<never> = (v): v is never => {
  void v;
  return false;
};



/**
 * Matches exactly one value, compared with `Object.is` (SameValue semantics).
 * Unlike `===`, `NaN` matches `NaN`, and `0` does not match `-0`.
 */
export const isLiteral =
  <T extends Literal>(expected: T): Guard<T> =>
    (v: unknown): v is T =>
      Object.is(v, expected);

/**
 * Validates that a value is an array where every element satisfies
 * at least one guard in `config` ("or" semantics).
 *
 * `T` is the element type, inferred from `config` when all guards have the
 * same type. When they differ, pass `T` explicitly as the union, otherwise
 * the compiler rejects the mismatched guards.
 *
 * @example
 * type IdList = (string | number)[];
 *
 * const isIdList = isArray<IdList[number]>([isString, isNumber]);
 * isIdList(["usr_1", 402]); // true
 * isIdList(["usr_1", null]); // false
 */
export const isArray =
  <T>(config: Guard<T>[]): Guard<T[]> =>
    (v: unknown): v is T[] =>
      Array.isArray(v) && v.every((item) => config.some((guard) => guard(item)));

/**
 * Validates a fixed-length tuple. `config` has one list of guards per position;
 * the element at that position must satisfy at least one guard in its list.
 *
 * Add `isOptional` to a position's list to allow that element to be omitted
 * or present as `undefined`. Use it on trailing positions only.
 *
 * Pass `T` explicitly: the compiler checks `config` against it, so that
 * `config` must have exactly one entry per position (optional ones too)
 * and each guard must fit the type of its position.
 *
 * @example
 * type RgbaColor = [number, number, number, number?];
 *
 * const isRgbaColor = isTuple<RgbaColor>([
 *   [isNumber],
 *   [isNumber],
 *   [isNumber],
 *   [isNumber, isOptional],
 * ]);
 * isRgbaColor([255, 128, 0]); // true
 * isRgbaColor([255, 128, 0, 0.5]); // true
 * isRgbaColor([255, 128, 0, undefined]); // true
 */
export const isTuple =
  // `-?` makes optional positions required in `config`, so they can't be forgotten.
  // `Guard<T[K]>[]` ties each position's guards to the type of that position.
  <T extends unknown[]>(config: { [K in keyof T]-?: Guard<T[K]>[] }): Guard<T> => {
    // TypeScript can't index the mapped type generically. The cast is safe because
    // Guard<X> is assignable to Guard<unknown>.
    const positions = config as Guard<unknown>[][];

    return (v: unknown): v is T => {
      if (!Array.isArray(v) || v.length > positions.length) return false;

      return positions.every((guards, index) => {
        // Optional: the element may be skipped, or present as `undefined`
        if (guards.includes(isOptional) && (index >= v.length || v[index] === undefined)) {
          return true;
        }

        // Required (or optional with a real value): must exist and match a guard
        return index < v.length && guards.some((guard) => guard(v[index]));
      });
    };
  };

/**
 * Validates a plain object. `config` has one list of guards per key (symbol
 * keys included); the value must satisfy at least one guard in its list.
 * Keys not listed in `config` are ignored.
 *
 * Add `isOptional` to a key's list to allow the key to be omitted
 * or present as `undefined`.
 *
 * Pass `T` explicitly: the compiler checks `config` against it, so that
 * `config` must list exactly the keys of `T` (optional ones too) and each
 * guard must fit the type of its key.
 *
 * Nested `isInterface` calls need no type argument: they are checked against
 * the type of the key they sit under.
 *
 * Requires `Object.hasOwn`: set `lib` to ES2022 or later in tsconfig, and run on Node 16.9+ or a similarly recent browser.
 *
 * @example
 * type Todo = {
 *   id: number;
 *   title: string;
 *   done: boolean;
 *   dueDate?: string;
 *   origin: { x: number; y: number };
 * };
 *
 * const isTodo = isInterface<Todo>({
 *   id: [isNumber],
 *   title: [isString],
 *   done: [isBoolean],
 *   dueDate: [isString, isOptional],
 *   origin: [isInterface({ x: [isNumber], y: [isNumber] })],
 * });
 */
export const isInterface =
  // `-?` and `Guard<T[K]>[]` work as in `isTuple`.
  <T extends object>(config: { [K in keyof T]-?: Guard<T[K]>[] }): Guard<T> =>
    (v: unknown): v is T => {
      if (!isPlainObject(v)) return false;

      // Same cast as in `isTuple`, to index with a runtime PropertyKey
      const schema = config as Record<PropertyKey, Guard<unknown>[]>;

      for (const key of Reflect.ownKeys(schema)) {
        const guards = schema[key]!;
        const present = Object.hasOwn(v, key);

        // Optional: the key may be skipped, or present as `undefined`
        if (guards.includes(isOptional) && (!present || v[key] === undefined)) {
          continue;
        }

        // Required (or optional with a real value): must exist and match a guard
        if (!present || !guards.some((guard) => guard(v[key]))) {
          return false;
        }
      }

      return true;
    };

/**
 * Like `isInterface`, but also rejects objects that have own keys (symbols
 * included) not listed in `config`.
 *
 * It only checks the object it is applied to: a nested `isInterface` stays
 * loose unless you use `isStrictInterface` there too.
 *
 * Requires `Object.hasOwn`: set `lib` to ES2022 or later in tsconfig, and run on Node 16.9+ or a similarly recent browser.
 *
 * @example
 * const isTodo = isStrictInterface<{ id: number; title: string }>({
 *   id: [isNumber],
 *   title: [isString],
 * });
 * isTodo({ id: 1, title: "a" }); // true
 * isTodo({ id: 1, title: "a", extra: 1 }); // false
 */
export const isStrictInterface =
  <T extends object>(config: { [K in keyof T]-?: Guard<T[K]>[] }): Guard<T> => {
    // Reuse the loose check for types, optional keys and values
    const isLoose = isInterface<T>(config);

    return (v: unknown): v is T =>
      // `v` is known to be `T` here, so only unlisted own keys are left to reject
      isLoose(v) && Reflect.ownKeys(v).every((key) => Object.hasOwn(config, key));
  };





