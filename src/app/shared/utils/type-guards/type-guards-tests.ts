import {
  isArray,
  isBoolean,
  isFunction,
  isInterface,
  isLiteral,
  isNull,
  isNumber,
  isOptional,
  isPlainObject,
  isString,
  isTuple,
  isUndefined
} from "./type-guards";
import type {Guard} from "./type-guards";

// 1. Master map of all possible JS types & edge cases
const samples = {
  string: "hello",
  emptyString: "",
  literalAdmin: "admin",
  number: 42,
  zero: 0,
  negZero: -0,
  nan: Number.NaN,
  infinity: Number.POSITIVE_INFINITY,
  bigint: 10n,
  booleanTrue: true,
  booleanFalse: false,
  nullVal: null,
  undefinedVal: undefined,
  symbol: Symbol("sym"),
  arrowFn: () => "hi",
  plainObj: { a: 1 },
  emptyObj: {},
  nullProtoObj: Object.create(null) as Record<string, unknown>,
  validUserObj: { id: 1, role: "admin", tags: ["dev"] },
  invalidUserObj: { id: "1", role: "guest", tags: [] },
  emptyArray: [],
  stringArray: ["a", "b"],
  mixedArray: ["a", 1],
  validTuple: [10, "ok"],
  validTupleWithOpt: [10, "ok", true],
  dateInstance: new Date(),
  regexpInstance: /abc/,
  mapInstance: new Map(),
  setInstance: new Set(),
} as const;

type SampleKey = keyof typeof samples;

// 2. Define each guard along with the EXACT keys from `samples` it should accept
type GuardSpec = {
  name: string;
  guard: Guard<unknown>;
  accepts: readonly SampleKey[];
}

const specs: GuardSpec[] = [
  {
    name: "isString",
    guard: isString,
    accepts: ["string", "emptyString", "literalAdmin"],
  },
  {
    name: "isNumber",
    guard: isNumber,
    accepts: ["number", "zero", "negZero", "infinity"],
  },
  {
    name: "isBoolean",
    guard: isBoolean,
    accepts: ["booleanTrue", "booleanFalse"],
  },
  {
    name: "isFunction",
    guard: isFunction,
    accepts: ["arrowFn"],
  },
  {
    name: "isNull",
    guard: isNull,
    accepts: ["nullVal"],
  },
  {
    name: "isUndefined",
    guard: isUndefined,
    accepts: ["undefinedVal"],
  },
  {
    name: "isPlainObject",
    guard: isPlainObject,
    accepts: [
      "plainObj",
      "emptyObj",
      "nullProtoObj",
      "validUserObj",
      "invalidUserObj",
    ],
  },
  {
    name: "isOptional",
    guard: isOptional,
    accepts: [],
  },
  {
    name: "isLiteral('admin')",
    guard: isLiteral("admin"),
    accepts: ["literalAdmin"],
  },
  {
    name: "isLiteral(0)",
    guard: isLiteral(0),
    accepts: ["zero"], // rejects -0 via Object.is
  },
  {
    name: "isArray([isString])",
    guard: isArray([isString]),
    accepts: ["emptyArray", "stringArray"],
  },
  {
    name: "isTuple([[isNumber], [isString], [isBoolean, isOptional]])",
    guard: isTuple([[isNumber], [isString], [isBoolean, isOptional]]),
    accepts: ["validTuple", "validTupleWithOpt"],
  },
  {
    name: "isInterface(User)",
    guard: isInterface({
      id: [isNumber],
      role: [isLiteral("admin"), isLiteral("guest")],
      nickname: [isString, isOptional],
      tags: [isArray([isString])],
    }),
    accepts: ["validUserObj"],
  },
];

// 3. Run every guard against every sample in the map
export function testAllGuards() {
  let passed = 0;
  let failed = 0;

  const allKeys = Object.keys(samples) as SampleKey[];

  for (const { name, guard, accepts } of specs) {
    console.log(`\n=== Testing ${name} ===`);
    const expectedSet = new Set<SampleKey>(accepts);

    for (const key of allKeys) {
      const value = samples[key];
      const actual = guard(value);
      const expected = expectedSet.has(key);

      if (actual === expected) {
        passed++;
        console.log(`  ✅ [${name}] on '${key}' -> ${String(actual)}`);
      } else {
        failed++;
        console.warn(
          `  ⚠️ [${name}] FAILED on '${key}': expected ${String(expected)}, got ${String(actual)}`
        );
      }
    }
  }

  console.log("\n========================================");
  if (failed === 0) {
    console.log(
      `🎉 All ${passed} matrix checks passed (${specs.length} guards × ${allKeys.length} types)!`
    );
  } else {
    console.warn(`⚠️ Matrix finished with ${failed} failure(s) and ${passed} pass(es).`);
  }
}