import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);
import {
  HistoryCommand,
  HistoryReply,
  WorkerError,
  WorkerReceiveError,
  WorkerSpawnError,
  prepareHistoryStore,
  verifyHistoryPath
} from "./claude-shared-HMKRDT2I.js";
import {
  ArraySchema,
  Clock,
  Defect,
  Finite,
  HISTORY_BATCH_BYTES,
  HISTORY_BATCH_ROWS,
  HISTORY_EVENT_BYTES,
  HISTORY_LOGICAL_BYTES,
  HISTORY_ROWS,
  HistoryEvent,
  HistoryStorageError,
  Int,
  NullOr,
  ParentSpan,
  Prototype,
  Record,
  Reference,
  Scope,
  Service,
  StoredHistoryRow,
  String as String2,
  Struct,
  TaggedError2 as TaggedError,
  TracerTimingEnabled,
  Union,
  _await,
  acquireRelease,
  acquireUseRelease,
  add,
  addFinalizer,
  andThen,
  asVoid,
  assignProperty,
  catchCause,
  catchCauseIf,
  catchIf,
  catchTag,
  catch_,
  close,
  combine,
  constUndefined,
  context,
  contextWith,
  decodeEffect,
  decodeUnknownEffect,
  decodeUnknownOption,
  die,
  die2,
  doneUnsafe,
  dropping,
  effect,
  effectContext,
  encodeEffect,
  endSpan,
  ensuring,
  eventBytes,
  fail2 as fail,
  fail5 as fail2,
  failCause,
  failCause2,
  failCauseUnsafe,
  findError,
  flatMap2 as flatMap,
  flow,
  fn,
  fnUntraced,
  forEach,
  forkScoped,
  fromQueue,
  fromReasons,
  gen,
  get,
  get4 as get2,
  get5 as get3,
  getOption,
  getOrUndefined2 as getOrUndefined,
  getUnsafe,
  hasInterrupts,
  hasInterruptsOnly,
  hasProperty,
  hash,
  identity,
  ignoreCause,
  is,
  isEffect,
  isFailReason,
  isGreaterThanOrEqualTo,
  isMaxLength,
  isMinLength,
  isSome,
  isSuccess,
  isSuccess2,
  isTagged,
  join,
  logError,
  make,
  make14 as make6,
  make2,
  make3,
  make5 as make4,
  make6 as make5,
  makeDieReason,
  makeSpanScoped,
  makeSpanUnsafe,
  makeUnsafe,
  makeUnsafe3 as makeUnsafe2,
  makeWith,
  map2 as map,
  mapError,
  match,
  matchCauseEffect,
  minutes,
  monotonicTimeNanos,
  offer,
  offerUnsafe,
  omit,
  onError,
  onExit,
  onExitPrimitive,
  optional,
  orDie,
  provide,
  provide2,
  provide3,
  provideContext,
  provideService,
  provideService2,
  raceFirst,
  reasonAnnotations,
  repeat,
  retry,
  runFork,
  runForkWith,
  runIn,
  scoped,
  scopedWith,
  seconds,
  serviceOption,
  spaced,
  succeed3 as succeed,
  succeed5 as succeed2,
  suspend,
  sync,
  take,
  tap,
  tapCause,
  toMillis,
  tryPromise,
  try_2 as try_,
  uninterruptibleMask,
  unwrap,
  upTo,
  update,
  useSpan,
  void_,
  void_2,
  withFiber,
  zero
} from "./claude-shared-HZS6XFYF.js";

// ../../node_modules/effect/dist/reactivity/Reactivity.js
var TypeId = "~effect/reactivity/Reactivity", Reactivity = /* @__PURE__ */ Service("effect/reactivity/Reactivity"), make7 = /* @__PURE__ */ sync(() => {
  let handlers = /* @__PURE__ */ new Map(), runHandlers = (hashes) => {
    let ran = /* @__PURE__ */ new Set();
    for (let hash2 of hashes)
      handlers.get(hash2)?.forEach((run) => {
        ran.has(run) || (ran.add(run), run());
      });
  }, invalidateUnsafe = (keys) => {
    let hashes = /* @__PURE__ */ new Set();
    keysToHashes(keys, (hash2) => hashes.add(hash2)), runHandlers(hashes);
  }, invalidate = (keys) => contextWith((services) => {
    let pending = getOrUndefined(services, PendingInvalidation);
    return pending ? keysToHashes(keys, (hash2) => {
      pending.add(hash2);
    }) : invalidateUnsafe(keys), void_2;
  }), mutation = (keys, effect2) => tap(effect2, invalidate(keys)), registerUnsafe = (keys, handler) => {
    let resolvedKeys = [];
    return keysToHashes(keys, (hash2) => {
      resolvedKeys.push(hash2);
      let set = handlers.get(hash2);
      set === void 0 && (set = /* @__PURE__ */ new Set(), handlers.set(hash2, set)), set.add(handler);
    }), () => {
      for (let i = 0; i < resolvedKeys.length; i++) {
        let set = handlers.get(resolvedKeys[i]);
        set !== void 0 && (set.delete(handler), set.size === 0 && handlers.delete(resolvedKeys[i]));
      }
    };
  }, query = (keys, effect2) => gen(function* () {
    let services = yield* context(), scope = get(services, Scope), results = yield* make4(), runFork2 = flow(runForkWith(services), runIn(scope)), running = !1, pending = !1, stopped = !1, handleExit = (exit) => {
      if (exit._tag === "Failure") {
        stopped = !0, pending = !1, running = !1, cancel(), failCauseUnsafe(results, exit.cause);
        return;
      } else
        offerUnsafe(results, exit.value);
      pending ? (pending = !1, runFork2(effect2).addObserver(handleExit)) : running = !1;
    };
    function run() {
      if (!stopped) {
        if (running) {
          pending = !0;
          return;
        }
        running = !0, runFork2(effect2).addObserver(handleExit);
      }
    }
    let cancel = registerUnsafe(keys, run);
    return yield* addFinalizer(scope, sync(cancel)), run(), results;
  }), stream = (tables, effect2) => query(tables, effect2).pipe(map(fromQueue), unwrap), withBatch = (effect2) => suspend(() => {
    let pending = /* @__PURE__ */ new Set();
    return effect2.pipe(provideService(PendingInvalidation, pending), onExit((_) => sync(() => runHandlers(pending))));
  });
  return Reactivity.of({
    [TypeId]: TypeId,
    mutation,
    query,
    stream,
    invalidateUnsafe,
    invalidate,
    registerUnsafe,
    withBatch
  });
}), PendingInvalidation = class extends (/* @__PURE__ */ Service()("effect/reactivity/Reactivity/PendingInvalidation")) {
};
var layer = /* @__PURE__ */ effect(Reactivity)(make7);
function stringOrHash(u) {
  switch (typeof u) {
    case "string":
    case "number":
    case "bigint":
    case "boolean":
      return String(u);
    default:
      return hash(u);
  }
}
var keysToHashes = (keys, f) => {
  if (Array.isArray(keys)) {
    for (let i = 0; i < keys.length; i++)
      f(stringOrHash(keys[i]));
    return;
  }
  for (let key in keys) {
    f(key);
    let ids = keys[key];
    for (let i = 0; i < ids.length; i++)
      f(`${key}:${stringOrHash(ids[i])}`);
  }
};

// ../../node_modules/effect/dist/internal/sql.js
var CurrentTransactionService = /* @__PURE__ */ Reference("effect/sql/CurrentTransactionService", {
  defaultValue: () => {
  }
});

// ../../node_modules/effect/dist/sql/SqlError.js
var TypeId2 = "~effect/sql/SqlError", ReasonTypeId = "~effect/sql/SqlError/Reason", ReasonFields = {
  cause: /* @__PURE__ */ Defect(),
  message: /* @__PURE__ */ optional(String2),
  operation: /* @__PURE__ */ optional(String2)
}, ConnectionError = class extends (/* @__PURE__ */ TaggedError("effect/sql/SqlError/ConnectionError")("ConnectionError", ReasonFields)) {
  /**
   * Marks this value as a structured SQL error reason for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  /**
   * Indicates whether retrying the failed SQL operation may succeed.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get isRetryable() {
    return !0;
  }
}, AuthenticationError = class extends (/* @__PURE__ */ TaggedError("effect/sql/SqlError/AuthenticationError")("AuthenticationError", ReasonFields)) {
  /**
   * Marks this value as a structured SQL error reason for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  /**
   * Indicates whether retrying the failed SQL operation may succeed.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get isRetryable() {
    return !1;
  }
}, AuthorizationError = class extends (/* @__PURE__ */ TaggedError("effect/sql/SqlError/AuthorizationError")("AuthorizationError", ReasonFields)) {
  /**
   * Marks this value as a structured SQL error reason for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  /**
   * Indicates whether retrying the failed SQL operation may succeed.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get isRetryable() {
    return !1;
  }
}, SqlSyntaxError = class extends (/* @__PURE__ */ TaggedError("effect/sql/SqlError/SqlSyntaxError")("SqlSyntaxError", ReasonFields)) {
  /**
   * Marks this value as a structured SQL error reason for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  /**
   * Indicates whether retrying the failed SQL operation may succeed.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get isRetryable() {
    return !1;
  }
}, UniqueViolationFields = {
  ...ReasonFields,
  constraint: String2
}, UniqueViolation = class extends (/* @__PURE__ */ TaggedError("effect/sql/SqlError/UniqueViolation")("UniqueViolation", UniqueViolationFields)) {
  /**
   * Marks this value as a structured SQL error reason for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  /**
   * Indicates whether retrying the failed SQL operation may succeed.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get isRetryable() {
    return !1;
  }
}, ConstraintError = class extends (/* @__PURE__ */ TaggedError("effect/sql/SqlError/ConstraintError")("ConstraintError", ReasonFields)) {
  /**
   * Marks this value as a structured SQL error reason for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  /**
   * Indicates whether retrying the failed SQL operation may succeed.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get isRetryable() {
    return !1;
  }
}, DeadlockError = class extends (/* @__PURE__ */ TaggedError("effect/sql/SqlError/DeadlockError")("DeadlockError", ReasonFields)) {
  /**
   * Marks this value as a structured SQL error reason for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  /**
   * Indicates whether retrying the failed SQL operation may succeed.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get isRetryable() {
    return !0;
  }
}, SerializationError = class extends (/* @__PURE__ */ TaggedError("effect/sql/SqlError/SerializationError")("SerializationError", ReasonFields)) {
  /**
   * Marks this value as a structured SQL error reason for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  /**
   * Indicates whether retrying the failed SQL operation may succeed.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get isRetryable() {
    return !0;
  }
}, LockTimeoutError = class extends (/* @__PURE__ */ TaggedError("effect/sql/SqlError/LockTimeoutError")("LockTimeoutError", ReasonFields)) {
  /**
   * Marks this value as a structured SQL error reason for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  /**
   * Indicates whether retrying the failed SQL operation may succeed.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get isRetryable() {
    return !0;
  }
}, StatementTimeoutError = class extends (/* @__PURE__ */ TaggedError("effect/sql/SqlError/StatementTimeoutError")("StatementTimeoutError", ReasonFields)) {
  /**
   * Marks this value as a structured SQL error reason for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  /**
   * Indicates whether retrying the failed SQL operation may succeed.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get isRetryable() {
    return !0;
  }
}, UnknownError = class extends (/* @__PURE__ */ TaggedError("effect/sql/SqlError/UnknownError")("UnknownError", ReasonFields)) {
  /**
   * Marks this value as a structured SQL error reason for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  /**
   * Indicates whether retrying the failed SQL operation may succeed.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get isRetryable() {
    return !1;
  }
}, SqlErrorReason = /* @__PURE__ */ Union([ConnectionError, AuthenticationError, AuthorizationError, SqlSyntaxError, UniqueViolation, ConstraintError, DeadlockError, SerializationError, LockTimeoutError, StatementTimeoutError, UnknownError]), SqlError = class extends (/* @__PURE__ */ TaggedError("effect/sql/SqlError")("SqlError", {
  reason: SqlErrorReason
})) {
  /**
   * Marks this value as the top-level SQL error wrapper for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [TypeId2] = TypeId2;
  /**
   * Exposes the structured SQL reason as the JavaScript error cause.
   *
   * @stability unstable
   * @since 4.0.0
   */
  cause = this.reason;
  /**
   * Uses the reason message when present, otherwise falls back to the reason tag.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get message() {
    return this.reason.message || this.reason._tag;
  }
  /**
   * Delegates retryability to the underlying SQL error reason.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get isRetryable() {
    return this.reason.isRetryable;
  }
};
var sqliteCodeFromCause = (cause) => {
  if (!hasProperty(cause, "code"))
    return;
  let code = cause.code;
  return typeof code == "string" || typeof code == "number" ? code : void 0;
}, sqliteNumericCodeFromCause = (cause) => {
  let code = sqliteCodeFromCause(cause);
  if (typeof code == "number")
    return code;
  if (!hasProperty(cause, "errno"))
    return;
  let errno = cause.errno;
  return typeof errno == "number" ? errno : void 0;
}, matchesSqliteNumericCode = (cause, expected) => sqliteCodeFromCause(cause) === expected ? !0 : hasProperty(cause, "errno") ? cause.errno === expected : !1, matchesSqliteCode = (code, expected) => code === expected || code.startsWith(expected + "_"), UNKNOWN_CONSTRAINT = "unknown", SQLITE_CONSTRAINT_UNIQUE = "SQLITE_CONSTRAINT_UNIQUE", SQLITE_CONSTRAINT_UNIQUE_CODE = 2067, normalizeConstraintIdentifier = (identifier2) => {
  if (typeof identifier2 != "string")
    return UNKNOWN_CONSTRAINT;
  let trimmed = identifier2.trim();
  return trimmed.length === 0 ? UNKNOWN_CONSTRAINT : trimmed;
}, sqliteUniqueConstraintFromCause = (cause) => {
  if (hasProperty(cause, "constraint"))
    return normalizeConstraintIdentifier(cause.constraint);
  if (!hasProperty(cause, "message"))
    return UNKNOWN_CONSTRAINT;
  let message = cause.message;
  if (typeof message != "string")
    return UNKNOWN_CONSTRAINT;
  let prefix = "UNIQUE constraint failed:", index = message.indexOf(prefix);
  return index === -1 ? UNKNOWN_CONSTRAINT : normalizeConstraintIdentifier(message.slice(index + prefix.length));
}, classifySqliteError = (cause, {
  message,
  operation
} = {}) => {
  let props = {
    cause,
    message,
    operation
  }, code = sqliteCodeFromCause(cause), numericCode = sqliteNumericCodeFromCause(cause);
  if (code === SQLITE_CONSTRAINT_UNIQUE || matchesSqliteNumericCode(cause, SQLITE_CONSTRAINT_UNIQUE_CODE))
    return new UniqueViolation({
      ...props,
      constraint: sqliteUniqueConstraintFromCause(cause)
    });
  if (typeof code == "string") {
    if (matchesSqliteCode(code, "SQLITE_AUTH"))
      return new AuthenticationError(props);
    if (matchesSqliteCode(code, "SQLITE_PERM"))
      return new AuthorizationError(props);
    if (matchesSqliteCode(code, "SQLITE_CONSTRAINT"))
      return new ConstraintError(props);
    if (matchesSqliteCode(code, "SQLITE_BUSY") || matchesSqliteCode(code, "SQLITE_LOCKED"))
      return new LockTimeoutError(props);
    if (matchesSqliteCode(code, "SQLITE_CANTOPEN"))
      return new ConnectionError(props);
  }
  if (typeof numericCode == "number")
    switch (numericCode & 255) {
      case 23:
        return new AuthenticationError(props);
      case 3:
        return new AuthorizationError(props);
      case 19:
        return new ConstraintError(props);
      case 5:
      case 6:
        return new LockTimeoutError(props);
      case 14:
        return new ConnectionError(props);
      default:
        return new UnknownError(props);
    }
  return new UnknownError(props);
};

// ../../node_modules/effect/dist/sql/Statement.js
var FragmentTypeId = "~effect/sql/Statement/Fragment", fragment = (segments) => ({
  [FragmentTypeId]: FragmentTypeId,
  segments
}), CurrentTransformer = /* @__PURE__ */ Reference("effect/sql/CurrentTransformer", {
  defaultValue: constUndefined
}), SpanPropagationEnabled = /* @__PURE__ */ Reference("effect/sql/SpanPropagationEnabled", {
  defaultValue: () => !1
}), isFragment = (u) => hasProperty(u, FragmentTypeId);
var literal = (value, params) => ({
  _tag: "Literal",
  value,
  params
}), identifier = (value) => ({
  _tag: "Identifier",
  value
}), parameter = (value) => ({
  _tag: "Parameter",
  value
}), arrayHelper = (value) => ({
  _tag: "ArrayHelper",
  value
}), RecordInsertHelperProto = {
  _tag: "RecordInsertHelper",
  returning(sql) {
    let self = Object.create(Object.getPrototypeOf(this));
    return Object.assign(self, this, {
      returningIdentifier: typeof sql == "string" || isFragment(sql) ? sql : fragment([sql])
    }), self;
  }
}, recordInsertHelper = (value) => Object.assign(Object.create(RecordInsertHelperProto), {
  value,
  returningIdentifier: void 0
}), RecordUpdateHelperProto = {
  ...RecordInsertHelperProto,
  _tag: "RecordUpdateHelper"
}, recordUpdateHelper = (value, alias) => Object.assign(Object.create(RecordUpdateHelperProto), {
  value,
  alias,
  returningIdentifier: void 0
}), RecordUpdateHelperSingleProto = {
  ...RecordInsertHelperProto,
  _tag: "RecordUpdateHelperSingle"
}, recordUpdateHelperSingle = (value, omit2) => Object.assign(Object.create(RecordUpdateHelperSingleProto), {
  value,
  omit: omit2,
  returningIdentifier: void 0
});
var make8 = (acquirer, compiler, spanAttributes, transformRows, borrower) => {
  let cache = transformRows === void 0 ? constructorCache.noTransforms : constructorCache.transforms;
  if (cache.has(acquirer))
    return cache.get(acquirer);
  let self = Object.assign(function(strings, ...args) {
    if (typeof strings == "string")
      return identifier(strings);
    if (Array.isArray(strings) && "raw" in strings)
      return statement(acquirer, compiler, strings, args, spanAttributes, transformRows, borrower);
    throw "absurd";
  }, {
    unsafe(sql, params) {
      return makeUnsafe3([literal(sql, params)], acquirer, compiler, spanAttributes, transformRows, borrower);
    },
    literal(sql) {
      return fragment([literal(sql)]);
    },
    in: in_,
    insert(value) {
      return recordInsertHelper(Array.isArray(value) ? value : [value]);
    },
    update(value, omit2) {
      return recordUpdateHelperSingle(value, omit2 ?? []);
    },
    updateValues(value, alias) {
      return recordUpdateHelper(value, alias);
    },
    and,
    or,
    csv,
    join: join2,
    onDialect(options) {
      return options[compiler.dialect]();
    },
    onDialectOrElse(options) {
      return options[compiler.dialect] !== void 0 ? options[compiler.dialect]() : options.orElse();
    }
  });
  return cache.set(acquirer, self), self;
}, constructorCache = {
  transforms: /* @__PURE__ */ new WeakMap(),
  noTransforms: /* @__PURE__ */ new WeakMap()
}, statement = (acquirer, compiler, strings, args, spanAttributes, transformRows, borrower) => {
  let segments = strings[0].length > 0 ? [literal(strings[0])] : [];
  for (let i = 0; i < args.length; i++) {
    let arg = args[i];
    isFragment(arg) ? segments.push(...arg.segments) : isSegment(arg) ? segments.push(arg) : segments.push(parameter(arg)), strings[i + 1].length > 0 && segments.push(literal(strings[i + 1]));
  }
  return makeUnsafe3(segments, acquirer, compiler, spanAttributes, transformRows, borrower);
};
function join2(lit, addParens = !0, fallback = "") {
  let literalStatement = literal(lit), fallbackFragment = fragment([literal(fallback)]);
  return (clauses) => {
    if (clauses.length === 0)
      return fallbackFragment;
    if (clauses.length === 1)
      return fragment(convertLiteralOrFragment(clauses[0]));
    let segments = [];
    addParens && segments.push(literal("(")), segments.push.apply(segments, convertLiteralOrFragment(clauses[0]));
    for (let i = 1; i < clauses.length; i++)
      segments.push(literalStatement), segments.push.apply(segments, convertLiteralOrFragment(clauses[i]));
    return addParens && segments.push(literal(")")), fragment(segments);
  };
}
var and = /* @__PURE__ */ join2(" AND ", !0, "1=1"), or = /* @__PURE__ */ join2(" OR ", !0, "1=1"), csv = function(...args) {
  return args[args.length - 1].length === 0 ? emptyFragment : args.length === 1 ? csvRaw(args[0]) : fragment([literal(`${args[0]} `), ...csvRaw(args[1]).segments]);
}, csvRaw = /* @__PURE__ */ join2(",", !1), emptyFragment = /* @__PURE__ */ fragment([/* @__PURE__ */ literal("")]), makeCompiler = (options) => {
  let self = Object.create(CompilerProto);
  return self.options = options, self.dialect = options.dialect, self.disableTransforms = !1, self.statementCache = /* @__PURE__ */ new WeakMap(), self.statementCacheNoTransform = /* @__PURE__ */ new WeakMap(), self;
}, CompilerProto = {
  compile(statement2, withoutTransform = !1, placeholderOverride) {
    let opts = this.options;
    withoutTransform = withoutTransform || this.disableTransforms;
    let cache = withoutTransform ? this.statementCacheNoTransform : this.statementCache, cached = cache.get(statement2);
    if (cached !== void 0 && placeholderOverride === void 0)
      return cached;
    let segments = statement2.segments, len = segments.length, sql = "", binds = [], placeholderCount = 0, placeholder = placeholderOverride ?? ((u) => opts.placeholder(++placeholderCount, u)), placeholderNoIncrement = (u) => opts.placeholder(placeholderCount, u), placeholders = makePlaceholdersArray(placeholder);
    for (let i = 0; i < len; i++) {
      let segment = segments[i];
      switch (segment._tag) {
        case "Literal": {
          sql += segment.value, segment.params && binds.push.apply(binds, segment.params);
          break;
        }
        case "Identifier": {
          sql += opts.onIdentifier(segment.value, withoutTransform);
          break;
        }
        case "Parameter": {
          sql += placeholder(segment.value), binds.push(segment.value);
          break;
        }
        case "ArrayHelper": {
          if (segment.value.length === 0) {
            let inKeyword = emptyInKeyword.exec(sql);
            inKeyword === null || isInLineComment(sql, inKeyword.index) ? sql += "()" : this.dialect === "pg" ? sql = sql.slice(0, inKeyword.index) + (inKeyword[1] ? "<> ALL('{}')" : "= ANY('{}')") : sql += "(SELECT NULL WHERE 1=0)";
            break;
          }
          sql += `(${placeholders(segment.value)})`, binds.push.apply(binds, segment.value);
          break;
        }
        case "RecordInsertHelper": {
          let keys = Object.keys(segment.value[0]);
          if (opts.onInsert) {
            let values = new Array(segment.value.length), placeholders2 = "";
            for (let i2 = 0; i2 < segment.value.length; i2++) {
              let row = new Array(keys.length);
              values[i2] = row, placeholders2 += i2 === 0 ? "(" : ",(";
              for (let j = 0; j < keys.length; j++) {
                let key = keys[j], value = segment.value[i2][key], primitive = extractPrimitive(value, opts.onCustom, placeholderNoIncrement, withoutTransform);
                row[j] = primitive, placeholders2 += j === 0 ? placeholder(value) : `,${placeholder(value)}`;
              }
              placeholders2 += ")";
            }
            let [s, b] = opts.onInsert(keys.map((_) => opts.onIdentifier(_, withoutTransform)), placeholders2, values, typeof segment.returningIdentifier == "string" ? [segment.returningIdentifier, []] : segment.returningIdentifier ? this.compile(segment.returningIdentifier, withoutTransform, placeholder) : void 0);
            sql += s, binds.push.apply(binds, b);
          } else {
            let placeholders2 = "";
            for (let i2 = 0; i2 < segment.value.length; i2++) {
              placeholders2 += i2 === 0 ? "(" : ",(";
              for (let j = 0; j < keys.length; j++) {
                let value = segment.value[i2][keys[j]], primitive = extractPrimitive(value, opts.onCustom, placeholderNoIncrement, withoutTransform);
                binds.push(primitive), placeholders2 += j === 0 ? placeholder(value) : `,${placeholder(value)}`;
              }
              placeholders2 += ")";
            }
            if (sql += `${generateColumns(keys, opts.onIdentifier, withoutTransform)} VALUES ${placeholders2}`, typeof segment.returningIdentifier == "string")
              sql += ` RETURNING ${segment.returningIdentifier}`;
            else if (segment.returningIdentifier) {
              sql += " RETURNING ";
              let [s, b] = this.compile(segment.returningIdentifier, withoutTransform, placeholder);
              sql += s, binds.push.apply(binds, b);
            }
          }
          break;
        }
        case "RecordUpdateHelperSingle": {
          let keys = Object.keys(segment.value);
          if (segment.omit.length > 0 && (keys = keys.filter((key) => !segment.omit.includes(key))), opts.onRecordUpdateSingle) {
            let [s, b] = opts.onRecordUpdateSingle(keys.map((_) => opts.onIdentifier(_, withoutTransform)), keys.map((key) => extractPrimitive(segment.value[key], opts.onCustom, placeholderNoIncrement, withoutTransform)), typeof segment.returningIdentifier == "string" ? [segment.returningIdentifier, []] : segment.returningIdentifier ? this.compile(segment.returningIdentifier, withoutTransform, placeholder) : void 0);
            sql += s, binds.push.apply(binds, b);
          } else {
            for (let i2 = 0, len2 = keys.length; i2 < len2; i2++) {
              let column = opts.onIdentifier(keys[i2], withoutTransform);
              i2 === 0 ? sql += `${column} = ${placeholder(segment.value[keys[i2]])}` : sql += `, ${column} = ${placeholder(segment.value[keys[i2]])}`, binds.push(extractPrimitive(segment.value[keys[i2]], opts.onCustom, placeholderNoIncrement, withoutTransform));
            }
            if (typeof segment.returningIdentifier == "string")
              this.dialect === "mssql" ? sql += ` OUTPUT ${segment.returningIdentifier === "*" ? "INSERTED.*" : segment.returningIdentifier}` : sql += ` RETURNING ${segment.returningIdentifier}`;
            else if (segment.returningIdentifier) {
              sql += this.dialect === "mssql" ? " OUTPUT " : " RETURNING ";
              let [s, b] = this.compile(segment.returningIdentifier, withoutTransform, placeholder);
              sql += s, binds.push.apply(binds, b);
            }
          }
          break;
        }
        case "RecordUpdateHelper": {
          let keys = Object.keys(segment.value[0]), values = new Array(segment.value.length), placeholders2 = "";
          for (let i2 = 0; i2 < segment.value.length; i2++) {
            let row = new Array(keys.length);
            values[i2] = row, placeholders2 += i2 === 0 ? "(" : ",(";
            for (let j = 0; j < keys.length; j++) {
              let key = keys[j], value = segment.value[i2][key];
              row[j] = extractPrimitive(value, opts.onCustom, placeholderNoIncrement, withoutTransform), placeholders2 += j === 0 ? placeholder(value) : `,${placeholder(value)}`;
            }
            placeholders2 += ")";
          }
          let [s, b] = opts.onRecordUpdate(placeholders2, opts.onIdentifier(segment.alias, !0), generateColumns(keys, opts.onIdentifier, withoutTransform), values, typeof segment.returningIdentifier == "string" ? [segment.returningIdentifier, []] : segment.returningIdentifier ? this.compile(segment.returningIdentifier, withoutTransform, placeholder) : void 0);
          sql += s, binds.push.apply(binds, b);
          break;
        }
        case "Custom": {
          let [s, b] = opts.onCustom(segment, placeholder, withoutTransform);
          sql += s, binds.push.apply(binds, b);
          break;
        }
      }
    }
    let result = [sql, binds];
    return placeholderOverride !== void 0 || cache.set(statement2, result), result;
  },
  get withoutTransform() {
    let self = Object.create(CompilerProto);
    return Object.assign(self, this, {
      disableTransforms: !0
    }), self;
  }
}, makeCompilerSqlite = (transform) => makeCompiler({
  dialect: "sqlite",
  placeholder(_) {
    return "?";
  },
  onIdentifier: transform ? function(value, withoutTransform) {
    return escapeSqlite(withoutTransform ? value : transform(value));
  } : escapeSqlite,
  onRecordUpdate() {
    return ["", []];
  },
  onCustom() {
    return ["", []];
  }
});
function defaultEscape(c) {
  let re = new RegExp(c, "g"), double = c + c, dot = c + "." + c;
  return function(str) {
    return c + str.replace(re, double).replace(/\./g, dot) + c;
  };
}
var defaultTransforms = (transformer, nested = !0) => {
  let transformValue = (value) => Array.isArray(value) ? value.length === 0 || value[0]?.constructor !== Object ? value : array(value) : value?.constructor === Object ? transformObject(value) : value, transformObject = (obj) => {
    let newObj = {};
    for (let key of Object.keys(obj))
      assignProperty(newObj, transformer(key), transformValue(obj[key]));
    return newObj;
  }, transformArrayNested = (rows) => {
    let newRows = new Array(rows.length);
    for (let i = 0, len = rows.length; i < len; i++) {
      let row = rows[i];
      if (Array.isArray(row))
        newRows[i] = transformArrayNested(row);
      else if (row === null || typeof row != "object")
        newRows[i] = row;
      else {
        let obj = {};
        for (let [key, value] of Object.entries(row))
          assignProperty(obj, transformer(key), transformValue(value));
        newRows[i] = obj;
      }
    }
    return newRows;
  }, transformArray = (rows) => {
    let newRows = new Array(rows.length);
    for (let i = 0, len = rows.length; i < len; i++) {
      let row = rows[i];
      if (Array.isArray(row))
        newRows[i] = transformArray(row);
      else if (row === null || typeof row != "object")
        newRows[i] = row;
      else {
        let obj = {};
        for (let [key, value] of Object.entries(row))
          assignProperty(obj, transformer(key), value);
        newRows[i] = obj;
      }
    }
    return newRows;
  }, array = nested ? transformArrayNested : transformArray;
  return {
    value: transformValue,
    object: transformObject,
    array
  };
}, spanTarget = (spanAttributes) => {
  let namespace = spanAttribute(spanAttributes, "db.namespace");
  if (isNonEmptyString(namespace))
    return namespace;
  let address = spanAttribute(spanAttributes, "server.address");
  if (isNonEmptyString(address)) {
    let port = spanAttribute(spanAttributes, "server.port");
    return port === void 0 ? address : `${address}:${port}`;
  }
}, spanName = (spanAttributes) => {
  let target = spanTarget(spanAttributes);
  if (target !== void 0)
    return target;
  let system = spanAttribute(spanAttributes, "db.system.name");
  return isNonEmptyString(system) ? system : "sql.execute";
}, ATTR_DB_QUERY_TEXT = "db.query.text", ATTR_DB_CLIENT_CONNECTION_WAIT_TIME = "db.client.connection.wait_time_ms", ATTR_SQL_METHOD = "effect.sql.method", spanAttribute = (spanAttributes, key) => {
  for (let i = spanAttributes.length - 1; i >= 0; i--)
    if (spanAttributes[i][0] === key)
      return spanAttributes[i][1];
}, isNonEmptyString = (u) => typeof u == "string" && u.length > 0, makeUnsafe3 = (segments, acquirer, compiler, spanAttributes, transformRows, borrower) => {
  let self = Object.create(StatementProto);
  return self.segments = segments, self.acquirer = acquirer, self.compiler = compiler, self.spanAttributes = spanAttributes, self.transformRows = transformRows, self.borrower = borrower, self;
}, StatementProto = {
  [FragmentTypeId]: FragmentTypeId,
  withConnection(operation, f, withoutTransform = !1) {
    return useSpan(spanName(this.spanAttributes), {
      kind: "client"
    }, (span) => this.withConnectionSpan(operation, f, withoutTransform, span));
  },
  withConnectionSpan(operation, f, withoutTransform, span) {
    return withStatement(this, span, (statement2, fiber) => {
      let [sql, params] = statement2.compile(withoutTransform);
      for (let [key, value] of this.spanAttributes)
        span.attribute(key, value);
      span.attribute(ATTR_SQL_METHOD, operation), span.attribute(ATTR_DB_QUERY_TEXT, sql);
      let propagate = fiber.cache.tracerEnabled && fiber.getRef(SpanPropagationEnabled), clock = propagate ? waitClock(fiber) : void 0, run = clock === void 0 ? (connection) => f(connection, sql, params) : (connection) => suspend(() => (recordConnectionWait(span, clock), f(connection, sql, params))), execute = this.borrower === void 0 ? scoped(flatMap(this.acquirer, run)) : this.borrower(run);
      return propagate ? provideService(execute, ParentSpan, span) : execute;
    });
  },
  get withoutTransform() {
    return this.withConnection("executeWithoutTransform", (connection, sql, params) => connection.execute(sql, params, void 0), !0);
  },
  get raw() {
    return this.withConnection("executeRaw", (connection, sql, params) => connection.executeRaw(sql, params), !0);
  },
  get stream() {
    let self = this;
    return unwrap(flatMap(makeSpanScoped(spanName(self.spanAttributes), {
      kind: "client"
    }), (span) => withStatement(self, span, (statement2, fiber) => {
      let [sql, params] = statement2.compile();
      for (let [key, value] of self.spanAttributes)
        span.attribute(key, value);
      span.attribute(ATTR_SQL_METHOD, "executeStream"), span.attribute(ATTR_DB_QUERY_TEXT, sql);
      let propagate = fiber.cache.tracerEnabled && fiber.getRef(SpanPropagationEnabled), clock = propagate ? waitClock(fiber) : void 0, acquire = map(self.acquirer, (connection) => (clock !== void 0 && recordConnectionWait(span, clock), connection.executeStream(sql, params, self.transformRows)));
      return propagate ? succeed2(provideService2(unwrap(acquire), ParentSpan, span)) : acquire;
    })));
  },
  get values() {
    return this.withConnection("executeValues", (connection, sql, params) => connection.executeValues(sql, params));
  },
  get valuesUnprepared() {
    return this.withConnection("executeValuesUnprepared", (connection, sql, params) => connection.executeValuesUnprepared(sql, params));
  },
  get unprepared() {
    let self = this;
    return self.withConnection("executeUnprepared", (connection, sql, params) => connection.executeUnprepared(sql, params, self.transformRows));
  },
  .../* @__PURE__ */ Prototype({
    label: "Statement",
    evaluate(fiber) {
      let span = makeSpanUnsafe(fiber, spanName(this.spanAttributes), {
        kind: "client"
      }), clock = fiber.getRef(Clock), timingEnabled = fiber.getRef(TracerTimingEnabled);
      return onExit(this.withConnectionSpan("execute", (connection, sql, params) => connection.execute(sql, params, this.transformRows), !1, span), (exit) => endSpan(span, exit, clock, timingEnabled));
    }
  }),
  compile(withoutTransform) {
    return this.compiler.compile(this, withoutTransform ?? !1);
  },
  toJSON() {
    let [sql, params] = this.compile();
    return {
      _id: "Statement",
      segments: this.segments,
      sql,
      params
    };
  }
}, waitClock = (fiber) => fiber.getRef(TracerTimingEnabled) ? fiber.getRef(Clock) : void 0, recordConnectionWait = (span, clock) => span.attribute(ATTR_DB_CLIENT_CONNECTION_WAIT_TIME, Number(clock.currentTimeNanosUnsafe() - span.status.startTime) / 1e6), withStatement = (self, span, f) => withFiber((fiber) => {
  let transform = fiber.getRef(CurrentTransformer);
  return transform === void 0 ? f(self, fiber) : flatMap(transform(self, make8(self.acquirer, self.compiler, self.spanAttributes, self.transformRows, self.borrower), fiber, span), (statement2) => f(statement2, fiber));
}), isSegment = (u) => {
  if (!hasProperty(u, "_tag"))
    return !1;
  switch (u._tag) {
    case "Literal":
    case "Parameter":
    case "ArrayHelper":
    case "RecordInsertHelper":
    case "RecordUpdateHelper":
    case "RecordUpdateHelperSingle":
    case "Identifier":
    case "Custom":
      return !0;
    default:
      return !1;
  }
};
function convertLiteralOrFragment(clause) {
  return typeof clause == "string" ? [literal(clause)] : clause.segments;
}
var makePlaceholdersArray = (evaluate) => (values) => {
  if (values.length === 0)
    return "";
  let result = evaluate(values[0]);
  for (let i = 1; i < values.length; i++)
    result += `,${evaluate(values[i])}`;
  return result;
}, generateColumns = (keys, escape, withoutTransform) => {
  if (keys.length === 0)
    return "()";
  let str = `(${escape(keys[0], withoutTransform)}`;
  for (let i = 1; i < keys.length; i++)
    str += `,${escape(keys[i], withoutTransform)}`;
  return str + ")";
}, extractPrimitive = (value, onCustom, placeholder, withoutTransform) => {
  if (value === void 0)
    return null;
  if (isFragment(value)) {
    let head = value.segments[0];
    return head._tag === "Custom" ? onCustom(head, placeholder, withoutTransform)[1][0] ?? null : head._tag === "Parameter" ? head.value : null;
  }
  return value;
}, escapeSqlite = /* @__PURE__ */ defaultEscape('"');
function in_() {
  if (arguments.length === 1)
    return arrayHelper(arguments[0]);
  let column = arguments[0], values = arguments[1];
  return values.length === 0 ? neverFragment : fragment([identifier(column), literal(" IN "), arrayHelper(values)]);
}
var neverFragment = /* @__PURE__ */ fragment([/* @__PURE__ */ literal("1=0")]), emptyInKeyword = /\b(NOT\s+)?IN\s*$/i, isInLineComment = (sql, index) => sql.lastIndexOf("--", index) > sql.lastIndexOf(`
`, index);

// ../../node_modules/effect/dist/sql/SqlClient.js
var TypeId3 = "~effect/sql/SqlClient", SqlClient = /* @__PURE__ */ Service("effect/sql/SqlClient"), clientIdCounter = 0, transactionSemaphoreIdCounter = 0, make9 = /* @__PURE__ */ fnUntraced(function* (options) {
  let transactionService = options.transactionService ?? TransactionConnection(clientIdCounter++), getConnection = flatMap(serviceOption(transactionService), match({
    onNone: () => options.acquirer,
    onSome: ([conn]) => succeed2(conn)
  })), beginTransaction = options.beginTransaction ?? "BEGIN", commit = options.commit ?? "COMMIT", savepoint = options.savepoint ?? ((name) => `SAVEPOINT ${name}`), releaseSavepoint = options.releaseSavepoint, rollback = options.rollback ?? "ROLLBACK", rollbackSavepoint = options.rollbackSavepoint ?? ((name) => `ROLLBACK TO SAVEPOINT ${name}`), transactionAcquirer = options.transactionAcquirer ?? options.acquirer, control = options.prepareTransactionControls === !0 ? (conn, sql) => conn.execute(sql, [], void 0) : (conn, sql) => conn.executeUnprepared(sql, [], void 0), isTransaction = options.isTransaction, cleanup = isTransaction ? (conn, sql) => isTransaction(conn) ? control(conn, sql) : void_2 : control, withTransaction = makeWithTransaction({
    transactionService,
    spanAttributes: options.spanAttributes,
    acquireConnection: (restore) => restore(transactionAcquirer),
    // Unlike the client's own, a provided statement isn't fixed, so it isn't prepared.
    begin: (conn, statement2) => statement2 === void 0 ? control(conn, beginTransaction) : conn.executeUnprepared(statement2, [], void 0),
    savepoint: (conn, id) => control(conn, savepoint(`effect_sql_${id}`)),
    releaseSavepoint: releaseSavepoint ? (conn, id) => cleanup(conn, releaseSavepoint(`effect_sql_${id}`)) : void 0,
    commit: typeof commit == "string" ? (conn) => control(conn, commit) : commit,
    onCommitFailure: options.onCommitFailure,
    rollback: (conn) => cleanup(conn, rollback),
    rollbackSavepoint: (conn, id) => cleanup(conn, rollbackSavepoint(`effect_sql_${id}`))
  }), afterCommit = makeAfterCommit(transactionService), reactivity = yield* Reactivity, borrower = options.borrower === void 0 ? void 0 : (f) => flatMap(serviceOption(transactionService), match({
    onNone: () => options.borrower(f),
    onSome: ([conn]) => f(conn)
  })), client = Object.assign(make8(getConnection, options.compiler, options.spanAttributes, options.transformRows, borrower), {
    [TypeId3]: TypeId3,
    safe: void 0,
    withTransaction,
    transactionService,
    afterCommit,
    reserve: transactionAcquirer,
    driver: options.driver,
    withoutTransforms() {
      if (options.transformRows === void 0)
        return this;
      let statement2 = make8(getConnection, options.compiler.withoutTransform, options.spanAttributes, void 0, borrower), client2 = Object.assign(statement2, {
        ...this,
        ...statement2
      });
      return client2.safe = client2, client2.withoutTransforms = () => client2, client2;
    },
    reactive: options.reactiveQueue ? (keys, effect2) => options.reactiveQueue(keys, effect2).pipe(map(fromQueue), unwrap) : reactivity.stream,
    reactiveMailbox: options.reactiveQueue ?? reactivity.query
  });
  return client.safe = client, client;
}), makeSqliteAcquirers = (options) => {
  let {
    isTransaction,
    semaphore
  } = options, poisoned, poison = (cause) => poisoned = new SqlError({
    reason: new ConnectionError({
      message: "SQLite connection cannot be reused after failed COMMIT cleanup",
      operation: "rollback",
      cause
    })
  }), rollback = (conn) => isTransaction ? isTransaction(conn) ? asVoid(conn.executeUnprepared("ROLLBACK", [], void 0)) : void_2 : conn.executeUnprepared("ROLLBACK", [], void 0).pipe(asVoid, catchIf(isNoTransactionError, () => void_2)), available = flatMap(options.connection, (conn) => poisoned === void 0 ? succeed2(conn) : matchCauseEffect(rollback(conn), {
    onFailure: (cause) => fail2(poison(cause)),
    onSuccess: () => (poisoned = void 0, succeed2(conn))
  })), lease = uninterruptibleMask((restore) => andThen(restore(semaphore.takeScoped(1)), available));
  return {
    acquirer: lease,
    borrower: (f) => semaphore.withPermit(flatMap(available, f)),
    transactionAcquirer: lease,
    onCommitFailure: (conn) => tapCause(rollback(conn), (cause) => sync(() => poison(cause))),
    isTransaction: isTransaction && ((conn) => isTransaction(conn))
  };
}, isNoTransactionError = (error) => {
  let cause = error.reason.cause, message = typeof cause == "string" ? cause : hasProperty(cause, "message") && typeof cause.message == "string" ? cause.message : "";
  return /no transaction is active/i.test(message);
}, failuresToDefects = (cause) => fromReasons(cause.reasons.map((reason) => isFailReason(reason) ? makeDieReason(reason.error).annotate(reasonAnnotations(reason)) : reason)), afterCommitBuffers = /* @__PURE__ */ new WeakMap(), runAfterCommit = (effect2) => ignoreCause(effect2, {
  log: "Unhandled",
  message: "Unhandled error in SqlClient.afterCommit callback"
}), makeAfterCommit = (transactionService) => (effect2) => withFiber((fiber) => {
  let transaction = getOrUndefined(fiber.context, transactionService), buffer = transaction && afterCommitBuffers.get(transaction);
  if (buffer === void 0)
    return runAfterCommit(effect2);
  for (let current = buffer; current !== void 0; current = current.parent)
    if (!current.open)
      return die(new Error("SqlClient.afterCommit: the transaction has already ended"));
  return buffer.callbacks.push(provideContext(effect2, omit(transactionService)(fiber.context))), void_2;
}), makeWithTransaction = (options) => {
  let transactionSemaphore = Service(`effect/sql/SqlClient/TransactionSemaphore/${transactionSemaphoreIdCounter++}`), afterCommit = makeAfterCommit(options.transactionService), deferInvalidations = (reactivity) => {
    let invalidate = (keys) => afterCommit(sync(() => reactivity.invalidateUnsafe(keys)));
    return {
      ...reactivity,
      invalidate,
      mutation: (keys, effect2) => tap(effect2, invalidate(keys))
    };
  };
  return (effect2) => uninterruptibleMask((restore) => useSpan("sql.transaction", {
    kind: "internal"
  }, (span) => withFiber((fiber) => {
    for (let [key, value] of options.spanAttributes)
      span.attribute(key, value);
    let services = fiber.context, reactivity = getOrUndefined(services, Reactivity), clock = fiber.getRef(Clock), connOption = getOption(services, options.transactionService), conn = connOption._tag === "Some" ? succeed2([void 0, connOption.value[0]]) : flatMap(make3(), (scope) => provide(options.acquireConnection(restore), scope).pipe(map((conn2) => [scope, conn2]), onError((cause) => close(scope, failCause(cause))))), id = connOption._tag === "Some" ? connOption.value[1] + 1 : 0, buffer = {
      callbacks: [],
      parent: connOption._tag === "Some" ? afterCommitBuffers.get(connOption.value) : void 0,
      open: !0
    }, committed = !1, transaction = flatMap(conn, ([scope, conn2]) => (id === 0 ? options.begin(conn2, fiber.getRef(BeginTransaction)) : options.savepoint(conn2, id)).pipe(flatMap(() => {
      let level = [conn2, id];
      return afterCommitBuffers.set(level, buffer), onExitPrimitive(provideContext(restore(effect2), services.pipe(add(options.transactionService, level), add(CurrentTransactionService, options.transactionService), reactivity ? add(Reactivity, deferInvalidations(reactivity)) : identity, add(transactionSemaphore, makeUnsafe2(1)), add(ParentSpan, span))), (exit) => {
        let effect3;
        if (isSuccess2(exit))
          if (id === 0) {
            span.event("effect.sql.transaction.commit", clock.currentTimeNanosUnsafe());
            let onCommitFailure = options.onCommitFailure;
            effect3 = onCommitFailure ? catchCause(options.commit(conn2), (commitCause) => matchCauseEffect(onCommitFailure(conn2), {
              onFailure: (cleanupCause) => failCause2(failuresToDefects(combine(commitCause, cleanupCause))),
              onSuccess: () => failCause2(commitCause)
            })) : options.commit(conn2);
          } else
            span.event("effect.sql.transaction.savepoint", clock.currentTimeNanosUnsafe()), effect3 = void_2;
        else
          span.event("effect.sql.transaction.rollback", clock.currentTimeNanosUnsafe()), effect3 = orDie(id > 0 ? options.rollbackSavepoint(conn2, id) : options.rollback(conn2));
        return id > 0 && options.releaseSavepoint && (effect3 = andThen(effect3, orDie(options.releaseSavepoint(conn2, id)))), flatMap(effect3, () => (committed = isSuccess2(exit), exit));
      }, !0);
    }), scope ? (eff) => onExitPrimitive(eff, (exit) => close(scope, exit), !0) : identity)), settled = onExitPrimitive(transaction, () => {
      if (buffer.open = !1, !(!committed || buffer.callbacks.length === 0)) {
        if (buffer.parent !== void 0) {
          buffer.parent.callbacks.push(...buffer.callbacks);
          return;
        }
        return forEach(buffer.callbacks, runAfterCommit, {
          discard: !0
        });
      }
    }, !0);
    return id === 0 ? settled : getUnsafe(services, transactionSemaphore).withPermit(settled);
  })));
}, TransactionConnection = (clientId) => Service(`effect/sql/SqlClient/TransactionConnection/${clientId}`), SafeIntegers = /* @__PURE__ */ Reference("effect/sql/SqlClient/SafeIntegers", {
  defaultValue: () => !1
}), BeginTransaction = /* @__PURE__ */ Reference("effect/sql/SqlClient/BeginTransaction", {
  defaultValue: () => {
  }
});

// ../../node_modules/@effect/sql-sqlite-node/dist/SqliteClient.js
import { backup as backupDatabase, DatabaseSync } from "node:sqlite";
var ATTR_DB_SYSTEM_NAME = "db.system.name", MAX_BUSY_TIMEOUT = 2147483647, NANOS_PER_MILLI = /* @__PURE__ */ BigInt(1e6), TypeId4 = "~@effect/sql-sqlite-node/SqliteClient", SqliteClient = /* @__PURE__ */ Service("@effect/sql-sqlite-node/SqliteClient"), make10 = (options) => gen(function* () {
  let compiler = makeCompilerSqlite(options.transformQueryNames), transformRows = options.transformResultNames ? defaultTransforms(options.transformResultNames).array : void 0, connection = yield* gen(function* () {
    let db = yield* acquireRelease(try_({
      try: () => new DatabaseSync(options.filename, {
        readOnly: options.readonly ?? !1,
        allowExtension: !0
      }),
      catch: (cause) => new SqlError({
        reason: classifyError(cause, "Failed to open database", "connect")
      })
    }), (db2) => sync(() => db2.close()));
    setLoadExtensionEnabled(db, !1);
    let busyTimeout = Math.min(MAX_BUSY_TIMEOUT, Math.max(0, Math.round(toMillis(options.busyTimeout ?? seconds(5))))), exec = (sql) => try_({
      try: () => db.exec(sql),
      catch: (cause) => new SqlError({
        reason: classifyError(cause, "Failed to configure database", "connect")
      })
    });
    if (yield* exec(`PRAGMA busy_timeout = ${busyTimeout}`), options.disableWAL !== !0 && !options.readonly) {
      let enableWAL = try_({
        try: () => db.prepare("PRAGMA journal_mode = WAL").get(),
        catch: (cause) => new SqlError({
          reason: classifyError(cause, "Failed to configure database", "connect")
        })
      }), deadline = (yield* monotonicTimeNanos) + BigInt(busyTimeout) * NANOS_PER_MILLI, remainingMillis = map(monotonicTimeNanos, (now) => Math.max(0, Number((deadline - now) / NANOS_PER_MILLI)));
      yield* remainingMillis.pipe(flatMap((remaining) => exec(`PRAGMA busy_timeout = ${remaining}`)), andThen(enableWAL), retry({
        while: (error) => error.reason._tag === "LockTimeoutError" && map(remainingMillis, (remaining) => remaining > 0),
        schedule: spaced("10 millis")
      })), yield* exec(`PRAGMA busy_timeout = ${busyTimeout}`);
    }
    let prepare = (sql) => try_({
      try: () => db.prepare(sql),
      catch: (cause) => new SqlError({
        reason: classifyError(cause, "Failed to prepare statement", "prepare")
      })
    }), prepareCacheTTL = options.prepareCacheTTL ?? minutes(10), prepareCache = yield* makeWith(prepare, {
      capacity: options.prepareCacheSize ?? 200,
      timeToLive: (exit) => isSuccess2(exit) ? prepareCacheTTL : zero
    }), runStatement = (statement2, params, raw) => withFiber((fiber) => {
      let useSafeIntegers = get(fiber.context, SafeIntegers);
      return try_({
        try: () => {
          if (statement2.setReadBigInts(useSafeIntegers), !raw || statement2.columns().length > 0)
            return statement2.all(...params);
          let result = statement2.run(...params);
          return {
            changes: result.changes,
            lastInsertRowid: result.lastInsertRowid
          };
        },
        catch: (cause) => new SqlError({
          reason: classifyError(cause, "Failed to execute statement", "execute")
        })
      });
    }), runStatementValues = (statement2, params) => withFiber((fiber) => {
      let useSafeIntegers = get(fiber.context, SafeIntegers);
      return try_({
        try: () => (statement2.setReadBigInts(useSafeIntegers), statement2.all(...params)),
        catch: (cause) => new SqlError({
          reason: classifyError(cause, "Failed to execute statement", "execute")
        })
      });
    }), runStatementValuesUnprepared = (statement2, params) => withFiber((fiber) => {
      let useSafeIntegers = get(fiber.context, SafeIntegers);
      return try_({
        try: () => (statement2.setReadBigInts(useSafeIntegers), statement2.setReturnArrays(!0), statement2.all(...params)),
        catch: (cause) => new SqlError({
          reason: classifyError(cause, "Failed to execute statement", "execute")
        })
      });
    }), run = (sql, params, raw = !1) => flatMap(get2(prepareCache, sql), (s) => runStatement(s, params, raw)), runValues = (sql, params) => acquireUseRelease(get2(prepareCache, sql), (statement2) => (statement2.setReturnArrays(!0), runStatementValues(statement2, params)), (statement2) => sync(() => statement2.setReturnArrays(!1))), runValuesUnprepared = (sql, params) => flatMap(prepare(sql), (statement2) => runStatementValuesUnprepared(statement2, params));
    return identity({
      isTransaction: () => db.isTransaction,
      execute(sql, params, transformRows2) {
        return transformRows2 ? map(run(sql, params), transformRows2) : run(sql, params);
      },
      executeRaw(sql, params) {
        return run(sql, params, !0);
      },
      executeValues(sql, params) {
        return runValues(sql, params);
      },
      executeValuesUnprepared(sql, params) {
        return runValuesUnprepared(sql, params);
      },
      executeUnprepared(sql, params, transformRows2) {
        let effect2 = flatMap(prepare(sql), (statement2) => runStatement(statement2, params ?? [], !1));
        return transformRows2 ? map(effect2, transformRows2) : effect2;
      },
      executeStream(_sql, _params) {
        return die2("executeStream not implemented");
      },
      backup(destination) {
        return suspend(() => {
          let totalPages = 0;
          return tryPromise({
            try: () => backupDatabase(db, destination, {
              progress: (progress) => {
                totalPages = progress.totalPages;
              }
            }).then((pages) => ({
              totalPages: totalPages || pages,
              remainingPages: 0
            })),
            catch: (cause) => new SqlError({
              reason: classifyError(cause, "Failed to backup database", "backup")
            })
          });
        });
      },
      loadExtension(path) {
        return acquireUseRelease(sync(() => setLoadExtensionEnabled(db, !0)), () => try_({
          try: () => db.loadExtension(path),
          catch: (cause) => new SqlError({
            reason: classifyError(cause, "Failed to load extension", "loadExtension")
          })
        }), () => sync(() => setLoadExtensionEnabled(db, !1)));
      }
    });
  }), {
    acquirer,
    borrower,
    isTransaction,
    onCommitFailure,
    transactionAcquirer
  } = makeSqliteAcquirers({
    connection: succeed2(connection),
    semaphore: yield* make5(1),
    isTransaction: (conn) => conn.isTransaction()
  });
  return Object.assign(yield* make9({
    driver: "sqlite-node",
    acquirer,
    borrower,
    compiler,
    transactionAcquirer,
    onCommitFailure,
    isTransaction,
    releaseSavepoint: (name) => `RELEASE SAVEPOINT ${name}`,
    beginTransaction: options.readonly === !0 ? "BEGIN" : "BEGIN IMMEDIATE",
    spanAttributes: [...options.spanAttributes ? Object.entries(options.spanAttributes) : [], [ATTR_DB_SYSTEM_NAME, "sqlite"]],
    transformRows
  }), {
    [TypeId4]: TypeId4,
    config: options,
    backup: (destination) => scoped(flatMap(acquirer, (_) => _.backup(destination))),
    loadExtension: (path) => scoped(flatMap(acquirer, (_) => _.loadExtension(path)))
  });
});
var layer2 = (config) => effectContext(map(make10(config), (client) => make(SqliteClient, client).pipe(add(SqlClient, client)))).pipe(provide2(layer)), classifyError = (cause, message, operation) => classifySqliteError(sqliteCauseWithErrno(cause), {
  message,
  operation
}), sqliteCauseWithErrno = (cause) => {
  if (typeof cause != "object" || cause === null || !("errcode" in cause) || "errno" in cause)
    return cause;
  let errcode = cause.errcode;
  return typeof errcode != "number" ? cause : Object.assign(cause, {
    errno: errcode
  });
}, setLoadExtensionEnabled = (db, enabled) => {
  typeof db.enableLoadExtension == "function" && db.enableLoadExtension(enabled);
};

// dist/history/runner.js
import { parentPort as parentPort2, workerData } from "node:worker_threads";

// ../../node_modules/effect/dist/workers/WorkerRunner.js
var WorkerRunnerPlatform = class extends (/* @__PURE__ */ Service()("effect/workers/WorkerRunner/WorkerRunnerPlatform")) {
};

// ../../node_modules/@effect/platform-node/dist/NodeWorkerRunner.js
import * as WorkerThreads from "node:worker_threads";
var layer3 = /* @__PURE__ */ succeed(WorkerRunnerPlatform)({
  start() {
    return gen(function* () {
      if (!WorkerThreads.parentPort && !process.send)
        return yield* new WorkerError({
          reason: new WorkerSpawnError({
            message: "not in a worker"
          })
        });
      let sendRaw = WorkerThreads.parentPort ? (_portId, message, transfers) => WorkerThreads.parentPort.postMessage(message, transfers) : (_portId, message, _transfers) => process.send(message), sendUnsafe = (_portId, message, transfers) => sendRaw(_portId, [1, message], transfers);
      return {
        run: (handler) => scopedWith(fnUntraced(function* (scope) {
          let closeLatch = makeUnsafe(), trackFiber = runIn(scope), services = yield* context(), runFork2 = runForkWith(services), onExit2 = (exit) => {
            exit._tag === "Failure" && !hasInterruptsOnly(exit.cause) && runFork2(logError("unhandled error in worker", exit.cause));
          }, port = WorkerThreads.parentPort ?? process;
          function onMessage(message) {
            if (message[0] === 0) {
              let result = handler(0, message[1]);
              if (isEffect(result)) {
                let fiber = runFork2(result);
                fiber.addObserver(onExit2), trackFiber(fiber);
              }
            } else
              WorkerThreads.parentPort ? WorkerThreads.parentPort.close() : process.channel?.unref(), doneUnsafe(closeLatch, void_);
          }
          port.on("message", onMessage);
          function onMessageError(cause) {
            doneUnsafe(closeLatch, new WorkerError({
              reason: new WorkerReceiveError({
                message: "received messageerror event",
                cause
              })
            }));
          }
          function onError2(cause) {
            doneUnsafe(closeLatch, new WorkerError({
              reason: new WorkerReceiveError({
                message: "received error event",
                cause
              })
            }));
          }
          return WorkerThreads.parentPort && (WorkerThreads.parentPort.on("messageerror", onMessageError), WorkerThreads.parentPort.on("error", onError2)), yield* addFinalizer(scope, sync(() => {
            port.off("message", onMessage), WorkerThreads.parentPort && (WorkerThreads.parentPort.off("messageerror", onMessageError), WorkerThreads.parentPort.off("error", onError2));
          })), sendRaw(0, [0]), yield* _await(closeLatch);
        })),
        send: (_portId, message, transfers) => sync(() => sendUnsafe(_portId, message, transfers)),
        sendUnsafe
      };
    });
  }
});

// dist/history/schema.js
var historySchema = {
  table: "CREATE TABLE events (id TEXT PRIMARY KEY NOT NULL, ts TEXT NOT NULL, effect TEXT NOT NULL CHECK(effect IN ('allow','ask')), reason TEXT NOT NULL CHECK(reason IN ('judged','unavailable','empty','explicit-ask')), command TEXT NOT NULL, model TEXT, latency_ms REAL CHECK(latency_ms IS NULL OR latency_ms >= 0), detail_json TEXT NOT NULL CHECK(json_valid(detail_json)), event_bytes INTEGER NOT NULL CHECK(event_bytes BETWEEN 1 AND 65536))",
  index: "CREATE INDEX events_ts ON events(ts, id)"
};

// dist/history/history-store.js
var sqliteCode = (error) => {
  let parsed = decodeUnknownOption(Struct({ errno: Int }))(error.reason.cause);
  return isSome(parsed) ? parsed.value.errno & 255 : 0;
}, isBusy = (error) => !is(HistoryStorageError)(error) && isTagged(error.reason, "LockTimeoutError"), classify = (error) => new HistoryStorageError({ kind: isBusy(error) ? "busy" : "storage" }), singleRow = (row) => ArraySchema(row).check(isMinLength(1), isMaxLength(1)), decodeBoundary = (schema) => flow(decodeUnknownEffect(schema), mapError(() => new HistoryStorageError({ kind: "unsupported-schema" }))), pruneCapacity = fn("ReviewHistory.pruneCapacity")(function* () {
  let sql = yield* SqlClient, totals = yield* sql`SELECT COUNT(*) AS rows, COALESCE(SUM(event_bytes), 0) AS bytes FROM events`.pipe(flatMap(decodeBoundary(singleRow(Struct({ rows: Int.check(isGreaterThanOrEqualTo(0)), bytes: Int.check(isGreaterThanOrEqualTo(0)) })))));
  totals[0] !== void 0 && totals[0].rows <= HISTORY_ROWS && totals[0].bytes <= HISTORY_LOGICAL_BYTES || (yield* sql`DELETE FROM events WHERE id IN (
    SELECT id FROM (
      SELECT id, ROW_NUMBER() OVER (ORDER BY ts DESC, id DESC) AS position,
        SUM(event_bytes) OVER (ORDER BY ts DESC, id DESC ROWS UNBOUNDED PRECEDING) AS bytes
      FROM events
    ) WHERE position > ${HISTORY_ROWS} OR bytes > ${HISTORY_LOGICAL_BYTES}
  )`);
}), initializeHistory = fn("ReviewHistory.initialize")(function* () {
  let sql = yield* SqlClient;
  if ((yield* sql.unsafe("PRAGMA journal_mode").pipe(flatMap(decodeBoundary(singleRow(Struct({ journal_mode: String2 }))))))[0]?.journal_mode !== "delete")
    return yield* new HistoryStorageError({ kind: "unsupported-schema" });
  yield* sql.unsafe("PRAGMA page_size=4096"), yield* sql.unsafe("PRAGMA synchronous=FULL"), yield* sql.unsafe("PRAGMA secure_delete=ON"), yield* sql.unsafe("PRAGMA temp_store=MEMORY"), yield* sql.unsafe("PRAGMA journal_size_limit=0"), yield* sql.unsafe("PRAGMA trusted_schema=OFF"), yield* sql.unsafe("PRAGMA max_page_count=8192");
  let settings = { page_size: 4096, max_page_count: 8192, synchronous: 2, secure_delete: 1, temp_store: 2, journal_size_limit: 0, trusted_schema: 0, busy_timeout: 25 };
  for (let [pragma, expected] of Object.entries(settings)) {
    let raw = yield* sql.unsafe(`PRAGMA ${pragma}`);
    if ((yield* decodeBoundary(singleRow(Record(String2, Finite)))(raw))[0]?.[pragma === "busy_timeout" ? "timeout" : pragma] !== expected)
      return yield* new HistoryStorageError({ kind: "unsupported-schema" });
  }
  yield* sql.withTransaction(gen(function* () {
    let application = yield* sql.unsafe("PRAGMA application_id").pipe(flatMap(decodeBoundary(singleRow(Struct({ application_id: Int }))))), version = yield* sql.unsafe("PRAGMA user_version").pipe(flatMap(decodeBoundary(singleRow(Struct({ user_version: Int }))))), definitions = yield* sql`SELECT name, sql FROM sqlite_schema ORDER BY name`.pipe(flatMap(decodeBoundary(ArraySchema(Struct({ name: String2, sql: NullOr(String2) })))));
    if (definitions.length === 0 && application[0]?.application_id === 0 && version[0]?.user_version === 0)
      yield* sql.unsafe(historySchema.table), yield* sql.unsafe(historySchema.index), yield* sql.unsafe("PRAGMA application_id=1246058070"), yield* sql.unsafe("PRAGMA user_version=1");
    else if (application[0]?.application_id !== 1246058070 || version[0]?.user_version !== 1 || definitions.length !== 3 || definitions[0]?.name !== "events" || definitions[0]?.sql !== historySchema.table || definitions[1]?.name !== "events_ts" || definitions[1]?.sql !== historySchema.index || definitions[2]?.name !== "sqlite_autoindex_events_1" || definitions[2]?.sql !== null)
      return yield* new HistoryStorageError({ kind: "unsupported-schema" });
    if ((yield* sql.unsafe("PRAGMA quick_check(1)").pipe(flatMap(decodeBoundary(singleRow(Struct({ quick_check: String2 }))))))[0]?.quick_check !== "ok")
      return yield* new HistoryStorageError({ kind: "storage" });
    yield* pruneCapacity();
  }));
}, mapError((error) => is(HistoryStorageError)(error) ? error : classify(error))), appendHistory = fn("ReviewHistory.append")(function* (events) {
  if (events.length === 0 || events.length > HISTORY_BATCH_ROWS)
    return yield* new HistoryStorageError({ kind: "worker" });
  let sql = yield* SqlClient, bytes = 0, rows = [];
  for (let event of events) {
    yield* decodeEffect(HistoryEvent, { onExcessProperty: "error" })(event).pipe(mapError(() => new HistoryStorageError({ kind: "storage" })));
    let size = eventBytes(event);
    if (bytes += size, size > HISTORY_EVENT_BYTES || bytes > HISTORY_BATCH_BYTES)
      return yield* new HistoryStorageError({ kind: "oversized" });
    rows.push(yield* encodeEffect(StoredHistoryRow, { onExcessProperty: "error" })({
      id: event.id,
      ts: event.ts,
      effect: event.effect,
      reason: event.reason,
      command: event.command,
      model: event.model,
      latency_ms: event.latencyMs,
      detail_json: event.detail,
      event_bytes: size
    }).pipe(mapError(() => new HistoryStorageError({ kind: "storage" }))));
  }
  let write = sql.withTransaction(gen(function* () {
    for (let row of rows)
      yield* sql`INSERT OR IGNORE INTO events (id, ts, effect, reason, command, model, latency_ms, detail_json, event_bytes)
        VALUES (${row.id}, ${row.ts}, ${row.effect}, ${row.reason}, ${row.command}, ${row.model}, ${row.latency_ms}, ${row.detail_json}, ${row.event_bytes})`;
    yield* pruneCapacity();
  }));
  yield* write.pipe(retry({ times: 2, schedule: spaced("25 millis"), while: isBusy }), catchTag("SqlError", (error) => sqliteCode(error) !== 13 ? fail2(classify(error)) : gen(function* () {
    yield* sql.withTransaction(sql`DELETE FROM events WHERE id IN (SELECT id FROM events ORDER BY ts, id LIMIT 256)`), yield* write;
  }).pipe(mapError((error2) => is(HistoryStorageError)(error2) ? error2 : classify(error2)))));
});

// dist/history/runner.js
var retryBusy = {
  schedule: spaced("25 millis").pipe(upTo({ duration: "1 second" })),
  while: (error) => error.kind === "busy"
}, program = fn("ReviewHistory.worker")(function* (sqlite) {
  let runner = yield* (yield* WorkerRunnerPlatform).start(), commands = yield* dropping(1), failed = yield* make2(), receive = fn("ReviewHistory.receive")(function* (command) {
    if (!(yield* offer(commands, command)))
      return yield* new HistoryStorageError({ kind: "worker" });
  }), receiver = yield* runner.run((_port, raw) => decodeUnknownEffect(HistoryCommand, { onExcessProperty: "error" })(raw).pipe(mapError(() => new HistoryStorageError({ kind: "worker" })), flatMap(receive), catch_((error) => fail(failed, error)))).pipe(andThen(fail2(new HistoryStorageError({ kind: "worker" }))), mapError(() => new HistoryStorageError({ kind: "worker" })), forkScoped);
  yield* gen(function* () {
    let input = yield* decodeUnknownEffect(Struct({ configPath: String2 }), { onExcessProperty: "error" })(workerData).pipe(mapError(() => new HistoryStorageError({ kind: "worker" }))), path = yield* prepareHistoryStore(input.configPath).pipe(retry(retryBusy)), sequence = yield* scoped(gen(function* () {
      yield* initializeHistory().pipe(retry(retryBusy));
      let verify = verifyHistoryPath(path).pipe(retry(retryBusy));
      yield* verify;
      let sequence2 = yield* make6(1), processCommand = fn("ReviewHistory.processCommand")(function* () {
        let command = yield* take(commands), current = yield* get3(sequence2);
        return command.sequence !== current ? yield* new HistoryStorageError({ kind: "worker" }) : HistoryCommand.guards.Close(command) ? !1 : (yield* verifyHistoryPath(path).pipe(andThen(appendHistory(command.events)), retry(retryBusy)), yield* verify, yield* runner.send(0, HistoryReply.cases.Stored.make({ sequence: current })), yield* update(sequence2, (value) => value + 1), !0);
      });
      return yield* raceFirst(processCommand().pipe(repeat({ while: (more) => more })), raceFirst(_await(failed), join(receiver))), yield* get3(sequence2);
    }).pipe(provide3(sqlite(path.filename)), mapError((error) => is(HistoryStorageError)(error) ? error : new HistoryStorageError({ kind: "storage" }))));
    yield* runner.send(0, HistoryReply.cases.Closed.make({ sequence }));
  }).pipe(catchCauseIf((cause) => !hasInterrupts(cause), (cause) => {
    let error = findError(cause);
    return runner.send(0, HistoryReply.cases.Failed.make({ kind: isSuccess(error) && is(HistoryStorageError)(error.success) ? error.success.kind : "worker" }));
  }));
}), runHistoryWorker = (sqlite) => runFork(scoped(program(sqlite)).pipe(provide3(layer3), ensuring(sync(() => parentPort2?.close()))));

// dist/claude/history-worker.js
runHistoryWorker((filename) => layer2({ filename, disableWAL: !0, busyTimeout: 25 }));
