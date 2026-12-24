var __defProp = Object.defineProperty;
var __export = (target, all4) => {
  for (var name in all4)
    __defProp(target, name, { get: all4[name], enumerable: !0 });
};

// ../../node_modules/effect/dist/Pipeable.js
var pipeArguments = (self, args2) => {
  switch (args2.length) {
    case 0:
      return self;
    case 1:
      return args2[0](self);
    case 2:
      return args2[1](args2[0](self));
    case 3:
      return args2[2](args2[1](args2[0](self)));
    case 4:
      return args2[3](args2[2](args2[1](args2[0](self))));
    case 5:
      return args2[4](args2[3](args2[2](args2[1](args2[0](self)))));
    case 6:
      return args2[5](args2[4](args2[3](args2[2](args2[1](args2[0](self))))));
    case 7:
      return args2[6](args2[5](args2[4](args2[3](args2[2](args2[1](args2[0](self)))))));
    case 8:
      return args2[7](args2[6](args2[5](args2[4](args2[3](args2[2](args2[1](args2[0](self))))))));
    case 9:
      return args2[8](args2[7](args2[6](args2[5](args2[4](args2[3](args2[2](args2[1](args2[0](self)))))))));
    default: {
      let ret = self;
      for (let i = 0, len = args2.length; i < len; i++)
        ret = args2[i](ret);
      return ret;
    }
  }
}, Prototype = {
  pipe() {
    return pipeArguments(this, arguments);
  }
}, Class = /* @__PURE__ */ (function() {
  function PipeableBase() {
  }
  return PipeableBase.prototype = Prototype, PipeableBase;
})();

// ../../node_modules/effect/dist/Function.js
var dual = function(arity, body) {
  if (typeof arity == "function")
    return function() {
      return arity(arguments) ? body.apply(this, arguments) : (self) => body(self, ...arguments);
    };
  switch (arity) {
    case 0:
    case 1:
      throw new RangeError(`Invalid arity ${arity}`);
    case 2:
      return function(a, b) {
        return arguments.length >= 2 ? body(a, b) : function(self) {
          return body(self, a);
        };
      };
    case 3:
      return function(a, b, c) {
        return arguments.length >= 3 ? body(a, b, c) : function(self) {
          return body(self, a, b);
        };
      };
    default:
      return function() {
        if (arguments.length >= arity)
          return body.apply(this, arguments);
        let args2 = arguments;
        return function(self) {
          return body(self, ...args2);
        };
      };
  }
};
var identity = (a) => a;
var constant = (value3) => () => value3, constTrue = /* @__PURE__ */ constant(!0), constFalse = /* @__PURE__ */ constant(!1), constNull = /* @__PURE__ */ constant(null), constUndefined = /* @__PURE__ */ constant(void 0), constVoid = constUndefined;
function pipe(a, ...args2) {
  return pipeArguments(a, args2);
}
function memoize(f) {
  let cache2 = /* @__PURE__ */ new WeakMap();
  return (a) => {
    let cached3 = cache2.get(a);
    if (cached3 !== void 0) return cached3;
    let result3 = f(a);
    return cache2.set(a, result3), result3;
  };
}
function memoizeIdempotent(f) {
  let cache2 = /* @__PURE__ */ new WeakMap();
  return (a) => {
    let cached3 = cache2.get(a);
    if (cached3 !== void 0) return cached3;
    let result3 = f(a);
    return cache2.set(a, result3), result3 !== a && cache2.set(result3, result3), result3;
  };
}

// ../../node_modules/effect/dist/Context.js
var Context_exports = {};
__export(Context_exports, {
  Reference: () => Reference,
  Service: () => Service,
  ServiceTypeId: () => ServiceTypeId,
  add: () => add,
  addOrOmit: () => addOrOmit,
  addUnsafe: () => addUnsafe,
  empty: () => empty,
  get: () => get,
  getOption: () => getOption,
  getOrElse: () => getOrElse2,
  getOrUndefined: () => getOrUndefined2,
  getOrUndefinedUnsafe: () => getOrUndefinedUnsafe,
  getUnsafe: () => getUnsafe,
  hasSameCache: () => hasSameCache,
  isContext: () => isContext,
  isKey: () => isKey,
  isReference: () => isReference,
  make: () => make5,
  makeUnsafe: () => makeUnsafe,
  merge: () => merge,
  mergeAll: () => mergeAll,
  omit: () => omit,
  pick: () => pick
});

// ../../node_modules/effect/dist/internal/equal.js
var getAllObjectKeys = (obj) => {
  let keys3 = new Set(Reflect.ownKeys(obj));
  if (obj.constructor === Object) return keys3;
  obj instanceof Error && keys3.delete("stack");
  let proto = Object.getPrototypeOf(obj), current = proto;
  for (; current !== null && current !== Object.prototype; ) {
    let ownKeys = Reflect.ownKeys(current);
    for (let i = 0; i < ownKeys.length; i++)
      keys3.add(ownKeys[i]);
    current = Object.getPrototypeOf(current);
  }
  return keys3.has("constructor") && typeof obj.constructor == "function" && proto === obj.constructor.prototype && keys3.delete("constructor"), keys3;
}, byReferenceInstances = /* @__PURE__ */ new WeakSet(), viewBytes = (view) => new Uint8Array(view.buffer, view.byteOffset, view.byteLength), isArrayBufferLike = (u) => u instanceof ArrayBuffer || typeof SharedArrayBuffer < "u" && u instanceof SharedArrayBuffer, bufferBytes = (buffer) => {
  try {
    return new Uint8Array(buffer);
  } catch {
    return;
  }
};

// ../../node_modules/effect/dist/internal/hash.js
var backEdges = 0, addBackEdge = () => {
  backEdges++;
};

// ../../node_modules/effect/dist/Predicate.js
function isString(input) {
  return typeof input == "string";
}
function isNumber(input) {
  return typeof input == "number";
}
function isBoolean(input) {
  return typeof input == "boolean";
}
function isBigInt(input) {
  return typeof input == "bigint";
}
function isSymbol(input) {
  return typeof input == "symbol";
}
function isPropertyKey(u) {
  return isString(u) || isNumber(u) || isSymbol(u);
}
function isFunction(input) {
  return typeof input == "function";
}
function isUndefined(input) {
  return input === void 0;
}
function isNotUndefined(input) {
  return input !== void 0;
}
function isNotNullish(input) {
  return input != null;
}
function isNever(_) {
  return !1;
}
function isUnknown(_) {
  return !0;
}
function isObject(input) {
  return typeof input == "object" && input !== null && !Array.isArray(input);
}
function isObjectKeyword(input) {
  return typeof input == "object" && input !== null || isFunction(input);
}
var hasProperty = /* @__PURE__ */ dual(2, (self, property) => isObjectKeyword(self) && property in self), isTagged = /* @__PURE__ */ dual(2, (self, tag2) => hasProperty(self, "_tag") && self._tag === tag2);
function isError(input) {
  return input instanceof Error;
}
function isIterable(input) {
  return hasProperty(input, Symbol.iterator) || isString(input);
}

// ../../node_modules/effect/dist/Hash.js
var symbol = "~effect/Hash", hash = (self) => {
  switch (typeof self) {
    case "number":
      return number(self);
    case "bigint":
      return string(self.toString(10));
    case "string":
      return string(self);
    case "function":
    case "object": {
      if (self === null)
        break;
      if (self instanceof Date)
        return Number.isNaN(self.getTime()) ? string("Invalid Date") : string(self.toISOString());
      if (self instanceof RegExp)
        return string(self.toString());
      {
        if (byReferenceInstances.has(self))
          return random(self);
        let cached3 = hashCache.get(self);
        if (cached3 !== void 0)
          return cached3;
        if (visitedObjects.has(self))
          return addBackEdge(), string("[Circular]");
        visitedObjects.add(self);
        let seen = backEdges, h2;
        try {
          if (symbol in self)
            h2 = self[symbol]();
          else if (typeof self == "function")
            h2 = random(self);
          else if (isArrayBufferLike(self)) {
            let bytes2 = bufferBytes(self);
            h2 = bytes2 === void 0 ? random(self) : array(bytes2);
          } else self instanceof DataView ? h2 = array(viewBytes(self)) : Array.isArray(self) || ArrayBuffer.isView(self) ? h2 = array(self) : self instanceof Map ? h2 = hashMap(self) : self instanceof Set ? h2 = hashSet(self) : h2 = structure(self);
        } finally {
          visitedObjects.delete(self);
        }
        return seen === backEdges && hashCache.set(self, h2), h2;
      }
    }
  }
  return optimize(mix(string(String(self))));
}, random = (self) => (randomHashCache.has(self) || randomHashCache.set(self, optimize(Math.random() * 4294967296 | 0)), randomHashCache.get(self)), mix = (h2) => (h2 ^= h2 >>> 16, h2 = Math.imul(h2, 2246822507), h2 ^= h2 >>> 13, h2 = Math.imul(h2, 3266489909), h2 ^ h2 >>> 16), combine = /* @__PURE__ */ dual(2, (self, b) => mix(Math.imul(self, 2654435761) + Math.imul(b, 2246822507))), optimize = (n) => n & 3221225471 | n >>> 1 & 1073741824;
var float64 = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(8)), number = (n) => {
  let h2 = n | 0;
  return h2 === n ? optimize(h2) : (float64.setFloat64(0, n !== n ? NaN : n), optimize(combine(float64.getInt32(0), float64.getInt32(4))));
}, string = (str) => {
  let h2 = 5381, i = str.length;
  for (; i; )
    h2 = h2 * 33 ^ str.charCodeAt(--i);
  return optimize(h2);
}, structureKeys = (o, keys3) => {
  let h2 = 12289;
  for (let key5 of keys3)
    h2 ^= combine(hash(key5), hash(o[key5]));
  return optimize(h2);
}, structure = (o) => structureKeys(o, getAllObjectKeys(o)), unordered = (seed, f) => (iter) => {
  let h2 = seed;
  for (let element of iter)
    h2 ^= f(element);
  return optimize(h2);
}, array = (arr) => {
  let h2 = 6151;
  for (let element of arr)
    h2 = combine(h2, hash(element));
  return optimize(h2);
}, hashMap = /* @__PURE__ */ unordered(/* @__PURE__ */ string("Map"), ([k, v]) => combine(hash(k), hash(v))), setSeed = /* @__PURE__ */ string("Set"), hashSet = /* @__PURE__ */ unordered(setSeed, (element) => combine(setSeed, hash(element))), randomHashCache = /* @__PURE__ */ new WeakMap(), hashCache = /* @__PURE__ */ new WeakMap(), visitedObjects = /* @__PURE__ */ new WeakSet();

// ../../node_modules/effect/dist/Equal.js
var symbol2 = "~effect/Equal";
function equals() {
  return arguments.length === 1 ? (self) => compareBoth(self, arguments[0]) : compareBoth(arguments[0], arguments[1]);
}
function compareBoth(self, that) {
  if (self === that) return !0;
  if (self == null || that == null) return !1;
  let selfType = typeof self;
  return selfType !== typeof that ? !1 : selfType === "number" && self !== self && that !== that ? !0 : selfType !== "object" && selfType !== "function" || byReferenceInstances.has(self) || byReferenceInstances.has(that) ? !1 : compareObjects(self, that);
}
function compareObjects(self, that) {
  let depth = pathLeft.length;
  for (let i = depth; i-- > 0; )
    if (pathLeft[i] === self && pathRight[i] === that) return !0;
  if (depth) return compareOnPath(self, that);
  let known = results.get(self);
  known || results.set(self, known = /* @__PURE__ */ new WeakMap());
  let result3 = known.get(that);
  return result3 === void 0 && known.set(that, result3 = compareOnPath(self, that)), result3;
}
function compareOnPath(self, that) {
  pathLeft.push(self), pathRight.push(that);
  try {
    return compareStructure(self, that);
  } finally {
    pathLeft.pop(), pathRight.pop();
  }
}
var pathLeft = [], pathRight = [], results = /* @__PURE__ */ new WeakMap();
function compareStructure(self, that) {
  if (hash(self) !== hash(that))
    return !1;
  if (self instanceof Date) {
    if (!(that instanceof Date)) return !1;
    let selfTime = self.getTime(), thatTime = that.getTime();
    return selfTime === thatTime || Number.isNaN(selfTime) && Number.isNaN(thatTime);
  } else if (self instanceof RegExp)
    return that instanceof RegExp && self.toString() === that.toString();
  let bothEquals = isEqual(self);
  if (bothEquals !== isEqual(that) || typeof self == "function" && !bothEquals)
    return !1;
  if (bothEquals)
    return self[symbol2](that);
  if (Array.isArray(self))
    return !Array.isArray(that) || self.length !== that.length ? !1 : compareArrays(self, that);
  if (isArrayBufferLike(self)) {
    if (!isArrayBufferLike(that) || self instanceof ArrayBuffer != that instanceof ArrayBuffer)
      return !1;
    let selfBytes = bufferBytes(self), thatBytes = bufferBytes(that);
    return selfBytes !== void 0 && thatBytes !== void 0 && compareTypedArrays(selfBytes, thatBytes);
  } else if (ArrayBuffer.isView(self)) {
    let selfIsDataView = self instanceof DataView;
    return !ArrayBuffer.isView(that) || self.byteLength !== that.byteLength || selfIsDataView !== that instanceof DataView ? !1 : selfIsDataView ? compareTypedArrays(viewBytes(self), viewBytes(that)) : compareTypedArrays(self, that);
  } else {
    if (self instanceof Map)
      return !(that instanceof Map) || self.size !== that.size ? !1 : compareHashed(self, that, entryHash, equalEntries);
    if (self instanceof Set)
      return !(that instanceof Set) || self.size !== that.size ? !1 : compareHashed(self, that, hash, compareBoth);
  }
  return compareRecords(self, that);
}
function compareArrays(self, that) {
  for (let i = 0; i < self.length; i++)
    if (!compareBoth(self[i], that[i]))
      return !1;
  return !0;
}
function compareTypedArrays(self, that) {
  if (self.length !== that.length)
    return !1;
  for (let i = 0; i < self.length; i++)
    if (self[i] !== that[i])
      return !1;
  return !0;
}
function compareRecords(self, that) {
  let selfKeys = getAllObjectKeys(self), thatKeys = getAllObjectKeys(that);
  if (selfKeys.size !== thatKeys.size)
    return !1;
  for (let key5 of selfKeys)
    if (!thatKeys.has(key5) || !compareBoth(self[key5], that[key5]))
      return !1;
  return !0;
}
function compareHashed(self, that, hashOf, equivalent) {
  let groups = /* @__PURE__ */ new Map(), remaining = 0;
  for (let item of that) {
    let h2 = hashOf(item), group = groups.get(h2);
    group ? group.push(item) : groups.set(h2, [item]), remaining++;
  }
  outer: for (let item of self) {
    let group = groups.get(hashOf(item));
    if (group) {
      for (let i = 0; i < group.length; i++)
        if (equivalent(item, group[i])) {
          group[i] = group[group.length - 1], group.pop(), remaining--;
          continue outer;
        }
    }
    return !1;
  }
  return remaining === 0;
}
var entryHash = (entry) => hash(entry[0]), equalEntries = (self, that) => compareBoth(self[0], that[0]) && compareBoth(self[1], that[1]), sameGroup = () => 0;
function makeCompareMap(keyEquivalence, valueEquivalence) {
  return makeCompareSet((self, that) => keyEquivalence(self[0], that[0]) && valueEquivalence(self[1], that[1]));
}
function makeCompareSet(equivalence) {
  return function(self, that) {
    return compareHashed(self, that, sameGroup, equivalence);
  };
}
var isEqual = (u) => hasProperty(u, symbol2), asEquivalence = () => equals;
var byReferenceUnsafe = (obj) => (byReferenceInstances.add(obj), obj);

// ../../node_modules/effect/dist/Redactable.js
var symbolRedactable = /* @__PURE__ */ Symbol.for("~effect/Redactable"), isRedactable = (u) => hasProperty(u, symbolRedactable);
function redact(u) {
  return isRedactable(u) ? getRedacted(u) : u;
}
function getRedacted(redactable) {
  return redactable[symbolRedactable](globalThis[currentFiberTypeId]?.context ?? emptyContext);
}
var currentFiberTypeId = "~effect/Fiber/currentFiber", emptyMap = /* @__PURE__ */ new Map(), emptyContext = {
  "~effect/Context": {},
  base: emptyMap,
  depth: 0,
  mapUnsafe: emptyMap,
  pipe() {
    return pipeArguments(this, arguments);
  }
};

// ../../node_modules/effect/dist/Formatter.js
function format(input, options) {
  let space = options?.space ?? 0, ancestors = /* @__PURE__ */ new WeakSet(), gap = space ? typeof space == "number" ? " ".repeat(space) : space : "", ind = (d) => gap.repeat(d), wrap = (v, body) => {
    let ctor = v?.constructor;
    return ctor && ctor !== Object.prototype.constructor && ctor.name ? `${ctor.name}(${body})` : body;
  }, ownKeys = (o) => {
    try {
      return Reflect.ownKeys(o);
    } catch {
      return ["[ownKeys threw]"];
    }
  };
  function recur2(v, d = 0) {
    try {
      return recurUnsafe(v, d);
    } catch {
      return (typeof v == "object" && v !== null || typeof v == "function") && ancestors.delete(v), "[inspection threw]";
    }
  }
  function recurUnsafe(v, d = 0) {
    if (typeof v == "string") return JSON.stringify(v);
    if (typeof v == "number" || v == null || typeof v == "boolean" || typeof v == "symbol") return String(v);
    if (typeof v == "bigint") return String(v) + "n";
    if (typeof v == "object" || typeof v == "function") {
      if (ancestors.has(v)) return CIRCULAR;
      ancestors.add(v);
      let output;
      if (symbolRedactable in v)
        output = recur2(getRedacted(v), d);
      else if (Array.isArray(v))
        output = !gap || v.length <= 1 ? `[${v.map((x) => recur2(x, d)).join(",")}]` : `[
${ind(d + 1)}${v.map((x) => recur2(x, d + 1)).join(`,
` + ind(d + 1))}
${ind(d)}]`;
      else if (v instanceof Date)
        output = formatDate(v);
      else if (!options?.ignoreToString && hasProperty(v, "toString") && typeof v.toString == "function" && v.toString !== Object.prototype.toString && v.toString !== Array.prototype.toString) {
        let s = safeToString(v);
        output = v instanceof Error && v.cause !== void 0 ? `${s} (cause: ${recur2(v.cause, d)})` : s;
      } else if (Symbol.iterator in v)
        output = `${v.constructor.name}(${recur2(Array.from(v), d)})`;
      else {
        let keys3 = ownKeys(v);
        if (!gap || keys3.length <= 1) {
          let body = `{${keys3.map((k) => `${formatPropertyKey(k)}:${recur2(safeGet(v, k), d)}`).join(",")}}`;
          output = wrap(v, body);
        } else {
          let body = `{
${keys3.map((k) => `${ind(d + 1)}${formatPropertyKey(k)}: ${recur2(safeGet(v, k), d + 1)}`).join(`,
`)}
${ind(d)}}`;
          output = wrap(v, body);
        }
      }
      return ancestors.delete(v), output;
    }
    return String(v);
  }
  return recur2(input, 0);
}
var CIRCULAR = "[Circular]";
function formatPropertyKey(name) {
  return typeof name == "string" ? JSON.stringify(name) : String(name);
}
function formatPath(path) {
  return path.map((key5) => `[${formatPropertyKey(key5)}]`).join("");
}
function formatDate(date) {
  try {
    return date.toISOString();
  } catch {
    return "Invalid Date";
  }
}
function safeToString(input) {
  try {
    let s = input.toString();
    return typeof s == "string" ? s : String(s);
  } catch {
    return "[toString threw]";
  }
}
function safeGet(input, key5) {
  try {
    return input[key5];
  } catch {
    return "[property access threw]";
  }
}
function formatJson(input, options) {
  let ancestors = [], sources = /* @__PURE__ */ new WeakMap();
  return JSON.stringify(input, function(key5, value3) {
    let original = Object.getOwnPropertyDescriptor(sources.get(this) ?? this, key5)?.value, redacted = hasProperty(original, symbolRedactable) ? redact(original) : redact(value3);
    if (typeof redacted == "bigint")
      return format(redacted);
    if (typeof redacted != "object" || redacted === null)
      return redacted;
    let current = redacted instanceof Error && !hasProperty(redacted, "toJSON") ? {
      ...redacted,
      name: redacted.name,
      message: redacted.message
    } : redacted;
    for (; ancestors.length > 0 && ancestors[ancestors.length - 1] !== this; )
      ancestors.pop();
    if (ancestors.includes(redacted))
      return;
    if (ancestors.push(redacted), current !== redacted && ancestors.push(current), !hasGetter(current) || isJsonPrimitiveWrapper(current))
      return current;
    let view = redactingView(current);
    return sources.set(view, current), ancestors.push(view), view;
  }, options?.space) ?? "null";
}
function hasGetter(object) {
  for (let key5 of Object.getOwnPropertyNames(object))
    if (Object.getOwnPropertyDescriptor(object, key5)?.get !== void 0)
      return !0;
  return !1;
}
function redactingView(object) {
  let view = Array.isArray(object) ? [] : {}, keys3 = Array.isArray(object) ? Array.from({
    length: object.length
  }, (_, i) => String(i)) : Object.keys(object);
  for (let key5 of keys3)
    Object.defineProperty(view, key5, {
      enumerable: !0,
      get: () => {
        let value3 = Reflect.get(object, key5);
        return Object.getOwnPropertyDescriptor(object, key5)?.get !== void 0 ? redact(value3) : value3;
      }
    });
  return view;
}
function isJsonPrimitiveWrapper(object) {
  for (let valueOf of [Number.prototype.valueOf, Boolean.prototype.valueOf, String.prototype.valueOf])
    try {
      return Reflect.apply(valueOf, object, []), !0;
    } catch {
    }
  return !1;
}

// ../../node_modules/effect/dist/Inspectable.js
var NodeInspectSymbol = /* @__PURE__ */ Symbol.for("nodejs.util.inspect.custom"), toJson = (input) => {
  try {
    return input = redact(input), hasProperty(input, "toJSON") && isFunction(input.toJSON) && input.toJSON.length === 0 ? input.toJSON() : Array.isArray(input) ? input.map(toJson) : input;
  } catch {
    return "[toJSON threw]";
  }
}, toStringUnknown = (u, whitespace = 2) => {
  if (typeof u == "string")
    return u;
  try {
    return typeof u == "object" ? formatJson(u, {
      space: whitespace
    }) : format(u, {
      space: whitespace
    });
  } catch {
    return String(u);
  }
}, BaseProto = {
  toJSON() {
    return toJson(this);
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  toString() {
    return format(this.toJSON());
  }
}, Class2 = class {
  /**
   * Node.js custom inspection method.
   *
   * **When to use**
   *
   * Use to expose the class JSON representation to Node.js inspection.
   *
   * @since 2.0.0
   */
  [NodeInspectSymbol]() {
    return this.toJSON();
  }
  /**
   * Returns a formatted string representation of this object.
   *
   * **When to use**
   *
   * Use to format the class JSON representation as a string.
   *
   * @since 2.0.0
   */
  toString() {
    return format(this.toJSON());
  }
};

// ../../node_modules/effect/dist/internal/stackTraceLimit.js
var isStackTraceLimitWritable = () => {
  let desc = Object.getOwnPropertyDescriptor(Error, "stackTraceLimit");
  return desc === void 0 ? Object.isExtensible(Error) : Object.hasOwn(desc, "writable") ? desc.writable === !0 : desc.set !== void 0;
}, canWriteStackTraceLimit = /* @__PURE__ */ isStackTraceLimitWritable(), getStackTraceLimit = () => Error.stackTraceLimit, setStackTraceLimit = (value3) => {
  canWriteStackTraceLimit && (Error.stackTraceLimit = value3);
};

// ../../node_modules/effect/dist/Utils.js
var SingleShotGen = class {
  constructor(self) {
    this.value = self, this.done = !1;
  }
  /**
   * Yields the stored value once, then completes with the value sent back in.
   *
   * **When to use**
   *
   * Use to advance a `SingleShotGen` through its single yield and completion
   * step.
   *
   * @since 2.0.0
   */
  next(a) {
    return this.done ? (this.value = a, this) : (this.done = !0, {
      value: this.value,
      done: !1
    });
  }
}, pickInternalCall = () => {
  let InternalTypeId = "~effect/Utils/internal", standard = {
    [InternalTypeId]: (body) => body()
  }, forced = {
    [InternalTypeId]: (body) => {
      try {
        return body();
      } finally {
      }
    }
  }, limit = getStackTraceLimit();
  if (limit === 0) return forced[InternalTypeId];
  setStackTraceLimit(2);
  let error = standard[InternalTypeId](() => new Error());
  return setStackTraceLimit(limit), error.stack?.includes(InternalTypeId) === !0 ? standard[InternalTypeId] : forced[InternalTypeId];
}, internalCall = /* @__PURE__ */ pickInternalCall();

// ../../node_modules/effect/dist/internal/record.js
function assignProperty(self, key5, value3) {
  key5 === "__proto__" ? Object.defineProperty(self, key5, {
    value: value3,
    writable: !0,
    enumerable: !0,
    configurable: !0
  }) : self[key5] = value3;
}
function assignProperties(self, source) {
  if (!Object.hasOwn(source, "__proto__")) {
    Object.assign(self, source);
    return;
  }
  for (let key5 of Reflect.ownKeys(source))
    Object.prototype.propertyIsEnumerable.call(source, key5) && assignProperty(self, key5, source[key5]);
}

// ../../node_modules/effect/dist/internal/core.js
var EffectTypeId = "~effect/Effect", ExitTypeId = "~effect/Exit", effectVariance = {
  _A: identity,
  _E: identity,
  _R: identity
}, identifier = `${EffectTypeId}/identifier`, args = `${EffectTypeId}/args`, evaluate = `${EffectTypeId}/evaluate`, contA = `${EffectTypeId}/successCont`, contE = `${EffectTypeId}/failureCont`, contAll = `${EffectTypeId}/ensureCont`, Yield = /* @__PURE__ */ Symbol.for("effect/Effect/Yield"), PipeInspectableProto = {
  pipe() {
    return pipeArguments(this, arguments);
  },
  toJSON() {
    return {
      ...this
    };
  },
  toString() {
    return format(this.toJSON(), {
      ignoreToString: !0,
      space: 2
    });
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  }
}, StructuralProto = {
  [symbol]() {
    return structureKeys(this, Object.keys(this));
  },
  [symbol2](that) {
    let selfKeys = Object.keys(this), thatKeys = Object.keys(that);
    if (selfKeys.length !== thatKeys.length) return !1;
    for (let i = 0; i < selfKeys.length; i++)
      if (selfKeys[i] !== thatKeys[i] || !equals(this[selfKeys[i]], that[selfKeys[i]]))
        return !1;
    return !0;
  }
}, EffectProto = {
  [EffectTypeId]: effectVariance,
  ...PipeInspectableProto,
  [Symbol.iterator]() {
    return new SingleShotGen(this);
  },
  toJSON() {
    return {
      _id: "Effect",
      op: this[identifier],
      ...args in this ? {
        args: this[args]
      } : void 0
    };
  }
}, isEffect = (u) => hasProperty(u, EffectTypeId), isExit = (u) => hasProperty(u, ExitTypeId), CauseTypeId = "~effect/Cause", CauseReasonTypeId = "~effect/Cause/Reason", isCause = (self) => hasProperty(self, CauseTypeId), isCauseReason = (self) => hasProperty(self, CauseReasonTypeId), CauseImpl = class {
  constructor(failures) {
    this[CauseTypeId] = CauseTypeId, this.reasons = failures;
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
  toJSON() {
    return {
      _id: "Cause",
      reasons: this.reasons.map((f) => f.toJSON())
    };
  }
  toString() {
    return `Cause(${format(this.reasons)})`;
  }
  [NodeInspectSymbol]() {
    return this.toJSON();
  }
  [symbol2](that) {
    return isCause(that) && this.reasons.length === that.reasons.length && this.reasons.every((e, i) => equals(e, that.reasons[i]));
  }
  [symbol]() {
    return array(this.reasons);
  }
}, annotationsMap = /* @__PURE__ */ new WeakMap(), ReasonBase = class {
  [CauseReasonTypeId];
  annotations;
  _tag;
  constructor(_tag, annotations, originalError) {
    if (this[CauseReasonTypeId] = CauseReasonTypeId, this._tag = _tag, annotations !== constEmptyAnnotations && typeof originalError == "object" && originalError !== null && annotations.size > 0) {
      let prevAnnotations = annotationsMap.get(originalError);
      prevAnnotations && (annotations = new Map([...prevAnnotations, ...annotations])), annotationsMap.set(originalError, annotations);
    }
    this.annotations = annotations;
  }
  annotate(annotations, options) {
    if (annotations.mapUnsafe.size === 0) return this;
    let newAnnotations = new Map(this.annotations);
    if (annotations.mapUnsafe.forEach((value3, key5) => {
      options?.overwrite !== !0 && newAnnotations.has(key5) || newAnnotations.set(key5, value3);
    }), options?.overwrite !== !0 && newAnnotations.size === this.annotations.size) return this;
    let self = Object.assign(Object.create(Object.getPrototypeOf(this)), this);
    return self.annotations = newAnnotations, self;
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
  toString() {
    return format(this);
  }
  [NodeInspectSymbol]() {
    return this.toString();
  }
}, constEmptyAnnotations = /* @__PURE__ */ new Map(), Fail = class extends ReasonBase {
  constructor(error, annotations = constEmptyAnnotations) {
    super("Fail", annotations, error), this.error = error;
  }
  toString() {
    return `Fail(${format(this.error)})`;
  }
  toJSON() {
    return {
      _tag: "Fail",
      error: this.error
    };
  }
  [symbol2](that) {
    return isFailReason(that) && equals(this.error, that.error) && equals(this.annotations, that.annotations);
  }
  [symbol]() {
    return combine(string(this._tag))(combine(hash(this.error))(hash(this.annotations)));
  }
}, causeFromReasons = (reasons) => new CauseImpl(reasons), dedupeReasons = (self, that) => {
  let buckets = /* @__PURE__ */ new Map(), out = [];
  for (let reason of self.concat(that)) {
    let hash2 = hash(reason), bucket = buckets.get(hash2);
    if (bucket === void 0)
      buckets.set(hash2, [reason]);
    else {
      if (bucket.some((previous) => equals(previous, reason)))
        continue;
      bucket.push(reason);
    }
    out.push(reason);
  }
  return out;
}, causeCombine = /* @__PURE__ */ dual(2, (self, that) => {
  if (self.reasons.length === 0)
    return that;
  if (that.reasons.length === 0)
    return self;
  let newCause = new CauseImpl(dedupeReasons(self.reasons, that.reasons));
  return equals(self, newCause) ? self : newCause;
}), causeAddInterrupts = (self, interrupts) => {
  let reasons = self.reasons.slice();
  for (let reason of interrupts.reasons)
    isInterruptReason(reason) && !reasons.some((r) => isInterruptReason(r) && r.fiberId === reason.fiberId && r.annotations === reason.annotations) && reasons.push(reason);
  return reasons.length === self.reasons.length ? self : new CauseImpl(reasons);
}, causeEmpty = /* @__PURE__ */ new CauseImpl([]), causeFail = (error) => new CauseImpl([new Fail(error)]), Die = class extends ReasonBase {
  constructor(defect, annotations = constEmptyAnnotations) {
    super("Die", annotations, defect), this.defect = defect;
  }
  toString() {
    return `Die(${format(this.defect)})`;
  }
  toJSON() {
    return {
      _tag: "Die",
      defect: this.defect
    };
  }
  [symbol2](that) {
    return isDieReason(that) && equals(this.defect, that.defect) && equals(this.annotations, that.annotations);
  }
  [symbol]() {
    return combine(string(this._tag))(combine(hash(this.defect))(hash(this.annotations)));
  }
}, causeDie = (defect) => new CauseImpl([new Die(defect)]), causeAnnotate = /* @__PURE__ */ dual((args2) => isCause(args2[0]), (self, annotations, options) => annotations.mapUnsafe.size === 0 ? self : new CauseImpl(self.reasons.map((f) => f.annotate(annotations, options)))), isFailReason = (self) => self._tag === "Fail", isDieReason = (self) => self._tag === "Die", isInterruptReason = (self) => self._tag === "Interrupt";
function defaultEvaluate(_fiber) {
  return exitDie("Effect.evaluate: Not implemented");
}
var makePrimitiveProto = (options) => ({
  ...EffectProto,
  [identifier]: options.op,
  [evaluate]: options[evaluate] ?? defaultEvaluate,
  [contA]: options[contA],
  [contE]: options[contE],
  [contAll]: options[contAll]
}), makePrimitive = (options) => {
  let Proto9 = makePrimitiveProto(options), PrimitiveImpl = function(value3) {
    this[args] = value3;
  };
  return PrimitiveImpl.prototype = Proto9, function(value3) {
    return new PrimitiveImpl(value3);
  };
}, makeExit = (options) => {
  let Proto9 = {
    [ExitTypeId]: ExitTypeId,
    _tag: options.op,
    get [options.prop]() {
      return this[args];
    },
    ...makePrimitiveProto(options),
    toString() {
      return `${options.op}(${format(this[args])})`;
    },
    toJSON() {
      return {
        _id: "Exit",
        _tag: options.op,
        [options.prop]: this[args]
      };
    },
    [symbol2](that) {
      return isExit(that) && that._tag === this._tag && equals(this[args], that[args]);
    },
    [symbol]() {
      return combine(string(options.op), hash(this[args]));
    }
  }, ExitPrimitive = function(value3) {
    this[args] = value3;
  };
  return ExitPrimitive.prototype = Proto9, function(value3) {
    return new ExitPrimitive(value3);
  };
}, exitSucceed = /* @__PURE__ */ makeExit({
  op: "Success",
  prop: "value",
  [evaluate](fiber3) {
    let cont = fiber3.getCont(contA);
    return cont ? cont[contA](this[args], fiber3, this) : fiber3.yieldWith(this);
  }
}), StackTraceKey = {
  key: "effect/Cause/StackTrace"
}, InterruptorStackTrace = {
  key: "effect/Cause/InterruptorStackTrace"
}, exitFailCause = /* @__PURE__ */ makeExit({
  op: "Failure",
  prop: "cause",
  [evaluate](fiber3) {
    let cause = this[args], annotated = !1;
    fiber3.cache.stackFrame && (cause = causeAnnotate(cause, {
      mapUnsafe: /* @__PURE__ */ new Map([[StackTraceKey.key, fiber3.cache.stackFrame]])
    }), annotated = !0);
    let cont = fiber3.getCont(contE), interruptedCause = fiber3._interruptedCause;
    if (interruptedCause && fiber3.interruptible) {
      let skippedHandler = !1;
      for (; cont && fiber3.interruptible; )
        skippedHandler ||= identifier in cont, cont = fiber3.getCont(contE);
      skippedHandler && (cause = causeFromReasons(cause.reasons.filter((reason) => reason._tag !== "Fail"))), cause = causeAddInterrupts(cause, interruptedCause), annotated = !0;
    }
    return cont ? cont[contE](cause, fiber3, annotated ? void 0 : this) : fiber3.yieldWith(annotated ? exitFailCause(cause) : this);
  }
}), exitFail = (e) => exitFailCause(causeFail(e)), exitDie = (defect) => exitFailCause(causeDie(defect)), withFiber = /* @__PURE__ */ makePrimitive({
  op: "WithFiber",
  [evaluate](fiber3) {
    return this[args](fiber3);
  }
}), withFiberSucceed = /* @__PURE__ */ makePrimitive({
  op: "WithFiberSucceed",
  [evaluate](fiber3) {
    let value3 = this[args](fiber3), cont = fiber3.getCont(contA);
    return cont ? cont[contA](value3, fiber3) : fiber3.yieldWith(exitSucceed(value3));
  }
}), YieldableError = /* @__PURE__ */ (function() {
  class YieldableError2 extends globalThis.Error {
  }
  let proto = /* @__PURE__ */ makePrimitiveProto({
    op: "YieldableError",
    [evaluate]() {
      return exitFail(this);
    }
  });
  return delete proto.toString, Object.assign(YieldableError2.prototype, proto), YieldableError2;
})(), Error2 = /* @__PURE__ */ (function() {
  let plainArgsSymbol = /* @__PURE__ */ Symbol.for("effect/Data/Error/plainArgs");
  return class extends YieldableError {
    constructor(args2) {
      super(args2?.message, args2?.cause ? {
        cause: args2.cause
      } : void 0), args2 && (assignProperties(this, args2), Object.defineProperty(this, plainArgsSymbol, {
        value: args2,
        enumerable: !1
      }));
    }
    toJSON() {
      return {
        ...this[plainArgsSymbol],
        ...this
      };
    }
  };
})(), TaggedError = (tag2) => {
  class Base extends Error2 {
    _tag = tag2;
  }
  return Base.prototype.name = tag2, Base;
}, NoSuchElementErrorTypeId = "~effect/Cause/NoSuchElementError", isNoSuchElementError = (u) => hasProperty(u, NoSuchElementErrorTypeId), NoSuchElementError = class extends (/* @__PURE__ */ TaggedError("NoSuchElementError")) {
  [NoSuchElementErrorTypeId] = NoSuchElementErrorTypeId;
  constructor(message) {
    super({
      message
    });
  }
}, DoneTypeId = "~effect/Cause/Done", isDone = (u) => hasProperty(u, DoneTypeId), DoneVoid = {
  [DoneTypeId]: DoneTypeId,
  _tag: "Done",
  value: void 0
}, Done = (value3) => value3 === void 0 ? DoneVoid : {
  [DoneTypeId]: DoneTypeId,
  _tag: "Done",
  value: value3
}, doneVoid = /* @__PURE__ */ exitFail(DoneVoid), done = (value3) => value3 === void 0 ? doneVoid : exitFail(Done(value3));

// ../../node_modules/effect/dist/Effectable.js
var Prototype2 = (options) => makePrimitiveProto({
  op: options.label,
  [evaluate]: options.evaluate
});

// ../../node_modules/effect/dist/Combiner.js
function make(combine2) {
  return {
    combine: combine2
  };
}
function min(order) {
  return make((self, that) => order(self, that) === -1 ? self : that);
}
function max(order) {
  return make((self, that) => order(self, that) === 1 ? self : that);
}

// ../../node_modules/effect/dist/Reducer.js
function make2(combine2, initialValue, combineAll) {
  return {
    combine: combine2,
    initialValue,
    combineAll: combineAll ?? ((collection) => {
      let out = initialValue;
      for (let value3 of collection)
        out = combine2(out, value3);
      return out;
    })
  };
}

// ../../node_modules/effect/dist/Equivalence.js
var make3 = (isEquivalent) => (self, that) => self === that || isEquivalent(self, that), isStrictEquivalent = (x, y) => x === y, strictEqual = () => isStrictEquivalent;
function Tuple(elements) {
  return make3((self, that) => {
    if (self.length !== that.length)
      return !1;
    for (let i = 0; i < self.length; i++)
      if (!elements[i](self[i], that[i]))
        return !1;
    return !0;
  });
}
function Array_(item) {
  return make3((self, that) => {
    if (self.length !== that.length) return !1;
    for (let i = 0; i < self.length; i++)
      if (!item(self[i], that[i])) return !1;
    return !0;
  });
}

// ../../node_modules/effect/dist/internal/doNotation.js
var let_ = (map11) => dual(3, (self, name, f) => map11(self, (a) => ({
  ...a,
  [name]: f(a)
}))), bindTo = (map11) => dual(2, (self, name) => map11(self, (a) => ({
  [name]: a
}))), bind = (map11, flatMap7) => dual(3, (self, name, f) => flatMap7(self, (a) => map11(f(a), (b) => ({
  ...a,
  [name]: b
}))));

// ../../node_modules/effect/dist/internal/option.js
var TypeId = "~effect/Option", CommonProto = {
  [TypeId]: {
    _A: (_) => _
  },
  ...PipeInspectableProto,
  [Symbol.iterator]() {
    return new SingleShotGen(this);
  }
}, SomeProto = /* @__PURE__ */ Object.defineProperty(/* @__PURE__ */ Object.assign(/* @__PURE__ */ Object.create(CommonProto), {
  _tag: "Some",
  _op: "Some",
  [symbol2](that) {
    return isOption(that) && isSome(that) && equals(this.value, that.value);
  },
  [symbol]() {
    return combine(hash(this._tag))(hash(this.value));
  },
  toString() {
    return `some(${format(this.value)})`;
  },
  toJSON() {
    return {
      _id: "Option",
      _tag: this._tag,
      value: toJson(this.value)
    };
  }
}), "valueOrUndefined", {
  get() {
    return this.value;
  }
}), NoneHash = /* @__PURE__ */ hash("None"), NoneProto = /* @__PURE__ */ Object.assign(/* @__PURE__ */ Object.create(CommonProto), {
  _tag: "None",
  _op: "None",
  valueOrUndefined: void 0,
  [symbol2](that) {
    return isOption(that) && isNone(that);
  },
  [symbol]() {
    return NoneHash;
  },
  toString() {
    return "none()";
  },
  toJSON() {
    return {
      _id: "Option",
      _tag: this._tag
    };
  }
}), isOption = (input) => hasProperty(input, TypeId), isNone = (fa) => fa._tag === "None", isSome = (fa) => fa._tag === "Some", none = /* @__PURE__ */ Object.create(NoneProto), SomeImpl = function(value3) {
  this.value = value3;
};
SomeImpl.prototype = SomeProto;
var some = (value3) => new SomeImpl(value3);

// ../../node_modules/effect/dist/internal/result.js
var TypeId2 = "~effect/Result", CommonProto2 = {
  [TypeId2]: {
    /* v8 ignore next 2 */
    _A: (_) => _,
    _E: (_) => _
  },
  ...PipeInspectableProto,
  [Symbol.iterator]() {
    return new SingleShotGen(this);
  }
}, SuccessProto = /* @__PURE__ */ Object.assign(/* @__PURE__ */ Object.create(CommonProto2), {
  _tag: "Success",
  _op: "Success",
  [symbol2](that) {
    return isResult(that) && isSuccess(that) && equals(this.success, that.success);
  },
  [symbol]() {
    return combine(hash(this._tag))(hash(this.success));
  },
  toString() {
    return `success(${format(this.success)})`;
  },
  toJSON() {
    return {
      _id: "Result",
      _tag: this._tag,
      value: toJson(this.success)
    };
  }
}), FailureProto = /* @__PURE__ */ Object.assign(/* @__PURE__ */ Object.create(CommonProto2), {
  _tag: "Failure",
  _op: "Failure",
  [symbol2](that) {
    return isResult(that) && isFailure(that) && equals(this.failure, that.failure);
  },
  [symbol]() {
    return combine(hash(this._tag))(hash(this.failure));
  },
  toString() {
    return `failure(${format(this.failure)})`;
  },
  toJSON() {
    return {
      _id: "Result",
      _tag: this._tag,
      failure: toJson(this.failure)
    };
  }
}), isResult = (input) => hasProperty(input, TypeId2), isFailure = (result3) => result3._tag === "Failure", isSuccess = (result3) => result3._tag === "Success", FailureImpl = function(failure) {
  this.failure = failure;
};
FailureImpl.prototype = FailureProto;
var fail = (failure) => new FailureImpl(failure), SuccessImpl = function(success) {
  this.success = success;
};
SuccessImpl.prototype = SuccessProto;
var succeed = (success) => new SuccessImpl(success);
var fromOption = /* @__PURE__ */ dual(2, (self, onNone) => isNone(self) ? fail(onNone()) : succeed(self.value));

// ../../node_modules/effect/dist/Order.js
function make4(compare2) {
  return (self, that) => self === that ? 0 : compare2(self, that);
}
var String2 = /* @__PURE__ */ make4((self, that) => self < that ? -1 : 1), Number2 = /* @__PURE__ */ make4((self, that) => globalThis.Number.isNaN(self) && globalThis.Number.isNaN(that) ? 0 : globalThis.Number.isNaN(self) ? -1 : globalThis.Number.isNaN(that) ? 1 : self < that ? -1 : 1);
var BigInt2 = /* @__PURE__ */ make4((self, that) => self < that ? -1 : 1);
var mapInput = /* @__PURE__ */ dual(2, (self, f) => make4((b1, b2) => self(f(b1), f(b2)))), Date2 = /* @__PURE__ */ mapInput(Number2, (date) => date.getTime());
var isLessThan = (O) => dual(2, (self, that) => O(self, that) === -1), isGreaterThan = (O) => dual(2, (self, that) => O(self, that) === 1), isLessThanOrEqualTo = (O) => dual(2, (self, that) => O(self, that) !== 1), isGreaterThanOrEqualTo = (O) => dual(2, (self, that) => O(self, that) !== -1), min2 = (O) => dual(2, (self, that) => self === that || O(self, that) < 1 ? self : that), max2 = (O) => dual(2, (self, that) => self === that || O(self, that) > -1 ? self : that), clamp = (O) => dual(2, (self, options) => min2(O)(options.maximum, max2(O)(options.minimum, self))), isBetween = (O) => dual(2, (self, options) => !isLessThan(O)(self, options.minimum) && !isGreaterThan(O)(self, options.maximum));

// ../../node_modules/effect/dist/Option.js
var none2 = () => none, some2 = some, isOption2 = isOption, isNone2 = isNone, isSome2 = isSome, match = /* @__PURE__ */ dual(2, (self, {
  onNone,
  onSome
}) => isNone2(self) ? onNone() : onSome(self.value));
var getOrElse = /* @__PURE__ */ dual(2, (self, onNone) => isNone2(self) ? onNone() : self.value);
var fromNullishOr = (a) => a == null ? none2() : some2(a), fromUndefinedOr = (a) => a === void 0 ? none2() : some2(a), fromNullOr = (a) => a === null ? none2() : some2(a);
var getOrNull = /* @__PURE__ */ getOrElse(constNull), getOrUndefined = /* @__PURE__ */ getOrElse(constUndefined), liftThrowable = (f) => (...a) => {
  try {
    return some2(f(...a));
  } catch {
    return none2();
  }
};
var map = /* @__PURE__ */ dual(2, (self, f) => isNone2(self) ? none2() : some2(f(self.value)));
var flatMap = /* @__PURE__ */ dual(2, (self, f) => isNone2(self) ? none2() : f(self.value));
var flatten = /* @__PURE__ */ flatMap(identity);
var filter = /* @__PURE__ */ dual(2, (self, predicate) => isNone2(self) ? none2() : predicate(self.value) ? some2(self.value) : none2());

// ../../node_modules/effect/dist/Context.js
var ServiceTypeId = "~effect/Context/Service", Service = function() {
  function KeyClass() {
  }
  let self = KeyClass;
  Object.setPrototypeOf(self, ServiceProto);
  let init = (key5, options) => (self.key = key5, options?.defaultValue && (self[ReferenceTypeId] = ReferenceTypeId, self.defaultValue = options.defaultValue), options?.make && (self.make = options.make), options?.fiberCached && cacheKeys.add(key5), self);
  return arguments.length > 0 ? init(arguments[0], arguments[1]) : init;
}, ServiceProto = {
  [ServiceTypeId]: ServiceTypeId,
  .../* @__PURE__ */ Prototype2({
    label: "Service",
    evaluate(fiber3) {
      return exitSucceed(get(fiber3.context, this));
    }
  }),
  toJSON() {
    return {
      _id: "Service",
      key: this.key
    };
  },
  of(self) {
    return self;
  },
  context(self) {
    return make5(this, self);
  },
  use(f) {
    return withFiber((fiber3) => f(get(fiber3.context, this)));
  },
  useSync(f) {
    return withFiber((fiber3) => exitSucceed(f(get(fiber3.context, this))));
  }
}, cacheKeys = /* @__PURE__ */ new Set(), ReferenceTypeId = "~effect/Context/Reference", TypeId3 = "~effect/Context", FlattenAfterBaseHits = 8, makeImpl = (cacheRoot, base, overlay, depth, maxDepth) => {
  let self = Object.create(Proto);
  return self.cacheRoot = cacheRoot ?? self, self.base = base, self.overlay = overlay, self.depth = depth, self._flat = void 0, self.baseHits = 0, self.maxDepth = maxDepth, self;
}, applyOverlays = (map11, overlay) => {
  overlay && (applyOverlays(map11, overlay.parent), map11.set(overlay.key, overlay.value));
}, flatten2 = (self) => {
  if (self._flat) return self._flat;
  if (!self.overlay) return self._flat = self.base;
  let map11 = new Map(self.base);
  return applyOverlays(map11, self.overlay), self._flat = map11;
}, withFlat = (self, f) => {
  let map11 = new Map(self.mapUnsafe);
  return f(map11), makeImpl(void 0, map11, void 0, 0, self.maxDepth);
}, notFound = /* @__PURE__ */ Symbol(), lookup = (self, key5) => {
  let impl = self;
  for (let overlay = impl.overlay; overlay; overlay = overlay.parent)
    if (overlay.key === key5) return overlay.value;
  let value3 = impl.base.get(key5);
  return value3 === void 0 && !impl.base.has(key5) ? notFound : (impl.overlay && ++impl.baseHits >= impl.base.size && impl.baseHits >= FlattenAfterBaseHits && (impl.base = flatten2(impl), impl.overlay = void 0, impl.depth = 0), value3);
}, makeUnsafe = (mapUnsafe, options) => {
  let maxDepth = options?.maxDepth;
  return makeImpl(void 0, mapUnsafe, void 0, 0, Number.isInteger(maxDepth) && maxDepth >= 0 ? maxDepth : 8);
}, Proto = {
  get mapUnsafe() {
    return flatten2(this);
  },
  ...PipeInspectableProto,
  [TypeId3]: {
    _Services: (_) => _
  },
  toJSON() {
    return {
      _id: "Context",
      services: Array.from(this.mapUnsafe).map(([key5, value3]) => ({
        key: key5,
        value: value3
      }))
    };
  },
  [symbol2](that) {
    if (!isContext(that)) return !1;
    let self = this.mapUnsafe, other = that.mapUnsafe;
    if (self.size !== other.size) return !1;
    for (let [key5, value3] of self)
      if (!other.has(key5) || !equals(value3, other.get(key5))) return !1;
    return !0;
  },
  [symbol]() {
    return number(this.mapUnsafe.size);
  }
}, hasSameCache = (self, that) => self.cacheRoot === that.cacheRoot, isContext = (u) => hasProperty(u, TypeId3), isKey = (u) => hasProperty(u, ServiceTypeId), isReference = (u) => !!u[ReferenceTypeId], empty = () => emptyContext2, emptyContext2 = /* @__PURE__ */ makeUnsafe(/* @__PURE__ */ new Map()), make5 = (key5, service3) => makeUnsafe(/* @__PURE__ */ new Map([[key5.key, service3]])), add = /* @__PURE__ */ dual(3, (self, key5, service3) => addUnsafe(self, key5.key, service3)), addUnsafe = (self, key5, service3) => {
  let impl = self, cacheRoot = cacheKeys.has(key5) ? void 0 : impl.cacheRoot;
  if (impl.depth >= impl.maxDepth) {
    let map11 = new Map(impl._flat ?? impl.base);
    return impl._flat || applyOverlays(map11, impl.overlay), map11.set(key5, service3), makeImpl(cacheRoot, map11, void 0, 0, impl.maxDepth);
  }
  return makeImpl(cacheRoot, impl.base, {
    key: key5,
    value: service3,
    parent: impl.overlay
  }, impl.depth + 1, impl.maxDepth);
}, addOrOmit = /* @__PURE__ */ dual(3, (self, key5, service3) => service3._tag === "None" ? omit(key5)(self) : add(self, key5, service3.value)), getOrElse2 = /* @__PURE__ */ dual(3, (self, key5, orElse) => {
  let value3 = lookup(self, key5.key);
  return value3 !== notFound ? value3 : isReference(key5) ? getDefaultValue(key5) : orElse();
}), getOrUndefined2 = /* @__PURE__ */ dual(2, (self, key5) => getOrUndefinedUnsafe(self, key5.key)), getOrUndefinedUnsafe = (self, key5) => {
  let value3 = lookup(self, key5);
  return value3 === notFound ? void 0 : value3;
}, getUnsafe = /* @__PURE__ */ dual(2, (self, service3) => {
  let value3 = lookup(self, service3.key);
  if (value3 === notFound) {
    if (isReference(service3)) return getDefaultValue(service3);
    throw serviceNotFoundError(service3);
  }
  return value3;
}), get = getUnsafe, defaultValueCacheKey = "~effect/Context/defaultValue", getDefaultValue = (ref) => defaultValueCacheKey in ref ? ref[defaultValueCacheKey] : ref[defaultValueCacheKey] = ref.defaultValue(), serviceNotFoundError = (service3) => {
  let error = new Error(`Service not found${service3.key ? `: ${String(service3.key)}` : ""}`);
  if (error.stack) {
    let lines = error.stack.split(`
`);
    lines.splice(1, 3), error.stack = lines.join(`
`);
  }
  return error;
}, getOption = /* @__PURE__ */ dual(2, (self, service3) => {
  let value3 = lookup(self, service3.key);
  return value3 !== notFound ? some2(value3) : isReference(service3) ? some2(getDefaultValue(service3)) : none2();
}), merge = /* @__PURE__ */ dual(2, (self, that) => self.mapUnsafe.size === 0 ? that : that.mapUnsafe.size === 0 ? self : withFlat(self, (map11) => that.mapUnsafe.forEach((value3, key5) => map11.set(key5, value3)))), mergeAll = (...ctxs) => {
  let map11 = /* @__PURE__ */ new Map();
  for (let i = 0; i < ctxs.length; i++)
    ctxs[i].mapUnsafe.forEach((value3, key5) => {
      map11.set(key5, value3);
    });
  return makeUnsafe(map11);
}, pick = (...services) => (self) => {
  if (services.length <= 1) {
    let map11 = /* @__PURE__ */ new Map();
    if (services.length === 1) {
      let key5 = services[0].key, value3 = lookup(self, key5);
      value3 !== notFound && map11.set(key5, value3);
    }
    return makeImpl(void 0, map11, void 0, 0, self.maxDepth);
  }
  let keep = new Set(services.map((key5) => key5.key));
  return withFlat(self, (map11) => map11.forEach((_, key5) => {
    keep.has(key5) || map11.delete(key5);
  }));
}, omit = (...keys3) => (self) => withFlat(self, (map11) => {
  for (let i = 0; i < keys3.length; i++)
    map11.delete(keys3[i].key);
}), Reference = Service;

// ../../node_modules/effect/dist/internal/array.js
var isArrayNonEmpty = (self) => self.length > 0;

// ../../node_modules/effect/dist/Result.js
var succeed2 = succeed, fail2 = fail;
var fromOption2 = fromOption, try_ = (evaluate2) => {
  if (isFunction(evaluate2))
    try {
      return succeed2(evaluate2());
    } catch (e) {
      return fail2(e);
    }
  else
    try {
      return succeed2(evaluate2.try());
    } catch (e) {
      return fail2(evaluate2.catch(e));
    }
};
var isResult2 = isResult, isFailure2 = isFailure, isSuccess2 = isSuccess;
var mapError = /* @__PURE__ */ dual(2, (self, f) => isFailure2(self) ? fail2(f(self.failure)) : self), map2 = /* @__PURE__ */ dual(2, (self, f) => isSuccess2(self) ? succeed2(f(self.success)) : self), match2 = /* @__PURE__ */ dual(2, (self, {
  onFailure,
  onSuccess
}) => isFailure2(self) ? onFailure(self.failure) : onSuccess(self.success));
var merge2 = /* @__PURE__ */ match2({
  onFailure: identity,
  onSuccess: identity
}), getOrElse3 = /* @__PURE__ */ dual(2, (self, onFailure) => isFailure2(self) ? onFailure(self.failure) : self.success);
var getOrThrowWith = /* @__PURE__ */ dual(2, (self, onFailure) => {
  if (isSuccess2(self))
    return self.success;
  throw onFailure(self.failure);
}), getOrThrow = /* @__PURE__ */ getOrThrowWith(identity);
var flatMap2 = /* @__PURE__ */ dual(2, (self, f) => isFailure2(self) ? fail2(self.failure) : f(self.success));
var all = (input) => {
  if (Symbol.iterator in input) {
    let out2 = [];
    for (let e of input) {
      if (isFailure2(e))
        return e;
      out2.push(e.success);
    }
    return succeed2(out2);
  }
  let out = {};
  for (let key5 of Object.keys(input)) {
    let e = input[key5];
    if (isFailure2(e))
      return e;
    assignProperty(out, key5, e.success);
  }
  return succeed2(out);
};

// ../../node_modules/effect/dist/Tuple.js
var makeEquivalence = Tuple;

// ../../node_modules/effect/dist/Iterable.js
var headUnsafe = (self) => {
  let result3 = self[Symbol.iterator]().next();
  if (result3.done) throw new Error("headUnsafe: empty iterable");
  return result3.value;
};
var findFirst = /* @__PURE__ */ dual(2, (self, f) => {
  let i = 0;
  for (let a of self) {
    let o = f(a, i);
    if (isBoolean(o)) {
      if (o)
        return some2(a);
    } else if (isSome2(o))
      return o;
    i++;
  }
  return none2();
});
var constEmpty = {
  [Symbol.iterator]() {
    return constEmptyIterator;
  }
}, constEmptyIterator = {
  next() {
    return {
      done: !0,
      value: void 0
    };
  }
}, empty2 = () => constEmpty;
var filter2 = /* @__PURE__ */ dual(2, (self, predicate) => ({
  [Symbol.iterator]() {
    let iterator = self[Symbol.iterator](), i = 0;
    return {
      next() {
        let result3 = iterator.next();
        for (; !result3.done; ) {
          if (predicate(result3.value, i++))
            return {
              done: !1,
              value: result3.value
            };
          result3 = iterator.next();
        }
        return {
          done: !0,
          value: void 0
        };
      }
    };
  }
}));

// ../../node_modules/effect/dist/Record.js
var has = /* @__PURE__ */ dual(2, (self, key5) => Object.hasOwn(self, key5));
var map3 = /* @__PURE__ */ dual(2, (self, f) => {
  let out = {
    ...self
  };
  for (let key5 of keys(self))
    assignProperty(out, key5, f(self[key5], key5));
  return out;
});
var keys = (self) => Object.keys(self);
var isSubrecordBy = (equivalence) => dual(2, (self, that) => {
  for (let key5 of keys(self))
    if (!has(that, key5) || !equivalence(self[key5], that[key5]))
      return !1;
  return !0;
});
var makeEquivalence2 = (equivalence) => {
  let is3 = isSubrecordBy(equivalence);
  return (self, that) => is3(self, that) && is3(that, self);
};

// ../../node_modules/effect/dist/Array.js
var Array2 = globalThis.Array;
var fromIterable = (collection) => Array2.isArray(collection) ? collection : Array2.from(collection);
var append = /* @__PURE__ */ dual(2, (self, last) => [...self, last]);
var isArray = Array2.isArray;
var isArrayNonEmpty2 = isArrayNonEmpty, isReadonlyArrayNonEmpty = isArrayNonEmpty;
function isCanonicalArrayIndex(key5) {
  let index2 = Number(key5);
  return String(index2) === key5 && Number.isInteger(index2) && index2 >= 0 && index2 < 2 ** 32 - 1;
}
var findFirst2 = findFirst;
var sort = /* @__PURE__ */ dual(2, (self, O) => {
  let out = Array2.from(self);
  return out.sort(O), out;
});
var hashBucketsAdd = (buckets, value3) => {
  let hash2 = hash(value3), bucket = buckets.get(hash2);
  if (bucket === void 0)
    return buckets.set(hash2, [value3]), !0;
  for (let previous of bucket)
    if (equals(previous, value3))
      return !1;
  return bucket.push(value3), !0;
};
var empty3 = () => [];
var map4 = /* @__PURE__ */ dual(2, (self, f) => self.map(f));
var getSomes = (self) => {
  let out = [];
  for (let a of self)
    isSome2(a) && out.push(a.value);
  return out;
};
var partition = /* @__PURE__ */ dual(2, (self, f) => {
  let passes = [], fails = [], i = 0;
  for (let a of self) {
    let result3 = f(a, i++);
    isSuccess2(result3) ? passes.push(result3.success) : fails.push(result3.failure);
  }
  return [passes, fails];
});
var makeEquivalence3 = Array_;
var dedupe = (self) => {
  let input = fromIterable(self);
  if (input.length < 2)
    return [...input];
  let buckets = /* @__PURE__ */ new Map(), out = [];
  for (let value3 of input)
    hashBucketsAdd(buckets, value3) && out.push(value3);
  return out;
};

// ../../node_modules/effect/dist/Duration.js
var Duration_exports = {};
__export(Duration_exports, {
  CombinerMax: () => CombinerMax,
  CombinerMin: () => CombinerMin,
  Equivalence: () => Equivalence,
  Order: () => Order,
  ReducerSum: () => ReducerSum,
  abs: () => abs,
  between: () => between,
  clamp: () => clamp2,
  days: () => days,
  divide: () => divide,
  divideUnsafe: () => divideUnsafe,
  equals: () => equals2,
  format: () => format2,
  formatIso: () => formatIso,
  fromInput: () => fromInput,
  fromInputUnsafe: () => fromInputUnsafe,
  fromIso: () => fromIso,
  hours: () => hours,
  infinity: () => infinity,
  isDuration: () => isDuration,
  isFinite: () => isFinite,
  isGreaterThan: () => isGreaterThan2,
  isGreaterThanOrEqualTo: () => isGreaterThanOrEqualTo2,
  isLessThan: () => isLessThan2,
  isLessThanOrEqualTo: () => isLessThanOrEqualTo2,
  isNegative: () => isNegative,
  isPositive: () => isPositive,
  isZero: () => isZero,
  match: () => match3,
  matchPair: () => matchPair,
  max: () => max3,
  micros: () => micros,
  millis: () => millis,
  min: () => min3,
  minutes: () => minutes,
  nanos: () => nanos,
  negate: () => negate,
  negativeInfinity: () => negativeInfinity,
  parts: () => parts,
  seconds: () => seconds,
  subtract: () => subtract,
  sum: () => sum,
  times: () => times,
  toDays: () => toDays,
  toHours: () => toHours,
  toHrTime: () => toHrTime,
  toMicros: () => toMicros,
  toMillis: () => toMillis,
  toMinutes: () => toMinutes,
  toNanos: () => toNanos,
  toNanosUnsafe: () => toNanosUnsafe,
  toSeconds: () => toSeconds,
  toWeeks: () => toWeeks,
  weeks: () => weeks,
  zero: () => zero
});
var TypeId4 = "~effect/Duration", bigint0 = /* @__PURE__ */ BigInt(0), bigint1 = /* @__PURE__ */ BigInt(1), bigint2 = /* @__PURE__ */ BigInt(2), bigint10 = /* @__PURE__ */ BigInt(10), bigint24 = /* @__PURE__ */ BigInt(24), bigint60 = /* @__PURE__ */ BigInt(60), bigint1e3 = /* @__PURE__ */ BigInt(1e3), bigint1e6 = /* @__PURE__ */ BigInt(1e6), bigint1e9 = /* @__PURE__ */ BigInt(1e9), bigintNanosPerMinute = /* @__PURE__ */ BigInt(6e10), bigintNanosPerHour = /* @__PURE__ */ BigInt(36e11), bigintNanosPerDay = /* @__PURE__ */ BigInt(864e11), bigintNanosPerWeek = /* @__PURE__ */ BigInt(6048e11), roundTiesAwayFromZero = (input) => BigInt(Math.sign(input) * Math.round(Math.abs(input))), roundMillisToNanos = (millis2) => Number.isInteger(millis2) ? BigInt(millis2) * bigint1e6 : roundTiesAwayFromZero(millis2 * 1e6), fromNanosNumber = (nanos2) => make6(Number.isFinite(nanos2) ? roundTiesAwayFromZero(nanos2) : nanos2), nanosToUnit = (nanos2, divisor) => {
  let value3 = Number(nanos2);
  if (Number.isFinite(value3)) return value3 / divisor;
  let scale = BigInt(divisor);
  return Number(nanos2 / scale) + Number(nanos2 % scale) / divisor;
}, parseNanos = (input, scale) => {
  let decimalIndex = input.indexOf(".");
  if (decimalIndex === -1) return BigInt(input) * scale;
  let isNegative2 = input[0] === "-", fractional = input.slice(decimalIndex + 1), fractionalScale = bigint10 ** BigInt(fractional.length), scaled = (BigInt(input.slice(isNegative2 ? 1 : 0, decimalIndex)) * fractionalScale + BigInt(fractional)) * scale;
  return divideTiesAwayFromZero(isNegative2 ? -scaled : scaled, fractionalScale);
}, divideTiesAwayFromZero = (numerator, denominator) => {
  let absolute = numerator < bigint0 ? -numerator : numerator, rounded = absolute / denominator + (absolute % denominator * bigint2 >= denominator ? bigint1 : bigint0);
  return numerator < bigint0 ? -rounded : rounded;
}, fromMillisString = (input, scale) => {
  let millis2 = Number(input) * scale;
  if (!Number.isFinite(millis2)) return make6(millis2);
  let nanos2 = parseNanos(input, BigInt(scale) * bigint1e6);
  return make6(Number.isInteger(millis2) && BigInt(millis2) * bigint1e6 === nanos2 ? millis2 : nanos2);
}, nanosToHrTime = (nanos2) => {
  let sign2 = nanos2 < bigint0 ? -bigint1 : bigint1, absolute = nanos2 < bigint0 ? -nanos2 : nanos2;
  return [Number(sign2 * (absolute / bigint1e9)), Number(sign2 * (absolute % bigint1e9))];
}, DURATION_REGEXP = /^(-?\d+(?:\.\d+)?)\s+(nanos?|micros?|millis?|seconds?|minutes?|hours?|days?|weeks?)$/, fromInputUnsafe = (input) => {
  switch (typeof input) {
    case "number":
      return millis(input);
    case "bigint":
      return nanos(input);
    case "string": {
      if (input === "Infinity")
        return infinity;
      if (input === "-Infinity")
        return negativeInfinity;
      let match7 = DURATION_REGEXP.exec(input);
      if (!match7) break;
      let [_, valueStr, unit] = match7;
      if (unit === "nano" || unit === "nanos")
        return nanos(parseNanos(valueStr, bigint1));
      if (unit === "micro" || unit === "micros")
        return nanos(parseNanos(valueStr, bigint1e3));
      switch (unit) {
        case "milli":
        case "millis":
          return fromMillisString(valueStr, 1);
        case "second":
        case "seconds":
          return fromMillisString(valueStr, 1e3);
        case "minute":
        case "minutes":
          return fromMillisString(valueStr, 6e4);
        case "hour":
        case "hours":
          return fromMillisString(valueStr, 36e5);
        case "day":
        case "days":
          return fromMillisString(valueStr, 864e5);
        case "week":
        case "weeks":
          return fromMillisString(valueStr, 6048e5);
      }
      break;
    }
    case "object": {
      if (input === null) break;
      if (TypeId4 in input) return input;
      if (Array.isArray(input)) {
        if (input.length !== 2 || !input.every(isNumber))
          return invalid(input);
        if (Number.isNaN(input[0]) || Number.isNaN(input[1]))
          return zero;
        if (input[0] === -1 / 0 || input[1] === -1 / 0)
          return negativeInfinity;
        if (input[0] === 1 / 0 || input[1] === 1 / 0)
          return infinity;
        let nanos3 = input[0] * 1e9 + input[1];
        return Number.isFinite(nanos3) && Number.isInteger(input[0]) && Number.isInteger(input[1]) ? make6(BigInt(input[0]) * bigint1e9 + BigInt(input[1])) : fromNanosNumber(nanos3);
      }
      let obj = input, millis2 = 0;
      if (obj.weeks && (millis2 += obj.weeks * 6048e5), obj.days && (millis2 += obj.days * 864e5), obj.hours && (millis2 += obj.hours * 36e5), obj.minutes && (millis2 += obj.minutes * 6e4), obj.seconds && (millis2 += obj.seconds * 1e3), obj.milliseconds && (millis2 += obj.milliseconds), !obj.microseconds && !obj.nanoseconds) {
        if (!Number.isFinite(millis2)) return make6(millis2);
        let exact2 = sumObjectNanos(obj);
        return exact2 === void 0 || BigInt(millis2) * bigint1e6 === exact2 ? make6(millis2) : make6(exact2);
      }
      let nanos2 = millis2 * 1e6 + (obj.microseconds ?? 0) * 1e3 + (obj.nanoseconds ?? 0), exact = Number.isFinite(nanos2) ? sumObjectNanos(obj) : void 0;
      return exact === void 0 ? fromNanosNumber(nanos2) : make6(exact);
    }
  }
  return invalid(input);
}, isIntegerOrUnset = (n) => !n || Number.isInteger(n), sumObjectNanos = (obj) => {
  if (!isIntegerOrUnset(obj.weeks) || !isIntegerOrUnset(obj.days) || !isIntegerOrUnset(obj.hours) || !isIntegerOrUnset(obj.minutes) || !isIntegerOrUnset(obj.seconds) || !isIntegerOrUnset(obj.milliseconds) || !isIntegerOrUnset(obj.microseconds) || !isIntegerOrUnset(obj.nanoseconds)) return;
  let nanos2 = bigint0;
  return obj.weeks && (nanos2 += BigInt(obj.weeks) * bigintNanosPerWeek), obj.days && (nanos2 += BigInt(obj.days) * bigintNanosPerDay), obj.hours && (nanos2 += BigInt(obj.hours) * bigintNanosPerHour), obj.minutes && (nanos2 += BigInt(obj.minutes) * bigintNanosPerMinute), obj.seconds && (nanos2 += BigInt(obj.seconds) * bigint1e9), obj.milliseconds && (nanos2 += BigInt(obj.milliseconds) * bigint1e6), obj.microseconds && (nanos2 += BigInt(obj.microseconds) * bigint1e3), obj.nanoseconds && (nanos2 += BigInt(obj.nanoseconds)), nanos2;
}, invalid = (input) => {
  throw new Error(`Invalid Input: ${input}`);
}, fromInput = /* @__PURE__ */ liftThrowable(fromInputUnsafe), zeroDurationValue = {
  _tag: "Millis",
  millis: 0
}, infinityDurationValue = {
  _tag: "Infinity"
}, negativeInfinityDurationValue = {
  _tag: "NegativeInfinity"
}, DurationProto = {
  [TypeId4]: TypeId4,
  [symbol]() {
    switch (this.value._tag) {
      case "Millis":
        return hash(roundMillisToNanos(this.value.millis));
      case "Nanos":
        return hash(this.value.nanos);
      default:
        return structure(this.value);
    }
  },
  [symbol2](that) {
    return isDuration(that) && equals2(this, that);
  },
  toString() {
    switch (this.value._tag) {
      case "Infinity":
        return "Infinity";
      case "NegativeInfinity":
        return "-Infinity";
      case "Nanos":
        return `${this.value.nanos} nanos`;
      case "Millis":
        return `${this.value.millis} millis`;
    }
  },
  toJSON() {
    switch (this.value._tag) {
      case "Millis":
        return {
          _id: "Duration",
          _tag: "Millis",
          millis: this.value.millis
        };
      case "Nanos":
        return {
          _id: "Duration",
          _tag: "Nanos",
          nanos: String(this.value.nanos)
        };
      case "Infinity":
        return {
          _id: "Duration",
          _tag: "Infinity"
        };
      case "NegativeInfinity":
        return {
          _id: "Duration",
          _tag: "NegativeInfinity"
        };
    }
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, make6 = (input) => {
  let duration2 = Object.create(DurationProto);
  return typeof input == "number" ? isNaN(input) || input === 0 || Object.is(input, -0) ? duration2.value = zeroDurationValue : Number.isFinite(input) ? Number.isInteger(input) ? duration2.value = {
    _tag: "Millis",
    millis: input
  } : duration2.value = {
    _tag: "Nanos",
    nanos: roundMillisToNanos(input)
  } : duration2.value = input > 0 ? infinityDurationValue : negativeInfinityDurationValue : input === bigint0 ? duration2.value = zeroDurationValue : duration2.value = {
    _tag: "Nanos",
    nanos: input
  }, duration2;
}, isDuration = (u) => hasProperty(u, TypeId4), isFinite = (self) => self.value._tag !== "Infinity" && self.value._tag !== "NegativeInfinity", isZero = (self) => {
  switch (self.value._tag) {
    case "Millis":
      return self.value.millis === 0;
    case "Nanos":
      return self.value.nanos === bigint0;
    case "Infinity":
    case "NegativeInfinity":
      return !1;
  }
}, isNegative = (self) => {
  switch (self.value._tag) {
    case "Millis":
      return self.value.millis < 0;
    case "Nanos":
      return self.value.nanos < bigint0;
    case "NegativeInfinity":
      return !0;
    case "Infinity":
      return !1;
  }
}, isPositive = (self) => {
  switch (self.value._tag) {
    case "Millis":
      return self.value.millis > 0;
    case "Nanos":
      return self.value.nanos > bigint0;
    case "Infinity":
      return !0;
    case "NegativeInfinity":
      return !1;
  }
}, abs = (self) => {
  switch (self.value._tag) {
    case "Infinity":
    case "NegativeInfinity":
      return infinity;
    case "Millis":
      return self.value.millis < 0 ? make6(-self.value.millis) : self;
    case "Nanos":
      return self.value.nanos < bigint0 ? make6(-self.value.nanos) : self;
  }
}, negate = (self) => {
  switch (self.value._tag) {
    case "Infinity":
      return negativeInfinity;
    case "NegativeInfinity":
      return infinity;
    case "Millis":
      return self.value.millis === 0 ? self : make6(-self.value.millis);
    case "Nanos":
      return self.value.nanos === bigint0 ? self : make6(-self.value.nanos);
  }
}, zero = /* @__PURE__ */ make6(0), infinity = /* @__PURE__ */ make6(1 / 0), negativeInfinity = /* @__PURE__ */ make6(-1 / 0), nanos = (nanos2) => make6(nanos2), micros = (micros2) => make6(micros2 * bigint1e3), millis = (millis2) => make6(millis2), seconds = (seconds2) => make6(seconds2 * 1e3), minutes = (minutes2) => make6(minutes2 * 6e4), hours = (hours2) => make6(hours2 * 36e5), days = (days2) => make6(days2 * 864e5), weeks = (weeks2) => make6(weeks2 * 6048e5), toMicros = (self) => match3(fromInputUnsafe(self), {
  onMillis: (millis2) => millis2 * 1e3,
  onNanos: (nanos2) => nanosToUnit(nanos2, 1e3),
  onInfinity: () => 1 / 0,
  onNegativeInfinity: () => -1 / 0
}), toMillis = (self) => match3(fromInputUnsafe(self), {
  onMillis: identity,
  onNanos: (nanos2) => nanosToUnit(nanos2, 1e6),
  onInfinity: () => 1 / 0,
  onNegativeInfinity: () => -1 / 0
}), toSeconds = (self) => match3(fromInputUnsafe(self), {
  onMillis: (millis2) => millis2 / 1e3,
  onNanos: (nanos2) => nanosToUnit(nanos2, 1e9),
  onInfinity: () => 1 / 0,
  onNegativeInfinity: () => -1 / 0
}), toMinutes = (self) => match3(fromInputUnsafe(self), {
  onMillis: (millis2) => millis2 / 6e4,
  onNanos: (nanos2) => nanosToUnit(nanos2, 6e10),
  onInfinity: () => 1 / 0,
  onNegativeInfinity: () => -1 / 0
}), toHours = (self) => match3(fromInputUnsafe(self), {
  onMillis: (millis2) => millis2 / 36e5,
  onNanos: (nanos2) => nanosToUnit(nanos2, 36e11),
  onInfinity: () => 1 / 0,
  onNegativeInfinity: () => -1 / 0
}), toDays = (self) => match3(fromInputUnsafe(self), {
  onMillis: (millis2) => millis2 / 864e5,
  onNanos: (nanos2) => nanosToUnit(nanos2, 864e11),
  onInfinity: () => 1 / 0,
  onNegativeInfinity: () => -1 / 0
}), toWeeks = (self) => match3(fromInputUnsafe(self), {
  onMillis: (millis2) => millis2 / 6048e5,
  onNanos: (nanos2) => nanosToUnit(nanos2, 6048e11),
  onInfinity: () => 1 / 0,
  onNegativeInfinity: () => -1 / 0
}), toNanosUnsafe = (input) => {
  let self = fromInputUnsafe(input);
  switch (self.value._tag) {
    case "Infinity":
    case "NegativeInfinity":
      throw new Error("Cannot convert infinite duration to nanos");
    case "Nanos":
      return self.value.nanos;
    case "Millis":
      return roundMillisToNanos(self.value.millis);
  }
}, toNanos = /* @__PURE__ */ liftThrowable(toNanosUnsafe), toHrTime = (input) => {
  let self = fromInputUnsafe(input);
  switch (self.value._tag) {
    case "Infinity":
      return [1 / 0, 0];
    case "NegativeInfinity":
      return [-1 / 0, 0];
    case "Nanos":
      return nanosToHrTime(self.value.nanos);
    case "Millis":
      return nanosToHrTime(roundMillisToNanos(self.value.millis));
  }
}, match3 = /* @__PURE__ */ dual(2, (self, options) => {
  switch (self.value._tag) {
    case "Millis":
      return options.onMillis(self.value.millis);
    case "Nanos":
      return options.onNanos(self.value.nanos);
    case "Infinity":
      return options.onInfinity();
    case "NegativeInfinity":
      return (options.onNegativeInfinity ?? options.onInfinity)();
  }
}), matchPair = /* @__PURE__ */ dual(3, (self, that, options) => self.value._tag === "Infinity" || self.value._tag === "NegativeInfinity" || that.value._tag === "Infinity" || that.value._tag === "NegativeInfinity" ? options.onInfinity(self, that) : self.value._tag === "Millis" ? that.value._tag === "Millis" ? options.onMillis(self.value.millis, that.value.millis) : options.onNanos(toNanosUnsafe(self), that.value.nanos) : options.onNanos(self.value.nanos, toNanosUnsafe(that))), Order = /* @__PURE__ */ make4((self, that) => matchPair(self, that, {
  onMillis: (self2, that2) => self2 < that2 ? -1 : self2 > that2 ? 1 : 0,
  onNanos: (self2, that2) => self2 < that2 ? -1 : self2 > that2 ? 1 : 0,
  onInfinity: (self2, that2) => self2.value._tag === that2.value._tag ? 0 : self2.value._tag === "Infinity" ? 1 : self2.value._tag === "NegativeInfinity" || that2.value._tag === "Infinity" ? -1 : 1
})), between = /* @__PURE__ */ isBetween(Order), Equivalence = (self, that) => matchPair(self, that, {
  onMillis: (self2, that2) => self2 === that2,
  onNanos: (self2, that2) => self2 === that2,
  onInfinity: (self2, that2) => self2.value._tag === that2.value._tag
}), min3 = /* @__PURE__ */ min2(Order), max3 = /* @__PURE__ */ max2(Order), clamp2 = /* @__PURE__ */ clamp(Order), divide = /* @__PURE__ */ dual(2, (self, by) => Number.isFinite(by) ? by === 0 || Object.is(by, -0) ? none2() : match3(self, {
  onMillis: (millis2) => some2(make6(millis2 / by)),
  onNanos: (nanos2) => {
    try {
      return some2(make6(nanos2 / BigInt(by)));
    } catch {
      return none2();
    }
  },
  onInfinity: () => some2(by > 0 ? infinity : negativeInfinity),
  onNegativeInfinity: () => some2(by > 0 ? negativeInfinity : infinity)
}) : none2()), divideUnsafe = /* @__PURE__ */ dual(2, (self, by) => Number.isFinite(by) ? match3(self, {
  onMillis: (millis2) => make6(millis2 / by),
  onNanos: (nanos2) => {
    if (Object.is(by, 0) || Object.is(by, -0)) {
      if (nanos2 === bigint0) return zero;
      let positiveNanos = nanos2 > bigint0, positiveZero = Object.is(by, 0);
      return positiveNanos === positiveZero ? infinity : negativeInfinity;
    }
    try {
      return make6(nanos2 / BigInt(by));
    } catch {
      return zero;
    }
  },
  onInfinity: () => by > 0 ? infinity : by < 0 ? negativeInfinity : zero,
  onNegativeInfinity: () => by > 0 ? negativeInfinity : by < 0 ? infinity : zero
}) : zero), times = /* @__PURE__ */ dual(2, (self, times2) => match3(self, {
  onMillis: (millis2) => make6(millis2 * times2),
  onNanos: (nanos2) => {
    if (Number.isInteger(times2)) return make6(nanos2 * BigInt(times2));
    let nanosNumber = Number(nanos2), scaled = nanosNumber * times2;
    if (!Number.isFinite(times2) || Number.isSafeInteger(nanosNumber) && Math.abs(scaled) <= Number.MAX_SAFE_INTEGER)
      return fromNanosNumber(scaled);
    let numerator = times2, denominator = bigint1;
    for (; !Number.isInteger(numerator); )
      numerator *= 2, denominator *= bigint2;
    return make6(divideTiesAwayFromZero(nanos2 * BigInt(numerator), denominator));
  },
  onInfinity: () => times2 > 0 ? infinity : times2 < 0 ? negativeInfinity : zero,
  onNegativeInfinity: () => times2 > 0 ? negativeInfinity : times2 < 0 ? infinity : zero
})), subtract = /* @__PURE__ */ dual(2, (self, that) => matchPair(self, that, {
  onMillis: (self2, that2) => make6(self2 - that2),
  onNanos: (self2, that2) => make6(self2 - that2),
  onInfinity: (self2, that2) => {
    let s = self2.value._tag, t = that2.value._tag;
    return s === "Infinity" ? t === "Infinity" ? zero : infinity : s === "NegativeInfinity" ? t === "NegativeInfinity" ? zero : negativeInfinity : t === "Infinity" ? negativeInfinity : infinity;
  }
})), sum = /* @__PURE__ */ dual(2, (self, that) => matchPair(self, that, {
  onMillis: (self2, that2) => make6(self2 + that2),
  onNanos: (self2, that2) => make6(self2 + that2),
  onInfinity: (self2, that2) => {
    let s = self2.value._tag, t = that2.value._tag;
    return s === "Infinity" && t === "NegativeInfinity" || s === "NegativeInfinity" && t === "Infinity" ? zero : s === "Infinity" || t === "Infinity" ? infinity : s === "NegativeInfinity" || t === "NegativeInfinity" ? negativeInfinity : zero;
  }
})), isLessThan2 = /* @__PURE__ */ isLessThan(Order), isLessThanOrEqualTo2 = /* @__PURE__ */ isLessThanOrEqualTo(Order), isGreaterThan2 = /* @__PURE__ */ isGreaterThan(Order), isGreaterThanOrEqualTo2 = /* @__PURE__ */ isGreaterThanOrEqualTo(Order), equals2 = /* @__PURE__ */ dual(2, (self, that) => Equivalence(self, that)), parts = (self) => {
  if (self.value._tag === "Infinity")
    return {
      days: 1 / 0,
      hours: 1 / 0,
      minutes: 1 / 0,
      seconds: 1 / 0,
      millis: 1 / 0,
      nanos: 1 / 0
    };
  if (self.value._tag === "NegativeInfinity")
    return {
      days: -1 / 0,
      hours: -1 / 0,
      minutes: -1 / 0,
      seconds: -1 / 0,
      millis: -1 / 0,
      nanos: -1 / 0
    };
  let n = toNanosUnsafe(self), neg = n < bigint0, a = neg ? -n : n, ms = a / bigint1e6, sec = ms / bigint1e3, min7 = sec / bigint60, hr = min7 / bigint60, d = hr / bigint24, sign2 = neg ? -1 : 1;
  return {
    days: sign2 * Number(d),
    hours: sign2 * Number(hr % bigint24),
    minutes: sign2 * Number(min7 % bigint60),
    seconds: sign2 * Number(sec % bigint60),
    millis: sign2 * Number(ms % bigint1e3),
    nanos: sign2 * Number(a % bigint1e6)
  };
}, format2 = (self) => {
  if (self.value._tag === "Infinity")
    return "Infinity";
  if (self.value._tag === "NegativeInfinity")
    return "-Infinity";
  if (isZero(self))
    return "0";
  if (isNegative(self))
    return "-" + format2(abs(self));
  let fragments = parts(self), pieces = [];
  return fragments.days !== 0 && pieces.push(`${fragments.days}d`), fragments.hours !== 0 && pieces.push(`${fragments.hours}h`), fragments.minutes !== 0 && pieces.push(`${fragments.minutes}m`), fragments.seconds !== 0 && pieces.push(`${fragments.seconds}s`), fragments.millis !== 0 && pieces.push(`${fragments.millis}ms`), fragments.nanos !== 0 && pieces.push(`${fragments.nanos}ns`), pieces.join(" ");
}, formatIso = (self) => {
  if (!isFinite(self))
    return none2();
  let n = toNanosUnsafe(self), a = n < bigint0 ? -n : n, days2 = a / bigintNanosPerDay, hours2 = a % bigintNanosPerDay / bigintNanosPerHour, minutes2 = a % bigintNanosPerHour / bigintNanosPerMinute, seconds2 = a % bigintNanosPerMinute / bigint1e9, fraction = a % bigint1e9, time = "";
  hours2 !== bigint0 && (time += `${hours2}H`), minutes2 !== bigint0 && (time += `${minutes2}M`), fraction !== bigint0 ? time += `${seconds2}.${fraction.toString().padStart(9, "0").replace(/0+$/, "")}S` : seconds2 !== bigint0 && (time += `${seconds2}S`);
  let out = n < bigint0 ? "-P" : "P";
  return days2 !== bigint0 && (out += `${days2}D`), time !== "" && (out += `T${time}`), some2(out === "P" ? "PT0S" : out);
}, DURATION_ISO_REGEXP = /^([+-])?P(?!$)(?:(\d+)W)?(?:(\d+)D)?(?:T(?!$)(?:(\d+)(?:[.,](\d{1,9}))?H)?(?:(\d+)(?:[.,](\d{1,9}))?M)?(?:(\d+)(?:[.,](\d{1,9}))?S)?)?$/, parseIsoComponent = (whole, fraction, scale) => (whole === void 0 ? bigint0 : BigInt(whole) * scale) + (fraction === void 0 ? bigint0 : BigInt(fraction.padEnd(9, "0")) * (scale / bigint1e9)), fromIso = (input) => {
  let match7 = DURATION_ISO_REGEXP.exec(input);
  if (match7 === null)
    return none2();
  let [, sign2, w, d, h2, hf, m, mf, s, sf] = match7;
  if (hf !== void 0 && (m !== void 0 || s !== void 0) || mf !== void 0 && s !== void 0)
    return none2();
  let total = parseIsoComponent(w, void 0, bigintNanosPerWeek) + parseIsoComponent(d, void 0, bigintNanosPerDay) + parseIsoComponent(h2, hf, bigintNanosPerHour) + parseIsoComponent(m, mf, bigintNanosPerMinute) + parseIsoComponent(s, sf, bigint1e9), signed = sign2 === "-" ? -total : total, ms = Number(signed / bigint1e6);
  return some2(signed % bigint1e6 === bigint0 && Number.isSafeInteger(ms) ? millis(ms) : nanos(signed));
}, ReducerSum = /* @__PURE__ */ make2(sum, zero), CombinerMax = /* @__PURE__ */ max(Order), CombinerMin = /* @__PURE__ */ min(Order);

// ../../node_modules/effect/dist/Filter.js
var toPredicate = (self) => (input) => !isFailure2(self(input));
var has2 = (key5) => (input) => input.has(key5) ? succeed2(input) : fail2(input);
var compose = /* @__PURE__ */ dual(2, (left, right) => (input) => {
  let leftOut = left(input);
  return isFailure2(leftOut) ? leftOut : right(leftOut.success);
});

// ../../node_modules/effect/dist/Scheduler.js
var Scheduler_exports = {};
__export(Scheduler_exports, {
  MaxOpsBeforeYield: () => MaxOpsBeforeYield,
  MixedScheduler: () => MixedScheduler,
  PreventSchedulerYield: () => PreventSchedulerYield,
  Scheduler: () => Scheduler
});
var Scheduler = /* @__PURE__ */ Reference("effect/Scheduler", {
  fiberCached: !0,
  defaultValue: () => new MixedScheduler()
}), setMicrotask = (f) => {
  let cancelled = !1;
  return Promise.resolve().then(() => {
    cancelled || f();
  }), () => {
    cancelled = !0;
  };
}, setTimer = "setImmediate" in globalThis ? (f) => {
  let timer = globalThis.setImmediate(f);
  return () => globalThis.clearImmediate(timer);
} : (f) => {
  let timer = setTimeout(f, 0);
  return () => clearTimeout(timer);
}, setImmediate = (f) => {
  try {
    return setTimer(f);
  } catch {
    return setMicrotask(f);
  }
}, PriorityBuckets = class {
  buckets = [];
  scheduleTask(task, priority) {
    let buckets = this.buckets, len = buckets.length, bucket, index2 = 0;
    for (; index2 < len && !(buckets[index2][0] > priority); index2++)
      bucket = buckets[index2];
    bucket && bucket[0] === priority ? bucket[1].push(task) : index2 === len ? buckets.push([priority, [task]]) : buckets.splice(index2, 0, [priority, [task]]);
  }
  drain() {
    let buckets = this.buckets;
    return this.buckets = [], buckets;
  }
}, MixedScheduler = class {
  executionMode;
  setImmediate;
  constructor(executionMode = "async", setImmediateFn) {
    this.executionMode = executionMode, this.setImmediate = setImmediateFn ?? (executionMode === "sync" ? setMicrotask : setImmediate);
  }
  /**
   * Returns whether the fiber has reached its operation budget and should yield.
   *
   * **When to use**
   *
   * Use to decide whether a fiber should yield after consuming its current
   * operation budget.
   *
   * @since 2.0.0
   */
  shouldYield(fiber3) {
    return fiber3.currentOpCount >= fiber3.cache.maxOpsBeforeYield;
  }
  /**
   * Creates a dispatcher that schedules work through this scheduler.
   *
   * **When to use**
   *
   * Use when you need a standalone dispatcher from a scheduler instance, for
   * example in tests that enqueue tasks and then flush them deterministically.
   *
   * @since 4.0.0
   */
  makeDispatcher() {
    return new MixedSchedulerDispatcher(this.setImmediate);
  }
}, MixedSchedulerDispatcher = class {
  tasks = /* @__PURE__ */ new PriorityBuckets();
  running = void 0;
  setImmediate;
  constructor(setImmediateFn = setImmediate) {
    this.setImmediate = setImmediateFn;
  }
  /**
   * @since 2.0.0
   */
  scheduleTask(task, priority) {
    this.tasks.scheduleTask(task, priority), this.running === void 0 && (this.running = this.setImmediate(this.afterScheduled));
  }
  /**
   * @since 2.0.0
   */
  afterScheduled = () => {
    this.running = void 0, this.runTasks();
  };
  /**
   * @since 2.0.0
   */
  runTasks() {
    let buckets = this.tasks.drain();
    for (let i = 0; i < buckets.length; i++) {
      let toRun = buckets[i][1];
      for (let j = 0; j < toRun.length; j++)
        toRun[j]();
    }
  }
  /**
   * @since 2.0.0
   */
  flush() {
    for (; this.tasks.buckets.length > 0; )
      this.running !== void 0 && (this.running(), this.running = void 0), this.runTasks();
  }
}, MaxOpsBeforeYield = /* @__PURE__ */ Reference("effect/Scheduler/MaxOpsBeforeYield", {
  fiberCached: !0,
  defaultValue: () => 2048
}), PreventSchedulerYield = /* @__PURE__ */ Reference("effect/Scheduler/PreventSchedulerYield", {
  fiberCached: !0,
  defaultValue: () => !1
});

// ../../node_modules/effect/dist/Data.js
var Class3 = class extends Class {
  constructor(props) {
    super(), props && assignProperties(this, props);
  }
};
var Error3 = Error2, TaggedError2 = TaggedError;

// ../../node_modules/effect/dist/encoding/EncodingError.js
var EncodingErrorTypeId = "~effect/encoding/EncodingError", EncodingError = class extends (/* @__PURE__ */ TaggedError2("EncodingError")) {
  /**
   * Marks this value as an encoding or decoding error for runtime guards.
   *
   * **When to use**
   *
   * Use to identify `EncodingError` instances through `isEncodingError`.
   *
   * @since 4.0.0
   */
  [EncodingErrorTypeId] = EncodingErrorTypeId;
};

// ../../node_modules/effect/dist/encoding/Hex.js
var encode = (input) => hexEncodeUint8Array(typeof input == "string" ? encoder.encode(input) : input), random2 = (length2) => {
  switch (length2) {
    case 16:
      return random16();
    case 32:
      return random32();
    default: {
      let result3 = "";
      for (let i = length2 >>> 3; i > 0; i--)
        result3 += random8();
      return result3;
    }
  }
}, hexCharCodes = /* @__PURE__ */ Uint8Array.from("0123456789abcdef", (c) => c.charCodeAt(0)), randomWord = () => Math.random() * 4294967296 >>> 0, random8 = () => {
  let a = randomWord();
  return String.fromCharCode(hexCharCodes[a >>> 28], hexCharCodes[a >>> 24 & 15], hexCharCodes[a >>> 20 & 15], hexCharCodes[a >>> 16 & 15], hexCharCodes[a >>> 12 & 15], hexCharCodes[a >>> 8 & 15], hexCharCodes[a >>> 4 & 15], hexCharCodes[a & 15]);
}, random16 = () => {
  let a = randomWord(), b = randomWord();
  return String.fromCharCode(hexCharCodes[a >>> 28], hexCharCodes[a >>> 24 & 15], hexCharCodes[a >>> 20 & 15], hexCharCodes[a >>> 16 & 15], hexCharCodes[a >>> 12 & 15], hexCharCodes[a >>> 8 & 15], hexCharCodes[a >>> 4 & 15], hexCharCodes[a & 15], hexCharCodes[b >>> 28], hexCharCodes[b >>> 24 & 15], hexCharCodes[b >>> 20 & 15], hexCharCodes[b >>> 16 & 15], hexCharCodes[b >>> 12 & 15], hexCharCodes[b >>> 8 & 15], hexCharCodes[b >>> 4 & 15], hexCharCodes[b & 15]);
}, random32 = () => {
  let a = randomWord(), b = randomWord(), c = randomWord(), d = randomWord();
  return String.fromCharCode(hexCharCodes[a >>> 28], hexCharCodes[a >>> 24 & 15], hexCharCodes[a >>> 20 & 15], hexCharCodes[a >>> 16 & 15], hexCharCodes[a >>> 12 & 15], hexCharCodes[a >>> 8 & 15], hexCharCodes[a >>> 4 & 15], hexCharCodes[a & 15], hexCharCodes[b >>> 28], hexCharCodes[b >>> 24 & 15], hexCharCodes[b >>> 20 & 15], hexCharCodes[b >>> 16 & 15], hexCharCodes[b >>> 12 & 15], hexCharCodes[b >>> 8 & 15], hexCharCodes[b >>> 4 & 15], hexCharCodes[b & 15], hexCharCodes[c >>> 28], hexCharCodes[c >>> 24 & 15], hexCharCodes[c >>> 20 & 15], hexCharCodes[c >>> 16 & 15], hexCharCodes[c >>> 12 & 15], hexCharCodes[c >>> 8 & 15], hexCharCodes[c >>> 4 & 15], hexCharCodes[c & 15], hexCharCodes[d >>> 28], hexCharCodes[d >>> 24 & 15], hexCharCodes[d >>> 20 & 15], hexCharCodes[d >>> 16 & 15], hexCharCodes[d >>> 12 & 15], hexCharCodes[d >>> 8 & 15], hexCharCodes[d >>> 4 & 15], hexCharCodes[d & 15]);
}, decode = (str) => {
  let bytes2 = new TextEncoder().encode(str);
  if (bytes2.length % 2 !== 0)
    return fail2(new EncodingError({
      module: "Hex",
      kind: "Decode",
      input: str,
      message: `Length must be a multiple of 2, but is ${bytes2.length}`
    }));
  try {
    let length2 = bytes2.length / 2, result3 = new Uint8Array(length2);
    for (let i = 0; i < length2; i++) {
      let a = fromHexChar(bytes2[i * 2]), b = fromHexChar(bytes2[i * 2 + 1]);
      result3[i] = a << 4 | b;
    }
    return succeed2(result3);
  } catch (e) {
    return fail2(new EncodingError({
      module: "Hex",
      kind: "Decode",
      input: str,
      message: e instanceof Error ? e.message : "Invalid input"
    }));
  }
}, decodeString = (str) => map2(decode(str), (_) => decoder.decode(_)), encoder = /* @__PURE__ */ new TextEncoder(), decoder = /* @__PURE__ */ new TextDecoder(), byteToHex = /* @__PURE__ */ Array.from({
  length: 256
}, (_, i) => i.toString(16).padStart(2, "0")), hexEncodeUint8Array = (bytes2) => {
  let result3 = "";
  for (let i = 0; i < bytes2.length; i++)
    result3 += byteToHex[bytes2[i]];
  return result3;
}, fromHexChar = (byte) => {
  if (48 <= byte && byte <= 57)
    return byte - 48;
  if (97 <= byte && byte <= 102)
    return byte - 97 + 10;
  if (65 <= byte && byte <= 70)
    return byte - 65 + 10;
  throw new TypeError("Invalid input");
};

// ../../node_modules/effect/dist/Tracer.js
var ParentSpanKey = "effect/Tracer/ParentSpan", ParentSpan = class extends (/* @__PURE__ */ Service()(ParentSpanKey, {
  fiberCached: !0
})) {
}, make7 = (options) => options;
var DisablePropagation = /* @__PURE__ */ Reference("effect/Tracer/DisablePropagation", {
  defaultValue: constFalse
}), CurrentTraceLevel = /* @__PURE__ */ Reference("effect/Tracer/CurrentTraceLevel", {
  defaultValue: () => "Info"
}), MinimumTraceLevel = /* @__PURE__ */ Reference("effect/Tracer/MinimumTraceLevel", {
  defaultValue: () => "All"
}), TracerKey = "effect/Tracer", Tracer = /* @__PURE__ */ Reference(TracerKey, {
  fiberCached: !0,
  defaultValue: () => nativeTracer
}), nativeTracer = /* @__PURE__ */ make7({
  span: (options) => new NativeSpan(options)
}), NativeSpan = class {
  _tag = "Span";
  sampled;
  name;
  parent;
  annotations;
  links;
  startTime;
  kind;
  status;
  _traceId = void 0;
  _spanId = void 0;
  _attributes = void 0;
  _events = void 0;
  constructor(options) {
    this.name = options.name, this.parent = options.parent, this.annotations = options.annotations, this.links = options.links, this.startTime = options.startTime, this.kind = options.kind, this.sampled = options.sampled, this.status = {
      _tag: "Started",
      startTime: options.startTime
    };
  }
  get traceId() {
    return this._traceId ??= getOrUndefined(this.parent)?.traceId ?? random2(32);
  }
  get spanId() {
    return this._spanId ??= random2(16);
  }
  get attributes() {
    return this._attributes ??= /* @__PURE__ */ new Map();
  }
  get events() {
    return this._events ??= [];
  }
  end(endTime, exit3) {
    this.status._tag !== "Ended" && (this.status = {
      _tag: "Ended",
      endTime,
      exit: exit3,
      startTime: this.status.startTime
    });
  }
  attribute(key5, value3) {
    this.status._tag !== "Ended" && this.attributes.set(key5, value3);
  }
  event(name, startTime, attributes) {
    this.status._tag !== "Ended" && this.events.push([name, startTime, attributes ?? {}]);
  }
  addLinks(links) {
    this.status._tag !== "Ended" && this.links.push(...links);
  }
};

// ../../node_modules/effect/dist/internal/metric.js
var FiberRuntimeMetricsKey = "effect/Metric/FiberRuntimeMetrics";

// ../../node_modules/effect/dist/internal/references.js
var CurrentErrorReporters = /* @__PURE__ */ Reference("effect/ErrorReporter/CurrentErrorReporters", {
  defaultValue: () => /* @__PURE__ */ new Set()
}), CurrentStackFrame = /* @__PURE__ */ Reference("effect/References/CurrentStackFrame", {
  fiberCached: !0,
  defaultValue: constUndefined
}), TracerEnabled = /* @__PURE__ */ Reference("effect/References/TracerEnabled", {
  fiberCached: !0,
  defaultValue: constTrue
}), TracerTimingEnabled = /* @__PURE__ */ Reference("effect/References/TracerTimingEnabled", {
  defaultValue: constTrue
}), TracerSpanAnnotations = /* @__PURE__ */ Reference("effect/References/TracerSpanAnnotations", {
  defaultValue: () => ({})
}), TracerSpanLinks = /* @__PURE__ */ Reference("effect/References/TracerSpanLinks", {
  defaultValue: () => []
}), CurrentLogAnnotations = /* @__PURE__ */ Reference("effect/References/CurrentLogAnnotations", {
  defaultValue: () => ({})
}), CurrentLogLevel = /* @__PURE__ */ Reference("effect/References/CurrentLogLevel", {
  fiberCached: !0,
  defaultValue: () => "Info"
}), MinimumLogLevel = /* @__PURE__ */ Reference("effect/References/MinimumLogLevel", {
  fiberCached: !0,
  defaultValue: () => "Info"
}), UnhandledLogLevel = /* @__PURE__ */ Reference("effect/References/UnhandledLogLevel", {
  defaultValue: () => "Error"
}), CurrentLogSpans = /* @__PURE__ */ Reference("effect/References/CurrentLogSpans", {
  defaultValue: () => []
});

// ../../node_modules/effect/dist/internal/tracer.js
var addSpanStackTrace = (options) => {
  if (options?.captureStackTrace === !1)
    return options;
  if (options?.captureStackTrace !== void 0 && typeof options.captureStackTrace != "boolean")
    return options;
  let limit = getStackTraceLimit();
  if (limit === 0 && options?.captureStackTrace !== !0)
    return {
      ...options,
      captureStackTrace: !1
    };
  setStackTraceLimit(3);
  let traceError = new Error();
  return setStackTraceLimit(limit), {
    ...options,
    captureStackTrace: spanCleaner(() => traceError.stack)
  };
}, makeStackCleaner = (line) => (stack) => {
  let cache2;
  return () => {
    if (cache2 !== void 0) return cache2;
    let trace = stack();
    if (!trace) return;
    let lines = trace.split(`
`);
    if (lines[line] !== void 0)
      return cache2 = lines[line].trim(), cache2;
  };
}, spanCleaner = /* @__PURE__ */ makeStackCleaner(3);

// ../../node_modules/effect/dist/internal/effect.js
var Interrupt = class extends ReasonBase {
  constructor(fiberId3, annotations = constEmptyAnnotations) {
    super("Interrupt", annotations, "Interrupted"), this.fiberId = fiberId3;
  }
  toString() {
    return `Interrupt(${this.fiberId})`;
  }
  toJSON() {
    return {
      _tag: "Interrupt",
      fiberId: this.fiberId
    };
  }
  [symbol2](that) {
    return isInterruptReason(that) && this.fiberId === that.fiberId && this.annotations === that.annotations;
  }
  [symbol]() {
    return string(`${this._tag}:${this.fiberId}`);
  }
}, makeInterruptReason = (fiberId3) => new Interrupt(fiberId3), causeInterrupt = (fiberId3) => new CauseImpl([new Interrupt(fiberId3)]), hasFails = (self) => self.reasons.some(isFailReason);
var findError = (self) => {
  for (let i = 0; i < self.reasons.length; i++) {
    let reason = self.reasons[i];
    if (reason._tag === "Fail")
      return succeed2(reason.error);
  }
  return fail2(self);
};
var hasDies = (self) => self.reasons.some(isDieReason), causeElectDefects = (self) => hasDies(self) && hasFails(self) ? causeFromReasons(self.reasons.map((reason) => reason._tag === "Fail" && !isDone(reason.error) ? new Die(reason.error, reason.annotations) : reason)) : self, findRecoverableError = (self) => hasDies(self) ? fail2(causeElectDefects(self)) : findError(self);
var findDefect = (self) => {
  let reason = self.reasons.find(isDieReason);
  return reason ? succeed2(reason.defect) : fail2(self);
}, hasInterrupts = (self) => self.reasons.some(isInterruptReason);
var causeFilterInterruptors = (self) => {
  let interruptors;
  for (let i = 0; i < self.reasons.length; i++) {
    let f = self.reasons[i];
    f._tag === "Interrupt" && (interruptors ??= /* @__PURE__ */ new Set(), f.fiberId !== void 0 && interruptors.add(f.fiberId));
  }
  return interruptors ? succeed2(interruptors) : fail2(self);
};
var hasInterruptsOnly = (self) => self.reasons.length > 0 && self.reasons.every(isInterruptReason);
var causeMap = /* @__PURE__ */ dual(2, (self, f) => {
  let hasFail = !1, failures = self.reasons.map((failure) => isFailReason(failure) ? (hasFail = !0, new Fail(f(failure.error), failure.annotations)) : failure);
  return hasFail ? causeFromReasons(failures) : self;
}), causeSquash = (self) => {
  let die4;
  for (let reason of self.reasons) {
    if (reason._tag === "Fail") return reason.error;
    reason._tag === "Die" && (die4 ??= reason);
  }
  return die4 !== void 0 ? die4.defect : self.reasons.length > 0 ? new globalThis.Error("All fibers interrupted without error") : new globalThis.Error("Empty cause");
}, causePrettyErrors = (self, options) => {
  let errors = [], interrupts = [];
  if (self.reasons.length === 0) return errors;
  let prevStackLimit = getStackTraceLimit();
  prevStackLimit !== 0 && setStackTraceLimit(1);
  try {
    for (let failure of self.reasons) {
      if (failure._tag === "Interrupt") {
        interrupts.push(failure);
        continue;
      }
      errors.push(causePrettyError(failure._tag === "Die" ? failure.defect : failure.error, failure.annotations, options));
    }
    if (errors.length === 0) {
      let cause = new Error("The fiber was interrupted by:");
      cause.name = "InterruptCause", cause.stack = interruptCauseStack(cause, interrupts);
      let error = new globalThis.Error("All fibers interrupted without error", {
        cause
      });
      error.name = "InterruptError", error.stack = `${error.name}: ${error.message}`, errors.push(causePrettyError(error, interrupts[0].annotations, options));
    }
  } finally {
    prevStackLimit !== 0 && setStackTraceLimit(prevStackLimit);
  }
  return errors;
}, causePrettyError = (original, annotations, options, seen = /* @__PURE__ */ new Set()) => {
  let kind = typeof original, error;
  if (original && kind === "object") {
    seen.add(original);
    let cause = original.cause;
    if (error = new globalThis.Error(causePrettyMessage(original), {
      cause: cause !== void 0 && !seen.has(cause) ? causePrettyError(cause, void 0, void 0, seen) : void 0
    }), typeof original.name == "string" && (error.name = original.name), typeof original.stack == "string")
      error.stack = cleanErrorStack(original.stack, error, annotations);
    else {
      let stack = `${error.name}: ${error.message}`;
      error.stack = annotations ? addStackAnnotations(stack, annotations) : stack;
    }
    options?.includeCauseInStack && (error.stack = renderPrettyError(error));
    for (let key5 of Object.keys(original))
      key5 in error || (error[key5] = original[key5]);
  } else {
    error = new globalThis.Error(original ? kind === "string" ? original : formatJson(original) : `Unknown error: ${original}`);
    let stack = `${error.name}: ${error.message}`;
    error.stack = annotations ? addStackAnnotations(stack, annotations) : stack;
  }
  return error;
}, causePrettyMessage = (u) => {
  if (typeof u.message == "string")
    return u.message;
  if (typeof u.toString == "function" && u.toString !== Object.prototype.toString && u.toString !== Array.prototype.toString)
    try {
      return u.toString();
    } catch {
    }
  return formatJson(u);
}, locationRegExp = /\((.*)\)/g, cleanErrorStack = (stack, error, annotations) => {
  let message = `${error.name}: ${error.message}`, lines = (stack.startsWith(message) ? stack.slice(message.length) : stack).split(`
`), out = [message];
  for (let i = 1; i < lines.length && !/Generator\.next|~effect\/(?:Effect|Utils)/.test(lines[i]); i++)
    out.push(lines[i]);
  return annotations ? addStackAnnotations(out.join(`
`), annotations) : out.join(`
`);
}, addStackAnnotations = (stack, annotations) => {
  let frame = annotations?.get(StackTraceKey.key);
  return frame && (stack = `${stack}
${currentStackTrace(frame)}`), stack;
}, interruptCauseStack = (error, interrupts) => {
  let out = [`${error.name}: ${error.message}`];
  for (let current of interrupts) {
    let fiberId3 = current.fiberId !== void 0 ? `#${current.fiberId}` : "unknown", frame = current.annotations.get(InterruptorStackTrace.key);
    out.push(`    at fiber (${fiberId3})`), frame && out.push(currentStackTrace(frame));
  }
  return out.join(`
`);
}, currentStackTrace = (frame) => {
  let out = [], current = frame, i = 0;
  for (; current && i < 10; ) {
    let stack = current.stack();
    if (stack) {
      let locationMatchAll = stack.matchAll(locationRegExp), match7 = !1;
      for (let [, location] of locationMatchAll)
        match7 = !0, out.push(`    at ${current.name} (${location})`);
      match7 || out.push(`    at ${current.name} (${stack.replace(/^at /, "")})`);
    } else
      out.push(`    at ${current.name}`);
    current = current.parent, i++;
  }
  return out.join(`
`);
}, causePretty = (cause) => causePrettyErrors(cause).map(renderPrettyError).join(`
`), renderPrettyError = (e) => e.cause ? `${e.stack} {
${renderErrorCause(e.cause, "  ")}
}` : e.stack, renderErrorCause = (cause, prefix) => {
  let lines = cause.stack.split(`
`), stack = `${prefix}[cause]: ${lines[0]}`;
  for (let i = 1, len = lines.length; i < len; i++)
    stack += `
${prefix}${lines[i]}`;
  return cause.cause && (stack += ` {
${renderErrorCause(cause.cause, `${prefix}  `)}
${prefix}}`), stack;
}, FiberTypeId = "~effect/Fiber", fiberVariance = {
  _A: identity,
  _E: identity
}, fiberIdStore = {
  id: 0
}, AsyncResource = /* @__PURE__ */ (() => {
  try {
    return globalThis.process?.getBuiltinModule?.("node:async_hooks")?.AsyncResource;
  } catch {
    return;
  }
})(), captureAsyncContext = () => AsyncResource === void 0 ? void 0 : new AsyncResource("effect/Fiber"), getCurrentFiber = () => globalThis[currentFiberTypeId], FiberImpl = class {
  constructor(context3, interruptible3 = !0) {
    this.setContext(context3), this.id = ++fiberIdStore.id, this.currentOpCount = 0, this.interruptible = interruptible3, this._stack = [], this._observers = void 0, this._exit = void 0, this._children = void 0, this._interruptedCause = void 0, this._yielded = void 0, this._running = !1, this._deferredInterrupt = !1, this._parent = void 0, this._asyncContext = void 0, this.cache.runtimeMetrics?.recordFiberStart(this.context);
  }
  get [FiberTypeId]() {
    return fiberVariance;
  }
  get currentDispatcher() {
    return this._dispatcher ??= this.cache.scheduler.makeDispatcher();
  }
  getRef(ref) {
    return get(this.context, ref);
  }
  addObserver(cb) {
    return this._exit ? (cb(this._exit), constVoid) : (this._observers === void 0 ? this._observers = [cb] : this._observers.push(cb), () => this.removeObserver(cb));
  }
  removeObserver(cb) {
    if (this._exit || this._observers === void 0) return;
    let index2 = this._observers.indexOf(cb);
    index2 >= 0 && this._observers.splice(index2, 1);
  }
  interruptUnsafe(fiberId3, annotations) {
    if (this._exit)
      return;
    let cause = causeInterrupt(fiberId3);
    this.cache.stackFrame && (cause = causeAnnotate(cause, make5(StackTraceKey, this.cache.stackFrame))), annotations && (cause = causeAnnotate(cause, annotations)), this._interruptedCause = this._interruptedCause ? causeAddInterrupts(this._interruptedCause, cause) : cause, this.interruptible && (this._running ? this._deferredInterrupt = !0 : this.evaluate(failCause(this._interruptedCause)));
  }
  pollUnsafe() {
    return this._exit;
  }
  evaluate(effect2) {
    if (this._exit)
      return;
    if (this._asyncContext !== void 0) {
      let asyncContext = this._asyncContext;
      this._asyncContext = void 0;
      try {
        return asyncContext.runInAsyncScope(this.evaluate, this, effect2);
      } finally {
        asyncContext.emitDestroy();
      }
    } else if (this._yielded !== void 0) {
      let yielded = this._yielded;
      this._yielded = void 0, yielded();
    }
    let exit3 = this.runLoop(effect2);
    if (exit3 === Yield) {
      this._asyncContext = captureAsyncContext();
      return;
    }
    let interruptChildren = fiberMiddleware.interruptChildren && fiberMiddleware.interruptChildren(this);
    if (interruptChildren !== void 0)
      return this.evaluate(flatMap3(interruptChildren, () => exit3));
    if (this._exit = exit3, this.cache.runtimeMetrics?.recordFiberEnd(this.context, this._exit), this._parent && (this._parent._children?.delete(this), this._parent = void 0), this._observers !== void 0) {
      let observers = this._observers;
      this._observers = void 0;
      for (let i = 0; i < observers.length; i++)
        observers[i](exit3);
    }
    this._stack.length = 0, this._children = void 0, this.context = empty();
  }
  runLoop(effect2) {
    let prevFiber = globalThis[currentFiberTypeId];
    globalThis[currentFiberTypeId] = this;
    let prevRunning = this._running;
    this._running = !0;
    let yielding = !1, current = effect2;
    this.currentOpCount = 0;
    try {
      for (; ; )
        try {
          this._deferredInterrupt && (this._deferredInterrupt = !1, current = failCause(this._interruptedCause)), this.currentOpCount++;
          let cache2 = this.cache;
          if (!yielding && !cache2.preventYield && cache2.scheduler.shouldYield(this)) {
            yielding = !0;
            let prev = current;
            current = flatMap3(yieldNow, () => prev);
          }
          if (current = cache2.tracerContext ? cache2.tracerContext(current, this) : current[evaluate](this), current === Yield) {
            let yielded = this._yielded;
            if (ExitTypeId in yielded)
              return this._deferredInterrupt = !1, this._yielded = void 0, yielded;
            if (this._deferredInterrupt) {
              this._yielded = void 0, yielded();
              continue;
            }
            return Yield;
          }
        } catch (error) {
          if (!hasProperty(current, evaluate))
            return exitDie(`Fiber.runLoop: Not a valid effect: ${String(current)}`);
          current = exitDie(error);
        }
    } finally {
      this._running = prevRunning, globalThis[currentFiberTypeId] = prevFiber;
    }
  }
  getCont(symbol4) {
    if (this._deferredInterrupt)
      return this._deferredInterrupt = !1, deferredInterruptCont;
    for (; ; ) {
      let op = this._stack.pop();
      if (!op) return;
      let all4 = op[contAll];
      if (all4 !== void 0) {
        let cont = all4.call(op, this);
        if (cont)
          return cont[symbol4] = cont, cont;
      }
      if (op[symbol4]) return op;
    }
  }
  // Passes a success value straight to the next continuation instead of
  // returning an Exit for the run loop to unwrap. Each call counts as an
  // operation, and every `maxInlineSteps`th call returns an Exit instead, so
  // continuations calling continuations never nest deeper than that.
  succeedWith(value3) {
    if ((++this.currentOpCount & maxInlineSteps - 1) === 0)
      return exitSucceed(value3);
    let cont = this.getCont(contA);
    return cont ? cont[contA](value3, this) : this.yieldWith(exitSucceed(value3));
  }
  yieldWith(value3) {
    return this._yielded = value3, Yield;
  }
  children() {
    return this._children ??= /* @__PURE__ */ new Set();
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
  setContext(context3) {
    let previous = this.context;
    if (this.context = context3, previous !== void 0 && hasSameCache(previous, context3)) return;
    let root = context3.cacheRoot, cache2 = root._fiberCache ??= makeFiberContextCache(context3);
    this.cache?.scheduler !== cache2.scheduler && (this._dispatcher = void 0), this.cache = cache2;
  }
  get currentSpanLocal() {
    let span2 = this.cache.span;
    return span2?._tag === "Span" ? span2 : void 0;
  }
}, makeFiberContextCache = (context3) => {
  let currentTracer = getOrUndefinedUnsafe(context3, TracerKey);
  return {
    scheduler: get(context3, Scheduler),
    tracer: currentTracer,
    tracerContext: currentTracer ? currentTracer.context : void 0,
    tracerEnabled: get(context3, TracerEnabled),
    span: getOrUndefinedUnsafe(context3, ParentSpanKey),
    logLevel: get(context3, CurrentLogLevel),
    minimumLogLevel: get(context3, MinimumLogLevel),
    stackFrame: get(context3, CurrentStackFrame),
    runtimeMetrics: getOrUndefinedUnsafe(context3, FiberRuntimeMetricsKey),
    maxOpsBeforeYield: get(context3, MaxOpsBeforeYield),
    preventYield: get(context3, PreventSchedulerYield)
  };
}, deferredInterruptCont = {
  [contA](_value, fiber3) {
    return failCause(fiber3._interruptedCause);
  },
  [contE](_cause, fiber3) {
    return failCause(fiber3._interruptedCause);
  }
}, maxInlineSteps = 32, fiberMiddleware = {
  interruptChildren: void 0
}, fiberStackAnnotations = (fiber3) => {
  if (!fiber3.cache.stackFrame) return;
  let annotations = /* @__PURE__ */ new Map();
  return annotations.set(InterruptorStackTrace.key, fiber3.cache.stackFrame), makeUnsafe(annotations);
}, fiberInterruptChildren = (fiber3) => {
  if (!(fiber3._children === void 0 || fiber3._children.size === 0))
    return fiberInterruptAll(fiber3._children);
}, fiberAwait = (self) => {
  let impl = self;
  return impl._exit ? succeed3(impl._exit) : callback((resume) => impl._exit ? resume(succeed3(impl._exit)) : sync(self.addObserver((exit3) => resume(succeed3(exit3)))));
}, fiberAwaitAll = (self) => callback((resume) => {
  let iter = self[Symbol.iterator](), exits = [], cancel;
  function loop() {
    let result3 = iter.next();
    for (; !result3.done; ) {
      if (result3.value._exit) {
        exits.push(result3.value._exit), result3 = iter.next();
        continue;
      }
      cancel = result3.value.addObserver((exit3) => {
        exits.push(exit3), loop();
      });
      return;
    }
    resume(succeed3(exits));
  }
  return loop(), sync(() => cancel?.());
}), fiberJoin = (self) => {
  let impl = self;
  return impl._exit ? impl._exit : callback((resume) => impl._exit ? resume(impl._exit) : sync(self.addObserver(resume)));
}, fiberJoinAll = (self) => callback((resume) => {
  let fibers = Array.from(self);
  if (fibers.length === 0) return resume(succeed3(empty3()));
  let out = new Array(fibers.length), observers = empty3(), removeObservers = () => {
    for (let i = 0; i < observers.length; i++)
      fibers[i].removeObserver(observers[i]);
  }, done4 = 0, failed = !1;
  for (let i = 0; i < fibers.length && !failed; i++) {
    let observer = (exit3) => {
      if (done4++, exit3._tag === "Failure")
        return failed = !0, removeObservers(), resume(exit3);
      out[i] = exit3.value, done4 === fibers.length && resume(succeed3(out));
    };
    observers.push(observer), fibers[i].addObserver(observer);
  }
  return sync(() => {
    failed = !0, removeObservers();
  });
}), fiberInterrupt = (self) => withFiber((fiber3) => fiberInterruptAs(self, fiber3.id)), fiberInterruptAs = /* @__PURE__ */ dual((args2) => hasProperty(args2[0], FiberTypeId), (self, fiberId3, annotations) => withFiber((parent) => {
  let ann = fiberStackAnnotations(parent);
  return ann = ann && annotations ? merge(ann, annotations) : ann ?? annotations, self.interruptUnsafe(fiberId3, ann), asVoid(fiberAwait(self));
})), fiberInterruptAll = (fibers) => withFiber((parent) => {
  let annotations = fiberStackAnnotations(parent), fiberArr = empty3();
  for (let fiber3 of fibers)
    fiber3.interruptUnsafe(parent.id, annotations), fiberArr.push(fiber3);
  return asVoid(fiberAwaitAll(fiberArr));
}), fiberInterruptAllAs = /* @__PURE__ */ dual(2, (fibers, fiberId3) => withFiber((parent) => {
  let annotations = fiberStackAnnotations(parent), fiberArr = empty3();
  for (let fiber3 of fibers)
    fiber3.interruptUnsafe(fiberId3, annotations), fiberArr.push(fiber3);
  return asVoid(fiberAwaitAll(fiberArr));
})), succeed3 = exitSucceed, failCause = exitFailCause, fail3 = exitFail, sync = /* @__PURE__ */ makePrimitive({
  op: "Sync",
  [evaluate](fiber3) {
    let thunk = this[args], value3 = thunk(), cont = fiber3.getCont(contA);
    return cont ? cont[contA](value3, fiber3) : fiber3.yieldWith(exitSucceed(value3));
  }
}), suspend = /* @__PURE__ */ makePrimitive({
  op: "Suspend",
  [evaluate](_fiber) {
    let thunk = this[args];
    return thunk();
  }
}), fromOption3 = /* @__PURE__ */ dual((args2) => args2.length >= 2 || isOption2(args2[0]), (option3, onNone) => isNone2(option3) ? onNone ? failSync(onNone) : fail3(new NoSuchElementError("Effect.fromOption: Option.none")) : succeed3(option3.value)), fromResult = /* @__PURE__ */ match2({
  onFailure: fail3,
  onSuccess: succeed3
}), fromNullishOr2 = (value3) => value3 == null ? fail3(new NoSuchElementError()) : succeed3(value3), yieldNowWith = /* @__PURE__ */ makePrimitive({
  op: "Yield",
  [evaluate](fiber3) {
    let resumed = !1;
    return fiber3.currentDispatcher.scheduleTask(() => {
      resumed || fiber3.evaluate(exitVoid);
    }, this[args] ?? 0), fiber3.yieldWith(() => {
      resumed = !0;
    });
  }
}), yieldNow = /* @__PURE__ */ yieldNowWith(0), succeedSome = (a) => succeed3(some2(a)), succeedNone = /* @__PURE__ */ succeed3(/* @__PURE__ */ none2()), transposeOption = (self) => isNone2(self) ? succeedNone : map5(self.value, some2), failCauseSync = (evaluate2) => suspend(() => failCause(evaluate2())), die = (defect) => exitDie(defect), failSync = (error) => suspend(() => fail3(error())), void_ = /* @__PURE__ */ succeed3(void 0);
var try_2 = (options) => {
  let evaluate2 = typeof options == "function" ? options : options.try, catcher = typeof options == "function" ? (cause) => new UnknownError(cause, "An error occurred in Effect.try") : options.catch;
  return suspend(() => {
    try {
      return succeed3(evaluate2());
    } catch (err) {
      return fail3(catcher(err));
    }
  });
};
var promise = (evaluate2) => callbackOptions(function(resume, signal) {
  evaluate2(signal).then((a) => resume(succeed3(a)), (e) => resume(die(e)));
}, evaluate2.length !== 0), tryPromise = (options) => {
  let f = typeof options == "function" ? options : options.try, catcher = typeof options == "function" ? (cause) => new UnknownError(cause, "An error occurred in Effect.tryPromise") : options.catch;
  return callbackOptions(function(resume, signal) {
    let failWithCatch = (cause) => suspend(() => {
      try {
        return fail3(internalCall(() => catcher(cause)));
      } catch (err) {
        return die(err);
      }
    });
    try {
      f(signal).then((a) => resume(succeed3(a)), (e) => resume(failWithCatch(e)));
    } catch (err) {
      resume(failWithCatch(err));
    }
  }, f.length !== 0);
}, withFiberId = (f) => withFiber((fiber3) => f(fiber3.id)), fiber = /* @__PURE__ */ withFiber(succeed3), fiberId = /* @__PURE__ */ withFiberId(succeed3), callbackOptions = /* @__PURE__ */ (function() {
  let Proto9 = /* @__PURE__ */ makePrimitiveProto({
    op: "Async",
    [evaluate](fiber3) {
      let resumed = !1, yielded = !1, controller = this.withSignal ? new AbortController() : void 0, onCancel = this.register.call(fiber3.cache.scheduler, (effect2) => {
        resumed || (resumed = !0, yielded ? fiber3.evaluate(effect2) : yielded = effect2);
      }, controller?.signal);
      return yielded !== !1 ? yielded : (yielded = !0, fiber3.yieldWith(() => {
        resumed = !0;
      }), controller === void 0 && onCancel === void 0 ? Yield : (fiber3._stack.push(asyncFinalizer(() => (resumed = !0, controller?.abort(), onCancel ?? exitVoid))), Yield));
    }
  }), AsyncImpl = function(register2, withSignal) {
    this.register = register2, this.withSignal = withSignal;
  };
  return AsyncImpl.prototype = Proto9, function(register2, withSignal) {
    return new AsyncImpl(register2, withSignal);
  };
})(), asyncFinalizer = /* @__PURE__ */ makePrimitive({
  op: "AsyncFinalizer",
  [contAll](fiber3) {
    fiber3.interruptible && (fiber3.interruptible = !1, fiber3._stack.push(setInterruptibleTrue));
  },
  [contE](cause, _fiber) {
    return hasInterrupts(cause) ? flatMap3(combineFinalizerCause(exitFailCause(cause), this[args]()), () => failCause(cause)) : failCause(cause);
  }
}), callback = (register2) => callbackOptions(register2, register2.length >= 2), never = /* @__PURE__ */ callback(constVoid), gen = (...args2) => {
  if (args2.length === 1) {
    let body2 = args2[0];
    return suspend(() => fromIteratorUnsafe(body2()));
  }
  let [options, body] = args2;
  return suspend(() => fromIteratorUnsafe(body.call(options.self)));
}, fnBody = (bodyOrOptions, pipeables) => typeof bodyOrOptions == "function" ? bodyOrOptions : pipeables.shift().bind(bodyOrOptions.self), fnUntraced = (bodyOrOptions, ...pipeables) => {
  let body = fnBody(bodyOrOptions, pipeables), fn3 = pipeables.length === 0 ? function() {
    return suspend(() => fromIteratorUnsafe(body.apply(this, arguments)));
  } : function() {
    let effect2 = suspend(() => fromIteratorUnsafe(body.apply(this, arguments)));
    for (let i = 0; i < pipeables.length; i++)
      effect2 = pipeables[i](effect2, ...arguments);
    return effect2;
  };
  return defineFunctionLength(body.length, fn3);
}, defineFunctionLength = (length2, fn3) => Object.defineProperty(fn3, "length", {
  value: length2,
  configurable: !0
}), fnStackCleaner = /* @__PURE__ */ makeStackCleaner(2), fn = function() {
  let nameFirst = typeof arguments[0] == "string", name = nameFirst ? arguments[0] : "Effect.fn", spanOptions = nameFirst ? arguments[1] : void 0, prevLimit = getStackTraceLimit(), defError;
  return prevLimit !== 0 && (setStackTraceLimit(2), defError = new globalThis.Error(), setStackTraceLimit(prevLimit)), nameFirst ? (body, ...pipeables) => makeFn(name, body, defError, pipeables, nameFirst, spanOptions) : makeFn(name, arguments[0], defError, Array.prototype.slice.call(arguments, 1), nameFirst, spanOptions);
}, makeFn = (name, bodyOrOptions, defError, pipeables, addSpan, spanOptions) => {
  let body = fnBody(bodyOrOptions, pipeables), definitionName = `${name} (definition)`, definitionStack = defError ? fnStackCleaner(() => defError.stack) : constUndefined, makeCallFrame = (callError) => (prev) => ({
    name,
    stack: callError ? fnStackCleaner(() => callError.stack) : constUndefined,
    parent: {
      name: definitionName,
      stack: definitionStack,
      parent: prev
    }
  });
  return defineFunctionLength(body.length, function(...args2) {
    let result3 = suspend(() => {
      let iter = body.apply(this, arguments);
      return isEffect(iter) ? iter : fromIteratorUnsafe(iter);
    });
    for (let i = 0; i < pipeables.length; i++)
      result3 = pipeables[i](result3, ...args2);
    if (!isEffect(result3))
      return result3;
    let prevLimit = getStackTraceLimit(), callError;
    return prevLimit !== 0 && (setStackTraceLimit(2), callError = new globalThis.Error(), setStackTraceLimit(prevLimit)), updateService(addSpan ? useSpan(name, spanOptions, (span2) => provideParentSpan(result3, span2)) : result3, CurrentStackFrame, makeCallFrame(callError));
  });
}, fnUntracedEager = (bodyOrOptions, ...pipeables) => {
  let body = fnBody(bodyOrOptions, pipeables);
  return defineFunctionLength(body.length, pipeables.length === 0 ? function() {
    return fromIteratorEagerUnsafe(() => body.apply(this, arguments));
  } : function() {
    let effect2 = fromIteratorEagerUnsafe(() => body.apply(this, arguments));
    for (let pipeable of pipeables)
      effect2 = pipeable(effect2, ...arguments);
    return effect2;
  });
}, fromIteratorEagerUnsafe = (evaluate2) => {
  try {
    let iterator = evaluate2(), value3;
    for (; ; ) {
      let state = iterator.next(value3);
      if (state.done)
        return succeed3(state.value);
      let primitive = state.value;
      if (primitive && primitive._tag === "Success") {
        value3 = primitive.value;
        continue;
      } else {
        if (primitive && primitive._tag === "Failure")
          return state.value;
        {
          let isFirstExecution = !0;
          return suspend(() => isFirstExecution ? (isFirstExecution = !1, flatMap3(state.value, (value4) => fromIteratorUnsafe(iterator, value4))) : suspend(() => fromIteratorUnsafe(evaluate2())));
        }
      }
    }
  } catch (error) {
    return die(error);
  }
}, fromIteratorUnsafe = /* @__PURE__ */ (function() {
  let Proto9 = /* @__PURE__ */ makePrimitiveProto({
    op: "Iterator",
    [contA](value3, fiber3) {
      let iter = this.iterator;
      for (; ; ) {
        let state = iter.next(value3);
        if (state.done) return succeed3(state.value);
        if (effectIsExit(state.value)) {
          if (state.value._tag === "Failure")
            return state.value;
        } else return fiber3._stack.push(this), state.value;
        value3 = state.value.value;
      }
    },
    [evaluate](fiber3) {
      return this[contA](this.initial, fiber3);
    }
  }), IteratorImpl = function(iterator, initial) {
    this.iterator = iterator, this.initial = initial;
  };
  return IteratorImpl.prototype = Proto9, function(iterator, initial) {
    return new IteratorImpl(iterator, initial);
  };
})(), as = /* @__PURE__ */ dual(2, (self, value3) => new ContImpl(self, returnPayload, succeed3(value3))), evaluateCont = function(fiber3) {
  return fiber3._stack.push(this), this[args];
}, OnSuccessProto = /* @__PURE__ */ makePrimitiveProto({
  op: "OnSuccess",
  [evaluate]: evaluateCont
}), ContImpl = function(self, cont, payload) {
  this[args] = self, this[contA] = cont, this.payload = payload;
};
ContImpl.prototype = OnSuccessProto;
var returnPayload = function() {
  return this.payload;
}, succeedPayload = function(_value, fiber3) {
  return fiber3.succeedWith(this.payload);
}, continuationMarksStack = /* @__PURE__ */ (() => {
  let limit = /* @__PURE__ */ getStackTraceLimit();
  if (limit === 0) return !1;
  let marker = "~effect/Effect/stackProbe", probe = {
    [marker]: function() {
      return new Error();
    }
  };
  setStackTraceLimit(1);
  let error = /* @__PURE__ */ probe[marker]();
  return setStackTraceLimit(limit), error.stack?.includes("[as " + marker + "]") === !0;
})(), mapCont = function(value3, fiber3) {
  let f = this.payload;
  return fiber3.succeedWith(continuationMarksStack ? f(value3) : internalCall(() => f(value3)));
}, andThenCont = function(value3) {
  let f = this.payload;
  return f(value3);
}, tapCont = function(value3) {
  let f = this.payload;
  return new ContImpl(f(value3), succeedPayload, value3);
}, tapEffectCont = function(value3) {
  return new ContImpl(this.payload, succeedPayload, value3);
}, asSome = (self) => map5(self, some2), flip = (self) => matchEffect(self, {
  onFailure: succeed3,
  onSuccess: fail3
}), andThen = /* @__PURE__ */ dual(2, (self, f) => new ContImpl(self, isEffect(f) ? returnPayload : andThenCont, f)), tap = /* @__PURE__ */ dual(2, (self, f) => new ContImpl(self, isEffect(f) ? tapEffectCont : tapCont, f)), asVoid = (self) => new ContImpl(self, returnPayload, exitVoid), sandbox = (self) => catchCause(self, fail3), raceAll = (all4, options) => withFiber((parent) => {
  let fibers = /* @__PURE__ */ new Set();
  return onExitUnsafe(parent, () => fibers.size === 0 ? void 0 : fiberInterruptAll(fibers)), callback((resume) => {
    let effects = fromIterable(all4), len = effects.length, doneCount = 0, done4 = !1, failures = [], onExit3 = (exit3, fiber3, i) => {
      if (doneCount++, exit3._tag === "Failure") {
        failures.push(...exit3.cause.reasons), doneCount >= len && resume(failCause(causeElectDefects(causeFromReasons(failures))));
        return;
      }
      let isWinner = !done4;
      done4 = !0, resume(exit3), isWinner && options?.onWinner && options.onWinner({
        fiber: fiber3,
        index: i,
        parentFiber: parent
      });
    };
    for (let i = 0; i < len; i++) {
      let fiber3 = forkUnsafe(parent, effects[i], !0, !0, !1);
      if (fibers.add(fiber3), fiber3.addObserver((exit3) => {
        fibers.delete(fiber3), onExit3(exit3, fiber3, i);
      }), done4) break;
    }
  });
}), raceAllFirst = (all4, options) => withFiber((parent) => {
  let fibers = /* @__PURE__ */ new Set();
  return onExitUnsafe(parent, () => fibers.size === 0 ? void 0 : fiberInterruptAll(fibers)), callback((resume) => {
    let done4 = !1, i = 0;
    for (let effect2 of all4) {
      if (done4) break;
      let index2 = i++, fiber3 = forkUnsafe(parent, effect2, !0, !0, !1);
      fibers.add(fiber3), fiber3.addObserver((exit3) => {
        fibers.delete(fiber3);
        let isWinner = !done4;
        done4 = !0, resume(exit3), isWinner && options?.onWinner && options.onWinner({
          fiber: fiber3,
          index: index2,
          parentFiber: parent
        });
      });
    }
  });
}), race = /* @__PURE__ */ dual((args2) => isEffect(args2[1]), (self, that, options) => raceAll([self, that], options)), raceFirst = /* @__PURE__ */ dual((args2) => isEffect(args2[1]), (self, that, options) => raceAllFirst([self, that], options)), flatMap3 = /* @__PURE__ */ dual(2, (self, f) => new ContImpl(self, andThenCont, f)), matchCauseEffectEager = /* @__PURE__ */ dual(2, (self, options) => effectIsExit(self) ? self._tag === "Success" ? options.onSuccess(self.value) : options.onFailure(self.cause) : matchCauseEffect(self, options)), effectIsExit = (effect2) => effect2[ExitTypeId] !== void 0, flatMapEager = /* @__PURE__ */ dual(2, (self, f) => effectIsExit(self) ? self._tag === "Success" ? f(self.value) : self : flatMap3(self, f)), flatten3 = (self) => flatMap3(self, identity), map5 = /* @__PURE__ */ dual(2, (self, f) => new ContImpl(self, mapCont, f)), mapEager = /* @__PURE__ */ dual(2, (self, f) => effectIsExit(self) ? exitMap(self, f) : map5(self, f)), mapErrorEager = /* @__PURE__ */ dual(2, (self, f) => effectIsExit(self) ? exitMapError(self, f) : mapError2(self, f)), mapBothEager = /* @__PURE__ */ dual(2, (self, options) => effectIsExit(self) ? exitMapBoth(self, options) : mapBoth(self, options)), catchEager = /* @__PURE__ */ dual(2, (self, f) => {
  if (effectIsExit(self)) {
    if (self._tag === "Success") return self;
    let error = findRecoverableError(self.cause);
    return isFailure2(error) ? exitFailCause(error.failure) : f(error.success);
  }
  return catch_(self, f);
}), exitInterrupt = (fiberId3) => exitFailCause(causeInterrupt(fiberId3)), exitIsSuccess = (self) => self._tag === "Success";
var exitIsFailure = (self) => self._tag === "Failure";
var exitFilterCause = (self) => self._tag === "Failure" ? succeed2(self.cause) : fail2(self);
var exitHasInterrupts = (self) => self._tag === "Failure" && hasInterrupts(self.cause);
var exitVoid = /* @__PURE__ */ exitSucceed(void 0), exitMap = /* @__PURE__ */ dual(2, (self, f) => self._tag === "Success" ? exitSucceed(f(self.value)) : self), exitMapError = /* @__PURE__ */ dual(2, (self, f) => self._tag === "Success" ? self : exitFailCause(causeMap(self.cause, f))), exitMapBoth = /* @__PURE__ */ dual(2, (self, options) => self._tag === "Success" ? exitSucceed(options.onSuccess(self.value)) : exitFailCause(causeMap(self.cause, options.onFailure)));
var exitAsVoidAll = (exits) => {
  let failures = [];
  for (let exit3 of exits)
    exit3._tag === "Failure" && failures.push(...exit3.cause.reasons);
  return failures.length === 0 ? exitVoid : exitFailCause(causeFromReasons(failures));
};
var service = (service3) => service3, serviceOption = (service3) => withFiber((fiber3) => succeed3(getOption(fiber3.context, service3))), serviceOptional = (service3) => withFiber((fiber3) => fromOption3(getOption(fiber3.context, service3))), updateContext = /* @__PURE__ */ dual(2, (self, f) => withFiber((fiber3) => {
  let prevContext = fiber3.context, nextContext = f(prevContext);
  return prevContext === nextContext || (fiber3.setContext(nextContext), onExitUnsafe(fiber3, () => {
    fiber3.setContext(prevContext);
  })), self;
})), updateService = /* @__PURE__ */ dual(3, (self, service3, f) => updateContext(self, (s) => {
  let prev = getUnsafe(s, service3), next2 = f(prev);
  return prev === next2 ? s : add(s, service3, next2);
})), updateServiceScoped = (service3, update2, options) => uninterruptible(withFiber((fiber3) => {
  let original = getUnsafe(fiber3.context, service3), updated = update2(original);
  return fiber3.setContext(add(fiber3.context, service3, updated)), scopeAddFinalizerExit(getUnsafe(fiber3.context, scopeTag), (_) => {
    let currentOption = getOption(fiber3.context, service3);
    if (isNone2(currentOption)) return void_;
    let current = currentOption.value, next2;
    if (options?.reset === void 0) {
      if (current !== updated) return void_;
      next2 = original;
    } else
      next2 = options.reset(original, updated, current);
    return fiber3.setContext(add(fiber3.context, service3, next2)), void_;
  });
})), context = () => getContext, getContext = /* @__PURE__ */ withFiber((fiber3) => succeed3(fiber3.context)), contextWith = (f) => withFiber((fiber3) => f(fiber3.context)), setContext = /* @__PURE__ */ dual(2, (self, context3) => updateContext(self, constant(context3))), provideContext = /* @__PURE__ */ dual(2, (self, context3) => effectIsExit(self) ? self : updateContext(self, merge(context3))), provideService = function() {
  return arguments.length === 1 ? dual(2, (self, impl) => provideServiceImpl(self, arguments[0], impl)) : dual(3, (self, service3, impl) => provideServiceImpl(self, service3, impl)).apply(this, arguments);
}, provideServiceImpl = (self, service3, implementation) => updateContext(self, add(service3, implementation)), provideServiceEffect = /* @__PURE__ */ dual(3, (self, service3, acquire) => flatMap3(acquire, (implementation) => provideService(self, service3, implementation))), zip = /* @__PURE__ */ dual((args2) => isEffect(args2[1]), (self, that, options) => zipWith(self, that, (a, a2) => [a, a2], options)), zipWith = /* @__PURE__ */ dual((args2) => isEffect(args2[1]), (self, that, f, options) => options?.concurrent ? map5(all2([self, that], {
  concurrency: 2
}), ([a, a2]) => f(a, a2)) : flatMap3(self, (a) => map5(that, (a2) => f(a, a2)))), filterOrFail = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, predicate, orFailWith) => filterOrElse(self, predicate, orFailWith ? (a) => fail3(orFailWith(a)) : () => fail3(new NoSuchElementError()))), when = /* @__PURE__ */ dual(2, (self, condition) => flatMap3(condition, (pass) => pass ? asSome(self) : succeedNone)), replicate = /* @__PURE__ */ dual(2, (self, n) => Array.from({
  length: n
}, () => self)), replicateEffect = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, n, options) => all2(replicate(self, n), options)), forever = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, options) => whileLoop({
  while: constTrue,
  body: constant(options?.disableYield ? self : flatMap3(self, (_) => yieldNow)),
  step: constVoid
})), catchCause = /* @__PURE__ */ dual(2, (self, f) => new OnFailureImpl(self, f.length !== 1 ? (cause) => f(cause) : f)), OnFailureProto = /* @__PURE__ */ makePrimitiveProto({
  op: "OnFailure",
  [evaluate]: evaluateCont
}), OnFailureImpl = function(self, f) {
  this[args] = self, this[contE] = f;
};
OnFailureImpl.prototype = OnFailureProto;
var catchCauseIf = /* @__PURE__ */ dual(3, (self, predicate, f) => catchCause(self, (cause) => predicate(cause) ? f(cause) : failCause(cause))), catchCauseFilter = /* @__PURE__ */ dual(3, (self, filter8, f) => catchCause(self, (cause) => {
  let eb = filter8(cause);
  return isFailure2(eb) ? failCause(eb.failure) : f(eb.success, cause);
})), catch_ = /* @__PURE__ */ dual(2, (self, f) => catchCauseFilter(self, findRecoverableError, (e) => f(e))), catchNoSuchElement = (self) => matchEffect(self, {
  onFailure: (error) => isNoSuchElementError(error) ? succeedNone : fail3(error),
  onSuccess: succeedSome
}), catchDefect = /* @__PURE__ */ dual(2, (self, f) => catchCauseFilter(self, findDefect, f)), tapCause = /* @__PURE__ */ dual(2, (self, f) => catchCause(self, (cause) => andThen(f(cause), failCause(cause)))), tapCauseIf = /* @__PURE__ */ dual(3, (self, predicate, f) => catchCauseIf(self, predicate, (cause) => andThen(f(cause), failCause(cause)))), tapCauseFilter = /* @__PURE__ */ dual(3, (self, filter8, f) => catchCause(self, (cause) => {
  let result3 = filter8(cause);
  return isFailure2(result3) ? failCause(cause) : andThen(f(result3.success, cause), failCause(cause));
})), tapError = /* @__PURE__ */ dual(2, (self, f) => tapCauseFilter(self, findError, (e) => f(e))), tapErrorTag = /* @__PURE__ */ dual(3, (self, k, f) => {
  let predicate = Array.isArray(k) ? (e) => hasProperty(e, "_tag") && k.includes(e._tag) : isTagged(k);
  return tapError(self, (error) => predicate(error) ? f(error) : void_);
}), tapDefect = /* @__PURE__ */ dual(2, (self, f) => tapCauseFilter(self, findDefect, (_) => f(_))), catchIf = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, predicate, f, orElse) => catchCause(self, (cause) => {
  let error = findRecoverableError(cause);
  return isFailure2(error) ? failCause(error.failure) : predicate(error.success) ? f(error.success) : orElse ? orElse(error.success) : failCause(cause);
})), catchFilter = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, filter8, f, orElse) => catchCause(self, (cause) => {
  let error = findRecoverableError(cause);
  if (isFailure2(error)) return failCause(error.failure);
  let result3 = filter8(error.success);
  return isFailure2(result3) ? orElse ? orElse(result3.failure) : failCause(cause) : f(result3.success);
})), catchTag = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, k, f, orElse) => {
  let pred = Array.isArray(k) ? (e) => hasProperty(e, "_tag") && k.includes(e._tag) : isTagged(k);
  return catchIf(self, pred, f, orElse);
}), catchTags = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, cases, orElse) => {
  let keys3;
  return catchFilter(self, (e) => (keys3 ??= Object.keys(cases), hasProperty(e, "_tag") && isString(e._tag) && keys3.includes(e._tag) ? succeed2(e) : fail2(e)), (e) => cases[e._tag](e), orElse);
}), catchReason = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, errorTag, reasonTag, f, orElse) => catchIf(self, (e) => isTagged(e, errorTag) && hasProperty(e, "reason") && (orElse !== void 0 || isTagged(e.reason, reasonTag)), (e) => {
  let reason = e.reason;
  return isTagged(reason, reasonTag) ? f(reason, e) : orElse ? orElse(reason, e) : fail3(e);
})), catchReasons = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, errorTag, cases, orElse) => {
  let keys3;
  return catchIf(self, (e) => isTagged(e, errorTag) && hasProperty(e, "reason") && hasProperty(e.reason, "_tag") && isString(e.reason._tag) && (orElse !== void 0 || (keys3 ??= Object.keys(cases)).includes(e.reason._tag)), (e) => {
    let reason = e.reason;
    return keys3 ??= Object.keys(cases), keys3.includes(reason._tag) ? cases[reason._tag](reason, e) : orElse ? orElse(reason, e) : fail3(e);
  });
}), unwrapReason = /* @__PURE__ */ dual(2, (self, errorTag) => catchFilter(self, (e) => isTagged(e, errorTag) && hasProperty(e, "reason") ? succeed2(e.reason) : fail2(e), fail3)), mapError2 = /* @__PURE__ */ dual(2, (self, f) => catchCause(self, (cause) => failCause(causeMap(cause, f)))), mapBoth = /* @__PURE__ */ dual(2, (self, options) => matchCauseEffect(self, {
  onFailure: (cause) => failCause(causeMap(cause, options.onFailure)),
  onSuccess: (a) => sync(() => options.onSuccess(a))
})), orDie = (self) => catch_(self, die), orElseSucceed = /* @__PURE__ */ dual(2, (self, f) => catch_(self, (error) => sync(() => f(error)))), firstSuccessOf = (effects) => suspend(() => {
  let iterator = effects[Symbol.iterator](), state = iterator.next();
  if (state.done)
    return die(new Error("Received an empty collection of effects"));
  function loop(current) {
    let next2 = iterator.next();
    return next2.done ? current.value : catch_(current.value, (_) => loop(next2));
  }
  return loop(state);
}), eventually = (self) => catch_(self, (_) => flatMap3(yieldNow, () => eventually(self))), ignoreCauseLogger = (log2) => log2 === "Unhandled" ? (...message) => withFiber((fiber3) => {
  let level = fiber3.getRef(UnhandledLogLevel);
  return level === void 0 ? void_ : logWithLevel(level)(...message);
}) : logWithLevel(log2 === !0 ? void 0 : log2), ignore = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, options) => {
  if (!options?.log)
    return matchEffect(self, {
      onFailure: (_) => void_,
      onSuccess: (_) => void_
    });
  let logEffect = ignoreCauseLogger(options.log);
  return matchCauseEffect(self, {
    onFailure(cause) {
      let error = findRecoverableError(cause);
      return isFailure2(error) ? failCause(error.failure) : options.message === void 0 ? logEffect(cause) : logEffect(options.message, cause);
    },
    onSuccess: (_) => void_
  });
}), ignoreCause = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, options) => {
  if (!options?.log)
    return matchCauseEffect(self, {
      onFailure: (_) => void_,
      onSuccess: (_) => void_
    });
  let logEffect = ignoreCauseLogger(options.log);
  return matchCauseEffect(self, {
    onFailure: (cause) => options.message === void 0 ? logEffect(cause) : logEffect(options.message, cause),
    onSuccess: (_) => void_
  });
}), option = (self) => match4(self, {
  onFailure: none2,
  onSuccess: some2
}), result = (self) => matchEager(self, {
  onFailure: fail2,
  onSuccess: succeed2
}), matchCauseEffect = /* @__PURE__ */ dual(2, (self, options) => new OnSuccessAndFailureImpl(self, options.onSuccess.length !== 1 ? (a) => options.onSuccess(a) : options.onSuccess, options.onFailure.length !== 1 ? (cause) => options.onFailure(cause) : options.onFailure)), OnSuccessAndFailureProto = /* @__PURE__ */ makePrimitiveProto({
  op: "OnSuccessAndFailure",
  [evaluate]: evaluateCont
}), OnSuccessAndFailureImpl = function(self, onSuccess, onFailure) {
  this[args] = self, this[contA] = onSuccess, this[contE] = onFailure;
};
OnSuccessAndFailureImpl.prototype = OnSuccessAndFailureProto;
var matchSuccess = function(value3, fiber3) {
  let handlers = this.payload;
  return fiber3.succeedWith(continuationMarksStack ? handlers.onSuccess(value3) : internalCall(() => handlers.onSuccess(value3)));
}, makeMatch = (op, onFailure) => {
  let Proto9 = makePrimitiveProto({
    op,
    [evaluate]: evaluateCont,
    [contA]: matchSuccess,
    [contE]: onFailure
  }), MatchImpl2 = function(self, handlers) {
    this[args] = self, this.payload = handlers;
  };
  return MatchImpl2.prototype = Proto9, MatchImpl2;
}, MatchImpl = /* @__PURE__ */ makeMatch("Match", function(cause, fiber3) {
  let error = findRecoverableError(cause);
  if (isFailure2(error)) return failCause(error.failure);
  let handlers = this.payload;
  return fiber3.succeedWith(continuationMarksStack ? handlers.onFailure(error.success) : internalCall(() => handlers.onFailure(error.success)));
}), MatchCauseImpl = /* @__PURE__ */ makeMatch("MatchCause", function(cause, fiber3) {
  let handlers = this.payload;
  return fiber3.succeedWith(continuationMarksStack ? handlers.onFailure(cause) : internalCall(() => handlers.onFailure(cause)));
}), matchCause = /* @__PURE__ */ dual(2, (self, options) => new MatchCauseImpl(self, options)), matchEffect = /* @__PURE__ */ dual(2, (self, options) => matchCauseEffect(self, {
  onFailure: (cause) => {
    let error = findRecoverableError(cause);
    return isFailure2(error) ? failCause(error.failure) : options.onFailure(error.success);
  },
  onSuccess: options.onSuccess
})), match4 = /* @__PURE__ */ dual(2, (self, options) => new MatchImpl(self, options)), matchEager = /* @__PURE__ */ dual(2, (self, options) => {
  if (effectIsExit(self)) {
    if (self._tag === "Success") return exitSucceed(options.onSuccess(self.value));
    let error = findRecoverableError(self.cause);
    return isFailure2(error) ? exitFailCause(error.failure) : exitSucceed(options.onFailure(error.success));
  }
  return match4(self, options);
}), matchCauseEager = /* @__PURE__ */ dual(2, (self, options) => effectIsExit(self) ? self._tag === "Success" ? exitSucceed(options.onSuccess(self.value)) : exitSucceed(options.onFailure(self.cause)) : matchCause(self, options)), exit = (self) => effectIsExit(self) ? exitSucceed(self) : exitPrimitive(self), exitPrimitive = /* @__PURE__ */ makePrimitive({
  op: "Exit",
  [evaluate](fiber3) {
    return fiber3._stack.push(this), this[args];
  },
  [contA](value3, fiber3, exit3) {
    return fiber3.succeedWith(exit3 ?? exitSucceed(value3));
  },
  [contE](cause, fiber3, exit3) {
    return fiber3.succeedWith(exit3 ?? exitFailCause(cause));
  }
}), isFailure3 = /* @__PURE__ */ matchEager({
  onFailure: () => !0,
  onSuccess: () => !1
}), isSuccess3 = /* @__PURE__ */ matchEager({
  onFailure: () => !1,
  onSuccess: () => !0
}), delay = /* @__PURE__ */ dual(2, (self, duration2) => andThen(sleep(duration2), self)), timeoutOrElse = /* @__PURE__ */ dual(2, (self, options) => flatMap3(timeoutOption(self, options.duration), (option3) => isNone2(option3) ? options.orElse() : succeed3(option3.value))), timeoutErrorFromDuration = (duration2) => new TimeoutError(`Operation timed out after '${format2(duration2)}'`), timeout = /* @__PURE__ */ dual(2, (self, duration2) => {
  let decoded = fromInputUnsafe(duration2);
  return timeoutOrElse(self, {
    duration: decoded,
    orElse: () => fail3(timeoutErrorFromDuration(decoded))
  });
}), timeoutOption = /* @__PURE__ */ dual(2, (self, duration2) => raceFirst(asSome(self), as(sleep(duration2), none2()))), timed = (self) => clockWith((clock) => {
  let start = clock.monotonicTimeNanosUnsafe();
  return map5(self, (a) => [nanos(clock.monotonicTimeNanosUnsafe() - start), a]);
}), ScopeTypeId = "~effect/Scope", ScopeCloseableTypeId = "~effect/Scope/Closeable", scopeTag = /* @__PURE__ */ Service("effect/Scope"), scopeClose = (self, exit_) => withFiber((fiber3) => (fiberEnterUninterruptibleUnsafe(fiber3), scopeCloseUnsafe(self, exit_) ?? void_)), scopeCloseUnsafe = (self, exit_) => {
  let state = self.state;
  if (state._tag === "Closed" || (self.state = {
    _tag: "Closed",
    exit: exit_
  }, self.parent !== void 0 && scopeRemoveFinalizerUnsafe(self.parent, self), state._tag === "Empty")) return;
  if (state.finalizer !== void 0)
    return runFinalizer(state.finalizer, exit_);
  let finalizers = state.finalizers;
  return finalizers.size === 1 ? runFinalizer(finalizers.values().next().value, exit_) : scopeCloseFinalizers(self, finalizers, exit_);
}, runFinalizer = (finalizer, exit_) => {
  try {
    return finalizer(exit_);
  } catch (defect) {
    return exitDie(defect);
  }
}, combineFinalizerCause = (exit_, finalizer) => exitIsSuccess(exit_) ? finalizer : catchCause(finalizer, (cause) => failCause(causeElectDefects(causeCombine(exit_.cause, cause)))), scopeCloseFinalizers = /* @__PURE__ */ fnUntraced(function* (self, finalizers, exit_) {
  let exits = [], fibers = [], arr = Array.from(finalizers), parent = getCurrentFiber();
  for (let i = arr.length - 1; i >= 0; i--) {
    let [key5, finalizer] = arr[i];
    self.strategy === "sequential" ? exits.push(yield* exit(runFinalizer(finalizer, exit_))) : key5 !== parent && fibers.push(forkUnsafe(parent, runFinalizer(finalizer, exit_), !0, !0, "inherit"));
  }
  return fibers.length > 0 && (exits = yield* fiberAwaitAll(fibers)), yield* exitAsVoidAll(exits);
});
var scopeForkUnsafe = (scope3, finalizerStrategy) => {
  let child = makeScope(finalizerStrategy, scope3);
  return scope3.state._tag === "Closed" ? (child.state = scope3.state, child) : (scopeAddFinalizerUnsafe(scope3, child, (exit3) => scopeClose(child, exit3)), child);
}, scopeAddFinalizerExit = (scope3, finalizer) => suspend(() => scope3.state._tag === "Closed" ? finalizer(scope3.state.exit) : (scopeAddFinalizerUnsafe(scope3, {}, finalizer), void_)), scopeAddFinalizer = (scope3, finalizer) => scopeAddFinalizerExit(scope3, constant(finalizer)), scopeAddFinalizerUnsafe = (scope3, key5, finalizer) => {
  if (scope3.state._tag === "Empty")
    scope3.state = {
      _tag: "Open",
      finalizerKey: key5,
      finalizer,
      finalizers: void 0
    };
  else if (scope3.state._tag === "Open") {
    let state = scope3.state;
    state.finalizer !== void 0 && (state.finalizers = /* @__PURE__ */ new Map([[state.finalizerKey, state.finalizer]]), state.finalizerKey = void 0, state.finalizer = void 0), state.finalizers.set(key5, finalizer);
  }
}, scopeRemoveFinalizerUnsafe = (scope3, key5) => {
  if (scope3.state._tag !== "Open") return;
  let state = scope3.state;
  state.finalizerKey === key5 ? scope3.state = constScopeEmpty : state.finalizers !== void 0 && (state.finalizers.delete(key5), state.finalizers.size === 0 && (scope3.state = constScopeEmpty));
}, scopeMakeUnsafe = (finalizerStrategy) => makeScope(finalizerStrategy, void 0), makeScope = (finalizerStrategy = "sequential", parent) => ({
  [ScopeCloseableTypeId]: ScopeCloseableTypeId,
  [ScopeTypeId]: ScopeTypeId,
  strategy: finalizerStrategy,
  parent,
  state: constScopeEmpty
}), constScopeEmpty = {
  _tag: "Empty"
};
var scope = scopeTag, provideScope = /* @__PURE__ */ provideService(scopeTag), scoped = (self) => withFiber((fiber3) => {
  let prev = fiber3.context, scope3 = scopeMakeUnsafe();
  return fiber3.setContext(add(fiber3.context, scopeTag, scope3)), onExitUnsafe(fiber3, (exit3) => (fiber3.setContext(prev), scopeCloseUnsafe(scope3, exit3))), self;
});
var scopedWith = (f) => suspend(() => {
  let scope3 = scopeMakeUnsafe();
  return onExit(f(scope3), (exit3) => suspend(() => scopeCloseUnsafe(scope3, exit3) ?? void_));
}), acquireRelease = (acquire, release2, options) => contextWith((context3) => uninterruptibleMask((restore) => flatMap3(scope, (scope3) => tap(options?.interruptible ? restore(acquire) : acquire, (a) => scopeAddFinalizerExit(scope3, (exit3) => provideContext(release2(a, exit3), context3)))))), addFinalizer = (finalizer) => flatMap3(scope, (scope3) => contextWith((context3) => scopeAddFinalizerExit(scope3, (exit3) => provideContext(finalizer(exit3), context3)))), OnExitImpl = /* @__PURE__ */ (function() {
  let Proto9 = /* @__PURE__ */ makePrimitiveProto({
    op: "OnExit",
    [evaluate](fiber3) {
      return fiber3._stack.push(this), this.effect;
    },
    [contAll](fiber3) {
      fiber3.interruptible && this.interruptible !== !0 && (fiber3._stack.push(setInterruptibleTrue), fiber3.interruptible = !1);
    },
    [contA](value3, _, exit3) {
      exit3 ??= exitSucceed(value3);
      let eff;
      try {
        eff = this.onExit(exit3);
      } catch (defect) {
        eff = exitDie(defect);
      }
      return eff ? flatMap3(eff, (_2) => exit3) : exit3;
    },
    [contE](cause, _, exit3) {
      exit3 ??= exitFailCause(cause);
      let eff;
      try {
        eff = this.onExit(exit3);
      } catch (defect) {
        eff = exitDie(defect);
      }
      return eff ? flatMap3(combineFinalizerCause(exit3, eff), (_2) => exit3) : exit3;
    }
  }), OnExitImpl2 = function(effect2, onExit3, interruptible3) {
    this.effect = effect2, this.onExit = onExit3, this.interruptible = interruptible3;
  };
  return OnExitImpl2.prototype = Proto9, OnExitImpl2;
})(), onExitPrimitive = (effect2, onExit3, interruptible3) => new OnExitImpl(effect2, onExit3, interruptible3), onExitUnsafe = (fiber3, f) => {
  fiber3._stack.push(new OnExitImpl(void 0, f, void 0));
}, onExit = /* @__PURE__ */ dual(2, onExitPrimitive), ensuring = /* @__PURE__ */ dual(2, (self, finalizer) => onExit(self, (_) => finalizer)), onExitIf = /* @__PURE__ */ dual(3, (self, predicate, f) => onExit(self, (exit3) => predicate(exit3) ? f(exit3) : void_)), onExitFilter = /* @__PURE__ */ dual(3, (self, filter8, f) => onExit(self, (exit3) => {
  let b = filter8(exit3);
  return isFailure2(b) ? void_ : f(b.success, exit3);
})), onError = /* @__PURE__ */ dual(2, (self, f) => onExitFilter(self, exitFilterCause, f)), onErrorIf = /* @__PURE__ */ dual(3, (self, predicate, f) => onExitIf(self, (exit3) => exit3._tag !== "Failure" ? !1 : predicate(exit3.cause), (exit3) => f(exit3.cause))), onErrorFilter = /* @__PURE__ */ dual(3, (self, filter8, f) => onExit(self, (exit3) => {
  if (exit3._tag !== "Failure")
    return void_;
  let result3 = filter8(exit3.cause);
  return isFailure2(result3) ? void_ : f(result3.success, exit3.cause);
})), onInterrupt = /* @__PURE__ */ dual(2, (self, finalizer) => onErrorFilter(causeFilterInterruptors, finalizer)(self)), acquireUseRelease = (acquire, use, release2) => uninterruptibleMask((restore) => flatMap3(acquire, (a) => onExitPrimitive(suspend(() => restore(use(a))), (exit3) => release2(a, exit3), !0))), acquireDisposable = (acquire) => acquireRelease(acquire, (resource) => hasProperty(resource, Symbol.asyncDispose) ? promise(() => resource[Symbol.asyncDispose]()) : sync(() => resource[Symbol.dispose]())), cachedInvalidateWithTTL = /* @__PURE__ */ dual(2, (self, ttl) => sync(() => makeCachedUnsafe(self, typeof ttl == "function" ? (exit3) => toMillis(fromInputUnsafe(ttl(exit3))) : constant(toMillis(fromInputUnsafe(ttl)))))), infiniteTTL = /* @__PURE__ */ constant(1 / 0), makeCachedUnsafe = (self, ttlMillis) => {
  let expiresAt = 0, exit3, current, join3 = (fiber3, run4) => (run4.awaiters++, onExitUnsafe(fiber3, () => {
    if (!(--run4.awaiters > 0 || run4.done))
      return current === run4 && (current = void 0), fiberInterrupt(run4.fiber);
  }), fiberJoin(run4.fiber));
  return [withFiber((fiber3) => {
    if (current !== void 0)
      return fiber3 === current.fiber ? fiberJoin(current.fiber) : join3(fiber3, current);
    if (exit3 !== void 0 && (expiresAt === 1 / 0 || fiber3.getRef(ClockRef).currentTimeMillisUnsafe() < expiresAt))
      return exit3;
    exit3 = void 0;
    let clock = fiber3.getRef(ClockRef), run4 = {
      fiber: new FiberImpl(fiber3.context),
      awaiters: 0,
      done: !1
    };
    current = run4;
    let joined = join3(fiber3, run4);
    return run4.fiber.evaluate(onExitPrimitive(self, (exit_) => {
      if (run4.done = !0, current !== run4 || (current = void 0, exitHasInterrupts(exit_))) return;
      let duration2 = ttlMillis(exit_);
      expiresAt = duration2 === 1 / 0 ? 1 / 0 : clock.currentTimeMillisUnsafe() + duration2, exit3 = exit_;
    })), run4.fiber._exit ?? joined;
  }), sync(() => {
    current = void 0, exit3 = void 0;
  })];
}, cachedWithTTL = /* @__PURE__ */ dual(2, (self, timeToLive) => map5(cachedInvalidateWithTTL(self, timeToLive), (tuple2) => tuple2[0])), cached = (self) => sync(() => makeCachedUnsafe(self, infiniteTTL)[0]), interrupt = /* @__PURE__ */ withFiber((fiber3) => failCause(causeInterrupt(fiber3.id))), uninterruptible = (self) => withFiber((fiber3) => (fiber3.interruptible && (fiber3.interruptible = !1, fiber3._stack.push(setInterruptibleTrue)), self)), setInterruptible = /* @__PURE__ */ makePrimitive({
  op: "SetInterruptible",
  [contAll](fiber3) {
    if (fiber3.interruptible = this[args], fiber3._interruptedCause && fiber3.interruptible)
      return () => failCause(fiber3._interruptedCause);
  }
}), setInterruptibleTrue = /* @__PURE__ */ setInterruptible(!0), setInterruptibleFalse = /* @__PURE__ */ setInterruptible(!1), setFiberInterruptible = (fiber3) => {
  if (fiber3.interruptible = !0, fiber3._stack.push(setInterruptibleFalse), fiber3._interruptedCause) return failCause(fiber3._interruptedCause);
}, fiberEnterUninterruptibleUnsafe = (fiber3) => {
  let impl = fiber3;
  impl.interruptible && (impl.interruptible = !1, impl._stack.push(setInterruptibleTrue));
};
var interruptible = (self) => withFiber((fiber3) => fiber3.interruptible ? self : setFiberInterruptible(fiber3) ?? self), uninterruptibleMask = (f) => withFiber((fiber3) => fiber3.interruptible ? (fiber3.interruptible = !1, fiber3._stack.push(setInterruptibleTrue), f(interruptible)) : f(identity)), interruptibleMask = (f) => withFiber((fiber3) => {
  if (fiber3.interruptible) return f(identity);
  let interrupted = setFiberInterruptible(fiber3), effect2 = f(uninterruptible);
  return interrupted ?? effect2;
}), abortSignal = /* @__PURE__ */ map5(/* @__PURE__ */ acquireRelease(/* @__PURE__ */ sync(() => new AbortController()), (controller) => sync(() => controller.abort())), (_) => _.signal), all2 = (arg, options) => isIterable(arg) ? options?.mode === "result" ? forEach(arg, result, options) : forEach(arg, identity, options) : options?.discard ? options.mode === "result" ? forEach(Object.values(arg), result, options) : forEach(Object.values(arg), identity, options) : suspend(() => map5(forEach(Object.entries(arg), ([key5, effect2]) => map5(options?.mode === "result" ? result(effect2) : effect2, (value3) => [key5, value3]), {
  concurrency: options?.concurrency
}), Object.fromEntries)), partition2 = /* @__PURE__ */ dual((args2) => isIterable(args2[0]) && !isEffect(args2[0]), (elements, f, options) => map5(forEach(elements, (a, i) => result(f(a, i)), options), (results2) => partition(results2, identity))), reduce = /* @__PURE__ */ dual(3, (elements, zero3, f) => {
  let arr = fromIterable(elements);
  return arr.length === 0 ? sync(zero3) : suspend(() => {
    let index2 = 0, state = zero3();
    return map5(whileLoop({
      while: () => index2 < arr.length,
      body: () => f(state, arr[index2], index2),
      step(next2) {
        state = next2, index2++;
      }
    }), () => state);
  });
}), validate = /* @__PURE__ */ dual((args2) => isIterable(args2[0]) && !isEffect(args2[0]), (elements, f, options) => flatMap3(partition2(elements, f, {
  concurrency: options?.concurrency
}), ([passes, fails]) => isArrayNonEmpty2(fails) ? fail3(fails) : options?.discard ? void_ : succeed3(passes))), findFirst3 = /* @__PURE__ */ dual((args2) => isIterable(args2[0]) && !isEffect(args2[0]), (elements, predicate) => suspend(() => {
  let iterator = elements[Symbol.iterator](), next2 = iterator.next();
  return next2.done ? succeed3(none2()) : findFirstLoop(iterator, 0, predicate, next2.value);
})), findFirstLoop = (iterator, index2, predicate, value3) => flatMap3(predicate(value3, index2), (keep) => {
  if (keep)
    return succeed3(some2(value3));
  let next2 = iterator.next();
  return next2.done ? succeed3(none2()) : findFirstLoop(iterator, index2 + 1, predicate, next2.value);
}), findFirstFilter = /* @__PURE__ */ dual((args2) => isIterable(args2[0]) && !isEffect(args2[0]), (elements, filter8) => suspend(() => {
  let iterator = elements[Symbol.iterator](), next2 = iterator.next();
  return next2.done ? succeed3(none2()) : findFirstFilterLoop(iterator, 0, filter8, next2.value);
})), findFirstFilterLoop = (iterator, index2, filter8, value3) => flatMap3(filter8(value3, index2), (result3) => {
  if (isSuccess2(result3))
    return succeed3(some2(result3.success));
  let next2 = iterator.next();
  return next2.done ? succeed3(none2()) : findFirstFilterLoop(iterator, index2 + 1, filter8, next2.value);
}), whileLoop = /* @__PURE__ */ makePrimitive({
  op: "While",
  [contA](value3, fiber3) {
    return this[args].step(value3), this[args].while() ? (fiber3._stack.push(this), this[args].body()) : exitVoid;
  },
  [evaluate](fiber3) {
    return this[args].while() ? (fiber3._stack.push(this), this[args].body()) : exitVoid;
  }
}), forEach = /* @__PURE__ */ dual((args2) => typeof args2[1] == "function", (iterable, f, options) => suspend(() => {
  let concurrency = resolveConcurrency(options?.concurrency);
  if (concurrency === 1)
    return forEachSequential(iterable, f, options);
  let items = fromIterable(iterable), length2 = items.length;
  if (length2 === 0)
    return options?.discard ? void_ : succeed3([]);
  let out = options?.discard ? void 0 : new Array(length2), eff = forEachConcurrent({
    f,
    out
  }, items, {
    concurrency
  });
  return eff ? as(eff, out) : succeed3(out);
})), head = (self) => flatMap3(self, (elements) => {
  let result3 = elements[Symbol.iterator]().next();
  return result3.done ? fail3(new NoSuchElementError()) : succeed3(result3.value);
}), forEachSequential = (iterable, f, options) => suspend(() => {
  let out = options?.discard ? void 0 : [], iterator = iterable[Symbol.iterator](), state = iterator.next(), index2 = 0;
  return as(whileLoop({
    while: () => !state.done,
    body: () => f(state.value, index2++),
    step: (b) => {
      out && out.push(b), state = iterator.next();
    }
  }), out);
}), resolveConcurrency = (concurrency) => concurrency === "unbounded" ? Number.POSITIVE_INFINITY : Math.max(1, concurrency ?? 1), iterateEager = () => (options) => {
  let onItem = options.onItem, step = options.step, resumeSequential = (state, items, index2, end, effect2) => flatMap3(exit(effect2), (itemExit) => step(state, items[index2], itemExit, index2) ?? runSequential(state, items, index2 + 1, end) ?? void_), runSequential = (state, items, index2 = 0, end = items.length) => {
    for (; index2 < end; index2++) {
      let item = items[index2], effect2 = onItem(state, item, index2);
      if (!effectIsExit(effect2))
        return resumeSequential(state, items, index2, end, effect2);
      let terminal = step(state, item, effect2, index2);
      if (terminal) return terminal._tag === "Failure" ? terminal : void 0;
    }
  };
  return runSequential;
}, iterateConcurrentImpl = (options) => {
  let onItem = options.onItem, step = options.step;
  return (state, items, opts) => {
    let index2 = 0, end = opts.end ?? items.length, concurrency = opts.concurrency, done4 = !1, parentFiber, fibers, resume, terminal, effect2, failDefect = (error) => {
      let defect = exitDie(error);
      return terminal = defect, done4 = !0, fibers && fibers.size > 0 ? flatMap3(uninterruptible(fiberInterruptAll(Array.from(fibers))), () => terminal ?? defect) : defect;
    }, go = () => {
      let paused = !1;
      for (; !terminal && index2 < end; index2++) {
        let item = items[index2], eff = effect2 ?? onItem(state, item, index2);
        if (effectIsExit(eff)) {
          if (terminal = step(state, item, eff, index2), terminal) break;
        } else if (parentFiber) {
          effect2 = void 0;
          let fiber3 = forkUnsafe(parentFiber, eff, !0, !0, "inherit");
          if (fiber3._exit) {
            if (terminal = step(state, item, fiber3._exit, index2), terminal) break;
            continue;
          }
          fibers.add(fiber3);
          let currentIndex = index2;
          if (fiber3.addObserver((exit3) => {
            fibers.delete(fiber3);
            try {
              if (terminal) {
                if (exit3._tag === "Failure") {
                  let reasons = exit3.cause.reasons.filter((reason) => reason._tag !== "Interrupt");
                  if (reasons.length > 0) {
                    let cause = causeFromReasons(reasons);
                    terminal = exitFailCause(terminal._tag === "Failure" ? causeElectDefects(causeCombine(terminal.cause, cause)) : cause);
                  }
                }
              } else {
                let result3 = step(state, item, exit3, currentIndex);
                result3 && (terminal = result3, go());
              }
              if (paused) {
                let eff2 = go();
                eff2 && resume(eff2);
              } else done4 && fibers.size === 0 && resume(terminal ?? void_);
            } catch (error) {
              resume(failDefect(error));
            }
          }), fibers.size < concurrency) continue;
          paused = !0, index2++;
          return;
        } else
          return callback((cb) => {
            parentFiber = getCurrentFiber(), fibers = /* @__PURE__ */ new Set(), effect2 = eff, resume = cb;
            let result3;
            try {
              result3 = go();
            } catch (error) {
              return cb(failDefect(error));
            }
            return result3 ? cb(result3) : suspend(() => (terminal ??= exitVoid, flatMap3(fibers ? fiberInterruptAll(fibers) : void_, () => terminal?._tag === "Failure" ? terminal : void_)));
          });
      }
      if (done4 = !0, terminal) {
        if (fibers && fibers.size > 0) {
          let annotations = fiberStackAnnotations(parentFiber);
          fibers.forEach((f) => f.interruptUnsafe(parentFiber.id, annotations));
          return;
        }
        if (resume || terminal._tag === "Failure")
          return terminal;
      } else if (resume)
        if (fibers)
          fibers.size === 0 && resume(void_);
        else return exitVoid;
    };
    return go();
  };
}, iterateConcurrent = () => (options) => iterateConcurrentImpl(options), forEachConcurrent = /* @__PURE__ */ iterateConcurrentImpl({
  onItem(state, item, index2) {
    return state.f(item, index2);
  },
  step(state, _, exit3, index2) {
    if (exit3._tag === "Failure") return exit3;
    state.out && (state.out[index2] = exit3.value);
  }
}), filterOrElse = /* @__PURE__ */ dual(3, (self, predicate, orElse) => flatMap3(self, (a) => predicate(a) ? succeed3(a) : orElse(a))), filterMapOrElse = /* @__PURE__ */ dual(3, (self, filter8, orElse) => flatMap3(self, (a) => {
  let result3 = filter8(a);
  return isFailure2(result3) ? orElse(result3.failure) : succeed3(result3.success);
})), filterMapOrFail = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, filter8, orFailWith) => filterMapOrElse(self, filter8, orFailWith ? (x) => fail3(orFailWith(x)) : () => fail3(new NoSuchElementError()))), filter3 = /* @__PURE__ */ dual((args2) => isIterable(args2[0]) && !isEffect(args2[0]), (elements, predicate, options) => map5(forEach(elements, (a, i) => {
  let result3 = predicate(a, i);
  return typeof result3 == "boolean" ? succeed3(result3 ? some2(a) : none2()) : map5(result3, (keep) => keep ? some2(a) : none2());
}, options), getSomes)), filterMap = /* @__PURE__ */ dual((args2) => isIterable(args2[0]) && !isEffect(args2[0]), (elements, filter8) => suspend(() => {
  let out = [];
  for (let a of elements) {
    let result3 = filter8(a);
    isSuccess2(result3) && out.push(result3.success);
  }
  return succeed3(out);
})), filterMapEffect = /* @__PURE__ */ dual((args2) => isIterable(args2[0]) && !isEffect(args2[0]), (elements, filter8, options) => suspend(() => {
  let out = [];
  return as(forEach(elements, (a) => map5(filter8(a), (result3) => {
    isSuccess2(result3) && out.push(result3.success);
  }), {
    discard: !0,
    concurrency: options?.concurrency
  }), out);
})), Do = /* @__PURE__ */ succeed3({}), bindTo2 = /* @__PURE__ */ bindTo(map5), bind2 = /* @__PURE__ */ bind(map5, flatMap3), let_2 = /* @__PURE__ */ let_(map5);
var forkChild = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, options) => withFiber((fiber3) => (interruptChildrenPatch(), succeed3(forkUnsafe(fiber3, self, options?.startImmediately, !1, options?.uninterruptible ?? !1))))), forkUnsafe = (parent, effect2, immediate = !1, daemon = !1, uninterruptible3 = !1) => {
  let parentRuntime = parent, interruptible3 = uninterruptible3 === "inherit" ? parentRuntime.interruptible : !uninterruptible3, child = new FiberImpl(parentRuntime.context, interruptible3);
  return daemon || (parentRuntime.children().add(child), child._parent = parentRuntime), immediate ? child.evaluate(effect2) : (child._asyncContext = captureAsyncContext(), parentRuntime.currentDispatcher.scheduleTask(() => child.evaluate(effect2), 0)), child;
}, forkDetach = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, options) => withFiber((fiber3) => succeed3(forkUnsafe(fiber3, self, options?.startImmediately, !0, options?.uninterruptible)))), awaitAllChildren = (self) => withFiber((fiber3) => {
  let initialChildren = fiber3._children && new Set(fiber3._children), isInterruptible = fiber3.interruptible;
  return onExitPrimitive(self, (_) => {
    let children2 = fiber3._children;
    if (children2 === void 0 || children2.size === 0)
      return void_;
    initialChildren && (children2 = filter2(children2, (child) => !initialChildren.has(child)));
    let awaitChildren = asVoid(fiberAwaitAll(children2));
    return isInterruptible ? interruptible(awaitChildren) : awaitChildren;
  });
}), fiberScopeFinalizer = (fiber3) => () => withFiber((current) => current === fiber3 ? void_ : fiberInterrupt(fiber3)), forkIn = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, scope3, options) => withFiber((parent) => {
  let fiber3 = scope3.state._tag === "Closed" ? new FiberImpl(parent.context) : forkUnsafe(parent, self, options?.startImmediately, !0, options?.uninterruptible);
  return fiber3._exit || (scope3.state._tag !== "Closed" ? (scopeAddFinalizerUnsafe(scope3, fiber3, fiberScopeFinalizer(fiber3)), fiber3.addObserver(() => scopeRemoveFinalizerUnsafe(scope3, fiber3))) : fiber3.interruptUnsafe(parent.id, fiberStackAnnotations(parent))), succeed3(fiber3);
})), forkScoped = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, options) => flatMap3(scope, (scope3) => forkIn(self, scope3, options))), runForkWith = (context3) => (effect2, options) => {
  let fiber3 = new FiberImpl(options?.scheduler ? add(context3, Scheduler, options.scheduler) : context3, options?.uninterruptible !== !0);
  if (fiber3.evaluate(effect2), fiber3._exit) return fiber3;
  if (options?.signal)
    if (options.signal.aborted)
      fiber3.interruptUnsafe();
    else {
      let abort = () => fiber3.interruptUnsafe();
      options.signal.addEventListener("abort", abort, {
        once: !0
      }), fiber3.addObserver(() => options.signal.removeEventListener("abort", abort));
    }
  return options?.onFiberStart && options.onFiberStart(fiber3), fiber3;
}, fiberRunIn = /* @__PURE__ */ dual(2, (self, scope3) => self._exit ? self : scope3.state._tag === "Closed" ? (self.interruptUnsafe(self.id), self) : (scopeRemoveFinalizerUnsafe(scope3, self), scopeAddFinalizerUnsafe(scope3, self, fiberScopeFinalizer(self)), self.addObserver(() => scopeRemoveFinalizerUnsafe(scope3, self)), self)), runFork = /* @__PURE__ */ runForkWith(/* @__PURE__ */ empty()), runCallbackWith = (context3) => {
  let runFork3 = runForkWith(context3);
  return (effect2, options) => {
    let fiber3 = runFork3(effect2, options);
    return options?.onExit && fiber3.addObserver(options.onExit), (interruptor) => fiber3.interruptUnsafe(interruptor);
  };
}, runCallback = /* @__PURE__ */ runCallbackWith(/* @__PURE__ */ empty()), runPromiseExitWith = (context3) => {
  let runFork3 = runForkWith(context3);
  return (effect2, options) => {
    let fiber3 = runFork3(effect2, options);
    return new Promise((resolve3) => {
      fiber3.addObserver((exit3) => resolve3(exit3));
    });
  };
}, runPromiseExit = /* @__PURE__ */ runPromiseExitWith(/* @__PURE__ */ empty()), runPromiseWith = (context3) => {
  let runPromiseExit3 = runPromiseExitWith(context3);
  return (effect2, options) => runPromiseExit3(effect2, options).then((exit3) => {
    if (exit3._tag === "Failure")
      throw causeSquash(exit3.cause);
    return exit3.value;
  });
}, runPromise = /* @__PURE__ */ runPromiseWith(/* @__PURE__ */ empty()), runSyncExitWith = (context3) => {
  let runFork3 = runForkWith(context3);
  return (effect2) => {
    if (effectIsExit(effect2)) return effect2;
    let scheduler = new MixedScheduler("sync"), fiber3 = runFork3(effect2, {
      scheduler
    });
    return fiber3._dispatcher?.flush(), fiber3._exit ?? exitDie(new AsyncFiberError(fiber3));
  };
}, runSyncExit = /* @__PURE__ */ runSyncExitWith(/* @__PURE__ */ empty()), runSyncWith = (context3) => {
  let runSyncExit3 = runSyncExitWith(context3);
  return (effect2) => {
    let exit3 = runSyncExit3(effect2);
    if (exit3._tag === "Failure") throw causeSquash(exit3.cause);
    return exit3.value;
  };
}, runSync = /* @__PURE__ */ runSyncWith(/* @__PURE__ */ empty());
var tracer = /* @__PURE__ */ withFiber((fiber3) => succeed3(fiber3.getRef(Tracer))), withTracer = /* @__PURE__ */ dual(2, (effect2, tracer3) => provideService(effect2, Tracer, tracer3)), withTracerEnabled = /* @__PURE__ */ provideService(TracerEnabled), withTracerTiming = /* @__PURE__ */ provideService(TracerTimingEnabled), bigint02 = /* @__PURE__ */ BigInt(0), NoopSpanProto = {
  _tag: "Span",
  spanId: "noop",
  traceId: "noop",
  sampled: !1,
  status: {
    _tag: "Ended",
    startTime: bigint02,
    endTime: bigint02,
    exit: exitVoid
  },
  attributes: /* @__PURE__ */ new Map(),
  links: [],
  kind: "internal",
  attribute() {
  },
  event() {
  },
  end() {
  },
  addLinks() {
  }
}, noopSpan = (options) => Object.assign(Object.create(NoopSpanProto), options), filterDisablePropagation = (span2) => span2 ? get(span2.annotations, DisablePropagation) ? span2._tag === "Span" ? filterDisablePropagation(getOrUndefined(span2.parent)) : none2() : some2(span2) : none2(), makeSpanUnsafe = (fiber3, name, options) => {
  let disablePropagation = !fiber3.cache.tracerEnabled || options?.annotations && get(options.annotations, DisablePropagation), parent = options?.parent !== void 0 ? some2(options.parent) : options?.root ? none2() : filterDisablePropagation(fiber3.cache.span), span2;
  if (disablePropagation)
    span2 = noopSpan({
      name,
      parent,
      annotations: add(options?.annotations ?? empty(), DisablePropagation, !0)
    });
  else {
    let tracer3 = fiber3.cache.tracer ?? nativeTracer, clock = fiber3.getRef(ClockRef), timingEnabled = fiber3.getRef(TracerTimingEnabled), annotationsFromEnv = fiber3.getRef(TracerSpanAnnotations), linksFromEnv = fiber3.getRef(TracerSpanLinks), level = options?.level ?? fiber3.getRef(CurrentTraceLevel), links = options?.links !== void 0 ? [...linksFromEnv, ...options.links] : linksFromEnv.length === 0 ? [] : linksFromEnv.slice();
    span2 = tracer3.span({
      name,
      parent,
      annotations: options?.annotations ?? empty(),
      links,
      startTime: timingEnabled ? clock.currentTimeNanosUnsafe() : bigint02,
      kind: options?.kind ?? "internal",
      root: options?.root ?? !1,
      sampled: options?.sampled ?? (isSome2(parent) && parent.value.sampled === !1 ? !1 : !isLogLevelGreaterThan(fiber3.getRef(MinimumTraceLevel), level))
    });
    for (let key5 in annotationsFromEnv)
      span2.attribute(key5, annotationsFromEnv[key5]);
    if (options?.attributes !== void 0)
      for (let key5 in options.attributes)
        span2.attribute(key5, options.attributes[key5]);
  }
  return span2;
}, makeSpan = (name, options) => withFiber((fiber3) => succeed3(makeSpanUnsafe(fiber3, name, options))), makeSpanScoped = (name, options) => uninterruptible(withFiber((fiber3) => {
  let scope3 = getUnsafe(fiber3.context, scopeTag), span2 = makeSpanUnsafe(fiber3, name, options ?? {}), clock = fiber3.getRef(ClockRef), timingEnabled = fiber3.getRef(TracerTimingEnabled);
  return as(scopeAddFinalizerExit(scope3, (exit3) => endSpan(span2, exit3, clock, timingEnabled)), span2);
})), withSpanScoped = function() {
  let dataFirst = typeof arguments[0] != "string", name = dataFirst ? arguments[1] : arguments[0], options = addSpanStackTrace(dataFirst ? arguments[2] : arguments[1]);
  if (dataFirst) {
    let self = arguments[0];
    return flatMap3(makeSpanScoped(name, options), (span2) => withParentSpan(self, span2, options));
  }
  return (self) => flatMap3(makeSpanScoped(name, options), (span2) => withParentSpan(self, span2, options));
}, provideSpanStackFrame = (name, stack) => (stack = typeof stack == "function" ? stack : constUndefined, updateService(CurrentStackFrame, (parent) => ({
  name,
  stack,
  parent
}))), spanAnnotations = TracerSpanAnnotations, spanLinks = TracerSpanLinks, linkSpans = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, span2, attributes = {}) => {
  let links = (Array.isArray(span2) ? span2 : [span2]).map((span3) => ({
    span: span3,
    attributes
  }));
  return updateService(self, TracerSpanLinks, (current) => [...current, ...links]);
}), endSpan = (span2, exit3, clock, timingEnabled) => sync(() => {
  span2.status._tag !== "Ended" && span2.end(timingEnabled ? clock.currentTimeNanosUnsafe() : bigint02, exit3);
}), useSpan = (name, ...args2) => {
  let options = args2.length === 1 ? void 0 : args2[0], evaluate2 = args2[args2.length - 1];
  return withFiber((fiber3) => {
    let span2 = makeSpanUnsafe(fiber3, name, options), clock = fiber3.getRef(ClockRef), timingEnabled = fiber3.getRef(TracerTimingEnabled);
    return onExitUnsafe(fiber3, (exit3) => endSpan(span2, exit3, clock, timingEnabled)), evaluate2(span2);
  });
}, provideParentSpan = /* @__PURE__ */ provideService(ParentSpan), withParentSpan = function() {
  let dataFirst = isEffect(arguments[0]), span2 = dataFirst ? arguments[1] : arguments[0], options = dataFirst ? arguments[2] : arguments[1], provideStackFrame = identity;
  return span2._tag === "Span" && (options = addSpanStackTrace(options), provideStackFrame = provideSpanStackFrame(span2.name, options?.captureStackTrace)), dataFirst ? provideParentSpan(provideStackFrame(arguments[0]), span2) : (self) => provideParentSpan(provideStackFrame(self), span2);
}, withSpan = function() {
  let dataFirst = typeof arguments[0] != "string", name = dataFirst ? arguments[1] : arguments[0], traceOptions = addSpanStackTrace(arguments[2]);
  if (dataFirst) {
    let self = arguments[0];
    return useSpan(name, arguments[2], (span2) => withParentSpan(self, span2, traceOptions));
  }
  let fnArg = typeof arguments[1] == "function" ? arguments[1] : void 0, options = fnArg ? void 0 : arguments[1];
  return (self, ...args2) => useSpan(name, fnArg ? fnArg(...args2) : options, (span2) => withParentSpan(self, span2, traceOptions));
}, annotateSpans = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (effect2, ...args2) => updateService(effect2, TracerSpanAnnotations, (annotations) => {
  let newAnnotations = args2.length === 1 ? {
    ...annotations,
    ...args2[0]
  } : {
    ...annotations
  };
  return args2.length === 1 || assignProperty(newAnnotations, args2[0], args2[1]), newAnnotations;
})), annotateCurrentSpan = (...args2) => withFiber((fiber3) => {
  let span2 = fiber3.currentSpanLocal;
  if (span2 && span2.status._tag !== "Ended")
    if (args2.length === 1)
      for (let [key5, value3] of Object.entries(args2[0]))
        span2.attribute(key5, value3);
    else
      span2.attribute(args2[0], args2[1]);
  return void_;
}), currentSpan = /* @__PURE__ */ withFiber((fiber3) => {
  let span2 = fiber3.currentSpanLocal;
  return span2 ? succeed3(span2) : fail3(new NoSuchElementError());
}), currentParentSpan = /* @__PURE__ */ serviceOptional(ParentSpan), ClockRef = /* @__PURE__ */ Reference("effect/Clock", {
  defaultValue: () => new ClockImpl()
}), MAX_TIMER_MILLIS = 2 ** 31 - 1, ClockImpl = class {
  currentTimeMillisUnsafe() {
    return Date.now();
  }
  currentTimeMillis = /* @__PURE__ */ sync(() => this.currentTimeMillisUnsafe());
  currentTimeNanosUnsafe() {
    return wallTimeNanos();
  }
  currentTimeNanos = /* @__PURE__ */ sync(() => this.currentTimeNanosUnsafe());
  monotonicTimeNanosUnsafe() {
    return monotonicNowNanos();
  }
  monotonicTimeNanos = /* @__PURE__ */ sync(() => this.monotonicTimeNanosUnsafe());
  sleep(duration2) {
    return this.sleepMillis(toMillis(duration2));
  }
  sleepMillis(millis2) {
    return millis2 <= 0 ? yieldNow : Number.isFinite(millis2) ? callback((resume) => {
      let continuation = millis2 > MAX_TIMER_MILLIS ? this.sleepMillis(millis2 - MAX_TIMER_MILLIS) : void_, handle = setTimeout(() => resume(continuation), Math.min(millis2, MAX_TIMER_MILLIS));
      return sync(() => clearTimeout(handle));
    }) : never;
  }
}, nanosPerMilli = /* @__PURE__ */ BigInt(1e6), monotonicNowNanos = /* @__PURE__ */ (function() {
  let processHrtime = globalThis.process?.hrtime;
  if (typeof processHrtime?.bigint == "function")
    return () => processHrtime.bigint();
  if (typeof performance < "u" && typeof performance.now == "function")
    return () => BigInt(Math.round(performance.now() * 1e6));
  let previous = /* @__PURE__ */ BigInt(0);
  return () => {
    let current = BigInt(Date.now()) * nanosPerMilli;
    return current > previous && (previous = current), previous;
  };
})(), wallTimeNanos = /* @__PURE__ */ (function() {
  let reanchorThresholdNanos = /* @__PURE__ */ BigInt(1e9), origin;
  return () => {
    let monotonic = monotonicNowNanos(), wall = BigInt(Date.now()) * nanosPerMilli;
    if (origin === void 0)
      origin = wall - monotonic;
    else {
      let projected = origin + monotonic;
      (wall > projected ? wall - projected : projected - wall) > reanchorThresholdNanos && (origin = wall - monotonic);
    }
    return origin + monotonic;
  };
})(), clockWith = (f) => withFiber((fiber3) => f(fiber3.getRef(ClockRef))), sleep = (duration2) => clockWith((clock) => clock.sleep(fromInputUnsafe(duration2))), currentTimeMillis = /* @__PURE__ */ clockWith((clock) => clock.currentTimeMillis), currentTimeNanos = /* @__PURE__ */ clockWith((clock) => clock.currentTimeNanos), monotonicTimeNanos = /* @__PURE__ */ clockWith((clock) => clock.monotonicTimeNanos), TimeoutErrorTypeId = "~effect/Cause/TimeoutError";
var TimeoutError = class extends (/* @__PURE__ */ TaggedError("TimeoutError")) {
  [TimeoutErrorTypeId] = TimeoutErrorTypeId;
  constructor(message) {
    super({
      message
    });
  }
}, IllegalArgumentErrorTypeId = "~effect/Cause/IllegalArgumentError";
var IllegalArgumentError = class extends (/* @__PURE__ */ TaggedError("IllegalArgumentError")) {
  [IllegalArgumentErrorTypeId] = IllegalArgumentErrorTypeId;
  constructor(message) {
    super({
      message
    });
  }
}, ExceededCapacityErrorTypeId = "~effect/Cause/ExceededCapacityError";
var ExceededCapacityError = class extends (/* @__PURE__ */ TaggedError("ExceededCapacityError")) {
  [ExceededCapacityErrorTypeId] = ExceededCapacityErrorTypeId;
  constructor(message) {
    super({
      message
    });
  }
}, AsyncFiberErrorTypeId = "~effect/Cause/AsyncFiberError";
var AsyncFiberError = class extends (/* @__PURE__ */ TaggedError("AsyncFiberError")) {
  [AsyncFiberErrorTypeId] = AsyncFiberErrorTypeId;
  constructor(fiber3) {
    super({
      message: "An asynchronous Effect was executed with Effect.runSync",
      fiber: fiber3
    });
  }
}, UnknownErrorTypeId = "~effect/Cause/UnknownError";
var UnknownError = class extends (/* @__PURE__ */ TaggedError("UnknownError")) {
  [UnknownErrorTypeId] = UnknownErrorTypeId;
  constructor(cause, message) {
    super({
      message,
      cause
    });
  }
}, ConsoleRef = /* @__PURE__ */ Reference("effect/Console", {
  defaultValue: () => globalThis.console
}), logLevelToOrder = (level) => {
  switch (level) {
    case "All":
      return Number.MIN_SAFE_INTEGER;
    case "Fatal":
      return 5e4;
    case "Error":
      return 4e4;
    case "Warn":
      return 3e4;
    case "Info":
      return 2e4;
    case "Debug":
      return 1e4;
    case "Trace":
      return 0;
    case "None":
      return Number.MAX_SAFE_INTEGER;
  }
}, LogLevelOrder = /* @__PURE__ */ mapInput(Number2, logLevelToOrder), isLogLevelGreaterThan = /* @__PURE__ */ isGreaterThan(LogLevelOrder), CurrentLoggers = /* @__PURE__ */ Reference("effect/Logger/CurrentLoggers", {
  defaultValue: () => /* @__PURE__ */ new Set([defaultLogger, tracerLogger])
}), LogToStderr = /* @__PURE__ */ Reference("effect/Logger/LogToStderr", {
  defaultValue: constFalse
}), annotateLogsScoped = function() {
  let entries3 = typeof arguments[0] == "string" ? [[arguments[0], arguments[1]]] : Object.entries(arguments[0]);
  return uninterruptible(withFiber((fiber3) => {
    let prev = fiber3.getRef(CurrentLogAnnotations), next2 = {
      ...prev
    };
    for (let i = 0; i < entries3.length; i++) {
      let [key5, value3] = entries3[i];
      assignProperty(next2, key5, value3);
    }
    return fiber3.setContext(add(fiber3.context, CurrentLogAnnotations, next2)), scopeAddFinalizerExit(getUnsafe(fiber3.context, scopeTag), (_) => {
      let current = fiber3.getRef(CurrentLogAnnotations), next3 = {
        ...current
      };
      for (let i = 0; i < entries3.length; i++) {
        let [key5, value3] = entries3[i];
        current[key5] !== value3 && !Object.is(current[key5], value3) || (Object.hasOwn(prev, key5) ? assignProperty(next3, key5, prev[key5]) : delete next3[key5]);
      }
      return fiber3.setContext(add(fiber3.context, CurrentLogAnnotations, next3)), void_;
    });
  }));
}, LoggerTypeId = "~effect/Logger", LoggerProto = {
  [LoggerTypeId]: {
    _Message: identity,
    _Output: identity
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, loggerMake = (log2) => {
  let self = Object.create(LoggerProto);
  return self.log = log2, self;
}, formatLabel = (key5) => key5.replace(/[\s="]/g, "_"), formatLogSpan = (self, now2) => `${formatLabel(self[0])}=${now2 - self[1]}ms`;
var logWithLevel = (level) => (...message) => {
  let cause;
  for (let i = 0, len = message.length; i < len; i++) {
    let msg = message[i];
    isCause(msg) && (cause ? message.splice(i, 1) : message = message.slice(0, i).concat(message.slice(i + 1)), cause = cause ? causeFromReasons(cause.reasons.concat(msg.reasons)) : msg, i--);
  }
  return cause === void 0 && (cause = causeEmpty), withFiber((fiber3) => {
    let logLevel = level ?? fiber3.cache.logLevel;
    if (isLogLevelGreaterThan(fiber3.cache.minimumLogLevel, logLevel))
      return void_;
    let clock = fiber3.getRef(ClockRef), loggers = fiber3.getRef(CurrentLoggers);
    if (loggers.size > 0) {
      let date = new Date(clock.currentTimeMillisUnsafe());
      for (let logger of loggers)
        logger.log({
          cause,
          fiber: fiber3,
          date,
          logLevel,
          message
        });
    }
    return void_;
  });
};
var colors = {
  bold: "1",
  red: "31",
  green: "32",
  yellow: "33",
  blue: "34",
  cyan: "36",
  white: "37",
  gray: "90",
  black: "30",
  bgBrightRed: "101"
}, logLevelColors = {
  None: [],
  All: [],
  Trace: [colors.gray],
  Debug: [colors.blue],
  Info: [colors.green],
  Warn: [colors.yellow],
  Error: [colors.red],
  Fatal: [colors.bgBrightRed, colors.black]
};
var defaultDateFormat = (date) => `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}:${date.getSeconds().toString().padStart(2, "0")}.${date.getMilliseconds().toString().padStart(3, "0")}`;
var defaultLogger = /* @__PURE__ */ loggerMake(({
  cause,
  date,
  fiber: fiber3,
  logLevel,
  message
}) => {
  let message_ = Array.isArray(message) ? message.slice() : [message];
  cause.reasons.length > 0 && message_.push(causePretty(cause));
  let now2 = date.getTime(), spans = fiber3.getRef(CurrentLogSpans), spanString = "";
  for (let span2 of spans)
    spanString += ` ${formatLogSpan(span2, now2)}`;
  let annotations = fiber3.getRef(CurrentLogAnnotations);
  Object.keys(annotations).length > 0 && message_.push(annotations);
  let console = fiber3.getRef(ConsoleRef);
  (fiber3.getRef(LogToStderr) ? console.error : console.log)(`[${defaultDateFormat(date)}] ${logLevel.toUpperCase()} (#${fiber3.id})${spanString}:`, ...message_);
}), tracerLogger = /* @__PURE__ */ loggerMake(({
  cause,
  fiber: fiber3,
  logLevel,
  message
}) => {
  let clock = fiber3.getRef(ClockRef), annotations = fiber3.getRef(CurrentLogAnnotations), span2 = fiber3.cache.span;
  if (span2 === void 0 || span2._tag === "ExternalSpan" || span2.status._tag === "Ended") return;
  let attributes = {};
  for (let [key5, value3] of Object.entries(annotations))
    assignProperty(attributes, key5, value3);
  attributes["effect.fiberId"] = fiber3.id, attributes["effect.logLevel"] = logLevel.toUpperCase(), cause.reasons.length > 0 && (attributes["effect.cause"] = causePretty(cause)), span2.event(toStringUnknown(Array.isArray(message) && message.length === 1 ? message[0] : message), clock.currentTimeNanosUnsafe(), attributes);
});
function interruptChildrenPatch() {
  fiberMiddleware.interruptChildren ??= fiberInterruptChildren;
}
var undefined_ = /* @__PURE__ */ succeed3(void 0);
var withErrorReporting = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, options) => onError(self, (cause) => withFiber((fiber3) => (reportCauseUnsafe(fiber3, cause, options?.defectsOnly), void_)))), reportCauseUnsafe = (fiber3, cause, defectsOnly) => {
  let reporters = fiber3.getRef(CurrentErrorReporters);
  if (reporters.size === 0 || defectsOnly && !hasDies(cause)) return;
  let opts = {
    cause,
    fiber: fiber3,
    timestamp: fiber3.getRef(ClockRef).currentTimeNanosUnsafe()
  };
  reporters.forEach((reporter) => reporter.report(opts));
};

// ../../node_modules/effect/dist/Cause.js
var isCause2 = isCause, isReason = isCauseReason, isFailReason2 = isFailReason;
var fromReasons = causeFromReasons;
var die2 = causeDie;
var makeFailReason = (error) => new Fail(error), makeDieReason = (defect) => new Die(defect), makeInterruptReason2 = makeInterruptReason, hasInterruptsOnly2 = hasInterruptsOnly, map6 = causeMap;
var squash = causeSquash;
var filterInterruptors = causeFilterInterruptors;
var pretty = causePretty;
var isDone2 = isDone;
var done2 = done;
var IllegalArgumentError2 = IllegalArgumentError;

// ../../node_modules/effect/dist/Effect.js
var Effect_exports = {};
__export(Effect_exports, {
  Do: () => Do2,
  Transaction: () => Transaction,
  TypeId: () => TypeId14,
  abortSignal: () => abortSignal2,
  acquireDisposable: () => acquireDisposable2,
  acquireRelease: () => acquireRelease2,
  acquireUseRelease: () => acquireUseRelease2,
  addFinalizer: () => addFinalizer2,
  all: () => all3,
  andThen: () => andThen2,
  annotateCurrentSpan: () => annotateCurrentSpan2,
  annotateLogs: () => annotateLogs,
  annotateLogsScoped: () => annotateLogsScoped2,
  annotateSpans: () => annotateSpans2,
  as: () => as2,
  asSome: () => asSome2,
  asVoid: () => asVoid2,
  awaitAllChildren: () => awaitAllChildren2,
  bind: () => bind3,
  bindTo: () => bindTo3,
  cached: () => cached2,
  cachedInvalidateWithTTL: () => cachedInvalidateWithTTL2,
  cachedWithTTL: () => cachedWithTTL2,
  callback: () => callback2,
  catch: () => catch_3,
  catchCause: () => catchCause3,
  catchCauseFilter: () => catchCauseFilter2,
  catchCauseIf: () => catchCauseIf2,
  catchDefect: () => catchDefect2,
  catchEager: () => catchEager2,
  catchFilter: () => catchFilter2,
  catchIf: () => catchIf2,
  catchNoSuchElement: () => catchNoSuchElement2,
  catchReason: () => catchReason2,
  catchReasons: () => catchReasons2,
  catchTag: () => catchTag3,
  catchTags: () => catchTags2,
  clockWith: () => clockWith3,
  context: () => context2,
  contextWith: () => contextWith2,
  currentParentSpan: () => currentParentSpan2,
  currentSpan: () => currentSpan2,
  delay: () => delay2,
  die: () => die3,
  effectify: () => effectify,
  ensuring: () => ensuring2,
  eventually: () => eventually2,
  exit: () => exit2,
  fail: () => fail5,
  failCause: () => failCause3,
  failCauseSync: () => failCauseSync2,
  failSync: () => failSync2,
  fiber: () => fiber2,
  fiberId: () => fiberId2,
  filter: () => filter4,
  filterMap: () => filterMap2,
  filterMapEffect: () => filterMapEffect2,
  filterMapOrElse: () => filterMapOrElse2,
  filterMapOrFail: () => filterMapOrFail2,
  filterOrElse: () => filterOrElse2,
  filterOrFail: () => filterOrFail2,
  findFirst: () => findFirst4,
  findFirstFilter: () => findFirstFilter2,
  firstSuccessOf: () => firstSuccessOf2,
  flatMap: () => flatMap5,
  flatMapEager: () => flatMapEager2,
  flatten: () => flatten4,
  flip: () => flip2,
  fn: () => fn2,
  fnUntraced: () => fnUntraced2,
  fnUntracedEager: () => fnUntracedEager2,
  forEach: () => forEach2,
  forever: () => forever3,
  forkChild: () => forkChild2,
  forkDetach: () => forkDetach2,
  forkIn: () => forkIn2,
  forkScoped: () => forkScoped2,
  fromNullishOr: () => fromNullishOr3,
  fromOption: () => fromOption4,
  fromResult: () => fromResult2,
  gen: () => gen2,
  head: () => head2,
  ignore: () => ignore2,
  ignoreCause: () => ignoreCause2,
  interrupt: () => interrupt2,
  interruptible: () => interruptible2,
  interruptibleMask: () => interruptibleMask2,
  isEffect: () => isEffect2,
  isFailure: () => isFailure5,
  isSuccess: () => isSuccess5,
  let: () => let_3,
  linkSpans: () => linkSpans2,
  log: () => log,
  logDebug: () => logDebug,
  logError: () => logError,
  logFatal: () => logFatal,
  logInfo: () => logInfo,
  logTrace: () => logTrace,
  logWarning: () => logWarning,
  logWithLevel: () => logWithLevel2,
  makeSpan: () => makeSpan2,
  makeSpanScoped: () => makeSpanScoped2,
  map: () => map8,
  mapBoth: () => mapBoth2,
  mapBothEager: () => mapBothEager2,
  mapEager: () => mapEager2,
  mapError: () => mapError3,
  mapErrorEager: () => mapErrorEager2,
  match: () => match5,
  matchCause: () => matchCause2,
  matchCauseEager: () => matchCauseEager2,
  matchCauseEffect: () => matchCauseEffect2,
  matchCauseEffectEager: () => matchCauseEffectEager2,
  matchEager: () => matchEager2,
  matchEffect: () => matchEffect3,
  never: () => never2,
  onError: () => onError2,
  onErrorFilter: () => onErrorFilter2,
  onErrorIf: () => onErrorIf2,
  onExit: () => onExit2,
  onExitFilter: () => onExitFilter2,
  onExitIf: () => onExitIf2,
  onExitPrimitive: () => onExitPrimitive2,
  onInterrupt: () => onInterrupt2,
  option: () => option2,
  orDie: () => orDie3,
  orElseSucceed: () => orElseSucceed2,
  partition: () => partition3,
  promise: () => promise2,
  provide: () => provide4,
  provideContext: () => provideContext2,
  provideService: () => provideService2,
  provideServiceEffect: () => provideServiceEffect2,
  race: () => race2,
  raceAll: () => raceAll2,
  raceAllFirst: () => raceAllFirst2,
  raceFirst: () => raceFirst2,
  reduce: () => reduce2,
  repeat: () => repeat2,
  repeatOrElse: () => repeatOrElse2,
  replicate: () => replicate2,
  replicateEffect: () => replicateEffect2,
  request: () => request2,
  requestUnsafe: () => requestUnsafe2,
  result: () => result2,
  retry: () => retry2,
  retryOrElse: () => retryOrElse2,
  runCallback: () => runCallback2,
  runCallbackWith: () => runCallbackWith2,
  runFork: () => runFork2,
  runForkWith: () => runForkWith2,
  runPromise: () => runPromise2,
  runPromiseExit: () => runPromiseExit2,
  runPromiseExitWith: () => runPromiseExitWith2,
  runPromiseWith: () => runPromiseWith2,
  runSync: () => runSync2,
  runSyncExit: () => runSyncExit2,
  runSyncExitWith: () => runSyncExitWith2,
  runSyncWith: () => runSyncWith2,
  sandbox: () => sandbox2,
  satisfiesErrorType: () => satisfiesErrorType2,
  satisfiesServicesType: () => satisfiesServicesType2,
  satisfiesSuccessType: () => satisfiesSuccessType2,
  schedule: () => schedule,
  scheduleFrom: () => scheduleFrom2,
  scope: () => scope2,
  scoped: () => scoped2,
  scopedWith: () => scopedWith2,
  service: () => service2,
  serviceOption: () => serviceOption2,
  setContext: () => setContext2,
  sleep: () => sleep2,
  spanAnnotations: () => spanAnnotations2,
  spanLinks: () => spanLinks2,
  succeed: () => succeed6,
  succeedNone: () => succeedNone2,
  succeedSome: () => succeedSome2,
  suspend: () => suspend3,
  sync: () => sync3,
  tap: () => tap4,
  tapCause: () => tapCause3,
  tapCauseFilter: () => tapCauseFilter2,
  tapCauseIf: () => tapCauseIf2,
  tapDefect: () => tapDefect2,
  tapError: () => tapError3,
  tapErrorTag: () => tapErrorTag2,
  timed: () => timed2,
  timeout: () => timeout2,
  timeoutOption: () => timeoutOption2,
  timeoutOrElse: () => timeoutOrElse2,
  tracer: () => tracer2,
  track: () => track,
  trackDefects: () => trackDefects,
  trackDuration: () => trackDuration,
  trackErrors: () => trackErrors,
  trackSuccesses: () => trackSuccesses,
  transposeOption: () => transposeOption2,
  try: () => try_3,
  tryPromise: () => tryPromise2,
  tx: () => tx,
  txRetry: () => txRetry,
  undefined: () => undefined_2,
  uninterruptible: () => uninterruptible2,
  uninterruptibleMask: () => uninterruptibleMask2,
  unwrapReason: () => unwrapReason2,
  updateContext: () => updateContext2,
  updateService: () => updateService3,
  updateServiceScoped: () => updateServiceScoped2,
  useSpan: () => useSpan2,
  validate: () => validate2,
  void: () => void_3,
  when: () => when2,
  whileLoop: () => whileLoop2,
  withErrorReporting: () => withErrorReporting2,
  withExecutionPlan: () => withExecutionPlan2,
  withFiber: () => withFiber2,
  withFiberSucceed: () => withFiberSucceed2,
  withLogSpan: () => withLogSpan,
  withLogger: () => withLogger,
  withParentSpan: () => withParentSpan3,
  withSpan: () => withSpan3,
  withSpanScoped: () => withSpanScoped2,
  withTracer: () => withTracer2,
  withTracerEnabled: () => withTracerEnabled2,
  withTracerTiming: () => withTracerTiming2,
  yieldNow: () => yieldNow2,
  yieldNowWith: () => yieldNowWith2,
  zip: () => zip2,
  zipWith: () => zipWith2
});

// ../../node_modules/effect/dist/Exit.js
var isExit2 = isExit, succeed4 = exitSucceed, failCause2 = exitFailCause, fail4 = exitFail;
var void_2 = exitVoid;
var isSuccess4 = exitIsSuccess, isFailure4 = exitIsFailure;

// ../../node_modules/effect/dist/Layer.js
var Layer_exports = {};
__export(Layer_exports, {
  CurrentMemoMap: () => CurrentMemoMap,
  build: () => build,
  buildWithMemoMap: () => buildWithMemoMap,
  buildWithScope: () => buildWithScope,
  catch: () => catch_2,
  catchCause: () => catchCause2,
  catchTag: () => catchTag2,
  effect: () => effect,
  effectContext: () => effectContext,
  effectDiscard: () => effectDiscard,
  empty: () => empty4,
  flatMap: () => flatMap4,
  forkMemoMap: () => forkMemoMap,
  forkMemoMapUnsafe: () => forkMemoMapUnsafe,
  fresh: () => fresh,
  fromBuild: () => fromBuild,
  fromBuildMemo: () => fromBuildMemo,
  isLayer: () => isLayer,
  launch: () => launch,
  makeMemoMap: () => makeMemoMap,
  makeMemoMapUnsafe: () => makeMemoMapUnsafe,
  merge: () => merge3,
  mergeAll: () => mergeAll2,
  mock: () => mock,
  orDie: () => orDie2,
  parentSpan: () => parentSpan,
  provide: () => provide2,
  provideMerge: () => provideMerge,
  satisfiesErrorType: () => satisfiesErrorType,
  satisfiesServicesType: () => satisfiesServicesType,
  satisfiesSuccessType: () => satisfiesSuccessType,
  span: () => span,
  succeed: () => succeed5,
  succeedContext: () => succeedContext,
  suspend: () => suspend2,
  sync: () => sync2,
  syncContext: () => syncContext,
  tap: () => tap2,
  tapCause: () => tapCause2,
  tapError: () => tapError2,
  unwrap: () => unwrap,
  updateService: () => updateService2,
  withParentSpan: () => withParentSpan2,
  withSpan: () => withSpan2
});

// ../../node_modules/effect/dist/Deferred.js
var TypeId5 = "~effect/Deferred";
var DeferredProto = {
  [TypeId5]: {
    _A: identity,
    _E: identity
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, DeferredImpl = function() {
  this.resumes = void 0, this.effect = void 0;
};
DeferredImpl.prototype = DeferredProto;
var makeUnsafe2 = () => new DeferredImpl();
var _await = (self) => callback((resume) => self.effect ? resume(self.effect) : (self.resumes ??= [], self.resumes.push(resume), sync(() => {
  let resumes = self.resumes;
  if (resumes === void 0) return;
  let index2 = resumes.indexOf(resume);
  index2 >= 0 && resumes.splice(index2, 1);
})));
var completeWith = /* @__PURE__ */ dual(2, (self, effect2) => sync(() => doneUnsafe(self, effect2))), done3 = completeWith;
var doneUnsafe = (self, effect2) => {
  if (self.effect) return !1;
  if (self.effect = effect2, self.resumes) {
    let resumes = self.resumes;
    self.resumes = void 0;
    for (let i = 0; i < resumes.length; i++)
      resumes[i](effect2);
  }
  return !0;
}, into = /* @__PURE__ */ dual(2, (self, deferred) => uninterruptibleMask((restore) => flatMap3(exit(restore(self)), (exit3) => done3(deferred, exit3))));

// ../../node_modules/effect/dist/References.js
var CurrentLogAnnotations2 = CurrentLogAnnotations;
var CurrentLogSpans2 = CurrentLogSpans, CurrentStackFrame2 = CurrentStackFrame;

// ../../node_modules/effect/dist/Scope.js
var Scope = scopeTag;
var makeUnsafe3 = scopeMakeUnsafe, provide = provideScope;
var forkUnsafe2 = scopeForkUnsafe, close = scopeClose;

// ../../node_modules/effect/dist/Layer.js
var TypeId6 = "~effect/Layer", MemoMapTypeId = "~effect/Layer/MemoMap", makeMemoMapEntry = (memoMap, layer) => {
  let entry = {
    observers: 0,
    deferred: makeUnsafe2(),
    scope: makeUnsafe3(),
    finalizer: (exit3) => suspend(() => --entry.observers > 0 ? void_ : (memoMap.map.delete(layer), close(entry.scope, exit3)))
  };
  return entry;
}, memoMapObserve = (entry, scope3) => scope3.state._tag === "Closed" ? !1 : (entry.observers++, scopeAddFinalizerUnsafe(scope3, {}, entry.finalizer), !0), isLayer = (u) => hasProperty(u, TypeId6), LayerProto = {
  [TypeId6]: {
    _ROut: identity,
    _E: identity,
    _RIn: identity
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, fromBuildUnsafe = (build2) => {
  let self = Object.create(LayerProto);
  return self.build = build2, self;
}, fromBuild = (build2) => fromBuildUnsafe((memoMap, scope3) => {
  let layerScope = forkUnsafe2(scope3);
  return onExit(build2(memoMap, layerScope), (exit3) => exit3._tag === "Failure" ? close(layerScope, exit3) : void_);
}), fromBuildMemo = (build2) => {
  let self = fromBuild((memoMap, scope3) => memoMap.getOrElseMemoize(self, scope3, build2));
  return self;
}, MemoMapImpl = class {
  get [MemoMapTypeId]() {
    return MemoMapTypeId;
  }
  parent;
  constructor(parent) {
    this.parent = parent;
  }
  map = /* @__PURE__ */ new Map();
  get(layer, scope3) {
    let local = this.map.get(layer);
    return local ? (memoMapObserve(local, scope3), local.deferred.effect ?? _await(local.deferred)) : this.parent?.get(layer, scope3);
  }
  getOrElseMemoize(layer, scope3, build2) {
    return suspend(() => {
      let deferred;
      return onExitPrimitive(suspend(() => {
        let existing = this.get(layer, scope3);
        if (existing) return existing;
        let entry = makeMemoMapEntry(this, layer);
        return memoMapObserve(entry, scope3) ? (deferred = entry.deferred, this.map.set(layer, entry), build2(this, entry.scope)) : build2(this, scope3);
      }), (exit3) => {
        deferred && doneUnsafe(deferred, exit3);
      });
    });
  }
}, makeMemoMapUnsafe = () => new MemoMapImpl(), forkMemoMapUnsafe = (parent) => new MemoMapImpl(parent), makeMemoMap = /* @__PURE__ */ sync(makeMemoMapUnsafe), forkMemoMap = (parent) => sync(() => forkMemoMapUnsafe(parent)), CurrentMemoMap = class _CurrentMemoMap extends (/* @__PURE__ */ Service()("effect/Layer/CurrentMemoMap")) {
  static forkOrCreate(self) {
    let current = getOrUndefined2(self, _CurrentMemoMap);
    return current ? forkMemoMapUnsafe(current) : makeMemoMapUnsafe();
  }
}, buildWithMemoMap = /* @__PURE__ */ dual(3, (self, memoMap, scope3) => provideService(map5(suspend(() => self.build(memoMap, scope3)), add(CurrentMemoMap, memoMap)), CurrentMemoMap, memoMap)), build = (self) => withFiber((fiber3) => buildWithMemoMap(self, CurrentMemoMap.forkOrCreate(fiber3.context), getUnsafe(fiber3.context, Scope))), buildWithScope = /* @__PURE__ */ dual(2, (self, scope3) => withFiber((fiber3) => buildWithMemoMap(self, CurrentMemoMap.forkOrCreate(fiber3.context), scope3))), succeed5 = function() {
  return arguments.length === 1 ? (resource) => succeedContext(make5(arguments[0], resource)) : succeedContext(make5(arguments[0], arguments[1]));
}, succeedContext = (context3) => fromBuildUnsafe(constant(succeed3(context3))), empty4 = /* @__PURE__ */ succeedContext(/* @__PURE__ */ empty()), sync2 = function() {
  return arguments.length === 1 ? (evaluate2) => syncContext(() => make5(arguments[0], evaluate2())) : syncContext(() => make5(arguments[0], arguments[1]()));
}, syncContext = (evaluate2) => fromBuildMemo(constant(sync(evaluate2))), effect = function() {
  return arguments.length === 1 ? (effect2) => effectImpl(arguments[0], effect2) : effectImpl(arguments[0], arguments[1]);
}, effectImpl = (service3, effect2) => effectContext(map5(effect2, (value3) => make5(service3, value3))), effectContext = (effect2) => fromBuildMemo((_, scope3) => provide(effect2, scope3)), effectDiscard = (effect2) => effectContext(as(effect2, empty())), suspend2 = (evaluate2) => fromBuildMemo((memoMap, scope3) => suspend(() => evaluate2().build(memoMap, scope3))), unwrapKey = /* @__PURE__ */ Service("effect/Layer/unwrap"), unwrap = (self) => flatMap4(effect(unwrapKey)(self), get(unwrapKey)), mergeAllEffect = (layers, memoMap, scope3) => {
  let parentScope = forkUnsafe2(scope3, "parallel");
  return forEach(layers, (layer) => layer.build(memoMap, forkUnsafe2(parentScope, "sequential")), {
    concurrency: layers.length
  }).pipe(map5((context3) => mergeAll(...context3)));
}, mergeAll2 = (...layers) => fromBuildMemo((memoMap, scope3) => mergeAllEffect(layers, memoMap, scope3)), merge3 = /* @__PURE__ */ dual(2, (self, that) => mergeAll2(self, ...Array.isArray(that) ? that : [that])), provideWith = (self, that, f) => fromBuildMemo((memoMap, scope3) => flatMap3(Array.isArray(that) ? mergeAllEffect(that, memoMap, scope3) : that.build(memoMap, scope3), (context3) => self.build(memoMap, scope3).pipe(provideContext(context3), map5((merged) => f(merged, context3))))), provide2 = /* @__PURE__ */ dual(2, (self, that) => provideWith(self, that, identity)), provideMerge = /* @__PURE__ */ dual(2, (self, that) => provideWith(self, that, (self2, that2) => merge(that2, self2))), flatMap4 = /* @__PURE__ */ dual(2, (self, f) => fromBuild((memoMap, scope3) => flatMap3(self.build(memoMap, scope3), (context3) => f(context3).build(memoMap, scope3)))), tap2 = /* @__PURE__ */ dual(2, (self, f) => fromBuild((memoMap, scope3) => flatMap3(self.build(memoMap, scope3), (context3) => provide(as(f(context3), context3), scope3)))), tapError2 = /* @__PURE__ */ dual(2, (self, f) => fromBuild((memoMap, scope3) => catch_(self.build(memoMap, scope3), (error) => provide(andThen(f(error), fail3(error)), scope3)))), tapCause2 = /* @__PURE__ */ dual(2, (self, f) => fromBuild((memoMap, scope3) => catchCause(self.build(memoMap, scope3), (cause) => provide(andThen(f(cause), failCause(cause)), scope3)))), orDie2 = (self) => fromBuildUnsafe((memoMap, scope3) => orDie(self.build(memoMap, scope3))), catch_2 = /* @__PURE__ */ dual(2, (self, onError3) => fromBuildUnsafe((memoMap, scope3) => catch_(self.build(memoMap, scope3), (e) => onError3(e).build(memoMap, scope3))));
var catchTag2 = /* @__PURE__ */ dual(3, (self, k, f) => fromBuildUnsafe((memoMap, scope3) => catchTag(self.build(memoMap, scope3), k, (error) => f(error).build(memoMap, scope3)))), catchCause2 = /* @__PURE__ */ dual(2, (self, onError3) => fromBuildUnsafe((memoMap, scope3) => catchCause(self.build(memoMap, scope3), (cause) => onError3(cause).build(memoMap, scope3)))), updateService2 = /* @__PURE__ */ dual(3, (layer, service3, f) => provide2(layer, effect(service3, map5(service3, f)))), fresh = (self) => fromBuildUnsafe((_, scope3) => self.build(makeMemoMapUnsafe(), scope3)), launch = (self) => scoped(andThen(build(self), never)), mock = function() {
  return arguments.length === 1 ? (implementation) => mockImpl(arguments[0], implementation) : mockImpl(arguments[0], arguments[1]);
}, mockImpl = (service3, implementation) => succeed5(service3)(new Proxy({
  ...implementation
}, {
  get(target, prop, _receiver) {
    if (prop in target)
      return target[prop];
    let prevLimit = getStackTraceLimit();
    setStackTraceLimit(2);
    let error = new Error(`${service3.key}: Unimplemented method "${prop.toString()}"`);
    return setStackTraceLimit(prevLimit), error.name = "UnimplementedError", makeUnimplemented(error);
  },
  has: constTrue
})), makeUnimplemented = (error) => {
  let dead = Object.assign(die(error), {
    [StreamTypeId]: StreamTypeId,
    channel: {
      [ChannelTypeId]: ChannelTypeId,
      transform: () => succeed3(dead),
      pipe() {
        return pipeArguments(this, arguments);
      }
    },
    [ChannelTypeId]: ChannelTypeId,
    transform: () => succeed3(dead)
  });
  function unimplemented() {
    return dead;
  }
  return Object.assign(unimplemented, dead), Object.setPrototypeOf(unimplemented, Object.getPrototypeOf(dead)), unimplemented;
}, StreamTypeId = "~effect/Stream", ChannelTypeId = "~effect/Channel", satisfiesSuccessType = () => (layer) => layer, satisfiesErrorType = () => (layer) => layer, satisfiesServicesType = () => (layer) => layer, span = (name, options) => (options = addSpanStackTrace(options), effect(ParentSpan, options?.onEnd ? tap(makeSpanScoped(name, options), (span2) => addFinalizer((exit3) => options.onEnd(span2, exit3))) : makeSpanScoped(name, options))), parentSpan = (span2) => succeedContext(ParentSpan.context(span2)), withSpan2 = function() {
  let dataFirst = typeof arguments[0] != "string", name = dataFirst ? arguments[1] : arguments[0], options = addSpanStackTrace(dataFirst ? arguments[2] : arguments[1]);
  if (dataFirst) {
    let self = arguments[0];
    return unwrap(map5(options?.onEnd !== void 0 ? tap(makeSpanScoped(name, options), (span2) => addFinalizer((exit3) => options.onEnd(span2, exit3))) : makeSpanScoped(name, options), (span2) => withParentSpan2(self, span2, options)));
  }
  return (self) => unwrap(map5(options?.onEnd !== void 0 ? tap(makeSpanScoped(name, options), (span2) => addFinalizer((exit3) => options.onEnd(span2, exit3))) : makeSpanScoped(name, options), (span2) => withParentSpan2(self, span2, options)));
}, withParentSpan2 = function() {
  let dataFirst = isLayer(arguments[0]), span2 = dataFirst ? arguments[1] : arguments[0], options = dataFirst ? arguments[2] : arguments[1], provideStackFrame = identity;
  span2._tag === "Span" && (options = addSpanStackTrace(options), provideStackFrame = provideSpanStackFrame2(span2.name, options?.captureStackTrace));
  let parentSpanLayer = parentSpan(span2);
  return dataFirst ? provide2(provideStackFrame(arguments[0]), parentSpanLayer) : (self) => provide2(provideStackFrame(self), parentSpanLayer);
}, provideSpanStackFrame2 = (name, stack) => (stack = typeof stack == "function" ? stack : constUndefined, updateService2(CurrentStackFrame2, (parent) => ({
  name,
  stack,
  parent
})));

// ../../node_modules/effect/dist/Schedule.js
var Schedule_exports = {};
__export(Schedule_exports, {
  CurrentMetadata: () => CurrentMetadata,
  addDelay: () => addDelay,
  concat: () => concat,
  concatResult: () => concatResult,
  cron: () => cron,
  duration: () => duration,
  during: () => during,
  exponential: () => exponential,
  fibonacci: () => fibonacci,
  fixed: () => fixed,
  forever: () => forever2,
  fromStep: () => fromStep,
  fromStepWithMetadata: () => fromStepWithMetadata,
  identity: () => identity_,
  isSchedule: () => isSchedule,
  jittered: () => jittered,
  map: () => map7,
  max: () => max4,
  min: () => min4,
  modifyDelay: () => modifyDelay,
  once: () => once,
  passthrough: () => passthrough,
  recurs: () => recurs,
  setInputType: () => setInputType,
  spaced: () => spaced,
  tap: () => tap3,
  toStep: () => toStep,
  toStepWithMetadata: () => toStepWithMetadata,
  toStepWithSleep: () => toStepWithSleep,
  upTo: () => upTo,
  while: () => while_,
  windowed: () => windowed
});

// ../../node_modules/effect/dist/Clock.js
var Clock_exports = {};
__export(Clock_exports, {
  Clock: () => Clock,
  clockWith: () => clockWith2,
  currentTimeMillis: () => currentTimeMillis2,
  currentTimeNanos: () => currentTimeNanos2,
  monotonicTimeNanos: () => monotonicTimeNanos2
});
var Clock = ClockRef, clockWith2 = clockWith, currentTimeMillis2 = currentTimeMillis, currentTimeNanos2 = currentTimeNanos, monotonicTimeNanos2 = monotonicTimeNanos;

// ../../node_modules/effect/dist/internal/dateTime.js
var TypeId7 = "~effect/DateTime", TimeZoneTypeId = "~effect/DateTime/TimeZone", Proto2 = {
  [TypeId7]: TypeId7,
  pipe() {
    return pipeArguments(this, arguments);
  },
  [NodeInspectSymbol]() {
    return this.toString();
  },
  toJSON() {
    return toDateUtc(this).toJSON();
  }
}, ProtoUtc = {
  ...Proto2,
  _tag: "Utc",
  [symbol]() {
    return number(this.epochMilliseconds);
  },
  [symbol2](that) {
    return isDateTime(that) && that._tag === "Utc" && this.epochMilliseconds === that.epochMilliseconds;
  },
  toString() {
    return `DateTime.Utc(${toDateUtc(this).toJSON()})`;
  }
}, ProtoZoned = {
  ...Proto2,
  _tag: "Zoned",
  [symbol]() {
    return combine(number(this.epochMilliseconds))(hash(this.zone));
  },
  [symbol2](that) {
    return isDateTime(that) && that._tag === "Zoned" && this.epochMilliseconds === that.epochMilliseconds && equals(this.zone, that.zone);
  },
  toString() {
    return `DateTime.Zoned(${formatIsoZoned(this)})`;
  }
}, ProtoTimeZone = {
  [TimeZoneTypeId]: TimeZoneTypeId,
  [NodeInspectSymbol]() {
    return this.toString();
  }
}, ProtoTimeZoneNamed = {
  ...ProtoTimeZone,
  _tag: "Named",
  [symbol]() {
    return string(`Named:${this.id}`);
  },
  [symbol2](that) {
    return isTimeZone(that) && that._tag === "Named" && this.id === that.id;
  },
  toString() {
    return `TimeZone.Named(${this.id})`;
  },
  toJSON() {
    return {
      _id: "TimeZone",
      _tag: "Named",
      id: this.id
    };
  }
}, ProtoTimeZoneOffset = {
  ...ProtoTimeZone,
  _tag: "Offset",
  [symbol]() {
    return string(`Offset:${this.offset}`);
  },
  [symbol2](that) {
    return isTimeZone(that) && that._tag === "Offset" && this.offset === that.offset;
  },
  toString() {
    return `TimeZone.Offset(${offsetToString(this.offset)})`;
  },
  toJSON() {
    return {
      _id: "TimeZone",
      _tag: "Offset",
      offset: this.offset
    };
  }
}, makeZonedProto = (epochMillis, zone, partsUtc) => {
  let self = Object.create(ProtoZoned);
  return self.epochMilliseconds = epochMillis, self.zone = zone, Object.defineProperty(self, "partsUtc", {
    value: partsUtc,
    enumerable: !1,
    writable: !0
  }), Object.defineProperty(self, "adjustedEpochMillis", {
    value: void 0,
    enumerable: !1,
    writable: !0
  }), Object.defineProperty(self, "partsAdjusted", {
    value: void 0,
    enumerable: !1,
    writable: !0
  }), self;
}, isDateTime = (u) => hasProperty(u, TypeId7), isDateTimeArgs = (args2) => isDateTime(args2[0]), isTimeZone = (u) => hasProperty(u, TimeZoneTypeId), isTimeZoneOffset = (u) => isTimeZone(u) && u._tag === "Offset", isTimeZoneNamed = (u) => isTimeZone(u) && u._tag === "Named", isUtc = (self) => self._tag === "Utc", isZoned = (self) => self._tag === "Zoned", Equivalence2 = /* @__PURE__ */ make3((a, b) => a.epochMilliseconds === b.epochMilliseconds);
var makeUtc = (epochMillis) => {
  let self = Object.create(ProtoUtc);
  return self.epochMilliseconds = epochMillis, Object.defineProperty(self, "partsUtc", {
    value: void 0,
    enumerable: !1,
    writable: !0
  }), self;
}, fromDateUnsafe = (date) => {
  let epochMillis = date.getTime();
  if (Number.isNaN(epochMillis))
    throw new IllegalArgumentError2("Invalid date");
  return makeUtc(epochMillis);
}, makeUnsafe4 = (input) => {
  if (isDateTime(input))
    return input;
  if (input instanceof Date)
    return fromDateUnsafe(input);
  if (typeof input == "object") {
    if ("epochMilliseconds" in input)
      return fromDateUnsafe(new Date(input.epochMilliseconds));
    let date = /* @__PURE__ */ new Date(0);
    return setPartsDate(date, input), fromDateUnsafe(date);
  } else if (typeof input == "string" && !hasZone(input))
    return fromDateUnsafe(/* @__PURE__ */ new Date(input + "Z"));
  return fromDateUnsafe(new Date(input));
}, hasZone = (input) => /Z|GMT|[+-]\d{2}$|[+-]\d{2}:?\d{2}$|\]$/.test(input) || /z$|gmt$/i.test(input), minEpochMillis = -864e13 + 720 * 60 * 1e3, maxEpochMillis = 864e13 - 840 * 60 * 1e3, makeZonedUnsafe = (input, options) => {
  let timeZoneOption = options?.timeZone;
  if (timeZoneOption === void 0 && isDateTime(input) && isZoned(input))
    return input;
  let self = makeUnsafe4(input);
  if (self.epochMilliseconds < minEpochMillis || self.epochMilliseconds > maxEpochMillis)
    throw new RangeError(`Epoch millis out of range: ${self.epochMilliseconds}`);
  timeZoneOption === void 0 && typeof input == "object" && "timeZoneId" in input && (timeZoneOption = input.timeZoneId);
  let zone;
  if (timeZoneOption === void 0) {
    let offset = new Date(self.epochMilliseconds).getTimezoneOffset() * -60 * 1e3;
    zone = zoneMakeOffset(offset);
  } else if (isTimeZone(timeZoneOption))
    zone = timeZoneOption;
  else if (typeof timeZoneOption == "number")
    zone = zoneMakeOffset(timeZoneOption);
  else {
    let parsedZone = zoneFromString(timeZoneOption);
    if (isNone2(parsedZone))
      throw new IllegalArgumentError2(`Invalid time zone: ${timeZoneOption}`);
    zone = parsedZone.value;
  }
  return options?.adjustForTimeZone !== !0 ? makeZonedProto(self.epochMilliseconds, zone, self.partsUtc) : makeZonedFromAdjusted(self.epochMilliseconds, zone, options?.disambiguation ?? "compatible");
}, makeZoned = /* @__PURE__ */ liftThrowable(makeZonedUnsafe), make8 = /* @__PURE__ */ liftThrowable(makeUnsafe4), zonedStringRegExp = /^(.{17,35})\[(.+)\]$/, makeZonedFromString = (input) => {
  let match7 = zonedStringRegExp.exec(input);
  if (match7 === null) {
    let offset = parseOffset(input);
    return offset !== null ? makeZoned(input, {
      timeZone: offset
    }) : none2();
  }
  let [, isoString, timeZone] = match7;
  return makeZoned(isoString, {
    timeZone
  });
};
var toUtc = (self) => makeUtc(self.epochMilliseconds);
var validZoneCache = /* @__PURE__ */ new Map(), formatOptions = {
  day: "numeric",
  month: "numeric",
  year: "numeric",
  era: "short",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
  timeZoneName: "longOffset",
  fractionalSecondDigits: 3,
  hourCycle: "h23"
}, zoneMakeIntl = (format9) => {
  let zoneId = format9.resolvedOptions().timeZone, cached3 = validZoneCache.get(zoneId);
  if (cached3 !== void 0)
    return cached3;
  let zone = Object.create(ProtoTimeZoneNamed);
  return zone.id = zoneId, zone.format = format9, validZoneCache.set(zoneId, zone), zone;
}, zoneMakeNamedUnsafe = (zoneId) => {
  let cached3 = validZoneCache.get(zoneId);
  if (cached3 !== void 0)
    return cached3;
  try {
    let zone = zoneMakeIntl(new Intl.DateTimeFormat("en-US", {
      ...formatOptions,
      timeZone: zoneId
    }));
    return validZoneCache.set(zoneId, zone), zone;
  } catch {
    throw new IllegalArgumentError2(`Invalid time zone: ${zoneId}`);
  }
}, zoneMakeOffset = (offset) => {
  let zone = Object.create(ProtoTimeZoneOffset);
  return zone.offset = offset, zone;
}, zoneMakeNamed = /* @__PURE__ */ liftThrowable(zoneMakeNamedUnsafe);
var offsetZoneRegExp = /^(?:GMT)?[+-]/, zoneFromString = (zone) => {
  if (offsetZoneRegExp.test(zone)) {
    let offset = parseOffset(zone);
    return offset === null ? none2() : some2(zoneMakeOffset(offset));
  }
  return zoneMakeNamed(zone);
}, zoneToString = (self) => self._tag === "Offset" ? offsetToString(self.offset) : self.id;
var toDateUtc = (self) => new Date(self.epochMilliseconds), toDate = (self) => {
  if (self._tag === "Utc")
    return new Date(self.epochMilliseconds);
  if (self.zone._tag === "Offset")
    return new Date(self.epochMilliseconds + self.zone.offset);
  if (self.adjustedEpochMilliseconds !== void 0)
    return new Date(self.adjustedEpochMilliseconds);
  let bc = !1, parts2 = self.zone.format.formatToParts(self.epochMilliseconds).filter((_) => _.type === "era" ? (bc = _.value === "BC", !1) : _.type !== "literal"), year = Number(parts2[2].value), date = /* @__PURE__ */ new Date(0);
  return date.setUTCFullYear(bc ? 1 - year : year, Number(parts2[0].value) - 1, Number(parts2[1].value)), date.setUTCHours(Number(parts2[3].value), Number(parts2[4].value), Number(parts2[5].value), parts2[6]?.type === "fractionalSecond" ? Number(parts2[6].value) : (self.epochMilliseconds % 1e3 + 1e3) % 1e3), self.adjustedEpochMilliseconds = date.getTime(), date;
}, zonedOffset = (self) => toDate(self).getTime() - toEpochMillis(self), offsetToString = (offset) => {
  let abs2 = Math.abs(offset), hours2 = Math.floor(abs2 / (3600 * 1e3)), minutes2 = Math.round(abs2 % (3600 * 1e3) / (60 * 1e3));
  return minutes2 === 60 && (hours2 += 1, minutes2 = 0), `${offset < 0 ? "-" : "+"}${String(hours2).padStart(2, "0")}:${String(minutes2).padStart(2, "0")}`;
}, zonedOffsetIso = (self) => offsetToString(zonedOffset(self)), toEpochMillis = (self) => self.epochMilliseconds;
var setPartsDate = (date, parts2) => {
  if ((parts2.year !== void 0 || parts2.month !== void 0 || parts2.day !== void 0) && date.setUTCFullYear(parts2.year ?? date.getUTCFullYear(), parts2.month !== void 0 ? parts2.month - 1 : date.getUTCMonth(), parts2.day ?? date.getUTCDate()), parts2.weekDay !== void 0) {
    let diff = parts2.weekDay - date.getUTCDay();
    date.setUTCDate(date.getUTCDate() + diff);
  }
  parts2.hour !== void 0 && date.setUTCHours(parts2.hour), parts2.minute !== void 0 && date.setUTCMinutes(parts2.minute), parts2.second !== void 0 && date.setUTCSeconds(parts2.second), parts2.millisecond !== void 0 && date.setUTCMilliseconds(parts2.millisecond);
};
var constDayMillis = 1440 * 60 * 1e3, makeZonedFromAdjusted = (adjustedMillis, zone, disambiguation) => {
  if (zone._tag === "Offset")
    return makeZonedProto(adjustedMillis - zone.offset, zone);
  let beforeOffset = calculateNamedOffset(adjustedMillis - constDayMillis, adjustedMillis, zone), afterOffset = calculateNamedOffset(adjustedMillis + constDayMillis, adjustedMillis, zone);
  if (beforeOffset === afterOffset)
    return makeZonedProto(adjustedMillis - beforeOffset, zone);
  let isForwards = beforeOffset < afterOffset, transitionMillis = beforeOffset - afterOffset;
  if (isForwards) {
    if (calculateNamedOffset(adjustedMillis - afterOffset, adjustedMillis, zone) === afterOffset)
      return makeZonedProto(adjustedMillis - afterOffset, zone);
    let before = makeZonedProto(adjustedMillis - beforeOffset, zone), beforeAdjustedMillis = toDate(before).getTime();
    if (adjustedMillis !== beforeAdjustedMillis)
      switch (disambiguation) {
        case "reject": {
          let formatted = new Date(adjustedMillis).toISOString();
          throw new RangeError(`Gap time: ${formatted} does not exist in time zone ${zone.id}`);
        }
        case "earlier":
          return makeZonedProto(adjustedMillis - afterOffset, zone);
        case "compatible":
        case "later":
          return before;
      }
    return before;
  }
  if (calculateNamedOffset(adjustedMillis - beforeOffset, adjustedMillis, zone) === beforeOffset) {
    if (disambiguation === "earlier" || disambiguation === "compatible" || calculateNamedOffset(adjustedMillis - beforeOffset + transitionMillis, adjustedMillis + transitionMillis, zone) === beforeOffset)
      return makeZonedProto(adjustedMillis - beforeOffset, zone);
    if (disambiguation === "reject") {
      let formatted = new Date(adjustedMillis).toISOString();
      throw new RangeError(`Ambiguous time: ${formatted} occurs twice in time zone ${zone.id}`);
    }
  }
  return makeZonedProto(adjustedMillis - afterOffset, zone);
}, offsetRegExp = /([+-])(\d{2}):?(\d{2})$/, parseOffset = (offset) => {
  let match7 = offsetRegExp.exec(offset);
  if (match7 === null)
    return null;
  let [, sign2, hours2, minutes2] = match7;
  return (sign2 === "+" ? 1 : -1) * (Number(hours2) * 60 + Number(minutes2)) * 60 * 1e3;
}, calculateNamedOffset = (utcMillis, adjustedMillis, zone) => {
  let offset = zone.format.formatToParts(utcMillis).find((_) => _.type === "timeZoneName")?.value ?? "";
  if (offset === "GMT")
    return 0;
  let result3 = parseOffset(offset);
  return result3 === null ? zonedOffset(makeZonedProto(adjustedMillis, zone)) : result3;
}, mutate = /* @__PURE__ */ dual(isDateTimeArgs, (self, f, options) => {
  if (self._tag === "Utc") {
    let date = toDateUtc(self);
    return f(date), makeUtc(date.getTime());
  }
  let adjustedDate = toDate(self), newAdjustedDate = new Date(adjustedDate.getTime());
  return f(newAdjustedDate), makeZonedFromAdjusted(newAdjustedDate.getTime(), self.zone, options?.disambiguation ?? "compatible");
});
var formatIso2 = (self) => toDateUtc(self).toISOString();
var formatIsoOffset = (self) => {
  let date = toDate(self);
  return self._tag === "Utc" ? date.toISOString() : `${date.toISOString().slice(0, -1)}${zonedOffsetIso(self)}`;
}, formatIsoZoned = (self) => self.zone._tag === "Offset" ? formatIsoOffset(self) : `${formatIsoOffset(self)}[${self.zone.id}]`;

// ../../node_modules/effect/dist/Number.js
var Number3 = globalThis.Number;
var Order2 = Number2;
var remainder = /* @__PURE__ */ dual(2, (self, divisor) => {
  if (!globalThis.Number.isFinite(self) || !globalThis.Number.isFinite(divisor) || divisor === 0)
    return NaN;
  if (globalThis.Number.isInteger(self) && globalThis.Number.isInteger(divisor))
    return self % divisor;
  let [selfCoefficient, selfExponent] = toScientificInteger(self), [divisorCoefficient, divisorExponent] = toScientificInteger(divisor), exponent = Math.min(selfExponent, divisorExponent), selfInteger = selfCoefficient * BigInt(10) ** BigInt(selfExponent - exponent), divisorInteger = divisorCoefficient * BigInt(10) ** BigInt(divisorExponent - exponent), out = selfInteger % divisorInteger;
  if (out === BigInt(0))
    return self < 0 || Object.is(self, -0) ? -0 : 0;
  let remainder2 = globalThis.Number(`${out}e${exponent}`);
  return remainder2 === 0 ? Math.sign(self) * globalThis.Number.MIN_VALUE : remainder2;
});
function toScientificInteger(n) {
  if (globalThis.Number.isInteger(n))
    return [BigInt(n), 0];
  let scientific = Math.abs(n).toExponential(), eIndex = scientific.indexOf("e"), digits = scientific.slice(0, eIndex).replace(".", "");
  return [BigInt(digits) * (n < 0 ? -BigInt(1) : BigInt(1)), globalThis.Number(scientific.slice(eIndex + 1)) - digits.length + 1];
}

// ../../node_modules/effect/dist/String.js
var String3 = globalThis.String;
var toLowerCase = (self) => self.toLowerCase();
var trim = (self) => self.trim();
var isNonEmpty = (self) => self.length > 0;

// ../../node_modules/effect/dist/Cron.js
var TypeId8 = "~effect/Cron";
function toPojo(cron2) {
  return {
    tz: cron2.tz,
    and: cron2.and,
    seconds: fromIterable(cron2.seconds),
    minutes: fromIterable(cron2.minutes),
    hours: fromIterable(cron2.hours),
    days: fromIterable(cron2.days),
    months: fromIterable(cron2.months),
    weekdays: fromIterable(cron2.weekdays),
    onDstOverlap: cron2.onDstOverlap
  };
}
var CronProto = {
  [TypeId8]: TypeId8,
  [symbol2](that) {
    return isCron(that) && equals3(this, that);
  },
  [symbol]() {
    return pipe(hash(this.tz), combine(hash(this.and)), combine(array(fromIterable(this.seconds))), combine(array(fromIterable(this.minutes))), combine(array(fromIterable(this.hours))), combine(array(fromIterable(this.days))), combine(array(fromIterable(this.months))), combine(array(fromIterable(this.weekdays))), combine(hash(this.onDstOverlap)));
  },
  toObject() {
    return toPojo(this);
  },
  toString() {
    return `Cron(${format(toPojo(this))})`;
  },
  toJSON() {
    let out = toPojo(this);
    return out._id = "Cron", out;
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, isCron = (u) => hasProperty(u, TypeId8), make9 = (values3) => {
  let o = Object.create(CronProto);
  o.seconds = restrictions.seconds(values3.seconds ?? [0]), o.minutes = restrictions.minutes(values3.minutes), o.hours = restrictions.hours(values3.hours), o.days = restrictions.days(values3.days), o.months = restrictions.months(values3.months), o.weekdays = restrictions.weekdays(values3.weekdays), o.and = values3.and === !0, o.tz = fromUndefinedOr(values3.tz), o.onDstOverlap = values3.onDstOverlap ?? "earlier";
  let seconds2 = Array.from(o.seconds), minutes2 = Array.from(o.minutes), hours2 = Array.from(o.hours), days2 = Array.from(o.days), months = Array.from(o.months), weekdays = Array.from(o.weekdays);
  return o.first = {
    second: seconds2[0] ?? 0,
    minute: minutes2[0] ?? 0,
    hour: hours2[0] ?? 0,
    day: days2[0] ?? 1,
    month: (months[0] ?? 1) - 1,
    weekday: weekdays[0] ?? 0
  }, o.last = {
    second: seconds2[seconds2.length - 1] ?? 59,
    minute: minutes2[minutes2.length - 1] ?? 59,
    hour: hours2[hours2.length - 1] ?? 23,
    day: days2[days2.length - 1] ?? 31,
    month: (months[months.length - 1] ?? 12) - 1,
    weekday: weekdays[weekdays.length - 1] ?? 6
  }, o.next = {
    second: lookup2.next.second(seconds2),
    minute: lookup2.next.minute(minutes2),
    hour: lookup2.next.hour(hours2),
    day: lookup2.next.day(days2),
    month: lookup2.next.month(months),
    weekday: lookup2.next.weekday(weekdays)
  }, o.prev = {
    second: lookup2.prev.second(seconds2),
    minute: lookup2.prev.minute(minutes2),
    hour: lookup2.prev.hour(hours2),
    day: lookup2.prev.day(days2),
    month: lookup2.prev.month(months),
    weekday: lookup2.prev.weekday(weekdays)
  }, o;
}, makeRestrictions = (field, min7, max7, normalize2 = (value3) => value3) => (values3) => {
  let restrictions2 = [];
  for (let value3 of values3) {
    if (!Number.isInteger(value3) || value3 < min7 || value3 > max7)
      throw new RangeError(`${field} must contain only integers between ${min7} and ${max7}`);
    restrictions2.push(normalize2(value3));
  }
  return new Set(sort(restrictions2, Order2));
}, restrictions = {
  seconds: /* @__PURE__ */ makeRestrictions("seconds", 0, 59),
  minutes: /* @__PURE__ */ makeRestrictions("minutes", 0, 59),
  hours: /* @__PURE__ */ makeRestrictions("hours", 0, 23),
  days: /* @__PURE__ */ makeRestrictions("days", 1, 31),
  months: /* @__PURE__ */ makeRestrictions("months", 1, 12),
  weekdays: /* @__PURE__ */ makeRestrictions("weekdays", 0, 7, (value3) => value3 === 7 ? 0 : value3)
}, makeLookupTable = (size8, dir) => (values3) => {
  let result3 = new Array(size8).fill(void 0);
  if (values3.length === 0)
    return result3;
  let current;
  if (dir === "next") {
    let index2 = values3.length - 1;
    for (let i = size8 - 1; i >= 0; i--) {
      for (; index2 >= 0 && values3[index2] >= i; )
        current = values3[index2--];
      result3[i] = current;
    }
  } else {
    let index2 = 0;
    for (let i = 0; i < size8; i++) {
      for (; index2 < values3.length && values3[index2] <= i; )
        current = values3[index2++];
      result3[i] = current;
    }
  }
  return result3;
}, lookup2 = {
  prev: {
    second: /* @__PURE__ */ makeLookupTable(60, "prev"),
    minute: /* @__PURE__ */ makeLookupTable(60, "prev"),
    hour: /* @__PURE__ */ makeLookupTable(24, "prev"),
    day: /* @__PURE__ */ makeLookupTable(32, "prev"),
    month: /* @__PURE__ */ makeLookupTable(13, "prev"),
    weekday: /* @__PURE__ */ makeLookupTable(7, "prev")
  },
  next: {
    second: /* @__PURE__ */ makeLookupTable(60, "next"),
    minute: /* @__PURE__ */ makeLookupTable(60, "next"),
    hour: /* @__PURE__ */ makeLookupTable(24, "next"),
    day: /* @__PURE__ */ makeLookupTable(32, "next"),
    month: /* @__PURE__ */ makeLookupTable(13, "next"),
    weekday: /* @__PURE__ */ makeLookupTable(7, "next")
  }
}, CronParseErrorTypeId = "~effect/Cron/CronParseError", CronParseError = class extends (/* @__PURE__ */ TaggedError2("CronParseError")) {
  [CronParseErrorTypeId] = CronParseErrorTypeId;
};
var parse = (cron2, tz, options) => {
  let segments = cron2.trim().split(/\s+/).filter(isNonEmpty);
  if (segments.length !== 5 && segments.length !== 6)
    return fail2(new CronParseError({
      message: "Invalid number of segments in cron expression",
      input: cron2
    }));
  segments.length === 5 && segments.unshift("0");
  let [seconds2, minutes2, hours2, days2, months, weekdays] = segments, zone = tz === void 0 || isTimeZone(tz) ? succeed2(tz) : fromOption2(zoneFromString(tz), () => new CronParseError({
    message: "Invalid time zone in cron expression",
    input: tz
  }));
  return all({
    tz: zone,
    seconds: parseSegment(seconds2, secondOptions),
    minutes: parseSegment(minutes2, minuteOptions),
    hours: parseSegment(hours2, hourOptions),
    days: parseSegment(days2, dayOptions),
    months: parseSegment(months, monthOptions),
    weekdays: parseSegment(weekdays, weekdayOptions)
  }).pipe(map2(({
    tz: tz2,
    seconds: seconds3,
    minutes: minutes3,
    hours: hours3,
    days: days3,
    months: months2,
    weekdays: weekdays2
  }) => make9({
    tz: tz2,
    seconds: seconds3.values,
    minutes: minutes3.values,
    hours: hours3.values,
    days: days3.values,
    months: months2.values,
    weekdays: weekdays2.values,
    and: (days3.wildcard || weekdays2.wildcard) && days3.values.size !== 0 && weekdays2.values.size !== 0,
    onDstOverlap: options?.onDstOverlap
  })));
};
var daysInMonth = (date) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate(), next = (cron2, now2) => stepCron(cron2, now2, "next");
var stepCron = (cron2, now2, direction) => {
  let start = now2 ?? /* @__PURE__ */ new Date();
  if (cron2.onDstOverlap !== "both")
    return searchCron(cron2, start, direction, cron2.onDstOverlap);
  let earlier = searchCron(cron2, start, direction, "earlier"), later = searchCron(cron2, start, direction, "later");
  return direction === "next" ? earlier <= later ? earlier : later : earlier >= later ? earlier : later;
}, searchCron = (cron2, now2, direction, onDstOverlap) => {
  let tz = getOrUndefined(cron2.tz), zoned = makeZonedUnsafe(now2, {
    timeZone: tz
  }), reverse2 = direction === "prev", tick = reverse2 ? -1 : 1, table = cron2[direction], boundary = reverse2 ? cron2.last : cron2.first, needsStep = reverse2 ? (next2, current) => next2 < current : (next2, current) => next2 > current, utc = tz !== void 0 && isTimeZoneNamed(tz) && tz.id === "UTC", adjustDst = utc || reverse2 ? constVoid : (current) => {
    let adjusted = makeZonedUnsafe(current, {
      timeZone: zoned.zone,
      adjustForTimeZone: !0
    }).pipe(toDate), drift = current.getTime() - adjusted.getTime();
    drift > 0 && current.setTime(current.getTime() + drift);
  }, disambiguation = onDstOverlap === "later" ? "later" : "compatible", resolve3 = (wallMillis) => makeZonedUnsafe(wallMillis, {
    timeZone: zoned.zone,
    adjustForTimeZone: !0,
    disambiguation
  }).epochMilliseconds, isOutOfRange = utc ? constFalse : reverse2 ? (wallMillis) => resolve3(wallMillis) >= zoned.epochMilliseconds : (wallMillis) => resolve3(wallMillis) <= zoned.epochMilliseconds, foldSeconds, skipOutOfRange = (current) => {
    if (foldSeconds === void 0) {
      let offsetAt = (millis2) => zonedOffset(makeZonedUnsafe(millis2, {
        timeZone: zoned.zone
      }));
      foldSeconds = Math.floor((offsetAt(zoned.epochMilliseconds - 864e5) - offsetAt(zoned.epochMilliseconds + 864e5)) / 1e3);
    }
    let after = (seconds2) => current.getTime() + tick * seconds2 * 1e3, outOfRange = 0, inRange = 1;
    if (foldSeconds > 0 && !isOutOfRange(after(foldSeconds)))
      for (inRange = foldSeconds; inRange - outOfRange > 1; ) {
        let mid = outOfRange + Math.floor((inRange - outOfRange) / 2);
        isOutOfRange(after(mid)) ? outOfRange = mid : inRange = mid;
      }
    current.setTime(after(inRange));
  }, result3 = mutate(zoned, (current) => {
    let shift = utc ? 0 : zoned.epochMilliseconds - resolve3(current.getTime());
    (reverse2 ? shift > 0 : shift < 0) && current.setTime(current.getTime() + shift);
    let offset = reverse2 && current.getUTCMilliseconds() > 0 ? 0 : tick;
    current.setUTCSeconds(current.getUTCSeconds() + offset, 0);
    for (let i = 0; i < 1e4; i++) {
      if (cron2.seconds.size !== 0) {
        let currentSecond = current.getUTCSeconds(), nextSecond = table.second[currentSecond];
        if (nextSecond === void 0) {
          current.setUTCMinutes(current.getUTCMinutes() + tick, boundary.second), adjustDst(current);
          continue;
        }
        if (needsStep(nextSecond, currentSecond)) {
          current.setUTCSeconds(nextSecond), adjustDst(current);
          continue;
        }
      }
      if (cron2.minutes.size !== 0) {
        let currentMinute = current.getUTCMinutes(), nextMinute = table.minute[currentMinute];
        if (nextMinute === void 0) {
          current.setUTCHours(current.getUTCHours() + tick, boundary.minute, boundary.second), adjustDst(current);
          continue;
        }
        if (needsStep(nextMinute, currentMinute)) {
          current.setUTCMinutes(nextMinute, boundary.second), adjustDst(current);
          continue;
        }
      }
      if (cron2.hours.size !== 0) {
        let currentHour = current.getUTCHours(), nextHour = table.hour[currentHour];
        if (nextHour === void 0) {
          current.setUTCDate(current.getUTCDate() + tick), current.setUTCHours(boundary.hour, boundary.minute, boundary.second), adjustDst(current);
          continue;
        }
        if (needsStep(nextHour, currentHour)) {
          current.setUTCHours(nextHour, boundary.minute, boundary.second), adjustDst(current);
          continue;
        }
      }
      if (cron2.weekdays.size !== 0 || cron2.days.size !== 0)
        if (cron2.and) {
          let matchesDay = cron2.days.size === 0 || cron2.days.has(current.getUTCDate()), matchesWeekday = cron2.weekdays.size === 0 || cron2.weekdays.has(current.getUTCDay());
          if (!matchesDay || !matchesWeekday) {
            current.setUTCDate(current.getUTCDate() + tick), current.setUTCHours(boundary.hour, boundary.minute, boundary.second), adjustDst(current);
            continue;
          }
        } else {
          let a = reverse2 ? -1 / 0 : 1 / 0, b = reverse2 ? -1 / 0 : 1 / 0;
          if (cron2.weekdays.size !== 0) {
            let currentWeekday = current.getUTCDay(), nextWeekday = table.weekday[currentWeekday];
            nextWeekday === void 0 ? a = reverse2 ? boundary.weekday - 7 - currentWeekday : 7 - currentWeekday + boundary.weekday : a = nextWeekday - currentWeekday;
          }
          if (cron2.days.size !== 0 && a !== 0) {
            let currentDay = current.getUTCDate(), nextDay = table.day[currentDay];
            if (nextDay === void 0)
              if (reverse2) {
                let previous = new Date(current);
                previous.setUTCDate(0);
                let day = table.day[previous.getUTCDate()];
                if (day === void 0 && (previous.setUTCDate(0), day = table.day[previous.getUTCDate()]), day === void 0)
                  throw new Error("Unable to find cron date");
                previous.setUTCDate(day), b = (previous.getTime() - current.getTime()) / 864e5;
              } else
                b = daysInMonth(current) - currentDay + boundary.day;
            else !reverse2 && nextDay > daysInMonth(current) ? b = daysInMonth(current) - currentDay + boundary.day : b = nextDay - currentDay;
          }
          let addDays = reverse2 ? Math.max(a, b) : Math.min(a, b);
          if (addDays !== 0) {
            current.setUTCDate(current.getUTCDate() + addDays), current.setUTCHours(boundary.hour, boundary.minute, boundary.second), adjustDst(current);
            continue;
          }
        }
      if (cron2.months.size !== 0) {
        let currentMonth = current.getUTCMonth() + 1, nextMonth = table.month[currentMonth], clampBoundaryDay = (targetMonthIndex) => {
          let maxDayInMonth = daysInMonth(new Date(Date.UTC(current.getUTCFullYear(), targetMonthIndex + 1, 0)));
          return cron2.days.size !== 0 && cron2.weekdays.size === 0 ? reverse2 ? table.day[maxDayInMonth] ?? maxDayInMonth : boundary.day : reverse2 ? maxDayInMonth : 1;
        };
        if (nextMonth === void 0) {
          current.setUTCFullYear(current.getUTCFullYear() + tick), current.setUTCMonth(boundary.month, clampBoundaryDay(boundary.month)), current.setUTCHours(boundary.hour, boundary.minute, boundary.second), adjustDst(current);
          continue;
        }
        if (needsStep(nextMonth, currentMonth)) {
          let targetMonthIndex = nextMonth - 1;
          current.setUTCMonth(targetMonthIndex, clampBoundaryDay(targetMonthIndex)), current.setUTCHours(boundary.hour, boundary.minute, boundary.second), adjustDst(current);
          continue;
        }
      }
      if (isOutOfRange(current.getTime())) {
        skipOutOfRange(current), i = -1;
        continue;
      }
      return;
    }
    throw new Error("Unable to find cron date");
  }, {
    disambiguation
  });
  return toDateUtc(result3);
};
var Equivalence3 = /* @__PURE__ */ make3((self, that) => equals(self.tz, that.tz) && self.and === that.and && self.onDstOverlap === that.onDstOverlap && restrictionsEquals(self.seconds, that.seconds) && restrictionsEquals(self.minutes, that.minutes) && restrictionsEquals(self.hours, that.hours) && restrictionsEquals(self.days, that.days) && restrictionsEquals(self.months, that.months) && restrictionsEquals(self.weekdays, that.weekdays)), restrictionsArrayEquals = /* @__PURE__ */ Array_(/* @__PURE__ */ strictEqual()), restrictionsEquals = (self, that) => restrictionsArrayEquals(fromIterable(self), fromIterable(that)), equals3 = /* @__PURE__ */ dual(2, (self, that) => Equivalence3(self, that)), secondOptions = {
  min: 0,
  max: 59
}, minuteOptions = {
  min: 0,
  max: 59
}, hourOptions = {
  min: 0,
  max: 23
}, dayOptions = {
  min: 1,
  max: 31
}, monthOptions = {
  min: 1,
  max: 12,
  aliases: {
    jan: 1,
    feb: 2,
    mar: 3,
    apr: 4,
    may: 5,
    jun: 6,
    jul: 7,
    aug: 8,
    sep: 9,
    oct: 10,
    nov: 11,
    dec: 12
  }
}, weekdayOptions = {
  min: 0,
  max: 7,
  normalize: (value3) => value3 === 7 ? 0 : value3,
  aliases: {
    sun: 0,
    mon: 1,
    tue: 2,
    wed: 3,
    thu: 4,
    fri: 5,
    sat: 6
  }
}, parseSegment = (input, options) => {
  let values3 = /* @__PURE__ */ new Set(), fields = input.split(","), first = splitStep(fields[0]), wildcard2 = first[0] === "*", normalize2 = options.normalize ?? ((value3) => value3), add4 = wildcard2 && (first[1] === void 0 || first[1] === 1) ? constVoid : (value3) => {
    values3.add(normalize2(value3));
  };
  for (let index2 = 0; index2 < fields.length; index2++) {
    let field = fields[index2], [raw, step] = index2 === 0 ? first : splitStep(field);
    if (step !== void 0) {
      if (!Number.isInteger(step))
        return fail2(new CronParseError({
          message: "Expected step value to be a positive integer",
          input
        }));
      if (step < 1)
        return fail2(new CronParseError({
          message: "Expected step value to be greater than 0",
          input
        }));
      if (step > options.max)
        return fail2(new CronParseError({
          message: `Expected step value to be less than or equal to ${options.max}`,
          input
        }));
    }
    if (raw === "*") {
      if (index2 === 0 && (step === void 0 || step === 1))
        continue;
      for (let i = options.min; i <= options.max; i += step ?? 1)
        add4(i);
    } else {
      let [left, right] = splitRange(raw, options.aliases);
      if (!Number.isInteger(left))
        return fail2(new CronParseError({
          message: "Expected a positive integer",
          input
        }));
      if (left < options.min || left > options.max)
        return fail2(new CronParseError({
          message: `Expected a value between ${options.min} and ${options.max}`,
          input
        }));
      if (right === void 0)
        for (let i = left; i <= (step === void 0 ? left : options.max); i += step ?? 1)
          add4(i);
      else {
        if (!Number.isInteger(right))
          return fail2(new CronParseError({
            message: "Expected a positive integer",
            input
          }));
        if (right < options.min || right > options.max)
          return fail2(new CronParseError({
            message: `Expected a value between ${options.min} and ${options.max}`,
            input
          }));
        if (left > right)
          return fail2(new CronParseError({
            message: "Invalid value range",
            input
          }));
        for (let i = left; i <= right; i += step ?? 1)
          add4(i);
      }
    }
  }
  return succeed2({
    values: values3,
    wildcard: wildcard2
  });
}, splitStep = (input) => {
  let separator = input.indexOf("/");
  if (separator !== -1) {
    let step = input.slice(separator + 1);
    return [input.slice(0, separator), decimalRegex.test(step) ? Number(step) : NaN];
  }
  return [input, void 0];
}, splitRange = (input, aliases) => {
  let separator = input.indexOf("-");
  return separator !== -1 ? [aliasOrValue(input.slice(0, separator), aliases), aliasOrValue(input.slice(separator + 1), aliases)] : [aliasOrValue(input, aliases), void 0];
};
function aliasOrValue(field, aliases) {
  return aliases?.[toLowerCase(field)] ?? (decimalRegex.test(field) ? Number(field) : NaN);
}
var decimalRegex = /^\d+$/;

// ../../node_modules/effect/dist/internal/random.js
var Random = /* @__PURE__ */ Reference("effect/Random", {
  defaultValue: () => ({
    nextIntUnsafe() {
      return Math.floor(Math.random() * (Number.MAX_SAFE_INTEGER - Number.MIN_SAFE_INTEGER + 1)) + Number.MIN_SAFE_INTEGER;
    },
    nextDoubleUnsafe() {
      return Math.random();
    }
  })
});

// ../../node_modules/effect/dist/Pull.js
var catchDone = /* @__PURE__ */ dual(2, (effect2, f) => catchCauseFilter(effect2, filterDoneLeftover, (l) => f(l)));
var isDoneFailure = (failure) => failure._tag === "Fail" && isDone2(failure.error), filterDone = (cause) => {
  let done4, hasFailure = !1;
  for (let reason of cause.reasons)
    isDoneFailure(reason) ? done4 ??= reason.error : reason._tag !== "Interrupt" && (hasFailure = !0);
  return done4 === void 0 ? fail2(cause) : hasFailure ? fail2(fromReasons(cause.reasons.filter((reason) => !isDoneFailure(reason)))) : succeed2(done4);
};
var filterDoneLeftover = (cause) => {
  let done4 = filterDone(cause);
  return isFailure2(done4) ? done4 : succeed2(done4.success.value);
};
var matchEffect2 = /* @__PURE__ */ dual(2, (self, options) => matchCauseEffect(self, {
  onSuccess: options.onSuccess,
  onFailure: (cause) => {
    let halt = filterDone(cause);
    return isFailure2(halt) ? options.onFailure(halt.failure) : options.onDone(halt.success.value);
  }
}));

// ../../node_modules/effect/dist/Schedule.js
var TypeId9 = "~effect/Schedule", randomNext = /* @__PURE__ */ Random.useSync((random3) => random3.nextDoubleUnsafe()), CurrentMetadata = /* @__PURE__ */ Reference("effect/Schedule/CurrentMetadata", {
  defaultValue: /* @__PURE__ */ constant({
    input: void 0,
    output: void 0,
    duration: zero,
    attempt: 0,
    start: 0,
    now: 0,
    elapsed: 0,
    elapsedSincePrevious: 0
  })
}), ScheduleProto = {
  [TypeId9]: {
    _Out: identity,
    _In: identity,
    _Env: identity
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, isSchedule = (u) => hasProperty(u, TypeId9), fromStep = (step) => {
  let self = Object.create(ScheduleProto);
  return self.step = step, self;
}, metadataFn = () => {
  let n = 0, previous, start;
  return (now2, input) => {
    start === void 0 && (start = now2);
    let elapsed = now2 - start, elapsedSincePrevious = previous === void 0 ? 0 : now2 - previous;
    return previous = now2, {
      input,
      attempt: ++n,
      start,
      now: now2,
      elapsed,
      elapsedSincePrevious
    };
  };
}, fromStepWithMetadata = (step) => fromStep(map5(step, (f) => {
  let meta = metadataFn();
  return (now2, input) => f(meta(now2, input));
})), toStep = (schedule2) => catchCause(schedule2.step, (cause) => succeed3(() => failCause(cause))), toStepWithMetadata = (schedule2) => clockWith((clock) => map5(toStep(schedule2), (step) => {
  let metaFn = metadataFn();
  return (input) => suspend(() => {
    let now2 = clock.currentTimeMillisUnsafe();
    return flatMap3(step(now2, input), ([output, duration2]) => {
      let meta = metaFn(now2, input);
      return meta.output = output, meta.duration = duration2, as(sleep(duration2), meta);
    });
  });
})), toStepWithSleep = (schedule2) => map5(toStepWithMetadata(schedule2), (step) => (input) => map5(step(input), (meta) => meta.output)), addDelay = /* @__PURE__ */ dual(2, (self, f) => modifyDelay(self, (metadata) => map5(f(metadata), (d) => sum(fromInputUnsafe(d), metadata.duration)))), concat = /* @__PURE__ */ dual(2, (self, other) => map7(concatResult(self, other), ({
  output
}) => succeed3(merge2(output)))), concatResult = /* @__PURE__ */ dual(2, (self, other) => fromStep(sync(() => {
  let currentSide = 0, currentStep, left = map7(self, ({
    output
  }) => fail2(output)), right = map7(other, ({
    output
  }) => succeed2(output));
  return function recur2(now2, input) {
    return currentStep ? currentStep(now2, input) : toStep(currentSide === 0 ? left : right).pipe(flatMap3((step) => (currentSide++, currentSide === 1 ? (currentStep = (now3, input2) => catchDone(step(now3, input2), (_) => (currentStep = void 0, recur2(now3, input2))), currentStep(now2, input)) : (currentStep = step, currentStep(now2, input)))));
  };
}))), max4 = (schedules) => fromStep(map5(all2(schedules.map(toStep)), (steps) => (now2, input) => flatMap3(forEach(steps, (step) => matchEffect2(step(now2, input), {
  onSuccess: (result3) => succeed3(result3[1]),
  onDone: () => undefined_,
  onFailure: failCause
})), (results2) => {
  let duration2 = maxDuration(results2);
  return duration2 === void 0 ? done2(zero) : succeed3([duration2, duration2]);
}))), maxDuration = (results2) => {
  let max7 = results2[0];
  for (let i = 1; i < results2.length && (max7 = results2[i] && max7 && max3(max7, results2[i]), max7 !== void 0); i++)
    ;
  return max7;
}, cron = (expression, tz, options) => {
  let parsed = isCron(expression) ? succeed2(expression) : parse(expression, tz, options);
  return fromStep(map5(fromResult(parsed), (cron2) => (now2, _) => now2 === Number.POSITIVE_INFINITY ? done2(zero) : sync(() => {
    let next2 = next(cron2, now2).getTime(), duration2 = millis(next2 - now2);
    return [duration2, duration2];
  })));
}, duration = (durationInput) => {
  let duration2 = fromInputUnsafe(durationInput);
  return fromStepWithMetadata(succeed3((meta) => meta.attempt === 1 ? succeed3([duration2, duration2]) : done2(zero)));
}, during = (duration2) => {
  let durationMillis = toMillis(duration2);
  return fromStepWithMetadata(succeed3((meta) => {
    let elapsed = millis(meta.elapsed);
    return meta.elapsed > durationMillis ? done2(elapsed) : succeed3([elapsed, zero]);
  }));
}, min4 = (schedules) => fromStep(map5(all2(schedules.map(toStep)), (steps) => (now2, input) => flatMap3(forEach(steps, (step) => matchEffect2(step(now2, input), {
  onSuccess: (result3) => succeed3(result3[1]),
  onDone: () => undefined_,
  onFailure: failCause
})), (results2) => {
  let duration2 = minDuration(results2);
  return duration2 === void 0 ? done2(zero) : succeed3([duration2, duration2]);
}))), minDuration = (results2) => {
  let min7;
  for (let i = 0; i < results2.length; i++) {
    let duration2 = results2[i];
    duration2 !== void 0 && (min7 = min7 === void 0 ? duration2 : min3(min7, duration2));
  }
  return min7;
}, exponential = (base, factor = 2) => {
  let baseMillis = toMillis(fromInputUnsafe(base));
  return fromStepWithMetadata(succeed3((meta) => {
    let duration2 = millis(baseMillis * Math.pow(factor, meta.attempt - 1));
    return succeed3([duration2, duration2]);
  }));
}, fibonacci = (one) => {
  let oneMillis = toMillis(fromInputUnsafe(one));
  return fromStep(sync(() => {
    let a = 0, b = oneMillis;
    return constant(sync(() => {
      let duration2 = millis(b), next2 = a + b;
      return a = b, b = next2, [duration2, duration2];
    }));
  }));
}, fixed = (interval) => {
  let window = toMillis(fromInputUnsafe(interval));
  return fromStepWithMetadata(sync(() => {
    let start = 0, lastRun = 0;
    return (meta) => sync(() => {
      if (window === 0)
        return [meta.attempt - 1, zero];
      if (meta.attempt === 1)
        return start = meta.now, lastRun = meta.now + window, [0, millis(window)];
      let runningBehind = meta.now > lastRun + window, boundary = window - (meta.now - start) % window, delay3 = runningBehind ? 0 : boundary === 0 ? window : boundary;
      return lastRun = runningBehind ? meta.now : meta.now + delay3, [meta.attempt - 1, millis(delay3)];
    });
  }));
}, map7 = /* @__PURE__ */ dual(2, (self, f) => fromStep(map5(toStep(self), (step) => {
  let meta = metadataFn();
  return (now2, input) => matchEffect2(step(now2, input), {
    onSuccess: ([output, duration2]) => {
      let result3 = f({
        ...meta(now2, input),
        output,
        duration: duration2
      });
      return isEffect(result3) ? map5(result3, (output2) => [output2, duration2]) : succeed3([result3, duration2]);
    },
    onFailure: failCause,
    onDone: (output) => {
      let result3 = f({
        ...meta(now2, input),
        output,
        duration: zero
      });
      return isEffect(result3) ? flatMap3(result3, done2) : done2(result3);
    }
  });
}))), modifyDelay = /* @__PURE__ */ dual(2, (self, f) => fromStep(map5(toStep(self), (step) => {
  let meta = metadataFn();
  return (now2, input) => flatMap3(step(now2, input), ([output, duration2]) => map5(f({
    ...meta(now2, input),
    output,
    duration: duration2
  }), (replacement) => [output, fromInputUnsafe(replacement)]));
}))), jittered = (self) => modifyDelay(self, ({
  duration: duration2
}) => map5(randomNext, (random3) => {
  let millis2 = toMillis(duration2);
  return millis(millis2 * 0.8 * (1 - random3) + millis2 * 1.2 * random3);
})), passthrough = (self) => fromStep(map5(toStep(self), (step) => (now2, input) => matchEffect2(step(now2, input), {
  onSuccess: (result3) => succeed3([input, result3[1]]),
  onFailure: failCause,
  onDone: () => done2(input)
}))), recurs = (times2) => while_(forever2, ({
  attempt: attempt2
}) => succeed3(attempt2 <= times2)), spaced = (duration2) => {
  let decoded = fromInputUnsafe(duration2);
  return fromStepWithMetadata(succeed3((meta) => succeed3([meta.attempt - 1, decoded])));
}, tap3 = /* @__PURE__ */ dual(2, (self, f) => fromStep(map5(toStep(self), (step) => {
  let meta = metadataFn();
  return (now2, input) => tap(step(now2, input), ([output, duration2]) => f({
    ...meta(now2, input),
    output,
    duration: duration2
  }));
}))), upTo = /* @__PURE__ */ dual(2, (self, options) => {
  let duration2 = options.duration === void 0 ? void 0 : fromInputUnsafe(options.duration);
  return while_(self, ({
    attempt: attempt2,
    elapsed
  }) => succeed3((options.times === void 0 || attempt2 <= options.times) && (duration2 === void 0 || isLessThanOrEqualTo2(millis(elapsed), duration2))));
}), while_ = /* @__PURE__ */ dual(2, (self, predicate) => fromStep(map5(toStep(self), (step) => {
  let meta = metadataFn();
  return (now2, input) => flatMap3(step(now2, input), (result3) => {
    let [output, duration2] = result3, eff = predicate({
      ...meta(now2, input),
      output,
      duration: duration2
    });
    return flatMap3(isEffect(eff) ? eff : succeed3(eff), (check2) => check2 ? succeed3(result3) : done2(output));
  });
})));
var windowed = (interval) => {
  let window = toMillis(fromInputUnsafe(interval));
  return fromStepWithMetadata(succeed3((meta) => sync(() => [meta.attempt - 1, window === 0 ? zero : millis(window - meta.elapsed % window)])));
}, forever2 = /* @__PURE__ */ spaced(zero), once = /* @__PURE__ */ map7(/* @__PURE__ */ recurs(1), () => {
}), constIdentity = /* @__PURE__ */ fromStep(/* @__PURE__ */ succeed3((_now, input) => succeed3([input, zero]))), identity_ = () => constIdentity;
var setInputType = () => (self) => self;

// ../../node_modules/effect/dist/ExecutionPlan.js
var TypeId10 = "~effect/ExecutionPlan";
var Proto3 = {
  [TypeId10]: TypeId10,
  get captureRequirements() {
    let self = this;
    return contextWith((context3) => succeed3(makeProto(self.steps.map((step) => ({
      ...step,
      while: step.while ? (input) => provideContext(step.while(input), context3) : void 0,
      schedule: step.schedule ? fromStep(provideContext(map5(toStep(step.schedule), (next2) => (now2, input) => provideContext(next2(now2, input), context3)), context3)) : void 0,
      provide: isLayer(step.provide) ? provide2(step.provide, succeedContext(context3)) : step.provide
    })))));
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, makeProto = (steps) => {
  let self = Object.create(Proto3);
  return self.steps = steps, self;
};
var CurrentMetadata2 = /* @__PURE__ */ Reference("effect/ExecutionPlan/CurrentMetadata", {
  defaultValue: /* @__PURE__ */ constant({
    attempt: 0,
    stepIndex: 0
  })
});

// ../../node_modules/effect/dist/internal/layer.js
var provideLayer = (self, layer, options) => scopedWith((scope3) => flatMap3(options?.local ? buildWithMemoMap(layer, makeMemoMapUnsafe(), scope3) : buildWithScope(layer, scope3), (context3) => provideContext(self, context3))), provide3 = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, source, options) => isContext(source) ? provideContext(self, source) : provideLayer(self, Array.isArray(source) ? mergeAll2(...source) : source, options));

// ../../node_modules/effect/dist/internal/schedule.js
var repeatOrElse = /* @__PURE__ */ dual(3, (self, schedule2, orElse) => flatMap3(toStepWithMetadata(schedule2), (step) => {
  let meta = CurrentMetadata.defaultValue(), loop = (input) => matchEffect2(step(input), {
    onSuccess(meta_) {
      return meta = meta_, flatMap3(provideService(self, CurrentMetadata, meta), loop);
    },
    onFailure: failCause,
    onDone: succeed3
  });
  return catchCauseFilter(flatMap3(provideService(self, CurrentMetadata, meta), loop), findRecoverableError, (error) => orElse(error, meta.attempt === 0 ? none2() : some2(meta)));
})), retryOrElse = /* @__PURE__ */ dual(3, (self, policy, orElse) => flatMap3(toStepWithMetadata(policy), (step) => {
  let meta = CurrentMetadata.defaultValue(), lastError, loop = catchCauseFilter(suspend(() => provideService(self, CurrentMetadata, meta)), findRecoverableError, (error) => (lastError = error, flatMap3(step(error), (meta_) => (meta = meta_, loop))));
  return catchDone(loop, (out) => internalCall(() => orElse(lastError, out)));
})), repeat = /* @__PURE__ */ dual(2, (self, options) => {
  let schedule2 = typeof options == "function" ? options(identity) : isSchedule(options) ? options : buildFromOptions(options);
  return repeatOrElse(self, schedule2, fail3);
}), retry = /* @__PURE__ */ dual(2, (self, options) => {
  let schedule2 = typeof options == "function" ? options(identity) : isSchedule(options) ? options : buildFromOptions(options);
  return retryOrElse(self, schedule2, fail3);
}), scheduleFrom = /* @__PURE__ */ dual(3, (self, initial, schedule2) => flatMap3(toStepWithMetadata(schedule2), (step) => {
  let loop = (input) => matchEffect2(step(input), {
    onSuccess: (meta) => flatMap3(provideService(self, CurrentMetadata, meta), loop),
    onFailure: failCause,
    onDone: succeed3
  });
  return loop(initial);
})), passthroughForever = /* @__PURE__ */ passthrough(forever2), buildFromOptions = (options) => {
  let schedule2 = options.schedule ? passthrough(options.schedule) : passthroughForever;
  return options.while && (schedule2 = while_(schedule2, ({
    input
  }) => {
    let applied = options.while(input);
    return isEffect(applied) ? applied : succeed3(applied);
  })), options.until && (schedule2 = while_(schedule2, ({
    input
  }) => {
    let applied = options.until(input);
    return isEffect(applied) ? map5(applied, (b) => !b) : succeed3(!applied);
  })), options.times !== void 0 && (schedule2 = while_(schedule2, ({
    attempt: attempt2
  }) => succeed3(attempt2 <= options.times))), schedule2;
};

// ../../node_modules/effect/dist/internal/executionPlan.js
var makeEventEmitter = (onEvent, currentMetadata) => {
  let lastStepIndex = -1, stepAttempt = 0, emit = (event) => ignoreCause(onEvent(event));
  return {
    begin: clockWith((clock) => suspend(() => {
      let meta = currentMetadata();
      meta.stepIndex !== lastStepIndex && (lastStepIndex = meta.stepIndex, stepAttempt = 0), stepAttempt++;
      let state = {
        attempt: meta.attempt,
        stepAttempt,
        stepIndex: meta.stepIndex,
        startNanos: clock.monotonicTimeNanosUnsafe()
      };
      return as(emit({
        _tag: "AttemptStart",
        attempt: state.attempt,
        stepAttempt: state.stepAttempt,
        stepIndex: state.stepIndex
      }), state);
    })),
    end: (state, exit3) => clockWith((clock) => {
      let duration2 = nanos(clock.monotonicTimeNanosUnsafe() - state.startNanos);
      return emit(exit3._tag === "Success" ? {
        _tag: "AttemptSuccess",
        attempt: state.attempt,
        stepAttempt: state.stepAttempt,
        stepIndex: state.stepIndex,
        duration: duration2
      } : {
        _tag: "AttemptFailure",
        attempt: state.attempt,
        stepAttempt: state.stepAttempt,
        stepIndex: state.stepIndex,
        duration: duration2,
        cause: exit3.cause
      });
    })
  };
}, withExecutionPlan = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, plan, options) => suspend(() => {
  let i = 0, meta = {
    attempt: 0,
    stepIndex: 0
  }, provideMeta = provideServiceEffect(CurrentMetadata2, sync(() => (meta = {
    attempt: meta.attempt + 1,
    stepIndex: i
  }, meta))), emitter = options?.onEvent === void 0 ? void 0 : makeEventEmitter(options.onEvent, () => meta), instrument = emitter === void 0 ? identity : (attempt2) => uninterruptibleMask((restore) => flatMap3(emitter.begin, (state) => onExit(restore(attempt2), (exit3) => emitter.end(state, exit3)))), result3;
  return flatMap3(whileLoop({
    while: () => i < plan.steps.length && (result3 === void 0 || isFailure2(result3)),
    body() {
      let step = plan.steps[i], nextEffect = provideMeta(instrument(provide3(self, step.provide)));
      if (result3) {
        let attempted = !1, wrapped = nextEffect;
        nextEffect = suspend(() => attempted ? wrapped : (attempted = !0, fromResult(result3))), nextEffect = retry(nextEffect, scheduleFromStep(step, !1));
      } else {
        let schedule2 = scheduleFromStep(step, !0);
        nextEffect = schedule2 ? retry(nextEffect, schedule2) : nextEffect;
      }
      return result(nextEffect);
    },
    step(result_) {
      result3 = result_, i++;
    }
  }), () => fromResult(result3));
})), scheduleFromStep = (step, first) => {
  if (first) {
    if (step.attempts === 1 || !(step.schedule || step.attempts))
      return;
  } else return buildFromOptions({
    schedule: step.schedule ? step.schedule : step.attempts ? void 0 : scheduleOnce,
    times: step.attempts,
    while: step.while
  });
  return buildFromOptions({
    schedule: step.schedule,
    while: step.while,
    times: step.attempts ? step.attempts - 1 : void 0
  });
}, scheduleOnce = /* @__PURE__ */ recurs(1);

// ../../node_modules/effect/dist/MutableHashMap.js
var TypeId11 = "~effect/MutableHashMap";
var MutableHashMapProto = {
  [TypeId11]: TypeId11,
  [Symbol.iterator]() {
    return this.backing[Symbol.iterator]();
  },
  toString() {
    return `MutableHashMap(${format(Array.from(this))})`;
  },
  toJSON() {
    return {
      _id: "MutableHashMap",
      values: toJson(Array.from(this))
    };
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, empty5 = () => {
  let self = Object.create(MutableHashMapProto);
  return self.backing = /* @__PURE__ */ new Map(), self.buckets = /* @__PURE__ */ new Map(), self;
};
var get2 = /* @__PURE__ */ dual(2, (self, key5) => {
  if (self.backing.has(key5))
    return some2(self.backing.get(key5));
  if (isSimpleKey(key5))
    return none2();
  let hash2 = hash(key5), bucket = self.buckets.get(hash2);
  return bucket === void 0 ? none2() : getFromBucket(self, bucket, key5);
}), isSimpleKey = (u) => typeof u != "object" && typeof u != "function";
var values = (self) => self.backing.values(), getFromBucket = (self, bucket, key5) => {
  for (let i = 0, len = bucket.length; i < len; i++)
    if (equals(key5, bucket[i])) {
      let refKey = bucket[i];
      return some2(self.backing.get(refKey));
    }
  return none2();
}, has3 = /* @__PURE__ */ dual(2, (self, key5) => isSome2(get2(self, key5))), set = /* @__PURE__ */ dual(3, (self, key5, value3) => {
  if (self.backing.has(key5) || isSimpleKey(key5))
    return self.backing.set(key5, value3), self;
  let hash2 = hash(key5), bucket = self.buckets.get(hash2);
  if (bucket === void 0)
    return self.buckets.set(hash2, [key5]), self.backing.set(key5, value3), self;
  let refKey = getRefKey(bucket, key5);
  return refKey === void 0 && (bucket.push(key5), refKey = key5), self.backing.set(refKey, value3), self;
}), getRefKey = (bucket, key5) => {
  for (let i = 0, len = bucket.length; i < len; i++)
    if (equals(key5, bucket[i]))
      return bucket[i];
};
var remove = /* @__PURE__ */ dual(2, (self, key_) => {
  if (isSimpleKey(key_))
    return self.backing.delete(key_), self;
  let hash2 = hash(key_), bucket = self.buckets.get(hash2);
  if (bucket === void 0)
    return self;
  for (let i = 0, len = bucket.length; i < len; i++) {
    let bkey = bucket[i];
    if (bkey === key_ || equals(key_, bkey)) {
      self.backing.delete(bkey), bucket.splice(i, 1);
      break;
    }
  }
  return bucket.length === 0 && self.buckets.delete(hash2), self;
});
var size = (self) => self.backing.size;

// ../../node_modules/effect/dist/Request.js
var TypeId12 = "~effect/Request", requestVariance = /* @__PURE__ */ byReferenceUnsafe({
  /* c8 ignore next */
  _E: (_) => _,
  /* c8 ignore next */
  _A: (_) => _,
  /* c8 ignore next */
  _R: (_) => _
}), RequestPrototype = {
  ...StructuralProto,
  [TypeId12]: requestVariance
};
var makeEntry = (options) => options;

// ../../node_modules/effect/dist/internal/request.js
var request = /* @__PURE__ */ dual(2, (self, resolver) => {
  let withResolver = (resolver2) => callback((resume) => {
    let entry = addEntry(resolver2, self, resume, getCurrentFiber());
    return maybeRemoveEntry(resolver2, entry);
  });
  return isEffect(resolver) ? flatMap3(resolver, withResolver) : withResolver(resolver);
}), requestUnsafe = (self, options) => {
  let entry = addEntry(options.resolver, self, options.onExit, {
    context: options.context,
    cache: {
      scheduler: get(options.context, Scheduler)
    }
  });
  return () => removeEntryUnsafe(options.resolver, entry);
}, equalBatchKeys = /* @__PURE__ */ new WeakSet(), makeBatchMap = (resolver) => {
  if (!equalBatchKeys.has(resolver.batchKey)) return /* @__PURE__ */ new Map();
  let map11 = empty5();
  return {
    get: (key5) => getOrUndefined(get2(map11, key5)),
    has: (key5) => has3(map11, key5),
    set: (key5, batch) => set(map11, key5, batch),
    delete: (key5) => remove(map11, key5)
  };
}, batchPool = [], pendingBatches = /* @__PURE__ */ new WeakMap(), addEntry = (resolver, request3, resume, fiber3) => {
  let batchMap = pendingBatches.get(resolver);
  batchMap || (batchMap = makeBatchMap(resolver), pendingBatches.set(resolver, batchMap));
  let batch, completed = !1, entry = makeEntry({
    request: request3,
    context: fiber3.context,
    uninterruptible: !1,
    completeUnsafe(effect2) {
      completed || (completed = !0, !(batch && !batch.entrySet.delete(entry)) && resume(effect2));
    }
  });
  if (resolver.preCheck !== void 0 && !resolver.preCheck(entry))
    return entry;
  let key5 = resolver.batchKey(entry);
  batch = batchMap.get(key5);
  let isNewBatch = batch === void 0;
  if (!batch) {
    if (batchPool.length > 0)
      batch = batchPool.pop(), batch.key = key5, batch.context = fiber3.context, batch.resolver = resolver, batch.map = batchMap;
    else {
      let newBatch = {
        key: key5,
        context: fiber3.context,
        resolver,
        map: batchMap,
        entrySet: /* @__PURE__ */ new Set(),
        entries: /* @__PURE__ */ new Set(),
        delayEffect: flatMap3(withFiber((delayFiber) => (newBatch.fiber = delayFiber, newBatch.resolver.delay)), (_) => runBatch(newBatch)),
        run: onExit(suspend(() => newBatch.resolver.runAll(Array.from(newBatch.entries), newBatch.key)), (exit3) => {
          for (let entry2 of newBatch.entrySet)
            entry2.completeUnsafe(exit3._tag === "Success" ? exitDie(new Error("Effect.request: RequestResolver did not complete request", {
              cause: entry2.request
            })) : exit3);
          return newBatch.entries.clear(), batchPool.length < 128 && (newBatch.entrySet.clear(), newBatch.key = void 0, newBatch.context = void 0, newBatch.fiber = void 0, newBatch.resolver = void 0, newBatch.map = void 0, batchPool.push(newBatch)), void_;
        })
      };
      batch = newBatch;
    }
    batchMap.set(key5, batch);
  }
  if (batch.entrySet.add(entry), batch.entries.add(entry), isNewBatch) {
    let delayFiber = runForkWith(fiber3.context)(batch.delayEffect, {
      scheduler: fiber3.cache.scheduler
    });
    if (completed || batchMap.get(key5) !== batch) return entry;
    batch.fiber = delayFiber;
  }
  return batch.resolver.collectWhile(batch.entries) || (batch.fiber.interruptUnsafe(fiber3.id), runForkWith(batch.context)(runBatch(batch), {
    scheduler: get(batch.context, Scheduler)
  })), entry;
}, removeEntryUnsafe = (resolver, entry) => {
  if (entry.uninterruptible) return;
  let batchMap = pendingBatches.get(resolver);
  if (!batchMap) return;
  let key5 = resolver.batchKey(entry), batch = batchMap.get(key5);
  if (!batch || !batch.entries.delete(entry)) return;
  batch.entrySet.delete(entry);
  let fiber3;
  batch.entries.size === 0 && (batchMap.delete(key5), fiber3 = batch.fiber), entry.completeUnsafe(exitInterrupt()), fiber3?.interruptUnsafe();
}, maybeRemoveEntry = (resolver, entry) => sync(() => removeEntryUnsafe(resolver, entry));
function runBatch(batch) {
  return batch.map.has(batch.key) ? (batch.map.delete(batch.key), batch.run) : void_;
}

// ../../node_modules/effect/dist/Metric.js
var CurrentMetricAttributesKey = "effect/Metric/CurrentMetricAttributes", CurrentMetricAttributes = /* @__PURE__ */ Reference(CurrentMetricAttributesKey, {
  defaultValue: () => ({})
}), MetricRegistryKey = "effect/Metric/MetricRegistry", MetricRegistry = /* @__PURE__ */ Reference(MetricRegistryKey, {
  defaultValue: () => /* @__PURE__ */ new Map()
}), TypeId13 = "~effect/Metric", Metric$ = class {
  [TypeId13] = TypeId13;
  #extraAttributes;
  #mergedAttributes;
  #key = "";
  id;
  description;
  attributes;
  constructor(id2, description, attributes) {
    this.id = id2, this.description = description, this.attributes = attributes;
  }
  valueUnsafe(context3) {
    return this.hook(context3).get(context3);
  }
  modifyUnsafe(input, context3) {
    return this.hook(context3).modify(input, context3);
  }
  updateUnsafe(input, context3) {
    return this.hook(context3).update(input, context3);
  }
  hook(context3) {
    let key5 = this.key(context3), registry = get(context3, MetricRegistry), metadata = registry.get(key5);
    return isUndefined(metadata) && (metadata = this.metadata(this.createHooks()), registry.set(key5, metadata)), metadata.hooks;
  }
  removeUnsafe(context3) {
    get(context3, MetricRegistry).delete(this.key(context3));
  }
  registerUnsafe(context3, hooks) {
    let key5 = this.key(context3), registry = get(context3, MetricRegistry), metadata = this.metadata({
      get: hooks.get,
      update: constVoid,
      modify: constVoid
    });
    return registry.set(key5, metadata), {
      remove() {
        registry.get(key5) === metadata && registry.delete(key5);
      }
    };
  }
  // Merges the attributes once per contextual attribute set, so series key and
  // metadata share the result.
  key(context3) {
    let extraAttributes = get(context3, CurrentMetricAttributes);
    if (extraAttributes !== this.#extraAttributes) {
      this.#extraAttributes = extraAttributes;
      let merged = mergeAttributes(this.attributes, extraAttributes);
      this.#mergedAttributes = Object.keys(extraAttributes).length > 0 ? merged : this.attributes, this.#key = makeKey(this, merged);
    }
    return this.#key;
  }
  // Must follow `key(context)`, which computes the merged attributes.
  metadata(hooks) {
    return {
      id: this.id,
      type: this.type,
      description: this.description,
      attributes: this.#mergedAttributes,
      hooks
    };
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
};
var update = /* @__PURE__ */ dual(2, (self, input) => contextWith((services) => sync(() => self.updateUnsafe(input, services))));
function makeKey(metric, attributes) {
  let entries3 = Object.entries(attributes).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  return JSON.stringify([metric.type, metric.id, metric.description, entries3]);
}
function mergeAttributes(self, other) {
  return {
    ...attributesToRecord(self),
    ...attributesToRecord(other)
  };
}
function attributesToRecord(attributes) {
  return isNotUndefined(attributes) && Array.isArray(attributes) ? attributes.reduce((acc, [key5, value3]) => (assignProperty(acc, key5, value3), acc), {}) : attributes;
}

// ../../node_modules/effect/dist/Effect.js
var TypeId14 = EffectTypeId, isEffect2 = isEffect, all3 = all2, partition3 = partition2, reduce2 = reduce, validate2 = validate, findFirst4 = findFirst3, findFirstFilter2 = findFirstFilter, forEach2 = forEach, head2 = head, whileLoop2 = whileLoop, promise2 = promise, tryPromise2 = tryPromise, succeed6 = succeed3, succeedNone2 = succeedNone, succeedSome2 = succeedSome, suspend3 = suspend, sync3 = sync, void_3 = void_;
var undefined_2 = undefined_;
var callback2 = callback, never2 = never, Do2 = Do, bindTo3 = bindTo2, let_3 = let_2;
var bind3 = bind2, gen2 = gen, fail5 = fail3, failSync2 = failSync, failCause3 = failCause, failCauseSync2 = failCauseSync, die3 = die, try_3 = try_2;
var yieldNow2 = yieldNow, yieldNowWith2 = yieldNowWith, withFiber2 = withFiber, withFiberSucceed2 = withFiberSucceed, fromResult2 = fromResult, fromOption4 = fromOption3, transposeOption2 = transposeOption, fromNullishOr3 = fromNullishOr2, flatMap5 = flatMap3, flatten4 = flatten3, andThen2 = andThen, tap4 = tap, result2 = result, option2 = option, exit2 = exit, map8 = map5, as2 = as, asSome2 = asSome, asVoid2 = asVoid, flip2 = flip, zip2 = zip, zipWith2 = zipWith, catch_3 = catch_;
var catchTag3 = catchTag, catchTags2 = catchTags, catchReason2 = catchReason, catchReasons2 = catchReasons, unwrapReason2 = unwrapReason, catchCause3 = catchCause, catchDefect2 = catchDefect, catchIf2 = catchIf, catchFilter2 = catchFilter, catchNoSuchElement2 = catchNoSuchElement, catchCauseIf2 = catchCauseIf, catchCauseFilter2 = catchCauseFilter, mapError3 = mapError2, mapBoth2 = mapBoth, orDie3 = orDie, tapError3 = tapError, tapErrorTag2 = tapErrorTag, tapCause3 = tapCause, tapCauseIf2 = tapCauseIf, tapCauseFilter2 = tapCauseFilter, tapDefect2 = tapDefect, eventually2 = eventually, retry2 = retry, retryOrElse2 = retryOrElse, sandbox2 = sandbox, ignore2 = ignore, ignoreCause2 = ignoreCause, withExecutionPlan2 = withExecutionPlan, withErrorReporting2 = withErrorReporting, orElseSucceed2 = orElseSucceed, firstSuccessOf2 = firstSuccessOf, timeout2 = timeout, timeoutOption2 = timeoutOption, timeoutOrElse2 = timeoutOrElse, delay2 = delay, sleep2 = sleep, timed2 = timed, raceAll2 = raceAll, raceAllFirst2 = raceAllFirst, race2 = race, raceFirst2 = raceFirst, filter4 = filter3, filterMap2 = filterMap, filterMapEffect2 = filterMapEffect, filterOrElse2 = filterOrElse, filterMapOrElse2 = filterMapOrElse, filterOrFail2 = filterOrFail, filterMapOrFail2 = filterMapOrFail, when2 = when, match5 = match4, matchEager2 = matchEager, matchCause2 = matchCause, matchCauseEager2 = matchCauseEager, matchCauseEffectEager2 = matchCauseEffectEager, matchCauseEffect2 = matchCauseEffect, matchEffect3 = matchEffect, isFailure5 = isFailure3, isSuccess5 = isSuccess3, context2 = context, contextWith2 = contextWith, provide4 = provide3, provideContext2 = provideContext, setContext2 = setContext, service2 = service, serviceOption2 = serviceOption, updateContext2 = updateContext, updateService3 = updateService, updateServiceScoped2 = updateServiceScoped, provideService2 = provideService, provideServiceEffect2 = provideServiceEffect, scope2 = scope, scoped2 = scoped, scopedWith2 = scopedWith, acquireRelease2 = acquireRelease, acquireDisposable2 = acquireDisposable, acquireUseRelease2 = acquireUseRelease, addFinalizer2 = addFinalizer, ensuring2 = ensuring, onError2 = onError, onErrorIf2 = onErrorIf, onErrorFilter2 = onErrorFilter, onExitPrimitive2 = onExitPrimitive, onExit2 = onExit, onExitIf2 = onExitIf, onExitFilter2 = onExitFilter, cached2 = cached, cachedWithTTL2 = cachedWithTTL, cachedInvalidateWithTTL2 = cachedInvalidateWithTTL, interrupt2 = interrupt, interruptible2 = interruptible, onInterrupt2 = onInterrupt, uninterruptible2 = uninterruptible, uninterruptibleMask2 = uninterruptibleMask, interruptibleMask2 = interruptibleMask, abortSignal2 = abortSignal, forever3 = forever, repeat2 = repeat, repeatOrElse2 = repeatOrElse, replicate2 = replicate, replicateEffect2 = replicateEffect, schedule = /* @__PURE__ */ dual(2, (self, schedule2) => scheduleFrom2(self, void 0, schedule2)), scheduleFrom2 = scheduleFrom, tracer2 = tracer, withTracer2 = withTracer, withTracerEnabled2 = withTracerEnabled, withTracerTiming2 = withTracerTiming, annotateSpans2 = annotateSpans, annotateCurrentSpan2 = annotateCurrentSpan, currentSpan2 = currentSpan, currentParentSpan2 = currentParentSpan, spanAnnotations2 = spanAnnotations, spanLinks2 = spanLinks, linkSpans2 = linkSpans, makeSpan2 = makeSpan, makeSpanScoped2 = makeSpanScoped, useSpan2 = useSpan, withSpan3 = withSpan, withSpanScoped2 = withSpanScoped, withParentSpan3 = withParentSpan, request2 = request, requestUnsafe2 = requestUnsafe, forkChild2 = forkChild, forkIn2 = forkIn, forkScoped2 = forkScoped, forkDetach2 = forkDetach, awaitAllChildren2 = awaitAllChildren, fiber2 = fiber, fiberId2 = fiberId, runFork2 = runFork, runForkWith2 = runForkWith, runCallbackWith2 = runCallbackWith, runCallback2 = runCallback, runPromise2 = runPromise, runPromiseWith2 = runPromiseWith, runPromiseExit2 = runPromiseExit, runPromiseExitWith2 = runPromiseExitWith, runSync2 = runSync, runSyncWith2 = runSyncWith, runSyncExit2 = runSyncExit, runSyncExitWith2 = runSyncExitWith, fnUntraced2 = fnUntraced, fn2 = fn, clockWith3 = clockWith, logWithLevel2 = logWithLevel, log = /* @__PURE__ */ logWithLevel(), logFatal = /* @__PURE__ */ logWithLevel("Fatal"), logWarning = /* @__PURE__ */ logWithLevel("Warn"), logError = /* @__PURE__ */ logWithLevel("Error"), logInfo = /* @__PURE__ */ logWithLevel("Info"), logDebug = /* @__PURE__ */ logWithLevel("Debug"), logTrace = /* @__PURE__ */ logWithLevel("Trace"), withLogger = /* @__PURE__ */ dual(2, (effect2, logger) => updateService(effect2, CurrentLoggers, (loggers) => /* @__PURE__ */ new Set([...loggers, logger]))), annotateLogs = /* @__PURE__ */ dual((args2) => isEffect2(args2[0]), (effect2, ...args2) => updateService(effect2, CurrentLogAnnotations2, (annotations) => {
  let newAnnotations = args2.length === 1 ? {
    ...annotations,
    ...args2[0]
  } : {
    ...annotations
  };
  return args2.length === 1 || assignProperty(newAnnotations, args2[0], args2[1]), newAnnotations;
})), annotateLogsScoped2 = annotateLogsScoped, withLogSpan = /* @__PURE__ */ dual(2, (effect2, label) => flatMap3(currentTimeMillis, (now2) => updateService(effect2, CurrentLogSpans2, (spans) => [[label, now2], ...spans]))), track = /* @__PURE__ */ dual((args2) => isEffect2(args2[0]), (self, metric, f) => onExit2(self, (exit3) => {
  let input = f === void 0 ? exit3 : f(exit3);
  return update(metric, input);
})), trackSuccesses = /* @__PURE__ */ dual((args2) => isEffect2(args2[0]), (self, metric, f) => tap4(self, (value3) => {
  let input = f === void 0 ? value3 : f(value3);
  return update(metric, input);
})), trackErrors = /* @__PURE__ */ dual((args2) => isEffect2(args2[0]), (self, metric, f) => tapError3(self, (error) => {
  let input = f === void 0 ? error : f(error);
  return update(metric, input);
})), trackDefects = /* @__PURE__ */ dual((args2) => isEffect2(args2[0]), (self, metric, f) => tapDefect2(self, (defect) => {
  let input = f === void 0 ? defect : f(defect);
  return update(metric, input);
})), trackDuration = /* @__PURE__ */ dual((args2) => isEffect2(args2[0]), (self, metric, f) => clockWith3((clock) => {
  let startTime = clock.monotonicTimeNanosUnsafe();
  return onExit2(self, () => {
    let endTime = clock.monotonicTimeNanosUnsafe(), duration2 = subtract(fromInputUnsafe(endTime), fromInputUnsafe(startTime)), input = f === void 0 ? duration2 : f(duration2);
    return update(metric, input);
  });
})), Transaction = class extends (/* @__PURE__ */ Service()("effect/Effect/Transaction")) {
}, tx = (effect2) => withFiber2((fiber3) => {
  let state = getOrUndefined2(fiber3.context, Transaction);
  if (state && !completedTransactions.has(state))
    return effect2;
  let clock = fiber3.getRef(ClockRef), now2 = clock.currentTimeMillisUnsafe(), mutable3 = {
    journal: /* @__PURE__ */ new Map(),
    retry: !1,
    attempt: 1,
    retryReason: void 0,
    start: now2,
    now: now2,
    elapsed: 0,
    elapsedSincePrevious: 0
  }, result3;
  return uninterruptibleMask2((restore) => {
    let run4 = restore(effect2).pipe(provideService2(Transaction, mutable3), tapCause3((cause) => mutable3.retry ? hasInterruptsOnly(cause) ? restore(awaitPendingTransaction(mutable3)) : sync3(() => clearTransaction(mutable3)) : void_3), exit2);
    return flatMap5(whileLoop2({
      while: () => !result3,
      body: () => (mutable3.attempt > 1 && stampTransaction(mutable3, clock.currentTimeMillisUnsafe()), run4),
      step(exit3) {
        if (mutable3.retry || !isTransactionConsistent(mutable3))
          return mutable3.attempt++, mutable3.retryReason = mutable3.retry ? "retry" : "conflict", clearTransaction(mutable3);
        isSuccess4(exit3) && commitTransaction(fiber3, mutable3), clearTransaction(mutable3), completedTransactions.add(mutable3), result3 = exit3;
      }
    }), () => result3);
  });
}), completedTransactions = /* @__PURE__ */ new WeakSet(), stampTransaction = (state, now2) => {
  state.elapsedSincePrevious = now2 - state.now, state.now = now2, state.elapsed = now2 - state.start;
}, isTransactionConsistent = (state) => {
  for (let [ref, {
    version
  }] of state.journal)
    if (ref.version !== version)
      return !1;
  return !0;
}, awaitPendingTransaction = (state) => callback2((resume) => {
  if (!isTransactionConsistent(state))
    return resume(void_3);
  let key5 = {}, refs = Array.from(state.journal.keys()), clearPending = () => {
    for (let clear2 of refs)
      clear2.pending.delete(key5);
  }, onCall = () => {
    clearPending(), resume(void_3);
  };
  for (let ref of refs)
    ref.pending.set(key5, onCall);
  return sync3(clearPending);
});
function commitTransaction(fiber3, state) {
  for (let [ref, {
    value: value3,
    written
  }] of state.journal)
    if (written) {
      Object.is(value3, ref.value) || (ref.version = ref.version + 1, ref.value = value3);
      for (let pending of ref.pending.values())
        fiber3.currentDispatcher.scheduleTask(pending, 0);
      ref.pending.clear();
    }
}
function clearTransaction(state) {
  state.retry = !1, state.journal.clear();
}
var txRetry = /* @__PURE__ */ flatMap5(Transaction, (state) => {
  let mutable3 = state;
  return mutable3.retry = !0, interrupt2;
}), effectify = (fn3, onError3, onSyncError) => (...args2) => callback2((resume) => {
  let synchronous = !0, pending;
  try {
    fn3(...args2, (err, result3) => {
      let effect2 = err ? onError3 ? suspend3(() => fail5(onError3(err, args2))) : fail5(err) : succeed6(result3);
      synchronous ? pending ??= effect2 : resume(effect2);
    });
  } catch (err) {
    pending = onSyncError ? fail5(onSyncError(err, args2)) : die3(err);
  }
  synchronous = !1, pending && resume(pending);
}), satisfiesSuccessType2 = () => (effect2) => effect2, satisfiesErrorType2 = () => (effect2) => effect2, satisfiesServicesType2 = () => (effect2) => effect2, mapEager2 = mapEager, mapErrorEager2 = mapErrorEager, mapBothEager2 = mapBothEager, flatMapEager2 = flatMapEager, catchEager2 = catchEager, fnUntracedEager2 = fnUntracedEager;

// ../../node_modules/effect/dist/Fiber.js
var Fiber_exports = {};
__export(Fiber_exports, {
  await: () => await_,
  awaitAll: () => awaitAll,
  getCurrent: () => getCurrent,
  interrupt: () => interrupt3,
  interruptAll: () => interruptAll,
  interruptAllAs: () => interruptAllAs,
  interruptAs: () => interruptAs,
  isFiber: () => isFiber,
  join: () => join,
  joinAll: () => joinAll,
  runIn: () => runIn
});
var await_ = fiberAwait;
var awaitAll = fiberAwaitAll, join = fiberJoin, joinAll = fiberJoinAll, interrupt3 = fiberInterrupt, interruptAs = fiberInterruptAs, interruptAll = fiberInterruptAll, interruptAllAs = fiberInterruptAllAs, isFiber = (u) => hasProperty(u, FiberTypeId), getCurrent = getCurrentFiber, runIn = fiberRunIn;

// ../../node_modules/effect/dist/crypto/WebCrypto.js
var WebCrypto = /* @__PURE__ */ Reference("effect/crypto/WebCrypto", {
  defaultValue: () => globalThis.crypto
});

// ../../node_modules/effect/dist/crypto/SecureRandom.js
var SecureRandom = class extends (/* @__PURE__ */ Service()("effect/crypto/SecureRandom")) {
};

// ../../node_modules/effect/dist/Semaphore.js
var Semaphore_exports = {};
__export(Semaphore_exports, {
  make: () => make10,
  makeUnsafe: () => makeUnsafe5,
  release: () => release,
  releaseAll: () => releaseAll,
  resize: () => resize,
  take: () => take,
  takeIfAvailable: () => takeIfAvailable,
  takeScoped: () => takeScoped,
  withPermit: () => withPermit,
  withPermits: () => withPermits,
  withPermitsIfAvailable: () => withPermitsIfAvailable
});
var makeUnsafe5 = (permits) => new SemaphoreImpl(permits), firstAvailableWaiter = (self) => {
  for (let waiter of self.waiters)
    if (waiter.permits <= self.free) return waiter;
}, takePermits = (self, n, onAcquire, restore = identity) => withFiber((fiber3) => {
  if (self.free >= n && firstAvailableWaiter(self) === void 0)
    return self.taken += n, onAcquire();
  let waiter = {
    permits: n,
    resume: void 0
  }, remove7 = () => {
    self.waiters.delete(waiter) && self.releaseUnsafe(fiber3, 0);
  };
  self.waiters.add(waiter), onExitUnsafe(fiber3, remove7);
  let wait = restore(callback((resume) => {
    firstAvailableWaiter(self) === waiter ? resume(void_) : waiter.resume = resume;
  })), loop = flatMap3(wait, () => firstAvailableWaiter(self) !== waiter ? loop : (self.taken += n, remove7(), onAcquire()));
  return loop;
}), SemaphoreImpl = class {
  waiters = /* @__PURE__ */ new Set();
  taken = 0;
  permits;
  constructor(permits) {
    this.permits = permits;
  }
  get free() {
    return this.permits - this.taken;
  }
  take(n) {
    return takePermits(this, n, () => succeed3(n));
  }
  takeScoped(n) {
    return uninterruptibleMask((restore) => flatMap3(scope, (scope3) => takePermits(this, n, () => scopeAddFinalizer(scope3, this.release(n)), restore)));
  }
  takeIfAvailable(n) {
    return suspend(() => this.free < n ? succeed3(!1) : (this.taken += n, succeed3(!0)));
  }
  releaseUnsafe(fiber3, n) {
    return this.taken -= n, this.waiters.size > 0 && fiber3.currentDispatcher.scheduleTask(() => {
      let remaining = this.free;
      for (let waiter of Array.from(this.waiters)) {
        if (!this.waiters.has(waiter) || waiter.permits > remaining) continue;
        remaining -= waiter.permits;
        let resume = waiter.resume;
        waiter.resume = void 0, resume?.(void_);
      }
    }, 0), this.free;
  }
  resize(permits) {
    return withFiber((fiber3) => (this.permits = permits, this.free < 0 ? void_ : (this.releaseUnsafe(fiber3, 0), void_)));
  }
  release(n) {
    return withFiber((fiber3) => succeed3(this.releaseUnsafe(fiber3, n)));
  }
  get releaseAll() {
    return withFiber((fiber3) => succeed3(this.releaseUnsafe(fiber3, this.taken)));
  }
  withPermits(n) {
    return (self) => uninterruptibleMask((restore) => takePermits(this, n, () => onExitPrimitive(restore(self), () => {
      this.releaseUnsafe(getCurrentFiber(), n);
    }, !0), restore));
  }
  withPermit = /* @__PURE__ */ this.withPermits(1);
  withPermitsIfAvailable(n) {
    return (self) => uninterruptibleMask((restore) => this.free < n ? succeedNone : (this.taken += n, onExitPrimitive(restore(asSome(self)), () => {
      this.releaseUnsafe(getCurrentFiber(), n);
    }, !0)));
  }
}, make10 = (permits) => sync(() => new SemaphoreImpl(permits)), resize = /* @__PURE__ */ dual(2, (self, permits) => self.resize(permits)), withPermits = (self, permits, effect2) => {
  let withPermits2 = self.withPermits(permits);
  return effect2 ? withPermits2(effect2) : withPermits2;
}, withPermit = (self, effect2) => effect2 ? self.withPermit(effect2) : self.withPermit, withPermitsIfAvailable = (self, permits, effect2) => {
  let withPermits2 = self.withPermitsIfAvailable(permits);
  return effect2 ? withPermits2(effect2) : withPermits2;
}, take = /* @__PURE__ */ dual(2, (self, permits) => self.take(permits)), takeScoped = /* @__PURE__ */ dual(2, (self, permits) => self.takeScoped(permits)), takeIfAvailable = /* @__PURE__ */ dual(2, (self, permits) => self.takeIfAvailable(permits)), release = /* @__PURE__ */ dual(2, (self, permits) => self.release(permits)), releaseAll = (self) => self.releaseAll;

// ../../node_modules/effect/dist/BigDecimal.js
var FINITE_INT_REGEXP = /^[+-]?\d+$/, TypeId15 = "~effect/BigDecimal", BigDecimalProto = {
  [TypeId15]: TypeId15,
  [symbol]() {
    let normalized = normalize(this);
    return combine(string(String(normalized.value)), number(normalized.scale));
  },
  [symbol2](that) {
    return isBigDecimal(that) && compare(this, that) === 0;
  },
  toString() {
    return `BigDecimal(${format3(this)})`;
  },
  toJSON() {
    return {
      _id: "BigDecimal",
      value: String(this.value),
      scale: this.scale
    };
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, isBigDecimal = (u) => hasProperty(u, TypeId15), make11 = (value3, scale) => {
  if (!Number.isSafeInteger(scale))
    throw new RangeError(`Scale must be a safe integer, got ${scale}`);
  let o = Object.create(BigDecimalProto);
  return o.value = value3, o.scale = scale, o;
}, makeNormalized = (value3, scale) => {
  let o = make11(value3, scale);
  return o.normalized = o, o;
};
var bigint03 = /* @__PURE__ */ BigInt(0), bigint12 = /* @__PURE__ */ BigInt(1);
var bigint102 = /* @__PURE__ */ BigInt(10), zero2 = /* @__PURE__ */ makeNormalized(bigint03, 0);
var normalize = (self) => {
  if (self.normalized === void 0)
    if (self.value === bigint03)
      self.normalized = zero2;
    else {
      let digits = `${self.value}`, end = digits.length;
      for (; digits[end - 1] === "0"; ) end--;
      self.normalized = makeNormalized(BigInt(digits.slice(0, end)), self.scale - (digits.length - end));
    }
  return self.normalized;
};
var MAX_COMPARISON_SCALE_ALIGNMENT = 100, comparisonPowersOfTen = [bigint12], compareBigInt = (self, that) => self === that ? 0 : self < that ? -1 : 1, compareMagnitude = (self, that) => {
  let selfDigits = `${self.value < bigint03 ? -self.value : self.value}`, thatDigits = `${that.value < bigint03 ? -that.value : that.value}`, exponentDifference = BigInt(selfDigits.length - thatDigits.length) - BigInt(self.scale) + BigInt(that.scale);
  if (exponentDifference !== bigint03) return exponentDifference < bigint03 ? -1 : 1;
  let length2 = Math.max(selfDigits.length, thatDigits.length);
  return String2(selfDigits.padEnd(length2, "0"), thatDigits.padEnd(length2, "0"));
}, compare = (self, that) => {
  if (self.scale === that.scale) return compareBigInt(self.value, that.value);
  let selfSign = sign(self), thatSign = sign(that);
  if (selfSign !== thatSign) return selfSign < thatSign ? -1 : 1;
  if (selfSign === 0) return 0;
  let scaleDifference = self.scale - that.scale, absoluteScaleDifference = Math.abs(scaleDifference);
  if (absoluteScaleDifference > MAX_COMPARISON_SCALE_ALIGNMENT)
    return selfSign === -1 ? compareMagnitude(that, self) : compareMagnitude(self, that);
  let powerOfTen = comparisonPowersOfTen[absoluteScaleDifference] ??= bigint102 ** BigInt(absoluteScaleDifference);
  return scaleDifference > 0 ? compareBigInt(self.value, that.value * powerOfTen) : compareBigInt(self.value * powerOfTen, that.value);
}, Order3 = /* @__PURE__ */ make4(compare);
var sign = (n) => n.value === bigint03 ? 0 : n.value < bigint03 ? -1 : 1;
var fromString = (s) => {
  if (s === "")
    return some2(zero2);
  let base, exp, seperator = s.search(/[eE]/);
  if (seperator !== -1) {
    let trail = s.slice(seperator + 1);
    if (base = s.slice(0, seperator), exp = Number(trail), base === "" || !Number.isSafeInteger(exp) || !FINITE_INT_REGEXP.test(trail))
      return none2();
  } else
    base = s, exp = 0;
  let digits, offset, dot = base.search(/\./);
  if (dot !== -1) {
    let lead = base.slice(0, dot), trail = base.slice(dot + 1);
    if (!/^\d*$/.test(trail))
      return none2();
    digits = `${lead}${trail}`, offset = trail.length;
  } else
    digits = base, offset = 0;
  if (!FINITE_INT_REGEXP.test(digits))
    return none2();
  let scale = offset - exp;
  return Number.isSafeInteger(scale) ? some2(make11(BigInt(digits), scale)) : none2();
};
var format3 = (n) => {
  let normalized = normalize(n);
  if (Math.abs(normalized.scale) >= 16)
    return toExponential(normalized);
  let negative = normalized.value < bigint03, absolute = `${negative ? -normalized.value : normalized.value}`, digits = normalized.scale > 0 ? absolute.padStart(normalized.scale + 1, "0") : absolute.padEnd(absolute.length - normalized.scale, "0"), point = digits.length - normalized.scale, complete = normalized.scale > 0 ? `${digits.slice(0, point)}.${digits.slice(point)}` : digits;
  return negative ? `-${complete}` : complete;
}, toExponential = (n) => {
  if (isZero2(n))
    return "0e+0";
  let normalized = normalize(n), digits = `${normalized.value}`, point = normalized.value < bigint03 ? 2 : 1, head3 = digits.slice(0, point), tail = digits.slice(point), exp = tail.length - normalized.scale;
  return `${head3}${tail === "" ? "" : `.${tail}`}e${exp >= 0 ? "+" : ""}${exp}`;
};
var isZero2 = (n) => n.value === bigint03;

// ../../node_modules/effect/dist/Schema.js
var Schema_exports = {};
__export(Schema_exports, {
  AeadKey: () => AeadKey,
  AeadKeyFromBytes: () => AeadKeyFromBytes,
  AeadKeyFromFormat: () => AeadKeyFromFormat,
  Any: () => Any2,
  Array: () => ArraySchema,
  ArrayEnsure: () => ArrayEnsure,
  BigDecimal: () => BigDecimal,
  BigDecimalFromString: () => BigDecimalFromString,
  BigInt: () => BigInt6,
  BigIntFromString: () => BigIntFromString,
  Boolean: () => Boolean3,
  BooleanFromBit: () => BooleanFromBit,
  BooleanLiterals: () => BooleanLiterals,
  ByteSize: () => ByteSize,
  ByteSizeFromBigInt: () => ByteSizeFromBigInt,
  ByteSizeFromNumber: () => ByteSizeFromNumber,
  ByteSizeFromString: () => ByteSizeFromString,
  Cause: () => Cause,
  CauseReason: () => CauseReason,
  Char: () => Char,
  Chunk: () => Chunk,
  CipherKey: () => CipherKey,
  CipherKeyFromBytes: () => CipherKeyFromBytes,
  CipherKeyFromFormat: () => CipherKeyFromFormat,
  Class: () => Class4,
  Cookie: () => Cookie,
  Cookies: () => Cookies,
  Date: () => Date4,
  DateFromMillis: () => DateFromMillis,
  DateFromString: () => DateFromString,
  DateTimeUtc: () => DateTimeUtc,
  DateTimeUtcFromDate: () => DateTimeUtcFromDate,
  DateTimeUtcFromHttpDate: () => DateTimeUtcFromHttpDate,
  DateTimeUtcFromMillis: () => DateTimeUtcFromMillis,
  DateTimeUtcFromString: () => DateTimeUtcFromString,
  DateTimeZoned: () => DateTimeZoned,
  DateTimeZonedFromString: () => DateTimeZonedFromString,
  Defect: () => Defect,
  DnsARecord: () => DnsARecord,
  DnsAaaaRecord: () => DnsAaaaRecord,
  DnsCaaRecord: () => DnsCaaRecord,
  DnsCnameRecord: () => DnsCnameRecord,
  DnsMxRecord: () => DnsMxRecord,
  DnsNaptrRecord: () => DnsNaptrRecord,
  DnsNsRecord: () => DnsNsRecord,
  DnsPtrRecord: () => DnsPtrRecord,
  DnsRecord: () => DnsRecord,
  DnsRecordType: () => DnsRecordType,
  DnsSoaRecord: () => DnsSoaRecord,
  DnsSrvRecord: () => DnsSrvRecord,
  DnsTlsaRecord: () => DnsTlsaRecord,
  DnsTxtRecord: () => DnsTxtRecord,
  DomainName: () => DomainName,
  DomainNameFromString: () => DomainNameFromString,
  Duration: () => Duration,
  DurationFromIsoString: () => DurationFromIsoString,
  DurationFromMillis: () => DurationFromMillis,
  DurationFromNanos: () => DurationFromNanos,
  DurationFromString: () => DurationFromString,
  Enum: () => Enum2,
  Error: () => Error4,
  ErrorInstance: () => ErrorInstance,
  Exit: () => Exit,
  FalseLiterals: () => FalseLiterals,
  File: () => File,
  Finite: () => Finite,
  FiniteFromString: () => FiniteFromString,
  FormData: () => FormData2,
  Graph: () => Graph,
  HashMap: () => HashMap,
  HashSet: () => HashSet,
  Headers: () => Headers,
  Host: () => Host,
  HostFromString: () => HostFromString,
  HostPort: () => HostPort,
  HostPortFromString: () => HostPortFromString,
  InetAddress: () => InetAddress,
  InetAddressFromString: () => InetAddressFromString,
  InetAddressV4: () => InetAddressV4,
  InetAddressV6: () => InetAddressV6,
  Int: () => Int,
  IpAddress: () => IpAddress,
  IpAddressFromString: () => IpAddressFromString,
  IpInterface: () => IpInterface,
  IpInterfaceFromString: () => IpInterfaceFromString,
  IpLinkLocalAddress: () => IpLinkLocalAddress,
  IpLinkLocalAddressFromString: () => IpLinkLocalAddressFromString,
  IpLoopbackAddress: () => IpLoopbackAddress,
  IpLoopbackAddressFromString: () => IpLoopbackAddressFromString,
  IpMulticastAddress: () => IpMulticastAddress,
  IpMulticastAddressFromString: () => IpMulticastAddressFromString,
  IpNetwork: () => IpNetwork,
  IpNetworkFromString: () => IpNetworkFromString,
  IpUnicastAddress: () => IpUnicastAddress,
  IpUnicastAddressFromString: () => IpUnicastAddressFromString,
  IpUnspecifiedAddress: () => IpUnspecifiedAddress,
  IpUnspecifiedAddressFromString: () => IpUnspecifiedAddressFromString,
  Ipv4Address: () => Ipv4Address,
  Ipv4AddressFromString: () => Ipv4AddressFromString,
  Ipv4BroadcastAddress: () => Ipv4BroadcastAddress,
  Ipv4BroadcastAddressFromString: () => Ipv4BroadcastAddressFromString,
  Ipv4Interface: () => Ipv4Interface,
  Ipv4InterfaceFromString: () => Ipv4InterfaceFromString,
  Ipv4Network: () => Ipv4Network,
  Ipv4NetworkFromString: () => Ipv4NetworkFromString,
  Ipv4PrivateAddress: () => Ipv4PrivateAddress,
  Ipv4PrivateAddressFromString: () => Ipv4PrivateAddressFromString,
  Ipv6Address: () => Ipv6Address,
  Ipv6AddressFromString: () => Ipv6AddressFromString,
  Ipv6Interface: () => Ipv6Interface,
  Ipv6InterfaceFromString: () => Ipv6InterfaceFromString,
  Ipv6Network: () => Ipv6Network,
  Ipv6NetworkFromString: () => Ipv6NetworkFromString,
  Ipv6UniqueLocalAddress: () => Ipv6UniqueLocalAddress,
  Ipv6UniqueLocalAddressFromString: () => Ipv6UniqueLocalAddressFromString,
  Json: () => Json2,
  JsonFromUrlParamsField: () => JsonFromUrlParamsField,
  JsonObject: () => JsonObject,
  KeyAgreementPrivateKey: () => KeyAgreementPrivateKey,
  KeyAgreementPrivateKeyFromBytes: () => KeyAgreementPrivateKeyFromBytes,
  KeyAgreementPrivateKeyFromFormat: () => KeyAgreementPrivateKeyFromFormat,
  KeyAgreementPublicKey: () => KeyAgreementPublicKey,
  KeyAgreementPublicKeyFromBytes: () => KeyAgreementPublicKeyFromBytes,
  KeyAgreementPublicKeyFromFormat: () => KeyAgreementPublicKeyFromFormat,
  KeyWrapKey: () => KeyWrapKey,
  KeyWrapKeyFromBytes: () => KeyWrapKeyFromBytes,
  KeyWrapKeyFromFormat: () => KeyWrapKeyFromFormat,
  KeyWrapPrivateKey: () => KeyWrapPrivateKey,
  KeyWrapPrivateKeyFromFormat: () => KeyWrapPrivateKeyFromFormat,
  KeyWrapPublicKey: () => KeyWrapPublicKey,
  KeyWrapPublicKeyFromFormat: () => KeyWrapPublicKeyFromFormat,
  Literal: () => Literal2,
  Literals: () => Literals,
  MacAddress: () => MacAddress,
  MacAddressFromString: () => MacAddressFromString,
  MacBroadcastAddress: () => MacBroadcastAddress,
  MacBroadcastAddressFromString: () => MacBroadcastAddressFromString,
  MacKey: () => MacKey,
  MacKeyFromBytes: () => MacKeyFromBytes,
  MacKeyFromFormat: () => MacKeyFromFormat,
  MacLocallyAdministeredAddress: () => MacLocallyAdministeredAddress,
  MacLocallyAdministeredAddressFromString: () => MacLocallyAdministeredAddressFromString,
  MacMulticastAddress: () => MacMulticastAddress,
  MacMulticastAddressFromString: () => MacMulticastAddressFromString,
  MacUnicastAddress: () => MacUnicastAddress,
  MacUnicastAddressFromString: () => MacUnicastAddressFromString,
  MacUniversallyAdministeredAddress: () => MacUniversallyAdministeredAddress,
  MacUniversallyAdministeredAddressFromString: () => MacUniversallyAdministeredAddressFromString,
  MutableJson: () => MutableJson2,
  Natural: () => Natural,
  Never: () => Never2,
  NonEmptyArray: () => NonEmptyArray,
  NonEmptyString: () => NonEmptyString,
  Null: () => Null2,
  NullOr: () => NullOr,
  NullishOr: () => NullishOr,
  Number: () => Number6,
  NumberFromString: () => NumberFromString,
  ObjectKeyword: () => ObjectKeyword2,
  Opaque: () => Opaque,
  Option: () => Option,
  OptionFromNullOr: () => OptionFromNullOr,
  OptionFromNullishOr: () => OptionFromNullishOr,
  OptionFromOptional: () => OptionFromOptional,
  OptionFromOptionalKey: () => OptionFromOptionalKey,
  OptionFromOptionalNullOr: () => OptionFromOptionalNullOr,
  OptionFromUndefinedOr: () => OptionFromUndefinedOr,
  Port: () => Port,
  PropertyKey: () => PropertyKey,
  ReadonlyMap: () => ReadonlyMap,
  ReadonlySet: () => ReadonlySet,
  Record: () => Record,
  RecordFromCookies: () => RecordFromCookies,
  RecordFromUrlParams: () => RecordFromUrlParams,
  Redacted: () => Redacted,
  RedactedFromValue: () => RedactedFromValue,
  RegExp: () => RegExp3,
  Result: () => Result,
  RetryAfter: () => RetryAfter,
  RetryAfterFromString: () => RetryAfterFromString,
  SchemaError: () => SchemaError,
  ScopedIpv6Literal: () => ScopedIpv6Literal,
  ScopedIpv6LiteralFromString: () => ScopedIpv6LiteralFromString,
  SemVer: () => SemVer,
  SemVerFromString: () => SemVerFromString,
  SemVerRange: () => SemVerRange,
  SemVerRangeFromString: () => SemVerRangeFromString,
  SignaturePrivateKey: () => SignaturePrivateKey,
  SignaturePrivateKeyFromBytes: () => SignaturePrivateKeyFromBytes,
  SignaturePrivateKeyFromFormat: () => SignaturePrivateKeyFromFormat,
  SignaturePublicKey: () => SignaturePublicKey,
  SignaturePublicKeyFromBytes: () => SignaturePublicKeyFromBytes,
  SignaturePublicKeyFromFormat: () => SignaturePublicKeyFromFormat,
  SocketAddress: () => SocketAddress,
  StandardSchemaV1FailureResult: () => StandardSchemaV1FailureResult,
  String: () => String6,
  StringForLiteralAutocomplete: () => StringForLiteralAutocomplete,
  StringFromBase64: () => StringFromBase64,
  StringFromBase64Url: () => StringFromBase64Url,
  StringFromHex: () => StringFromHex,
  StringFromUriComponent: () => StringFromUriComponent,
  Struct: () => Struct,
  StructWithRest: () => StructWithRest,
  Symbol: () => Symbol3,
  TaggedClass: () => TaggedClass,
  TaggedError: () => TaggedError3,
  TaggedStruct: () => TaggedStruct,
  TaggedUnion: () => TaggedUnion,
  TemplateLiteral: () => TemplateLiteral2,
  TemplateLiteralParser: () => TemplateLiteralParser,
  TimeZone: () => TimeZone,
  TimeZoneFromString: () => TimeZoneFromString,
  TimeZoneNamed: () => TimeZoneNamed,
  TimeZoneNamedFromString: () => TimeZoneNamedFromString,
  TimeZoneOffset: () => TimeZoneOffset,
  Tree: () => Tree,
  Trim: () => Trim,
  Trimmed: () => Trimmed,
  TrueLiterals: () => TrueLiterals,
  Tuple: () => Tuple2,
  TupleWithRest: () => TupleWithRest,
  URL: () => URL2,
  URLFromString: () => URLFromString,
  URLSearchParams: () => URLSearchParams2,
  Uint8Array: () => Uint8Array2,
  Uint8ArrayFromBase64: () => Uint8ArrayFromBase64,
  Uint8ArrayFromBase64Url: () => Uint8ArrayFromBase64Url,
  Uint8ArrayFromHex: () => Uint8ArrayFromHex,
  Undefined: () => Undefined2,
  UndefinedOr: () => UndefinedOr,
  Union: () => Union2,
  UniqueArray: () => UniqueArray,
  UniqueSymbol: () => UniqueSymbol2,
  UnixPathAddress: () => UnixPathAddress,
  UnixPathAddressFromString: () => UnixPathAddressFromString,
  Unknown: () => Unknown2,
  UnknownFromJsonString: () => UnknownFromJsonString,
  UrlParams: () => UrlParams,
  Void: () => Void2,
  annotate: () => annotate2,
  annotateEncoded: () => annotateEncoded,
  annotateKey: () => annotateKey2,
  asserts: () => asserts2,
  brand: () => brand,
  catchDecoding: () => catchDecoding,
  catchDecodingWithContext: () => catchDecodingWithContext,
  catchEncoding: () => catchEncoding,
  catchEncodingWithContext: () => catchEncodingWithContext,
  check: () => check,
  declare: () => declare,
  declareConstructor: () => declareConstructor,
  decode: () => decode4,
  decodeEffect: () => decodeEffect2,
  decodeExit: () => decodeExit,
  decodeOption: () => decodeOption2,
  decodePromise: () => decodePromise,
  decodeResult: () => decodeResult,
  decodeSync: () => decodeSync2,
  decodeTo: () => decodeTo2,
  decodeUnknownEffect: () => decodeUnknownEffect2,
  decodeUnknownExit: () => decodeUnknownExit2,
  decodeUnknownOption: () => decodeUnknownOption2,
  decodeUnknownPromise: () => decodeUnknownPromise,
  decodeUnknownResult: () => decodeUnknownResult2,
  decodeUnknownSync: () => decodeUnknownSync2,
  encode: () => encode6,
  encodeEffect: () => encodeEffect2,
  encodeExit: () => encodeExit,
  encodeKeys: () => encodeKeys,
  encodeOption: () => encodeOption2,
  encodePromise: () => encodePromise,
  encodeResult: () => encodeResult,
  encodeSync: () => encodeSync2,
  encodeTo: () => encodeTo,
  encodeUnknownEffect: () => encodeUnknownEffect2,
  encodeUnknownExit: () => encodeUnknownExit2,
  encodeUnknownOption: () => encodeUnknownOption2,
  encodeUnknownPromise: () => encodeUnknownPromise,
  encodeUnknownResult: () => encodeUnknownResult2,
  encodeUnknownSync: () => encodeUnknownSync2,
  extendTo: () => extendTo,
  fieldsAssign: () => fieldsAssign,
  flip: () => flip4,
  fromBrand: () => fromBrand,
  fromFormData: () => fromFormData2,
  fromJsonString: () => fromJsonString2,
  fromURLSearchParams: () => fromURLSearchParams2,
  instanceOf: () => instanceOf,
  is: () => is2,
  isAscii: () => isAscii,
  isBase64: () => isBase64,
  isBase64Url: () => isBase64Url,
  isBetween: () => isBetween2,
  isBetweenBigDecimal: () => isBetweenBigDecimal,
  isBetweenBigInt: () => isBetweenBigInt,
  isBetweenCodePoints: () => isBetweenCodePoints,
  isBetweenDate: () => isBetweenDate,
  isBetweenLength: () => isBetweenLength,
  isBetweenProperties: () => isBetweenProperties,
  isBetweenSize: () => isBetweenSize,
  isCapitalized: () => isCapitalized,
  isEndingWith: () => isEndingWith,
  isFinite: () => isFinite3,
  isGUID: () => isGUID,
  isGreaterThan: () => isGreaterThan5,
  isGreaterThanBigDecimal: () => isGreaterThanBigDecimal,
  isGreaterThanBigInt: () => isGreaterThanBigInt,
  isGreaterThanDate: () => isGreaterThanDate,
  isGreaterThanOrEqualTo: () => isGreaterThanOrEqualTo5,
  isGreaterThanOrEqualToBigDecimal: () => isGreaterThanOrEqualToBigDecimal,
  isGreaterThanOrEqualToBigInt: () => isGreaterThanOrEqualToBigInt,
  isGreaterThanOrEqualToDate: () => isGreaterThanOrEqualToDate,
  isIncluding: () => isIncluding,
  isInt: () => isInt,
  isInt32: () => isInt32,
  isLessThan: () => isLessThan5,
  isLessThanBigDecimal: () => isLessThanBigDecimal,
  isLessThanBigInt: () => isLessThanBigInt,
  isLessThanDate: () => isLessThanDate,
  isLessThanOrEqualTo: () => isLessThanOrEqualTo5,
  isLessThanOrEqualToBigDecimal: () => isLessThanOrEqualToBigDecimal,
  isLessThanOrEqualToBigInt: () => isLessThanOrEqualToBigInt,
  isLessThanOrEqualToDate: () => isLessThanOrEqualToDate,
  isLowercased: () => isLowercased,
  isMaxCodePoints: () => isMaxCodePoints,
  isMaxLength: () => isMaxLength,
  isMaxProperties: () => isMaxProperties,
  isMaxSize: () => isMaxSize,
  isMinCodePoints: () => isMinCodePoints,
  isMinLength: () => isMinLength,
  isMinProperties: () => isMinProperties,
  isMinSize: () => isMinSize,
  isMultipleOf: () => isMultipleOf,
  isNonEmpty: () => isNonEmpty2,
  isPattern: () => isPattern2,
  isPropertyNames: () => isPropertyNames,
  isSchema: () => isSchema,
  isSchemaError: () => isSchemaError2,
  isStartingWith: () => isStartingWith,
  isStringBigInt: () => isStringBigInt2,
  isStringFinite: () => isStringFinite2,
  isStringSymbol: () => isStringSymbol2,
  isTrimmed: () => isTrimmed,
  isULID: () => isULID,
  isUUID: () => isUUID,
  isUint32: () => isUint322,
  isUncapitalized: () => isUncapitalized,
  isUnique: () => isUnique,
  isUniqueKey: () => isUniqueKey,
  isUppercased: () => isUppercased,
  link: () => link,
  linkDecoding: () => linkDecoding,
  make: () => make26,
  makeClassTrusted: () => makeClassTrusted,
  makeFilter: () => makeFilter2,
  makeFilterGroup: () => makeFilterGroup,
  makeIsBetween: () => makeIsBetween,
  makeIsGreaterThan: () => makeIsGreaterThan,
  makeIsGreaterThanOrEqualTo: () => makeIsGreaterThanOrEqualTo,
  makeIsLessThan: () => makeIsLessThan,
  makeIsLessThanOrEqualTo: () => makeIsLessThanOrEqualTo,
  makeIsMultipleOf: () => makeIsMultipleOf,
  middlewareDecoding: () => middlewareDecoding2,
  middlewareEncoding: () => middlewareEncoding2,
  mutable: () => mutable2,
  mutableKey: () => mutableKey2,
  optional: () => optional2,
  optionalKey: () => optionalKey2,
  overrideToCodecIso: () => overrideToCodecIso,
  overrideToEquivalence: () => overrideToEquivalence,
  overrideToFormatter: () => overrideToFormatter,
  readonlyKey: () => readonlyKey,
  refine: () => refine,
  required: () => required,
  requiredKey: () => requiredKey,
  resolveAnnotations: () => resolveAnnotations,
  resolveAnnotationsKey: () => resolveAnnotationsKey,
  revealBottom: () => revealBottom,
  revealCodec: () => revealCodec,
  suspend: () => suspend4,
  tag: () => tag,
  tagDefaultOmit: () => tagDefaultOmit,
  toCodecArrayFromSingle: () => toCodecArrayFromSingle2,
  toCodecGoJson: () => toCodecGoJson2,
  toCodecIso: () => toCodecIso2,
  toCodecJson: () => toCodecJson2,
  toCodecStringTree: () => toCodecStringTree2,
  toDifferJsonPatch: () => toDifferJsonPatch2,
  toEncoded: () => toEncoded2,
  toEncoderXml: () => toEncoderXml2,
  toEquivalence: () => toEquivalence2,
  toFormatter: () => toFormatter2,
  toIso: () => toIso2,
  toIsoFocus: () => toIsoFocus2,
  toIsoSource: () => toIsoSource2,
  toJsonSchemaDocument: () => toJsonSchemaDocument3,
  toRepresentation: () => toRepresentation2,
  toStandardJSONSchemaV1: () => toStandardJSONSchemaV12,
  toStandardSchemaV1: () => toStandardSchemaV12,
  toTaggedUnion: () => toTaggedUnion,
  toType: () => toType2,
  withArrayLengthConstraints: () => withArrayLengthConstraints,
  withConstructorDefault: () => withConstructorDefault2,
  withDecodingDefault: () => withDecodingDefault,
  withDecodingDefaultKey: () => withDecodingDefaultKey,
  withDecodingDefaultType: () => withDecodingDefaultType,
  withDecodingDefaultTypeKey: () => withDecodingDefaultTypeKey
});

// ../../node_modules/effect/dist/BigInt.js
var BigInt3 = globalThis.BigInt;
var toNumber = (b) => b > BigInt3(Number.MAX_SAFE_INTEGER) || b < BigInt3(Number.MIN_SAFE_INTEGER) ? none2() : some2(Number(b));

// ../../node_modules/effect/dist/ByteSize.js
var bigint04 = /* @__PURE__ */ BigInt(0), bigint13 = /* @__PURE__ */ BigInt(1), decimalBase = /* @__PURE__ */ BigInt(1e3), binaryBase = /* @__PURE__ */ BigInt(1024), decimalUnits = [{
  symbol: "B",
  factor: bigint13,
  names: ["B", "byte", "bytes"]
}, {
  symbol: "kB",
  factor: decimalBase,
  names: ["kB", "kilobyte", "kilobytes"]
}, {
  symbol: "MB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(2),
  names: ["MB", "megabyte", "megabytes"]
}, {
  symbol: "GB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(3),
  names: ["GB", "gigabyte", "gigabytes"]
}, {
  symbol: "TB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(4),
  names: ["TB", "terabyte", "terabytes"]
}, {
  symbol: "PB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(5),
  names: ["PB", "petabyte", "petabytes"]
}, {
  symbol: "EB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(6),
  names: ["EB", "exabyte", "exabytes"]
}, {
  symbol: "ZB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(7),
  names: ["ZB", "zettabyte", "zettabytes"]
}, {
  symbol: "YB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(8),
  names: ["YB", "yottabyte", "yottabytes"]
}, {
  symbol: "RB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(9),
  names: ["RB", "ronnabyte", "ronnabytes"]
}, {
  symbol: "QB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(10),
  names: ["QB", "quettabyte", "quettabytes"]
}], binaryUnits = [decimalUnits[0], {
  symbol: "KiB",
  factor: binaryBase,
  names: ["KiB", "kibibyte", "kibibytes"]
}, {
  symbol: "MiB",
  factor: binaryBase ** /* @__PURE__ */ BigInt(2),
  names: ["MiB", "mebibyte", "mebibytes"]
}, {
  symbol: "GiB",
  factor: binaryBase ** /* @__PURE__ */ BigInt(3),
  names: ["GiB", "gibibyte", "gibibytes"]
}, {
  symbol: "TiB",
  factor: binaryBase ** /* @__PURE__ */ BigInt(4),
  names: ["TiB", "tebibyte", "tebibytes"]
}, {
  symbol: "PiB",
  factor: binaryBase ** /* @__PURE__ */ BigInt(5),
  names: ["PiB", "pebibyte", "pebibytes"]
}, {
  symbol: "EiB",
  factor: binaryBase ** /* @__PURE__ */ BigInt(6),
  names: ["EiB", "exbibyte", "exbibytes"]
}, {
  symbol: "ZiB",
  factor: binaryBase ** /* @__PURE__ */ BigInt(7),
  names: ["ZiB", "zebibyte", "zebibytes"]
}, {
  symbol: "YiB",
  factor: binaryBase ** /* @__PURE__ */ BigInt(8),
  names: ["YiB", "yobibyte", "yobibytes"]
}], allUnits = [...decimalUnits, .../* @__PURE__ */ binaryUnits.slice(1)], unitsByName = /* @__PURE__ */ new Map(/* @__PURE__ */ allUnits.flatMap((unit) => unit.names.map((name) => [name, unit])));
var make12 = (value3) => value3;
var invalid2 = (message) => {
  throw new Error(`Invalid ByteSize: ${message}`);
}, fromNumber = (input) => !Number.isSafeInteger(input) || input < 0 ? invalid2(`expected a non-negative safe integer, received ${input}`) : make12(BigInt(input));
var fromStringUnsafe = (input) => {
  let match7 = /^\s*(\d+)(?:\.(\d+))?\s*([A-Za-z]+)\s*$/.exec(input);
  if (match7 === null) return invalid2(`unsupported syntax ${JSON.stringify(input)}`);
  let unit = unitsByName.get(match7[3]);
  if (unit === void 0) return invalid2(`unsupported unit ${JSON.stringify(match7[3])}`);
  let fraction = match7[2] ?? "", scale = BigInt(10) ** BigInt(fraction.length), numerator = BigInt(match7[1] + fraction) * unit.factor;
  return numerator % scale !== bigint04 ? invalid2(`${JSON.stringify(input)} does not represent an integral number of bytes`) : make12(numerator / scale);
}, fromString2 = /* @__PURE__ */ liftThrowable(fromStringUnsafe), fromInputUnsafe2 = (input) => {
  switch (typeof input) {
    case "bigint":
      return input < bigint04 ? invalid2(`expected a non-negative bigint, received ${input}`) : make12(input);
    case "number":
      return fromNumber(input);
    case "string":
      return fromStringUnsafe(input);
  }
  return invalid2(`unsupported input ${input}`);
}, fromInput2 = /* @__PURE__ */ liftThrowable(fromInputUnsafe2), bytes = (value3) => typeof value3 == "bigint" ? fromInputUnsafe2(value3) : fromNumber(value3);
var isByteSize = (input) => typeof input == "bigint" && input >= bigint04;
var toBigInt = (self) => self, toNumber2 = toNumber;

// ../../node_modules/effect/dist/Chunk.js
var TypeId16 = "~effect/Chunk";
function copy(src, srcPos, dest, destPos, len) {
  for (let i = srcPos; i < Math.min(src.length, srcPos + len); i++)
    dest[destPos + i - srcPos] = src[i];
  return dest;
}
var emptyArray = [], makeEquivalence4 = (isEquivalent) => make3((self, that) => {
  if (self.length !== that.length)
    return !1;
  let as3 = toReadonlyArray(self), bs = toReadonlyArray(that);
  for (let i = 0; i < as3.length; i++)
    if (!isEquivalent(as3[i], bs[i]))
      return !1;
  return !0;
}), _equivalence = /* @__PURE__ */ makeEquivalence4(equals), ChunkProto = {
  [TypeId16]: {
    _A: (_) => _
  },
  toString() {
    return `Chunk(${format(toReadonlyArray(this))})`;
  },
  toJSON() {
    return {
      _id: "Chunk",
      values: toJson(toReadonlyArray(this))
    };
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  [symbol2](that) {
    return isChunk(that) && _equivalence(this, that);
  },
  [symbol]() {
    return array(toReadonlyArray(this));
  },
  [Symbol.iterator]() {
    switch (this.backing._tag) {
      case "IArray":
        return this.backing.array[Symbol.iterator]();
      case "IEmpty":
        return emptyArray[Symbol.iterator]();
      default:
        return toReadonlyArray(this)[Symbol.iterator]();
    }
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, makeChunk = (backing) => {
  let chunk = Object.create(ChunkProto);
  switch (chunk.backing = backing, backing._tag) {
    case "IEmpty": {
      chunk.length = 0, chunk.depth = 0, chunk.left = chunk, chunk.right = chunk;
      break;
    }
    case "IConcat": {
      chunk.length = backing.left.length + backing.right.length, chunk.depth = 1 + Math.max(backing.left.depth, backing.right.depth), chunk.left = backing.left, chunk.right = backing.right;
      break;
    }
    case "IArray": {
      chunk.length = backing.array.length, chunk.depth = 0, chunk.left = _empty, chunk.right = _empty;
      break;
    }
    case "ISingleton": {
      chunk.length = 1, chunk.depth = 0, chunk.left = _empty, chunk.right = _empty;
      break;
    }
    case "ISlice": {
      chunk.length = backing.length, chunk.depth = 0, chunk.left = _empty, chunk.right = _empty;
      break;
    }
  }
  return chunk;
}, isChunk = (u) => hasProperty(u, TypeId16), _empty = /* @__PURE__ */ makeChunk({
  _tag: "IEmpty"
}), empty6 = () => _empty;
var of = (a) => makeChunk({
  _tag: "ISingleton",
  a
}), fromIterable2 = (self) => isChunk(self) ? self : fromArrayUnsafe(fromIterable(self)), copyToArray = (self, array2, initial) => {
  switch (self.backing._tag) {
    case "IArray": {
      copy(self.backing.array, 0, array2, initial, self.length);
      break;
    }
    case "IConcat": {
      copyToArray(self.left, array2, initial), copyToArray(self.right, array2, initial + self.left.length);
      break;
    }
    case "ISingleton": {
      array2[initial] = self.backing.a;
      break;
    }
    case "ISlice": {
      copy(toReadonlyArray(self.backing.chunk), self.backing.offset, array2, initial, self.length);
      break;
    }
  }
};
var toReadonlyArray_ = (self) => {
  switch (self.backing._tag) {
    case "IEmpty":
      return emptyArray;
    case "IArray":
      return self.backing.array;
    default: {
      let arr = new Array(self.length);
      return copyToArray(self, arr, 0), self.backing = {
        _tag: "IArray",
        array: arr
      }, self.left = _empty, self.right = _empty, self.depth = 0, arr;
    }
  }
}, toReadonlyArray = toReadonlyArray_;
var fromArrayUnsafe = (self) => self.length === 0 ? empty6() : self.length === 1 ? of(self[0]) : makeChunk({
  _tag: "IArray",
  array: self
});
var size2 = (self) => self.length;

// ../../node_modules/effect/dist/crypto/Aead.js
var Aead_exports = {};
__export(Aead_exports, {
  Aead: () => Aead,
  aes128Gcm: () => aes128Gcm,
  aes256Gcm: () => aes256Gcm,
  chacha20Poly1305: () => chacha20Poly13052,
  fromCryptoKey: () => fromCryptoKey2,
  isKey: () => isKey2,
  key: () => key,
  layerWebCrypto: () => layerWebCrypto,
  layerWebCryptoWith: () => layerWebCryptoWith,
  toBytes: () => toBytes2,
  xchacha20Poly1305: () => xchacha20Poly13052
});

// ../../node_modules/effect/dist/crypto/CryptoError.js
var TypeId17 = "~effect/crypto/CryptoError", ReasonTypeId = "~effect/crypto/CryptoError/Reason", InvalidArgument = class extends (/* @__PURE__ */ TaggedError2("InvalidArgument")) {
  /**
   * Marks this value as a `CryptoError` reason for runtime guards.
   *
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  get message() {
    return this.description;
  }
}, InvalidKey = class extends (/* @__PURE__ */ TaggedError2("InvalidKey")) {
  /**
   * Marks this value as a `CryptoError` reason for runtime guards.
   *
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  get message() {
    return this.description;
  }
}, DecryptionFailed = class extends (/* @__PURE__ */ TaggedError2("DecryptionFailed")) {
  /**
   * Marks this value as a `CryptoError` reason for runtime guards.
   *
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  get message() {
    return "Could not decrypt the data";
  }
}, Unsupported = class extends (/* @__PURE__ */ TaggedError2("Unsupported")) {
  /**
   * Marks this value as a `CryptoError` reason for runtime guards.
   *
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  get message() {
    return this.description;
  }
}, NotExtractable = class extends (/* @__PURE__ */ TaggedError2("NotExtractable")) {
  /**
   * Marks this value as a `CryptoError` reason for runtime guards.
   *
   * @since 4.0.0
   */
  [ReasonTypeId] = ReasonTypeId;
  get message() {
    return this.description;
  }
}, CryptoError = class extends (/* @__PURE__ */ TaggedError2("CryptoError")) {
  /**
   * Marks this value as a `CryptoError` for runtime guards.
   *
   * @since 4.0.0
   */
  [TypeId17] = TypeId17;
  /**
   * The reason's cause, when it has one.
   *
   * @since 4.0.0
   */
  cause = "cause" in this.reason ? this.reason.cause : void 0;
  get message() {
    return `${this.module}.${this.method}: ${this.reason.message}`;
  }
};

// ../../node_modules/effect/dist/crypto/internal/chacha.js
function isBytes(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
}
var atitle = (title) => title ? `"${title}" ` : "";
function abool(value3, title = "") {
  if (typeof value3 != "boolean")
    throw new TypeError(atitle(title) + "expected boolean, got type=" + typeof value3);
  return value3;
}
function anumber(n, title = "") {
  if (typeof n != "number")
    throw new TypeError(atitle(title) + "expected number, got " + typeof n);
  if (!Number.isSafeInteger(n) || n < 0)
    throw new RangeError(atitle(title) + "expected integer >= 0, got " + n);
  return n;
}
function abytes(value3, length2, title = "") {
  if (isBytes(value3) && (length2 === void 0 || value3.length === length2))
    return value3;
  length2 !== void 0 && anumber(length2, "length");
  let bytes2 = isBytes(value3), ofLen = length2 !== void 0 ? ` of length ${length2}` : "", got = bytes2 ? `length=${value3.length}` : `type=${typeof value3}`, message = atitle(title) + "expected Uint8Array" + ofLen + ", got " + got;
  throw bytes2 ? new RangeError(message) : new TypeError(message);
}
var aobject = (value3, label) => {
  if (value3 === null || typeof value3 != "object" || Array.isArray(value3))
    throw new TypeError(label === "object" ? "expected valid options object" : `"${label}" expected object, got type=${typeof value3}`);
};
function checkOpts(defaults, opts) {
  return aobject(defaults, "defaults"), aobject(opts, "opts"), Object.assign(defaults, opts);
}
function aexists(instance, checkFinished = !0) {
  if (instance.destroyed) throw new Error("hash was destroyed");
  if (checkFinished && instance.finished) throw new Error("digest() was already called");
}
function aoutput(out, instance) {
  abytes(out, void 0, "output");
  let min7 = instance.outputLen;
  if (!(out.length >= min7))
    throw new RangeError('"output" expected length >= ' + min7);
}
function u32(arr) {
  return new Uint32Array(arr.buffer, arr.byteOffset, Math.floor(arr.byteLength / 4));
}
function clean(...arrays) {
  for (let i = 0; i < arrays.length; i++)
    arrays[i].fill(0);
}
function createView(arr) {
  return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}
var isLE = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function byteSwap(word) {
  return word << 24 & 4278190080 | word << 8 & 16711680 | word >>> 8 & 65280 | word >>> 24 & 255;
}
function byteSwap32(arr) {
  for (let i = 0; i < arr.length; i++)
    arr[i] = byteSwap(arr[i]);
  return arr;
}
var swap32IfBE = isLE ? (u) => u : byteSwap32;
function overlapBytes(a, b) {
  return !a.byteLength || !b.byteLength ? !1 : a.buffer === b.buffer && // best we can do, may fail with an obscure Proxy
  a.byteOffset < b.byteOffset + b.byteLength && // a starts before b end
  b.byteOffset < a.byteOffset + a.byteLength;
}
function complexOverlapBytes(input, output) {
  if (overlapBytes(input, output) && input.byteOffset < output.byteOffset)
    throw new Error("complex overlap of input and output is not supported");
}
function equalBytes(a, b) {
  if (a = abytes(a), b = abytes(b), a.length !== b.length) return !1;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
function getOutput(expectedLength, out, onlyAligned = !0) {
  if (out === void 0) return new Uint8Array(expectedLength);
  if (abytes(out, expectedLength, "output"), onlyAligned && !isAligned32(out)) throw new Error("invalid output, must be aligned");
  return out;
}
function u64Lengths(dataLength, aadLength, isLE2) {
  anumber(dataLength), anumber(aadLength), abool(isLE2);
  let num = new Uint8Array(16), view = createView(num);
  return view.setBigUint64(0, BigInt(aadLength), isLE2), view.setBigUint64(8, BigInt(dataLength), isLE2), num;
}
function isAligned32(bytes2) {
  return bytes2.byteOffset % 4 === 0;
}
function copyBytes(bytes2) {
  return Uint8Array.from(abytes(bytes2));
}
var encodeStr = (str) => Uint8Array.from(str.split(""), (c) => c.charCodeAt(0)), sigma16_32 = swap32IfBE(u32(encodeStr("expand 16-byte k"))), sigma32_32 = swap32IfBE(u32(encodeStr("expand 32-byte k")));
function rotl(a, b) {
  return a << b | a >>> 32 - b;
}
var BLOCK_LEN = 64, BLOCK_LEN32 = 16, MAX_COUNTER = 2 ** 32 - 1, U32_EMPTY = /* @__PURE__ */ Uint32Array.of();
function runCipher(core, sigma, key5, nonce, data, output, counter, rounds) {
  let len = data.length, block = new Uint8Array(BLOCK_LEN), b32 = u32(block), isAligned = isLE && isAligned32(data) && isAligned32(output), d32 = isAligned ? u32(data) : U32_EMPTY, o32 = isAligned ? u32(output) : U32_EMPTY;
  if (!isLE) {
    for (let pos = 0; pos < len; counter++) {
      if (core(sigma, key5, nonce, b32, counter, rounds), swap32IfBE(b32), counter >= MAX_COUNTER) throw new Error("arx: counter overflow");
      let take2 = Math.min(BLOCK_LEN, len - pos);
      for (let j = 0, posj; j < take2; j++)
        posj = pos + j, output[posj] = data[posj] ^ block[j];
      pos += take2;
    }
    return;
  }
  for (let pos = 0; pos < len; counter++) {
    if (core(sigma, key5, nonce, b32, counter, rounds), counter >= MAX_COUNTER) throw new Error("arx: counter overflow");
    let take2 = Math.min(BLOCK_LEN, len - pos);
    if (isAligned && take2 === BLOCK_LEN) {
      let pos32 = pos / 4;
      if (pos % 4 !== 0) throw new Error("arx: invalid block position");
      for (let j = 0, posj; j < BLOCK_LEN32; j++)
        posj = pos32 + j, o32[posj] = d32[posj] ^ b32[j];
      pos += BLOCK_LEN;
      continue;
    }
    for (let j = 0, posj; j < take2; j++)
      posj = pos + j, output[posj] = data[posj] ^ block[j];
    pos += take2;
  }
}
function createCipher(core, opts) {
  let {
    allowShortKeys,
    extendNonceFn,
    counterLength,
    counterRight,
    rounds
  } = checkOpts({
    allowShortKeys: !1,
    counterLength: 8,
    counterRight: !1,
    rounds: 20
  }, opts);
  if (typeof core != "function") throw new Error("core must be a function");
  return anumber(counterLength), anumber(rounds), abool(counterRight), abool(allowShortKeys), (key5, nonce, data, output, counter = 0) => {
    abytes(key5, void 0, "key"), abytes(nonce, void 0, "nonce"), abytes(data, void 0, "data");
    let len = data.length, hasOutput = output !== void 0;
    if (output = getOutput(len, output, !1), hasOutput && complexOverlapBytes(data, output), anumber(counter), counter < 0 || counter >= MAX_COUNTER) throw new Error("arx: counter overflow");
    let toClean = [], l = key5.length, k, sigma;
    if (l === 32)
      toClean.push(k = copyBytes(key5)), sigma = sigma32_32;
    else if (l === 16 && allowShortKeys)
      k = new Uint8Array(32), k.set(key5), k.set(key5, 16), sigma = sigma16_32, toClean.push(k);
    else
      throw abytes(key5, 32, "arx key"), new Error("invalid key size");
    (!isLE || !isAligned32(nonce)) && toClean.push(nonce = copyBytes(nonce));
    let k32 = u32(k);
    if (extendNonceFn) {
      if (nonce.length !== 24) throw new Error("arx: extended nonce must be 24 bytes");
      let n16 = nonce.subarray(0, 16);
      if (isLE) extendNonceFn(sigma, k32, u32(n16), k32);
      else {
        let sigmaRaw = swap32IfBE(Uint32Array.from(sigma));
        extendNonceFn(sigmaRaw, k32, u32(n16), k32), clean(sigmaRaw), swap32IfBE(k32);
      }
      nonce = nonce.subarray(16);
    } else isLE || swap32IfBE(k32);
    let nonceNcLen = 16 - counterLength;
    if (nonceNcLen !== nonce.length)
      throw new Error(`arx: nonce must be ${nonceNcLen} or 16 bytes`);
    if (nonceNcLen !== 12) {
      let nc = new Uint8Array(12);
      nc.set(nonce, counterRight ? 0 : 12 - nonce.length), nonce = nc, toClean.push(nonce);
    }
    let n32 = swap32IfBE(u32(nonce));
    try {
      return runCipher(core, sigma, k32, n32, data, output, counter, rounds), output;
    } finally {
      clean(...toClean);
    }
  };
}
function u8to16(a, i) {
  return a[i++] & 255 | (a[i++] & 255) << 8;
}
var Poly1305 = class {
  blockLen = 16;
  outputLen = 16;
  buffer = /* @__PURE__ */ new Uint8Array(16);
  r = /* @__PURE__ */ new Uint16Array(10);
  // Allocating 1 array with .subarray() here is slower than 3
  h = /* @__PURE__ */ new Uint16Array(10);
  pad = /* @__PURE__ */ new Uint16Array(8);
  pos = 0;
  finished = !1;
  destroyed = !1;
  // Can be speed-up using BigUint64Array, at the cost of complexity
  constructor(key5) {
    key5 = copyBytes(abytes(key5, 32, "key"));
    let t0 = u8to16(key5, 0), t1 = u8to16(key5, 2), t2 = u8to16(key5, 4), t3 = u8to16(key5, 6), t4 = u8to16(key5, 8), t5 = u8to16(key5, 10), t6 = u8to16(key5, 12), t7 = u8to16(key5, 14);
    this.r[0] = t0 & 8191, this.r[1] = (t0 >>> 13 | t1 << 3) & 8191, this.r[2] = (t1 >>> 10 | t2 << 6) & 7939, this.r[3] = (t2 >>> 7 | t3 << 9) & 8191, this.r[4] = (t3 >>> 4 | t4 << 12) & 255, this.r[5] = t4 >>> 1 & 8190, this.r[6] = (t4 >>> 14 | t5 << 2) & 8191, this.r[7] = (t5 >>> 11 | t6 << 5) & 8065, this.r[8] = (t6 >>> 8 | t7 << 8) & 8191, this.r[9] = t7 >>> 5 & 127;
    for (let i = 0; i < 8; i++) this.pad[i] = u8to16(key5, 16 + 2 * i);
  }
  process(data, offset, isLast = !1) {
    let hibit = isLast ? 0 : 2048, {
      h: h2,
      r
    } = this, r0 = r[0], r1 = r[1], r2 = r[2], r3 = r[3], r4 = r[4], r5 = r[5], r6 = r[6], r7 = r[7], r8 = r[8], r9 = r[9], t0 = u8to16(data, offset + 0), t1 = u8to16(data, offset + 2), t2 = u8to16(data, offset + 4), t3 = u8to16(data, offset + 6), t4 = u8to16(data, offset + 8), t5 = u8to16(data, offset + 10), t6 = u8to16(data, offset + 12), t7 = u8to16(data, offset + 14), h0 = h2[0] + (t0 & 8191), h1 = h2[1] + ((t0 >>> 13 | t1 << 3) & 8191), h22 = h2[2] + ((t1 >>> 10 | t2 << 6) & 8191), h3 = h2[3] + ((t2 >>> 7 | t3 << 9) & 8191), h4 = h2[4] + ((t3 >>> 4 | t4 << 12) & 8191), h5 = h2[5] + (t4 >>> 1 & 8191), h6 = h2[6] + ((t4 >>> 14 | t5 << 2) & 8191), h7 = h2[7] + ((t5 >>> 11 | t6 << 5) & 8191), h8 = h2[8] + ((t6 >>> 8 | t7 << 8) & 8191), h9 = h2[9] + (t7 >>> 5 | hibit), c = 0, d0 = c + h0 * r0 + h1 * (5 * r9) + h22 * (5 * r8) + h3 * (5 * r7) + h4 * (5 * r6);
    c = d0 >>> 13, d0 &= 8191, d0 += h5 * (5 * r5) + h6 * (5 * r4) + h7 * (5 * r3) + h8 * (5 * r2) + h9 * (5 * r1), c += d0 >>> 13, d0 &= 8191;
    let d1 = c + h0 * r1 + h1 * r0 + h22 * (5 * r9) + h3 * (5 * r8) + h4 * (5 * r7);
    c = d1 >>> 13, d1 &= 8191, d1 += h5 * (5 * r6) + h6 * (5 * r5) + h7 * (5 * r4) + h8 * (5 * r3) + h9 * (5 * r2), c += d1 >>> 13, d1 &= 8191;
    let d2 = c + h0 * r2 + h1 * r1 + h22 * r0 + h3 * (5 * r9) + h4 * (5 * r8);
    c = d2 >>> 13, d2 &= 8191, d2 += h5 * (5 * r7) + h6 * (5 * r6) + h7 * (5 * r5) + h8 * (5 * r4) + h9 * (5 * r3), c += d2 >>> 13, d2 &= 8191;
    let d3 = c + h0 * r3 + h1 * r2 + h22 * r1 + h3 * r0 + h4 * (5 * r9);
    c = d3 >>> 13, d3 &= 8191, d3 += h5 * (5 * r8) + h6 * (5 * r7) + h7 * (5 * r6) + h8 * (5 * r5) + h9 * (5 * r4), c += d3 >>> 13, d3 &= 8191;
    let d4 = c + h0 * r4 + h1 * r3 + h22 * r2 + h3 * r1 + h4 * r0;
    c = d4 >>> 13, d4 &= 8191, d4 += h5 * (5 * r9) + h6 * (5 * r8) + h7 * (5 * r7) + h8 * (5 * r6) + h9 * (5 * r5), c += d4 >>> 13, d4 &= 8191;
    let d5 = c + h0 * r5 + h1 * r4 + h22 * r3 + h3 * r2 + h4 * r1;
    c = d5 >>> 13, d5 &= 8191, d5 += h5 * r0 + h6 * (5 * r9) + h7 * (5 * r8) + h8 * (5 * r7) + h9 * (5 * r6), c += d5 >>> 13, d5 &= 8191;
    let d6 = c + h0 * r6 + h1 * r5 + h22 * r4 + h3 * r3 + h4 * r2;
    c = d6 >>> 13, d6 &= 8191, d6 += h5 * r1 + h6 * r0 + h7 * (5 * r9) + h8 * (5 * r8) + h9 * (5 * r7), c += d6 >>> 13, d6 &= 8191;
    let d7 = c + h0 * r7 + h1 * r6 + h22 * r5 + h3 * r4 + h4 * r3;
    c = d7 >>> 13, d7 &= 8191, d7 += h5 * r2 + h6 * r1 + h7 * r0 + h8 * (5 * r9) + h9 * (5 * r8), c += d7 >>> 13, d7 &= 8191;
    let d8 = c + h0 * r8 + h1 * r7 + h22 * r6 + h3 * r5 + h4 * r4;
    c = d8 >>> 13, d8 &= 8191, d8 += h5 * r3 + h6 * r2 + h7 * r1 + h8 * r0 + h9 * (5 * r9), c += d8 >>> 13, d8 &= 8191;
    let d9 = c + h0 * r9 + h1 * r8 + h22 * r7 + h3 * r6 + h4 * r5;
    c = d9 >>> 13, d9 &= 8191, d9 += h5 * r4 + h6 * r3 + h7 * r2 + h8 * r1 + h9 * r0, c += d9 >>> 13, d9 &= 8191, c = (c << 2) + c | 0, c = c + d0 | 0, d0 = c & 8191, c = c >>> 13, d1 += c, h2[0] = d0, h2[1] = d1, h2[2] = d2, h2[3] = d3, h2[4] = d4, h2[5] = d5, h2[6] = d6, h2[7] = d7, h2[8] = d8, h2[9] = d9;
  }
  finalize() {
    let {
      h: h2,
      pad
    } = this, g = new Uint16Array(10), c = h2[1] >>> 13;
    h2[1] &= 8191;
    for (let i = 2; i < 10; i++)
      h2[i] += c, c = h2[i] >>> 13, h2[i] &= 8191;
    h2[0] += c * 5, c = h2[0] >>> 13, h2[0] &= 8191, h2[1] += c, c = h2[1] >>> 13, h2[1] &= 8191, h2[2] += c, g[0] = h2[0] + 5, c = g[0] >>> 13, g[0] &= 8191;
    for (let i = 1; i < 10; i++)
      g[i] = h2[i] + c, c = g[i] >>> 13, g[i] &= 8191;
    g[9] -= 8192;
    let mask2 = (c ^ 1) - 1;
    for (let i = 0; i < 10; i++) g[i] &= mask2;
    mask2 = ~mask2;
    for (let i = 0; i < 10; i++) h2[i] = h2[i] & mask2 | g[i];
    h2[0] = (h2[0] | h2[1] << 13) & 65535, h2[1] = (h2[1] >>> 3 | h2[2] << 10) & 65535, h2[2] = (h2[2] >>> 6 | h2[3] << 7) & 65535, h2[3] = (h2[3] >>> 9 | h2[4] << 4) & 65535, h2[4] = (h2[4] >>> 12 | h2[5] << 1 | h2[6] << 14) & 65535, h2[5] = (h2[6] >>> 2 | h2[7] << 11) & 65535, h2[6] = (h2[7] >>> 5 | h2[8] << 8) & 65535, h2[7] = (h2[8] >>> 8 | h2[9] << 5) & 65535;
    let f = h2[0] + pad[0];
    h2[0] = f & 65535;
    for (let i = 1; i < 8; i++)
      f = (h2[i] + pad[i] | 0) + (f >>> 16) | 0, h2[i] = f & 65535;
    clean(g);
  }
  update(data) {
    aexists(this), abytes(data), data = copyBytes(data);
    let {
      buffer,
      blockLen
    } = this, len = data.length;
    for (let pos = 0; pos < len; ) {
      let take2 = Math.min(blockLen - this.pos, len - pos);
      if (take2 === blockLen) {
        for (; blockLen <= len - pos; pos += blockLen) this.process(data, pos);
        continue;
      }
      buffer.set(data.subarray(pos, pos + take2), this.pos), this.pos += take2, pos += take2, this.pos === blockLen && (this.process(buffer, 0, !1), this.pos = 0);
    }
    return this;
  }
  destroy() {
    this.destroyed = !0, clean(this.h, this.r, this.buffer, this.pad);
  }
  digestInto(out) {
    aexists(this), aoutput(out, this), this.finished = !0;
    let {
      buffer,
      h: h2
    } = this, {
      pos
    } = this;
    if (pos) {
      for (buffer[pos++] = 1; pos < 16; pos++) buffer[pos] = 0;
      this.process(buffer, 0, !0);
    }
    this.finalize();
    let opos = 0;
    for (let i = 0; i < 8; i++)
      out[opos++] = h2[i] >>> 0, out[opos++] = h2[i] >>> 8;
  }
  digest() {
    let {
      buffer,
      outputLen
    } = this;
    this.digestInto(buffer);
    let res = buffer.slice(0, outputLen);
    return this.destroy(), res;
  }
};
function chachaCore(s, k, n, out, cnt, rounds = 20) {
  let y00 = s[0], y01 = s[1], y02 = s[2], y03 = s[3], y04 = k[0], y05 = k[1], y06 = k[2], y07 = k[3], y08 = k[4], y09 = k[5], y10 = k[6], y11 = k[7], y12 = cnt, y13 = n[0], y14 = n[1], y15 = n[2], x00 = y00, x01 = y01, x02 = y02, x03 = y03, x04 = y04, x05 = y05, x06 = y06, x07 = y07, x08 = y08, x09 = y09, x10 = y10, x11 = y11, x12 = y12, x13 = y13, x14 = y14, x15 = y15;
  for (let r = 0; r < rounds; r += 2)
    x00 = x00 + x04 | 0, x12 = rotl(x12 ^ x00, 16), x08 = x08 + x12 | 0, x04 = rotl(x04 ^ x08, 12), x00 = x00 + x04 | 0, x12 = rotl(x12 ^ x00, 8), x08 = x08 + x12 | 0, x04 = rotl(x04 ^ x08, 7), x01 = x01 + x05 | 0, x13 = rotl(x13 ^ x01, 16), x09 = x09 + x13 | 0, x05 = rotl(x05 ^ x09, 12), x01 = x01 + x05 | 0, x13 = rotl(x13 ^ x01, 8), x09 = x09 + x13 | 0, x05 = rotl(x05 ^ x09, 7), x02 = x02 + x06 | 0, x14 = rotl(x14 ^ x02, 16), x10 = x10 + x14 | 0, x06 = rotl(x06 ^ x10, 12), x02 = x02 + x06 | 0, x14 = rotl(x14 ^ x02, 8), x10 = x10 + x14 | 0, x06 = rotl(x06 ^ x10, 7), x03 = x03 + x07 | 0, x15 = rotl(x15 ^ x03, 16), x11 = x11 + x15 | 0, x07 = rotl(x07 ^ x11, 12), x03 = x03 + x07 | 0, x15 = rotl(x15 ^ x03, 8), x11 = x11 + x15 | 0, x07 = rotl(x07 ^ x11, 7), x00 = x00 + x05 | 0, x15 = rotl(x15 ^ x00, 16), x10 = x10 + x15 | 0, x05 = rotl(x05 ^ x10, 12), x00 = x00 + x05 | 0, x15 = rotl(x15 ^ x00, 8), x10 = x10 + x15 | 0, x05 = rotl(x05 ^ x10, 7), x01 = x01 + x06 | 0, x12 = rotl(x12 ^ x01, 16), x11 = x11 + x12 | 0, x06 = rotl(x06 ^ x11, 12), x01 = x01 + x06 | 0, x12 = rotl(x12 ^ x01, 8), x11 = x11 + x12 | 0, x06 = rotl(x06 ^ x11, 7), x02 = x02 + x07 | 0, x13 = rotl(x13 ^ x02, 16), x08 = x08 + x13 | 0, x07 = rotl(x07 ^ x08, 12), x02 = x02 + x07 | 0, x13 = rotl(x13 ^ x02, 8), x08 = x08 + x13 | 0, x07 = rotl(x07 ^ x08, 7), x03 = x03 + x04 | 0, x14 = rotl(x14 ^ x03, 16), x09 = x09 + x14 | 0, x04 = rotl(x04 ^ x09, 12), x03 = x03 + x04 | 0, x14 = rotl(x14 ^ x03, 8), x09 = x09 + x14 | 0, x04 = rotl(x04 ^ x09, 7);
  let oi = 0;
  out[oi++] = y00 + x00 | 0, out[oi++] = y01 + x01 | 0, out[oi++] = y02 + x02 | 0, out[oi++] = y03 + x03 | 0, out[oi++] = y04 + x04 | 0, out[oi++] = y05 + x05 | 0, out[oi++] = y06 + x06 | 0, out[oi++] = y07 + x07 | 0, out[oi++] = y08 + x08 | 0, out[oi++] = y09 + x09 | 0, out[oi++] = y10 + x10 | 0, out[oi++] = y11 + x11 | 0, out[oi++] = y12 + x12 | 0, out[oi++] = y13 + x13 | 0, out[oi++] = y14 + x14 | 0, out[oi++] = y15 + x15 | 0;
}
function hchacha(s, k, i, out) {
  let s2 = isLE ? s : swap32IfBE(s.slice(0, 4)), k2 = isLE ? k : swap32IfBE(k.slice(0, 8)), i2 = isLE ? i : swap32IfBE(i.slice(0, 4)), t = new Uint32Array(16);
  chachaCore(s2, k2, i2.subarray(1), t, i2[0]);
  let oi = 0;
  out[oi++] = t[0] - s2[0] | 0, out[oi++] = t[1] - s2[1] | 0, out[oi++] = t[2] - s2[2] | 0, out[oi++] = t[3] - s2[3] | 0, out[oi++] = t[12] - i2[0] | 0, out[oi++] = t[13] - i2[1] | 0, out[oi++] = t[14] - i2[2] | 0, out[oi++] = t[15] - i2[3] | 0, swap32IfBE(out), isLE || clean(s2, k2, i2), clean(t);
}
var chacha20 = /* @__PURE__ */ createCipher(chachaCore, {
  counterRight: !1,
  counterLength: 4,
  allowShortKeys: !1
}), xchacha20 = /* @__PURE__ */ createCipher(chachaCore, {
  counterRight: !1,
  counterLength: 8,
  extendNonceFn: hchacha,
  allowShortKeys: !1
}), ZEROS16 = /* @__PURE__ */ new Uint8Array(16), updatePadded = (h2, msg) => {
  h2.update(msg);
  let leftover = msg.length % 16;
  leftover && h2.update(ZEROS16.subarray(leftover));
}, ZEROS32 = /* @__PURE__ */ new Uint8Array(32);
function computeTag(fn3, key5, nonce, ciphertext, AAD) {
  AAD !== void 0 && abytes(AAD, void 0, "AAD");
  let authKey = fn3(key5, nonce, ZEROS32), lengths = u64Lengths(ciphertext.length, AAD ? AAD.length : 0, !0), h2 = new Poly1305(authKey);
  AAD && updatePadded(h2, AAD), updatePadded(h2, ciphertext), h2.update(lengths);
  let res = h2.digest();
  return clean(authKey, lengths), res;
}
var _poly1305_aead = (xorStream) => (key5, nonce, AAD) => ({
  encrypt(plaintext, output) {
    let plength = plaintext.length;
    output = getOutput(plength + 16, output, !1), output.set(plaintext);
    let oPlain = output.subarray(0, -16);
    xorStream(key5, nonce, oPlain, oPlain, 1);
    let tag2 = computeTag(xorStream, key5, nonce, oPlain, AAD);
    return output.set(tag2, plength), clean(tag2), output;
  },
  decrypt(ciphertext, output) {
    output = getOutput(ciphertext.length - 16, output, !1);
    let data = ciphertext.subarray(0, -16), passedTag = ciphertext.subarray(-16), tag2 = computeTag(xorStream, key5, nonce, data, AAD);
    if (!equalBytes(passedTag, tag2)) {
      clean(tag2);
      return;
    }
    return output.set(ciphertext.subarray(0, -16)), xorStream(key5, nonce, output, output, 1), clean(tag2), output;
  }
}), chacha20Poly1305 = /* @__PURE__ */ _poly1305_aead(chacha20), xchacha20Poly1305 = /* @__PURE__ */ _poly1305_aead(xchacha20);

// ../../node_modules/effect/dist/crypto/internal/webCrypto.js
var subtleUnavailable = () => new Error("crypto.subtle is unavailable; browsers expose it only in secure contexts"), fail6 = (module, method, reason) => fail5(new CryptoError({
  module,
  method,
  reason
})), invalidKey = (module, method, description) => fail6(module, method, new InvalidKey({
  description
})), notExtractable = (module, method) => fail6(module, method, new NotExtractable({
  description: "The CryptoKey is not extractable"
})), rehome = (module, method) => (error) => fail6(module, method, error.reason), Failure = class {
  reason;
  constructor(reason) {
    this.reason = reason;
  }
};
var webCryptoError = (module, method, algorithm, cause, onOperationError) => toCryptoError(module, method, `${module}.layerWebCrypto`, algorithm, cause, onOperationError), toCryptoError = (module, method, provider, algorithm, cause, onOperationError) => {
  let reason = reasonFor(method, provider, algorithm, cause, onOperationError);
  if (reason === void 0) throw cause;
  return new CryptoError({
    module,
    method,
    reason
  });
}, reasonFor = (method, provider, algorithm, cause, onOperationError) => {
  if (cause instanceof Failure) return cause.reason;
  switch (hasProperty(cause, "name") ? cause.name : void 0) {
    case "DataError":
      return new InvalidKey({
        description: "Invalid key data",
        cause
      });
    case "InvalidAccessError":
      return new InvalidKey({
        description: `The key cannot be used for ${method}`,
        cause
      });
    case "NotSupportedError":
      return new Unsupported({
        description: `${provider} does not provide ${algorithm}`,
        cause
      });
    case "OperationError":
      return onOperationError?.();
    default:
      return;
  }
}, run = (module, method, algorithm, crypto, f, onError3 = (cause) => webCryptoError(module, method, algorithm, cause)) => suspend3(() => {
  let subtle = crypto?.subtle;
  return subtle === void 0 ? die3(subtleUnavailable()) : tryPromise2({
    try: () => f(subtle),
    catch: onError3
  });
}), runWithReference = (module, method, algorithm, f) => WebCrypto.use((crypto) => run(module, method, algorithm, crypto, f, (cause) => toCryptoError(module, method, "crypto.subtle", algorithm, cause)));

// ../../node_modules/effect/dist/crypto/internal/key.js
var MaterialId = /* @__PURE__ */ Symbol("~effect/crypto/Key/material"), copyBytes2 = (bytes2) => new Uint8Array(bytes2), material = (key5) => key5[MaterialId], redactedProto = (typeId, label) => ({
  [typeId]: typeId,
  toJSON() {
    return {
      _id: label,
      algorithm: this.algorithm.name
    };
  },
  toString() {
    return format(this.toJSON());
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  }
}), make13 = (proto, algorithm, material2) => byReferenceUnsafe(Object.create(proto, {
  algorithm: {
    value: algorithm,
    enumerable: !0
  },
  [MaterialId]: {
    value: material2
  }
})), makeBytes = (proto, algorithm, bytes2) => make13(proto, algorithm, {
  _tag: "Bytes",
  bytes: bytes2
}), checkKeyLength = (algorithm) => (bytes2) => bytes2.length === algorithm.keyLength ? void 0 : `Expected a ${algorithm.keyLength}-byte key for ${algorithm.name}, not ${bytes2.length} bytes`, fromBytes = (module, method, proto, algorithm, bytes2, check2) => suspend3(() => {
  if (!(bytes2 instanceof Uint8Array)) return invalidKey(module, method, "Expected the key as a Uint8Array");
  let problem = check2(bytes2);
  return problem === void 0 ? succeed6(makeBytes(proto, algorithm, copyBytes2(bytes2))) : invalidKey(module, method, problem);
}), checkAesLength = (name, keyLength) => (algorithm) => {
  let length2 = algorithm.length;
  return length2 === keyLength * 8 ? void 0 : `Expected a ${keyLength * 8}-bit ${name} key, not ${length2} bits`;
}, checkCryptoKey = (cryptoKey, expected) => {
  if (!hasProperty(cryptoKey, "type") || !hasProperty(cryptoKey, "algorithm") || !hasProperty(cryptoKey, "usages") || !Array.isArray(cryptoKey.usages))
    return "Expected a CryptoKey";
  if (cryptoKey.algorithm.name !== expected.name)
    return `Expected a ${expected.name} key, not ${cryptoKey.algorithm.name}`;
  if (cryptoKey.type !== expected.type) return `Expected a ${expected.type} key, not ${cryptoKey.type}`;
  let problem = expected.check?.(cryptoKey.algorithm);
  if (problem !== void 0) return problem;
  let usages = cryptoKey.usages;
  if (expected.usagePolicy === "all") {
    if (!expected.usages.every((usage) => usages.includes(usage)))
      return `Expected a key with the usages ${expected.usages.join(" and ")}, not ${usages.join(", ") || "none"}`;
  } else if (!expected.usages.some((usage) => usages.includes(usage)))
    return `Expected a key with one of the usages ${expected.usages.join(", ")}`;
}, importedAlgorithm = (algorithm, cryptoKey) => {
  let modulusLength = cryptoKey.algorithm.modulusLength;
  return hasProperty(algorithm, "modulusLength") && modulusLength !== void 0 && algorithm.modulusLength !== modulusLength ? {
    ...algorithm,
    modulusLength
  } : algorithm;
}, fromCryptoKey = (module, method, proto, algorithm, cryptoKey, expected) => suspend3(() => {
  let problem = checkCryptoKey(cryptoKey, expected);
  return problem === void 0 ? succeed6(make13(proto, importedAlgorithm(algorithm, cryptoKey), {
    _tag: "CryptoKey",
    cryptoKey
  })) : invalidKey(module, method, problem);
}), exportRaw = async (subtle, cryptoKey) => new Uint8Array(await subtle.exportKey("raw", cryptoKey)), toBytes = (module, key5, exportKey2) => suspend3(() => {
  let stored = material(key5);
  return stored._tag === "Bytes" ? succeed6(copyBytes2(stored.bytes)) : stored.cryptoKey.extractable ? runWithReference(module, "toBytes", key5.algorithm.name, (subtle) => exportKey2(subtle, stored.cryptoKey)) : notExtractable(module, "toBytes");
}), makeCache = (importKey) => {
  let cache2 = /* @__PURE__ */ new WeakMap();
  return async (subtle, key5) => {
    let stored = material(key5);
    if (stored._tag === "CryptoKey") return stored.cryptoKey;
    let cryptoKey = cache2.get(key5);
    return cryptoKey === void 0 && (cryptoKey = await importKey(subtle, stored.bytes, key5.algorithm), cache2.set(key5, cryptoKey)), cryptoKey;
  };
};

// ../../node_modules/effect/dist/crypto/Aead.js
var TypeId18 = "~effect/crypto/Aead/Key", aes128Gcm = {
  name: "aes128Gcm",
  keyLength: 16,
  nonceLength: 12,
  implementation: void 0
}, aes256Gcm = {
  name: "aes256Gcm",
  keyLength: 32,
  nonceLength: 12,
  implementation: void 0
}, chachaImplementation = (aead) => ({
  encrypt: (key5, nonce, plaintext, aad) => aead(key5, nonce, aad).encrypt(plaintext),
  decrypt: (key5, nonce, ciphertext, aad) => aead(key5, nonce, aad).decrypt(ciphertext)
}), chacha20Poly13052 = {
  name: "chacha20Poly1305",
  keyLength: 32,
  nonceLength: 12,
  implementation: /* @__PURE__ */ chachaImplementation(chacha20Poly1305)
}, xchacha20Poly13052 = {
  name: "xchacha20Poly1305",
  keyLength: 32,
  nonceLength: 24,
  implementation: /* @__PURE__ */ chachaImplementation(xchacha20Poly1305)
}, KeyProto = /* @__PURE__ */ redactedProto(TypeId18, "Aead.Key"), isKey2 = (u) => hasProperty(u, TypeId18), Aead = class extends (/* @__PURE__ */ Service()("effect/crypto/Aead")) {
}, fail7 = (method, reason) => fail6("Aead", method, reason), decryptionFailed = () => fail7("decrypt", new DecryptionFailed()), maxGcmPlaintext = 2 ** 36 - 32, tagLength = 16, checkArguments = (method, key5, data, options) => {
  let algorithm = key5.algorithm;
  if (options.nonce.length !== algorithm.nonceLength)
    return fail7(method, new InvalidArgument({
      description: `${algorithm.name} nonces must contain exactly ${algorithm.nonceLength} bytes`
    }));
  if (method === "encrypt") {
    if (algorithm.implementation === void 0 && data.length > maxGcmPlaintext)
      return fail7(method, new InvalidArgument({
        description: "AES-GCM plaintext cannot exceed 2^36 - 32 bytes"
      }));
  } else if (data.length < tagLength)
    return decryptionFailed();
}, runImplementation = (method, implementation, key5, data, options) => {
  let stored = material(key5);
  if (stored._tag !== "Bytes")
    return fail7(method, new InvalidKey({
      description: `${key5.algorithm.name} keys must hold bytes`
    }));
  let aad = options.aad ?? new Uint8Array(0);
  return method === "encrypt" ? sync3(() => implementation.encrypt(stored.bytes, options.nonce, data, aad)) : suspend3(() => {
    let plaintext = implementation.decrypt(stored.bytes, options.nonce, data, aad);
    return plaintext === void 0 ? decryptionFailed() : succeed6(plaintext);
  });
}, layerWebCryptoWith = (options) => effect(Aead, gen2(function* () {
  let random3 = yield* SecureRandom, crypto = yield* WebCrypto, cryptoKeyFor = makeCache((subtle, bytes2) => subtle.importKey("raw", bytes2, "AES-GCM", !1, ["encrypt", "decrypt"])), implementations = options.implementations, implementationFor = (key5) => {
    let supplied = implementations?.[key5.algorithm.name];
    return supplied !== void 0 && material(key5)._tag === "Bytes" ? supplied : key5.algorithm.implementation;
  }, gcm = (method, key5, data, options2) => {
    let params2 = {
      name: "AES-GCM",
      iv: options2.nonce,
      tagLength: 128,
      ...options2.aad === void 0 ? {} : {
        additionalData: options2.aad
      }
    };
    return run("Aead", method, key5.algorithm.name, crypto, async (subtle) => new Uint8Array(await subtle[method](params2, await cryptoKeyFor(subtle, key5), data)), (cause) => webCryptoError("Aead", method, key5.algorithm.name, cause, method === "decrypt" ? () => new DecryptionFailed() : void 0));
  }, run4 = (method) => (key5, data, options2) => suspend3(() => {
    let failure = checkArguments(method, key5, data, options2);
    if (failure !== void 0) return failure;
    let implementation = implementationFor(key5);
    return implementation === void 0 ? gcm(method, key5, data, options2) : runImplementation(method, implementation, key5, data, options2);
  });
  return Aead.of({
    generateKey: (algorithm) => map8(random3.randomBytes(algorithm.keyLength), (bytes2) => makeBytes(KeyProto, algorithm, bytes2)),
    encrypt: run4("encrypt"),
    decrypt: run4("decrypt")
  });
})), layerWebCrypto = /* @__PURE__ */ layerWebCryptoWith({}), key = (algorithm, bytes2) => fromBytes("Aead", "key", KeyProto, algorithm, bytes2, checkKeyLength(algorithm)), fromCryptoKey2 = (algorithm, cryptoKey) => algorithm.implementation !== void 0 ? invalidKey("Aead", "fromCryptoKey", `${algorithm.name} keys cannot be CryptoKeys`) : fromCryptoKey("Aead", "fromCryptoKey", KeyProto, algorithm, cryptoKey, {
  type: "secret",
  name: "AES-GCM",
  usages: ["encrypt", "decrypt"],
  usagePolicy: "all",
  check: checkAesLength("AES-GCM", algorithm.keyLength)
}), toBytes2 = (key5) => toBytes("Aead", key5, exportRaw);

// ../../node_modules/effect/dist/crypto/Cipher.js
var Cipher_exports = {};
__export(Cipher_exports, {
  Cipher: () => Cipher,
  aes128Cbc: () => aes128Cbc,
  aes128Ctr: () => aes128Ctr,
  aes256Cbc: () => aes256Cbc,
  aes256Ctr: () => aes256Ctr,
  fromCryptoKey: () => fromCryptoKey3,
  isKey: () => isKey3,
  key: () => key2,
  layerWebCrypto: () => layerWebCrypto2,
  toBytes: () => toBytes3
});
var TypeId19 = "~effect/crypto/Cipher/Key", aes128Ctr = {
  name: "aes128Ctr",
  mode: "AES-CTR",
  keyLength: 16
}, aes256Ctr = {
  name: "aes256Ctr",
  mode: "AES-CTR",
  keyLength: 32
}, aes128Cbc = {
  name: "aes128Cbc",
  mode: "AES-CBC",
  keyLength: 16
}, aes256Cbc = {
  name: "aes256Cbc",
  mode: "AES-CBC",
  keyLength: 32
}, KeyProto2 = /* @__PURE__ */ redactedProto(TypeId19, "Cipher.Key"), isKey3 = (u) => hasProperty(u, TypeId19), Cipher = class extends (/* @__PURE__ */ Service()("effect/crypto/Cipher")) {
}, fail8 = (method, reason) => fail6("Cipher", method, reason), blockLength = 16, params = (algorithm, iv) => algorithm.mode === "AES-CTR" ? {
  name: "AES-CTR",
  counter: iv,
  length: 128
} : {
  name: "AES-CBC",
  iv
}, layerWebCrypto2 = /* @__PURE__ */ effect(Cipher, /* @__PURE__ */ gen2(function* () {
  let random3 = yield* SecureRandom, crypto = yield* WebCrypto, cryptoKeyFor = makeCache((subtle, bytes2, algorithm) => subtle.importKey("raw", bytes2, algorithm.mode, !1, ["encrypt", "decrypt"])), run4 = (method) => (key5, data, options) => suspend3(() => {
    if (options.iv.length !== blockLength)
      return fail8(method, new InvalidArgument({
        description: "IVs must contain exactly 16 bytes"
      }));
    let cbc = key5.algorithm.mode === "AES-CBC";
    return method === "decrypt" && cbc && (data.length === 0 || data.length % blockLength !== 0) ? fail8(method, new DecryptionFailed()) : run("Cipher", method, key5.algorithm.name, crypto, async (subtle) => new Uint8Array(await subtle[method](params(key5.algorithm, options.iv), await cryptoKeyFor(subtle, key5), data)), (cause) => webCryptoError("Cipher", method, key5.algorithm.name, cause, method === "decrypt" && cbc ? () => new DecryptionFailed() : void 0));
  });
  return Cipher.of({
    generateKey: (algorithm) => map8(random3.randomBytes(algorithm.keyLength), (bytes2) => makeBytes(KeyProto2, algorithm, bytes2)),
    encrypt: run4("encrypt"),
    decrypt: run4("decrypt")
  });
})), key2 = (algorithm, bytes2) => fromBytes("Cipher", "key", KeyProto2, algorithm, bytes2, checkKeyLength(algorithm)), fromCryptoKey3 = (algorithm, cryptoKey) => fromCryptoKey("Cipher", "fromCryptoKey", KeyProto2, algorithm, cryptoKey, {
  type: "secret",
  name: algorithm.mode,
  usages: ["encrypt", "decrypt"],
  usagePolicy: "all",
  check: checkAesLength(algorithm.mode, algorithm.keyLength)
}), toBytes3 = (key5) => toBytes("Cipher", key5, exportRaw);

// ../../node_modules/effect/dist/crypto/internal/asymmetric.js
var seedPrefix = (oid) => Uint8Array.of(48, 46, 2, 1, 0, 48, 5, 6, 3, 43, 101, oid, 4, 34, 4, 32), ed25519Prefix = /* @__PURE__ */ seedPrefix(112), x25519Prefix = /* @__PURE__ */ seedPrefix(110), seedLength = 32, coordinateSizes = {
  "P-256": 32,
  "P-384": 48,
  "P-521": 66
}, checkSeedLength = (name, role) => (bytes2) => {
  if (bytes2.length !== seedLength)
    return role === "private" && bytes2.length === 64 ? `Expected the 32-byte ${name} seed, not the 64-byte seed\u2016public key form: pass its first 32 bytes` : `Expected a ${seedLength}-byte ${name} ${role} key, not ${bytes2.length} bytes`;
}, checkPoint = (curve) => (bytes2) => {
  let length2 = 1 + 2 * coordinateSizes[curve];
  return bytes2.length !== length2 ? `Expected a ${length2}-byte uncompressed ${curve} point, not ${bytes2.length} bytes` : bytes2[0] === 4 ? void 0 : `Expected an uncompressed ${curve} point, starting with 0x04`;
}, checkNamedCurve = (curve) => (algorithm) => {
  let namedCurve = algorithm.namedCurve;
  return namedCurve === curve ? void 0 : `Expected a ${curve} key, not ${namedCurve}`;
}, checkHash = (hash2) => (algorithm) => {
  let keyHash = algorithm.hash?.name;
  return keyHash === hash2 ? void 0 : `Expected a key for ${hash2}, not ${keyHash}`;
};
var concat2 = (prefix, bytes2) => {
  let out = new Uint8Array(prefix.length + bytes2.length);
  return out.set(prefix), out.set(bytes2, prefix.length), out;
}, importPrivate = (subtle, bytes2, spec, extractable) => subtle.importKey("pkcs8", spec.seedPrefix === void 0 ? bytes2 : concat2(spec.seedPrefix, bytes2), spec.importParams, extractable, spec.privateUsages), importPublic = (subtle, bytes2, spec) => subtle.importKey(spec.publicFormat, bytes2, spec.importParams, !0, spec.publicUsages), exportPrivate = async (subtle, cryptoKey, spec) => {
  let pkcs8 = new Uint8Array(await subtle.exportKey("pkcs8", cryptoKey)), prefix = spec.seedPrefix;
  if (prefix === void 0) return pkcs8;
  if (pkcs8.length !== prefix.length + seedLength || !prefix.every((byte, i) => pkcs8[i] === byte))
    throw new Failure(new Unsupported({
      description: `${spec.name} private key was exported in an unexpected PKCS#8 form`
    }));
  return pkcs8.slice(prefix.length);
}, exportPublic = async (subtle, cryptoKey, spec) => new Uint8Array(await subtle.exportKey(spec.publicFormat, cryptoKey)), exportKey = (subtle, cryptoKey, spec, role) => role === "private" ? exportPrivate(subtle, cryptoKey, spec) : exportPublic(subtle, cryptoKey, spec), toBytes4 = (family4, key5) => toBytes(family4.module, key5, (subtle, cryptoKey) => exportKey(subtle, cryptoKey, family4.specOf(key5.algorithm), family4.isPrivateKey(key5) ? "private" : "public"));

// ../../node_modules/effect/dist/crypto/KeyAgreement.js
var PrivateKeyTypeId = "~effect/crypto/KeyAgreement/PrivateKey", PublicKeyTypeId = "~effect/crypto/KeyAgreement/PublicKey";
var PrivateKeyProto = /* @__PURE__ */ redactedProto(PrivateKeyTypeId, "KeyAgreement.PrivateKey"), PublicKeyProto = /* @__PURE__ */ redactedProto(PublicKeyTypeId, "KeyAgreement.PublicKey"), isPrivateKey = (u) => hasProperty(u, PrivateKeyTypeId), isPublicKey = (u) => hasProperty(u, PublicKeyTypeId), specOf = (algorithm) => algorithm._tag === "X25519" ? {
  name: "X25519",
  importParams: {
    name: "X25519"
  },
  privateUsages: ["deriveBits"],
  publicUsages: [],
  seedPrefix: x25519Prefix,
  publicFormat: "raw"
} : {
  name: "ECDH",
  importParams: {
    name: "ECDH",
    namedCurve: algorithm.namedCurve
  },
  privateUsages: ["deriveBits"],
  publicUsages: [],
  seedPrefix: void 0,
  publicFormat: "raw",
  check: checkNamedCurve(algorithm.namedCurve)
}, family = {
  module: "KeyAgreement",
  specOf,
  privateKeyProto: PrivateKeyProto,
  publicKeyProto: PublicKeyProto,
  isPrivateKey
};
var privateKey = (algorithm, bytes2) => fromBytes("KeyAgreement", "privateKey", PrivateKeyProto, algorithm, bytes2, checkSeedLength("X25519", "private")), publicKey = (algorithm, bytes2) => fromBytes("KeyAgreement", "publicKey", PublicKeyProto, algorithm, bytes2, algorithm._tag === "Ecdh" ? checkPoint(algorithm.namedCurve) : checkSeedLength("X25519", "public"));
var toBytes5 = (key5) => toBytes4(family, key5);

// ../../node_modules/effect/dist/encoding/Base64.js
var encode2 = (input) => encodeBytes(typeof input == "string" ? encoder2.encode(input) : input), decode2 = (str) => {
  let stripped = stripCrlf(str), length2 = stripped.length;
  if (length2 % 4 !== 0)
    return fail2(new EncodingError({
      kind: "Decode",
      module: "Base64",
      input: stripped,
      message: `Length must be a multiple of 4, but is ${length2}`
    }));
  let index2 = stripped.indexOf("=");
  if (index2 !== -1 && (index2 < length2 - 2 || index2 === length2 - 2 && stripped[length2 - 1] !== "="))
    return fail2(new EncodingError({
      kind: "Decode",
      module: "Base64",
      input: stripped,
      message: "Found a '=' character, but it is not at the end"
    }));
  try {
    let missingOctets = stripped.endsWith("==") ? 2 : stripped.endsWith("=") ? 1 : 0, result3 = new Uint8Array(3 * (length2 / 4) - missingOctets);
    for (let i = 0, j = 0; i < length2; i += 4, j += 3) {
      let buffer = getCode(stripped.charCodeAt(i)) << 18 | getCode(stripped.charCodeAt(i + 1)) << 12 | getCode(stripped.charCodeAt(i + 2)) << 6 | getCode(stripped.charCodeAt(i + 3));
      result3[j] = buffer >> 16, result3[j + 1] = buffer >> 8 & 255, result3[j + 2] = buffer & 255;
    }
    return succeed2(result3);
  } catch (cause) {
    return fail2(new EncodingError({
      kind: "Decode",
      module: "Base64",
      input: stripped,
      message: cause instanceof Error ? cause.message : "Invalid input"
    }));
  }
}, decodeString2 = (str) => map2(decode2(str), (_) => decoder2.decode(_)), encodeBytes = (bytes2) => {
  let length2 = bytes2.length, toBase64 = Uint8Array.prototype.toBase64;
  return length2 >= 32 && typeof toBase64 == "function" ? toBase64.call(bytes2) : length2 < 128 ? encodeShort(bytes2) : encodeLong(bytes2);
}, encodeShort = (bytes2) => {
  let length2 = bytes2.length, result3 = "", i;
  for (i = 2; i < length2; i += 3)
    result3 += alphabet[bytes2[i - 2] >> 2], result3 += alphabet[(bytes2[i - 2] & 3) << 4 | bytes2[i - 1] >> 4], result3 += alphabet[(bytes2[i - 1] & 15) << 2 | bytes2[i] >> 6], result3 += alphabet[bytes2[i] & 63];
  return i === length2 + 1 && (result3 += alphabet[bytes2[i - 2] >> 2], result3 += alphabet[(bytes2[i - 2] & 3) << 4], result3 += "=="), i === length2 && (result3 += alphabet[bytes2[i - 2] >> 2], result3 += alphabet[(bytes2[i - 2] & 3) << 4 | bytes2[i - 1] >> 4], result3 += alphabet[(bytes2[i - 1] & 15) << 2], result3 += "="), result3;
}, encodeLong = (bytes2) => {
  let length2 = bytes2.length, result3 = new Uint8Array(Math.ceil(length2 / 3) * 4), i, j = 0;
  for (i = 2; i < length2; i += 3, j += 4)
    result3[j] = alphabetCodes[bytes2[i - 2] >> 2], result3[j + 1] = alphabetCodes[(bytes2[i - 2] & 3) << 4 | bytes2[i - 1] >> 4], result3[j + 2] = alphabetCodes[(bytes2[i - 1] & 15) << 2 | bytes2[i] >> 6], result3[j + 3] = alphabetCodes[bytes2[i] & 63];
  return i === length2 + 1 && (result3[j] = alphabetCodes[bytes2[i - 2] >> 2], result3[j + 1] = alphabetCodes[(bytes2[i - 2] & 3) << 4], result3[j + 2] = paddingCode, result3[j + 3] = paddingCode), i === length2 && (result3[j] = alphabetCodes[bytes2[i - 2] >> 2], result3[j + 1] = alphabetCodes[(bytes2[i - 2] & 3) << 4 | bytes2[i - 1] >> 4], result3[j + 2] = alphabetCodes[(bytes2[i - 1] & 15) << 2], result3[j + 3] = paddingCode), decoder2.decode(result3);
}, encoder2 = /* @__PURE__ */ new TextEncoder(), decoder2 = /* @__PURE__ */ new TextDecoder(), stripCrlf = (str) => str.replace(/[\n\r]/g, ""), alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", alphabetCodes = /* @__PURE__ */ encoder2.encode(alphabet), paddingCode = 61, codes = /* @__PURE__ */ new Uint8Array(123).fill(255);
for (let i = 0; i < alphabet.length; i++) codes[/* @__PURE__ */ alphabet.charCodeAt(i)] = i;
codes[61] = 0;
var getCode = (charCode) => {
  if (charCode >= codes.length || codes[charCode] === 255)
    throw new TypeError(`Invalid character ${String.fromCharCode(charCode)}`);
  return codes[charCode];
};

// ../../node_modules/effect/dist/encoding/Base64Url.js
var encode3 = (input) => encode2(input).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_"), encodePadded = (input) => encode2(input).replace(/\+/g, "-").replace(/\//g, "_"), decode3 = (str) => {
  let stripped = str.replace(/[\n\r]/g, ""), length2 = stripped.length, padded = stripped.endsWith("=");
  if (padded ? length2 % 4 !== 0 : length2 % 4 === 1)
    return fail2(new EncodingError({
      module: "Base64Url",
      kind: "Decode",
      input: stripped,
      message: padded ? `Padded length should be a multiple of 4, but is ${length2}` : `Unpadded length should not be 1 more than a multiple of 4, but is ${length2}`
    }));
  if (!/^[-_A-Z0-9]*?={0,2}$/i.test(stripped))
    return fail2(new EncodingError({
      module: "Base64Url",
      kind: "Decode",
      input: stripped,
      message: "Invalid input"
    }));
  let sanitized = length2 % 4 === 2 ? `${stripped}==` : length2 % 4 === 3 ? `${stripped}=` : stripped;
  return sanitized = sanitized.replace(/-/g, "+").replace(/_/g, "/"), decode2(sanitized);
}, decodeString3 = (str) => map2(decode3(str), (_) => decoder3.decode(_)), decoder3 = /* @__PURE__ */ new TextDecoder();

// ../../node_modules/effect/dist/crypto/internal/der.js
var read = (bytes2, offset, end = bytes2.length) => {
  if (offset + 2 > end) return;
  let tag2 = bytes2[offset], first = bytes2[offset + 1], start = offset + 2, length2 = first;
  if (first >= 128) {
    let size8 = first & 127;
    if (size8 === 0 || size8 > 3 || start + size8 > end) return;
    length2 = 0;
    for (let i = 0; i < size8; i++) length2 = length2 * 256 + bytes2[start++];
  }
  return start + length2 > end ? void 0 : {
    tag: tag2,
    offset,
    start,
    end: start + length2
  };
}, readOnly = (bytes2, tag2) => {
  let element = read(bytes2, 0);
  return element !== void 0 && element.tag === tag2 && element.end === bytes2.length ? element : void 0;
}, children = (bytes2, parent) => {
  let out = [], offset = parent.start;
  for (; offset < parent.end; ) {
    let element = read(bytes2, offset, parent.end);
    if (element === void 0) return;
    out.push(element), offset = element.end;
  }
  return out;
}, slice = (bytes2, element) => bytes2.subarray(element.offset, element.end), length = (n) => n < 128 ? [n] : n < 256 ? [129, n] : n < 65536 ? [130, n >> 8, n & 255] : [131, n >> 16, n >> 8 & 255, n & 255], encode4 = (tag2, ...contents) => {
  let size8 = contents.reduce((sum3, part) => sum3 + part.length, 0), header = [tag2, ...length(size8)], out = new Uint8Array(header.length + size8);
  out.set(header);
  let offset = header.length;
  for (let part of contents)
    out.set(part, offset), offset += part.length;
  return out;
};
var equals4 = (a, b) => a.length === b.length && a.every((byte, i) => byte === b[i]);

// ../../node_modules/effect/dist/crypto/Digest.js
var sha1 = {
  name: "SHA-1",
  outputLength: 20,
  implementation: void 0
}, sha256 = {
  name: "SHA-256",
  outputLength: 32,
  implementation: void 0
}, sha384 = {
  name: "SHA-384",
  outputLength: 48,
  implementation: void 0
}, sha512 = {
  name: "SHA-512",
  outputLength: 64,
  implementation: void 0
};

// ../../node_modules/effect/dist/crypto/Mac.js
var Mac_exports = {};
__export(Mac_exports, {
  Mac: () => Mac,
  fromCryptoKey: () => fromCryptoKey5,
  hmacSha1: () => hmacSha1,
  hmacSha256: () => hmacSha256,
  hmacSha384: () => hmacSha384,
  hmacSha512: () => hmacSha512,
  isKey: () => isKey4,
  key: () => key3,
  layerWebCrypto: () => layerWebCrypto3,
  layerWebCryptoWith: () => layerWebCryptoWith2,
  timingSafeEqual: () => timingSafeEqual,
  toBytes: () => toBytes6
});
var TypeId20 = "~effect/crypto/Mac/Key", hmacSha1 = {
  name: "hmacSha1",
  hash: sha1
}, hmacSha256 = {
  name: "hmacSha256",
  hash: sha256
}, hmacSha384 = {
  name: "hmacSha384",
  hash: sha384
}, hmacSha512 = {
  name: "hmacSha512",
  hash: sha512
}, KeyProto3 = /* @__PURE__ */ redactedProto(TypeId20, "Mac.Key"), isKey4 = (u) => hasProperty(u, TypeId20), blockSizes = {
  MD5: 64,
  "SHA-1": 64,
  "SHA-256": 64,
  "SHA-384": 128,
  "SHA-512": 128
}, Mac = class extends (/* @__PURE__ */ Service()("effect/crypto/Mac")) {
}, importParams = (algorithm) => ({
  name: "HMAC",
  hash: algorithm.hash.name
}), layerWebCryptoWith2 = (options) => effect(Mac, gen2(function* () {
  let random3 = yield* SecureRandom, crypto = yield* WebCrypto, cryptoKeyFor = makeCache((subtle, bytes2, algorithm) => subtle.importKey("raw", bytes2, importParams(algorithm), !1, ["sign", "verify"])), hmac = options.hmac, hmacTag = (key5) => {
    if (hmac === void 0) return;
    let stored = material(key5);
    return stored._tag === "Bytes" ? (data) => hmac(key5.algorithm.hash.name, stored.bytes, data) : void 0;
  };
  return Mac.of({
    generateKey: (algorithm) => map8(random3.randomBytes(blockSizes[algorithm.hash.name]), (bytes2) => makeBytes(KeyProto3, algorithm, bytes2)),
    sign: (key5, data) => {
      let tagOf = hmacTag(key5);
      return tagOf !== void 0 ? sync3(() => tagOf(data)) : run("Mac", "sign", key5.algorithm.name, crypto, async (subtle) => new Uint8Array(await subtle.sign("HMAC", await cryptoKeyFor(subtle, key5), data)));
    },
    // Both paths compare tags in constant time and reject other lengths.
    verify: (key5, tag2, data) => {
      let tagOf = hmacTag(key5);
      return tagOf !== void 0 ? sync3(() => timingSafeEqual(tagOf(data), tag2)) : run("Mac", "verify", key5.algorithm.name, crypto, async (subtle) => subtle.verify("HMAC", await cryptoKeyFor(subtle, key5), tag2, data));
    }
  });
})), layerWebCrypto3 = /* @__PURE__ */ layerWebCryptoWith2({}), key3 = (algorithm, bytes2) => fromBytes("Mac", "key", KeyProto3, algorithm, bytes2, (bytes3) => bytes3.length === 0 ? "An HMAC key cannot be empty" : void 0), fromCryptoKey5 = (algorithm, cryptoKey) => fromCryptoKey("Mac", "fromCryptoKey", KeyProto3, algorithm, cryptoKey, {
  type: "secret",
  name: "HMAC",
  usages: ["sign", "verify"],
  usagePolicy: "all",
  check: (keyAlgorithm) => {
    let hash2 = keyAlgorithm.hash?.name;
    return hash2 === algorithm.hash.name ? void 0 : `Expected an HMAC key for ${algorithm.hash.name}, not ${hash2}`;
  }
}), toBytes6 = (key5) => toBytes("Mac", key5, exportRaw), timingSafeEqual = (a, b) => {
  if (a.length !== b.length) return !1;
  let difference3 = 0;
  for (let i = 0; i < a.length; i++) difference3 |= a[i] ^ b[i];
  return difference3 === 0;
};

// ../../node_modules/effect/dist/crypto/KeyWrap.js
var KeyTypeId = "~effect/crypto/KeyWrap/Key", PrivateKeyTypeId2 = "~effect/crypto/KeyWrap/PrivateKey", PublicKeyTypeId2 = "~effect/crypto/KeyWrap/PublicKey";
var KeyProto4 = /* @__PURE__ */ redactedProto(KeyTypeId, "KeyWrap.Key"), PrivateKeyProto2 = /* @__PURE__ */ redactedProto(PrivateKeyTypeId2, "KeyWrap.PrivateKey"), PublicKeyProto2 = /* @__PURE__ */ redactedProto(PublicKeyTypeId2, "KeyWrap.PublicKey"), isKey5 = (u) => hasProperty(u, KeyTypeId), isPrivateKey2 = (u) => hasProperty(u, PrivateKeyTypeId2), isPublicKey2 = (u) => hasProperty(u, PublicKeyTypeId2), specOf2 = (algorithm) => ({
  name: "RSA-OAEP",
  importParams: {
    name: "RSA-OAEP",
    hash: algorithm.hash.name
  },
  privateUsages: ["decrypt"],
  publicUsages: ["encrypt"],
  seedPrefix: void 0,
  publicFormat: "spki",
  check: checkHash(algorithm.hash.name)
}), family2 = {
  module: "KeyWrap",
  specOf: specOf2,
  privateKeyProto: PrivateKeyProto2,
  publicKeyProto: PublicKeyProto2,
  isPrivateKey: isPrivateKey2
}, secretFamily = (algorithm) => "nonceLength" in algorithm ? Aead_exports : "mode" in algorithm ? Cipher_exports : "_tag" in algorithm ? {
  key: key4,
  toBytes: toBytes7
} : Mac_exports;
var key4 = (algorithm, bytes2) => fromBytes("KeyWrap", "key", KeyProto4, algorithm, bytes2, checkKeyLength(algorithm));
var toBytes7 = (key5) => isKey5(key5) ? toBytes("KeyWrap", key5, exportRaw) : toBytes4(family2, key5);

// ../../node_modules/effect/dist/crypto/Signature.js
var PrivateKeyTypeId3 = "~effect/crypto/Signature/PrivateKey", PublicKeyTypeId3 = "~effect/crypto/Signature/PublicKey";
var PrivateKeyProto3 = /* @__PURE__ */ redactedProto(PrivateKeyTypeId3, "Signature.PrivateKey"), PublicKeyProto3 = /* @__PURE__ */ redactedProto(PublicKeyTypeId3, "Signature.PublicKey"), isPrivateKey3 = (u) => hasProperty(u, PrivateKeyTypeId3), isPublicKey3 = (u) => hasProperty(u, PublicKeyTypeId3), specOf3 = (algorithm) => {
  let base = {
    privateUsages: ["sign"],
    publicUsages: ["verify"]
  };
  switch (algorithm._tag) {
    case "Ed25519":
      return {
        ...base,
        name: "Ed25519",
        importParams: {
          name: "Ed25519"
        },
        seedPrefix: ed25519Prefix,
        publicFormat: "raw"
      };
    case "Ecdsa":
      return {
        ...base,
        name: "ECDSA",
        importParams: {
          name: "ECDSA",
          namedCurve: algorithm.namedCurve
        },
        seedPrefix: void 0,
        publicFormat: "raw",
        check: checkNamedCurve(algorithm.namedCurve)
      };
    case "RsaPss":
    case "RsaPkcs1v15": {
      let name = algorithm._tag === "RsaPss" ? "RSA-PSS" : "RSASSA-PKCS1-v1_5";
      return {
        ...base,
        name,
        importParams: {
          name,
          hash: algorithm.hash.name
        },
        seedPrefix: void 0,
        publicFormat: "spki",
        check: checkHash(algorithm.hash.name)
      };
    }
  }
}, family3 = {
  module: "Signature",
  specOf: specOf3,
  privateKeyProto: PrivateKeyProto3,
  publicKeyProto: PublicKeyProto3,
  isPrivateKey: isPrivateKey3
};
var privateKey2 = (algorithm, bytes2) => fromBytes("Signature", "privateKey", PrivateKeyProto3, algorithm, bytes2, checkSeedLength("Ed25519", "private")), publicKey2 = (algorithm, bytes2) => fromBytes("Signature", "publicKey", PublicKeyProto3, algorithm, bytes2, algorithm._tag === "Ecdsa" ? checkPoint(algorithm.namedCurve) : checkSeedLength("Ed25519", "public"));
var toBytes8 = (key5) => toBytes4(family3, key5);

// ../../node_modules/effect/dist/crypto/KeyFormat.js
var invalidKey2 = (method, description) => invalidKey("KeyFormat", method, description), unsupported = (method, description) => fail6("KeyFormat", method, new Unsupported({
  description
})), familyOf = (algorithm) => {
  switch ("_tag" in algorithm ? algorithm._tag : void 0) {
    case "Ed25519":
    case "Ecdsa":
    case "RsaPss":
    case "RsaPkcs1v15":
      return family3;
    case "X25519":
    case "Ecdh":
      return family;
    case "RsaOaep":
      return family2;
    default:
      return;
  }
}, labels = {
  spki: "PUBLIC KEY",
  pkcs8: "PRIVATE KEY",
  pkcs1: "RSA PRIVATE KEY",
  sec1: "EC PRIVATE KEY",
  jwk: ""
}, pemPattern = /^-----BEGIN ([A-Z0-9 ]+)-----\r?\n([A-Za-z0-9+/=\r\n]+)-----END ([A-Z0-9 ]+)-----$/, fromPem = (label, text) => {
  let match7 = pemPattern.exec(text.trim());
  if (match7 === null || match7[1] !== label || match7[3] !== label)
    return `Expected exactly one PEM block labelled ${label}`;
  let der = decode2(match7[2].replace(/\r?\n/g, ""));
  return isSuccess2(der) ? der.success : `The ${label} PEM block is not valid base64`;
}, toPem = (label, der) => {
  let base64 = encode2(der), lines = [];
  for (let i = 0; i < base64.length; i += 64) lines.push(base64.slice(i, i + 64));
  return `-----BEGIN ${label}-----
${lines.join(`
`)}
-----END ${label}-----
`;
}, rsaEncryption = /* @__PURE__ */ Uint8Array.of(48, 13, 6, 9, 42, 134, 72, 134, 247, 13, 1, 1, 1, 5, 0), ecPublicKey = /* @__PURE__ */ Uint8Array.of(6, 7, 42, 134, 72, 206, 61, 2, 1), curveOids = {
  "P-256": /* @__PURE__ */ Uint8Array.of(6, 8, 42, 134, 72, 206, 61, 3, 1, 7),
  "P-384": /* @__PURE__ */ Uint8Array.of(6, 5, 43, 129, 4, 0, 34),
  "P-521": /* @__PURE__ */ Uint8Array.of(6, 5, 43, 129, 4, 0, 35)
}, ecAlgorithm = (curve) => encode4(48, ecPublicKey, curveOids[curve]), version0 = /* @__PURE__ */ Uint8Array.of(2, 1, 0), missingPoint = {
  reason: "Unsupported",
  description: "EC private keys must include the public point, which Safari cannot import without"
}, pkcs1ToPkcs8 = (pkcs1) => readOnly(pkcs1, 48) === void 0 ? {
  reason: "InvalidKey",
  description: "Malformed PKCS#1 RSAPrivateKey"
} : encode4(48, version0, rsaEncryption, encode4(4, pkcs1)), sec1ToPkcs8 = (sec1, curve) => {
  let malformed = {
    reason: "InvalidKey",
    description: "Malformed SEC1 ECPrivateKey"
  }, outer = readOnly(sec1, 48), fields = outer === void 0 ? void 0 : children(sec1, outer);
  if (fields === void 0 || fields.length < 2) return malformed;
  let [version, privateKey3, ...rest] = fields;
  if (version.tag !== 2 || privateKey3.tag !== 4) return malformed;
  let params2 = rest.find((field) => field.tag === 160), point = rest.find((field) => field.tag === 161);
  if (params2 !== void 0) {
    let oid = read(sec1, params2.start, params2.end);
    if (oid === void 0 || oid.tag !== 6 || oid.end !== params2.end) return malformed;
    if (!equals4(slice(sec1, oid), curveOids[curve]))
      return {
        reason: "InvalidKey",
        description: `Expected a ${curve} key`
      };
  }
  if (point === void 0) return missingPoint;
  let ecPrivateKey = encode4(48, slice(sec1, version), slice(sec1, privateKey3), slice(sec1, point));
  return encode4(48, version0, ecAlgorithm(curve), encode4(4, ecPrivateKey));
}, checkEcPkcs8 = (pkcs8, curve) => {
  let outer = readOnly(pkcs8, 48), fields = outer === void 0 ? void 0 : children(pkcs8, outer);
  if (fields === void 0 || fields.length < 3) return;
  if (!equals4(slice(pkcs8, fields[1]), ecAlgorithm(curve)))
    return {
      reason: "InvalidKey",
      description: `Expected a ${curve} EC private key`
    };
  let octets = fields[2];
  if (octets.tag !== 4) return;
  let inner = read(pkcs8, octets.start, octets.end);
  if (inner === void 0 || inner.tag !== 48) return;
  let ecFields = children(pkcs8, inner);
  if (ecFields !== void 0)
    return ecFields.some((field) => field.tag === 161) ? void 0 : missingPoint;
}, ecdhAlgs = ["ECDH-ES", "ECDH-ES+A128KW", "ECDH-ES+A192KW", "ECDH-ES+A256KW"], hashBits = (hash2) => hash2.name.slice(4), secretAlgs = {
  aes128Gcm: "A128GCM",
  aes256Gcm: "A256GCM",
  chacha20Poly1305: "C20P",
  xchacha20Poly1305: "XC20P",
  aes128Ctr: "A128CTR",
  aes256Ctr: "A256CTR",
  aes128Cbc: "A128CBC",
  aes256Cbc: "A256CBC",
  hmacSha1: "HS1",
  hmacSha256: "HS256",
  hmacSha384: "HS384",
  hmacSha512: "HS512",
  aes128Kw: "A128KW",
  aes256Kw: "A256KW"
}, joseOf = (algorithm) => {
  if (!("_tag" in algorithm) || algorithm._tag === "AesKw")
    return {
      kty: "oct",
      crv: void 0,
      algs: [secretAlgs[algorithm.name]]
    };
  switch (algorithm._tag) {
    case "Ed25519":
      return {
        kty: "OKP",
        crv: "Ed25519",
        algs: ["EdDSA", "Ed25519"]
      };
    case "X25519":
      return {
        kty: "OKP",
        crv: "X25519",
        algs: ecdhAlgs
      };
    case "Ecdsa":
      return {
        kty: "EC",
        crv: algorithm.namedCurve,
        algs: [`ES${hashBits(algorithm.hash)}`]
      };
    case "Ecdh":
      return {
        kty: "EC",
        crv: algorithm.namedCurve,
        algs: ecdhAlgs
      };
    case "RsaPss":
      return {
        kty: "RSA",
        crv: void 0,
        algs: [`PS${hashBits(algorithm.hash)}`]
      };
    case "RsaPkcs1v15":
      return {
        kty: "RSA",
        crv: void 0,
        algs: [`RS${hashBits(algorithm.hash)}`]
      };
    case "RsaOaep":
      return {
        kty: "RSA",
        crv: void 0,
        algs: [algorithm.hash.name === "SHA-1" ? "RSA-OAEP" : `RSA-OAEP-${hashBits(algorithm.hash)}`]
      };
  }
}, publicMembers = ["kty", "crv", "x", "y", "n", "e"], privateMembers = [...publicMembers, "d", "p", "q", "dp", "dq", "qi"], pick2 = (jwk, members) => {
  let out = {};
  for (let member of members) {
    let value3 = jwk[member];
    value3 !== void 0 && (out[member] = value3);
  }
  return out;
}, checkJwk = (data, algorithm, role) => {
  if (!isObject(data)) return "Expected a JWK object";
  let expected = joseOf(algorithm);
  if (data.kty !== void 0 && data.kty !== expected.kty)
    return `Expected a JWK with kty ${expected.kty}, not ${String(data.kty)}`;
  if (data.crv !== void 0 && data.crv !== expected.crv)
    return expected.crv === void 0 ? `Expected a JWK without crv, not ${String(data.crv)}` : `Expected a JWK with crv ${expected.crv}, not ${String(data.crv)}`;
  if (data.alg !== void 0 && !expected.algs.includes(data.alg))
    return `Expected a JWK with alg ${expected.algs.join(" or ")}, not ${String(data.alg)}`;
  switch (role) {
    case "public":
      return data.d !== void 0 ? "A public JWK cannot contain d" : pick2({
        ...data,
        kty: expected.kty
      }, publicMembers);
    case "private":
      return typeof data.d != "string" ? "A private JWK must contain d" : pick2({
        ...data,
        kty: expected.kty
      }, privateMembers);
    case "secret":
      return typeof data.k != "string" ? "A secret JWK must contain k" : {
        kty: "oct",
        k: data.k
      };
  }
}, decodeAsymmetric = (method, role, format9, algorithm, data) => suspend3(() => {
  let family4 = familyOf(algorithm);
  if (family4 === void 0) return invalidKey2(method, "Expected an asymmetric algorithm");
  let spec = family4.specOf(algorithm), input;
  if (format9._tag === "jwk") {
    let checked = checkJwk(data, algorithm, role);
    if (typeof checked == "string") return invalidKey2(method, checked);
    input = {
      format: "jwk",
      data: checked
    };
  } else {
    let der;
    if (format9.pem) {
      if (typeof data != "string") return invalidKey2(method, "Expected PEM text");
      let decoded = fromPem(labels[format9._tag], data);
      if (typeof decoded == "string") return invalidKey2(method, decoded);
      der = decoded;
    } else {
      if (!(data instanceof Uint8Array)) return invalidKey2(method, "Expected DER bytes as a Uint8Array");
      der = copyBytes2(data);
    }
    let converted = der;
    if (format9._tag === "pkcs1" ? converted = spec.publicFormat === "spki" ? pkcs1ToPkcs8(der) : {
      reason: "InvalidKey",
      description: "PKCS#1 holds RSA private keys only"
    } : format9._tag === "sec1" ? converted = algorithm._tag === "Ecdsa" || algorithm._tag === "Ecdh" ? sec1ToPkcs8(der, algorithm.namedCurve) : {
      reason: "InvalidKey",
      description: "SEC1 holds EC private keys only"
    } : format9._tag === "pkcs8" && (algorithm._tag === "Ecdsa" || algorithm._tag === "Ecdh") && (converted = checkEcPkcs8(der, algorithm.namedCurve) ?? der), !(converted instanceof Uint8Array))
      return converted.reason === "Unsupported" ? unsupported(method, converted.description) : invalidKey2(method, converted.description);
    input = {
      format: format9._tag === "spki" ? "spki" : "pkcs8",
      data: converted
    };
  }
  return runWithReference("KeyFormat", method, algorithm.name, async (subtle) => {
    let usages = role === "private" ? spec.privateUsages : spec.publicUsages, cryptoKey = input.format === "jwk" ? await subtle.importKey("jwk", input.data, spec.importParams, !0, [...usages]) : await subtle.importKey(input.format, input.data, spec.importParams, !0, [...usages]);
    return makeBytes(role === "private" ? family4.privateKeyProto : family4.publicKeyProto, importedAlgorithm(algorithm, cryptoKey), await exportKey(subtle, cryptoKey, spec, role));
  });
}), decodePublic = (format9, algorithm, data) => decodeAsymmetric("decodePublic", "public", format9, algorithm, data), decodePrivate = (format9, algorithm, data) => decodeAsymmetric("decodePrivate", "private", format9, algorithm, data), decodeSecret = (format9, algorithm, data) => suspend3(() => {
  if (format9._tag !== "jwk") return invalidKey2("decodeSecret", "Secret keys are only read from JWK");
  let checked = checkJwk(data, algorithm, "secret");
  if (typeof checked == "string") return invalidKey2("decodeSecret", checked);
  let bytes2 = decode3(checked.k);
  return isFailure2(bytes2) ? invalidKey2("decodeSecret", "The JWK k member is not valid base64url") : secretFamily(algorithm).key(algorithm, bytes2.success).pipe(catch_3(rehome("KeyFormat", "decodeSecret")));
}), encodeAsymmetric = (format9, key5, family4) => suspend3(() => {
  let spec = family4.specOf(key5.algorithm), role = family4.isPrivateKey(key5) ? "private" : "public", stored = material(key5);
  if (stored._tag === "CryptoKey" && !stored.cryptoKey.extractable)
    return notExtractable("KeyFormat", "encode");
  let target = format9._tag === "jwk" ? "jwk" : format9._tag === "spki" ? "spki" : "pkcs8";
  if (stored._tag === "Bytes") {
    if (target === "pkcs8" && role === "private" && spec.seedPrefix === void 0)
      return succeed6(copyBytes2(stored.bytes));
    if (target === "spki" && role === "public" && spec.publicFormat === "spki")
      return succeed6(copyBytes2(stored.bytes));
  }
  return runWithReference("KeyFormat", "encode", key5.algorithm.name, async (subtle) => {
    let cryptoKey = stored._tag === "CryptoKey" ? stored.cryptoKey : role === "private" ? await importPrivate(subtle, stored.bytes, spec, !0) : await importPublic(subtle, stored.bytes, spec);
    return target === "jwk" ? pick2(await subtle.exportKey("jwk", cryptoKey), role === "private" ? privateMembers : publicMembers) : new Uint8Array(await subtle.exportKey(target, cryptoKey));
  });
}), encode5 = (format9, key5) => {
  let generic = format9, family4 = familyOf(key5.algorithm), encoded = family4 !== void 0 ? encodeAsymmetric(generic, key5, family4) : generic._tag !== "jwk" ? invalidKey2("encode", "Secret keys are only written as JWK") : secretFamily(key5.algorithm).toBytes(key5).pipe(catch_3(rehome("KeyFormat", "encode")), map8((bytes2) => ({
    kty: "oct",
    k: encode3(bytes2)
  })));
  return generic.pem ? map8(encoded, (der) => toPem(labels[generic._tag], der)) : encoded;
};

// ../../node_modules/effect/dist/DateTime.js
var isDateTime2 = isDateTime, isTimeZone2 = isTimeZone, isTimeZoneOffset2 = isTimeZoneOffset, isTimeZoneNamed2 = isTimeZoneNamed, isUtc2 = isUtc, isZoned2 = isZoned, Equivalence5 = Equivalence2;
var makeUnsafe6 = makeUnsafe4;
var makeZonedUnsafe2 = makeZonedUnsafe;
var make14 = make8, makeZonedFromString2 = makeZonedFromString;
var toUtc2 = toUtc;
var zoneMakeNamedUnsafe2 = zoneMakeNamedUnsafe, zoneMakeOffset2 = zoneMakeOffset, zoneMakeNamed2 = zoneMakeNamed;
var zoneFromString2 = zoneFromString, zoneToString2 = zoneToString;
var toDateUtc2 = toDateUtc;
var toEpochMillis2 = toEpochMillis;
var formatIso3 = formatIso2;
var formatIsoZoned2 = formatIsoZoned;

// ../../node_modules/effect/dist/internal/hashMap.js
var HashMapTypeId = "~effect/HashMap", SHIFT = 5, BUCKET_SIZE = 1 << SHIFT, MIN_ARRAY_NODE = BUCKET_SIZE / 4, MAX_INDEX_NODE = BUCKET_SIZE / 2, BITMAP_INDEX_MASK = BUCKET_SIZE - 1, popcount = (n) => (n = n - (n >>> 1 & 1431655765), n = (n & 858993459) + (n >>> 2 & 858993459), (n + (n >>> 4) & 252645135) * 16843009 >>> 24), mask = (hash2, shift) => hash2 >>> shift & BITMAP_INDEX_MASK, bitpos = (hash2, shift) => 1 << mask(hash2, shift), index = (bitmap, bit) => popcount(bitmap & bit - 1);
function mergeLeaves(edit, shift, hash1, node1, hash2, node2) {
  if (shift > 32)
    throw new Error("HashMap: max depth exceeded");
  let bit1 = bitpos(hash1, shift), bit2 = bitpos(hash2, shift);
  if (bit1 === bit2) {
    let child = mergeLeaves(edit, shift + SHIFT, hash1, node1, hash2, node2);
    return new IndexedNode(edit, bit1, [child]);
  }
  let bitmap = bit1 | bit2, children2 = bit1 >>> 0 < bit2 >>> 0 ? [node1, node2] : [node2, node1];
  return new IndexedNode(edit, bitmap, children2);
}
var hashMapSeed = /* @__PURE__ */ string("HashMap"), entryHash2 = (key5, value3) => combine(hash(key5), hash(value3)), childrenHash = (children2) => {
  let h2 = 0;
  for (let i = 0; i < children2.length; i++) {
    let child = children2[i];
    child && (h2 ^= child.subtreeHash());
  }
  return h2;
}, Node = class {
  canEdit(edit) {
    return this.edit === edit;
  }
  subtreeHash() {
    let h2 = this._hash;
    if (h2 === void 0) {
      let seen = backEdges;
      h2 = this.computeHash(), seen === backEdges && (this._hash = h2);
    }
    return h2;
  }
}, EmptyNode = class extends Node {
  _tag = "EmptyNode";
  edit = 0;
  get size() {
    return 0;
  }
  get(_shift, _hash, _key) {
    return none2();
  }
  has(_shift, _hash, _key) {
    return !1;
  }
  set(edit, _shift, hash2, key5, value3, added) {
    return added.value = !0, new LeafNode(edit, hash2, key5, value3);
  }
  remove(_edit, _shift, _hash, _key, _removed) {
    return this;
  }
  canEdit(_edit) {
    return !1;
  }
  computeHash() {
    return 0;
  }
}, LeafNode = class _LeafNode extends Node {
  _tag = "LeafNode";
  edit;
  hash;
  key;
  value;
  constructor(edit, hash2, key5, value3) {
    super(), this.edit = edit, this.hash = hash2, this.key = key5, this.value = value3;
  }
  get size() {
    return 1;
  }
  get(_shift, hash2, key5) {
    return this.hash === hash2 && equals(this.key, key5) ? some2(this.value) : none2();
  }
  has(_shift, hash2, key5) {
    return this.hash === hash2 && equals(this.key, key5);
  }
  set(edit, shift, hash2, key5, value3, added) {
    if (this.canEdit(edit) && (this._hash = void 0), this.hash === hash2 && equals(this.key, key5))
      return Object.is(this.value, value3) ? this : this.canEdit(edit) ? (this.value = value3, this) : new _LeafNode(edit, hash2, key5, value3);
    if (added.value = !0, this.hash === hash2)
      return new CollisionNode(edit, hash2, [[this.key, this.value], [key5, value3]]);
    let newBit = bitpos(hash2, shift), existingBit = bitpos(this.hash, shift);
    if (newBit === existingBit)
      return new IndexedNode(edit, newBit, [this.set(edit, shift + SHIFT, hash2, key5, value3, added)]);
    let bitmap = newBit | existingBit, nodes = newBit >>> 0 < existingBit >>> 0 ? [new _LeafNode(edit, hash2, key5, value3), this] : [this, new _LeafNode(edit, hash2, key5, value3)];
    return new IndexedNode(edit, bitmap, nodes);
  }
  remove(_edit, _shift, hash2, key5, removed) {
    if (this.hash === hash2 && equals(this.key, key5)) {
      removed.value = !0;
      return;
    }
    return this;
  }
  computeHash() {
    return entryHash2(this.key, this.value);
  }
}, CollisionNode = class _CollisionNode extends Node {
  _tag = "CollisionNode";
  edit;
  hash;
  entries;
  constructor(edit, hash2, entries3) {
    super(), this.edit = edit, this.hash = hash2, this.entries = entries3;
  }
  get size() {
    return this.entries.length;
  }
  get(_shift, hash2, key5) {
    if (this.hash !== hash2)
      return none2();
    for (let [k, v] of this.entries)
      if (equals(k, key5))
        return some2(v);
    return none2();
  }
  has(_shift, hash2, key5) {
    if (this.hash !== hash2)
      return !1;
    for (let [k] of this.entries)
      if (equals(k, key5))
        return !0;
    return !1;
  }
  set(edit, shift, hash2, key5, value3, added) {
    if (this.canEdit(edit) && (this._hash = void 0), this.hash !== hash2)
      return added.value = !0, mergeLeaves(edit, shift, this.hash, this, hash2, new LeafNode(edit, hash2, key5, value3));
    for (let i = 0; i < this.entries.length; i++)
      if (equals(this.entries[i][0], key5)) {
        if (Object.is(this.entries[i][1], value3))
          return this;
        if (this.canEdit(edit))
          return this.entries[i] = [key5, value3], this;
        let newEntries = [...this.entries];
        return newEntries[i] = [key5, value3], new _CollisionNode(edit, this.hash, newEntries);
      }
    return added.value = !0, this.canEdit(edit) ? (this.entries.push([key5, value3]), this) : new _CollisionNode(edit, this.hash, [...this.entries, [key5, value3]]);
  }
  remove(edit, _shift, hash2, key5, removed) {
    if (this.canEdit(edit) && (this._hash = void 0), this.hash !== hash2)
      return this;
    let idx = this.entries.findIndex(([k]) => equals(k, key5));
    if (idx === -1)
      return this;
    if (removed.value = !0, this.entries.length === 1)
      return;
    if (this.entries.length === 2) {
      let remaining = this.entries[idx === 0 ? 1 : 0];
      return new LeafNode(edit, this.hash, remaining[0], remaining[1]);
    }
    if (this.canEdit(edit))
      return this.entries.splice(idx, 1), this;
    let newEntries = [...this.entries];
    return newEntries.splice(idx, 1), new _CollisionNode(edit, this.hash, newEntries);
  }
  computeHash() {
    let h2 = 0, entries3 = this.entries;
    for (let i = 0; i < entries3.length; i++)
      h2 ^= entryHash2(entries3[i][0], entries3[i][1]);
    return h2;
  }
}, IndexedNode = class _IndexedNode extends Node {
  _tag = "IndexedNode";
  edit;
  _size;
  bitmap;
  children;
  constructor(edit, bitmap, children2) {
    super(), this.edit = edit, this.bitmap = bitmap, this.children = children2;
  }
  get size() {
    return this._size === void 0 && (this._size = this.children.reduce((acc, child) => acc + child.size, 0)), this._size;
  }
  get(shift, hash2, key5) {
    let bit = bitpos(hash2, shift);
    if ((this.bitmap & bit) === 0)
      return none2();
    let idx = index(this.bitmap, bit);
    return this.children[idx].get(shift + SHIFT, hash2, key5);
  }
  has(shift, hash2, key5) {
    let bit = bitpos(hash2, shift);
    if ((this.bitmap & bit) === 0)
      return !1;
    let idx = index(this.bitmap, bit);
    return this.children[idx].has(shift + SHIFT, hash2, key5);
  }
  set(edit, shift, hash2, key5, value3, added) {
    this.canEdit(edit) && (this._hash = void 0);
    let bit = bitpos(hash2, shift), idx = index(this.bitmap, bit);
    if ((this.bitmap & bit) !== 0) {
      let child = this.children[idx], newChild = child.set(edit, shift + SHIFT, hash2, key5, value3, added);
      if (child === newChild)
        return this;
      if (this.canEdit(edit))
        return this.children[idx] = newChild, this;
      let newChildren = [...this.children];
      return newChildren[idx] = newChild, new _IndexedNode(edit, this.bitmap, newChildren);
    } else {
      added.value = !0;
      let newChild = new LeafNode(edit, hash2, key5, value3), newBitmap = this.bitmap | bit;
      if (this.canEdit(edit))
        return this.children.splice(idx, 0, newChild), this.bitmap = newBitmap, this._size = void 0, this.children.length > MAX_INDEX_NODE ? this.expand(edit, newBitmap, this.children) : this;
      let newChildren = [...this.children];
      return newChildren.splice(idx, 0, newChild), newChildren.length > MAX_INDEX_NODE ? this.expand(edit, newBitmap, newChildren) : new _IndexedNode(edit, newBitmap, newChildren);
    }
  }
  remove(edit, shift, hash2, key5, removed) {
    this.canEdit(edit) && (this._hash = void 0);
    let bit = bitpos(hash2, shift);
    if ((this.bitmap & bit) === 0)
      return this;
    let idx = index(this.bitmap, bit), child = this.children[idx], newChild = child.remove(edit, shift + SHIFT, hash2, key5, removed);
    if (!removed.value)
      return this;
    if (newChild === void 0) {
      let newBitmap = this.bitmap ^ bit;
      if (newBitmap === 0)
        return;
      if (this.children.length === 2) {
        let remaining = this.children[idx === 0 ? 1 : 0];
        if (remaining._tag === "LeafNode")
          return remaining;
      }
      if (this.canEdit(edit))
        return this.children.splice(idx, 1), this.bitmap = newBitmap, this._size = void 0, this;
      let newChildren2 = [...this.children];
      return newChildren2.splice(idx, 1), new _IndexedNode(edit, newBitmap, newChildren2);
    }
    if (child === newChild)
      return this;
    if (this.canEdit(edit))
      return this.children[idx] = newChild, this;
    let newChildren = [...this.children];
    return newChildren[idx] = newChild, new _IndexedNode(edit, this.bitmap, newChildren);
  }
  expand(edit, bitmap, children2) {
    let nodes = new globalThis.Array(BUCKET_SIZE), j = 0;
    for (let i = 0; i < BUCKET_SIZE; i++)
      (bitmap & 1 << i) !== 0 && (nodes[i] = children2[j++]);
    return new ArrayNode(edit, children2.length, nodes);
  }
  computeHash() {
    return childrenHash(this.children);
  }
}, ArrayNode = class _ArrayNode extends Node {
  _tag = "ArrayNode";
  edit;
  _size;
  count;
  children;
  constructor(edit, count, children2) {
    super(), this.edit = edit, this.count = count, this.children = children2;
  }
  get size() {
    return this._size === void 0 && (this._size = this.children.reduce((acc, child) => acc + (child?.size ?? 0), 0)), this._size;
  }
  get(shift, hash2, key5) {
    let idx = mask(hash2, shift), child = this.children[idx];
    return child ? child.get(shift + SHIFT, hash2, key5) : none2();
  }
  has(shift, hash2, key5) {
    let idx = mask(hash2, shift), child = this.children[idx];
    return child ? child.has(shift + SHIFT, hash2, key5) : !1;
  }
  set(edit, shift, hash2, key5, value3, added) {
    this.canEdit(edit) && (this._hash = void 0);
    let idx = mask(hash2, shift), child = this.children[idx];
    if (child) {
      let newChild = child.set(edit, shift + SHIFT, hash2, key5, value3, added);
      if (child === newChild)
        return this;
      if (this.canEdit(edit))
        return this.children[idx] = newChild, this;
      let newChildren = [...this.children];
      return newChildren[idx] = newChild, new _ArrayNode(edit, this.count, newChildren);
    } else {
      added.value = !0;
      let newChild = new LeafNode(edit, hash2, key5, value3);
      if (this.canEdit(edit))
        return this.children[idx] = newChild, this.count++, this._size = void 0, this;
      let newChildren = [...this.children];
      return newChildren[idx] = newChild, new _ArrayNode(edit, this.count + 1, newChildren);
    }
  }
  remove(edit, shift, hash2, key5, removed) {
    this.canEdit(edit) && (this._hash = void 0);
    let idx = mask(hash2, shift), child = this.children[idx];
    if (!child)
      return this;
    let newChild = child.remove(edit, shift + SHIFT, hash2, key5, removed);
    if (!removed.value)
      return this;
    let newCount = this.count - (newChild ? 0 : 1);
    if (newCount < MIN_ARRAY_NODE)
      return this.pack(edit, idx, newChild);
    if (child === newChild)
      return this;
    if (this.canEdit(edit))
      return this.children[idx] = newChild, newChild || (this.count = newCount), this._size = void 0, this;
    let newChildren = [...this.children];
    return newChildren[idx] = newChild, new _ArrayNode(edit, newCount, newChildren);
  }
  pack(edit, excludeIdx, newChild) {
    let children2 = [], bitmap = 0, bit = 1;
    for (let i = 0; i < this.children.length; i++) {
      let child = i === excludeIdx ? newChild : this.children[i];
      child && (children2.push(child), bitmap |= bit), bit <<= 1;
    }
    return new IndexedNode(edit, bitmap, children2);
  }
  computeHash() {
    return childrenHash(this.children);
  }
}, HashMapIterator = class {
  stack;
  project;
  entries = [];
  index = 0;
  constructor(root, project) {
    this.stack = [root], this.project = project;
  }
  next() {
    for (; ; ) {
      if (this.index < this.entries.length) {
        let entry = this.entries[this.index++];
        return {
          done: !1,
          value: this.project(entry[0], entry[1])
        };
      }
      if (this.stack.length === 0)
        return {
          done: !0,
          value: void 0
        };
      let node = this.stack.pop();
      switch (node._tag) {
        case "LeafNode": {
          let leaf = node;
          return {
            done: !1,
            value: this.project(leaf.key, leaf.value)
          };
        }
        case "CollisionNode": {
          this.entries = node.entries, this.index = 0;
          break;
        }
        case "IndexedNode":
        case "ArrayNode": {
          let children2 = node.children;
          for (let i = children2.length - 1; i >= 0; i--) {
            let child = children2[i];
            child && this.stack.push(child);
          }
        }
      }
    }
  }
  [Symbol.iterator]() {
    return this;
  }
}, toEntry = (key5, value3) => [key5, value3];
var HashMapImpl = class {
  [HashMapTypeId] = HashMapTypeId;
  _editable;
  _edit;
  _root;
  _size;
  constructor(editable, edit, root, size8) {
    this._editable = editable, this._edit = edit, this._root = root, this._size = size8;
  }
  get size() {
    return this._size;
  }
  [Symbol.iterator]() {
    return new HashMapIterator(this._root, toEntry);
  }
  [symbol2](that) {
    if (isHashMap(that)) {
      let thatImpl = that;
      if (this.size !== thatImpl.size)
        return !1;
      for (let [key5, value3] of this) {
        let otherValue = pipe(that, get3(key5));
        if (isNone2(otherValue) || !equals(value3, otherValue.value))
          return !1;
      }
      return !0;
    }
    return !1;
  }
  [symbol]() {
    return optimize(hashMapSeed ^ this._root.subtreeHash());
  }
  [NodeInspectSymbol]() {
    return toJson(this);
  }
  toString() {
    return `HashMap(${format(Array.from(this))})`;
  }
  toJSON() {
    return {
      _id: "HashMap",
      values: Array.from(this).map(([k, v]) => [toJson(k), toJson(v)])
    };
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
}, emptyNode = /* @__PURE__ */ new EmptyNode(), isHashMap = (u) => hasProperty(u, HashMapTypeId), empty7 = () => new HashMapImpl(!1, 0, emptyNode, 0);
var fromIterable3 = (entries3) => {
  let root = emptyNode, size8 = 0, added = {
    value: !1
  };
  for (let [key5, value3] of entries3) {
    let hash2 = hash(key5);
    added.value = !1, root = root.set(NaN, 0, hash2, key5, value3, added), added.value && size8++;
  }
  return new HashMapImpl(!1, 0, root, size8);
};
var get3 = /* @__PURE__ */ dual(2, (self, key5) => self._root.get(0, hash(key5), key5));
var has4 = /* @__PURE__ */ dual(2, (self, key5) => self._root.has(0, hash(key5), key5));
var setHash = (self, key5, hash2, value3) => {
  let impl = self, added = {
    value: !1
  }, edit = impl._editable ? impl._edit : NaN, newRoot = impl._root.set(edit, 0, hash2, key5, value3, added);
  return impl._editable ? (impl._root = newRoot, added.value && impl._size++, self) : impl._root === newRoot ? self : new HashMapImpl(!1, impl._edit, newRoot, impl._size + (added.value ? 1 : 0));
}, set2 = /* @__PURE__ */ dual(3, (self, key5, value3) => setHash(self, key5, hash(key5), value3)), keys2 = (self) => new HashMapIterator(self._root, identity);
var entries = (self) => self[Symbol.iterator](), size3 = (self) => self.size;

// ../../node_modules/effect/dist/HashMap.js
var isHashMap2 = isHashMap;
var fromIterable4 = fromIterable3;
var entries2 = entries, toEntries = (self) => Array.from(entries2(self)), size4 = size3;

// ../../node_modules/effect/dist/internal/hashSet.js
var HashSetTypeId = "~effect/HashSet", hashSetSeed = /* @__PURE__ */ string(HashSetTypeId), HashSetProto = {
  [symbol]() {
    return optimize(combine(hashSetSeed, hash(keyMap(this))));
  },
  [symbol2](that) {
    return isHashSet(that) && size5(this) === size5(that) && every2(this, (value3) => has5(that, value3));
  },
  [Symbol.iterator]() {
    return keys2(keyMap(this));
  },
  toString() {
    return `HashSet(${format(Array.from(this))})`;
  },
  toJSON() {
    return {
      _id: "HashSet",
      values: toJson(Array.from(this))
    };
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, makeImpl2 = (keyMap2) => {
  let set5 = Object.create(HashSetProto);
  return set5[HashSetTypeId] = HashSetTypeId, set5.keyMap = keyMap2, set5;
}, isHashSet = (u) => hasProperty(u, HashSetTypeId), keyMap = (self) => self.keyMap;
var fromIterable5 = (values3) => {
  let map11 = empty7();
  for (let value3 of values3)
    map11 = set2(map11, value3, !0);
  return makeImpl2(map11);
}, has5 = (self, value3) => has4(keyMap(self), value3);
var size5 = (self) => size3(keyMap(self));
var every2 = (self, predicate) => {
  for (let value3 of self)
    if (!predicate(value3))
      return !1;
  return !0;
};

// ../../node_modules/effect/dist/HashSet.js
var fromIterable6 = fromIterable5, isHashSet2 = isHashSet;
var size6 = size5;

// ../../node_modules/effect/dist/http/Cookies.js
var TypeId21 = "~effect/http/Cookies", isCookies = (u) => hasProperty(u, TypeId21), CookieTypeId = "~effect/http/Cookies/Cookie", isCookie = (u) => hasProperty(u, CookieTypeId), CookieErrorTypeId = "~effect/http/Cookies/CookieError", CookiesErrorReason = class extends Error3 {
}, CookiesError = class _CookiesError extends (/* @__PURE__ */ TaggedError2("CookiesError")) {
  /**
   * Creates a cookie error from a reason tag and optional cause.
   *
   * @stability unstable
   * @since 4.0.0
   */
  static fromReason(reason, cause) {
    return new _CookiesError({
      reason: new CookiesErrorReason({
        _tag: reason,
        cause
      })
    });
  }
  /**
   * Marks this value as a cookie validation error for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [CookieErrorTypeId] = CookieErrorTypeId;
  /**
   * Uses the concrete cookie error reason as the public message.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get message() {
    return this.reason._tag;
  }
};
var Proto4 = {
  [TypeId21]: TypeId21,
  ...BaseProto,
  toJSON() {
    return {
      _id: "effect/Cookies",
      cookies: map3(this.cookies, (cookie) => cookie.toJSON())
    };
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, fromReadonlyRecord = (cookies) => {
  let self = Object.create(Proto4);
  return self.cookies = cookies, self;
}, fromIterable7 = (cookies) => {
  let record2 = {};
  for (let cookie of cookies)
    assignProperty(record2, cookie.name, cookie);
  return fromReadonlyRecord(record2);
}, fromSetCookie = (headers) => {
  let arrayHeaders = typeof headers == "string" ? [headers] : headers, cookies = [];
  for (let header of arrayHeaders) {
    let cookie = parseSetCookie(header.trim());
    cookie && cookies.push(cookie);
  }
  return fromIterable7(cookies);
};
function parseSetCookie(header) {
  let parts2 = header.split(";").map((_) => _.trim()).filter((_) => _ !== "");
  if (parts2.length === 0)
    return;
  let firstEqual = parts2[0].indexOf("=");
  if (firstEqual === -1)
    return;
  let name = parts2[0].slice(0, firstEqual).replace(cookieWhitespaceRegExp, "");
  if (!cookieNameRegExp.test(name))
    return;
  let valueEncoded = parts2[0].slice(firstEqual + 1).replace(cookieWhitespaceRegExp, ""), value3 = tryDecodeURIComponent(valueEncoded);
  if (parts2.length === 1)
    return Object.assign(Object.create(CookieProto), {
      name,
      value: value3,
      valueEncoded
    });
  let options = {};
  for (let i = 1; i < parts2.length; i++) {
    let part = parts2[i], equalIndex = part.indexOf("="), key5 = equalIndex === -1 ? part : part.slice(0, equalIndex).trim(), value4 = equalIndex === -1 ? void 0 : part.slice(equalIndex + 1).trim();
    switch (key5.toLowerCase()) {
      case "domain": {
        if (value4 === void 0)
          break;
        let domain = value4.trim().replace(/^\./, "");
        domain && (options.domain = domain);
        break;
      }
      case "expires": {
        if (value4 === void 0)
          break;
        let date = new Date(value4);
        isNaN(date.getTime()) || (options.expires = date);
        break;
      }
      case "max-age": {
        if (value4 === void 0 || !maxAgeRegExp.test(value4))
          break;
        options.maxAge = seconds(parseInt(value4, 10));
        break;
      }
      case "path": {
        if (value4 === void 0)
          break;
        value4[0] === "/" && (options.path = value4);
        break;
      }
      case "priority": {
        if (value4 === void 0)
          break;
        switch (value4.toLowerCase()) {
          case "low":
            options.priority = "low";
            break;
          case "medium":
            options.priority = "medium";
            break;
          case "high":
            options.priority = "high";
            break;
        }
        break;
      }
      case "httponly": {
        options.httpOnly = !0;
        break;
      }
      case "secure": {
        options.secure = !0;
        break;
      }
      case "partitioned": {
        options.partitioned = !0;
        break;
      }
      case "samesite": {
        if (value4 === void 0)
          break;
        switch (value4.toLowerCase()) {
          case "lax":
            options.sameSite = "lax";
            break;
          case "strict":
            options.sameSite = "strict";
            break;
          case "none":
            options.sameSite = "none";
            break;
        }
        break;
      }
    }
  }
  return Object.assign(Object.create(CookieProto), {
    name,
    value: value3,
    valueEncoded,
    options: Object.keys(options).length > 0 ? options : void 0
  });
}
var fieldContentRegExp = /^[\u0009\u0020-\u007e\u0080-\u00ff]+$/, cookieNameRegExp = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/, cookieWhitespaceRegExp = /^[\t ]+|[\t ]+$/g, maxAgeRegExp = /^-?[0-9]+$/, cookieDomainRegExp = /^[\u0009\u0020-\u003a\u003c-\u007e\u0080-\u00ff]+$/, cookiePathRegExp = /^[\u0020-\u003a\u003c-\u007e]+$/, CookieProto = {
  [CookieTypeId]: CookieTypeId,
  ...BaseProto,
  toJSON() {
    return {
      _id: "effect/Cookies/Cookie",
      name: this.name,
      value: this.value,
      options: this.options
    };
  }
};
function makeCookie(name, value3, options) {
  let encodedValue = encodeURIComponent(value3), error = validateCookie(name, encodedValue, options);
  return error !== void 0 ? fail2(error) : succeed2(Object.assign(Object.create(CookieProto), {
    name,
    value: value3,
    valueEncoded: encodedValue,
    options
  }));
}
function validateCookie(name, encodedValue, options) {
  if (!cookieNameRegExp.test(name))
    return CookiesError.fromReason("InvalidCookieName");
  if (encodedValue && !fieldContentRegExp.test(encodedValue))
    return CookiesError.fromReason("InvalidCookieValue");
  if (options?.domain !== void 0 && !cookieDomainRegExp.test(options.domain))
    return CookiesError.fromReason("InvalidCookieDomain");
  if (options?.path !== void 0 && !cookiePathRegExp.test(options.path))
    return CookiesError.fromReason("InvalidCookiePath");
  if (options?.maxAge !== void 0 && !isFinite(fromInputUnsafe(options.maxAge)))
    return CookiesError.fromReason("CookieInfinityMaxAge");
}
var makeCookieUnsafe = (name, value3, options) => getOrThrow(makeCookie(name, value3, options));
function serializeCookie(self) {
  let error = validateCookie(self.name, self.valueEncoded, self.options);
  if (error !== void 0)
    throw error;
  let str = self.name + "=" + self.valueEncoded;
  if (self.options === void 0)
    return str;
  let options = self.options;
  if (options.maxAge !== void 0) {
    let maxAge = toSeconds(fromInputUnsafe(options.maxAge));
    str += "; Max-Age=" + Math.trunc(maxAge);
  }
  if (options.domain !== void 0 && !options.hostOnly && (str += "; Domain=" + options.domain), options.path !== void 0 && (str += "; Path=" + options.path), options.priority !== void 0)
    switch (options.priority) {
      case "low":
        str += "; Priority=Low";
        break;
      case "medium":
        str += "; Priority=Medium";
        break;
      case "high":
        str += "; Priority=High";
        break;
    }
  if (options.expires !== void 0 && (str += "; Expires=" + options.expires.toUTCString()), options.httpOnly && (str += "; HttpOnly"), options.secure && (str += "; Secure"), options.partitioned && (str += "; Partitioned"), options.sameSite !== void 0)
    switch (options.sameSite) {
      case "lax":
        str += "; SameSite=Lax";
        break;
      case "strict":
        str += "; SameSite=Strict";
        break;
      case "none":
        str += "; SameSite=None";
        break;
    }
  return str;
}
var toRecord = (self) => {
  let record2 = {}, cookies = Object.values(self.cookies);
  for (let index2 = 0; index2 < cookies.length; index2++) {
    let cookie = cookies[index2];
    assignProperty(record2, cookie.name, cookie.value);
  }
  return record2;
}, toSetCookieHeaders = (self) => Object.values(self.cookies).map(serializeCookie);
var tryDecodeURIComponent = (str) => {
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
};

// ../../node_modules/effect/dist/internal/redacted.js
var redactedRegistry = /* @__PURE__ */ new WeakMap(), value = (self) => {
  if (redactedRegistry.has(self))
    return redactedRegistry.get(self);
  throw new Error("Unable to get redacted value" + (self.label ? ` with label: "${self.label}"` : ""));
};

// ../../node_modules/effect/dist/Redacted.js
var TypeId22 = "~effect/Redacted", isRedacted = (u) => hasProperty(u, TypeId22), make17 = (value3, options) => {
  let self = Object.create(Proto5);
  return options?.label && (self.label = options.label), redactedRegistry.set(self, value3), self;
}, Proto5 = {
  [TypeId22]: {
    _A: (_) => _
  },
  label: void 0,
  ...PipeInspectableProto,
  toJSON() {
    return this.toString();
  },
  toString() {
    return `<redacted${isString(this.label) ? ":" + this.label : ""}>`;
  },
  [symbol]() {
    return hash(redactedRegistry.get(this));
  },
  [symbol2](that) {
    return isRedacted(that) && equals(redactedRegistry.get(this), redactedRegistry.get(that));
  }
}, value2 = value;
var makeEquivalence5 = (isEquivalent) => make3((x, y) => isEquivalent(value2(x), value2(y)));

// ../../node_modules/effect/dist/http/Headers.js
var TypeId23 = /* @__PURE__ */ Symbol.for("~effect/http/Headers"), isHeaders = (u) => hasProperty(u, TypeId23), Proto6 = /* @__PURE__ */ Object.defineProperties(/* @__PURE__ */ Object.create(null), {
  [TypeId23]: {
    value: TypeId23
  },
  [symbolRedactable]: {
    value(context3) {
      return redact2(this, get(context3, CurrentRedactedNames));
    }
  },
  toJSON: {
    value() {
      return redact(this);
    }
  },
  [symbol2]: {
    value(that) {
      return Equivalence6(this, that);
    }
  },
  [symbol]: {
    value() {
      return structure(this);
    }
  },
  toString: {
    value: BaseProto.toString
  },
  [NodeInspectSymbol]: {
    value: BaseProto[NodeInspectSymbol]
  }
});
var Equivalence6 = /* @__PURE__ */ makeEquivalence2(/* @__PURE__ */ strictEqual()), empty9 = /* @__PURE__ */ Object.create(Proto6), fromInput3 = (input) => {
  if (input === void 0)
    return empty9;
  if (Symbol.iterator in input) {
    let out2 = Object.create(Proto6);
    for (let [k, v] of input)
      out2[k.toLowerCase()] = v;
    return out2;
  }
  let out = Object.create(Proto6);
  for (let [k, v] of Object.entries(input))
    Array.isArray(v) ? out[k.toLowerCase()] = v.join(", ") : v !== void 0 && (out[k.toLowerCase()] = v);
  return out;
};
var redact2 = /* @__PURE__ */ dual(2, (self, key5) => {
  let out = {
    ...self
  }, modify3 = (key6) => {
    if (typeof key6 == "string") {
      let k = key6.toLowerCase();
      k in self && (out[k] = make17(self[k]));
    } else
      for (let name in self)
        name.search(key6) !== -1 && (out[name] = make17(self[name]));
  };
  if (Array.isArray(key5))
    for (let i = 0; i < key5.length; i++)
      modify3(key5[i]);
  else
    modify3(key5);
  return out;
}), isRedactedName = (name, patterns) => {
  let lowerName = name.toLowerCase();
  for (let i = 0; i < patterns.length; i++) {
    let pattern = patterns[i];
    if (typeof pattern == "string") {
      if (pattern.toLowerCase() === lowerName)
        return !0;
    } else if (name.search(pattern) !== -1)
      return !0;
  }
  return !1;
}, CurrentRedactedNames = /* @__PURE__ */ Reference("effect/Headers/CurrentRedactedNames", {
  defaultValue: () => ["authorization", "cookie", "set-cookie", "x-api-key"]
}), HeaderParseErrorTypeId = "~effect/http/Headers/HeaderParseError", HeaderParseErrorReason = class extends Error3 {
}, HeaderParseError = class _HeaderParseError extends (/* @__PURE__ */ TaggedError2("HeaderParseError")) {
  /**
   * Creates a header parse error from a reason tag and the rejected input.
   *
   * @stability unstable
   * @since 4.0.0
   */
  static fromReason(reason, input) {
    return new _HeaderParseError({
      reason: new HeaderParseErrorReason({
        _tag: reason,
        input
      })
    });
  }
  /**
   * Marks this value as a header parse error for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [HeaderParseErrorTypeId] = HeaderParseErrorTypeId;
  /**
   * Names the failed header and the rejected input.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get message() {
    return `${this.reason._tag}: ${JSON.stringify(this.reason.input)}`;
  }
};
var monthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"], httpDateFormats = [
  // Sun, 06 Nov 1994 08:49:37 GMT
  /^(?:mon|tue|wed|thu|fri|sat|sun), (?<day>\d{2}) (?<month>[a-z]{3}) (?<year>\d{4}) (?<hour>\d{2}):(?<minute>\d{2}):(?<second>\d{2}) gmt$/i,
  // Sunday, 06-Nov-94 08:49:37 GMT
  /^(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday), (?<day>\d{2})-(?<month>[a-z]{3})-(?<year>\d{2}) (?<hour>\d{2}):(?<minute>\d{2}):(?<second>\d{2}) gmt$/i,
  // Sun Nov  6 08:49:37 1994
  /^(?:mon|tue|wed|thu|fri|sat|sun) (?<month>[a-z]{3}) (?<day> \d|\d{2}) (?<hour>\d{2}):(?<minute>\d{2}):(?<second>\d{2}) (?<year>\d{4})$/i
], httpDateToMillis = (input) => {
  for (let format9 of httpDateFormats) {
    let groups = format9.exec(input)?.groups;
    if (groups === void 0) continue;
    let month = monthNames.indexOf(groups.month.toLowerCase()), hour = Number(groups.hour), minute = Number(groups.minute), second = Number(groups.second);
    if (month === -1 || hour > 23 || minute > 59 || second > 60)
      return;
    let year = Number(groups.year);
    groups.year.length === 2 && (year += year < 70 ? 2e3 : 1900);
    let day = Number(groups.day), date = /* @__PURE__ */ new Date(0);
    return date.setUTCFullYear(year, month, day), date.getUTCFullYear() !== year || date.getUTCMonth() !== month || date.getUTCDate() !== day ? void 0 : date.getTime() + ((hour * 60 + minute) * 60 + second) * 1e3;
  }
}, parseHttpDate = (input) => {
  let millis2 = httpDateToMillis(input.trim());
  return millis2 === void 0 ? fail2(HeaderParseError.fromReason("InvalidHttpDate", input)) : succeed2(makeUnsafe6(millis2));
}, formatHttpDate = (self) => toDateUtc2(self).toUTCString();
var retryAfterDateTime = (dateTime) => ({
  _tag: "DateTime",
  dateTime
}), wholeSeconds = /^\d+$/, nanosPerSecond = /* @__PURE__ */ BigInt(1e9), parseRetryAfter = (input) => {
  let trimmed = input.trim();
  if (wholeSeconds.test(trimmed)) {
    let seconds2 = Number(trimmed), duration2 = Number.isSafeInteger(seconds2 * 1e3) ? seconds(seconds2) : nanos(BigInt(trimmed) * nanosPerSecond);
    return succeed2({
      _tag: "Duration",
      duration: duration2
    });
  }
  let millis2 = httpDateToMillis(trimmed);
  return millis2 === void 0 ? fail2(HeaderParseError.fromReason("InvalidRetryAfter", input)) : succeed2(retryAfterDateTime(makeUnsafe6(millis2)));
}, formatRetryAfter = (self) => self._tag === "Duration" ? String((toNanosUnsafe(self.duration) + nanosPerSecond - BigInt(1)) / nanosPerSecond) : formatHttpDate(self.dateTime);

// ../../node_modules/effect/dist/http/internal/urlParams.js
var unwrap2 = (value3) => typeof value3 == "string" ? value3 : value2(value3);

// ../../node_modules/effect/dist/http/UrlParams.js
var TypeId24 = "~effect/http/UrlParams", isUrlParams = (u) => hasProperty(u, TypeId24), Proto7 = {
  ...PipeInspectableProto,
  [TypeId24]: TypeId24,
  [Symbol.iterator]() {
    return this.params[Symbol.iterator]();
  },
  [symbolRedactable](context3) {
    return {
      _id: "UrlParams",
      params: Object.fromEntries(redact3(this, get(context3, CurrentRedactedNames2)))
    };
  },
  toJSON() {
    return redact(this);
  },
  [symbol2](that) {
    return Equivalence7(this, that);
  },
  [symbol]() {
    return array(this.params.flat());
  }
}, make18 = (params2) => {
  let self = Object.create(Proto7);
  return self.params = params2, self;
}, fromInput4 = (input) => {
  if (isUrlParams(input))
    return input;
  let parsed = fromInputNested(input), out = [];
  for (let i = 0; i < parsed.length; i++)
    if (Array.isArray(parsed[i][0])) {
      let [keys3, value3] = parsed[i];
      out.push([`${keys3[0]}[${keys3.slice(1).join("][")}]`, value3]);
    } else
      out.push(parsed[i]);
  return make18(out);
}, fromInputNested = (input) => {
  let entries3 = typeof input[Symbol.iterator] == "function" ? fromIterable(input) : Object.entries(input), out = [];
  for (let [key5, value3] of entries3)
    if (Array.isArray(value3))
      for (let i = 0; i < value3.length; i++)
        value3[i] !== void 0 && out.push([key5, coerce(value3[i])]);
    else if (value3 !== null && typeof value3 == "object" && !isRedacted(value3)) {
      let nested = fromInputNested(value3);
      for (let [k, v] of nested)
        out.push([[key5, ...typeof k == "string" ? [k] : k], v]);
    } else value3 !== void 0 && out.push([key5, coerce(value3)]);
  return out;
}, coerce = (value3) => isRedacted(value3) ? value3 : String(value3), Equivalence7 = /* @__PURE__ */ make3((a, b) => arrayEquivalence(a.params, b.params)), arrayEquivalence = /* @__PURE__ */ makeEquivalence3(/* @__PURE__ */ makeEquivalence([/* @__PURE__ */ strictEqual(), /* @__PURE__ */ asEquivalence()]));
var getFirst = /* @__PURE__ */ dual(2, (self, key5) => findFirst2(self.params, ([k]) => k === key5).pipe(map(([, value3]) => unwrap2(value3))));
var toRecord2 = (self) => {
  let out = {};
  for (let [k, v] of self.params) {
    let value3 = unwrap2(v);
    if (!Object.hasOwn(out, k))
      assignProperty(out, k, value3);
    else {
      let current = out[k];
      typeof current == "string" ? assignProperty(out, k, [current, value3]) : current.push(value3);
    }
  }
  return out;
}, toReadonlyRecord = toRecord2, redact3 = /* @__PURE__ */ dual(2, (self, key5) => {
  let patterns = Array.isArray(key5) ? key5 : [key5];
  return self.params.map(([name, value3]) => [name, typeof value3 == "string" && isRedactedName2(name, patterns) ? make17(value3) : value3]);
}), isRedactedName2 = isRedactedName;
var CurrentRedactedNames2 = /* @__PURE__ */ Reference("effect/http/UrlParams/CurrentRedactedNames", {
  defaultValue: () => ["X-Amz-Signature", "X-Amz-Credential", "X-Amz-Security-Token", "AWSAccessKeyId", "Signature", "sig", "X-Goog-Signature"]
});

// ../../node_modules/effect/dist/internal/graph.js
var TypeId25 = "~effect/Graph", isGraph = (u) => hasProperty(u, TypeId25), toImpl = (graph) => graph;
var edgeEquals = (type, self, that) => (type === "directed" ? self.source === that.source && self.target === that.target : self.source === that.source && self.target === that.target || self.source === that.target && self.target === that.source) && equals(self.data, that.data), edgeHash = (type, edge) => type === "directed" ? hash(edge) : optimize(combine(hash(edge.data), endpointsHash(edge.source, edge.target))), endpointsHash = (source, target) => combine(0, hash(source)) + combine(0, hash(target)), graphSeed = /* @__PURE__ */ string("Graph"), ProtoGraph = {
  [TypeId25]: {
    _N: (_) => _,
    _E: (_) => _
  },
  [Symbol.iterator]() {
    return this.nodes[Symbol.iterator]();
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  [symbol2](that) {
    if (hasProperty(that, TypeId25)) {
      let thatImpl = toImpl(that);
      if (this.nodes.size !== thatImpl.nodes.size || this.edges.size !== thatImpl.edges.size || this.type !== thatImpl.type)
        return !1;
      for (let [nodeIndex, nodeData] of this.nodes)
        if (!thatImpl.nodes.has(nodeIndex) || !equals(nodeData, thatImpl.nodes.get(nodeIndex)))
          return !1;
      for (let [edgeIndex, edgeData] of this.edges) {
        let otherEdge = thatImpl.edges.get(edgeIndex);
        if (otherEdge === void 0 || !edgeEquals(this.type, edgeData, otherEdge))
          return !1;
      }
      return !0;
    }
    return !1;
  },
  [symbol]() {
    let hash2 = graphSeed;
    hash2 = hash2 ^ string(this.type), hash2 = hash2 ^ number(this.nodes.size), hash2 = hash2 ^ number(this.edges.size);
    for (let [nodeIndex, nodeData] of this.nodes)
      hash2 ^= combine(hash(nodeIndex), hash(nodeData));
    for (let [edgeIndex, edgeData] of this.edges)
      hash2 ^= combine(hash(edgeIndex), edgeHash(this.type, edgeData));
    return optimize(hash2);
  },
  toJSON() {
    return {
      _id: "Graph",
      nodeCount: this.nodes.size,
      edgeCount: this.edges.size,
      type: this.type
    };
  },
  toString() {
    return `Graph(${this.type}, ${this.nodes.size}, ${this.edges.size})`;
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, make19 = (type, mutable3) => {
  let graph = Object.create(ProtoGraph);
  return graph.type = type, graph.mutable = mutable3, graph.transforming = !1, graph.nodes = /* @__PURE__ */ new Map(), graph.edges = /* @__PURE__ */ new Map(), graph.adjacency = /* @__PURE__ */ new Map(), graph.reverseAdjacency = /* @__PURE__ */ new Map(), graph.nextNodeIndex = 0, graph.nextEdgeIndex = 0, graph.acyclic = some2(!0), graph;
};
var snapshot = (graph) => {
  let impl = toImpl(graph);
  return {
    type: graph.type,
    nodes: Array.from(impl.nodes, ([index2, data]) => ({
      index: index2,
      data
    })).sort((a, b) => a.index - b.index),
    edges: Array.from(impl.edges, ([index2, edge]) => ({
      index: index2,
      source: edge.source,
      target: edge.target,
      data: edge.data
    })).sort((a, b) => a.index - b.index)
  };
}, hydrate = (snapshot2) => {
  let graph = make19(snapshot2.type, !1);
  for (let node of snapshot2.nodes)
    graph.nodes.set(node.index, node.data), graph.adjacency.set(node.index, []), graph.reverseAdjacency.set(node.index, []);
  for (let edge of snapshot2.edges)
    graph.edges.set(edge.index, {
      source: edge.source,
      target: edge.target,
      data: edge.data
    }), graph.adjacency.get(edge.source).push(edge.index), graph.reverseAdjacency.get(edge.target).push(edge.index), snapshot2.type === "undirected" && (graph.adjacency.get(edge.target).push(edge.index), graph.reverseAdjacency.get(edge.source).push(edge.index));
  return graph.nextNodeIndex = snapshot2.nodes.length === 0 ? 0 : snapshot2.nodes[snapshot2.nodes.length - 1].index + 1, graph.nextEdgeIndex = snapshot2.edges.length === 0 ? 0 : snapshot2.edges[snapshot2.edges.length - 1].index + 1, graph.acyclic = none2(), graph;
};

// ../../node_modules/effect/dist/internal/schema/annotations.js
function resolve(ast) {
  return ast.checks ? ast.checks[ast.checks.length - 1].annotations : ast.annotations;
}
function resolveAt(key5) {
  return (ast) => resolve(ast)?.[key5];
}
var STRUCTURAL_ANNOTATION_KEY = "~structural", IDENTIFIER_FALLBACK_KEY = "~identifier", SENTINELS_ANNOTATION_KEY = "~sentinels", CONSTRUCTOR_ANNOTATION_KEY = "~constructor", jsonSchemaAnnotationKeys = ["title", "description", "default", "examples", "readOnly", "writeOnly", "format", "contentEncoding", "contentMediaType", "contentSchema"], resolveIdentifier = /* @__PURE__ */ resolveAt("identifier"), resolveIdentifierFallback = /* @__PURE__ */ resolveAt(IDENTIFIER_FALLBACK_KEY), resolveTitle = /* @__PURE__ */ resolveAt("title");
var getExpected = /* @__PURE__ */ memoize((ast) => {
  let identifier2 = resolve(ast)?.identifier;
  return typeof identifier2 == "string" ? identifier2 : ast.getExpected(getExpected);
}), annotationExcludedKeys = /* @__PURE__ */ new Set([SENTINELS_ANNOTATION_KEY, STRUCTURAL_ANNOTATION_KEY, "representation", "arbitraryConstraint", "toJsonSchema", "toCode", "toEquivalence", "toFormatter", "toCodec", "toCodecJson", "toCodecStringTree", "toCodecIso", "toCodecArbitrary"]);

// ../../node_modules/effect/dist/internal/schema/parser.js
var missing = /* @__PURE__ */ Symbol();
var succeed7 = succeed4, missingExit = /* @__PURE__ */ succeed7(missing), sameExit = /* @__PURE__ */ succeed7(missing), toOption = (value3) => value3 === missing ? none2() : some2(value3), fromOptionExit = (option3) => option3._tag === "None" ? missingExit : succeed7(option3.value);

// ../../node_modules/effect/dist/SchemaIssue.js
var TypeId26 = "~effect/SchemaIssue/Issue";
function isIssue(u) {
  return hasProperty(u, TypeId26) && u[TypeId26] === TypeId26;
}
function hasInput(issue) {
  return Object.hasOwn(issue, "input");
}
var IssueNodeImpl = class {
  [TypeId26] = TypeId26;
  constructor(input, options) {
    options?.reportInput === !0 && input !== missing && (this.input = input);
  }
}, Filter = class extends IssueNodeImpl {
  _tag = "Filter";
  /**
   * The filter that failed.
   */
  filter;
  /**
   * The issue that occurred.
   */
  issue;
  constructor(filter8, issue, input, options) {
    super(input, options), this.filter = filter8, this.issue = issue;
  }
}, Encoding = class extends IssueNodeImpl {
  _tag = "Encoding";
  /**
   * The schema that caused the issue.
   */
  ast;
  /**
   * The issue that occurred.
   */
  issue;
  constructor(ast, issue, input, options) {
    super(input, options), this.ast = ast, this.issue = issue;
  }
}, Pointer = class extends IssueNodeImpl {
  _tag = "Pointer";
  /**
   * The path to the location in the input that caused the issue.
   */
  path;
  /**
   * The issue that occurred.
   */
  issue;
  constructor(path, issue) {
    super(), this.path = path, this.issue = issue;
  }
}, MissingKey = class extends IssueNodeImpl {
  _tag = "MissingKey";
  /**
   * The metadata for the issue.
   */
  annotations;
  constructor(annotations) {
    super(), this.annotations = annotations;
  }
}, UnexpectedKey = class extends IssueNodeImpl {
  _tag = "UnexpectedKey";
  /**
   * The schema that caused the issue.
   */
  ast;
  constructor(ast, input, options) {
    super(input, options), this.ast = ast;
  }
}, Composite = class extends IssueNodeImpl {
  _tag = "Composite";
  /**
   * The schema that caused the issue.
   */
  ast;
  /**
   * The issues that occurred.
   */
  issues;
  constructor(ast, issues, input, options) {
    super(input, options), this.ast = ast, this.issues = issues;
  }
}, InvalidType = class extends IssueNodeImpl {
  _tag = "InvalidType";
  /**
   * The schema that caused the issue.
   */
  ast;
  constructor(ast, input, options) {
    super(input, options), this.ast = ast;
  }
}, InvalidValue = class extends IssueNodeImpl {
  _tag = "InvalidValue";
  /**
   * The metadata for the issue.
   */
  annotations;
  constructor(annotations, input, options) {
    super(input, options), this.annotations = annotations;
  }
};
function makeCompositeAtKey(compositeAst, pointerKey, pointerIssue, compositeInput, parseOptions) {
  return new Composite(compositeAst, [new Pointer([pointerKey], pointerIssue)], compositeInput, parseOptions);
}
var Forbidden = class extends IssueNodeImpl {
  _tag = "Forbidden";
  /**
   * The metadata for the issue.
   */
  annotations;
  constructor(annotations, input, options) {
    super(input, options), this.annotations = annotations;
  }
}, AnyOf = class extends IssueNodeImpl {
  _tag = "AnyOf";
  /**
   * The schema that caused the issue.
   */
  ast;
  /**
   * The issues that occurred.
   */
  issues;
  constructor(ast, issues, input, options) {
    super(input, options), this.ast = ast, this.issues = issues;
  }
}, OneOf = class extends IssueNodeImpl {
  _tag = "OneOf";
  /**
   * The schema that caused the issue.
   */
  ast;
  /**
   * The schemas that were successful.
   */
  successes;
  constructor(ast, successes, input, options) {
    super(input, options), this.ast = ast, this.successes = successes;
  }
};
function makeFilterIssue(entry, input, options) {
  if (isIssue(entry))
    return entry;
  if (typeof entry == "string")
    return new InvalidValue({
      message: entry
    }, input, options);
  let inner = typeof entry.issue == "string" ? new InvalidValue({
    message: entry.issue
  }, input, options) : entry.issue;
  return new Pointer(entry.path, inner);
}
function makeSingle(out, input, options) {
  if (out !== void 0)
    return typeof out == "boolean" ? out ? void 0 : new InvalidValue(void 0, input, options) : makeFilterIssue(out, input, options);
}
function normalizeFilterOutput(ast, out, input, options) {
  return Array.isArray(out) ? isReadonlyArrayNonEmpty(out) ? out.length === 1 ? makeFilterIssue(out[0], input, options) : new Composite(ast, map4(out, (entry) => makeFilterIssue(entry, input, options)), input, options) : void 0 : makeSingle(out, input, options);
}
var defaultLeafHook = (issue) => {
  let message = findMessage(issue);
  if (message !== void 0) return message;
  switch (issue._tag) {
    case "InvalidType":
      return getExpectedMessage(getExpected(issue.ast), issue);
    case "InvalidValue": {
      let expected = findExpected(issue);
      if (expected !== void 0) return getExpectedMessage(expected, issue);
      let input = formatInput(issue);
      return input === void 0 ? "Expected a valid value" : `Invalid data ${input}`;
    }
    case "MissingKey":
      return "Missing key";
    case "UnexpectedKey": {
      let input = formatInput(issue);
      return input === void 0 ? "Expected no excess property" : `Unexpected key with value ${input}`;
    }
    case "Forbidden":
      return "Forbidden operation";
    case "OneOf": {
      let input = formatInput(issue);
      return input === void 0 ? "Expected exactly one member to match" : `Expected exactly one member to match the input ${input}`;
    }
  }
}, defaultCheckHook = (issue) => findMessage(issue) ?? findMessage(issue.issue);
function makeFormatterStandardSchemaV1(options) {
  return (issue) => ({
    issues: toDefaultIssues(issue, [], options?.leafHook ?? defaultLeafHook, options?.checkHook ?? defaultCheckHook)
  });
}
function formatInput(issue) {
  return hasInput(issue) ? format(issue.input) : void 0;
}
function findExpected(issue) {
  let expected = issue.annotations?.expected;
  return typeof expected == "string" ? expected : void 0;
}
function getExpectedMessage(expected, issue) {
  let input = formatInput(issue);
  return input === void 0 ? `Expected ${expected}` : `Expected ${expected}, got ${input}`;
}
function getFilterMessage(issue, checkHook) {
  let message = checkHook(issue);
  if (message !== void 0 || issue.issue._tag !== "InvalidValue") return message;
  let expected = findExpected(issue.issue);
  return expected === void 0 ? getExpectedMessage(formatCheck(issue.filter), issue) : getExpectedMessage(expected, issue.issue);
}
function toDefaultIssues(issue, path, leafHook, checkHook, messageOverride) {
  switch (issue._tag) {
    case "Filter":
      return toDefaultIssues(issue.issue, path, leafHook, checkHook, messageOverride ?? getFilterMessage(issue, checkHook));
    case "Encoding":
      return toDefaultIssues(issue.issue, path, leafHook, checkHook, messageOverride);
    case "Pointer":
      return toDefaultIssues(issue.issue, [...path, ...issue.path], leafHook, checkHook, messageOverride);
    case "Composite":
    case "AnyOf":
      return issue._tag === "Composite" || issue.issues.length > 0 ? issue.issues.flatMap((issue2) => toDefaultIssues(issue2, path, leafHook, checkHook, messageOverride)) : [{
        path,
        message: messageOverride ?? findMessage(issue) ?? getExpectedMessage(getExpected(issue.ast), issue)
      }];
    default:
      return [{
        path,
        message: messageOverride ?? leafHook(issue)
      }];
  }
}
function formatCheck(check2) {
  let expected = check2.annotations?.expected;
  if (typeof expected == "string") return expected;
  switch (check2._tag) {
    case "Filter":
      return "<filter>";
    case "FilterGroup":
      return check2.checks.map((check3) => formatCheck(check3)).join(" & ");
  }
}
function makeFormatterDefault() {
  return (issue) => formatIssue(issue, "");
}
var defaultFormatter = /* @__PURE__ */ makeFormatterDefault();
function formatIssue(issue, path, messageOverride) {
  let message;
  switch (issue._tag) {
    case "Filter":
      return formatIssue(issue.issue, path, messageOverride ?? getFilterMessage(issue, defaultCheckHook));
    case "Encoding":
      return formatIssue(issue.issue, path, messageOverride);
    case "Pointer":
      return formatIssue(issue.issue, path + formatPath(issue.path), messageOverride);
    case "Composite":
    case "AnyOf": {
      if (issue._tag === "Composite" || issue.issues.length > 0)
        return issue.issues.map((issue2) => formatIssue(issue2, path, messageOverride)).join(`
`);
      message = messageOverride ?? findMessage(issue) ?? getExpectedMessage(getExpected(issue.ast), issue);
      break;
    }
    default:
      message = messageOverride ?? defaultLeafHook(issue);
      break;
  }
  return path ? `${message}
  at ${path}` : message;
}
function findMessage(issue) {
  if (issue._tag === "Pointer" || issue._tag === "Composite") return;
  if (issue._tag === "Encoding") return findMessage(issue.issue);
  let message = (issue._tag === "Filter" ? issue.filter.annotations : "annotations" in issue ? issue.annotations : issue.ast.annotations)?.[issue._tag === "MissingKey" ? "messageMissingKey" : issue._tag === "UnexpectedKey" ? "messageUnexpectedKey" : "message"];
  if (typeof message == "string") return message;
}

// ../../node_modules/effect/dist/internal/schema/cause.js
function getSchemaIssue(cause) {
  let issue;
  for (let reason of cause.reasons) {
    if (!isFailReason2(reason) || !isIssue(reason.error))
      return;
    issue ??= reason.error;
  }
  return issue;
}
function getSchemaIssueOrThrow(cause, message) {
  let issue = getSchemaIssue(cause);
  if (issue === void 0)
    throw new Error(message, {
      cause
    });
  return issue;
}

// ../../node_modules/effect/dist/SchemaGetter.js
var makeGetter = (fields) => Object.assign(Object.create(Prototype), fields);
function fail9(f) {
  return transformOptionalEffect((oe, options) => fail5(f(oe, options)));
}
function forbidden(message) {
  return fail9((oe, options) => {
    let annotations = {
      message: message(oe)
    };
    return isSome2(oe) ? new Forbidden(annotations, oe.value, options) : new Forbidden(annotations);
  });
}
var forbiddenEncoding = /* @__PURE__ */ forbidden(() => "Encoding is not supported"), passthrough_ = /* @__PURE__ */ makeGetter({
  _tag: "Passthrough"
});
function passthrough2() {
  return passthrough_;
}
function transform(f) {
  return makeGetter({
    _tag: "Transform",
    transform: f
  });
}
function transformEffect(f) {
  return makeGetter({
    _tag: "TransformEffect",
    transform: f
  });
}
function transformOptional(f) {
  return makeGetter({
    _tag: "TransformOptional",
    transform: f
  });
}
function transformOptionalEffect(f) {
  return makeGetter({
    _tag: "TransformOptionalEffect",
    transform: f
  });
}
function omit2() {
  return transformOptional(() => none2());
}
function withDefault(defaultValue) {
  return transformOptionalEffect((o) => {
    let filtered = filter(o, isNotUndefined);
    return isSome2(filtered) ? succeed6(filtered) : mapEager2(defaultValue, some2);
  });
}
function String4() {
  return transform(globalThis.String);
}
function Number4() {
  return transform(globalThis.Number);
}
function BigInt4() {
  return transformEffect((input, options) => {
    try {
      return succeed6(globalThis.BigInt(input));
    } catch {
      return fail5(new InvalidValue({
        expected: "a value that can be converted to a bigint"
      }, input, options));
    }
  });
}
function Date3() {
  return transform((u) => new globalThis.Date(u));
}
function trim2() {
  return transform(trim);
}
function parseJson(options) {
  return transformEffect((input, parseOptions) => try_3({
    try: () => JSON.parse(input, options?.reviver),
    catch: () => new InvalidValue({
      expected: "a valid JSON string"
    }, input, parseOptions)
  }));
}
function stringifyJson(options) {
  return transformEffect((input, parseOptions) => try_3({
    try: () => {
      let output = JSON.stringify(input, options?.replacer, options?.space);
      if (output === void 0)
        throw new TypeError("Value cannot be represented as JSON");
      return output;
    },
    catch: () => new InvalidValue({
      expected: "a JSON-serializable value"
    }, input, parseOptions)
  }));
}
function encodeBase64() {
  return transform(encode2);
}
function encodeBase64Url(options) {
  return transform(options?.padding ? encodePadded : encode3);
}
function encodeHex() {
  return transform(encode);
}
function decodeBase64() {
  return transformEffect((input, options) => mapErrorEager2(fromResult2(decode2(input)), () => new InvalidValue({
    expected: "a valid Base64 string"
  }, input, options)));
}
function decodeBase64String() {
  return transformEffect((input, options) => match2(decodeString2(input), {
    onFailure: () => fail5(new InvalidValue({
      expected: "a valid Base64 string"
    }, input, options)),
    onSuccess: succeed6
  }));
}
function decodeBase64Url() {
  return transformEffect((input, options) => match2(decode3(input), {
    onFailure: () => fail5(new InvalidValue({
      expected: "a valid Base64Url string"
    }, input, options)),
    onSuccess: succeed6
  }));
}
function decodeBase64UrlString() {
  return transformEffect((input, options) => match2(decodeString3(input), {
    onFailure: () => fail5(new InvalidValue({
      expected: "a valid Base64Url string"
    }, input, options)),
    onSuccess: succeed6
  }));
}
function decodeHex() {
  return transformEffect((input, options) => match2(decode(input), {
    onFailure: () => fail5(new InvalidValue({
      expected: "a valid hexadecimal string"
    }, input, options)),
    onSuccess: succeed6
  }));
}
function decodeHexString() {
  return transformEffect((input, options) => match2(decodeString(input), {
    onFailure: () => fail5(new InvalidValue({
      expected: "a valid hexadecimal string"
    }, input, options)),
    onSuccess: succeed6
  }));
}
function encodeUriComponent() {
  return transform(encodeURIComponent);
}
function decodeUriComponent() {
  return transformEffect((input, options) => {
    try {
      return succeed6(globalThis.decodeURIComponent(input));
    } catch {
      return fail5(new InvalidValue({
        expected: "a valid URI component"
      }, input, options));
    }
  });
}
function decodeFormData() {
  return transform((input) => makeTreeRecord(Array.from(input.entries())));
}
var collectFormDataEntries = /* @__PURE__ */ collectBracketPathEntries((value3) => typeof value3 == "string" || typeof Blob < "u" && value3 instanceof Blob);
function encodeFormData() {
  return transform((input) => {
    let out = new FormData();
    return typeof input == "object" && input !== null && collectFormDataEntries(input).forEach(([key5, value3]) => {
      out.append(key5, value3);
    }), out;
  });
}
function decodeURLSearchParams() {
  return transform((input) => makeTreeRecord(Array.from(input.entries())));
}
var collectURLSearchParamsEntries = /* @__PURE__ */ collectBracketPathEntries(isString);
function encodeURLSearchParams() {
  return transform((input) => typeof input == "object" && input !== null ? new URLSearchParams(collectURLSearchParamsEntries(input)) : new URLSearchParams());
}
function bracketPathToTokens(bracketPath) {
  if (bracketPath === "")
    return [""];
  let replaced = bracketPath.replace(/\[([^\]\r\n\u2028\u2029]*)(\])?/g, (match7, content, closing) => closing ? `.${content}` : match7), parts2 = replaced.split("."), start = replaced.startsWith(".") ? 1 : 0;
  return parts2.slice(start).map((part) => isCanonicalArrayIndex(part) ? globalThis.Number(part) : part);
}
var MAX_ARRAY_HOLES = 20;
function makeTreeRecord(bracketPathEntries) {
  let out = {}, containers = /* @__PURE__ */ new WeakSet(), duplicates = /* @__PURE__ */ new WeakSet(), indexed = /* @__PURE__ */ new Map();
  bracketPathEntries.forEach(([key5, value3]) => {
    let tokens = bracketPathToTokens(key5), cur = out;
    for (let i = 0; i < tokens.length; i++) {
      let state = indexed.get(cur), token = tokens[i] === "" && state !== void 0 ? state.length : tokens[i];
      state !== void 0 && typeof token == "number" && (state.length = Math.max(state.length, token + 1));
      let hasOwn = Object.hasOwn(cur, token), current = hasOwn ? cur[token] : void 0;
      if (i === tokens.length - 1) {
        let currentState = indexed.get(current);
        if (currentState !== void 0)
          assignProperty(current, currentState.length++, value3);
        else if (duplicates.has(current))
          current.push(value3);
        else if (hasOwn) {
          let values3 = [current, value3];
          duplicates.add(values3), assignProperty(cur, token, values3);
        } else
          assignProperty(cur, token, value3);
      } else {
        let next2 = tokens[i + 1], shouldBeArray = typeof next2 == "number" || next2 === "";
        if (containers.has(current) && indexed.has(current) === shouldBeArray)
          cur = current;
        else {
          let container = {};
          containers.add(container), shouldBeArray && indexed.set(container, {
            parent: cur,
            key: token,
            length: 0
          }), assignProperty(cur, token, container), cur = container;
        }
      }
    }
  });
  for (let [builder, {
    key: key5,
    length: length2,
    parent
  }] of Array.from(indexed).reverse())
    parent[key5] === builder && length2 - Object.keys(builder).length <= MAX_ARRAY_HOLES && assignProperty(parent, key5, Object.assign(new Array(length2), builder));
  return out;
}
function collectBracketPathEntries(isLeaf) {
  return (input) => {
    let bracketPathEntries = [];
    function append2(key5, value3) {
      if (isLeaf(value3))
        bracketPathEntries.push([key5, value3]);
      else if (Array.isArray(value3))
        value3.every(isLeaf) ? value3.forEach((v) => {
          bracketPathEntries.push([key5, v]);
        }) : value3.forEach((v, i) => {
          append2(`${key5}[${i}]`, v);
        });
      else if (typeof value3 == "object" && value3 !== null)
        for (let [k, v] of Object.entries(value3))
          append2(`${key5}[${k}]`, v);
    }
    for (let [key5, value3] of Object.entries(input))
      append2(key5, value3);
    return bracketPathEntries;
  };
}

// ../../node_modules/effect/dist/internal/schema/content.js
var ContentTypeId = /* @__PURE__ */ Symbol.for("~effect/Schema/content");
function setContent(operation, content) {
  return Object.defineProperty(operation, ContentTypeId, {
    value: content
  }), operation;
}
function getContent(operation) {
  return operation[ContentTypeId];
}

// ../../node_modules/effect/dist/SchemaTransformation.js
var Middleware = class extends Class {
  _tag = "Middleware";
  decode;
  encode;
  constructor(decode5, encode7) {
    super(), this.decode = decode5, this.encode = encode7;
  }
  flip() {
    return new Middleware(this.encode, this.decode);
  }
}, TypeId27 = "~effect/SchemaTransformation/Transformation", Transformation = class extends Class {
  [TypeId27] = TypeId27;
  _tag = "Transformation";
  decode;
  encode;
  constructor(decode5, encode7) {
    super(), this.decode = decode5, this.encode = encode7;
  }
  flip() {
    return new Transformation(this.encode, this.decode);
  }
};
function isTransformation(u) {
  return hasProperty(u, TypeId27) && u[TypeId27] === TypeId27;
}
var makeTransformation = (options) => isTransformation(options) ? options : new Transformation(options.decode, options.encode);
function transformEffect2(options) {
  return new Transformation(transformEffect(options.decode), transformEffect(options.encode));
}
function transform2(options) {
  return new Transformation(transform(options.decode), transform(options.encode));
}
function transformOptional2(options) {
  return new Transformation(transformOptional(options.decode), transformOptional(options.encode));
}
function trim3() {
  return new Transformation(trim2(), passthrough2());
}
var passthrough_2 = /* @__PURE__ */ new Transformation(/* @__PURE__ */ passthrough2(), /* @__PURE__ */ passthrough2());
function passthrough3() {
  return passthrough_2;
}
var numberFromString = /* @__PURE__ */ new Transformation(/* @__PURE__ */ Number4(), /* @__PURE__ */ String4()), bigintFromString = /* @__PURE__ */ new Transformation(/* @__PURE__ */ BigInt4(), /* @__PURE__ */ String4()), dateFromString = /* @__PURE__ */ new Transformation(/* @__PURE__ */ Date3(), /* @__PURE__ */ transform(formatDate)), dateFromMillis = /* @__PURE__ */ new Transformation(/* @__PURE__ */ Date3(), /* @__PURE__ */ transform((date) => date.getTime()));
var byteSizeFromString = /* @__PURE__ */ transformEffect2({
  decode: (input, options) => match(fromString2(input), {
    onNone: () => fail5(new InvalidValue({
      expected: "a valid ByteSize string"
    }, input, options)),
    onSome: succeed6
  }),
  encode: (byteSize) => succeed6(`${byteSize} ${byteSize === BigInt(1) ? "byte" : "bytes"}`)
}), byteSizeFromBigInt = /* @__PURE__ */ transformEffect2({
  decode: (input, options) => match(fromInput2(input), {
    onNone: () => fail5(new InvalidValue({
      expected: "a non-negative bigint byte count"
    }, input, options)),
    onSome: succeed6
  }),
  encode: (byteSize) => succeed6(toBigInt(byteSize))
}), byteSizeFromNumber = /* @__PURE__ */ transformEffect2({
  decode: (input, options) => match(fromInput2(input), {
    onNone: () => fail5(new InvalidValue({
      expected: "a non-negative safe-integer byte count"
    }, input, options)),
    onSome: succeed6
  }),
  encode: (byteSize, options) => match(toNumber2(byteSize), {
    onNone: () => fail5(new InvalidValue({
      expected: "a ByteSize representable as a safe integer"
    }, byteSize, options)),
    onSome: succeed6
  })
}), isJsonError = (input) => isObject(input) && typeof input.message == "string", decodeJsonError = (input) => {
  let err = Object.hasOwn(input, "cause") ? new Error(input.message, {
    cause: decodeDefect(input.cause)
  }) : new Error(input.message);
  return typeof input.name == "string" && input.name !== "Error" && (err.name = input.name), typeof input.stack == "string" && (err.stack = input.stack), err;
}, encodeUnknownAsJson = (input) => {
  try {
    let json = formatJson(input);
    return json === void 0 ? format(input) : JSON.parse(json);
  } catch {
    return format(input);
  }
}, encodeJsonError = (input, options, encodeDefect) => {
  let encoded = {
    name: input.name,
    message: typeof input.message == "string" ? input.message : ""
  };
  return options?.includeStack && typeof input.stack == "string" && (encoded.stack = input.stack), !options?.excludeCause && input.cause !== void 0 && (encoded.cause = encodeDefect(input.cause)), encoded;
}, makeEncodeDefect = (options) => {
  let seen = /* @__PURE__ */ new WeakSet(), encode7 = (input) => {
    if (isError(input)) {
      if (seen.has(input))
        return "[Circular]";
      seen.add(input);
      let encoded = encodeJsonError(input, options, encode7);
      return seen.delete(input), encoded;
    }
    return encodeUnknownAsJson(input);
  };
  return encode7;
}, decodeDefect = (input) => isJsonError(input) ? decodeJsonError(input) : input, errorFromJsonError = (options) => transform2({
  decode: decodeJsonError,
  encode: (input) => makeEncodeDefect(options)(input)
}), defectFromJson = (options) => transform2({
  decode: decodeDefect,
  encode: makeEncodeDefect(options)
});
function optionFromNullOr() {
  return transform2({
    decode: fromNullOr,
    encode: getOrNull
  });
}
function optionFromUndefinedOr() {
  return transform2({
    decode: fromUndefinedOr,
    encode: getOrUndefined
  });
}
function optionFromNullishOr(options) {
  return transform2({
    decode: fromNullishOr,
    encode: options?.onNoneEncoding === null ? getOrNull : getOrUndefined
  });
}
function optionFromOptionalKey() {
  return transformOptional2({
    decode: some2,
    encode: flatten
  });
}
function optionFromOptional() {
  return transformOptional2({
    decode: (ot) => ot.pipe(filter(isNotUndefined), some2),
    encode: flatten
  });
}
var urlFromString = /* @__PURE__ */ transformEffect2({
  decode: (s, options) => URL.canParse(s) ? succeed6(new URL(s)) : fail5(new InvalidValue({
    expected: "a valid URL string"
  }, s, options)),
  encode: (url) => succeed6(url.href)
});
var uint8ArrayFromBase64String = /* @__PURE__ */ new Transformation(/* @__PURE__ */ decodeBase64(), /* @__PURE__ */ encodeBase64()), stringFromBase64String = /* @__PURE__ */ new Transformation(/* @__PURE__ */ decodeBase64String(), /* @__PURE__ */ encodeBase64()), stringFromBase64UrlString = /* @__PURE__ */ new Transformation(/* @__PURE__ */ decodeBase64UrlString(), /* @__PURE__ */ encodeBase64Url()), stringFromHexString = /* @__PURE__ */ new Transformation(/* @__PURE__ */ decodeHexString(), /* @__PURE__ */ encodeHex()), stringFromUriComponent = /* @__PURE__ */ new Transformation(/* @__PURE__ */ decodeUriComponent(), /* @__PURE__ */ encodeUriComponent());
function fromJsonString(options) {
  return new Transformation(parseJson(options ?? {}), setContent(stringifyJson(options), {
    mediaType: "application/json",
    preserveSchema: options?.reviver === void 0 && options?.replacer === void 0
  }));
}
var fromFormData = /* @__PURE__ */ new Transformation(/* @__PURE__ */ decodeFormData(), /* @__PURE__ */ encodeFormData()), fromURLSearchParams = /* @__PURE__ */ new Transformation(/* @__PURE__ */ decodeURLSearchParams(), /* @__PURE__ */ encodeURLSearchParams());

// ../../node_modules/effect/dist/SchemaAST.js
function makeGuard(tag2) {
  return (ast) => ast._tag === tag2;
}
var isDeclaration = /* @__PURE__ */ makeGuard("Declaration");
var isNever2 = /* @__PURE__ */ makeGuard("Never");
var isLiteral = /* @__PURE__ */ makeGuard("Literal"), isUniqueSymbol = /* @__PURE__ */ makeGuard("UniqueSymbol");
var isArrays = /* @__PURE__ */ makeGuard("Arrays"), isObjects = /* @__PURE__ */ makeGuard("Objects"), isUnion = /* @__PURE__ */ makeGuard("Union"), isSuspend = /* @__PURE__ */ makeGuard("Suspend"), Link = class {
  to;
  transformation;
  constructor(to, transformation) {
    this.to = to, this.transformation = transformation;
  }
}, defaultParseOptions = {}, Context = class {
  isOptional;
  isMutable;
  /** Used for constructor default values (e.g. `withConstructorDefault` API) */
  constructorDefault;
  annotations;
  constructor(isOptional2, isMutable2, constructorDefault = void 0, annotations = void 0) {
    this.isOptional = isOptional2, this.isMutable = isMutable2, this.constructorDefault = constructorDefault, this.annotations = annotations;
  }
}, TypeId28 = "~effect/Schema", ASTNodeImpl = class {
  [TypeId28] = TypeId28;
  annotations;
  checks;
  encoding;
  context;
  constructor(annotations = void 0, checks = void 0, encoding = void 0, context3 = void 0) {
    this.annotations = annotations, this.checks = checks, this.encoding = encoding, this.context = context3;
  }
  toString() {
    return `<${this._tag}>`;
  }
}, Declaration = class extends ASTNodeImpl {
  _tag = "Declaration";
  typeParameters;
  run;
  encodingChecks;
  /**
   * Parser factory {@link flip} swaps in, so a declaration can behave
   * differently when encoding. `undefined` reuses `run`.
   */
  encodingRun;
  constructor(typeParameters, run4, annotations, checks, encoding, context3, encodingChecks, encodingRun) {
    super(annotations, checks, encoding, context3), this.typeParameters = typeParameters, this.run = run4, this.encodingChecks = encodingChecks, this.encodingRun = encodingRun;
  }
  /** @internal */
  getParser() {
    let run4;
    return (input, options) => {
      if (input === missing) return missingExit;
      run4 ??= this.run(this.typeParameters);
      try {
        return run4(input, this, options);
      } catch (error) {
        return die3(error);
      }
    };
  }
  _rebuild(recur2, checks, encodingChecks, run4, encodingRun) {
    let tps = mapOrSame(this.typeParameters, recur2);
    return tps === this.typeParameters && checks === this.checks && encodingChecks === this.encodingChecks && run4 === this.run && encodingRun === this.encodingRun ? this : new Declaration(tps, run4, this.annotations, checks, void 0, this.context, encodingChecks, encodingRun);
  }
  /** @internal */
  recur(recur2) {
    return this._rebuild(recur2, this.checks, this.encodingChecks, this.run, this.encodingRun);
  }
  /** @internal */
  flip(recur2) {
    return this._rebuild(recur2, this.encodingChecks, this.checks, this.encodingRun ?? this.run, this.run);
  }
  /** @internal */
  getExpected() {
    let expected = this.annotations?.expected;
    return typeof expected == "string" ? expected : "<Declaration>";
  }
}, Null = class extends ASTNodeImpl {
  _tag = "Null";
  /** @internal */
  getParser() {
    return fromConst(this, null);
  }
  /** @internal */
  getExpected() {
    return "null";
  }
}, null_ = /* @__PURE__ */ new Null();
var Undefined = class extends ASTNodeImpl {
  _tag = "Undefined";
  /** @internal */
  getParser() {
    return fromConst(this, void 0);
  }
  /** @internal */
  toCodecJson() {
    return replaceEncoding(this, [undefinedToNull]);
  }
  /** @internal */
  getExpected() {
    return "undefined";
  }
}, undefinedToNull = /* @__PURE__ */ new Link(null_, /* @__PURE__ */ new Transformation(/* @__PURE__ */ transform(() => {
}), /* @__PURE__ */ transform(() => null))), undefined_3 = /* @__PURE__ */ new Undefined();
var Void = class extends ASTNodeImpl {
  _tag = "Void";
  /** @internal */
  getParser() {
    let succeed8 = succeed7(void 0);
    return (input) => input === missing ? missingExit : succeed8;
  }
  /** @internal */
  toCodecJson() {
    return replaceEncoding(this, [undefinedToNull]);
  }
  /** @internal */
  getExpected() {
    return "void";
  }
}, void_4 = /* @__PURE__ */ new Void();
var Never = class extends ASTNodeImpl {
  _tag = "Never";
  /** @internal */
  getParser() {
    return fromRefinement(this, isNever);
  }
  /** @internal */
  getExpected() {
    return "never";
  }
}, never3 = /* @__PURE__ */ new Never(), Any = class extends ASTNodeImpl {
  _tag = "Any";
  /** @internal */
  getParser() {
    return fromRefinement(this, isUnknown);
  }
  /** @internal */
  getExpected() {
    return "any";
  }
}, any = /* @__PURE__ */ new Any(), Unknown = class extends ASTNodeImpl {
  _tag = "Unknown";
  /** @internal */
  getParser() {
    return fromRefinement(this, isUnknown);
  }
  /** @internal */
  getExpected() {
    return "unknown";
  }
}, unknown = /* @__PURE__ */ new Unknown(), ObjectKeyword = class extends ASTNodeImpl {
  _tag = "ObjectKeyword";
  /** @internal */
  getParser() {
    return fromRefinement(this, isObjectKeyword);
  }
  /** @internal */
  getExpected() {
    return "object | array | function";
  }
}, objectKeyword = /* @__PURE__ */ new ObjectKeyword(), Enum = class extends ASTNodeImpl {
  _tag = "Enum";
  enums;
  constructor(enums, annotations, checks, encoding, context3) {
    super(annotations, checks, encoding, context3);
    for (let [, value3] of enums)
      if (typeof value3 == "number" && !globalThis.Number.isFinite(value3))
        throw new Error(`A numeric enum value must be finite, got ${format(value3)}`);
    this.enums = enums;
  }
  /** @internal */
  getParser() {
    let values3 = new Set(this.enums.map(([, v]) => v));
    return fromRefinement(this, (input) => values3.has(input));
  }
  /** @internal */
  toCodecStringTree() {
    if (this.enums.some(([_, v]) => typeof v == "number")) {
      let coercions = Object.fromEntries(this.enums.map(([_, v]) => [globalThis.String(v), v]));
      return replaceEncoding(this, [new Link(new Union(Object.keys(coercions).map((k) => new Literal(k))), new Transformation(transform((s) => coercions[s]), String4()))]);
    }
    return this;
  }
  /** @internal */
  getExpected() {
    return this.enums.map(([_, value3]) => JSON.stringify(value3)).join(" | ");
  }
};
function formatTemplateLiteralPath(path) {
  return typeof path == "number" ? `parts[${path}]` : path;
}
function isTemplateLiteralPart(ast, path, validated) {
  if (validated.has(ast)) return !0;
  if (ast.encoding)
    throw new Error(`TemplateLiteral parts cannot have an encoding at ${formatTemplateLiteralPath(path)}`);
  let valid;
  switch (ast._tag) {
    case "String":
    case "Number":
    case "BigInt":
      valid = !0;
      break;
    case "Literal":
      valid = !ast.checks;
      break;
    case "TemplateLiteral": {
      let currentPath = formatTemplateLiteralPath(path);
      valid = !ast.checks && ast.parts.every((part, index2) => isTemplateLiteralPart(part, `${currentPath}.parts[${index2}]`, validated));
      break;
    }
    case "Union": {
      let currentPath = formatTemplateLiteralPath(path);
      valid = !ast.checks && ast.types.every((part, index2) => isTemplateLiteralPart(part, `${currentPath}.types[${index2}]`, validated));
      break;
    }
    default:
      return !1;
  }
  return valid && validated.add(ast), valid;
}
var TemplateLiteral = class extends ASTNodeImpl {
  _tag = "TemplateLiteral";
  parts;
  /** @internal */
  encodedParts;
  /** @internal */
  literals;
  /** @internal */
  suffixLengths;
  constructor(parts2, annotations, checks, encoding, context3) {
    super(annotations, checks, encoding, context3);
    let encodedParts = [], literals = [], validated = /* @__PURE__ */ new Set();
    for (let index2 = 0; index2 < parts2.length; index2++) {
      let part = parts2[index2];
      if (!isTemplateLiteralPart(part, index2, validated))
        throw new Error(`Invalid TemplateLiteral part ${part._tag}`);
      encodedParts.push(part), literals.push(part._tag === "Literal" ? globalThis.String(part.literal) : void 0);
    }
    let suffixLengths = new Array(encodedParts.length + 1);
    suffixLengths[encodedParts.length] = 0;
    for (let i = encodedParts.length - 1; i >= 0; i--)
      suffixLengths[i] = suffixLengths[i + 1] + (literals[i]?.length ?? 0);
    this.parts = parts2, this.encodedParts = encodedParts, this.literals = literals, this.suffixLengths = suffixLengths;
  }
  /** @internal */
  getParser(compile2) {
    let tuple2 = new Arrays(!1, this.parts.map(partFromString), []), parser = compile2(decodeTo(string2, tuple2, templateLiteralTransformation(this)));
    return (input, options) => {
      if (input === missing) return missingExit;
      let result3 = parser(input, options);
      return result3._tag === "Success" ? sameExit : mapBothEager2(result3, {
        onSuccess: () => input,
        onFailure: (issue) => new Composite(this, [issue], input, options)
      });
    };
  }
  /** @internal */
  getExpected() {
    return "string";
  }
  /** @internal */
  matchPart(s, options) {
    return segmentTemplateLiteralParts(this, s, options) === void 0 ? void 0 : s;
  }
};
function templateLiteralParser(parts2) {
  let normalize2 = memoize((encoded) => {
    if (encoded._tag !== "Union") return encoded;
    let types = mapOrSame(encoded.types, normalize2);
    return (encoded.options?.mode ?? "anyOf") === "anyOf" && types === encoded.types ? encoded : new Union(types, encoded.options === void 0 ? void 0 : {
      ...encoded.options,
      mode: "anyOf"
    }, encoded.annotations, encoded.checks, void 0, encoded.context);
  }), template = new TemplateLiteral(parts2.map((part) => normalize2(toEncoded(part)))), tuple2 = new Arrays(!1, parts2.map(partFromString), []);
  return decodeTo(template, tuple2, templateLiteralTransformation(template));
}
function templateLiteralTransformation(template) {
  return new Transformation(transformEffect((s, options) => {
    let segments = segmentTemplateLiteralParts(template, s, options);
    return segments ? succeed6(segments) : fail5(new InvalidValue({
      expected: "a string matching template literal parts"
    }, s, options));
  }), transform((parts2) => parts2.join("")));
}
var UniqueSymbol = class extends ASTNodeImpl {
  _tag = "UniqueSymbol";
  symbol;
  constructor(symbol4, annotations, checks, encoding, context3) {
    super(annotations, checks, encoding, context3), this.symbol = symbol4;
  }
  /** @internal */
  getParser() {
    return fromConst(this, this.symbol);
  }
  /** @internal */
  toCodecStringTree() {
    let key5 = globalThis.Symbol.keyFor(this.symbol);
    return replaceEncoding(this, [new Link(key5 === void 0 ? never3 : new Literal(globalThis.String(this.symbol)), symbolToString.transformation)]);
  }
  /** @internal */
  getExpected() {
    return globalThis.String(this.symbol);
  }
}, Literal = class extends ASTNodeImpl {
  _tag = "Literal";
  literal;
  constructor(literal, annotations, checks, encoding, context3) {
    if (super(annotations, checks, encoding, context3), typeof literal == "number" && !globalThis.Number.isFinite(literal))
      throw new Error(`A numeric literal must be finite, got ${format(literal)}`);
    this.literal = literal;
  }
  /** @internal */
  getParser() {
    return fromConst(this, this.literal);
  }
  /** @internal */
  matchPart(s, _options) {
    return s === globalThis.String(this.literal) ? this.literal : void 0;
  }
  /** @internal */
  toCodecJson() {
    return typeof this.literal == "bigint" ? literalToString(this) : this;
  }
  /** @internal */
  toCodecStringTree() {
    return typeof this.literal == "string" ? this : literalToString(this);
  }
  /** @internal */
  getExpected() {
    return typeof this.literal == "string" ? JSON.stringify(this.literal) : globalThis.String(this.literal);
  }
};
function literalToString(ast) {
  let literalAsString = globalThis.String(ast.literal);
  return replaceEncoding(ast, [new Link(new Literal(literalAsString), new Transformation(transform(() => ast.literal), transform(() => literalAsString)))]);
}
var String5 = class extends ASTNodeImpl {
  _tag = "String";
  /** @internal */
  getParser() {
    return fromRefinement(this, isString);
  }
  /** @internal */
  matchPart(s, options) {
    let checks = this.checks;
    return checks && !options.disableChecks && collectIssues(checks, s, void 0, this, options) ? void 0 : s;
  }
  /** @internal */
  getExpected() {
    return "string";
  }
}, string2 = /* @__PURE__ */ new String5(), Number5 = class extends ASTNodeImpl {
  _tag = "Number";
  /** @internal */
  getParser() {
    return fromRefinement(this, isNumber);
  }
  /** @internal */
  matchKey(s, options) {
    return this._match(isStringNumberRegExp, s, options);
  }
  /** @internal */
  matchPart(s, options) {
    return this._match(isStringFiniteRegExp, s, options);
  }
  _match(regexp, s, options) {
    if (!regexp.test(s)) return;
    let value3 = globalThis.Number(s);
    return options.disableChecks || !this.checks ? value3 : collectIssues(this.checks, value3, void 0, this, options) ? void 0 : value3;
  }
  /** @internal */
  toCodecJson() {
    return this.checks && (hasCheck(this.checks, "effect/schema/isFinite") || hasCheck(this.checks, "effect/schema/isInt")) ? this : replaceEncoding(this, [numberToJson]);
  }
  /** @internal */
  toCodecStringTree() {
    return this.toCodecJson() === this ? replaceEncoding(this, [finiteToString]) : replaceEncoding(this, [numberToString]);
  }
  /** @internal */
  getExpected() {
    return "number";
  }
};
function hasCheck(checks, id2) {
  return checks.some((check2) => check2.annotations?.representation?.id === id2 || check2._tag === "FilterGroup" && hasCheck(check2.checks, id2));
}
var number2 = /* @__PURE__ */ new Number5(), Boolean2 = class extends ASTNodeImpl {
  _tag = "Boolean";
  /** @internal */
  getParser() {
    return fromRefinement(this, isBoolean);
  }
  /** @internal */
  getExpected() {
    return "boolean";
  }
}, boolean = /* @__PURE__ */ new Boolean2(), Symbol2 = class extends ASTNodeImpl {
  _tag = "Symbol";
  /** @internal */
  getParser() {
    return fromRefinement(this, isSymbol);
  }
  /** @internal */
  matchKey(s, options) {
    return options.disableChecks || !this.checks ? s : collectIssues(this.checks, s, void 0, this, options) ? void 0 : s;
  }
  /** @internal */
  toCodecStringTree() {
    return replaceEncoding(this, [symbolToString]);
  }
  /** @internal */
  getExpected() {
    return "symbol";
  }
}, symbol3 = /* @__PURE__ */ new Symbol2(), BigInt5 = class extends ASTNodeImpl {
  _tag = "BigInt";
  /** @internal */
  getParser() {
    return fromRefinement(this, isBigInt);
  }
  /** @internal */
  matchPart(s, options) {
    if (!isStringBigIntRegExp.test(s)) return;
    let value3 = globalThis.BigInt(s);
    return options.disableChecks || !this.checks ? value3 : collectIssues(this.checks, value3, void 0, this, options) ? void 0 : value3;
  }
  /** @internal */
  toCodecStringTree() {
    return replaceEncoding(this, [bigIntToString]);
  }
  /** @internal */
  getExpected() {
    return "bigint";
  }
}, bigInt = /* @__PURE__ */ new BigInt5(), Arrays = class extends ASTNodeImpl {
  _tag = "Arrays";
  isMutable;
  elements;
  rest;
  encodingChecks;
  constructor(isMutable2, elements, rest, annotations, checks, encoding, context3, encodingChecks) {
    super(annotations, checks, encoding, context3), this.isMutable = isMutable2, this.elements = elements, this.rest = rest, this.encodingChecks = encodingChecks;
    let hasOptional = !1;
    for (let i = 0; i < elements.length; i++)
      if (isOptional(elements[i]))
        hasOptional = !0;
      else if (hasOptional)
        throw new Error("A required element cannot follow an optional element. ts(1257)");
    if (hasOptional && rest.length > 1)
      throw new Error("A required element cannot follow an optional element. ts(1257)");
    for (let i = 1; i < rest.length; i++)
      if (isOptional(rest[i]))
        throw new Error("An optional element cannot follow a rest element. ts(1266)");
  }
  /** @internal */
  getParser(compile2, compileField2 = compile2) {
    let ast = this, elements, rest, elementLen = ast.elements.length, tailLen = Math.max(0, ast.rest.length - 1);
    function getParser(tailThreshold, index2) {
      return index2 < elementLen ? elements[index2] : index2 >= tailThreshold ? rest[index2 - tailThreshold + 1] : rest[0];
    }
    let finish = (state) => {
      let {
        input,
        len,
        options
      } = state;
      if (ast.rest.length === 0 && len > elementLen)
        for (let i = elementLen; i < len; i++) {
          let unexpected = new UnexpectedKey(ast, input[i], options), issue = new Pointer([i], unexpected);
          if (options.errors === "all")
            state.issues ? state.issues.push(issue) : state.issues = [issue];
          else
            return fail5(new Composite(ast, [issue], input, options));
        }
      return state.issues ? fail5(new Composite(ast, state.issues, input, options)) : succeed7(state.output);
    }, parse4 = (input, options) => {
      let len = input.length, state = {
        ast,
        getParser,
        input,
        len,
        tailThreshold: Math.max(elementLen, len - tailLen),
        output: [],
        issues: void 0,
        options
      }, end = ast.rest.length === 0 ? elementLen : Math.max(len, elementLen + tailLen), concurrency = options.concurrency === void 0 ? 1 : resolveConcurrency(options.concurrency), eff = concurrency === 1 ? parseArray(state, input, 0, end) : parseArrayConcurrent(state, input, {
        concurrency,
        end
      });
      if (!eff) return finish(state);
      if (effectIsExit(eff)) return flatMapEager2(eff, () => finish(state));
      let first = !0;
      return suspend3(() => first ? (first = !1, flatMap5(eff, () => finish(state))) : parse4(input, options));
    };
    return (input, options) => {
      if (input === missing) return missingExit;
      try {
        return Array.isArray(input) ? (elements || (elements = ast.elements.map((ast2) => ({
          ast: ast2,
          parser: compileField2(ast2)
        })), rest = ast.rest.map((ast2) => ({
          ast: ast2,
          parser: compileField2(ast2)
        }))), parse4(input, options)) : fail5(new InvalidType(ast, input, options));
      } catch (error) {
        return die3(error);
      }
    };
  }
  _rebuild(recur2, checks, encodingChecks) {
    let elements = mapOrSame(this.elements, recur2), rest = mapOrSame(this.rest, recur2);
    return elements === this.elements && rest === this.rest && checks === this.checks && encodingChecks === this.encodingChecks ? this : new Arrays(this.isMutable, elements, rest, this.annotations, checks, void 0, this.context, encodingChecks);
  }
  /** @internal */
  recur(recur2) {
    return this._rebuild(recur2, this.checks, this.encodingChecks);
  }
  /** @internal */
  flip(recur2) {
    return this._rebuild(recur2, this.encodingChecks, this.checks);
  }
  /** @internal */
  getExpected() {
    return "array";
  }
};
function stepArray(s, item, exit3, i) {
  if (exit3._tag === "Failure")
    return wrapPropertyKeyIssue(s, s.ast, i, exit3);
  let value3 = exit3 === sameExit ? item : exit3[args];
  if (value3 !== missing)
    s.output[i] = value3;
  else {
    let p = s.getParser(s.tailThreshold, i);
    if (isOptional(p.ast)) return;
    let issue = new Pointer([i], new MissingKey(p.ast.context?.annotations));
    if (s.options.errors === "all")
      s.issues ? s.issues.push(issue) : s.issues = [issue];
    else
      return fail4(new Composite(s.ast, [issue], s.input, s.options));
  }
}
var parseArrayOptions = {
  onItem(s, item, i) {
    let value3 = i < s.len ? item : missing;
    return s.getParser(s.tailThreshold, i).parser(value3, s.options);
  },
  step: stepArray
}, parseArray = /* @__PURE__ */ iterateEager()(parseArrayOptions), parseArrayConcurrent = /* @__PURE__ */ iterateConcurrent()(parseArrayOptions), wrapPropertyKeyIssue = (s, ast, key5, exit3) => {
  if (exit3.cause.reasons.length === 0)
    return exit3;
  let issue = getSchemaIssue(exit3.cause);
  if (issue === void 0)
    return failCause2(map6(exit3.cause, (issue2) => new Composite(ast, [new Pointer([key5], issue2)], s.input, s.options)));
  let pointer = new Pointer([key5], issue);
  if (s.options.errors === "all")
    s.issues ? s.issues.push(pointer) : s.issues = [pointer];
  else
    return fail4(new Composite(ast, [pointer], s.input, s.options));
}, FINITE_PATTERN = "[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:[Ee][+-]?\\d+)?";
function getIndexSignatureKeys(input, parameter, options = defaultParseOptions) {
  let stringKeys, symbolKeys;
  function go(parameter2) {
    switch (parameter2._tag) {
      case "String":
      case "TemplateLiteral":
        return (stringKeys ??= Object.keys(input)).filter((k) => parameter2.matchPart(k, options) !== void 0);
      case "Number":
        return (stringKeys ??= Object.keys(input)).filter((k) => parameter2.matchKey(k, options) !== void 0);
      case "Symbol":
        return (symbolKeys ??= Object.getOwnPropertySymbols(input)).filter((k) => Object.prototype.propertyIsEnumerable.call(input, k) && parameter2.matchKey(k, options) !== void 0);
      case "Union":
        return [...new Set(parameter2.types.flatMap(go))];
      default:
        return [];
    }
  }
  return go(parameterFromPropertyKey(toEncoded(parameter)));
}
var PropertySignature = class {
  name;
  type;
  constructor(name, type) {
    this.name = name, this.type = type;
  }
};
function isIndexSignatureParameterSide(ast) {
  switch (ast._tag) {
    case "String":
    case "Number":
    case "Symbol":
    case "TemplateLiteral":
      return !0;
    case "Union":
      return ast.types.every(isIndexSignatureParameterSide);
    default:
      return !1;
  }
}
function isIndexSignatureParameterEncodedSide(ast) {
  let encoded = getLastEncoding(ast);
  switch (encoded._tag) {
    case "String":
    case "Number":
    case "Symbol":
    case "TemplateLiteral":
      return !0;
    case "Union":
      return encoded.types.every(isIndexSignatureParameterEncodedSide);
    default:
      return !1;
  }
}
function isIndexSignatureParameter(ast) {
  return isIndexSignatureParameterSide(ast) && isIndexSignatureParameterEncodedSide(ast);
}
var IndexSignature = class {
  parameter;
  type;
  constructor(parameter, type) {
    if (!isIndexSignatureParameter(parameter))
      throw new Error(`Invalid index signature parameter ${parameter._tag}`);
    if (this.parameter = parameter, this.type = type, isOptional(type) || type.encoding !== void 0 && isOptional(toEncoded(type)))
      throw new Error("Cannot use `Schema.optionalKey` or `Schema.optional` with index signatures. Index signatures already allow keys to be absent; use `Schema.UndefinedOr` to allow `undefined` values.");
  }
}, Objects = class extends ASTNodeImpl {
  _tag = "Objects";
  propertySignatures;
  indexSignatures;
  encodingChecks;
  constructor(propertySignatures, indexSignatures, annotations, checks, encoding, context3, encodingChecks) {
    super(annotations, checks, encoding, context3), this.propertySignatures = propertySignatures, this.indexSignatures = indexSignatures, this.encodingChecks = encodingChecks;
  }
  /** @internal */
  getParser(compile2, compileField2 = compile2) {
    let ast = this, hasProperties = ast.propertySignatures.length, indexCount = ast.indexSignatures.length;
    if (!hasProperties && !indexCount)
      return fromRefinement(ast, isNotNullish);
    let properties, indexes, compileMembers = () => (properties || (properties = ast.propertySignatures.map((ps) => ({
      parser: compileField2(ps.type),
      name: ps.name,
      type: ps.type
    })), indexes = indexCount ? ast.indexSignatures.map((is3) => ({
      is: is3,
      parserKey: compile2(parameterFromPropertyKey(is3.parameter)),
      parserValue: compileField2(is3.type)
    })) : void 0), properties), makeFallback = () => {
      let expectedKeys = new Set(ast.propertySignatures.map((ps) => typeof ps.name == "number" ? globalThis.String(ps.name) : ps.name)), finishIndex = (s, key5, k2, inputValue, exitValue) => {
        if (exitValue._tag === "Failure")
          return wrapPropertyKeyIssue(s, ast, key5, exitValue) ?? void_2;
        let value3 = exitValue === sameExit ? inputValue : exitValue[args];
        if (k2 !== missing && value3 !== missing) {
          if (hasProperties && (expectedKeys.has(key5) || expectedKeys.has(typeof k2 == "number" ? globalThis.String(k2) : k2))) return void_2;
          assignProperty(s.out, k2, value3);
        }
        return void_2;
      }, parseIndex = (s, key5, index2, exitKey) => {
        if (!exitKey) {
          let eff = index2.parserKey(key5, s.options);
          if (!effectIsExit(eff))
            return flatMap5(exit2(eff), (exit3) => parseIndex(s, key5, index2, exit3));
          exitKey = eff;
        }
        if (exitKey._tag === "Failure")
          return wrapPropertyKeyIssue(s, ast, key5, exitKey) ?? void_2;
        let k2 = exitKey === sameExit ? key5 : exitKey[args], inputValue = s.input[key5], result3 = index2.parserValue(inputValue, s.options);
        return effectIsExit(result3) ? finishIndex(s, key5, k2, inputValue, result3) : flatMap5(exit2(result3), (exit3) => finishIndex(s, key5, k2, inputValue, exit3));
      }, parseStringIndex = (s, key5, index2) => {
        let inputValue = s.input[key5], result3 = index2.parserValue(inputValue, s.options);
        return effectIsExit(result3) ? finishIndex(s, key5, key5, inputValue, result3) : flatMap5(exit2(result3), (exit3) => finishIndex(s, key5, key5, inputValue, exit3));
      }, parseIndexes = indexCount ? iterateConcurrent()({
        onItem: (s, [key5, index2]) => index2.is.parameter === string2 ? parseStringIndex(s, key5, index2) : parseIndex(s, key5, index2),
        step: (_s, _item, exit3) => exit3._tag === "Failure" ? exit3 : void 0
      }) : void 0;
      return fnUntracedEager2(function* (input, options) {
        if (input === missing)
          return missing;
        if (!(typeof input == "object" && input !== null && !Array.isArray(input)))
          return yield* fail5(new InvalidType(ast, input, options));
        compileMembers();
        let record2 = input, out = {}, state = {
          ast,
          input: record2,
          out,
          issues: void 0,
          options
        }, errorsAllOption = options.errors === "all", onExcessPropertyError = options.onExcessProperty === "error", concurrency = options.concurrency === void 0 ? 1 : resolveConcurrency(options.concurrency), indexKeys = indexCount && onExcessPropertyError ? ast.indexSignatures.map((index2) => getIndexSignatureKeys(record2, index2.parameter, options)) : void 0;
        if (onExcessPropertyError) {
          let coveredKeys = indexKeys ? new Set(expectedKeys) : expectedKeys;
          if (indexKeys)
            for (let keys3 of indexKeys)
              for (let key5 of keys3) coveredKeys.add(key5);
          let inputKeys = Reflect.ownKeys(record2);
          for (let i = 0; i < inputKeys.length; i++) {
            let key5 = inputKeys[i];
            if (!coveredKeys.has(key5) && Object.prototype.propertyIsEnumerable.call(record2, key5)) {
              let unexpected = new UnexpectedKey(ast, record2[key5], options), issue = new Pointer([key5], unexpected);
              if (errorsAllOption) {
                state.issues ? state.issues.push(issue) : state.issues = [issue];
                continue;
              } else
                return yield* fail5(new Composite(ast, [issue], input, options));
            }
          }
        }
        if (hasProperties) {
          let eff = concurrency === 1 ? parseProperties(state, properties) : parsePropertiesConcurrent(state, properties, {
            concurrency
          });
          eff && (yield* eff);
        }
        if (indexCount && concurrency === 1)
          for (let i = 0; i < indexCount; i++) {
            let index2 = indexes[i], parse4 = index2.is.parameter === string2 ? parseStringIndex : parseIndex, keys3 = indexKeys?.[i] ?? (index2.is.parameter === string2 ? Object.keys(record2) : getIndexSignatureKeys(record2, index2.is.parameter, options));
            for (let j = 0; j < keys3.length; j++) {
              let eff = parse4(state, keys3[j], index2);
              if (!effectIsExit(eff)) yield* eff;
              else if (eff._tag === "Failure") return yield* eff;
            }
          }
        else if (parseIndexes) {
          let keyPairs = empty3();
          for (let i = 0; i < indexCount; i++) {
            let index2 = indexes[i], keys3 = indexKeys?.[i] ?? (index2.is.parameter === string2 ? Object.keys(record2) : getIndexSignatureKeys(record2, index2.is.parameter, options));
            for (let j = 0; j < keys3.length; j++)
              keyPairs.push([keys3[j], index2]);
          }
          let eff = parseIndexes(state, keyPairs, {
            concurrency
          });
          eff && (yield* eff);
        }
        return state.issues ? yield* fail5(new Composite(ast, state.issues, input, options)) : out;
      });
    };
    if (indexCount) return makeFallback();
    let fallback, resume = (snapshot2, index2, pending) => {
      let property = properties[index2];
      return flatMap5(exit2(pending), (exit3) => {
        let state = {
          ...snapshot2,
          out: {
            ...snapshot2.out
          }
        }, terminal = stepProperty(state, property, exit3);
        if (terminal) return terminal;
        let done4 = () => succeed7(state.out), eff = parseProperties(state, properties.slice(index2 + 1));
        return eff ? flatMapEager2(eff, done4) : done4();
      });
    };
    return (input, options) => {
      if (input === missing) return missingExit;
      if (options.errors === "all" || options.onExcessProperty !== void 0 || options.concurrency !== void 0 && resolveConcurrency(options.concurrency) !== 1)
        return (fallback ??= makeFallback())(input, options);
      if (!(typeof input == "object" && input !== null && !Array.isArray(input)))
        return fail5(new InvalidType(ast, input, options));
      let props = compileMembers(), record2 = input, out = {}, state = {
        ast,
        input: record2,
        out,
        issues: void 0,
        options
      };
      try {
        for (let index2 = 0; index2 < props.length; index2++) {
          let property = props[index2], name = property.name, hasKey = hasPropertySignature(record2, name), value3 = hasKey ? record2[name] : missing, exit3 = property.parser(value3, options);
          if (!effectIsExit(exit3))
            return resume(state, index2, exit3);
          if (exit3 === sameExit) {
            hasKey && assignProperty(out, name, value3);
            continue;
          }
          let terminal = stepProperty(state, property, exit3);
          if (terminal) return terminal;
        }
      } catch (error) {
        return die3(error);
      }
      return succeed7(out);
    };
  }
  _rebuild(recur2, recurParameter, checks, encodingChecks) {
    let props = mapOrSame(this.propertySignatures, (ps) => {
      let t = recur2(ps.type);
      return t === ps.type ? ps : new PropertySignature(ps.name, t);
    }), indexes = mapOrSame(this.indexSignatures, (is3) => {
      let p = recurParameter(is3.parameter), t = recur2(is3.type);
      return p === is3.parameter && t === is3.type ? is3 : new IndexSignature(p, t);
    });
    return props === this.propertySignatures && indexes === this.indexSignatures && checks === this.checks && encodingChecks === this.encodingChecks ? this : new Objects(props, indexes, this.annotations, checks, void 0, this.context, encodingChecks);
  }
  /** @internal */
  flip(recur2) {
    return this._rebuild(recur2, recur2, this.encodingChecks, this.checks);
  }
  /** @internal */
  recur(recur2, recurParameter = recur2) {
    return this._rebuild(recur2, recurParameter, this.checks, this.encodingChecks);
  }
  /** @internal */
  getExpected() {
    return this.propertySignatures.length === 0 && this.indexSignatures.length === 0 ? "object | array" : "object";
  }
};
function stepProperty(s, p, exit3) {
  if (exit3._tag === "Failure")
    return wrapPropertyKeyIssue(s, s.ast, p.name, exit3);
  if (exit3 === sameExit) return;
  let value3 = exit3[args];
  if (value3 !== missing) {
    assignProperty(s.out, p.name, value3);
    return;
  }
  if (delete s.out[p.name], !isOptional(p.type)) {
    let issue = new Pointer([p.name], new MissingKey(p.type.context?.annotations));
    if (s.options.errors === "all") {
      s.issues ? s.issues.push(issue) : s.issues = [issue];
      return;
    } else
      return fail4(new Composite(s.ast, [issue], s.input, s.options));
  }
}
var parsePropertiesOptions = {
  onItem(s, p) {
    if (!hasPropertySignature(s.input, p.name))
      return p.parser(missing, s.options);
    let value3 = s.input[p.name];
    return assignProperty(s.out, p.name, value3), p.parser(value3, s.options);
  },
  step: stepProperty
}, parseProperties = /* @__PURE__ */ iterateEager()(parsePropertiesOptions), parsePropertiesConcurrent = /* @__PURE__ */ iterateConcurrent()(parsePropertiesOptions);
function combineChecks(a, b) {
  return a ? b ? [...a, ...b] : a : b;
}
function struct(fields, checks, annotations) {
  return new Objects(Reflect.ownKeys(fields).map((key5) => new PropertySignature(key5, fields[key5].ast)), [], annotations, checks);
}
function getAST(self) {
  return self.ast;
}
function tuple(elements, checks = void 0) {
  return new Arrays(!1, elements.map((e) => e.ast), [], void 0, checks);
}
function union4(members, options, checks) {
  return new Union(members.map(getAST), options, void 0, checks);
}
function structWithRest(ast, records) {
  if (ast.encoding || records.some((r) => r.encoding))
    throw new Error("StructWithRest does not support encodings");
  let propertySignatures = ast.propertySignatures, indexSignatures = ast.indexSignatures, checks = ast.checks;
  for (let record2 of records) {
    for (let propertySignature of record2.propertySignatures)
      if (propertySignatures.some((ps) => ps.name === propertySignature.name))
        throw new Error(`Duplicate identifier: ${JSON.stringify(propertySignature.name)}. ts(2300)`);
    propertySignatures = propertySignatures.concat(record2.propertySignatures), indexSignatures = indexSignatures.concat(record2.indexSignatures), checks = combineChecks(checks, record2.checks);
  }
  return new Objects(propertySignatures, indexSignatures, void 0, checks);
}
function tupleWithRest(ast, rest) {
  if (ast.encoding)
    throw new Error("TupleWithRest does not support encodings");
  return new Arrays(ast.isMutable, ast.elements, rest, void 0, ast.checks);
}
function mutable(ast) {
  if (ast.encoding)
    throw new Error("mutable does not support encodings");
  return new Arrays(!0, ast.elements, ast.rest, ast.annotations, ast.checks, void 0, ast.context, ast.encodingChecks);
}
var toCandidate = /* @__PURE__ */ memoizeIdempotent((ast) => {
  for (; ; ) {
    if (isSuspend(ast)) return unknown;
    let encoding = ast.encoding;
    if (!encoding)
      return ast.recur?.(toCandidate, identity) ?? ast;
    if (encoding.some((link2) => link2.transformation._tag === "Middleware" && link2.transformation.decode !== identity)) return unknown;
    ast = encoding[encoding.length - 1].to;
  }
});
function getCandidateTypes(ast) {
  switch (ast._tag) {
    case "Null":
      return ["null"];
    case "Undefined":
      return ["undefined"];
    case "String":
    case "TemplateLiteral":
      return ["string"];
    case "Number":
      return ["number"];
    case "Boolean":
      return ["boolean"];
    case "Symbol":
    case "UniqueSymbol":
      return ["symbol"];
    case "BigInt":
      return ["bigint"];
    case "Arrays":
      return ["array"];
    case "ObjectKeyword":
      return ["object", "array", "function"];
    case "Objects":
      return ast.propertySignatures.length || ast.indexSignatures.length ? ["object"] : ["string", "number", "boolean", "symbol", "bigint", "object", "array", "function"];
    case "Enum":
      return Array.from(new Set(ast.enums.map(([, v]) => typeof v)));
    case "Literal":
      return [typeof ast.literal];
    case "Union":
      return Array.from(new Set(ast.types.flatMap(getCandidateTypes)));
    default:
      return ["null", "undefined", "string", "number", "boolean", "symbol", "bigint", "object", "array", "function"];
  }
}
function collectSentinels(ast) {
  switch (ast._tag) {
    default:
      return [];
    case "Declaration": {
      let s = ast.annotations?.[SENTINELS_ANNOTATION_KEY];
      return Array.isArray(s) ? s : [];
    }
    case "Objects":
      return ast.propertySignatures.flatMap((ps) => {
        let type = ps.type;
        if (!isOptional(type)) {
          if (isLiteral(type))
            return [{
              key: ps.name,
              literal: type.literal
            }];
          if (isUniqueSymbol(type))
            return [{
              key: ps.name,
              literal: type.symbol
            }];
        }
        return [];
      });
    case "Arrays":
      return ast.elements.flatMap((e, i) => {
        if (!isOptional(e)) {
          if (isLiteral(e))
            return [{
              key: i,
              literal: e.literal
            }];
          if (isUniqueSymbol(e))
            return [{
              key: i,
              literal: e.symbol
            }];
        }
        return [];
      });
    case "Union": {
      if (ast.types.length === 0) return [];
      let members = ast.types.map((type) => collectSentinels(toCandidate(type)));
      return members[0].filter((s) => members.every((sentinels) => sentinels.some((o) => o.key === s.key && o.literal === s.literal)));
    }
    case "Suspend":
      return collectSentinels(ast.thunk());
  }
}
var candidateIndexCache = /* @__PURE__ */ new WeakMap(), emptyCandidates = /* @__PURE__ */ Object.freeze([]), getRuntimeType = (input) => input === null ? "null" : Array.isArray(input) ? "array" : typeof input, hasPropertySignature = (input, key5) => key5 === "__proto__" ? Object.hasOwn(input, key5) : key5 in input;
function getCandidateIndex(types) {
  let index2 = candidateIndexCache.get(types);
  if (index2) return index2;
  let bySentinel, sentinelCandidateCount = 0, otherwise, literalCandidates, onlyLiterals = !0, literalOf = [];
  for (let i = 0; i < types.length; i++) {
    let a = types[i], encoded = toCandidate(a);
    if (isNever2(encoded)) continue;
    if (isLiteral(encoded) || isUniqueSymbol(encoded)) {
      literalCandidates ??= /* @__PURE__ */ new Map();
      let literal = isLiteral(encoded) ? encoded.literal : encoded.symbol;
      literalOf[i] = literal;
      let arr = literalCandidates.get(literal);
      arr || literalCandidates.set(literal, arr = []), arr.push(i);
    } else
      onlyLiterals = !1;
    let sentinels = collectSentinels(encoded);
    if (sentinels.length) {
      bySentinel ??= /* @__PURE__ */ new Map(), sentinelCandidateCount++;
      for (let {
        key: key5,
        literal
      } of sentinels) {
        let entry = bySentinel.get(key5);
        entry || bySentinel.set(key5, entry = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Set()]), entry[1].add(i);
        let indexes = entry[0].get(literal);
        indexes || entry[0].set(literal, indexes = /* @__PURE__ */ new Set()), indexes.add(i);
      }
    } else {
      otherwise ??= {};
      let candidateTypes = getCandidateTypes(encoded);
      for (let t of candidateTypes) (otherwise[t] ??= []).push(i);
    }
  }
  let fallbacks = {}, getFallback = (type) => fallbacks[type] ??= Object.freeze(otherwise?.[type] ?? emptyCandidates);
  if (onlyLiterals && literalCandidates)
    literalCandidates.forEach(Object.freeze), index2 = (input) => literalCandidates.get(input) ?? emptyCandidates;
  else if (bySentinel?.size === 1 && !otherwise) {
    let [key5, [byValue]] = bySentinel.entries().next().value, candidates = /* @__PURE__ */ new Map();
    for (let [literal, indexes] of byValue)
      candidates.set(literal, Object.freeze(Array.from(indexes)));
    let all4 = Object.freeze(types.map((_, i) => i));
    index2 = (input, isConstructor) => {
      if (isObjectKeyword(input)) {
        let value3 = hasPropertySignature(input, key5) ? input[key5] : void 0;
        if (value3 !== void 0) return candidates.get(value3) ?? emptyCandidates;
        if (isConstructor) return all4;
      }
      return emptyCandidates;
    };
  } else if (bySentinel) {
    let commonSentinel;
    for (let entry of bySentinel)
      (!commonSentinel || entry[1][0].size > commonSentinel[1][0].size) && entry[1][1].size === sentinelCandidateCount && (commonSentinel = entry);
    index2 = (input, isConstructor) => {
      let runtimeType = getRuntimeType(input);
      if (!isObjectKeyword(input)) return getFallback(runtimeType);
      let selected = new Set(otherwise?.[runtimeType]), directKey;
      if (commonSentinel) {
        let [key5, [byValue]] = commonSentinel, hasKey = hasPropertySignature(input, key5), value3 = hasKey ? input[key5] : void 0;
        if (hasKey && (!isConstructor || value3 !== void 0)) {
          let match7 = byValue.get(value3);
          if (!match7) return getFallback(runtimeType);
          for (let i of match7) selected.add(i);
          directKey = key5;
        }
      }
      if (directKey === void 0)
        for (let [key5, [byValue, all4]] of bySentinel) {
          let hasKey = hasPropertySignature(input, key5), value3 = hasKey ? input[key5] : void 0;
          if (hasKey && (!isConstructor || value3 !== void 0)) {
            let match7 = byValue.get(value3);
            if (match7)
              for (let i of match7) selected.add(i);
          } else if (isConstructor)
            for (let i of all4) selected.add(i);
        }
      for (let [key5, [byValue, all4]] of bySentinel) {
        if (key5 === directKey) continue;
        let hasKey = hasPropertySignature(input, key5), value3 = hasKey ? input[key5] : void 0;
        if (hasKey && (!isConstructor || value3 !== void 0)) {
          let match7 = byValue.get(value3);
          for (let i of selected)
            all4.has(i) && !match7?.has(i) && selected.delete(i);
        }
      }
      return Array.from(selected).sort((a, b) => a - b);
    };
  } else
    index2 = (input) => {
      let fallback = getFallback(getRuntimeType(input));
      return literalCandidates ? fallback.filter((i) => literalOf[i] === void 0 || literalOf[i] === input) : fallback;
    };
  return candidateIndexCache.set(types, index2), index2;
}
var Union = class extends ASTNodeImpl {
  _tag = "Union";
  types;
  options;
  encodingChecks;
  constructor(types, options, annotations, checks, encoding, context3, encodingChecks) {
    super(annotations, checks, encoding, context3), this.types = types, this.options = options, this.encodingChecks = encodingChecks;
  }
  /** @internal */
  getParser(compile2, compileField2) {
    let ast = this, isConstructor = compileField2 !== void 0, parsers = [], parser = (i) => parsers[i] ??= compile2(ast.types[i]), index2;
    return (input, options) => {
      if (input === missing)
        return missingExit;
      let candidates = (index2 ??= getCandidateIndex(ast.types))(input, isConstructor);
      if (candidates.length === 0)
        return fail5(new AnyOf(ast, [], input, options));
      if (candidates.length === 1) {
        let result3 = parser(candidates[0])(input, options);
        return result3._tag === "Success" ? result3 : effectIsExit(result3) ? failSingleUnionCandidate(ast, result3.cause, input, options) : catchSingleUnionCandidate(ast, result3, input, options);
      }
      return parseUnionCandidates(ast, parser, candidates, input, options);
    };
  }
  _rebuild(recur2, checks, encodingChecks) {
    let types = mapOrSame(this.types, recur2);
    return types === this.types && checks === this.checks && encodingChecks === this.encodingChecks ? this : new Union(types, this.options, this.annotations, checks, void 0, this.context, encodingChecks);
  }
  /** @internal */
  recur(recur2) {
    return this._rebuild(recur2, this.checks, this.encodingChecks);
  }
  /** @internal */
  flip(recur2) {
    return this._rebuild(recur2, this.encodingChecks, this.checks);
  }
  /** @internal */
  matchPart(s, options) {
    for (let type of this.types) {
      let out = type.matchPart(s, options);
      if (out !== void 0) return out;
    }
  }
  /** @internal */
  getExpected(getExpected2) {
    let expected = this.annotations?.expected;
    if (typeof expected == "string") return expected;
    if (this.types.length === 0) return "never";
    let types = this.types.map((type) => {
      let encoded = toEncoded(type);
      switch (encoded._tag) {
        case "Arrays": {
          let literals = encoded.elements.filter(isLiteral);
          if (literals.length > 0)
            return `${formatIsMutable(encoded.isMutable)}[ ${literals.map((e) => getExpected2(e) + formatIsOptional(e.context?.isOptional)).join(", ")}, ... ]`;
          break;
        }
        case "Objects": {
          let literals = encoded.propertySignatures.filter((ps) => isLiteral(ps.type));
          if (literals.length > 0)
            return `{ ${literals.map((ps) => `${formatIsMutable(ps.type.context?.isMutable)}${formatPropertyKey(ps.name)}${formatIsOptional(ps.type.context?.isOptional)}: ${getExpected2(ps.type)}`).join(", ")}, ... }`;
          break;
        }
      }
      return getExpected2(encoded);
    });
    return Array.from(new Set(types)).join(" | ");
  }
};
function failSingleUnionCandidate(ast, cause, input, options) {
  let issue = getSchemaIssue(cause);
  return issue ? fail4(new AnyOf(ast, [issue], input, options)) : failCause2(cause);
}
function catchSingleUnionCandidate(ast, result3, input, options) {
  return catchCause3(result3, (cause) => failSingleUnionCandidate(ast, cause, input, options));
}
function parseUnionCandidates(ast, parser, candidates, input, options) {
  let state = {
    ast,
    parser,
    input,
    out: void 0,
    successes: ast.options?.mode === "oneOf" ? [] : void 0,
    issues: void 0,
    options
  }, eff = parseUnion(state, candidates);
  if (!eff)
    return state.out ? state.out : fail5(new AnyOf(ast, state.issues ?? [], input, options));
  if (effectIsExit(eff)) return resumeUnion(eff, state);
  let first = !0;
  return suspend3(() => first ? (first = !1, resumeUnion(eff, state)) : parseUnionCandidates(ast, parser, candidates, input, options));
}
function resumeUnion(eff, state) {
  return flatMapEager2(eff, (_) => state.out === sameExit ? succeed6(state.input) : state.out ? state.out : fail5(new AnyOf(state.ast, state.issues ?? [], state.input, state.options)));
}
var parseUnion = /* @__PURE__ */ iterateEager()({
  onItem(s, i) {
    return s.parser(i)(s.input, s.options);
  },
  step(s, i, exit3) {
    if (exit3._tag === "Failure") {
      let issue = getSchemaIssue(exit3.cause);
      if (issue === void 0)
        return exit3;
      s.issues ? s.issues.push(issue) : s.issues = [issue];
    } else {
      if (s.out && s.successes)
        return s.successes.push(s.ast.types[i]), fail4(new OneOf(s.ast, s.successes, s.input, s.options));
      if (s.out = exit3, s.successes)
        s.successes.push(s.ast.types[i]);
      else
        return void_2;
    }
  }
}), nonFiniteLiterals = /* @__PURE__ */ new Union([/* @__PURE__ */ new Literal("Infinity"), /* @__PURE__ */ new Literal("-Infinity"), /* @__PURE__ */ new Literal("NaN")]);
function formatIsMutable(isMutable2) {
  return isMutable2 ? "" : "readonly ";
}
function formatIsOptional(isOptional2) {
  return isOptional2 ? "?" : "";
}
var Suspend = class extends ASTNodeImpl {
  _tag = "Suspend";
  thunk;
  constructor(thunk, annotations, checks, encoding, context3) {
    if (checks)
      throw new Error("Cannot add checks to Suspend");
    super(annotations, void 0, encoding, context3);
    let ast;
    this.thunk = () => ast ??= thunk();
  }
  /** @internal */
  getParser(compile2) {
    let parser;
    return (input, options) => (parser ??= compile2(this.thunk()))(input, options);
  }
  /** @internal */
  recur(recur2) {
    return new Suspend(() => recur2(this.thunk()), this.annotations, void 0, void 0, this.context);
  }
  /** @internal */
  getExpected(getExpected2) {
    return getExpected2(this.thunk());
  }
}, Filter2 = class extends Class {
  _tag = "Filter";
  run;
  annotations;
  /**
   * Whether the parsing process should be aborted after this check has failed.
   */
  aborted;
  constructor(run4, annotations = void 0, aborted = !1) {
    super(), this.run = run4, this.annotations = annotations, this.aborted = aborted;
  }
  annotate(annotations) {
    return new Filter2(this.run, {
      ...this.annotations,
      ...annotations
    }, this.aborted);
  }
  abort() {
    return new Filter2(this.run, this.annotations, !0);
  }
  and(other, annotations) {
    return new FilterGroup([this, other], annotations);
  }
}, FilterGroup = class extends Class {
  _tag = "FilterGroup";
  checks;
  annotations;
  constructor(checks, annotations = void 0) {
    super(), this.checks = checks, this.annotations = annotations;
  }
  annotate(annotations) {
    return new FilterGroup(this.checks, {
      ...this.annotations,
      ...annotations
    });
  }
  and(other, annotations) {
    return new FilterGroup([this, other], annotations);
  }
};
function makeFilter(filter8, annotations, aborted = !1) {
  return new Filter2((input, ast, options) => normalizeFilterOutput(ast, filter8(input, ast, options), input, options), annotations, aborted);
}
function makeFilterByGuard(is3, annotations) {
  return new Filter2(
    (input, _ast, options) => is3(input) ? void 0 : new InvalidValue(void 0, input, options),
    annotations,
    !0
    // after a guard, we always want to abort
  );
}
function isFinite2(annotations) {
  return makeFilter((n) => globalThis.Number.isFinite(n), {
    expected: "a finite number",
    representation: {
      id: "effect/schema/isFinite",
      payload: null
    },
    toJsonSchema: () => ({
      type: "number"
    }),
    toCode: () => ({
      runtime: "Schema.isFinite()"
    }),
    arbitraryConstraint: {
      number: "finite"
    },
    ...annotations
  });
}
var finite = /* @__PURE__ */ appendChecks(number2, [/* @__PURE__ */ isFinite2()]), numberToJson = /* @__PURE__ */ new Link(/* @__PURE__ */ new Union([finite, nonFiniteLiterals]), /* @__PURE__ */ new Transformation(/* @__PURE__ */ Number4(), /* @__PURE__ */ transform((n) => globalThis.Number.isFinite(n) ? n : globalThis.String(n))));
function isPattern(regExp, annotations) {
  let copy3 = new globalThis.RegExp(regExp), payload = {
    source: copy3.source,
    flags: copy3.flags
  };
  return makeFilter((s) => (copy3.lastIndex = 0, copy3.test(s)), {
    expected: `a string matching the RegExp ${payload.source}`,
    representation: {
      id: "effect/schema/isPattern",
      payload
    },
    // Keep the filter exportable so its JSON Schema annotations are preserved
    // when the RegExp constraint itself is omitted.
    toJsonSchema: () => [{}, !0],
    arbitraryConstraint: {
      patterns: [payload]
    },
    ...annotations
  });
}
var bodyOwners = /* @__PURE__ */ new WeakMap();
function copy2(ast, changes) {
  let out = Object.assign(Object.create(Object.getPrototypeOf(ast)), ast, changes);
  return Reflect.ownKeys(changes).every((key5) => key5 === "context" || key5 === "encoding") && bodyOwners.set(out, getContextOwner(ast)), out;
}
function getContextOwner(ast) {
  let existing = bodyOwners.get(ast);
  if (existing !== void 0) return existing;
  if (ast.encoding === void 0) return ast;
  let owner = Object.assign(Object.create(Object.getPrototypeOf(ast)), ast, {
    encoding: void 0
  });
  return bodyOwners.set(ast, owner), owner;
}
function replaceEncoding(ast, encoding) {
  return ast.encoding === encoding ? ast : copy2(ast, {
    encoding
  });
}
function replaceContext(ast, context3) {
  if (ast.context === context3)
    return ast;
  let owner = getContextOwner(ast);
  return owner.context === context3 && owner.encoding === ast.encoding ? owner : copy2(ast, {
    context: context3
  });
}
function getLastEncoding(ast) {
  return ast.encoding ? getLastEncoding(ast.encoding[ast.encoding.length - 1].to) : ast;
}
function annotate(ast, annotations) {
  if (ast.checks) {
    let last = ast.checks[ast.checks.length - 1];
    return replaceChecks(ast, append(ast.checks.slice(0, -1), last.annotate(annotations)));
  }
  return copy2(ast, {
    annotations: {
      ...ast.annotations,
      ...annotations
    }
  });
}
function replaceChecks(ast, checks) {
  if (ast._tag === "Suspend" && checks)
    throw new Error("Cannot add checks to Suspend");
  return ast.checks === checks ? ast : copy2(ast, {
    checks
  });
}
function appendChecks(ast, checks) {
  return replaceChecks(ast, combineChecks(ast.checks, checks));
}
function mapLink(link2, f) {
  let to = f(link2.to);
  return to === link2.to ? link2 : new Link(to, link2.transformation);
}
function updateLastLink(encoding, f) {
  let links = encoding, last = links[links.length - 1], out = mapLink(last, f);
  return out === last ? encoding : append(encoding.slice(0, encoding.length - 1), out);
}
function applyToLastLink(f) {
  return (ast) => ast.encoding ? replaceEncoding(ast, updateLastLink(ast.encoding, f)) : ast;
}
function replaceContextLastLink(ast, context3) {
  return applyToLastLink((ast2) => replaceContext(ast2, context3))(ast);
}
function applyToSelfOrLastLinkEncoding(f) {
  function out(ast) {
    return ast.encoding ? replaceEncoding(ast, updateLastLink(ast.encoding, out)) : f(ast);
  }
  return memoize(out);
}
function applyToSelfOrLastLinkEncodingIdempotent(f, options) {
  function out(ast) {
    if (ast.encoding) {
      let last = ast.encoding[ast.encoding.length - 1];
      return options?.stopAt?.(last) ? ast : replaceEncoding(ast, updateLastLink(ast.encoding, out));
    }
    return f(ast);
  }
  return memoizeIdempotent(out);
}
function middlewareDecoding(ast, middleware) {
  return appendTransformation(ast, middleware, toType(ast));
}
function middlewareEncoding(ast, middleware) {
  return appendTransformation(toEncoded(ast), middleware, ast);
}
function appendTransformation(from, transformation, to) {
  let link2 = new Link(from, transformation);
  return replaceEncoding(to, to.encoding ? [...to.encoding, link2] : [link2]);
}
function mapOrSame(as3, f) {
  let out;
  for (let i = 0; i < as3.length; i++) {
    let a = as3[i], fa = f(a);
    if (out)
      out[i] = fa;
    else if (fa !== a) {
      out = new Array(as3.length);
      for (let j = 0; j < i; j++)
        out[j] = as3[j];
      out[i] = fa;
    }
  }
  return out ?? as3;
}
function annotateKey(ast, annotations) {
  let context3 = ast.context ? new Context(ast.context.isOptional, ast.context.isMutable, ast.context.constructorDefault, {
    ...ast.context.annotations,
    ...annotations
  }) : new Context(!1, !1, void 0, annotations);
  return replaceContext(ast, context3);
}
var optionalKey = /* @__PURE__ */ memoizeIdempotent((ast) => {
  let context3 = ast.context ? ast.context.isOptional === !1 ? new Context(!0, ast.context.isMutable, ast.context.constructorDefault, ast.context.annotations) : ast.context : new Context(!0, !1);
  return optionalKeyLastLink(replaceContext(ast, context3));
}), optionalKeyLastLink = /* @__PURE__ */ applyToLastLink(optionalKey), optional = /* @__PURE__ */ memoize((ast) => optionalKey(new Union([ast, undefined_3]))), mutableKey = /* @__PURE__ */ memoizeIdempotent((ast) => {
  let context3 = ast.context ? ast.context.isMutable === !1 ? new Context(ast.context.isOptional, !0, ast.context.constructorDefault, ast.context.annotations) : ast.context : new Context(!1, !0);
  return mutableKeyLastLink(replaceContext(ast, context3));
}), mutableKeyLastLink = /* @__PURE__ */ applyToLastLink(mutableKey);
function withConstructorDefault(ast, defaultValue) {
  let context3 = ast.context ? new Context(ast.context.isOptional, ast.context.isMutable, defaultValue, ast.context.annotations) : new Context(!1, !1, defaultValue);
  return replaceContext(ast, context3);
}
function decodeTo(from, to, transformation) {
  return appendTransformation(from, transformation, to);
}
function parseParameter(ast) {
  let literals = [], parameters = [];
  function addLiteral(literal) {
    literals.includes(literal) || literals.push(literal);
  }
  function go(ast2) {
    switch (ast2._tag) {
      case "Literal":
        isPropertyKey(ast2.literal) && addLiteral(ast2.literal);
        return;
      case "UniqueSymbol":
        addLiteral(ast2.symbol);
        return;
      case "Enum":
        for (let [, value3] of ast2.enums)
          addLiteral(value3);
        return;
      case "Never":
        return;
      case "Union":
        for (let i = 0; i < ast2.types.length; i++)
          go(ast2.types[i]);
        return;
      default:
        parameters.push(ast2);
    }
  }
  return go(ast), {
    literals,
    parameters
  };
}
function record(key5, value3) {
  let {
    literals,
    parameters: indexSignatures
  } = parseParameter(key5);
  return new Objects(literals.map((literal) => new PropertySignature(literal, value3)), indexSignatures.map((parameter) => new IndexSignature(parameter, value3)));
}
function isOptional(ast) {
  return ast.context?.isOptional ?? !1;
}
function isMutable(ast) {
  return ast.context?.isMutable ?? !1;
}
function isStructuralCheck(check2) {
  return check2.annotations?.[STRUCTURAL_ANNOTATION_KEY] === !0 || check2._tag === "FilterGroup" && check2.checks.every(isStructuralCheck);
}
function extractStructuralChecks(checks) {
  function extract(check2) {
    return isStructuralCheck(check2) ? [check2] : check2._tag === "FilterGroup" ? check2.checks.flatMap(extract) : [];
  }
  let out = checks.flatMap(extract);
  return isArrayNonEmpty2(out) ? out : void 0;
}
function canPreserveEncodingChecks(ast) {
  let preserve = !0;
  function visit(child) {
    return preserve = preserve && !child.encoding && !isSuspend(child), preserve && "recur" in child && child.recur(visit), child;
  }
  return "recur" in ast && ast.recur(visit), preserve;
}
var toType = /* @__PURE__ */ memoizeIdempotent((ast) => {
  let owner = getContextOwner(ast);
  if (owner !== ast) {
    let type2 = toType(owner);
    return type2 === owner && ast.encoding === void 0 ? ast : replaceContext(type2, ast.context);
  }
  let type = "recur" in ast ? ast.recur(toType) : ast;
  if ("encodingChecks" in type && type.encodingChecks) {
    let checks = canPreserveEncodingChecks(ast) ? type.encodingChecks : isArrays(type) || isObjects(type) || isDeclaration(type) && type.typeParameters.length > 0 ? extractStructuralChecks(type.encodingChecks) : void 0;
    return copy2(type, {
      encodingChecks: void 0,
      checks: combineChecks(type.checks, checks)
    });
  }
  return type;
}), toEncoded = /* @__PURE__ */ memoizeIdempotent((ast) => toType(flip3(ast)));
function flipEncoding(ast, encoding) {
  let links = encoding, len = links.length, last = links[len - 1], ls = [new Link(flip3(replaceEncoding(ast, void 0)), links[0].transformation.flip())];
  for (let i = 1; i < len; i++)
    ls.unshift(new Link(flip3(links[i - 1].to), links[i].transformation.flip()));
  let to = flip3(last.to);
  return to.encoding ? replaceEncoding(to, [...to.encoding, ...ls]) : replaceEncoding(to, ls);
}
var flip3 = /* @__PURE__ */ memoize((ast) => {
  if (ast.encoding)
    return flipEncoding(ast, ast.encoding);
  let owner = getContextOwner(ast);
  if (owner !== ast) {
    let flipped = flip3(owner);
    return flipped === owner ? ast : replaceContext(flipped, ast.context);
  }
  return "flip" in ast ? ast.flip(flip3) : "recur" in ast ? ast.recur(flip3) : ast;
});
function fromConst(ast, value3) {
  let succeed8 = value3 === 0 ? sameExit : succeed7(value3);
  return (input, options) => input === missing ? missingExit : input === value3 ? succeed8 : fail5(new InvalidType(ast, input, options));
}
function fromRefinement(ast, refinement) {
  return (input, options) => input === missing ? missingExit : refinement(input) ? sameExit : fail5(new InvalidType(ast, input, options));
}
function segmentTemplateLiteralParts(ast, input, options) {
  let parts2 = ast.encodedParts, literals = ast.literals, inputLength = input.length;
  for (let i = 0; i < literals.length; i++) {
    let literal = literals[i];
    if (literal && !input.includes(literal)) return;
  }
  if (ast.suffixLengths[0] > inputLength) return;
  let out = new Array(parts2.length), failures;
  function go(i, pos) {
    if (i === parts2.length) return pos === inputLength;
    if (failures?.has(i * (inputLength + 1) + pos)) return !1;
    let part = parts2[i];
    if (i === parts2.length - 1) {
      let s = input.slice(pos);
      if (part.matchPart(s, options) !== void 0)
        return out[i] = s, !0;
    } else if (part._tag === "Literal") {
      let s = literals[i];
      if (input.startsWith(s, pos) && go(i + 1, pos + s.length))
        return out[i] = s, !0;
    } else {
      let maximumEnd = inputLength - ast.suffixLengths[i + 1], anchor = literals[i + 1], end = anchor === void 0 ? maximumEnd : input.lastIndexOf(anchor, maximumEnd);
      for (; end >= pos; ) {
        let s = input.slice(pos, end);
        if (part.matchPart(s, options) !== void 0 && go(i + 1, end))
          return out[i] = s, !0;
        if (end === 0) break;
        end = anchor === void 0 ? end - 1 : input.lastIndexOf(anchor, end - 1);
      }
    }
    return failures ??= /* @__PURE__ */ new Set(), failures.add(i * (inputLength + 1) + pos), !1;
  }
  return go(0, 0) ? out : void 0;
}
var parameterFromPropertyKey = /* @__PURE__ */ applyToSelfOrLastLinkEncodingIdempotent((ast) => {
  switch (ast._tag) {
    default:
      return ast;
    case "Number":
      return ast.toCodecStringTree();
    case "Union":
      return ast.recur(parameterFromPropertyKey);
  }
}), parameterFromString = /* @__PURE__ */ applyToSelfOrLastLinkEncodingIdempotent((ast) => {
  switch (ast._tag) {
    default:
      return ast;
    case "Symbol":
    case "UniqueSymbol":
      return ast.toCodecStringTree();
    case "Union":
      return ast.recur(parameterFromString);
  }
}), partFromString = /* @__PURE__ */ applyToSelfOrLastLinkEncodingIdempotent((ast) => {
  switch (ast._tag) {
    default:
      return ast;
    case "Number":
    case "Literal":
    case "BigInt":
      return ast.toCodecStringTree();
    case "Union":
      return ast.recur(partFromString);
  }
}), STRING_PATTERN = "[\\s\\S]*?", isStringFiniteRegExp = /* @__PURE__ */ new globalThis.RegExp(`^${FINITE_PATTERN}$`), isStringNumberRegExp = /* @__PURE__ */ new globalThis.RegExp(`^(?:${FINITE_PATTERN}|Infinity|-Infinity|NaN)$`);
function isStringFinite(annotations) {
  return isPattern(isStringFiniteRegExp, {
    expected: "a string representing a finite number",
    representation: {
      id: "effect/schema/isStringFinite",
      payload: null
    },
    toJsonSchema: () => ({
      pattern: isStringFiniteRegExp.source
    }),
    ...annotations
  });
}
var finiteString = /* @__PURE__ */ appendChecks(string2, [/* @__PURE__ */ isStringFinite()]), finiteToString = /* @__PURE__ */ new Link(finiteString, numberFromString), numberToString = /* @__PURE__ */ new Link(/* @__PURE__ */ new Union([finiteString, nonFiniteLiterals]), numberFromString), BIGINT_PATTERN = "-?\\d+", isStringBigIntRegExp = /* @__PURE__ */ new globalThis.RegExp(`^${BIGINT_PATTERN}$`);
function isStringBigInt(annotations) {
  return isPattern(isStringBigIntRegExp, {
    expected: "a string representing a bigint",
    representation: {
      id: "effect/schema/isStringBigInt",
      payload: null
    },
    toJsonSchema: () => ({
      pattern: isStringBigIntRegExp.source
    }),
    ...annotations
  });
}
var bigIntString = /* @__PURE__ */ appendChecks(string2, [/* @__PURE__ */ isStringBigInt({
  expected: "a string representing a bigint"
})]), bigIntToString = /* @__PURE__ */ new Link(bigIntString, bigintFromString), REGEXP_PATTERN = "Symbol\\(([\\s\\S]*)\\)", isStringSymbolRegExp = /* @__PURE__ */ new globalThis.RegExp(`^${REGEXP_PATTERN}$`), symbolString = /* @__PURE__ */ appendChecks(string2, [/* @__PURE__ */ isStringSymbol()]), symbolToString = /* @__PURE__ */ new Link(symbolString, /* @__PURE__ */ new Transformation(/* @__PURE__ */ transform((description) => globalThis.Symbol.for(isStringSymbolRegExp.exec(description)[1])), /* @__PURE__ */ transformEffect((sym, options) => globalThis.Symbol.keyFor(sym) !== void 0 ? succeed6(globalThis.String(sym)) : fail5(new Forbidden({
  message: "cannot serialize to string, Symbol is not registered"
}, sym, options)))));
function isStringSymbol(annotations) {
  return isPattern(isStringSymbolRegExp, {
    expected: "a string representing a symbol",
    representation: {
      id: "effect/schema/isStringSymbol",
      payload: null
    },
    toJsonSchema: () => ({
      pattern: isStringSymbolRegExp.source
    }),
    ...annotations
  });
}
function collectIssues(checks, value3, issues, ast, options) {
  for (let i = 0; i < checks.length; i++) {
    let check2 = checks[i];
    if (check2._tag === "FilterGroup") {
      if (issues = collectIssues(check2.checks, value3, issues, ast, options), issues && (options.errors !== "all" || issues[issues.length - 1].filter.aborted))
        return issues;
    } else {
      let issue = check2.run(value3, ast, options);
      if (issue) {
        let filter8 = new Filter(check2, issue, value3, options);
        if (issues ? issues.push(filter8) : issues = [filter8], options.errors !== "all" || check2.aborted)
          return issues;
      }
    }
  }
  return issues;
}
function runChecks(checks, s) {
  let issues = collectIssues(checks, s, void 0, unknown, {
    errors: "all"
  });
  if (issues) {
    let issue = new Composite(unknown, issues);
    return fail2(issue);
  }
  return succeed2(s);
}
function getConstructorDescriptor(ast) {
  if (!isDeclaration(ast)) return;
  let getDescriptor = ast.annotations?.[CONSTRUCTOR_ANNOTATION_KEY];
  return isFunction(getDescriptor) ? getDescriptor(ast.typeParameters) : void 0;
}
function isJsonLeaf(u) {
  return u === null || typeof u == "string" || typeof u == "boolean" || typeof u == "number" && globalThis.Number.isFinite(u);
}
function isStringTreeLeaf(u) {
  return u === void 0 || typeof u == "string";
}
function isTree(u, isLeaf) {
  let cache2 = /* @__PURE__ */ new WeakMap(), stack = [];
  outer: for (; ; ) {
    if (typeof u != "object" || u === null) {
      if (!isLeaf(u))
        return !1;
    } else {
      let value3 = u, cached3 = cache2.get(value3);
      if (cached3 === !1)
        return !1;
      if (cached3 === void 0) {
        let isArray2 = Array.isArray(value3);
        if (!isArray2) {
          let prototype = Object.getPrototypeOf(value3);
          if (prototype !== null && prototype !== Object.prototype && Object.getPrototypeOf(prototype) !== null)
            return !1;
        }
        cache2.set(value3, !1), stack.push({
          value: value3,
          keys: isArray2 ? value3.length : Object.keys(value3),
          index: 0
        });
      }
    }
    for (; stack.length > 0; ) {
      let frame = stack[stack.length - 1], keys3 = frame.keys;
      if (typeof keys3 == "number") {
        if (frame.index < keys3) {
          u = frame.value[frame.index++];
          continue outer;
        }
      } else if (frame.index < keys3.length) {
        u = frame.value[keys3[frame.index++]];
        continue outer;
      }
      cache2.set(frame.value, !0), stack.pop();
    }
    return !0;
  }
}
function isJson(u) {
  return isTree(u, isJsonLeaf);
}
var Json = /* @__PURE__ */ new Declaration([], () => (input, ast, options) => isJson(input) ? sameExit : fail5(new InvalidType(ast, input, options)), {
  representation: {
    id: "effect/schema/Json",
    payload: null
  },
  expected: "JSON value",
  toCodecJson: () => {
  },
  toCodecStringTree: () => unknownToStringTree
}), MutableJson = /* @__PURE__ */ annotate(Json, {
  representation: {
    id: "effect/schema/MutableJson",
    payload: null
  }
}), unknownToJson = /* @__PURE__ */ new Link(Json, /* @__PURE__ */ passthrough3()), objectKeywordToJson = /* @__PURE__ */ new Link(/* @__PURE__ */ new Union([/* @__PURE__ */ new Arrays(!1, [], [Json]), /* @__PURE__ */ new Objects([], [/* @__PURE__ */ new IndexSignature(string2, Json)])]), /* @__PURE__ */ passthrough3());
function isStringTree(u) {
  return isTree(u, isStringTreeLeaf);
}
var StringTree = /* @__PURE__ */ new Declaration([], () => (input, ast, options) => isStringTree(input) ? sameExit : fail5(new InvalidType(ast, input, options)), {
  expected: "StringTree",
  toCodecStringTree: () => {
  }
}), unknownToStringTree = /* @__PURE__ */ new Link(StringTree, /* @__PURE__ */ passthrough3());

// ../../node_modules/effect/dist/internal/schema/interpreter.js
var flatMapTransformation = (result3, current, f) => result3 === sameExit ? f(current) : flatMapEager2(result3, f);
function compileTransformation(transformation) {
  let apply2 = compileTransformationUnsafe(transformation);
  return (result3, current, options) => {
    try {
      return apply2(result3, current, options);
    } catch (error) {
      return die3(error);
    }
  };
}
function compileTransformationUnsafe(transformation) {
  if (transformation._tag === "Middleware")
    return (result3, current, options) => {
      let transformed = result3 === sameExit ? transformation.decode(succeed7(toOption(current)), options) : transformation.decode(mapEager2(result3, toOption), options);
      return fromOptionalEffect(transformed);
    };
  let getter = transformation.decode;
  switch (getter._tag) {
    case "Passthrough":
      return (result3, current) => result3 === sameExit ? succeed7(current) : result3;
    case "Transform": {
      let transform3 = (value3) => value3 === missing ? missingExit : succeed7(getter.transform(value3));
      return (result3, current) => flatMapTransformation(result3, current, transform3);
    }
    case "TransformOptional": {
      let transform3 = (value3) => fromOptionExit(getter.transform(toOption(value3)));
      return (result3, current) => flatMapTransformation(result3, current, transform3);
    }
    case "TransformEffect":
      return (result3, current, options) => flatMapTransformation(result3, current, (value3) => value3 === missing ? missingExit : getter.transform(value3, options));
    case "TransformOptionalEffect":
      return (result3, current, options) => flatMapTransformation(result3, current, (value3) => fromOptionalEffect(getter.transform(toOption(value3), options)));
  }
}
var fromOptionalEffect = (effect2) => flatMapEager2(effect2, fromOptionExit), wrapEncoding = (ast, input, options, effect2) => catchCause3(effect2, (cause) => failCauseSync2(() => map6(cause, (issue) => new Encoding(ast, issue, input, options))));
function makeConstructorParser(descriptor, compile2) {
  let transform3 = compileTransformation(descriptor.link.transformation), sourceParser;
  return (input, options) => {
    if (input === missing) return missingExit;
    if (descriptor.isConstructed(input)) return sameExit;
    let result3 = (sourceParser ??= compile2(descriptor.link.to))(input, options);
    return transform3(result3, input, options);
  };
}
function withDefault2(ast, parser) {
  let defaultValue = ast.context.constructorDefault;
  return (input, options) => {
    if (input !== missing && input !== void 0) return parser(input, options);
    let result3 = defaultValue;
    if (effectIsExit(result3) && result3._tag === "Success") {
      let local = parser(result3[args], options);
      return local === sameExit ? result3 : local;
    }
    return flatMapEager2(wrapEncoding(ast, input, options, result3), (value3) => {
      let local = parser(value3, options);
      return local === sameExit ? succeed7(value3) : local;
    });
  };
}
function compileField(ast, compile2) {
  let parser = compile2(ast);
  return ast.context?.constructorDefault === void 0 ? parser : withDefault2(ast, parser);
}
function compile(ast, compile2, compileField2, base, specialize) {
  if (ast._tag === "Declaration")
    for (let parameter of ast.typeParameters) compile2(parameter);
  let descriptor = compileField2 ? getConstructorDescriptor(ast) : void 0, parser = descriptor ? makeConstructorParser(descriptor, compile2) : base ?? ast.getParser(compile2, compileField2), checks = ast.checks, links = ast.encoding, transformations = links?.map((link2) => compileTransformation(link2.transformation)), encodingChecks = ast.encodingChecks;
  if (!links && !checks && !encodingChecks)
    return parser;
  let encodingParsers, parseChecks = (input, options) => {
    let result3 = parser(input, options);
    try {
      if (encodingChecks && !options.disableChecks)
        if (effectIsExit(result3)) {
          if (result3._tag === "Success") {
            let output = result3 === sameExit ? input : result3[args];
            if (input !== missing && output !== missing) {
              let issues = collectIssues(encodingChecks, input, void 0, ast, options);
              issues && (result3 = fail5(new Composite(ast, issues, input, options)));
            }
          }
        } else
          result3 = flatMap5(result3, (value3) => {
            if (input !== missing && value3 !== missing) {
              let issues = collectIssues(encodingChecks, input, void 0, ast, options);
              if (issues)
                return fail5(new Composite(ast, issues, input, options));
            }
            return succeed6(value3);
          });
      if (checks && !options.disableChecks)
        if (effectIsExit(result3)) {
          if (result3._tag === "Success") {
            let value3 = result3 === sameExit ? input : result3[args];
            if (value3 === missing) return result3;
            let issues = collectIssues(checks, value3, void 0, ast, options);
            issues && (result3 = fail5(new Composite(ast, issues, value3, options)));
          }
        } else
          result3 = flatMap5(result3, (value3) => {
            if (value3 !== missing) {
              let issues = collectIssues(checks, value3, void 0, ast, options);
              if (issues)
                return fail5(new Composite(ast, issues, value3, options));
            }
            return succeed6(value3);
          });
      return result3;
    } catch (error) {
      return die3(error);
    }
  }, parseLocal = specialize === void 0 ? parseChecks : specialize(parseChecks);
  return links ? (input, options) => {
    let parsers = encodingParsers ??= links.map((link2) => compile2(link2.to)), current = input, result3 = parsers[parsers.length - 1](input, options);
    for (let i = links.length - 1; i >= 0; i--)
      if (result3 = transformations[i](result3, current, options), i !== 0) {
        let next2 = parsers[i - 1];
        result3._tag === "Success" ? (current = result3[args], result3 = next2(current, options)) : result3 = flatMapEager2(result3, (value3) => {
          let nextResult = next2(value3, options);
          return nextResult === sameExit ? succeed7(value3) : nextResult;
        });
      }
    if (result3._tag === "Success") {
      let value3 = result3[args], local = parseLocal(value3, options);
      return local === sameExit ? result3 : local;
    }
    return result3 = wrapEncoding(ast, input, options, result3), flatMapEager2(result3, (value3) => {
      let local = parseLocal(value3, options);
      return local === sameExit ? succeed7(value3) : local;
    });
  } : parseLocal;
}

// ../../node_modules/effect/dist/internal/schema/compilerRegistry.js
var invalid3 = /* @__PURE__ */ Symbol(), cache = /* @__PURE__ */ new WeakMap(), compiler, compilerAdaptersEnabled = !1;
var decodeChild = (ast) => compilerAdaptersEnabled ? lazyParser(resolve2, ast, "parser") : resolve2(ast).parser, makeChild = (ast) => compilerAdaptersEnabled ? lazyParser(resolve2, ast, "makeEffect") : resolve2(ast).makeEffect, makeField = (ast) => compileField(ast, makeChild), InterpretedEntry = class {
  ast;
  constructor(ast) {
    this.ast = ast;
  }
  get decodeEffect() {
    return this.cachedDecodeEffect ??= compile(this.ast, decodeChild);
  }
  get parser() {
    return this.decodeEffect;
  }
  get makeEffect() {
    return this.cachedMakeEffect ??= compile(this.ast, makeChild, makeField);
  }
}, CompilerEntry = class extends InterpretedEntry {
  compiled;
  resolve;
  constructor(ast, compiled, resolve3) {
    super(ast), this.compiled = compiled, this.resolve = resolve3;
  }
  save(key5, value3) {
    return Object.defineProperty(this, key5, {
      value: value3
    }), value3;
  }
  operation(key5) {
    let compiled = this.compiled;
    return typeof compiled == "function" ? compiled(this.ast, this.resolve, key5) : compiled?.[key5];
  }
  get is() {
    return this.save("is", this.operation("is"));
  }
  get decode() {
    return this.save("decode", this.operation("decode"));
  }
  get make() {
    return this.save("make", this.operation("make"));
  }
  get compiledMakeEffect() {
    return this.save("compiledMakeEffect", this.operation("makeEffect"));
  }
  get decodeEffect() {
    return this.save("decodeEffect", this.operation("decodeEffect") ?? compile(this.ast, (ast) => lazyParser(this.resolve, ast, "parser")));
  }
  get parser() {
    let decode5 = this.decode;
    return decode5 === void 0 ? this.decodeEffect : this.save("parser", withDecode(decode5, () => this.decodeEffect));
  }
  get makeEffect() {
    let makeEffect2 = this.compiledMakeEffect;
    if (makeEffect2 !== void 0) return this.save("makeEffect", makeEffect2);
    let child = (ast) => lazyParser(this.resolve, ast, "makeEffect");
    return this.save("makeEffect", compile(this.ast, child, (ast) => compileField(ast, child)));
  }
};
function withDecode(fastDecode, decodeEffect3) {
  let detailed;
  return (input, options) => {
    if (input !== missing)
      try {
        let value3 = fastDecode(input, options);
        if (value3 !== invalid3) return value3 === input ? sameExit : succeed7(value3);
      } catch (error) {
        return die3(error);
      }
    return (detailed ??= decodeEffect3())(input, options);
  };
}
function lazyParser(resolve3, ast, operation) {
  let entry = resolve3(ast);
  if (entry.compiled === void 0 || Object.hasOwn(entry, operation))
    return entry[operation];
  let parser;
  return (input, options) => (parser ??= entry[operation])(input, options);
}
function resolve2(ast) {
  let cached3 = cache.get(ast);
  if (cached3 !== void 0) return cached3;
  let entry = compiler === void 0 ? new InterpretedEntry(ast) : new CompilerEntry(ast, compiler(ast, resolve2), resolve2);
  return cache.set(ast, entry), entry;
}

// ../../node_modules/effect/dist/SchemaParser.js
function makeEffect(schema) {
  let ast = schema.ast, parser;
  return (input, options) => (parser ??= runWithCompiler(constructorCompiler, toType(ast)))(input, options?.disableChecks ? options?.parseOptions ? {
    ...options.parseOptions,
    disableChecks: !0
  } : {
    disableChecks: !0
  } : options?.parseOptions);
}
function makeOption(schema) {
  let parser = makeEffect(schema);
  return (input, options) => {
    let exit3 = runSyncExit2(parser(input, options));
    return isSuccess4(exit3) ? some2(exit3.value) : (getSchemaIssueOrThrow(exit3.cause, "Option adapter can only return none for schema issues"), none2());
  };
}
function make20(schema) {
  return makeConstructorSync(toType(schema.ast));
}
function is(schema) {
  return _is(schema.ast);
}
function makeIs(ast) {
  if (!compilerAdaptersEnabled) {
    let parser2 = asExit(run2(ast));
    return (input) => {
      let exit3 = parser2(input, defaultParseOptions);
      return isSuccess4(exit3) ? !0 : (getSchemaIssueOrThrow(exit3.cause, "Type guard adapter can only return false for schema issues"), !1);
    };
  }
  let entry = resolve2(ast), guard = entry.is;
  if (guard !== void 0)
    return (input) => {
      try {
        return guard(input, defaultParseOptions);
      } catch (error) {
        return getSchemaIssueOrThrow(die2(error), "Type guard adapter can only return false for schema issues"), !1;
      }
    };
  let parser = entry.parser;
  return (input) => {
    let exit3 = runSyncExit2(parserResult(parser(input, defaultParseOptions), input));
    return isSuccess4(exit3) ? !0 : (getSchemaIssueOrThrow(exit3.cause, "Type guard adapter can only return false for schema issues"), !1);
  };
}
function _is(ast) {
  let typeAST = toType(ast), guard = (input) => (guard = makeIs(typeAST), guard(input));
  return (input) => guard(input);
}
function _issue(ast) {
  let parser = run2(ast);
  return (input, options) => {
    let exit3 = runSyncExit2(parser(input, options));
    if (!isSuccess4(exit3))
      return getSchemaIssueOrThrow(exit3.cause, "Issue adapter can only return schema issues");
  };
}
function asserts(schema, input) {
  let ast = toType(schema.ast), result3 = resolve2(ast).parser(input, defaultParseOptions), exit3 = runSyncExit2(parserResult(result3, input));
  if (isFailure4(exit3)) {
    let issue = getSchemaIssueOrThrow(exit3.cause, "Assertion adapter can only throw schema issues");
    throw new Error("Schema validation failed", {
      cause: issue
    });
  }
}
function decodeUnknownEffect(schema, options) {
  let parser = run2(schema.ast);
  return options === void 0 ? parser : (input, overrideOptions) => parser(input, mergeParseOptions(options, overrideOptions));
}
var decodeEffect = decodeUnknownEffect;
function decodeUnknownExit(schema, options) {
  return asExit(decodeUnknownEffect(schema, options));
}
function decodeUnknownOption(schema, options) {
  return asOption(decodeUnknownEffect(schema, options));
}
var decodeOption = decodeUnknownOption;
function decodeUnknownResult(schema, options) {
  return asResult(decodeUnknownEffect(schema, options));
}
function decodeUnknownSync(schema, options) {
  return compilerAdaptersEnabled ? makeSync(schema.ast, options) : asSync(decodeUnknownEffect(schema, options));
}
var decodeSync = decodeUnknownSync;
function encodeUnknownEffect(schema, options) {
  let parser = run2(flip3(schema.ast));
  return options === void 0 ? parser : (input, overrideOptions) => parser(input, mergeParseOptions(options, overrideOptions));
}
var encodeEffect = encodeUnknownEffect;
function encodeUnknownExit(schema, options) {
  return asExit(encodeUnknownEffect(schema, options));
}
function encodeUnknownOption(schema, options) {
  return asOption(encodeUnknownEffect(schema, options));
}
var encodeOption = encodeUnknownOption;
function encodeUnknownResult(schema, options) {
  return asResult(encodeUnknownEffect(schema, options));
}
function encodeUnknownSync(schema, options) {
  return compilerAdaptersEnabled ? makeSync(flip3(schema.ast), options) : asSync(encodeUnknownEffect(schema, options));
}
var encodeSync = encodeUnknownSync, mergeParseOptions = (options, overrideOptions) => overrideOptions ? {
  ...options,
  ...overrideOptions
} : options, getValue = (value3) => value3 === missing ? fail5(new InvalidValue()) : succeed6(value3);
function run2(ast) {
  return runWithCompiler(normalCompiler, ast);
}
function parserResult(result3, input) {
  return result3 === sameExit ? succeed6(input) : effectIsExit(result3) ? result3[args] === missing ? getValue(missing) : result3 : flatMapEager2(result3, getValue);
}
function runWithCompiler(compiler2, ast) {
  let parser;
  return (input, options) => {
    let result3 = (parser ??= compiler2(ast))(input, options ?? defaultParseOptions);
    return result3 === sameExit ? succeed6(input) : effectIsExit(result3) ? result3[args] === missing ? getValue(missing) : result3 : flatMapEager2(result3, getValue);
  };
}
function asExit(parser) {
  return (input, options) => runSyncExit2(parser(input, options));
}
function asOption(parser) {
  let parserExit = asExit(parser);
  return (input, options) => {
    let exit3 = parserExit(input, options);
    return isSuccess4(exit3) ? some2(exit3.value) : (getSchemaIssueOrThrow(exit3.cause, "Option adapter can only return none for schema issues"), none2());
  };
}
function asResult(parser) {
  let parserExit = asExit(parser);
  return (input, options) => {
    let exit3 = parserExit(input, options);
    return isSuccess4(exit3) ? succeed2(exit3.value) : fail2(getSchemaIssueOrThrow(exit3.cause, "Result adapter can only return schema issues"));
  };
}
function makeSync(ast, options) {
  let run4;
  return (input, overrideOptions) => (run4 ??= makeSyncEntry(resolve2(ast), options))(input, overrideOptions);
}
function makeSyncEntry(entry, options) {
  let decode5 = entry.decode, detailed, run4 = decode5 === void 0 ? (input, parseOptions = defaultParseOptions) => (detailed ??= makeDetailedSync(entry))(input, parseOptions) : (input, parseOptions = defaultParseOptions) => {
    if (input === missing)
      return (detailed ??= makeDetailedSync(entry))(input, parseOptions);
    let output;
    try {
      output = decode5(input, parseOptions);
    } catch (error) {
      throw getSchemaIssueOrThrow(die2(error), "Sync adapter can only throw schema issues"), error;
    }
    return output !== invalid3 ? output : (detailed ??= makeDetailedSync(entry))(input, parseOptions);
  };
  return options === void 0 ? run4 : (input, overrideOptions) => run4(input, mergeParseOptions(options, overrideOptions));
}
function makeDetailedSync(entry) {
  return asSync(runWithCompiler(() => entry.decodeEffect, entry.ast));
}
function asSync(parser) {
  let parserExit = asExit(parser);
  return (input, options) => {
    let exit3 = parserExit(input, options);
    if (isSuccess4(exit3))
      return exit3.value;
    let issue = getSchemaIssueOrThrow(exit3.cause, "Sync adapter can only throw schema issues");
    throw new Error("Schema validation failed", {
      cause: issue
    });
  };
}
function runSync3(effect2, message) {
  let exit3 = runSyncExit2(effect2);
  if (isSuccess4(exit3))
    return exit3.value;
  let issue = getSchemaIssueOrThrow(exit3.cause, message);
  throw new Error("Schema validation failed", {
    cause: issue
  });
}
var constructorDefectMessage = "Constructor adapter can only throw schema issues";
function throwConstructorDefect(error) {
  throw new Error(constructorDefectMessage, {
    cause: die2(error)
  });
}
function makeConstructorSync(ast) {
  let entry;
  return (input, options) => constructSync(entry ??= resolve2(ast), input, options);
}
function constructSync(entry, input, options) {
  let parseOptions = options?.disableChecks ? options.parseOptions ? {
    ...options.parseOptions,
    disableChecks: !0
  } : {
    disableChecks: !0
  } : options?.parseOptions ?? defaultParseOptions, make29 = entry.make;
  if (make29 !== void 0 && input !== missing) {
    let output;
    try {
      output = make29(input, parseOptions);
    } catch (error) {
      throwConstructorDefect(error);
    }
    if (output !== invalid3 && output !== missing) return output;
  }
  return runSync3(parserResult(entry.makeEffect(input, parseOptions), input), constructorDefectMessage);
}
function makeClassSync(ast, input, options, construct) {
  let entry = resolve2(ast), descriptor = getConstructorDescriptor(ast);
  if (descriptor === void 0 || entry.make !== void 0 || entry.compiledMakeEffect !== void 0)
    return constructSync(entry, input, options);
  if (descriptor.isConstructed(input)) return input;
  let fields = constructSync((entry.resolve ?? resolve2)(descriptor.link.to), input, options);
  try {
    return construct(fields);
  } catch (error) {
    throwConstructorDefect(error);
  }
}
var normalCompiler = (ast) => resolve2(ast).parser, constructorCompiler = (ast) => resolve2(ast).makeEffect;

// ../../node_modules/effect/dist/internal/schema/make.js
var TypeId29 = "~effect/Schema/Schema", RebuildOptions = /* @__PURE__ */ Symbol(), SchemaProto = {
  [TypeId29]: TypeId29,
  get make() {
    let value3 = make20(this);
    return Object.defineProperty(this, "make", {
      value: value3,
      enumerable: !0
    }), value3;
  },
  get makeEffect() {
    let value3 = makeEffect(this);
    return Object.defineProperty(this, "makeEffect", {
      value: value3,
      enumerable: !0
    }), value3;
  },
  get makeOption() {
    let value3 = makeOption(this);
    return Object.defineProperty(this, "makeOption", {
      value: value3,
      enumerable: !0
    }), value3;
  },
  pipe() {
    return pipeArguments(this, arguments);
  },
  annotate(annotations) {
    return this.rebuild(annotate(this.ast, annotations));
  },
  annotateKey(annotations) {
    return this.rebuild(annotateKey(this.ast, annotations));
  },
  check(...checks) {
    return this.rebuild(appendChecks(this.ast, checks));
  },
  rebuild(ast) {
    return make21(ast, this[RebuildOptions]);
  }
};
function make21(ast, options) {
  function Schema() {
  }
  let self = Object.setPrototypeOf(Schema, SchemaProto);
  return options && (Object.hasOwn(options, "name") || Object.hasOwn(options, "length") || Object.hasOwn(options, "__proto__")) ? Object.defineProperties(self, Object.getOwnPropertyDescriptors({
    ...options
  })) : Object.assign(self, options), self[RebuildOptions] = options, self.ast = ast, self;
}

// ../../node_modules/effect/dist/internal/jsonSchema.js
function getSubschemaKind(keyword) {
  switch (keyword) {
    case "$defs":
    case "properties":
    case "patternProperties":
    case "dependentSchemas":
      return "map";
    case "allOf":
    case "anyOf":
    case "oneOf":
    case "prefixItems":
      return "array";
    case "not":
    case "additionalProperties":
    case "propertyNames":
    case "unevaluatedProperties":
    case "items":
    case "contains":
    case "unevaluatedItems":
    case "if":
    case "then":
    case "else":
    case "contentSchema":
      return "schema";
  }
}

// ../../node_modules/effect/dist/JsonPointer.js
function escapeToken(token) {
  return token.replace(/~/g, "~0").replace(/\//g, "~1");
}
function unescapeToken(token) {
  return token.replace(/~1/g, "/").replace(/~0/g, "~");
}
function formatUriFragmentToken(token) {
  return encodeURI(escapeToken(token)).replace(/#/g, "%23");
}
function decodeUriFragment(fragment) {
  if (fragment.length === 0 || fragment === "#") return "";
  if (!fragment.startsWith("#")) return;
  let encoded = fragment.slice(1);
  try {
    if (encodeURI(encoded).replace(/%25/g, "%").replace(/#/g, "%23") !== encoded) return;
    let pointer = decodeURIComponent(encoded);
    return pointer.startsWith("/") && !/~(?:[^01]|$)/.test(pointer) ? pointer : void 0;
  } catch {
    return;
  }
}
function parseUriFragment(fragment) {
  let pointer = decodeUriFragment(fragment);
  return pointer === void 0 ? void 0 : pointer.length === 0 ? [] : pointer.slice(1).split("/").map(unescapeToken);
}
function formatUriFragment(path) {
  return path.reduce((fragment, token) => `${fragment}/${formatUriFragmentToken(token)}`, "#");
}

// ../../node_modules/effect/dist/JsonSchema.js
var META_SCHEMA_URI_DRAFT_07 = "http://json-schema.org/draft-07/schema#", META_SCHEMA_URI_DRAFT_2020_12 = "https://json-schema.org/draft/2020-12/schema";
function isMetaSchemaUri(value3, uri) {
  return value3 === uri || value3 === (uri.endsWith("#") ? uri.slice(0, -1) : `${uri}#`);
}
function toDocumentDraft07(document) {
  return {
    dialect: "draft-07",
    ...convertDocument(document, draft07Adapter)
  };
}
function transformSchema(node, transform3) {
  return walk(node, !1, !0);
  function walk(node2, inheritedResource, isRoot = !1) {
    if (!isObject(node2)) return node2;
    let inEmbeddedResource = inheritedResource || !isRoot && createsResource(node2.$id), out = {};
    for (let key5 of Object.keys(node2)) {
      let value3 = node2[key5], transformed = value3;
      switch (getSubschemaKind(key5)) {
        case "map":
          transformed = mapObject(value3, (value4) => walk(value4, inEmbeddedResource)) ?? value3;
          break;
        case "array":
          transformed = Array.isArray(value3) ? value3.map((value4) => walk(value4, inEmbeddedResource)) : value3;
          break;
        case "schema":
          transformed = walk(value3, inEmbeddedResource);
      }
      assignProperty(out, key5, transformed);
    }
    return transform3(out, inEmbeddedResource), out;
  }
}
function rewriteRefs(schema, rewrite) {
  return transformSchema(schema, (schema2) => {
    rewriteSchemaRef(schema2, rewrite);
  });
}
function rewriteSchemaRef(schema, rewrite) {
  typeof schema.$ref == "string" && assignProperty(schema, "$ref", rewrite(schema.$ref, "$ref")), typeof schema.$dynamicRef == "string" && assignProperty(schema, "$dynamicRef", rewrite(schema.$dynamicRef, "$dynamicRef"));
}
function mapObject(value3, f) {
  if (!isObject(value3)) return;
  let out = {};
  for (let key5 of Object.keys(value3))
    assignProperty(out, key5, f(value3[key5], key5));
  return out;
}
function runConverter(adapter, options, use) {
  let locations = /* @__PURE__ */ new Map(), references = [], rootUri = ROOT_URI;
  function convert(root, sourcePath = [], targetPath = []) {
    if (sourcePath.length === 0 && options?.trackIds) {
      let id2 = isObject(root) ? getResourceId(root) : void 0;
      rootUri = resolveResourceUri(id2, ROOT_URI) ?? ROOT_URI;
    }
    return loop(root, sourcePath, targetPath, {
      sourceRoot: [],
      targetRoot: [],
      uri: rootUri
    });
  }
  function finish() {
    for (let [out2, value3, sourceResource] of references) {
      let reference = value3, resolved = resolveUrl(value3, sourceResource);
      if (resolved !== void 0) {
        let sourcePointer = parseUriFragment(resolved.hash);
        if (resolved.hash = "", sourcePointer !== void 0) {
          let targetPath = locations.get(locationKey(resolved.href, sourcePointer));
          targetPath !== void 0 && (reference = relocateReference(value3, targetPath));
        }
      }
      assignProperty(out2, "$ref", reference);
    }
  }
  let out = use(convert);
  return finish(), out;
  function loop(node, sourcePath, targetPath, resourceScope) {
    if (typeof node == "boolean")
      return recordLocations(sourcePath, targetPath, resourceScope), options?.booleanAdapter?.(node) ?? node;
    if (!isObject(node)) return node;
    let currentResourceScope = resourceScope, id2 = getResourceId(node);
    if (sourcePath.length > 0 && options?.trackIds && createsResource(id2)) {
      let uri = resolveResourceUri(id2, resourceScope.uri);
      uri !== void 0 && (currentResourceScope = {
        parent: resourceScope,
        sourceRoot: sourcePath,
        targetRoot: targetPath,
        uri
      });
    }
    recordLocations(sourcePath, targetPath, currentResourceScope);
    let currentResource = currentResourceScope.uri, context3 = {
      isDocumentRoot: sourcePath.length === 0,
      schema(value3, sourceKey, targetKey = sourceKey) {
        return loop(value3, [...sourcePath, sourceKey], [...targetPath, targetKey], currentResourceScope);
      },
      schemaAt(value3, sourceSuffix, targetSuffix) {
        return loop(value3, [...sourcePath, ...sourceSuffix], [...targetPath, ...targetSuffix], currentResourceScope);
      },
      schemaArray(value3, sourceKey, targetKey = sourceKey) {
        return Array.isArray(value3) ? value3.map((item, index2) => loop(item, [...sourcePath, sourceKey, String(index2)], [...targetPath, targetKey, String(index2)], currentResourceScope)) : value3;
      },
      schemaMap(value3, sourceKey, targetKey = sourceKey) {
        return isObject(value3) ? mapObject(value3, (item, key5) => loop(item, [...sourcePath, sourceKey, key5], [...targetPath, targetKey, key5], currentResourceScope)) : value3;
      },
      reference(out2, value3) {
        typeof value3 == "string" ? references.push([out2, value3, currentResource]) : assignProperty(out2, "$ref", value3);
      }
    };
    return adapter(node, context3);
  }
  function getResourceId(schema) {
    return options?.ignoreRefSiblings === !0 && typeof schema.$ref == "string" ? void 0 : schema.$id;
  }
  function recordLocations(sourcePath, targetPath, scope3) {
    scope3.parent !== void 0 && recordLocations(sourcePath, targetPath, scope3.parent), locations.set(locationKey(scope3.uri, sourcePath.slice(scope3.sourceRoot.length)), targetPath.slice(scope3.targetRoot.length));
  }
}
var ROOT_URI = "https://effect.invalid/.json-schema/";
function resolveUrl(value3, base) {
  return URL.canParse(value3, base) ? new URL(value3, base) : void 0;
}
function resolveResourceUri(value3, base) {
  if (typeof value3 != "string") return;
  let url = resolveUrl(value3, base);
  if (url !== void 0)
    return url.hash = "", url.href;
}
function relocateReference(reference, targetPath) {
  let index2 = reference.indexOf("#");
  return index2 === -1 && targetPath.length === 0 ? reference : `${index2 === -1 ? reference : reference.slice(0, index2)}${formatUriFragment(targetPath)}`;
}
function locationKey(resource, pointer) {
  return `${resource}\0${JSON.stringify(pointer)}`;
}
function createsResource(id2) {
  return typeof id2 == "string" && id2.length > 0 && id2[0] !== "#";
}
function convertDocument(document, adapter, options) {
  return runConverter(adapter, {
    ...options,
    trackIds: !0
  }, (convert) => ({
    schema: convert(document.schema),
    definitions: mapObject(document.definitions, (definition, key5) => convert(definition, ["$defs", key5], ["definitions", key5]))
  }));
}
var SCHEMA_MAP_KEYWORDS = /* @__PURE__ */ new Set(["properties", "patternProperties"]), SCHEMA_ARRAY_KEYWORDS = /* @__PURE__ */ new Set(["allOf", "anyOf", "oneOf"]), JSON_SCHEMA_SINGLE_KEYWORDS = /* @__PURE__ */ new Set(["not", "additionalProperties", "propertyNames", "contains", "if", "then", "else", "contentSchema"]);
function convertSubschemaKeyword(out, key5, value3, context3, singleKeywords, mapKeywords = SCHEMA_MAP_KEYWORDS) {
  let converted;
  if (mapKeywords.has(key5)) converted = context3.schemaMap(value3, key5);
  else if (SCHEMA_ARRAY_KEYWORDS.has(key5)) converted = context3.schemaArray(value3, key5);
  else if (singleKeywords.has(key5)) converted = context3.schema(value3, key5);
  else return !1;
  return assignProperty(out, key5, converted), !0;
}
var PRE_2020_TO_2020_COLLISIONS = ["$anchor", "$defs", "$dynamicAnchor", "$dynamicRef", "$vocabulary", "contentSchema", "dependentRequired", "dependentSchemas", "maxContains", "minContains", "prefixItems", "unevaluatedItems", "unevaluatedProperties"], DRAFT_07_TO_2020_COLLISIONS = [...PRE_2020_TO_2020_COLLISIONS, "deprecated"], OPEN_API_30_TO_2020_COLLISIONS = [...PRE_2020_TO_2020_COLLISIONS, "$comment", "$id", "$schema", "const", "contains", "contentEncoding", "contentMediaType", "else", "examples", "if", "patternProperties", "propertyNames", "then"], ANCHOR_REGEXP = /^[A-Za-z_][-A-Za-z0-9._]*$/, LEGACY_ID_FRAGMENT_REGEXP = /^[A-Za-z][-A-Za-z0-9._:]*$/;
function unsupported2(keyword, dialect, details) {
  throw new Error(`Cannot convert JSON Schema keyword "${keyword}" to ${dialect}: ${details}`);
}
function rejectKeywordCollisions(source, keywords, targetDialect, sourceDialect) {
  for (let keyword of keywords)
    Object.hasOwn(source, keyword) && unsupported2(keyword, targetDialect, `it is not active in ${sourceDialect} but would become active in the target`);
}
var DRAFT_07_TARGET_COLLISIONS = ["additionalItems", "definitions", "dependencies"];
function convertMetaSchemaKeyword(out, value3, context3, targetUri, targetDialect) {
  context3.isDocumentRoot ? assignProperty(out, "$schema", isMetaSchemaUri(value3, META_SCHEMA_URI_DRAFT_2020_12) ? targetUri : value3) : isMetaSchemaUri(value3, META_SCHEMA_URI_DRAFT_2020_12) || unsupported2("$schema", targetDialect, "an embedded resource cannot declare a different dialect");
}
function draft07Adapter(source, context3) {
  rejectKeywordCollisions(source, DRAFT_07_TARGET_COLLISIONS, "Draft-07", "Draft 2020-12");
  let out = {}, reference, prefixItems, items;
  for (let key5 of Object.keys(source)) {
    let value3 = source[key5];
    if (!convertSubschemaKeyword(out, key5, value3, context3, JSON_SCHEMA_SINGLE_KEYWORDS))
      switch (key5) {
        case "$ref":
          reference = value3;
          break;
        case "$schema":
          convertMetaSchemaKeyword(out, value3, context3, META_SCHEMA_URI_DRAFT_07, "Draft-07");
          break;
        case "$id":
        case "$anchor":
          break;
        case "$defs":
          assignProperty(out, "definitions", context3.schemaMap(value3, key5, "definitions"));
          break;
        case "prefixItems":
          prefixItems = value3;
          break;
        case "items":
          items = value3;
          break;
        case "dependentRequired":
        case "dependentSchemas":
        case "minContains":
        case "maxContains":
          break;
        case "$dynamicRef":
        case "$dynamicAnchor":
        case "$vocabulary":
        case "unevaluatedProperties":
        case "unevaluatedItems":
          unsupported2(key5, "Draft-07", "the target dialect has no equivalent");
        case "required":
        case "enum":
          if (Array.isArray(value3) && value3.length === 0) break;
          assignProperty(out, key5, value3);
          break;
        default:
          assignProperty(out, key5, value3);
      }
  }
  if (convertTuple(out, prefixItems, items, context3), Object.hasOwn(source, "contains")) {
    let minContains = source.minContains, maxContains = source.maxContains;
    (minContains !== void 0 && minContains !== 1 || maxContains !== void 0) && unsupported2("minContains/maxContains", "Draft-07", "contains cardinality cannot be represented"), Object.hasOwn(source, "minContains") && assignProperty(out, "minContains", minContains);
  } else
    Object.hasOwn(source, "minContains") && assignProperty(out, "minContains", source.minContains), Object.hasOwn(source, "maxContains") && assignProperty(out, "maxContains", source.maxContains);
  return convertDependencies(source, out, context3, "draft-07"), convertLegacyId(source, out, "$id", "Draft-07"), Array.isArray(source.enum) && source.enum.length === 0 && appendAllOf(out, {
    not: {}
  }), convertReference(out, reference, context3), out;
}
function convertTuple(out, prefixItems, items, context3) {
  if (prefixItems === void 0) {
    items !== void 0 && assignProperty(out, "items", context3.schema(items, "items"));
    return;
  }
  assignProperty(out, "items", context3.schemaArray(prefixItems, "prefixItems", "items")), items !== void 0 && assignProperty(out, "additionalItems", context3.schema(items, "items", "additionalItems"));
}
function convertReference(out, reference, context3) {
  if (reference !== void 0)
    if (typeof reference == "string" && Object.keys(out).length > 0) {
      let referenceSchema = {};
      context3.reference(referenceSchema, reference), appendAllOf(out, referenceSchema);
    } else
      context3.reference(out, reference);
}
function convertDependencies(source, out, context3, targetDialect) {
  let dependentRequired = isObject(source.dependentRequired) ? source.dependentRequired : void 0, dependentSchemas = isObject(source.dependentSchemas) ? source.dependentSchemas : void 0;
  if (dependentRequired === void 0 && dependentSchemas === void 0) return;
  let dependencies = {}, keys3 = /* @__PURE__ */ new Set([...Object.keys(dependentRequired ?? {}), ...Object.keys(dependentSchemas ?? {})]);
  for (let key5 of keys3) {
    let required2 = dependentRequired?.[key5], dependency = dependentSchemas?.[key5], omitRequired = targetDialect === "draft-04" && Array.isArray(required2) && required2.length === 0;
    dependency === void 0 ? omitRequired || assignProperty(dependencies, key5, required2) : required2 === void 0 || omitRequired ? assignProperty(dependencies, key5, context3.schemaAt(dependency, ["dependentSchemas", key5], ["dependencies", key5])) : assignProperty(dependencies, key5, {
      allOf: [context3.schemaAt(dependency, ["dependentSchemas", key5], ["dependencies", key5, "allOf", "0"]), {
        required: required2
      }]
    });
  }
  Object.keys(dependencies).length > 0 && assignProperty(out, "dependencies", dependencies);
}
function appendAllOf(out, schema) {
  Array.isArray(out.allOf) ? out.allOf.push(schema) : assignProperty(out, "allOf", [schema]);
}
function convertLegacyId(source, out, targetKey, dialect) {
  let id2 = source.$id, anchor = source.$anchor;
  if (anchor === void 0) {
    id2 !== void 0 && assignProperty(out, targetKey, id2);
    return;
  }
  (typeof anchor != "string" || !ANCHOR_REGEXP.test(anchor)) && unsupported2("$anchor", dialect, "the anchor is not valid"), LEGACY_ID_FRAGMENT_REGEXP.test(anchor) || unsupported2("$anchor", dialect, "the anchor cannot be represented as a plain-name fragment identifier"), id2 === void 0 ? assignProperty(out, targetKey, `#${anchor}`) : unsupported2("$anchor", dialect, "it cannot be combined with the schema $id");
}

// ../../node_modules/effect/dist/internal/schema/toCodec.js
function toCodecJson(schema) {
  return make21(toCodecJsonAST(schema.ast), {
    schema
  });
}
var toCodecJsonAST = /* @__PURE__ */ makeCodecDerivation(toCodecJsonASTStep);
function makeCodecDerivation(step, options) {
  let deriveBody = memoize((owner) => {
    let body = replaceContext(owner, void 0), out = step(body, recur2);
    return out === body ? null : out;
  }), recur2 = applyToSelfOrLastLinkEncodingIdempotent((ast) => {
    let derived = deriveBody(getContextOwner(ast));
    if (derived === null) return ast;
    let out = replaceContext(derived, ast.context);
    return ast.context === void 0 ? out : replaceContextLastLink(out, withoutConstructorDefault(ast.context));
  }, options);
  return recur2;
}
function withoutConstructorDefault(context3) {
  return context3.constructorDefault === void 0 ? context3 : new Context(context3.isOptional, context3.isMutable, void 0, context3.annotations);
}
function validateCanonicalObjectPropertyNames(ast) {
  if (ast.propertySignatures.some((ps) => typeof ps.name != "string"))
    throw new globalThis.Error("Objects property names must be strings", {
      cause: ast
    });
}
function makeReorder(getPriority) {
  return (types) => {
    let sortedTypes = [...types].sort((a, b) => getPriority(toEncoded(a)) - getPriority(toEncoded(b)));
    return sortedTypes.some((ast, index2) => ast !== types[index2]) ? sortedTypes : types;
  };
}
var toCodecJsonReorder = /* @__PURE__ */ makeReorder((ast) => {
  switch (ast._tag) {
    case "BigInt":
    case "Symbol":
    case "UniqueSymbol":
      return 0;
    default:
      return 1;
  }
});
function toCodecJsonASTStep(ast, recur2) {
  switch (ast._tag) {
    case "Declaration": {
      let getLink = ast.annotations?.toCodecJson ?? ast.annotations?.toCodec;
      if (!isFunction(getLink))
        return replaceEncoding(ast, [unknownToJson]);
      let typeParameters = ast.typeParameters.map((tp) => make21(toEncoded(tp))), link2 = getLink(typeParameters);
      return link2 === void 0 ? ast : replaceEncoding(ast, [mapLink(link2, recur2)]);
    }
    case "Unknown":
      return replaceEncoding(ast, [unknownToJson]);
    case "ObjectKeyword":
      return replaceEncoding(ast, [objectKeywordToJson]);
    case "Undefined":
    case "Void":
    case "Literal":
    case "Number":
      return ast.toCodecJson();
    case "UniqueSymbol":
    case "Symbol":
    case "BigInt":
      return ast.toCodecStringTree();
    case "Objects":
      return validateCanonicalObjectPropertyNames(ast), ast.recur(recur2, parameterFromString);
    case "Union": {
      let sortedTypes = toCodecJsonReorder(ast.types);
      return sortedTypes !== ast.types ? new Union(sortedTypes, ast.options, ast.annotations, ast.checks, ast.encoding, ast.context, ast.encodingChecks).recur(recur2) : ast.recur(recur2);
    }
    case "Arrays":
    case "Suspend":
      return ast.recur(recur2);
  }
  return ast;
}
function toCodecIso(schema) {
  return make21(toCodecIsoAST(toType(schema.ast)));
}
var toCodecIsoAST = /* @__PURE__ */ memoize((ast) => {
  let out = toCodecIsoASTStep(ast, toCodecIsoAST);
  return out !== ast && ast.context !== void 0 ? replaceContextLastLink(out, withoutConstructorDefault(ast.context)) : out;
});
function toCodecIsoASTStep(ast, recur2) {
  switch (ast._tag) {
    case "Declaration": {
      let getLink = ast.annotations?.toCodecIso ?? ast.annotations?.toCodec;
      if (isFunction(getLink)) {
        let link2 = getLink(ast.typeParameters.map((tp) => make21(tp)));
        return replaceEncoding(ast, [mapLink(link2, recur2)]);
      }
      return ast;
    }
    case "Arrays":
    case "Objects":
    case "Union":
    case "Suspend":
      return ast.recur(recur2);
  }
  return ast;
}
function toCodecStringTree(schema) {
  return make21(toCodecStringTreeAST(schema.ast), {
    schema
  });
}
function toCodecArrayFromSingle(schema) {
  return make21(toCodecArrayFromSingleAST(schema.ast));
}
var toStringTreeReorder = /* @__PURE__ */ makeReorder((ast) => {
  switch (ast._tag) {
    case "Null":
    case "Boolean":
    case "Number":
    case "BigInt":
    case "Symbol":
    case "UniqueSymbol":
      return 0;
    default:
      return 1;
  }
});
function toCodecStringTreeASTStep(ast, recur2, onMissingAnnotation) {
  switch (ast._tag) {
    case "Declaration": {
      let typeParameters = ast.typeParameters.map((tp) => make21(recur2(toEncoded(tp)))), getStringTreeLink = ast.annotations?.toCodecStringTree;
      if (isFunction(getStringTreeLink)) {
        let link3 = getStringTreeLink(typeParameters);
        return link3 === void 0 ? ast : replaceEncoding(ast, [mapLink(link3, recur2)]);
      }
      let getJsonLink = ast.annotations?.toCodecJson, jsonLink = isFunction(getJsonLink) ? getJsonLink(typeParameters) : void 0, getLink = jsonLink === void 0 ? ast.annotations?.toCodec : void 0, link2 = jsonLink ?? (isFunction(getLink) ? getLink(typeParameters) : void 0);
      return link2 === void 0 ? onMissingAnnotation(ast) : replaceEncoding(ast, [mapLink(link2, recur2)]);
    }
    case "Null":
      return replaceEncoding(ast, [nullToString]);
    case "Boolean":
      return replaceEncoding(ast, [booleanToString]);
    case "Unknown":
    case "ObjectKeyword":
      return replaceEncoding(ast, [unknownToStringTree]);
    case "Enum":
    case "Number":
    case "Literal":
    case "UniqueSymbol":
    case "Symbol":
    case "BigInt":
      return ast.toCodecStringTree();
    case "Objects":
      return validateCanonicalObjectPropertyNames(ast), ast.recur(recur2, parameterFromString);
    case "Union": {
      let sortedTypes = toStringTreeReorder(ast.types);
      return sortedTypes !== ast.types ? new Union(sortedTypes, ast.options, ast.annotations, ast.checks, ast.encoding, ast.context, ast.encodingChecks).recur(recur2) : ast.recur(recur2);
    }
    case "Arrays":
    case "Suspend":
      return ast.recur(recur2);
  }
  return ast;
}
var nullToString = /* @__PURE__ */ new Link(/* @__PURE__ */ new Literal("null"), /* @__PURE__ */ new Transformation(/* @__PURE__ */ transform(() => null), /* @__PURE__ */ transform(() => "null"))), booleanToString = /* @__PURE__ */ new Link(/* @__PURE__ */ new Union([/* @__PURE__ */ new Literal("true"), /* @__PURE__ */ new Literal("false")]), /* @__PURE__ */ new Transformation(/* @__PURE__ */ transform((s) => s === "true"), /* @__PURE__ */ String4())), arrayFromSingleTransformation = /* @__PURE__ */ new Transformation(/* @__PURE__ */ transform((input) => typeof input == "string" ? [input] : input), /* @__PURE__ */ passthrough2()), isCodecArrayFromSingleLink = (link2) => link2.transformation === arrayFromSingleTransformation, toCodecStringTreeAST = /* @__PURE__ */ makeCodecDerivation((ast, recur2) => toCodecStringTreeASTStep(ast, recur2, (ast2) => {
  throw new globalThis.Error("Missing structural codec for StringTree", {
    cause: ast2
  });
}), {
  stopAt: isCodecArrayFromSingleLink
}), toArrayFromSingleInputElement = (ast) => isOptional(ast) ? optionalKey(unknown) : unknown, toCodecArrayFromSingleAST = /* @__PURE__ */ applyToSelfOrLastLinkEncodingIdempotent((ast) => {
  let out = toCodecArrayFromSingleASTStep(ast);
  if (isArrays(out)) {
    let ensure = decodeTo(new Union([new Arrays(out.isMutable, out.elements.map(toArrayFromSingleInputElement), out.rest.map(toArrayFromSingleInputElement)), string2], {
      mode: "anyOf"
    }), out, arrayFromSingleTransformation);
    return isOptional(ast) ? optionalKey(ensure) : ensure;
  }
  return out;
}, {
  stopAt: isCodecArrayFromSingleLink
});
function toCodecGoJson(schema) {
  return make21(toCodecGoJsonAST(schema.ast), {
    schema
  });
}
var toCodecGoJsonAST = /* @__PURE__ */ memoizeIdempotent((ast) => nilAsEmptyAtEncoded(goNilAST(toCodecJsonAST(ast)))), goNilAST = /* @__PURE__ */ applyToSelfOrLastLinkEncodingIdempotent((ast) => {
  switch (ast._tag) {
    case "Objects":
      return ast.recur((type) => nilAsMissingOrEmptyAtEncoded(goNilAST(type)), identity);
    case "Arrays":
      return ast.recur((type) => nilAsEmptyAtEncoded(goNilAST(type)));
    case "Declaration":
    case "Union":
    case "Suspend":
      return ast.recur(goNilAST);
  }
  return ast;
}), nilAsMissingOrEmptyAtEncoded = /* @__PURE__ */ applyToSelfOrLastLinkEncoding((ast) => isOptional(ast) ? nilAsMissingAtEncoded(ast) : nilAsEmptyAtEncoded(ast)), nilAsMissingAtEncoded = /* @__PURE__ */ applyToSelfOrLastLinkEncoding((ast) => isSuspend(ast) ? ast.recur(nilAsMissingAtEncoded) : isGoNil(ast) || acceptsNull(ast) ? ast : orNull(ast, decodeNull(never3, nullAsMissing))), nilAsEmptyAtEncoded = /* @__PURE__ */ applyToSelfOrLastLinkEncoding((ast) => isSuspend(ast) ? ast.recur(nilAsEmptyAtEncoded) : isArrays(ast) && ast.elements.length === 0 && ast.rest.length === 1 ? orNull(ast, decodeNull(replaceChecks(emptyArray2, ast.checks), nullAsEmptyArray)) : isObjects(ast) && ast.propertySignatures.length === 0 && ast.indexSignatures.length > 0 ? orNull(ast, decodeNull(replaceChecks(emptyRecord, ast.checks), nullAsEmptyRecord)) : ast);
function acceptsNull(ast) {
  let encoded = getLastEncoding(ast);
  switch (encoded._tag) {
    case "Union":
      return encoded.checks === void 0 && encoded.types.some(acceptsNull);
    case "Null":
    case "Unknown":
    case "Any":
    case "Declaration":
      return is(make21(replaceContext(encoded, void 0)))(null);
  }
  return !1;
}
function orNull(ast, member) {
  return replaceContext(new Union([replaceContext(ast, void 0), member]), ast.context);
}
var nullTo = (decode5) => new Transformation(decode5, forbidden(() => "Go nil values are never encoded")), nullAsMissing = /* @__PURE__ */ nullTo(/* @__PURE__ */ transformOptional(() => none2())), nullAsEmptyArray = /* @__PURE__ */ nullTo(/* @__PURE__ */ transform(() => [])), nullAsEmptyRecord = /* @__PURE__ */ nullTo(/* @__PURE__ */ transform(() => ({}))), emptyArray2 = /* @__PURE__ */ new Arrays(!1, [], []), emptyRecord = /* @__PURE__ */ record(string2, never3);
function decodeNull(to, transformation) {
  return decodeTo(null_, to, transformation);
}
function isGoNil(ast) {
  if (!isUnion(ast)) return !1;
  let transformation = ast.types[ast.types.length - 1].encoding?.[0].transformation;
  return transformation === nullAsMissing || transformation === nullAsEmptyArray || transformation === nullAsEmptyRecord;
}
function toCodecArrayFromSingleASTStep(ast) {
  return ast._tag === "Declaration" || ast._tag === "Arrays" || ast._tag === "Objects" || ast._tag === "Union" || ast._tag === "Suspend" ? ast.recur(toCodecArrayFromSingleAST) : ast;
}

// ../../node_modules/effect/dist/RegExp.js
var RegExp2 = globalThis.RegExp;
var escape = (string3) => string3.replace(/[/\\^$*+?.()|[\]{}]/g, "\\$&");

// ../../node_modules/effect/dist/internal/errors.js
function errorWithPath(message, path) {
  return path.length > 0 && (message += `
  at ${formatPath(path)}`), new Error(message);
}

// ../../node_modules/effect/dist/internal/schema/toJsonSchemaDocument.js
function formatDefinitionReference(key5) {
  return `#/$defs/${formatUriFragmentToken(key5)}`;
}
var jsonSchemaAnnotationExcludedKeys = /* @__PURE__ */ new Set([...annotationExcludedKeys, IDENTIFIER_FALLBACK_KEY, ...jsonSchemaAnnotationKeys]);
function collectJsonSchemaAnnotations(annotations, options) {
  if (annotations === void 0) return;
  let out = {};
  for (let key5 of ["title", "description", "format", "contentEncoding", "contentMediaType"]) {
    let value3 = annotations[key5];
    typeof value3 == "string" && (out[key5] = value3);
  }
  for (let key5 of ["readOnly", "writeOnly"]) {
    let value3 = annotations[key5];
    typeof value3 == "boolean" && (out[key5] = value3);
  }
  let expected = annotations.expected;
  out.description === void 0 && options?.generateDescriptions === !0 && typeof expected == "string" && (out.description = expected);
  let defaultValue = annotations.default;
  isJson(defaultValue) && (out.default = defaultValue);
  let examples = annotations.examples;
  Array.isArray(examples) && isJson(examples) && (out.examples = examples);
  let contentSchema = annotations.contentSchema;
  if (isJson(contentSchema) && (out.contentSchema = contentSchema), options?.includeAnnotationKey !== void 0)
    for (let [key5, value3] of Object.entries(annotations))
      jsonSchemaAnnotationExcludedKeys.has(key5) || !options.includeAnnotationKey(key5) || isJson(value3) && assignProperty(out, key5, value3);
  return Object.keys(out).length === 0 ? void 0 : out;
}
function extractJsonSchemaNumberType(schema) {
  let type = schema.type === "number" || schema.type === "integer" ? schema.type : void 0, out = schema;
  if (type !== void 0 && (out = {
    ...schema
  }, delete out.type), Array.isArray(out.allOf)) {
    let members = [], changed = !1;
    for (let member of out.allOf) {
      let extracted = extractJsonSchemaNumberType(member);
      extracted.type !== void 0 && (changed = !0, (type === void 0 || extracted.type === "integer") && (type = extracted.type)), Object.keys(extracted.schema).length > 0 && members.push(extracted.schema);
    }
    if (changed) {
      let {
        allOf: _,
        ...rest
      } = out;
      out = members.length === 0 ? rest : {
        ...rest,
        allOf: members
      };
    }
  }
  return {
    type,
    schema: out
  };
}
function isJsonSchemaNumberEncoding(schema) {
  if (!Array.isArray(schema.anyOf) || schema.anyOf.length !== 2 || schema.anyOf[0]?.type !== "number") return !1;
  let special = schema.anyOf[1];
  return special?.type === "string" && Array.isArray(special.enum) && special.enum.length === 3 && special.enum.includes("NaN") && special.enum.includes("Infinity") && special.enum.includes("-Infinity");
}
var inlineableCheckKeywords = "|type|format|pattern|multipleOf|minimum|maximum|exclusiveMinimum|exclusiveMaximum|minLength|maxLength|minItems|maxItems|uniqueItems|minProperties|maxProperties|propertyNames|";
function hasOnlyKeywords(schema, allowed) {
  return Object.keys(schema).every((key5) => allowed.includes(`|${key5}|`));
}
function hasNoCollisions(left, rightKeys) {
  return typeof left.$ref != "string" && rightKeys.every((key5) => !Object.hasOwn(left, key5));
}
var lowerBoundKeywords = "|minimum|exclusiveMinimum|minLength|minItems|minProperties|", upperBoundKeywords = "|maximum|exclusiveMaximum|maxLength|maxItems|maxProperties|";
function mergeInlineCheck(left, right, rightKeys) {
  if (typeof left.$ref == "string") return;
  let out = {
    ...left,
    ...right
  };
  for (let key5 of rightKeys) {
    if (!Object.hasOwn(left, key5)) continue;
    let a = left[key5], b = right[key5];
    if (typeof a != "number" || typeof b != "number") return;
    if (lowerBoundKeywords.includes(`|${key5}|`)) out[key5] = Math.max(a, b);
    else if (upperBoundKeywords.includes(`|${key5}|`)) out[key5] = Math.min(a, b);
    else return;
  }
  return typeof out.minimum == "number" && typeof out.exclusiveMinimum == "number" && delete out[out.exclusiveMinimum >= out.minimum ? "minimum" : "exclusiveMinimum"], typeof out.maximum == "number" && typeof out.exclusiveMaximum == "number" && delete out[out.exclusiveMaximum <= out.maximum ? "maximum" : "exclusiveMaximum"], out;
}
var promotableAnnotationKeywords = "|title|description|default|examples|readOnly|writeOnly|", inlineableAnnotatedCheckKeywords = inlineableCheckKeywords + promotableAnnotationKeywords;
function appendJsonSchema(left, right, inlineCheck) {
  if (Object.keys(left).length === 0) return right;
  let rightKeys = Object.keys(right);
  if (rightKeys.length === 0) return left;
  let leftType = left.type === "number" || left.type === "integer" ? left.type : void 0, isNumberEncoding = isJsonSchemaNumberEncoding(left);
  if (leftType !== void 0 || isNumberEncoding) {
    let extracted = extractJsonSchemaNumberType(right);
    if (extracted.type !== void 0) {
      let type = leftType === "integer" || extracted.type === "integer" ? "integer" : "number", base = {
        ...left,
        type
      };
      isNumberEncoding && delete base.anyOf;
      let extractedKeys = Object.keys(extracted.schema);
      return extractedKeys.length === 0 ? base : hasOnlyKeywords(extracted.schema, promotableAnnotationKeywords) && hasNoCollisions(base, extractedKeys) ? {
        ...base,
        ...extracted.schema
      } : appendJsonSchema(base, extracted.schema, inlineCheck);
    }
  }
  if (inlineCheck) {
    let merged = mergeInlineCheck(left, right, rightKeys);
    if (merged !== void 0) return merged;
  }
  let members = Array.isArray(right.allOf) && rightKeys.length === 1 ? right.allOf : [right];
  return Array.isArray(left.allOf) ? {
    ...left,
    allOf: [...left.allOf, ...members]
  } : typeof left.$ref == "string" ? {
    allOf: [left, ...members]
  } : {
    ...left,
    allOf: members
  };
}
function isExact(exactness, seen = /* @__PURE__ */ new Set()) {
  return typeof exactness == "boolean" ? exactness : seen.has(exactness) ? !0 : (seen.add(exactness), exactness.every((dependency) => isExact(dependency, seen)));
}
function isApproximateCheckOutput(output) {
  return Array.isArray(output);
}
function compileJsonSchema(representations, rootPaths, references, options) {
  let numberKeyPattern = `^(?:${FINITE_PATTERN}|Infinity|-Infinity|NaN)$`, compiledDefinitions = /* @__PURE__ */ new Map(), definitionAliases = /* @__PURE__ */ new Map(), compiledRepresentations = /* @__PURE__ */ new WeakMap(), pendingOneOf = /* @__PURE__ */ new Map(), fallbackDefinitions = /* @__PURE__ */ new Map(), referenceKeys = Object.keys(references);
  for (let key5 of referenceKeys)
    compileDefinition(key5, ["references", key5]);
  let compiledSchemas = map4(representations, (representation, index2) => recur2(representation, rootPaths[index2], []));
  for (let {
    branches,
    schemas: schemas2
  } of pendingOneOf.values())
    if (!isExact(branches))
      for (let schema of schemas2)
        Array.isArray(schema.oneOf) && (schema.anyOf = schema.oneOf, delete schema.oneOf);
  for (let key5 of referenceKeys) {
    let representation = references[key5], fallback = getIdentifierFallback(representation);
    if (fallback === void 0) continue;
    let schema = compiledDefinitions.get(key5).schema, candidates = fallbackDefinitions.get(fallback), match7 = candidates?.find((candidate) => equals(compiledDefinitions.get(candidate).schema, schema));
    match7 === void 0 ? candidates === void 0 ? fallbackDefinitions.set(fallback, [key5]) : candidates.push(key5) : definitionAliases.set(key5, match7);
  }
  let schemas = map4(compiledSchemas, finalizeJsonSchema), definitions = {};
  for (let key5 of referenceKeys)
    definitionAliases.has(key5) || assignProperty(definitions, key5, finalizeJsonSchema(compiledDefinitions.get(key5).schema));
  return {
    dialect: "draft-2020-12",
    schemas,
    definitions
  };
  function registerPendingOneOf(schema) {
    return Array.isArray(schema.oneOf) && pendingOneOf.get(schema.oneOf)?.schemas.push(schema), schema;
  }
  function compileAnnotatedMember(member, path, dependencies) {
    let schema = recur2(member.type, [...path, "type"], dependencies), annotations = collectJsonSchemaAnnotations(member.annotations, options);
    return annotations === void 0 ? schema : registerPendingOneOf(appendJsonSchema(schema, annotations));
  }
  function compileDefinition(key5, path) {
    if (!Object.hasOwn(references, key5))
      throw errorWithPath(`Invalid reference ${key5}`, [...path, "$ref"]);
    let cached3 = compiledDefinitions.get(key5);
    if (cached3 !== void 0) return cached3;
    let result3 = {
      schema: {},
      dependencies: []
    };
    return compiledDefinitions.set(key5, result3), result3.schema = recur2(references[key5], ["references", key5], result3.dependencies), result3;
  }
  function finalizeJsonSchema(schema) {
    return rewriteRefs(schema, ($ref) => {
      let pointer = decodeUriFragment($ref);
      if (pointer === void 0) {
        if (/^#(?:\/|%2f)/i.test($ref))
          throw new Error(`Invalid JSON Pointer URI fragment ${JSON.stringify($ref)}`);
        return $ref;
      }
      if (!pointer.startsWith("/$defs/")) return $ref;
      let separator = pointer.indexOf("/", 7), canonical = definitionAliases.get(unescapeToken(pointer.slice(7, separator < 0 ? void 0 : separator)));
      return canonical === void 0 ? $ref : $ref.replace(/^#(?:\/|%2f).*?(?:\/|%2f).*?(?=\/|%2f|$)/i, formatDefinitionReference(canonical));
    });
  }
  function getIdentifierFallback(representation) {
    if (representation._tag === "Reference") return;
    let annotations = representation.checks.length === 0 ? representation.annotations : representation.checks[representation.checks.length - 1].annotations;
    return typeof annotations?.identifier != "string" && typeof annotations?.[IDENTIFIER_FALLBACK_KEY] == "string" ? annotations[IDENTIFIER_FALLBACK_KEY] : void 0;
  }
  function compileCheck(check2, type, path, dependencies) {
    let annotations = check2.annotations, callback3 = annotations?.toJsonSchema;
    if (callback3 !== void 0) {
      let schemas3 = check2.representation?.schemas?.map((schema3, index2) => recur2(schema3, [...path, "representation", "schemas", index2], dependencies)) ?? [], result3 = callback3({
        type,
        schemas: schemas3
      }), approximate = isApproximateCheckOutput(result3);
      approximate && dependencies.push(!1);
      let fragment = approximate ? result3[0] : result3, ordinary2 = collectJsonSchemaAnnotations(annotations, options), schema2 = ordinary2 === void 0 ? fragment : {
        ...fragment,
        ...ordinary2
      }, allowed = ordinary2 === void 0 ? inlineableCheckKeywords : inlineableAnnotatedCheckKeywords;
      return [schema2, check2._tag === "Filter" && hasOnlyKeywords(schema2, allowed) && (ordinary2 === void 0 || hasOnlyKeywords(ordinary2, promotableAnnotationKeywords)) ? !0 : void 0];
    }
    if (check2._tag === "Filter") {
      dependencies.push(!1);
      return;
    }
    let schemas2 = check2.checks.flatMap((child, index2) => {
      let result3 = compileCheck(child, type, [...path, "checks", index2], dependencies);
      return result3 === void 0 ? [] : [result3[0]];
    });
    if (schemas2.length === 0) return;
    let ordinary = collectJsonSchemaAnnotations(annotations, options), schema = {
      allOf: schemas2
    };
    return [ordinary === void 0 ? schema : {
      ...schema,
      ...ordinary
    }];
  }
  function recur2(representation, path, dependencies) {
    if (representation._tag === "Reference")
      return dependencies.push(compileDefinition(representation.$ref, path).dependencies), {
        $ref: formatDefinitionReference(representation.$ref)
      };
    let cached3 = compiledRepresentations.get(representation);
    if (cached3 !== void 0)
      return dependencies.push(cached3.dependencies), cached3.schema;
    let local = [];
    dependencies.push(local);
    let output = {
      ...on(representation, path, local),
      ...collectJsonSchemaAnnotations(representation.annotations, options)
    };
    if (representation._tag === "String" && representation.content !== void 0) {
      let content = representation.content;
      output.contentMediaType = content.mediaType, delete output.contentSchema, content.schema !== void 0 && (output.contentSchema = recur2(content.schema, [...path, "content", "schema"], []));
    }
    for (let index2 = 0; index2 < representation.checks.length; index2++) {
      let type = typeof output.type == "string" && isJsonSchemaType(output.type) ? output.type : void 0, check2 = compileCheck(representation.checks[index2], type, [...path, "checks", index2], local);
      check2 !== void 0 && (output = appendJsonSchema(output, ...check2));
    }
    return compiledRepresentations.set(representation, {
      schema: output,
      dependencies: local
    }), registerPendingOneOf(output);
  }
  function on(representation, path, dependencies) {
    switch (representation._tag) {
      case "Any":
      case "Unknown":
        return {};
      case "ObjectKeyword":
        return {
          anyOf: [{
            type: "object"
          }, {
            type: "array"
          }]
        };
      case "Void":
      case "Undefined":
      case "Null":
        return {
          type: "null"
        };
      case "BigInt":
        return {
          type: "string",
          allOf: [{
            pattern: "^-?\\d+$"
          }]
        };
      case "Symbol":
        return {
          type: "string",
          allOf: [{
            pattern: "^Symbol\\(([\\s\\S]*)\\)$"
          }]
        };
      case "UniqueSymbol":
        return globalThis.Symbol.keyFor(representation.symbol) === void 0 ? {
          not: {}
        } : {
          type: "string",
          enum: [globalThis.String(representation.symbol)]
        };
      case "Declaration":
        return dependencies.push(!1), {};
      case "Suspend":
        return recur2(representation.thunk, [...path, "thunk"], dependencies);
      case "Never":
        return {
          not: {}
        };
      case "String":
        return {
          type: "string"
        };
      case "Number":
        return {
          anyOf: [{
            type: "number"
          }, {
            type: "string",
            enum: ["NaN", "Infinity", "-Infinity"]
          }]
        };
      case "Boolean":
        return {
          type: "boolean"
        };
      case "Literal": {
        let literal = representation.literal;
        return typeof literal == "bigint" ? {
          type: "string",
          enum: [globalThis.String(literal)]
        } : {
          type: typeof literal,
          enum: [literal]
        };
      }
      case "Enum": {
        let types = representation.enums.map(([title, literal]) => ({
          type: typeof literal,
          enum: [literal],
          title
        }));
        return types.length === 0 ? {
          not: {}
        } : {
          anyOf: types
        };
      }
      case "TemplateLiteral": {
        let {
          exact,
          pattern
        } = getTemplateLiteralPattern(representation.parts);
        return exact || dependencies.push(!1), {
          type: "string",
          pattern
        };
      }
      case "Arrays": {
        let out = {
          type: "array"
        }, minItems = representation.elements.length, prefixItems = representation.elements.map((element, index2) => (element.isOptional && minItems--, compileAnnotatedMember(element, [...path, "elements", index2], dependencies)));
        if (prefixItems.length > 0 ? (out.prefixItems = prefixItems, out.maxItems = representation.elements.length, minItems > 0 && (out.minItems = minItems)) : out.items = !1, representation.rest.length === 1) {
          delete out.maxItems;
          let rest = recur2(representation.rest[0], [...path, "rest", 0], dependencies);
          Object.keys(rest).length > 0 ? out.items = rest : delete out.items;
        } else representation.rest.length > 1 && (delete out.maxItems, delete out.items, out.minItems = minItems + representation.rest.length - 1, dependencies.push(!1));
        return out;
      }
      case "Objects":
        return compileObjects(representation, path, dependencies);
      case "Union": {
        let branches = [], types = representation.types.map((type, index2) => recur2(type, [...path, "types", index2], branches));
        if (dependencies.push(branches), types.length === 0) return {
          not: {}
        };
        if (representation.options?.mode === "oneOf")
          return pendingOneOf.set(types, {
            branches,
            schemas: []
          }), {
            oneOf: types
          };
        if (types.length > 1) {
          let compacted = compactEnums(types);
          if (compacted !== void 0) return compacted;
        }
        return {
          anyOf: types.flatMap((type) => Array.isArray(type.anyOf) && Object.keys(type).length === 1 ? type.anyOf : [type])
        };
      }
    }
  }
  function compileObjects(representation, path, dependencies) {
    let {
      indexSignatures,
      propertySignatures
    } = representation;
    if (propertySignatures.length === 0 && indexSignatures.length === 0) return {
      not: {
        type: "null"
      }
    };
    let out = {
      type: "object"
    }, properties = {}, required2 = [];
    for (let [index2, property] of propertySignatures.entries()) {
      let propertyPath = [...path, "propertySignatures", index2];
      if (typeof property.name != "string")
        throw errorWithPath("Objects property names must be strings", [...propertyPath, "name"]);
      assignProperty(properties, property.name, compileAnnotatedMember(property, propertyPath, dependencies)), property.isOptional || required2.push(property.name);
    }
    propertySignatures.length > 0 && (out.properties = properties), required2.length > 0 && (out.required = required2);
    let indexes = indexSignatures.map((signature, index2) => {
      let indexPath = [...path, "indexSignatures", index2], schema = recur2(signature.type, [...indexPath, "type"], dependencies), type = equals(schema, {
        not: {}
      }) ? !1 : schema, patterns = getParameterPatterns(signature.parameter, [...indexPath, "parameter"], /* @__PURE__ */ new Set());
      return patterns === void 0 && dependencies.push(!1), {
        type,
        patterns
      };
    }), patternProperties = {};
    for (let {
      patterns,
      type
    } of indexes)
      for (let pattern of patterns ?? []) {
        let previous = patternProperties[pattern];
        assignProperty(patternProperties, pattern, previous === void 0 ? type : previous === !1 || type === !1 ? !1 : registerPendingOneOf(appendJsonSchema(previous, type)));
      }
    let hasPatternProperties = Object.keys(patternProperties).length > 0;
    hasPatternProperties && (out.patternProperties = patternProperties);
    let additionalPropertySchemas = indexes.filter(({
      patterns
    }) => patterns?.length === 0).map(({
      type
    }) => type), hasUnrepresentableIndexPattern = indexes.some(({
      patterns
    }) => patterns === void 0);
    if (hasUnrepresentableIndexPattern && options?.onExcessProperty === "error") {
      let propertyNames = [];
      propertySignatures.length > 0 && propertyNames.push({
        enum: Object.keys(properties)
      });
      for (let [index2, signature] of indexSignatures.entries())
        propertyNames.push(getPropertyNameSchema(signature.parameter, [...path, "indexSignatures", index2, "parameter"], dependencies, /* @__PURE__ */ new Set()));
      out.propertyNames = propertyNames.length === 1 ? propertyNames[0] : {
        anyOf: propertyNames
      };
      let values3 = indexes.map(({
        type
      }) => type);
      out.additionalProperties = values3.length === 1 ? values3[0] : {
        anyOf: values3
      }, additionalPropertySchemas.length > 0 && (out.allOf = additionalPropertySchemas.map((type) => ({
        type: "object",
        additionalProperties: type
      })));
    } else additionalPropertySchemas.length === 0 ? out.additionalProperties = hasUnrepresentableIndexPattern || options?.onExcessProperty !== "error" : additionalPropertySchemas.length === 1 && propertySignatures.length === 0 && !hasPatternProperties ? out.additionalProperties = additionalPropertySchemas[0] : out.allOf = additionalPropertySchemas.map((type) => ({
      type: "object",
      additionalProperties: type
    }));
    return typeof out.additionalProperties == "object" && out.additionalProperties !== null && Object.keys(out.additionalProperties).length === 0 && delete out.additionalProperties, out;
  }
  function getPropertyNameSchema(parameter, path, dependencies, seenReferences) {
    switch (parameter._tag) {
      case "Number":
        return {
          type: "string",
          pattern: numberKeyPattern
        };
      case "Reference":
        return seenReferences.has(parameter.$ref) ? {
          type: "string"
        } : getPropertyNameSchema(references[parameter.$ref], ["references", parameter.$ref], dependencies, new Set(seenReferences).add(parameter.$ref));
      case "Union":
        return {
          anyOf: parameter.types.map((type) => getPropertyNameSchema(type, path, dependencies, seenReferences))
        };
      default:
        return recur2(parameter, path, dependencies);
    }
  }
  function getParameterPatterns(parameter, path, seenReferences) {
    switch (parameter._tag) {
      case "Reference": {
        if (compileDefinition(parameter.$ref, path), seenReferences.has(parameter.$ref)) return;
        let next2 = new Set(seenReferences).add(parameter.$ref);
        return getParameterPatterns(references[parameter.$ref], ["references", parameter.$ref], next2);
      }
      case "String": {
        if (parameter.checks.length === 0) return [];
        if (parameter.checks.length !== 1 || parameter.checks[0]._tag !== "Filter" || parameter.checks[0].annotations?.toJsonSchema === void 0)
          return;
        let dependencies = [], schema = recur2(parameter, path, dependencies);
        return isExact(dependencies) && schema.type === "string" && typeof schema.pattern == "string" && hasOnlyKeywords(schema, "|type|pattern|title|description|default|examples|readOnly|writeOnly|") ? [schema.pattern] : void 0;
      }
      case "TemplateLiteral": {
        if (parameter.checks.length > 0) return;
        let {
          exact,
          pattern
        } = getTemplateLiteralPattern(parameter.parts);
        return exact ? [pattern] : void 0;
      }
      case "Union": {
        if (parameter.types.length === 0 || parameter.checks.length > 0 || parameter.options?.mode === "oneOf")
          return;
        let patterns = [];
        for (let index2 = 0; index2 < parameter.types.length; index2++) {
          let memberPatterns = getParameterPatterns(parameter.types[index2], [...path, "types", index2], seenReferences);
          if (memberPatterns === void 0) return;
          if (memberPatterns.length === 0) return [];
          patterns.push(...memberPatterns);
        }
        return patterns;
      }
      case "Number":
        return parameter.checks.length === 0 ? [numberKeyPattern] : void 0;
      default:
        throw errorWithPath(`Invalid index signature parameter ${parameter._tag}`, path);
    }
  }
  function getTemplateLiteralPattern(parts2) {
    let activeReferences = /* @__PURE__ */ new Set(), exact = !0;
    return {
      pattern: `^${parts2.map(getPartPattern).join("")}$`,
      exact
    };
    function getPartPattern(part) {
      switch (part._tag !== "Reference" && part.checks.length > 0 && (exact = !1), part._tag) {
        case "Reference": {
          if (!Object.hasOwn(references, part.$ref))
            throw errorWithPath(`Invalid reference ${part.$ref}`, []);
          if (activeReferences.has(part.$ref))
            throw errorWithPath(`Invalid recursive TemplateLiteral part ${part.$ref}`, []);
          activeReferences.add(part.$ref);
          let pattern2 = getPartPattern(references[part.$ref]);
          return activeReferences.delete(part.$ref), pattern2;
        }
        case "Literal":
          return escape(globalThis.String(part.literal));
        case "String":
          return STRING_PATTERN;
        case "Number":
          return FINITE_PATTERN;
        case "BigInt":
          return "-?\\d+";
        case "TemplateLiteral":
          return part.parts.map(getPartPattern).join("");
        case "Union":
          return part.types.length === 0 ? "(?!)" : (part.options?.mode === "oneOf" && (exact = !1), `(?:${part.types.map(getPartPattern).join("|")})`);
        default:
          throw errorWithPath(`Invalid TemplateLiteral part ${part._tag}`, []);
      }
    }
  }
}
function isJsonSchemaType(input) {
  return input === "string" || input === "number" || input === "boolean" || input === "array" || input === "object" || input === "null" || input === "integer";
}
function compactEnums(schemas) {
  let sharedType, values3 = [];
  for (let schema of schemas) {
    if (Object.keys(schema).length !== 2 || schema.type === void 0 || !Array.isArray(schema.enum) || schema.enum.length === 0)
      return;
    if (sharedType === void 0) sharedType = schema.type;
    else if (schema.type !== sharedType) return;
    for (let value3 of schema.enum) {
      if (values3.includes(value3)) return;
      values3.push(value3);
    }
  }
  return {
    type: sharedType,
    enum: values3
  };
}
function toJsonSchemaDocument(document, options) {
  let output = compileJsonSchema([document.representation], [["representation"]], document.references, options);
  return {
    dialect: output.dialect,
    schema: output.schemas[0],
    definitions: output.definitions
  };
}

// ../../node_modules/effect/dist/internal/schema/toRepresentation.js
var defaultReferencePolicy = ({
  identifier: identifier2
}) => identifier2;
function annotationsField(annotations) {
  return annotations === void 0 ? void 0 : {
    annotations
  };
}
function toRepresentation(ast, options) {
  let {
    references,
    representations
  } = toRepresentations([ast], options);
  return {
    representation: representations[0],
    references
  };
}
function toRepresentations(asts, options) {
  let references = {}, usedReferences = /* @__PURE__ */ new Set(), candidates = /* @__PURE__ */ new Map();
  for (let ast of asts) visit(ast);
  let referencePolicy = options?.referencePolicy ?? defaultReferencePolicy;
  for (let variants of candidates.values())
    for (let candidate of variants) {
      let requestedReference = referencePolicy({
        ast: candidate.ast,
        occurrences: candidate.occurrences,
        identifier: candidate.identifier
      });
      if (requestedReference !== void 0) {
        let separator = requestedReference === candidate.identifier || !requestedReference.endsWith("_") ? "_" : "";
        candidate.reference = getReference(requestedReference, separator);
      } else candidate.isRecursive && (candidate.reference = getReference(`${candidate.ast._tag}_`, ""));
    }
  return {
    representations: map4(asts, recur2),
    references
  };
  function getReference(prefix, separator) {
    let candidate = prefix, suffix = 0;
    for (; usedReferences.has(candidate); )
      candidate = `${prefix}${separator}${++suffix}`;
    return usedReferences.add(candidate), candidate;
  }
  function annotateReference(ast, candidate, reference) {
    let fallback = candidate.fallback;
    return fallback !== void 0 ? resolveIdentifierFallback(ast) === fallback ? ast : annotate(ast, {
      [IDENTIFIER_FALLBACK_KEY]: fallback
    }) : reference === candidate.identifier ? ast : annotate(ast, {
      identifier: reference
    });
  }
  function getCandidate(input, encodingLength = input.encoding?.length ?? 0) {
    let ast = input, content;
    for (; ast.encoding !== void 0 && encodingLength > 0; ) {
      let last = ast.encoding[encodingLength - 1];
      if (last.to.encoding === void 0 && last.to._tag === "String") {
        let metadata = getContent(last.transformation.encode);
        metadata !== void 0 && (content = {
          mediaType: metadata.mediaType,
          schema: metadata.preserveSchema ? getCandidate(ast, encodingLength - 1) : void 0
        });
      }
      ast = last.to, encodingLength = ast.encoding?.length ?? 0;
    }
    let owner = getContextOwner(ast), identifier2 = resolveIdentifier(ast), fallback = identifier2 === void 0 ? (ast !== input ? resolveIdentifier(input) : void 0) ?? resolveIdentifierFallback(ast) : void 0;
    fallback !== void 0 && (identifier2 = `${fallback}Encoded`);
    let variants = candidates.get(owner);
    variants === void 0 && (variants = [], candidates.set(owner, variants));
    let candidate = variants.find((candidate2) => candidate2.identifier === identifier2 && candidate2.content?.mediaType === content?.mediaType && candidate2.content?.schema === content?.schema);
    return candidate === void 0 && (candidate = {
      ast: owner,
      identifier: identifier2,
      fallback,
      content,
      occurrences: 0
    }, variants.push(candidate)), candidate;
  }
  function visit(input) {
    return visitCandidate(getCandidate(input)), input;
  }
  function visitCandidate(candidate) {
    let ast = candidate.ast;
    if (candidate.occurrences++, candidate.visiting) {
      candidate.isRecursive = !0;
      return;
    }
    if (!(candidate.occurrences > 1)) {
      switch (candidate.visiting = !0, candidate.content?.schema !== void 0 && visitCandidate(candidate.content.schema), visitChecks(ast.checks), ast._tag) {
        default:
          "recur" in ast && ast.recur(visit);
          break;
        case "TemplateLiteral":
          ast.parts.forEach(visit);
          break;
        case "Suspend":
          visit(ast.thunk());
          break;
      }
      candidate.visiting = !1;
    }
  }
  function visitChecks(checks) {
    checks?.forEach((check2) => {
      check2.annotations?.representation?.schemas?.forEach((schema) => visit(toType(schema))), check2._tag === "FilterGroup" && visitChecks(check2.checks);
    });
  }
  function recur2(input) {
    return recurCandidate(getCandidate(input));
  }
  function recurCandidate(candidate) {
    let ast = candidate.ast, reference = candidate.reference;
    if (reference !== void 0) {
      if (!candidate.emitted) {
        candidate.emitted = !0;
        let annotated = candidate.identifier === void 0 ? ast : annotateReference(ast, candidate, reference), representation = on(annotated, candidate.content);
        assignProperty(references, reference, representation);
      }
      return {
        _tag: "Reference",
        $ref: reference
      };
    }
    return on(ast, candidate.content);
  }
  function on(ast, content) {
    let common = {
      checks: ast.checks?.map(fromCheck) ?? [],
      ...ast._tag === "Declaration" ? fromAnnotations(ast.annotations) : annotationsField(ast.annotations)
    };
    switch (ast._tag) {
      case "Declaration":
        return {
          _tag: ast._tag,
          typeParameters: ast.typeParameters.map(recur2),
          ...common
        };
      default:
        return {
          _tag: ast._tag,
          ...content === void 0 ? void 0 : {
            content: {
              mediaType: content.mediaType,
              ...content.schema === void 0 ? void 0 : {
                schema: recurCandidate(content.schema)
              }
            }
          },
          ...common
        };
      case "Literal":
        return {
          _tag: ast._tag,
          literal: ast.literal,
          ...common
        };
      case "UniqueSymbol":
        return {
          _tag: ast._tag,
          symbol: ast.symbol,
          ...common
        };
      case "Enum":
        return {
          _tag: ast._tag,
          enums: ast.enums,
          ...common
        };
      case "TemplateLiteral":
        return {
          _tag: ast._tag,
          parts: ast.parts.map(recur2),
          ...common
        };
      case "Arrays":
        return {
          _tag: ast._tag,
          elements: ast.elements.map((element) => {
            let projected = getLastEncoding(element), annotations = projected.context?.annotations;
            return {
              isOptional: isOptional(projected),
              type: recur2(element),
              ...annotationsField(annotations)
            };
          }),
          rest: ast.rest.map(recur2),
          ...common
        };
      case "Objects":
        return {
          _tag: ast._tag,
          propertySignatures: ast.propertySignatures.map((property) => {
            let projected = getLastEncoding(property.type), annotations = projected.context?.annotations;
            return {
              name: property.name,
              type: recur2(property.type),
              isOptional: isOptional(projected),
              isMutable: isMutable(projected),
              ...annotationsField(annotations)
            };
          }),
          indexSignatures: ast.indexSignatures.map((index2) => ({
            parameter: recur2(index2.parameter),
            type: recur2(index2.type)
          })),
          ...common
        };
      case "Union":
        return {
          _tag: ast._tag,
          types: ast.types.map(recur2),
          ...ast.options === void 0 ? {} : {
            options: ast.options
          },
          ...common
        };
      case "Suspend":
        return {
          _tag: ast._tag,
          ...common,
          checks: [],
          thunk: recur2(ast.thunk())
        };
    }
  }
  function fromCheck(check2) {
    return {
      ...check2._tag === "Filter" ? {
        _tag: check2._tag,
        aborted: check2.aborted
      } : {
        _tag: check2._tag,
        checks: map4(check2.checks, fromCheck)
      },
      ...fromAnnotations(check2.annotations, !0)
    };
  }
  function fromAnnotations(annotations, projectSchemas = !1) {
    if (annotations === void 0) return;
    let {
      representation,
      ...ordinary
    } = annotations, projected = projectSchemas && representation?.schemas !== void 0 ? {
      ...representation,
      schemas: representation.schemas.map((schema) => recur2(toType(schema)))
    } : representation;
    return {
      ...projected === void 0 ? void 0 : {
        representation: projected
      },
      ...Object.keys(ordinary).length === 0 ? void 0 : {
        annotations: ordinary
      }
    };
  }
}

// ../../node_modules/effect/dist/internal/schema/standardSchema.js
function makeStandardResult(exit3) {
  return isSuccess4(exit3) ? exit3.value : {
    issues: [{
      message: pretty(exit3.cause)
    }]
  };
}
function toStandardSchemaV1(self, options) {
  let decodeUnknownEffect3 = decodeUnknownEffect(self), parseOptions = {
    errors: "all",
    ...options?.parseOptions
  }, formatter = makeFormatterStandardSchemaV1(options);
  return attach(self, {
    validate: (value3) => {
      let scheduler = new MixedScheduler("sync"), fiber3 = runFork2(match5(decodeUnknownEffect3(value3, parseOptions), {
        onFailure: formatter,
        onSuccess: (value4) => ({
          value: value4
        })
      }), {
        scheduler
      });
      fiber3.currentDispatcher?.flush();
      let exit3 = fiber3.pollUnsafe();
      return exit3 ? makeStandardResult(exit3) : new Promise((resolve3) => {
        fiber3.addObserver((exit4) => {
          resolve3(makeStandardResult(exit4));
        });
      });
    }
  });
}
function attach(self, members) {
  let standard = {
    version: 1,
    vendor: "effect",
    // Only an own adapter describes `self`; an inherited one describes a parent class.
    ...Object.hasOwn(self, "~standard") ? self["~standard"] : void 0,
    ...members
  }, out = typeof self == "function" ? Function.prototype.bind.call(self, void 0) : Object.create(Object.getPrototypeOf(self));
  return Object.defineProperties(out, {
    ...Object.getOwnPropertyDescriptors(self),
    // Initialize a class's lazy AST with the original constructor as its receiver.
    ast: {
      value: self.ast,
      enumerable: !0,
      configurable: !0
    },
    "~standard": {
      value: standard,
      writable: !0,
      enumerable: !0,
      configurable: !0
    }
  });
}
function toJsonSchemaDocument2(ast) {
  let document = toRepresentation(toCodecJsonAST(ast));
  return toJsonSchemaDocument(document);
}
function toBaseStandardJSONSchemaV1(ast, target) {
  let doc2020_12 = toJsonSchemaDocument2(ast);
  if (target === "draft-2020-12") {
    let schema = {
      $schema: META_SCHEMA_URI_DRAFT_2020_12,
      ...doc2020_12.schema
    };
    return Object.keys(doc2020_12.definitions).length > 0 && (schema.$defs = doc2020_12.definitions), schema;
  } else if (target === "draft-07") {
    let doc07 = toDocumentDraft07(doc2020_12), schema = {
      $schema: META_SCHEMA_URI_DRAFT_07,
      ...doc07.schema
    };
    return Object.keys(doc07.definitions).length > 0 && (schema.definitions = doc07.definitions), schema;
  }
  throw new globalThis.Error(`Unsupported target: ${target}`);
}
function toStandardJSONSchemaV1(self) {
  return attach(self, {
    jsonSchema: {
      input(options) {
        return toBaseStandardJSONSchemaV1(self.ast, options.target);
      },
      output(options) {
        return toBaseStandardJSONSchemaV1(toType(self.ast), options.target);
      }
    }
  });
}

// ../../node_modules/effect/dist/JsonPatch.js
function get4(oldValue, newValue) {
  let patches = [];
  return getLoop(oldValue, newValue, "", patches), patches;
}
function getLoop(oldValue, newValue, path, patches) {
  if (!Object.is(oldValue, newValue)) {
    if (Array.isArray(oldValue) && Array.isArray(newValue)) {
      let len1 = oldValue.length, len2 = newValue.length, shared = Math.min(len1, len2);
      for (let i = 0; i < shared; i++)
        getLoop(oldValue[i], newValue[i], `${path}/${i}`, patches);
      for (let i = len1 - 1; i >= len2; i--)
        patches.push({
          op: "remove",
          path: `${path}/${i}`
        });
      for (let i = len1; i < len2; i++)
        patches.push({
          op: "add",
          path: `${path}/${i}`,
          value: newValue[i]
        });
      return;
    }
    if (isJsonObject(oldValue) && isJsonObject(newValue)) {
      let keys1 = Object.keys(oldValue), keys22 = Object.keys(newValue), allKeys = Array.from(/* @__PURE__ */ new Set([...keys1, ...keys22])).sort();
      for (let key5 of allKeys) {
        let keyPath = `${path}/${escapeToken(key5)}`, hasKey1 = Object.hasOwn(oldValue, key5), hasKey2 = Object.hasOwn(newValue, key5);
        hasKey1 && hasKey2 ? getLoop(oldValue[key5], newValue[key5], keyPath, patches) : !hasKey1 && hasKey2 ? patches.push({
          op: "add",
          path: keyPath,
          value: newValue[key5]
        }) : patches.push({
          op: "remove",
          path: keyPath
        });
      }
      return;
    }
    patches.push({
      op: "replace",
      path,
      value: newValue
    });
  }
}
function apply(patch, oldValue) {
  let doc = oldValue;
  for (let op of patch)
    doc = applyOperation(doc, op);
  return doc;
}
function isJsonObject(value3) {
  return typeof value3 == "object" && value3 !== null && !Array.isArray(value3);
}
function tokenize(pointer) {
  if (pointer === "") return [];
  if (pointer.charCodeAt(0) !== 47)
    throw new Error(`Invalid JSON Pointer, it must start with "/": ${JSON.stringify(pointer)}`);
  if (/~(?![01])/.test(pointer))
    throw new Error(`Invalid JSON Pointer escape: ${JSON.stringify(pointer)}`);
  return pointer.split("/").slice(1).map(unescapeToken);
}
function toJsonPointerArrayIndex(token) {
  if (!/^(0|[1-9]\d*)$/.test(token))
    throw new Error(`Invalid array index: "${token}"`);
  return Number(token);
}
function applyOperation(doc, op) {
  if (op.path === "") {
    if (op.op === "remove") throw new Error("Unsupported operation at the root");
    return op.value;
  }
  let resolved = resolveParent(doc, op.path);
  if (resolved === null)
    throw new Error(`Cannot ${op.op} at "${op.path}" (parent not found or not a container).`);
  let {
    lastToken,
    parent,
    stack
  } = resolved;
  if (Array.isArray(parent)) {
    if (lastToken === "-" && op.op !== "add")
      throw new Error(`"-" is not valid for ${op.op} at "${op.path}".`);
    let index2 = lastToken === "-" ? parent.length : toJsonPointerArrayIndex(lastToken), maxIndex = op.op === "add" ? parent.length : parent.length - 1;
    if (index2 > maxIndex) throw new Error(`Array index out of bounds at "${op.path}".`);
    let updated = parent.slice();
    return op.op === "add" ? updated.splice(index2, 0, op.value) : op.op === "remove" ? updated.splice(index2, 1) : updated[index2] = op.value, rebuildFromStack(stack, updated);
  }
  if (isJsonObject(parent)) {
    if (op.op !== "add" && !Object.hasOwn(parent, lastToken))
      throw new Error(`Property "${lastToken}" does not exist at "${op.path}".`);
    let updated = {
      ...parent
    };
    return op.op === "remove" ? delete updated[lastToken] : assignProperty(updated, lastToken, op.value), rebuildFromStack(stack, updated);
  }
  throw new Error(`Cannot ${op.op} at "${op.path}" (parent not found or not a container).`);
}
function resolveParent(doc, pointer) {
  let tokens = tokenize(pointer);
  if (tokens.length === 0) return null;
  let lastToken = tokens[tokens.length - 1], stack = [], cur = doc;
  for (let i = 0; i < tokens.length - 1; i++) {
    let token = tokens[i];
    if (Array.isArray(cur)) {
      let idx = toJsonPointerArrayIndex(token);
      if (idx >= cur.length) return null;
      stack.push({
        container: cur,
        token: idx
      }), cur = cur[idx];
      continue;
    }
    if (isJsonObject(cur)) {
      if (!Object.hasOwn(cur, token)) return null;
      stack.push({
        container: cur,
        token
      }), cur = cur[token];
      continue;
    }
    return null;
  }
  return {
    stack,
    parent: cur,
    lastToken
  };
}
function rebuildFromStack(stack, newParent) {
  let acc = newParent;
  for (let i = stack.length - 1; i >= 0; i--) {
    let {
      container,
      token
    } = stack[i];
    if (Array.isArray(container)) {
      let copy3 = container.slice();
      copy3[token] = acc, acc = copy3;
    } else {
      let copy3 = {
        ...container
      };
      assignProperty(copy3, token, acc), acc = copy3;
    }
  }
  return acc;
}

// ../../node_modules/effect/dist/internal/schema/toDifferJsonPatch.js
function toDifferJsonPatch(schema) {
  let serializer = toCodecJson(schema), get6 = encodeSync(serializer), set5 = decodeSync(serializer);
  return {
    empty: [],
    diff: (oldValue, newValue) => get4(get6(oldValue), get6(newValue)),
    combine: (first, second) => [...first, ...second],
    patch: (oldValue, patch) => {
      let value3 = get6(oldValue), patched = apply(patch, value3);
      return Object.is(patched, value3) ? oldValue : set5(patched);
    }
  };
}

// ../../node_modules/effect/dist/internal/schema/toEncoderXml.js
function toEncoderXml(codec, options) {
  let rootName = resolveIdentifier(codec.ast) ?? resolveTitle(codec.ast), serialize = encodeEffect(toCodecStringTree(codec));
  return (value3) => serialize(value3).pipe(map8((stringTree) => stringTreeToXml(stringTree, {
    rootName,
    ...options
  })));
}
function stringTreeToXml(value3, options) {
  let rootName = options.rootName ?? "root", arrayItemName = options.arrayItemName ?? "item", pretty2 = options.pretty ?? !0, indent = options.indent ?? "  ", sortKeys = options.sortKeys ?? !0, seen = /* @__PURE__ */ new Set(), lines = [];
  return recur2(rootName, value3, 0), lines.join(pretty2 ? `
` : "");
  function push(depth, text) {
    lines.push(pretty2 ? indent.repeat(depth) + text : text);
  }
  function recur2(tagName, node, depth, originalNameForMeta) {
    let {
      attrs,
      safe
    } = xml.tagInfo(tagName, originalNameForMeta);
    if (node === void 0)
      push(depth, `<${safe}${attrs}/>`);
    else if (typeof node == "string")
      push(depth, `<${safe}${attrs}>${xml.escapeText(node)}</${safe}>`);
    else if (typeof node != "object" || node === null)
      push(depth, `<${safe}${attrs}>${xml.escapeText(format(node))}</${safe}>`);
    else {
      if (seen.has(node)) throw new globalThis.Error("Cycle detected while serializing to XML.", {
        cause: node
      });
      seen.add(node);
      try {
        if (globalThis.Array.isArray(node)) {
          if (node.length === 0) {
            push(depth, `<${safe}${attrs}/>`);
            return;
          }
          push(depth, `<${safe}${attrs}>`);
          for (let item of node) recur2(arrayItemName, item, depth + 1);
          push(depth, `</${safe}>`);
          return;
        }
        let object = node, keys3 = Object.keys(object);
        if (sortKeys && keys3.sort(), keys3.length === 0) {
          push(depth, `<${safe}${attrs}/>`);
          return;
        }
        push(depth, `<${safe}${attrs}>`);
        for (let key5 of keys3)
          recur2(xml.parseTagName(key5).safe, object[key5], depth + 1, key5);
        push(depth, `</${safe}>`);
      } finally {
        seen.delete(node);
      }
    }
  }
}
var xml = {
  escapeText(value3) {
    return value3.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  },
  escapeAttribute(value3) {
    return value3.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  },
  parseTagName(name) {
    let original = name, safe = name;
    return /^[A-Za-z_]/.test(safe) || (safe = "_" + safe), safe = safe.replace(/[^A-Za-z0-9._-]/g, "_"), /^xml/i.test(safe) && (safe = "_" + safe), {
      safe,
      changed: safe !== original
    };
  },
  tagInfo(name, original) {
    let {
      changed,
      safe
    } = xml.parseTagName(name), attrs = changed || original && original !== name ? ` data-name="${xml.escapeAttribute(original ?? name)}"` : "";
    return {
      safe,
      attrs
    };
  }
};

// ../../node_modules/effect/dist/internal/schema/toEquivalence.js
var toEquivalence = /* @__PURE__ */ memoize((ast) => recur(ast));
function recur(ast) {
  let annotation = resolve(ast)?.toEquivalence;
  if (annotation)
    return annotation(isDeclaration(ast) ? ast.typeParameters.map(recur) : []);
  switch (ast._tag) {
    case "Never":
      return strictEqual();
    case "Declaration":
      return declarationEquivalence(ast);
    case "Null":
    case "Undefined":
    case "Void":
    case "Unknown":
    case "Any":
    case "String":
    case "Number":
    case "Boolean":
    case "BigInt":
    case "Symbol":
    case "Literal":
    case "UniqueSymbol":
    case "ObjectKeyword":
    case "Enum":
    case "TemplateLiteral":
      return equals;
    case "Arrays": {
      let elements = ast.elements.map(recur), rest = ast.rest.map(recur), [head3, ...tail] = rest, tailLength = tail.length;
      return make3((a, b) => {
        if (!Array.isArray(a) || !Array.isArray(b))
          return !1;
        let len = a.length;
        if (len !== b.length)
          return !1;
        let i = 0;
        for (; i < Math.min(len, ast.elements.length); i++)
          if (!elements[i](a[i], b[i]))
            return !1;
        if (rest.length > 0) {
          for (; i < len - tailLength; i++)
            if (!head3(a[i], b[i]))
              return !1;
          for (let j = 0; j < tailLength; j++)
            if (!tail[j](a[i + j], b[i + j]))
              return !1;
        }
        return !0;
      });
    }
    case "Objects": {
      if (ast.propertySignatures.length === 0 && ast.indexSignatures.length === 0)
        return equals;
      let propertySignatures = ast.propertySignatures.map((ps) => recur(ps.type)), indexSignatures = ast.indexSignatures.map((is3) => recur(is3.type));
      return make3((a, b) => {
        if (!isObject(a) || !isObject(b))
          return !1;
        for (let i = 0; i < propertySignatures.length; i++) {
          let ps = ast.propertySignatures[i], name = ps.name, aHas = Object.hasOwn(a, name), bHas = Object.hasOwn(b, name);
          if (isOptional(ps.type) && aHas !== bHas || aHas && bHas && !propertySignatures[i](a[name], b[name]))
            return !1;
        }
        for (let i = 0; i < indexSignatures.length; i++) {
          let is3 = ast.indexSignatures[i], aKeys = getIndexSignatureKeys(a, is3.parameter), bKeys = getIndexSignatureKeys(b, is3.parameter);
          if (aKeys.length !== bKeys.length) return !1;
          for (let j = 0; j < aKeys.length; j++) {
            let key5 = aKeys[j];
            if (!Object.hasOwn(b, key5) || !indexSignatures[i](a[key5], b[key5]))
              return !1;
          }
        }
        return !0;
      });
    }
    case "Union": {
      let types = toType(ast).types, index2 = getCandidateIndex(types), compiled = types.map((candidate, i) => [_is(candidate), recur(ast.types[i])]);
      return make3((a, b) => {
        let candidates = index2(a, !1);
        for (let i = 0; i < candidates.length; i++) {
          let [is3, equivalence] = compiled[candidates[i]];
          if (is3(a) && is3(b))
            return equivalence(a, b);
        }
        return !1;
      });
    }
    case "Suspend": {
      let equivalence;
      return make3((a, b) => (equivalence ??= toEquivalence(ast.thunk()))(a, b));
    }
  }
}
function declarationEquivalence(ast) {
  let representation = ast.annotations?.representation;
  if (representation === void 0) return equals;
  switch (representation.id) {
    case "effect/schema/Option": {
      let [value3] = declarationTypeParameters(ast);
      return (a, b) => a._tag === b._tag && (a._tag === "None" || value3(a.value, b.value));
    }
    case "effect/schema/Result": {
      let [success, failure] = declarationTypeParameters(ast);
      return (a, b) => a._tag === b._tag && (a._tag === "Success" ? success(a.success, b.success) : failure(a.failure, b.failure));
    }
    case "effect/schema/CauseReason": {
      let [error, defect] = declarationTypeParameters(ast);
      return causeReasonEquivalence(error, defect);
    }
    case "effect/schema/Cause": {
      let [error, defect] = declarationTypeParameters(ast);
      return causeEquivalence(error, defect);
    }
    case "effect/schema/Exit": {
      let [value3, error, defect] = declarationTypeParameters(ast), cause = causeEquivalence(error, defect);
      return (a, b) => a._tag === b._tag && (a._tag === "Success" ? value3(a.value, b.value) : cause(a.cause, b.cause));
    }
    case "effect/schema/ReadonlyMap": {
      let [key5, value3] = declarationTypeParameters(ast);
      return makeCompareMap(key5, value3);
    }
    case "effect/schema/ReadonlySet":
      return makeCompareSet(declarationTypeParameters(ast)[0]);
    case "effect/schema/RegExp":
      return (a, b) => a.source === b.source && a.flags === b.flags;
    case "effect/schema/URL":
      return (a, b) => a.toString() === b.toString();
    default:
      return equals;
  }
}
function declarationTypeParameters(ast) {
  return ast.typeParameters.map(recur);
}
function causeReasonEquivalence(error, defect) {
  return (a, b) => {
    if (a._tag !== b._tag) return !1;
    switch (a._tag) {
      case "Fail":
        return error(a.error, b.error);
      case "Die":
        return defect(a.defect, b.defect);
      case "Interrupt":
        return a.fiberId === b.fiberId;
    }
  };
}
function causeEquivalence(error, defect) {
  let reasons = Array_(causeReasonEquivalence(error, defect));
  return (a, b) => reasons(a.reasons, b.reasons);
}

// ../../node_modules/effect/dist/internal/schema/toFormatter.js
function causeReasonToFormatter(error, defect) {
  return (reason) => {
    switch (reason._tag) {
      case "Fail":
        return `Fail(${error(reason.error)})`;
      case "Die":
        return `Die(${defect(reason.defect)})`;
      case "Interrupt":
        return "Interrupt";
    }
  };
}
function causeToFormatter(error, defect) {
  let causeReason = causeReasonToFormatter(error, defect);
  return (cause) => `Cause([${cause.reasons.map(causeReason).join(", ")}])`;
}
function toFormatter(ast, options) {
  let compiled = /* @__PURE__ */ new Map();
  return recur2(ast);
  function recur2(ast2) {
    let formatter = compiled.get(ast2);
    return formatter === void 0 && (formatter = compile2(ast2), compiled.set(ast2, formatter)), formatter;
  }
  function compile2(ast2) {
    let annotation = resolve(ast2)?.toFormatter;
    if (typeof annotation == "function")
      return annotation(isDeclaration(ast2) ? ast2.typeParameters.map(recur2) : []);
    if (options?.onBefore) {
      let onBefore = options.onBefore(ast2, recur2);
      if (onBefore !== void 0)
        return onBefore;
    }
    return on(ast2);
  }
  function on(ast2) {
    switch (ast2._tag) {
      default:
        return format;
      case "Never":
        return () => "never";
      case "Void":
        return () => "void";
      case "Declaration": {
        let representation = ast2.annotations?.representation;
        if (representation === void 0) return format;
        let typeParameters = ast2.typeParameters.map(recur2);
        switch (representation.id) {
          case "effect/schema/Option": {
            let [value3] = typeParameters;
            return match({
              onNone: () => "none()",
              onSome: (value_) => `some(${value3(value_)})`
            });
          }
          case "effect/schema/Result": {
            let [success, failure] = typeParameters;
            return match2({
              onSuccess: (value3) => `success(${success(value3)})`,
              onFailure: (error) => `failure(${failure(error)})`
            });
          }
          case "effect/schema/CauseReason":
            return causeReasonToFormatter(typeParameters[0], typeParameters[1]);
          case "effect/schema/Cause":
            return causeToFormatter(typeParameters[0], typeParameters[1]);
          case "effect/schema/Exit": {
            let [value3, error, defect] = typeParameters, cause = causeToFormatter(error, defect);
            return (exit3) => {
              switch (exit3._tag) {
                case "Success":
                  return `Exit.Success(${value3(exit3.value)})`;
                case "Failure":
                  return `Exit.Failure(${cause(exit3.cause)})`;
              }
            };
          }
          case "effect/schema/ReadonlyMap": {
            let [key5, value3] = typeParameters;
            return (map11) => {
              let size8 = map11.size;
              if (size8 === 0) return "ReadonlyMap(0) {}";
              let entries3 = globalThis.Array.from(map11.entries()).map(([key_, value_]) => `${key5(key_)} => ${value3(value_)}`).sort();
              return `ReadonlyMap(${size8}) { ${entries3.join(", ")} }`;
            };
          }
          case "effect/schema/HashMap": {
            let [key5, value3] = typeParameters;
            return (map11) => {
              let size8 = size4(map11);
              if (size8 === 0) return "HashMap(0) {}";
              let entries3 = toEntries(map11).map(([key_, value_]) => `${key5(key_)} => ${value3(value_)}`).sort();
              return `HashMap(${size8}) { ${entries3.join(", ")} }`;
            };
          }
          case "effect/schema/ReadonlySet": {
            let [value3] = typeParameters;
            return (set5) => {
              let size8 = set5.size;
              if (size8 === 0) return "ReadonlySet(0) {}";
              let values3 = globalThis.Array.from(set5.values()).map((item) => `${value3(item)}`).sort();
              return `ReadonlySet(${size8}) { ${values3.join(", ")} }`;
            };
          }
          case "effect/schema/HashSet": {
            let [value3] = typeParameters;
            return (set5) => {
              let size8 = size6(set5);
              if (size8 === 0) return "HashSet(0) {}";
              let values3 = globalThis.Array.from(set5).map((item) => `${value3(item)}`).sort();
              return `HashSet(${size8}) { ${values3.join(", ")} }`;
            };
          }
          case "effect/schema/Chunk": {
            let [value3] = typeParameters;
            return (chunk) => {
              let size8 = size2(chunk);
              if (size8 === 0) return "Chunk(0) {}";
              let values3 = globalThis.Array.from(chunk).map((item) => `${value3(item)}`);
              return `Chunk(${size8}) { ${values3.join(", ")} }`;
            };
          }
          default:
            return format;
        }
      }
      case "Arrays": {
        let elements = ast2.elements.map((element) => recur2(element)), rest = ast2.rest.map(recur2), [head3, ...tail] = rest, tailLength = tail.length;
        return (value3) => {
          let out = [], i = 0;
          for (; i < elements.length; i++)
            if (value3.length < i + 1) {
              if (isOptional(ast2.elements[i]))
                continue;
            } else
              out.push(elements[i](value3[i]));
          if (rest.length > 0) {
            for (; i < value3.length - tailLength; i++)
              out.push(head3(value3[i]));
            for (let j = 0; j < tailLength; j++)
              out.push(tail[j](value3[i + j]));
          }
          return "[" + out.join(", ") + "]";
        };
      }
      case "Objects": {
        let propertySignatures = ast2.propertySignatures.map((signature) => recur2(signature.type)), indexSignatures = ast2.indexSignatures.map((signature) => recur2(signature.type));
        return ast2.propertySignatures.length === 0 && ast2.indexSignatures.length === 0 ? format : (value3) => {
          let out = [], visited = /* @__PURE__ */ new Set();
          for (let i = 0; i < propertySignatures.length; i++) {
            let signature = ast2.propertySignatures[i], name = signature.name;
            visited.add(name), !(isOptional(signature.type) && !Object.hasOwn(value3, name)) && out.push(`${formatPropertyKey(name)}: ${propertySignatures[i](value3[name])}`);
          }
          for (let i = 0; i < indexSignatures.length; i++) {
            let keys3 = getIndexSignatureKeys(value3, ast2.indexSignatures[i].parameter);
            for (let key5 of keys3)
              visited.has(key5) || (visited.add(key5), out.push(`${formatPropertyKey(key5)}: ${indexSignatures[i](value3[key5])}`));
          }
          return out.length > 0 ? "{ " + out.join(", ") + " }" : "{}";
        };
      }
      case "Union": {
        let types = toType(ast2).types, index2 = getCandidateIndex(types), compiled2 = types.map((candidate, i) => [_is(candidate), recur2(ast2.types[i])]);
        return (value3) => {
          let candidates = index2(value3, !1);
          for (let i = 0; i < candidates.length; i++) {
            let [is3, formatter] = compiled2[candidates[i]];
            if (is3(value3))
              return formatter(value3);
          }
          return format(value3);
        };
      }
      case "Suspend": {
        let formatter;
        return (value3) => (formatter ??= recur2(ast2.thunk()))(value3);
      }
    }
  }
}

// ../../node_modules/effect/dist/Struct.js
var pick3 = /* @__PURE__ */ dual(2, (self, keys3) => buildStruct(self, (k, v) => hasPropertyKey(keys3, k) ? [k, v] : void 0)), omit3 = /* @__PURE__ */ dual(2, (self, keys3) => buildStruct(self, (k, v) => hasPropertyKey(keys3, k) ? void 0 : [k, v])), assign = /* @__PURE__ */ dual(2, (self, that) => ({
  ...self,
  ...that
}));
var renameKeys = /* @__PURE__ */ dual(2, (self, mapping) => buildStruct(self, (k, v) => [Object.hasOwn(mapping, k) ? mapping[k] : k, v]));
var lambda = (f) => f;
function hasPropertyKey(keys3, key5) {
  return keys3.some((candidate) => candidate === key5 || typeof candidate == "number" && String(candidate) === key5);
}
function buildStruct(source, f) {
  let out = {};
  for (let k of Reflect.ownKeys(source)) {
    if (!Object.prototype.propertyIsEnumerable.call(source, k)) continue;
    let res = f(k, source[k]);
    if (res) {
      let [nk, nv] = res;
      assignProperty(out, nk, nv);
    }
  }
  return out;
}

// ../../node_modules/effect/dist/Optic.js
function makeIso(get6, set5) {
  return make22(primitiveNode("Iso", get6, set5));
}
function makeLens(get6, replace) {
  return make22(primitiveNode("Lens", get6, replace));
}
function primitiveNode(kind, get6, set5) {
  return [{
    _tag: "PrimitiveNode",
    kind,
    get: get6,
    set: set5
  }];
}
var identityOperation = {
  kind: "Iso",
  get: identity,
  set: identity
}, PathNode = class {
  _tag = "PathNode";
  kind = "Lens";
  path;
  get;
  set;
  constructor(path) {
    this.path = path, this.get = (s) => {
      let out = s;
      for (let i = 0; i < path.length; i++)
        out = out[path[i]];
      return out;
    }, this.set = (a, s) => {
      let out = cloneShallow(s), current = out, i = 0;
      for (; i < path.length - 1; i++) {
        let key5 = path[i];
        assignProperty(current, key5, cloneShallow(current[key5])), current = current[key5];
      }
      return assignProperty(current, path[i], a), out;
    };
  }
}, CheckNode = class {
  _tag = "CheckNode";
  kind = "Prism";
  checks;
  get;
  set = identity;
  constructor(checks) {
    this.checks = checks, this.get = (s) => runChecks(checks, s);
  }
};
function compose3(a, b) {
  if (a.length === 0) return b;
  if (b.length === 0) return a;
  let nodes = a.slice();
  for (let i = 0; i < b.length; i++) {
    let node = b[i], last = nodes[nodes.length - 1];
    last._tag === "PathNode" && node._tag === "PathNode" ? nodes[nodes.length - 1] = new PathNode([...last.path, ...node.path]) : last._tag === "CheckNode" && node._tag === "CheckNode" ? nodes[nodes.length - 1] = new CheckNode([...last.checks, ...node.checks]) : nodes.push(node);
  }
  return nodes;
}
function makeOptional(getResult, set5) {
  return make22(primitiveNode("Optional", getResult, set5));
}
var OptionalImpl = class {
  /** @internal */
  node;
  getResult;
  replaceResult;
  constructor(node, getResult, replaceResult) {
    this.node = node, this.getResult = getResult, this.replaceResult = replaceResult;
  }
  replace(a, s) {
    return getOrElse3(this.replaceResult(a, s), () => s);
  }
  modify(f) {
    return (s) => getOrElse3(flatMap2(this.getResult(s), (a) => this.replaceResult(f(a), s)), () => s);
  }
  compose(that) {
    return make22(compose3(this.node, that.node));
  }
  key(key5) {
    return make22(compose3(this.node, [new PathNode([key5])]));
  }
  optionalKey(key5) {
    return make22(compose3(this.node, primitiveNode("Lens", (s) => s[key5], (a, s) => {
      let copy3 = cloneShallow(s);
      return a === void 0 ? Array.isArray(copy3) && (typeof key5 == "number" || typeof key5 == "string" && isCanonicalArrayIndex(key5)) ? copy3.splice(Number(key5), 1) : delete copy3[key5] : assignProperty(copy3, key5, a), copy3;
    })));
  }
  check(...checks) {
    return make22(compose3(this.node, [new CheckNode(checks)]));
  }
  refine(refinement, annotations) {
    return make22(compose3(this.node, [new CheckNode([makeFilterByGuard(refinement, annotations)])]));
  }
  tag(tag2) {
    let err = fail2(new InvalidValue({
      expected: `${JSON.stringify(tag2)} tag`
    }));
    return make22(compose3(this.node, primitiveNode("Prism", (s) => s._tag === tag2 ? succeed2(s) : err, identity)));
  }
  at(key5, ..._rest) {
    let err = fail2(new Pointer([key5], new MissingKey(void 0)));
    return make22(compose3(this.node, primitiveNode("Optional", (s) => Object.hasOwn(s, key5) ? succeed2(s[key5]) : err, (a, s) => {
      if (Object.hasOwn(s, key5)) {
        let copy3 = cloneShallow(s);
        return assignProperty(copy3, key5, a), succeed2(copy3);
      } else
        return err;
    })));
  }
  pick(keys3) {
    return this.compose(makeLens(pick3(keys3), (p, a) => ({
      ...omit3(a, keys3),
      ...p
    })));
  }
  omit(keys3) {
    return this.compose(makeLens(omit3(keys3), (o, a) => ({
      ...pick3(a, keys3),
      ...o
    })));
  }
  notUndefined() {
    return this.refine(isNotUndefined, {
      expected: "a value other than `undefined`"
    });
  }
  forEach(f) {
    let inner = f(id());
    return makeOptional(
      // GET: collect focused Bs
      (s) => map2(this.getResult(s), (as3) => {
        let bs = [];
        for (let i = 0; i < as3.length; i++) {
          let r = inner.getResult(as3[i]);
          isSuccess2(r) && bs.push(r.success);
        }
        return bs;
      }),
      // SET: bs must match the number of focusable elements
      (bs, s) => flatMap2(this.getResult(s), (as3) => {
        let idxs = [];
        for (let i = 0; i < as3.length; i++)
          isSuccess2(inner.getResult(as3[i])) && idxs.push(i);
        if (bs.length !== idxs.length)
          return fail2(new InvalidValue({
            message: `each: replacement length mismatch: ${bs.length} !== ${idxs.length}`
          }));
        let out = as3.slice();
        for (let k = 0; k < idxs.length; k++) {
          let i = idxs[k], r = inner.replaceResult(bs[k], as3[i]);
          if (isFailure2(r))
            return fail2(new Pointer([i], r.failure));
          out[i] = r.success;
        }
        return this.replaceResult(out, s);
      })
    );
  }
  modifyAll(f) {
    return (s) => getOrElse3(flatMap2(this.getResult(s), (as3) => this.replaceResult(as3.map(f), s)), () => s);
  }
}, IsoImpl = class extends OptionalImpl {
  get;
  set;
  constructor(node, get6, set5) {
    super(node, (s) => succeed2(get6(s)), (a) => succeed2(set5(a))), this.get = get6, this.set = set5;
  }
  replace(a, _) {
    return this.set(a);
  }
  modify(f) {
    return (s) => this.set(f(this.get(s)));
  }
}, LensImpl = class extends OptionalImpl {
  get;
  constructor(node, get6, replace) {
    super(node, (s) => succeed2(get6(s)), (a, s) => succeed2(replace(a, s))), this.get = get6, this.replace = replace;
  }
  modify(f) {
    return (s) => this.replace(f(this.get(s)), s);
  }
}, PrismImpl = class extends OptionalImpl {
  set;
  constructor(node, getResult, set5) {
    super(node, getResult, (a, _) => succeed2(set5(a))), this.set = set5;
  }
  replace(a, _) {
    return this.set(a);
  }
  modify(f) {
    return (s) => getOrElse3(map2(this.getResult(s), (a) => this.set(f(a))), () => s);
  }
};
function make22(node) {
  let op = node[0] ?? identityOperation;
  if (node.length > 1) {
    let kind = node.reduce((kind2, step) => composeKind(kind2, step.kind), "Iso");
    op = {
      kind,
      get: compileGet(node, kind),
      set: compileSet(node, kind)
    };
  }
  switch (op.kind) {
    case "Iso":
      return new IsoImpl(node, op.get, op.set);
    case "Lens":
      return new LensImpl(node, op.get, op.set);
    case "Prism":
      return new PrismImpl(node, op.get, op.set);
    case "Optional":
      return new OptionalImpl(node, op.get, op.set);
  }
}
function cloneShallow(pojo) {
  if (Array.isArray(pojo)) return pojo.slice();
  if (typeof pojo == "object" && pojo !== null) {
    let proto = Object.getPrototypeOf(pojo);
    if (proto !== Object.prototype && proto !== null)
      throw new Error("Cannot clone object with non-Object constructor or null prototype");
    return {
      ...pojo
    };
  }
  return pojo;
}
function compileGet(nodes, kind) {
  return (s) => {
    for (let i = 0; i < nodes.length; i++) {
      let op = nodes[i], result3 = op.get(s);
      if (hasFailingGet(op.kind)) {
        if (isFailure2(result3))
          return result3;
        s = result3.success;
      } else
        s = result3;
    }
    return hasFailingGet(kind) ? succeed2(s) : s;
  };
}
function compileSet(nodes, kind) {
  return hasSourceFreeSet(kind) ? (a) => {
    for (let i = nodes.length - 1; i >= 0; i--)
      a = nodes[i].set(a);
    return a;
  } : (a, s) => {
    let len = nodes.length, sources = new Array(len);
    for (let i = 0; i < len; i++) {
      sources[i] = s;
      let op = nodes[i];
      if (hasFailingGet(op.kind)) {
        let result3 = op.get(s);
        if (isFailure2(result3))
          return result3;
        s = result3.success;
      } else
        s = op.get(s);
    }
    for (let i = len - 1; i >= 0; i--) {
      let op = nodes[i];
      if (hasSourceFreeSet(op.kind))
        a = op.set(a);
      else if (op.kind === "Lens")
        a = op.set(a, sources[i]);
      else {
        let result3 = op.set(a, sources[i]);
        if (isFailure2(result3))
          return result3;
        a = result3.success;
      }
    }
    return kind === "Optional" ? succeed2(a) : a;
  };
}
function hasFailingGet(kind) {
  return kind === "Prism" || kind === "Optional";
}
function hasSourceFreeSet(kind) {
  return kind === "Iso" || kind === "Prism";
}
function composeKind(a, b) {
  return a === "Iso" ? b : b === "Iso" || a === b ? a : "Optional";
}
var identityIso = /* @__PURE__ */ make22([]);
function id() {
  return identityIso;
}

// ../../node_modules/effect/dist/internal/schema/toIso.js
function toIso(schema) {
  let serializer = toCodecIso(schema);
  return makeIso(encodeSync(serializer), decodeSync(serializer));
}
function toIsoSource(_) {
  return id();
}
function toIsoFocus(_) {
  return id();
}

// ../../node_modules/effect/dist/internal/schemaError.js
var SchemaErrorTypeId = "~effect/Schema/SchemaError";
function isSchemaError(u) {
  return hasProperty(u, SchemaErrorTypeId) && u[SchemaErrorTypeId] === SchemaErrorTypeId;
}

// ../../node_modules/effect/dist/Bytes.js
var Equivalence8 = /* @__PURE__ */ make3((self, that) => {
  if (self.length !== that.length)
    return !1;
  for (let i = 0; i < self.length; i++)
    if (self[i] !== that[i])
      return !1;
  return !0;
});

// ../../node_modules/effect/dist/net/NetAddress.js
var TypeId30 = "~effect/net/NetAddress";
var ipv4Value = (self) => self.value, ipv6Words = (self) => self, getMacBytes = (self) => self.bytes, NetAddressError = class extends (/* @__PURE__ */ TaggedError2("NetAddressError")) {
}, isAddress = (u) => hasProperty(u, TypeId30), isIpv4Address = (u) => isAddress(u) && u._tag === "Ipv4Address", isIpv6Address = (u) => isAddress(u) && u._tag === "Ipv6Address", isIpAddress = (u) => isIpv4Address(u) || isIpv6Address(u), width = (address) => isIpv4Address(address) ? 32 : 128;
var isMacAddress = (u) => isAddress(u) && u._tag === "MacAddress", isInetAddressV4 = (u) => isAddress(u) && u._tag === "InetAddressV4", isInetAddressV6 = (u) => isAddress(u) && u._tag === "InetAddressV6", isInetAddress = (u) => isInetAddressV4(u) || isInetAddressV6(u), isUnixPathAddress = (u) => isAddress(u) && u._tag === "UnixPathAddress", isSocketAddress = (u) => isInetAddress(u) || isUnixPathAddress(u), Ipv4Proto = {
  ...BaseProto,
  _tag: "Ipv4Address",
  [TypeId30]: TypeId30,
  [symbol2](that) {
    return isIpv4Address(that) && ipv4Value(this) === ipv4Value(that);
  },
  [symbol]() {
    return optimize(combine(ipv4HashSeed, ipv4Value(this) | 0));
  },
  toString() {
    return formatIp(this);
  },
  toJSON() {
    return this.toString();
  }
}, Ipv6Proto = {
  ...BaseProto,
  _tag: "Ipv6Address",
  [TypeId30]: TypeId30,
  [symbol2](that) {
    if (!isIpv6Address(that)) return !1;
    let self = ipv6Words(this), other = ipv6Words(that);
    return self.w0 === other.w0 && self.w1 === other.w1 && self.w2 === other.w2 && self.w3 === other.w3;
  },
  [symbol]() {
    let self = ipv6Words(this), h2 = combine(ipv6HashSeed, self.w0 | 0);
    return h2 = combine(h2, self.w1 | 0), h2 = combine(h2, self.w2 | 0), optimize(combine(h2, self.w3 | 0));
  },
  toString() {
    return formatIp(this);
  },
  toJSON() {
    return this.toString();
  }
}, MacProto = {
  ...BaseProto,
  _tag: "MacAddress",
  [TypeId30]: TypeId30,
  [symbol2](that) {
    return isMacAddress(that) && Equivalence8(getMacBytes(this), getMacBytes(that));
  },
  [symbol]() {
    return combine(macHashSeed, array(getMacBytes(this)));
  },
  toString() {
    return formatMacAddress(this);
  },
  toJSON() {
    return this.toString();
  }
}, ipv4HashSeed = /* @__PURE__ */ string("Ipv4Address"), ipv6HashSeed = /* @__PURE__ */ string("Ipv6Address"), macHashSeed = /* @__PURE__ */ string("MacAddress"), makeIpv4 = (value3) => {
  let self = Object.create(Ipv4Proto);
  return self.value = value3 >>> 0, Object.freeze(self);
}, makeIpv6 = (w0, w1, w2, w3) => {
  let self = Object.create(Ipv6Proto);
  return self.w0 = w0 >>> 0, self.w1 = w1 >>> 0, self.w2 = w2 >>> 0, self.w3 = w3 >>> 0, Object.freeze(self);
}, packOctets = (a, b, c, d) => (a << 24 | b << 16 | c << 8 | d) >>> 0;
var wordToOctets = (word) => [word >>> 24, word >>> 16 & 255, word >>> 8 & 255, word & 255], makeMac = (bytes2) => {
  let self = Object.assign(Object.create(MacProto), {
    bytes: new Uint8Array(bytes2)
  });
  return Object.freeze(self);
};
var addressError = (input, message) => fail2(new NetAddressError({
  input,
  message
})), allIntegersInRange = (values3, max7) => {
  for (let i = 0; i < values3.length; i++) {
    let n = values3[i];
    if (!Number.isInteger(n) || n < 0 || n > max7) return !1;
  }
  return !0;
}, ipv4FromOctets = (octets) => allIntegersInRange(octets, 255) ? succeed2(makeIpv4(packOctets(octets[0], octets[1], octets[2], octets[3]))) : addressError(octets, "octets must be integers from 0 through 255"), ipv6FromSegments = (segments) => allIntegersInRange(segments, 65535) ? succeed2(makeIpv6(segments[0] * 65536 + segments[1], segments[2] * 65536 + segments[3], segments[4] * 65536 + segments[5], segments[6] * 65536 + segments[7])) : addressError(segments, "segments must be integers from 0 through 65535");
var macAddressFromString = (input) => /^(?:[0-9a-fA-F]{2}:){5}[0-9a-fA-F]{2}$/.test(input) ? succeed2(makeMac(new Uint8Array(input.split(":").map((part) => Number.parseInt(part, 16))))) : addressError(input, "expected six two-digit hexadecimal octets separated by colons");
var ipv4FromString = (input) => {
  let parts2 = input.split(".");
  if (parts2.length !== 4 || parts2.some((part) => !/^\d{1,3}$/.test(part)))
    return addressError(input, "expected exactly four decimal octets");
  if (parts2.some((part) => part.length > 1 && part[0] === "0"))
    return addressError(input, "leading zeroes are not allowed");
  let octets = parts2.map(Number);
  return octets.some((part) => part > 255) ? addressError(input, "octets must be at most 255") : ipv4FromOctets([octets[0], octets[1], octets[2], octets[3]]);
}, parseIpv6Segments = (input) => {
  if (input.includes("[") || input.includes("]") || input.includes("%"))
    return addressError(input, "brackets and zone identifiers are not valid in a bare IPv6 address");
  let halves = input.split("::");
  if (halves.length > 2) return addressError(input, "only one compression marker is allowed");
  let head3 = halves[0] === "" ? [] : halves[0].split(":"), tail = halves.length === 2 && halves[1] !== "" ? halves[1].split(":") : [];
  if (head3.some((part) => part === "") || tail.some((part) => part === ""))
    return addressError(input, "empty segments are only valid in the compression marker");
  let trailing = tail.length > 0 ? tail[tail.length - 1] : head3.length > 0 ? head3[head3.length - 1] : "", embedded;
  if (trailing.includes(".")) {
    if (halves.length === 2 && tail.length === 0)
      return addressError(input, "embedded IPv4 syntax must be trailing");
    let parsed = map2(ipv4FromString(trailing), (address) => {
      let value3 = ipv4Value(address);
      return [value3 >>> 16, value3 & 65535];
    });
    if (isFailure2(parsed)) return parsed;
    embedded = parsed.success, tail.length > 0 ? tail.pop() : head3.pop();
  }
  let explicit = head3.length + tail.length + (embedded ? 2 : 0);
  if (halves.length === 1 ? explicit !== 8 : explicit >= 8)
    return addressError(input, halves.length === 1 ? "expected eight segments" : "compression must replace at least one segment");
  let parse4 = (part) => /^[0-9a-fA-F]{1,4}$/.test(part) ? Number.parseInt(part, 16) : void 0, parsedHead = head3.map(parse4), parsedTail = tail.map(parse4);
  return parsedHead.some((part) => part === void 0) || parsedTail.some((part) => part === void 0) ? addressError(input, "segments must contain one through four hexadecimal digits") : succeed2([...parsedHead, ...Array(8 - explicit).fill(0), ...parsedTail, ...embedded ?? []]);
}, ipv6FromString = (input) => flatMap2(parseIpv6Segments(input), (segments) => ipv6FromSegments(segments)), ipFromString = (input) => input.includes(":") ? ipv6FromString(input) : ipv4FromString(input);
var isScopedIpv6Literal = (u) => {
  if (typeof u != "string" || !u.includes("%")) return !1;
  let result3 = scopedIpv6LiteralFromString(u);
  return isSuccess2(result3) && result3.success === u;
}, scopedIpv6LiteralFromString = (input) => {
  let separator = input.indexOf("%");
  if (separator === -1) return addressError(input, "expected an IPv6 zone");
  let zone = input.slice(separator + 1);
  if (zone.length === 0 || /[%[\]/\s\p{Cc}]/u.test(zone))
    return addressError(input, "invalid IPv6 scope identifier");
  if (/^\d+$/.test(zone)) {
    let scopeId = Number(zone);
    if (scopeId > 4294967295) return addressError(input, "scope identifier must be an unsigned 32-bit integer");
    zone = String(scopeId);
  }
  return map2(ipv6FromString(input.slice(0, separator)), (address) => `${formatIp(address)}%${zone}`);
};
var ipv4ToOctets = (self) => wordToOctets(ipv4Value(self)), ipv6ToSegments = (self) => {
  let {
    w0,
    w1,
    w2,
    w3
  } = ipv6Words(self);
  return [w0 >>> 16, w0 & 65535, w1 >>> 16, w1 & 65535, w2 >>> 16, w2 & 65535, w3 >>> 16, w3 & 65535];
}, ipv6ToOctets = (self) => {
  let {
    w0,
    w1,
    w2,
    w3
  } = ipv6Words(self);
  return [...wordToOctets(w0), ...wordToOctets(w1), ...wordToOctets(w2), ...wordToOctets(w3)];
};
var formatMacAddress = (self) => Array.from(getMacBytes(self), (byte) => byte.toString(16).padStart(2, "0")).join(":"), isMacBroadcast = (self) => getMacBytes(self).every((byte) => byte === 255), isMacMulticast = (self) => (getMacBytes(self)[0] & 1) !== 0, isMacUnicast = (self) => (getMacBytes(self)[0] & 1) === 0, isMacLocallyAdministered = (self) => (getMacBytes(self)[0] & 2) !== 0, isMacUniversallyAdministered = (self) => (getMacBytes(self)[0] & 2) === 0;
var formatIp = (self) => {
  if (isIpv4Address(self)) return ipv4ToOctets(self).join(".");
  let segments = ipv6ToSegments(self);
  if (isIpv4Mapped(self))
    return `::ffff:${segments[6] >> 8}.${segments[6] & 255}.${segments[7] >> 8}.${segments[7] & 255}`;
  let bestStart = -1, bestLength = 0, start = -1;
  for (let index2 = 0; index2 <= 8; index2++)
    index2 < 8 && segments[index2] === 0 ? start === -1 && (start = index2) : start !== -1 && (index2 - start > bestLength && (bestStart = start, bestLength = index2 - start), start = -1);
  if (bestLength < 2) return segments.map((segment) => segment.toString(16)).join(":");
  let head3 = segments.slice(0, bestStart).map((segment) => segment.toString(16)).join(":"), tail = segments.slice(bestStart + bestLength).map((segment) => segment.toString(16)).join(":");
  return `${head3}::${tail}`;
}, isUnspecified = (self) => {
  if (isIpv4Address(self)) return ipv4Value(self) === 0;
  let {
    w0,
    w1,
    w2,
    w3
  } = ipv6Words(self);
  return w0 === 0 && w1 === 0 && w2 === 0 && w3 === 0;
}, isLoopback = (self) => {
  if (isIpv4Address(self)) return ipv4Value(self) >>> 24 === 127;
  let {
    w0,
    w1,
    w2,
    w3
  } = ipv6Words(self);
  return w0 === 0 && w1 === 0 && w2 === 0 && w3 === 1;
}, isMulticast = (self) => isMacAddress(self) ? isMacMulticast(self) : isIpv4Address(self) ? ipv4Value(self) >>> 28 === 14 : ipv6Words(self).w0 >>> 24 === 255, isBroadcast = (self) => isMacAddress(self) ? isMacBroadcast(self) : ipv4Value(self) === 4294967295, isUnicast = (self) => isMacAddress(self) ? isMacUnicast(self) : !isMulticast(self) && !isUnspecified(self) && (!isIpv4Address(self) || !isBroadcast(self)), isLinkLocal = (self) => isIpv4Address(self) ? ipv4Value(self) >>> 16 === 43518 : (ipv6Words(self).w0 >>> 16 & 65472) === 65152, isPrivate = (self) => {
  let value3 = ipv4Value(self);
  return value3 >>> 24 === 10 || (value3 >>> 16 & 65520) === 44048 || value3 >>> 16 === 49320;
}, isUniqueLocal = (self) => (ipv6Words(self).w0 >>> 24 & 254) === 252, isIpv4Mapped = (self) => {
  let {
    w0,
    w1,
    w2
  } = ipv6Words(self);
  return w0 === 0 && w1 === 0 && w2 === 65535;
};
var InetV4Proto = {
  ...BaseProto,
  _tag: "InetAddressV4",
  [TypeId30]: TypeId30,
  [symbol2](that) {
    return isInetAddressV4(that) && this.port === that.port && equals(this.address, that.address);
  },
  [symbol]() {
    return combine(hash(this.address), number(this.port));
  },
  toString() {
    return formatInet(this);
  },
  toJSON() {
    return this.toString();
  }
}, InetV6Proto = {
  ...BaseProto,
  _tag: "InetAddressV6",
  [TypeId30]: TypeId30,
  [symbol2](that) {
    return isInetAddressV6(that) && this.port === that.port && this.scopeId === that.scopeId && equals(this.address, that.address);
  },
  [symbol]() {
    return combine(combine(hash(this.address), number(this.port)), number(this.scopeId));
  },
  toString() {
    return formatInet(this);
  },
  toJSON() {
    return this.toString();
  }
}, checkPort = (port) => Number.isInteger(port) && port >= 0 && port <= 65535, inetAddressV4 = (address, port) => {
  if (!checkPort(port))
    return addressError(address, "port must be an integer from 0 through 65535");
  let self = Object.create(InetV4Proto);
  return self.address = address, self.port = port, succeed2(Object.freeze(self));
}, inetAddressV6 = (address, port, options) => {
  if (!checkPort(port))
    return addressError(address, "port must be an integer from 0 through 65535");
  let scopeId = options?.scopeId ?? 0;
  if (!Number.isInteger(scopeId) || scopeId < 0 || scopeId > 4294967295)
    return addressError(address, "scopeId must be an unsigned 32-bit integer");
  let self = Object.create(InetV6Proto);
  return self.address = address, self.port = port, self.scopeId = scopeId, succeed2(Object.freeze(self));
};
var inetAddressFromString = (input) => {
  let host, portText, scopeId = 0, bracketed = input.startsWith("[");
  if (bracketed) {
    let end = input.indexOf("]");
    if (end < 0 || input[end + 1] !== ":" || input.indexOf("]", end + 1) !== -1)
      return addressError(input, "expected [IPv6]:port");
    host = input.slice(1, end), portText = input.slice(end + 2);
    let scopeSeparator = host.indexOf("%");
    if (scopeSeparator !== -1) {
      let scopeText = host.slice(scopeSeparator + 1);
      if (host.indexOf("%", scopeSeparator + 1) !== -1 || !/^\d+$/.test(scopeText))
        return addressError(input, "scope identifier must be decimal");
      if (scopeId = Number(scopeText), !Number.isInteger(scopeId) || scopeId > 4294967295)
        return addressError(input, "scope identifier must be an unsigned 32-bit integer");
      host = host.slice(0, scopeSeparator);
    }
  } else {
    let separator = input.lastIndexOf(":");
    if (separator < 0)
      return addressError(input, "expected host:port or [IPv6]:port");
    if (input.indexOf(":") !== separator)
      return addressError(input, "IPv6 addresses must be bracketed");
    host = input.slice(0, separator), portText = input.slice(separator + 1);
  }
  return /^(0|[1-9]\d*)$/.test(portText) ? flatMap2(ipFromString(host), (address) => bracketed !== isIpv6Address(address) ? addressError(input, "only IPv6 addresses use brackets") : isIpv6Address(address) ? inetAddressV6(address, Number(portText), {
    scopeId
  }) : inetAddressV4(address, Number(portText))) : addressError(input, "port must be an unpadded decimal integer");
};
var formatHost = (self) => formatIp(self.address) + (isInetAddressV6(self) && self.scopeId !== 0 ? `%${self.scopeId}` : "");
var formatInet = (self) => {
  let host = formatHost(self);
  return isInetAddressV4(self) ? `${host}:${self.port}` : `[${host}]:${self.port}`;
};
var UnixPathProto = {
  ...BaseProto,
  _tag: "UnixPathAddress",
  [TypeId30]: TypeId30,
  [symbol2](that) {
    return isUnixPathAddress(that) && this.path === that.path;
  },
  [symbol]() {
    return combine(string("UnixPathAddress"), string(this.path));
  },
  toString() {
    return this.path;
  },
  toJSON() {
    return this.toString();
  }
}, unixPathAddress = (path) => {
  let self = Object.create(UnixPathProto);
  return self.path = path, Object.freeze(self);
};

// ../../node_modules/effect/dist/net/Host.js
var TypeId31 = "~effect/net/Host", hostError = (input, message) => fail2(new NetAddressError({
  input,
  message
})), asciiNameCharacter = /^[a-z0-9_.-]$/i, labelPattern = /^[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?$/, numericLabel = /^(?:\d+|0x[0-9a-f]*)$/, validateDomainName = (name) => {
  if (name === ".") return;
  let relative = name.endsWith(".") ? name.slice(0, -1) : name;
  if (relative.length === 0) return "domain name must not be empty";
  if (relative.length > 253) return "domain name must be at most 253 characters";
  let labels2 = relative.split(".");
  for (let label of labels2) {
    if (label.length === 0) return "domain name labels must not be empty";
    if (label.length > 63) return "domain name labels must be at most 63 characters";
    if (!labelPattern.test(label))
      return "domain name labels must contain only letters, digits, hyphens, or underscores and must not start or end with a hyphen";
  }
  if (numericLabel.test(labels2[labels2.length - 1]))
    return "the last domain name label must not be numeric";
}, toAsciiDomainName = (input) => {
  let ascii = !0;
  for (let character of input)
    if (character.charCodeAt(0) < 128) {
      if (!asciiNameCharacter.test(character)) return;
    } else
      ascii = !1;
  if (ascii) return input.toLowerCase();
  try {
    return new URL(`http://${input}`).hostname;
  } catch {
    return;
  }
}, isDomainName = (u) => typeof u == "string" && /^[a-z0-9_.-]+$/.test(u) && validateDomainName(u) === void 0;
var isHostPort = (u) => hasProperty(u, TypeId31), domainNameFromString = (input) => {
  let name = toAsciiDomainName(input);
  if (name === void 0) return hostError(input, "invalid domain name");
  let error = validateDomainName(name);
  return error === void 0 ? succeed2(name) : hostError(input, error);
};
var hostFromString = (input) => {
  if (input.includes("%")) return scopedIpv6LiteralFromString(input);
  if (input.includes(":")) return ipFromString(input);
  if (/^[\d.]+$/.test(input)) {
    let address = ipFromString(input);
    if (isSuccess2(address)) return address;
  }
  return domainNameFromString(input);
};
var formatHost2 = (self) => typeof self == "string" ? self : formatIp(self);
var HostPortProto = {
  ...BaseProto,
  _tag: "HostPort",
  [TypeId31]: TypeId31,
  [symbol2](that) {
    return isHostPort(that) && this.port === that.port && equals(this.host, that.host);
  },
  [symbol]() {
    return combine(hash(this.host), number(this.port));
  },
  toString() {
    return formatHostPort(this);
  },
  toJSON() {
    return this.toString();
  }
}, isPort = (port) => Number.isInteger(port) && port >= 0 && port <= 65535, makeHostPort = (host, port) => {
  let self = Object.create(HostPortProto);
  return self.host = host, self.port = port, Object.freeze(self);
};
var hostPortFromString = (input) => {
  let hostText, portText;
  if (input.startsWith("[")) {
    let end = input.indexOf("]");
    if (end === -1 || input[end + 1] !== ":") return hostError(input, "expected [IPv6]:port");
    if (hostText = input.slice(1, end), portText = input.slice(end + 2), !hostText.includes(":")) return hostError(input, "only IPv6 addresses use brackets");
  } else {
    let separator = input.lastIndexOf(":");
    if (separator === -1) return hostError(input, "expected host:port");
    if (input.indexOf(":") !== separator) return hostError(input, "IPv6 addresses must be bracketed");
    hostText = input.slice(0, separator), portText = input.slice(separator + 1);
  }
  if (!/^(0|[1-9]\d*)$/.test(portText))
    return hostError(input, "port must be an unpadded decimal integer");
  let port = Number(portText);
  return isPort(port) ? map2(hostFromString(hostText), (host) => makeHostPort(host, port)) : hostError(input, "port must be an integer from 0 through 65535");
};
var formatHostPort = (self) => {
  let host = formatHost2(self.host);
  return host.includes(":") ? `[${host}]:${self.port}` : `${host}:${self.port}`;
};

// ../../node_modules/effect/dist/net/Dns.js
var RecordTypeId = "~effect/net/Dns/DnsRecord", isUint8 = (u) => Number.isInteger(u) && u >= 0 && u <= 255, isUint16 = (u) => Number.isInteger(u) && u >= 0 && u <= 65535, isUint32 = (u) => Number.isInteger(u) && u >= 0 && u <= 4294967295, isString2 = (u) => typeof u == "string", isTimer = (u) => isDuration(u) && isFinite(u) && isUint32(toSeconds(u)), recordFields = {
  A: {
    address: isIpv4Address
  },
  AAAA: {
    address: isIpv6Address
  },
  CAA: {
    critical: (u) => typeof u == "boolean",
    tag: (u) => isString2(u) && /^[a-z0-9]+$/i.test(u),
    value: isString2
  },
  CNAME: {
    target: isDomainName
  },
  MX: {
    exchange: isDomainName,
    priority: isUint16
  },
  NAPTR: {
    order: isUint16,
    preference: isUint16,
    flags: isString2,
    service: isString2,
    regexp: isString2,
    replacement: isDomainName
  },
  NS: {
    host: isDomainName
  },
  PTR: {
    host: (u) => isString2(u) && u.length > 0
  },
  SOA: {
    primary: isDomainName,
    admin: (u) => isString2(u) && u.length > 0,
    serial: isUint32,
    refresh: isTimer,
    retry: isTimer,
    expire: isTimer,
    minimum: isTimer
  },
  SRV: {
    target: isDomainName,
    port: isUint16,
    priority: isUint16,
    weight: isUint16
  },
  TLSA: {
    certUsage: isUint8,
    selector: isUint8,
    matchingType: isUint8,
    data: (u) => u instanceof Uint8Array && u.length > 0
  },
  TXT: {
    chunks: (u) => Array.isArray(u) && u.length > 0 && u.every(isString2)
  }
}, recordTypes = /* @__PURE__ */ Object.keys(recordFields), isRecordType = (u) => recordTypes.includes(u), isDnsRecord = (u) => hasProperty(u, RecordTypeId), RecordPrototype = {
  ...BaseProto,
  [RecordTypeId]: RecordTypeId,
  [symbol2](that) {
    return isDnsRecord(that) && that._tag === this._tag && Object.keys(this).every((key5) => equals(this[key5], that[key5]));
  },
  [symbol]() {
    return structureKeys(this, Object.keys(this));
  },
  toString() {
    return formatRecord(this);
  },
  toJSON() {
    return {
      ...this
    };
  }
}, makeRecord = (type, fields) => {
  if (!isRecordType(type))
    return fail2(new NetAddressError({
      input: type,
      message: "unknown DNS record type"
    }));
  let input = typeof fields == "object" && fields !== null ? fields : {}, self = Object.create(RecordPrototype);
  self._tag = type;
  for (let [key5, check2] of Object.entries(recordFields[type])) {
    let value3 = input[key5];
    if (!check2(value3))
      return fail2(new NetAddressError({
        input: fields,
        message: `invalid ${type} record ${key5}`
      }));
    self[key5] = Array.isArray(value3) ? Object.freeze([...value3]) : value3 instanceof Uint8Array ? new Uint8Array(value3) : value3;
  }
  return succeed2(Object.freeze(self));
};
var encoder3 = /* @__PURE__ */ new TextEncoder(), decimalEscape = (byte) => `\\${byte.toString().padStart(3, "0")}`, quote = (value3) => {
  let out = '"';
  for (let byte of encoder3.encode(value3))
    out += byte === 34 || byte === 92 ? `\\${String.fromCharCode(byte)}` : byte < 32 || byte > 126 ? decimalEscape(byte) : String.fromCharCode(byte);
  return out + '"';
}, nameSpecials = [34, 36, 40, 41, 59, 64], formatName = (text) => {
  let bytes2 = encoder3.encode(text), out = "";
  for (let i = 0; i < bytes2.length; i++) {
    let byte = bytes2[i];
    if (byte === 92) {
      let next2 = bytes2[i + 1];
      next2 === 46 || next2 === 92 ? (out += `\\${String.fromCharCode(next2)}`, i++) : out += "\\\\";
    } else byte <= 32 || byte > 126 ? out += decimalEscape(byte) : out += nameSpecials.includes(byte) ? `\\${String.fromCharCode(byte)}` : String.fromCharCode(byte);
  }
  return out;
}, formatRecord = (self) => {
  switch (self._tag) {
    case "A":
    case "AAAA":
      return `${self._tag} ${formatIp(self.address)}`;
    case "CAA":
      return `CAA ${self.critical ? 128 : 0} ${self.tag} ${quote(self.value)}`;
    case "CNAME":
      return `CNAME ${self.target}`;
    case "MX":
      return `MX ${self.priority} ${self.exchange}`;
    case "NAPTR":
      return `NAPTR ${self.order} ${self.preference} ${quote(self.flags)} ${quote(self.service)} ${quote(self.regexp)} ${self.replacement}`;
    case "NS":
      return `NS ${self.host}`;
    case "PTR":
      return `PTR ${formatName(self.host)}`;
    case "SOA":
      return `SOA ${self.primary} ${formatName(self.admin)} ${self.serial} ${toSeconds(self.refresh)} ${toSeconds(self.retry)} ${toSeconds(self.expire)} ${toSeconds(self.minimum)}`;
    case "SRV":
      return `SRV ${self.priority} ${self.weight} ${self.port} ${self.target}`;
    case "TLSA":
      return `TLSA ${self.certUsage} ${self.selector} ${self.matchingType} ${encode(self.data).toUpperCase()}`;
    case "TXT":
      return `TXT ${self.chunks.map(quote).join(" ")}`;
  }
};

// ../../node_modules/effect/dist/net/IpInterface.js
var TypeId32 = "~effect/net/IpInterface", isIpv4Interface = (u) => isIpInterface(u) && isIpv4Address(u.address), isIpv6Interface = (u) => isIpInterface(u) && isIpv6Address(u.address), isIpInterface = (u) => hasProperty(u, TypeId32), IpInterfaceProto = {
  ...BaseProto,
  _tag: "IpInterface",
  [TypeId32]: TypeId32,
  [symbol2](that) {
    return isIpInterface(that) && this.prefixLength === that.prefixLength && equals(this.address, that.address);
  },
  [symbol]() {
    return combine(hash(this.address), number(this.prefixLength));
  },
  toString() {
    return format5(this);
  },
  toJSON() {
    return this.toString();
  }
}, interfaceError = (input, message) => fail2(new NetAddressError({
  input,
  message
})), make23 = (address, prefixLength) => {
  let max7 = width(address);
  if (!Number.isInteger(prefixLength) || prefixLength < 0 || prefixLength > max7)
    return interfaceError(address, `prefix length must be an integer from 0 through ${max7}`);
  let self = Object.assign(Object.create(IpInterfaceProto), {
    address,
    prefixLength
  });
  return succeed2(Object.freeze(self));
}, parseAddressWithPrefix = (input, options) => {
  let slash = input.indexOf("/");
  if (slash === -1 && options?.prefix !== "required")
    return succeed2({
      address: input,
      prefixLength: void 0
    });
  if (slash <= 0 || slash !== input.lastIndexOf("/") || slash === input.length - 1)
    return interfaceError(input, "expected an address and prefix length separated by one slash");
  let prefix = input.slice(slash + 1);
  return /^(0|[1-9][0-9]*)$/.test(prefix) ? succeed2({
    address: input.slice(0, slash),
    prefixLength: Number(prefix)
  }) : interfaceError(input, "prefix length must be an unpadded ASCII decimal integer");
}, ipv4FromString2 = (input, options) => flatMap2(parseAddressWithPrefix(input, options), (parts2) => flatMap2(ipv4FromString(parts2.address), (address) => make23(address, parts2.prefixLength ?? width(address)))), ipv6FromString2 = (input, options) => flatMap2(parseAddressWithPrefix(input, options), (parts2) => flatMap2(ipv6FromString(parts2.address), (address) => make23(address, parts2.prefixLength ?? width(address)))), fromString3 = (input, options) => flatMap2(parseAddressWithPrefix(input, options), (parts2) => flatMap2(ipFromString(parts2.address), (address) => make23(address, parts2.prefixLength ?? width(address))));
var format5 = (self) => `${formatIp(self.address)}/${self.prefixLength}`;

// ../../node_modules/effect/dist/net/IpNetwork.js
var TypeId33 = "~effect/net/IpNetwork", isIpv4Network = (u) => isIpNetwork(u) && isIpv4Address(u.address), isIpv6Network = (u) => isIpNetwork(u) && isIpv6Address(u.address), isIpNetwork = (u) => hasProperty(u, TypeId33), IpNetworkProto = {
  ...BaseProto,
  _tag: "IpNetwork",
  [TypeId33]: TypeId33,
  [symbol2](that) {
    return isIpNetwork(that) && this.prefixLength === that.prefixLength && equals(this.address, that.address);
  },
  [symbol]() {
    return combine(hash(this.address), number(this.prefixLength));
  },
  toString() {
    return format6(this);
  },
  toJSON() {
    return this.toString();
  }
}, fromInterfaceValue = (value3) => {
  let self = Object.assign(Object.create(IpNetworkProto), {
    address: value3.address,
    prefixLength: value3.prefixLength
  });
  return Object.freeze(self);
}, toBytes9 = (address) => isIpv4Address(address) ? ipv4ToOctets(address) : ipv6ToOctets(address);
var maskBytes = (bytes2, prefixLength) => {
  let wholeBytes = Math.floor(prefixLength / 8), partialBits = prefixLength % 8;
  return bytes2.map((byte, index2) => index2 < wholeBytes ? byte : index2 === wholeBytes && partialBits !== 0 ? byte & (255 << 8 - partialBits & 255) : 0);
}, make24 = (address, prefixLength) => flatMap2(make23(address, prefixLength), (value3) => {
  let bytes2 = toBytes9(address), masked = maskBytes(bytes2, prefixLength);
  return bytes2.some((byte, index2) => byte !== masked[index2]) ? fail2(new NetAddressError({
    input: address,
    message: "address has non-zero host bits"
  })) : succeed2(fromInterfaceValue(value3));
});
var ipv4FromString3 = (input) => flatMap2(ipv4FromString2(input, {
  prefix: "required"
}), (value3) => make24(value3.address, value3.prefixLength)), ipv6FromString3 = (input) => flatMap2(ipv6FromString2(input, {
  prefix: "required"
}), (value3) => make24(value3.address, value3.prefixLength)), fromString4 = (input) => flatMap2(fromString3(input, {
  prefix: "required"
}), (value3) => make24(value3.address, value3.prefixLength));
var format6 = (self) => `${formatIp(self.address)}/${self.prefixLength}`;

// ../../node_modules/effect/dist/SemVer.js
var TypeId34 = "~effect/SemVer", SemVerErrorTypeId = "~effect/SemVer/SemVerError", SemVerError = class extends (/* @__PURE__ */ TaggedError2("SemVerError")) {
  [SemVerErrorTypeId] = SemVerErrorTypeId;
}, isSemVerError = (u) => hasProperty(u, SemVerErrorTypeId), invalid4 = (message) => {
  throw new SemVerError({
    message
  });
}, attempt = (evaluate2) => try_({
  try: evaluate2,
  catch: (error) => {
    if (!isSemVerError(error)) throw error;
    return error;
  }
}), tryParse = (label, input, parse4) => mapError(attempt(() => parse4(input)), (error) => new SemVerError({
  message: `Invalid ${label} ${JSON.stringify(input)}: ${error.message}`,
  input
})), numericPattern = /^(?:0|[1-9]\d*)$/, digitsPattern = /^\d+$/, identifierPattern = /^[0-9A-Za-z-]+$/, checkComponent = (value3, label) => !Number.isSafeInteger(value3) || value3 < 0 ? invalid4(`${label} must be a non-negative safe integer, received ${value3}`) : value3, parseComponent = (value3, label) => numericPattern.test(value3) ? checkComponent(Number(value3), label) : invalid4(`${label} must be a non-negative integer without leading zeros, received ${JSON.stringify(value3)}`), prereleaseIdentifier = (identifier2) => typeof identifier2 == "number" ? checkComponent(identifier2, "numeric pre-release identifier") : identifierPattern.test(identifier2) ? digitsPattern.test(identifier2) ? parseComponent(identifier2, "numeric pre-release identifier") : identifier2 : invalid4(`pre-release identifier must be non-empty [0-9A-Za-z-], received ${JSON.stringify(identifier2)}`), buildIdentifier = (identifier2) => identifierPattern.test(identifier2) ? identifier2 : invalid4(`build identifier must be non-empty [0-9A-Za-z-], received ${JSON.stringify(identifier2)}`);
var SemVerProto = {
  [TypeId34]: TypeId34,
  [symbol2](that) {
    return isSemVer(that) && Equivalence9(this, that);
  },
  [symbol]() {
    return string(format7(this));
  },
  toString() {
    return `SemVer(${format7(this)})`;
  },
  toJSON() {
    return {
      _id: "SemVer",
      value: format7(this)
    };
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, unchecked = (major, minor, patch, prerelease, build2) => {
  let self = Object.create(SemVerProto);
  return self.major = major, self.minor = minor, self.patch = patch, self.prerelease = prerelease, self.build = build2, self;
};
var isSemVer = (u) => hasProperty(u, TypeId34), make25 = (components) => unchecked(checkComponent(components.major, "major"), checkComponent(components.minor, "minor"), checkComponent(components.patch, "patch"), components.prerelease?.map(prereleaseIdentifier) ?? [], components.build?.map(buildIdentifier) ?? []), parseOrThrow = (input) => {
  let rest = input, build2 = [], plus = rest.indexOf("+");
  plus !== -1 && (build2 = rest.slice(plus + 1).split(".").map(buildIdentifier), rest = rest.slice(0, plus));
  let prerelease = [], dash = rest.indexOf("-");
  dash !== -1 && (prerelease = rest.slice(dash + 1).split(".").map(prereleaseIdentifier), rest = rest.slice(0, dash));
  let core = rest.split(".");
  return core.length !== 3 ? invalid4("expected MAJOR.MINOR.PATCH") : unchecked(parseComponent(core[0], "major"), parseComponent(core[1], "minor"), parseComponent(core[2], "patch"), prerelease, build2);
}, parse2 = (input) => tryParse("SemVer", input, parseOrThrow);
var format7 = (self) => {
  let out = `${self.major}.${self.minor}.${self.patch}`;
  return self.prerelease.length > 0 && (out += `-${self.prerelease.join(".")}`), self.build.length > 0 && (out += `+${self.build.join(".")}`), out;
};
var identifiersEqual = /* @__PURE__ */ Array_(/* @__PURE__ */ strictEqual()), Equivalence9 = /* @__PURE__ */ make3((self, that) => self.major === that.major && self.minor === that.minor && self.patch === that.patch && identifiersEqual(self.prerelease, that.prerelease) && identifiersEqual(self.build, that.build));

// ../../node_modules/effect/dist/SemVerRange.js
var TypeId35 = "~effect/SemVerRange", SemVerRangeProto = {
  [TypeId35]: TypeId35,
  [symbol2](that) {
    return isSemVerRange(that) && format8(this) === format8(that);
  },
  [symbol]() {
    return string(format8(this));
  },
  toString() {
    return `SemVerRange(${format8(this)})`;
  },
  toJSON() {
    return {
      _id: "SemVerRange",
      value: format8(this)
    };
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
}, isSemVerRange = (u) => hasProperty(u, TypeId35);
var wildcard = {
  components: [],
  prerelease: []
}, operatorPattern = /^(<=|>=|<|>|=|~|\^)?(.*)$/, isWildcard = (part) => part === "x" || part === "X" || part === "*", componentLabels = ["major", "minor", "patch"], parsePartial = (input) => {
  if (input.length === 0) return invalid4("expected a version after the operator");
  if (input.includes("+"))
    return invalid4(`build metadata is not allowed in ranges, received ${JSON.stringify(input)}`);
  let dash = input.indexOf("-"), parts2 = (dash === -1 ? input : input.slice(0, dash)).split(".");
  if (parts2.length > 3) return invalid4(`expected at most MAJOR.MINOR.PATCH, received ${JSON.stringify(input)}`);
  let components = [];
  for (let i = 0; i < parts2.length; i++)
    if (!isWildcard(parts2[i])) {
      if (components.length < i)
        return invalid4(`a version component cannot follow a wildcard, received ${JSON.stringify(input)}`);
      components.push(parseComponent(parts2[i], componentLabels[i]));
    }
  return dash === -1 ? {
    components,
    prerelease: []
  } : components.length < 3 ? invalid4(`a pre-release requires MAJOR.MINOR.PATCH, received ${JSON.stringify(input)}`) : {
    components,
    prerelease: input.slice(dash + 1).split(".").map(prereleaseIdentifier)
  };
}, parseComparatorSet = (input) => {
  let tokens = input.split(/\s+/).filter((token) => token.length > 0);
  if (tokens.length === 0) return invalid4("expected a comparator");
  if (tokens.length === 3 && tokens[1] === "-")
    return [{
      _tag: "Hyphen",
      from: parsePartial(tokens[0]),
      to: parsePartial(tokens[2])
    }];
  let comparators = [];
  for (let i = 0; i < tokens.length; i++) {
    let [, operator, rest] = operatorPattern.exec(tokens[i]), version = rest.length === 0 && operator !== void 0 && i + 1 < tokens.length ? tokens[++i] : rest;
    comparators.push({
      _tag: "Comparator",
      operator: operator ?? "=",
      version: parsePartial(version)
    });
  }
  return comparators;
}, makeRange = (sets) => {
  let self = Object.create(SemVerRangeProto);
  return self.sets = sets, self;
}, parseOrThrow2 = (input) => input.trim().length === 0 ? any2 : makeRange(input.split("||").map(parseComparatorSet)), parse3 = (input) => tryParse("SemVer range", input, parseOrThrow2), parseUnsafe = (input) => getOrThrow(parse3(input));
var any2 = /* @__PURE__ */ makeRange([[{
  _tag: "Comparator",
  operator: "=",
  version: wildcard
}]]);
var formatPartial = (self) => {
  if (self.components.length === 0) return "*";
  let core = self.components.join(".");
  return self.prerelease.length === 0 ? core : `${core}-${self.prerelease.join(".")}`;
}, formatComparator = (self) => self._tag === "Hyphen" ? `${formatPartial(self.from)} - ${formatPartial(self.to)}` : `${self.operator === "=" ? "" : self.operator}${formatPartial(self.version)}`, format8 = (self) => self.sets.map((set5) => set5.map(formatComparator).join(" ")).join(" || ");

// ../../node_modules/effect/dist/Schema.js
var TypeId36 = TypeId29;
function declareConstructor() {
  return (typeParameters, run4, annotations) => make26(new Declaration(typeParameters.map(getAST), (typeParameters2) => run4(typeParameters2.map((ast) => make26(ast))), annotations));
}
function declare(is3, annotations) {
  return declareConstructor()([], () => (input, ast, options) => is3(input) ? succeed6(input) : fail5(new InvalidType(ast, input, options)), annotations);
}
function revealBottom(bottom) {
  return bottom;
}
function annotate2(annotations) {
  return (self) => self.annotate(annotations);
}
function annotateEncoded(annotations) {
  return (self) => flip4(flip4(self).annotate(annotations));
}
function annotateKey2(annotations) {
  return (self) => self.rebuild(annotateKey(self.ast, annotations));
}
function revealCodec(codec) {
  return codec;
}
var SchemaError = class extends (/* @__PURE__ */ TaggedError2("SchemaError")) {
  [SchemaErrorTypeId] = SchemaErrorTypeId;
  constructor(issue) {
    let stackTraceLimit = getStackTraceLimit();
    setStackTraceLimit(0);
    try {
      super({
        issue
      });
    } finally {
      setStackTraceLimit(stackTraceLimit);
    }
  }
  get message() {
    return defaultFormatter(this.issue);
  }
  toJSON() {
    return {
      _tag: this._tag,
      message: this.message
    };
  }
  [NodeInspectSymbol]() {
    return this.toJSON();
  }
  toString() {
    return `SchemaError(${this.message})`;
  }
};
function isSchemaError2(u) {
  return isSchemaError(u);
}
function fromIssueEffect(self) {
  return effectIsExit(self) ? fromIssueExit(self) : catchCause3(self, (cause) => failCauseSync2(() => map6(cause, (issue) => new SchemaError(issue))));
}
function fromIssueExit(exit3) {
  return isSuccess4(exit3) ? exit3 : failCause2(map6(exit3.cause, (issue) => new SchemaError(issue)));
}
function getSchemaErrorOrThrow(cause, message) {
  let schemaError;
  for (let reason of cause.reasons) {
    if (!isFailReason2(reason) || !isSchemaError2(reason.error))
      throw new globalThis.Error(message, {
        cause
      });
    schemaError ??= reason.error;
  }
  if (schemaError === void 0)
    throw new globalThis.Error(message, {
      cause
    });
  return schemaError;
}
function runSchemaErrorPromise(self) {
  return runPromiseExit2(self).then((exit3) => {
    if (isSuccess4(exit3))
      return exit3.value;
    throw getSchemaErrorOrThrow(exit3.cause, "Promise adapter can only reject schema errors");
  });
}
function runSchemaErrorSync(self) {
  let exit3 = runSyncExit2(self);
  if (isSuccess4(exit3))
    return exit3.value;
  throw getSchemaErrorOrThrow(exit3.cause, "Sync adapter can only throw schema errors");
}
function toStandardSchemaV12(self, options) {
  return toStandardSchemaV1(self, options);
}
function toStandardJSONSchemaV12(self) {
  return toStandardJSONSchemaV1(self);
}
var is2 = is, asserts2 = asserts;
function decodeUnknownEffect2(schema, options) {
  let parser = decodeUnknownEffect(schema, options);
  return (input, options2) => fromIssueEffect(parser(input, options2));
}
var decodeEffect2 = decodeUnknownEffect2;
function decodeUnknownExit2(schema, options) {
  let parser = decodeUnknownExit(schema, options);
  return (input, options2) => fromIssueExit(parser(input, options2));
}
var decodeExit = decodeUnknownExit2, decodeUnknownOption2 = decodeUnknownOption, decodeOption2 = decodeOption;
function decodeUnknownResult2(schema, options) {
  let parser = decodeUnknownResult(schema, options);
  return (input, options2) => mapError(parser(input, options2), (issue) => new SchemaError(issue));
}
var decodeResult = decodeUnknownResult2;
function decodeUnknownPromise(schema, options) {
  let parser = decodeUnknownEffect2(schema, options);
  return (input, options2) => runSchemaErrorPromise(parser(input, options2));
}
var decodePromise = decodeUnknownPromise;
function decodeUnknownSync2(schema, options) {
  let parser = decodeUnknownEffect2(schema, options);
  return (input, options2) => runSchemaErrorSync(parser(input, options2));
}
var decodeSync2 = decodeUnknownSync2;
function encodeUnknownEffect2(schema, options) {
  let parser = encodeUnknownEffect(schema, options);
  return (input, options2) => fromIssueEffect(parser(input, options2));
}
var encodeEffect2 = encodeUnknownEffect2;
function encodeUnknownExit2(schema, options) {
  let parser = encodeUnknownExit(schema, options);
  return (input, options2) => fromIssueExit(parser(input, options2));
}
var encodeExit = encodeUnknownExit2, encodeUnknownOption2 = encodeUnknownOption, encodeOption2 = encodeOption;
function encodeUnknownResult2(schema, options) {
  let parser = encodeUnknownResult(schema, options);
  return (input, options2) => mapError(parser(input, options2), (issue) => new SchemaError(issue));
}
var encodeResult = encodeUnknownResult2;
function encodeUnknownPromise(schema, options) {
  let parser = encodeUnknownEffect2(schema, options);
  return (input, options2) => runSchemaErrorPromise(parser(input, options2));
}
var encodePromise = encodeUnknownPromise;
function encodeUnknownSync2(schema, options) {
  let parser = encodeUnknownEffect2(schema, options);
  return (input, options2) => runSchemaErrorSync(parser(input, options2));
}
var encodeSync2 = encodeUnknownSync2, make26 = make21;
function isSchema(u) {
  return hasProperty(u, TypeId36) && u[TypeId36] === TypeId36;
}
var optionalKey2 = /* @__PURE__ */ lambda((schema) => make26(optionalKey(schema.ast), {
  schema
})), requiredKey = /* @__PURE__ */ lambda((self) => self.schema), optional2 = /* @__PURE__ */ lambda((self) => {
  let schema = UndefinedOr(self);
  return make26(optional(self.ast), {
    schema
  });
}), required = /* @__PURE__ */ lambda((self) => self.schema.members[0]), mutableKey2 = /* @__PURE__ */ lambda((schema) => make26(mutableKey(schema.ast), {
  schema
})), readonlyKey = /* @__PURE__ */ lambda((self) => self.schema), toType2 = /* @__PURE__ */ lambda((schema) => make26(toType(schema.ast), {
  schema
})), toEncoded2 = /* @__PURE__ */ lambda((schema) => make26(toEncoded(schema.ast), {
  schema
})), FlipTypeId = "~effect/Schema/flip";
function isFlip$(schema) {
  return hasProperty(schema, FlipTypeId) && schema[FlipTypeId] === FlipTypeId;
}
function flip4(schema) {
  return isFlip$(schema) ? schema.schema.rebuild(flip3(schema.ast)) : make26(flip3(schema.ast), {
    [FlipTypeId]: FlipTypeId,
    schema
  });
}
function Literal2(literal) {
  let out = make26(new Literal(literal), {
    literal,
    transform(to) {
      return out.pipe(decodeTo2(Literal2(to), {
        decode: transform(() => to),
        encode: transform(() => literal)
      }));
    }
  });
  return out;
}
function templateLiteralParts(parts2) {
  return parts2.map((part) => isSchema(part) ? part.ast : new Literal(part));
}
function TemplateLiteral2(parts2) {
  return make26(new TemplateLiteral(templateLiteralParts(parts2)), {
    parts: parts2
  });
}
function TemplateLiteralParser(parts2) {
  return make26(templateLiteralParser(templateLiteralParts(parts2)), {
    parts: parts2
  });
}
function Enum2(enums) {
  return make26(new Enum(Object.keys(enums).filter((key5) => typeof enums[enums[key5]] != "number").map((key5) => [key5, enums[key5]])), {
    enums
  });
}
var Never2 = /* @__PURE__ */ make26(never3), Any2 = /* @__PURE__ */ make26(any), Unknown2 = /* @__PURE__ */ make26(unknown), Null2 = /* @__PURE__ */ make26(null_), Undefined2 = /* @__PURE__ */ make26(undefined_3), String6 = /* @__PURE__ */ make26(string2), StringForLiteralAutocomplete = String6, Number6 = /* @__PURE__ */ make26(number2), Boolean3 = /* @__PURE__ */ make26(boolean), Symbol3 = /* @__PURE__ */ make26(symbol3), BigInt6 = /* @__PURE__ */ make26(bigInt), Void2 = /* @__PURE__ */ make26(void_4), ObjectKeyword2 = /* @__PURE__ */ make26(objectKeyword);
function UniqueSymbol2(symbol4) {
  return make26(new UniqueSymbol(symbol4));
}
function makeStruct(ast, fields) {
  return make26(ast, {
    fields,
    mapFields(f, options) {
      let fields2 = f(this.fields);
      return makeStruct(struct(fields2, options?.unsafePreserveChecks ? this.ast.checks : void 0), fields2);
    }
  });
}
function Struct(fields) {
  return makeStruct(struct(fields, void 0), fields);
}
function fieldsAssign(fields) {
  return lambda((struct2) => struct2.mapFields(assign(fields)));
}
var canonicalPropertyKey = (key5) => typeof key5 == "symbol" ? key5 : globalThis.String(key5);
function encodeKeys(mapping) {
  return function(self) {
    let fields = {}, appliedMapping = /* @__PURE__ */ Object.create(null), reverseMapping = /* @__PURE__ */ Object.create(null), seenEncodedKeys = /* @__PURE__ */ new Set();
    for (let k of Reflect.ownKeys(self.fields)) {
      let encoded = toEncoded2(self.fields[k]), hasMapping = Object.hasOwn(mapping, k), encodedKey = hasMapping ? mapping[k] : k, canonical = canonicalPropertyKey(encodedKey);
      if (seenEncodedKeys.has(canonical))
        throw new globalThis.Error(`Duplicate encoded keys: ${formatPropertyKey(encodedKey)}`);
      seenEncodedKeys.add(canonical), assignProperty(fields, encodedKey, encoded), hasMapping && (appliedMapping[k] = encodedKey, reverseMapping[encodedKey] = k);
    }
    return Struct(fields).pipe(decodeTo2(self, transform2({
      decode: renameKeys(reverseMapping),
      encode: renameKeys(appliedMapping)
    })));
  };
}
function extendTo(fields, derive) {
  return (self) => {
    let f = map3(self.fields, toType2), to = Struct({
      ...f,
      ...fields
    });
    return self.pipe(decodeTo2(to, transform2({
      decode: (input) => {
        let out = {
          ...input
        };
        for (let k in fields) {
          let f2 = derive[k], o = f2(input);
          isSome2(o) && assignProperty(out, k, o.value);
        }
        return out;
      },
      encode: (input) => {
        let out = {
          ...input
        };
        for (let k in fields)
          delete out[k];
        return out;
      }
    })));
  };
}
function Record(key5, value3) {
  return make26(record(key5.ast, value3.ast), {
    key: key5,
    value: value3
  });
}
function StructWithRest(schema, records) {
  return make26(structWithRest(schema.ast, records.map(getAST)), {
    schema,
    records
  });
}
function makeTuple(ast, elements) {
  return make26(ast, {
    elements,
    mapElements(f, options) {
      let elements2 = f(this.elements);
      return makeTuple(tuple(elements2, options?.unsafePreserveChecks ? this.ast.checks : void 0), elements2);
    }
  });
}
function Tuple2(elements) {
  return makeTuple(tuple(elements), elements);
}
function TupleWithRest(schema, rest) {
  return make26(tupleWithRest(schema.ast, rest.map(getAST)), {
    schema,
    rest
  });
}
var ArraySchema = /* @__PURE__ */ lambda((schema) => make26(new Arrays(!1, [], [schema.ast]), {
  value: schema
}));
function withArrayLengthConstraints(self, minimum, maximum) {
  return minimum !== void 0 && maximum !== void 0 ? self.check(isBetweenLength(minimum, maximum)) : minimum !== void 0 ? self.check(isMinLength(minimum)) : maximum !== void 0 ? self.check(isMaxLength(maximum)) : self;
}
var NonEmptyArray = /* @__PURE__ */ lambda((schema) => make26(new Arrays(!1, [schema.ast], [schema.ast]), {
  value: schema
}));
function ArrayEnsure(schema) {
  let many = ArraySchema(schema), to = ArraySchema(toType2(schema)), one = decodeTo2(Tuple2([Unknown2]), transform2({
    decode: (value3) => [value3],
    encode: ([value3]) => value3
  }))(schema);
  return make26(Union2([one, many]).pipe(decodeTo2(to)).ast, {
    from: Union2([schema, many]),
    to
  });
}
function UniqueArray(item) {
  return ArraySchema(item).check(isUnique());
}
var mutable2 = /* @__PURE__ */ lambda((schema) => make26(mutable(schema.ast), {
  schema
}));
function makeUnion(ast, members) {
  return make26(ast, {
    members,
    mapMembers(f, options) {
      let members2 = f(this.members);
      return makeUnion(union4(members2, this.ast.options, options?.unsafePreserveChecks ? this.ast.checks : void 0), members2);
    }
  });
}
function Union2(members, options) {
  return makeUnion(union4(members, options, void 0), members);
}
function Literals(literals) {
  let members = literals.map(Literal2);
  return make26(union4(members, void 0, void 0), {
    literals,
    members,
    mapMembers(f) {
      return Union2(f(this.members));
    },
    pick(literals2) {
      return Literals(literals2);
    },
    transform(to) {
      return Union2(members.map((member, index2) => member.transform(to[index2])));
    }
  });
}
var NullOr = /* @__PURE__ */ lambda((self) => Union2([self, Null2])), UndefinedOr = /* @__PURE__ */ lambda((self) => Union2([self, Undefined2])), NullishOr = /* @__PURE__ */ lambda((self) => Union2([self, Null2, Undefined2]));
function suspend4(f) {
  return make26(new Suspend(() => f().ast));
}
function check(...checks) {
  return (self) => self.check(...checks);
}
function refine(refinement, annotations) {
  return (schema) => make26(appendChecks(schema.ast, [makeFilterByGuard(refinement, annotations)]), {
    schema
  });
}
function brand(identifier2) {
  return (schema) => make26(schema.ast, {
    schema,
    identifier: identifier2
  });
}
function fromBrand(identifier2, ctor) {
  return (self) => (
    // The constructor already guarantees a single concrete brand key.
    (ctor.checks ? self.check(...ctor.checks) : self).pipe(brand(identifier2))
  );
}
function middlewareDecoding2(decode5) {
  return (schema) => make26(middlewareDecoding(schema.ast, new Middleware(decode5, identity)), {
    schema
  });
}
function middlewareEncoding2(encode7) {
  return (schema) => make26(middlewareEncoding(schema.ast, new Middleware(identity, encode7)), {
    schema
  });
}
function catchDecoding(f) {
  return catchDecodingWithContext(f);
}
function catchDecodingWithContext(f) {
  return (self) => middlewareDecoding2(catchEager2(f))(self);
}
function catchEncoding(f) {
  return catchEncodingWithContext(f);
}
function catchEncodingWithContext(f) {
  return (self) => middlewareEncoding2(catchEager2(f))(self);
}
function decodeTo2(to, transformation) {
  return (from) => make26(decodeTo(from.ast, to.ast, transformation ? makeTransformation(transformation) : passthrough3()), {
    from,
    to
  });
}
function linkDecoding() {
  return (to, decode5) => link()(to, {
    decode: decode5,
    encode: forbiddenEncoding
  });
}
var TrueLiterals = /* @__PURE__ */ Literals(["true", "yes", "on", "1", "y"]), FalseLiterals = /* @__PURE__ */ Literals(["false", "no", "off", "0", "n"]), BooleanLiterals = /* @__PURE__ */ Literals([...TrueLiterals.literals, ...FalseLiterals.literals]).pipe(/* @__PURE__ */ decodeTo2(Boolean3, /* @__PURE__ */ transform2({
  decode: (value3) => value3 === "true" || value3 === "yes" || value3 === "on" || value3 === "1" || value3 === "y",
  encode: (value3) => value3 ? "true" : "false"
})));
function decode4(transformation) {
  return (self) => decodeTo2(toType2(self), transformation)(self);
}
function encodeTo(to, transformation) {
  return (from) => transformation ? decodeTo2(from, transformation)(to) : decodeTo2(from)(to);
}
function encode6(transformation) {
  return (self) => decodeTo2(self, transformation)(toEncoded2(self));
}
function withConstructorDefault2(defaultValue) {
  return (schema) => make26(withConstructorDefault(schema.ast, defaultValue), {
    schema
  });
}
function toIssueEffect(self) {
  return effectIsExit(self) && self._tag === "Success" ? self : catchCause3(self, (cause) => failCauseSync2(() => map6(cause, (error) => error.issue)));
}
function withDecodingDefaultKey(defaultValue, options) {
  let encode7 = options?.encodingStrategy === "omit" ? omit2() : passthrough2();
  return (self) => optionalKey2(toEncoded2(self)).pipe(decodeTo2(self, {
    decode: withDefault(toIssueEffect(defaultValue)),
    encode: encode7
  }));
}
function withDecodingDefaultTypeKey(defaultValue, options) {
  return (self) => toType2(self).pipe(withDecodingDefaultKey(defaultValue, options), encodeTo(optionalKey2(self)));
}
function withDecodingDefault(defaultValue, options) {
  let encode7 = options?.encodingStrategy === "omit" ? omit2() : passthrough2();
  return (self) => optional2(toEncoded2(self)).pipe(decodeTo2(self, {
    decode: withDefault(toIssueEffect(defaultValue)),
    encode: encode7
  }));
}
function withDecodingDefaultType(defaultValue, options) {
  return (self) => toType2(self).pipe(withDecodingDefault(defaultValue, options), encodeTo(optional2(self)));
}
function tag(literal) {
  return Literal2(literal).pipe(withConstructorDefault2(succeed6(literal)));
}
function tagDefaultOmit(literal) {
  return tag(literal).pipe(withDecodingDefaultKey(succeed6(literal), {
    encodingStrategy: "omit"
  }));
}
function TaggedStruct(value3, fields) {
  return Struct({
    _tag: tag(value3),
    ...fields
  });
}
function toTaggedUnion(tag2) {
  return (self) => {
    let cases = {}, discriminants = [], discriminantKeys = /* @__PURE__ */ new Set(), guards = {}, isAnyOf = (keys3) => (value3) => keys3.includes(value3[tag2]);
    return walk(self), Object.assign(self, {
      tag: tag2,
      cases,
      discriminants,
      isAnyOf,
      guards,
      match: match7,
      matchOrElse
    });
    function walk(schema) {
      let ast = schema.ast;
      if (isUnion(ast) && "members" in schema && globalThis.Array.isArray(schema.members) && schema.members.every(isSchema))
        return schema.members.forEach(walk);
      let sentinels = collectSentinels(ast);
      if (sentinels.length > 0) {
        let literal = sentinels.find((s) => s.key === tag2)?.literal;
        if (isPropertyKey(literal)) {
          let key5 = typeof literal == "number" ? globalThis.String(literal) : literal;
          if (discriminantKeys.has(key5))
            throw new globalThis.Error(`Duplicate discriminant: ${globalThis.String(literal)}`);
          discriminantKeys.add(key5), discriminants.push(literal), assignProperty(cases, literal, schema), assignProperty(guards, literal, is(toType2(schema)));
          return;
        }
      }
      throw new globalThis.Error("No literal or unique symbol found");
    }
    function match7() {
      if (arguments.length === 1) {
        let cases3 = arguments[0];
        return function(value4) {
          let key6 = value4[tag2];
          return (Object.hasOwn(cases3, key6) ? cases3[key6] : void 0)(value4);
        };
      }
      let value3 = arguments[0], cases2 = arguments[1], key5 = value3[tag2];
      return (Object.hasOwn(cases2, key5) ? cases2[key5] : void 0)(value3);
    }
    function matchOrElse() {
      if (arguments.length === 2) {
        let cases3 = arguments[0], orElse2 = arguments[1];
        return function(value4) {
          let key6 = value4[tag2];
          return (Object.hasOwn(cases3, key6) ? cases3[key6] ?? orElse2 : orElse2)(value4);
        };
      }
      let value3 = arguments[0], cases2 = arguments[1], orElse = arguments[2], key5 = value3[tag2];
      return (Object.hasOwn(cases2, key5) ? cases2[key5] ?? orElse : orElse)(value3);
    }
  };
}
function TaggedUnion(casesByTag) {
  let cases = {}, members = [];
  for (let key5 of Object.keys(casesByTag)) {
    let member = TaggedStruct(key5, casesByTag[key5]);
    assignProperty(cases, key5, member), members.push(member);
  }
  let union5 = Union2(members), {
    tag: tag2,
    guards,
    isAnyOf,
    match: match7,
    matchOrElse
  } = toTaggedUnion("_tag")(union5);
  return make26(union5.ast, {
    tag: tag2,
    cases,
    isAnyOf,
    guards,
    match: match7,
    matchOrElse
  });
}
function Opaque() {
  return (schema) => schema;
}
function instanceOf(constructor, annotations) {
  return declare((u) => u instanceof constructor, annotations);
}
function link() {
  return (encodeTo2, transformation) => new Link(encodeTo2.ast, makeTransformation(transformation));
}
var makeFilter2 = makeFilter;
function makeFilterGroup(checks, annotations = void 0) {
  return new FilterGroup(checks, annotations);
}
var TRIMMED_PATTERN = "^\\S[\\s\\S]*\\S$|^\\S$|^$";
function isTrimmed(annotations) {
  let regExp = new globalThis.RegExp(TRIMMED_PATTERN);
  return makeFilter2((s) => s.trim() === s, {
    expected: "a string with no leading or trailing whitespace",
    representation: {
      id: "effect/schema/isTrimmed",
      payload: null
    },
    toJsonSchema: () => ({
      pattern: regExp.source
    }),
    toCode: () => ({
      runtime: "Schema.isTrimmed()"
    }),
    arbitraryConstraint: {
      patterns: [{
        source: TRIMMED_PATTERN,
        flags: ""
      }]
    },
    ...annotations
  });
}
function isPattern2(regExp, annotations) {
  let source = regExp.source, flags = regExp.flags, canExport = /^[dg]*uy?$/.test(flags), runtimeRegExp = flags === "" ? `new globalThis.RegExp(${format(source)})` : `new globalThis.RegExp(${format(source)}, ${format(flags)})`;
  return isPattern(regExp, {
    toJsonSchema: () => canExport ? {
      pattern: flags.endsWith("y") ? `^(?:${source})` : source
    } : [{}, !0],
    toCode: () => ({
      runtime: `Schema.isPattern(${runtimeRegExp})`
    }),
    ...annotations
  });
}
function isStringFinite2(annotations) {
  return isStringFinite({
    toCode: () => ({
      runtime: "Schema.isStringFinite()"
    }),
    ...annotations
  });
}
function isStringBigInt2(annotations) {
  return isStringBigInt({
    toCode: () => ({
      runtime: "Schema.isStringBigInt()"
    }),
    ...annotations
  });
}
function isStringSymbol2(annotations) {
  return isStringSymbol({
    toCode: () => ({
      runtime: "Schema.isStringSymbol()"
    }),
    ...annotations
  });
}
var getUUIDRegExp = (version) => version ? new globalThis.RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$/;
function isUUID(version, annotations) {
  let regExp = getUUIDRegExp(version);
  return isPattern2(regExp, {
    expected: version ? `a UUID v${version}` : "a UUID",
    representation: {
      id: "effect/schema/isUUID",
      payload: {
        version: version ?? null
      }
    },
    toJsonSchema: () => ({
      pattern: regExp.source,
      format: "uuid"
    }),
    toCode: () => ({
      runtime: version === void 0 ? "Schema.isUUID()" : `Schema.isUUID(${version})`
    }),
    ...annotations
  });
}
var GUID_REGEXP = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/u;
function isGUID(annotations) {
  return isPattern2(GUID_REGEXP, {
    expected: "a GUID",
    representation: {
      id: "effect/schema/isGUID",
      payload: null
    },
    toCode: () => ({
      runtime: "Schema.isGUID()"
    }),
    ...annotations
  });
}
var ULID_REGEXP = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/u;
function isULID(annotations) {
  return isPattern2(ULID_REGEXP, {
    representation: {
      id: "effect/schema/isULID",
      payload: null
    },
    toCode: () => ({
      runtime: "Schema.isULID()"
    }),
    ...annotations
  });
}
var ASCII_REGEXP = /^[\x00-\x7F]*$/u;
function isAscii(annotations) {
  return isPattern2(ASCII_REGEXP, {
    expected: "an ASCII string",
    representation: {
      id: "effect/schema/isAscii",
      payload: null
    },
    toCode: () => ({
      runtime: "Schema.isAscii()"
    }),
    ...annotations
  });
}
function isBase64(annotations) {
  let pattern = "^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$", regExp = /^[0-9a-zA-Z+/]*={0,2}$/;
  return makeFilter2((s) => s.length % 4 === 0 && regExp.test(s), {
    expected: "a base64 encoded string",
    representation: {
      id: "effect/schema/isBase64",
      payload: null
    },
    toJsonSchema: () => ({
      pattern
    }),
    arbitraryConstraint: {
      patterns: [{
        source: pattern,
        flags: ""
      }]
    },
    toCode: () => ({
      runtime: "Schema.isBase64()"
    }),
    ...annotations
  });
}
function isBase64Url(annotations) {
  let pattern = "^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$", regExp = /^[0-9a-zA-Z-_]*={0,2}$/;
  return makeFilter2((s) => regExp.test(s) && (s.endsWith("=") ? s.length % 4 === 0 : s.length % 4 !== 1), {
    expected: "a base64url encoded string",
    representation: {
      id: "effect/schema/isBase64Url",
      payload: null
    },
    toJsonSchema: () => ({
      pattern
    }),
    arbitraryConstraint: {
      patterns: [{
        source: pattern,
        flags: ""
      }]
    },
    toCode: () => ({
      runtime: "Schema.isBase64Url()"
    }),
    ...annotations
  });
}
function literalToJsonSchema(literal, original, pattern) {
  if (literal.length === 0) return original.length === 0 ? {} : [{}, !0];
  let constraint = {
    pattern: new globalThis.RegExp(pattern).source
  };
  return literal === original ? constraint : [constraint, !0];
}
function isStartingWith(startsWith, annotations) {
  let formatted = JSON.stringify(startsWith), regExp = new globalThis.RegExp(`^${escape(startsWith)}`), jsonSchemaLiteral = startsWith.replace(/[\uD800-\uDBFF]$/, "");
  return makeFilter2((s) => s.startsWith(startsWith), {
    expected: `a string starting with ${formatted}`,
    representation: {
      id: "effect/schema/isStartingWith",
      payload: {
        startsWith
      }
    },
    toJsonSchema: () => literalToJsonSchema(jsonSchemaLiteral, startsWith, `^${escape(jsonSchemaLiteral)}`),
    toCode: () => ({
      runtime: `Schema.isStartingWith(${format(startsWith)})`
    }),
    arbitraryConstraint: {
      patterns: [{
        source: regExp.source,
        flags: regExp.flags
      }]
    },
    ...annotations
  });
}
function isEndingWith(endsWith, annotations) {
  let formatted = JSON.stringify(endsWith), regExp = new globalThis.RegExp(`${escape(endsWith)}$`), jsonSchemaLiteral = endsWith.replace(/^[\uDC00-\uDFFF]/, "");
  return makeFilter2((s) => s.endsWith(endsWith), {
    expected: `a string ending with ${formatted}`,
    representation: {
      id: "effect/schema/isEndingWith",
      payload: {
        endsWith
      }
    },
    toJsonSchema: () => literalToJsonSchema(jsonSchemaLiteral, endsWith, `${escape(jsonSchemaLiteral)}$`),
    toCode: () => ({
      runtime: `Schema.isEndingWith(${format(endsWith)})`
    }),
    arbitraryConstraint: {
      patterns: [{
        source: regExp.source,
        flags: regExp.flags
      }]
    },
    ...annotations
  });
}
function isIncluding(includes, annotations) {
  let formatted = JSON.stringify(includes), regExp = new globalThis.RegExp(escape(includes)), jsonSchemaLiteral = includes.replace(/^[\uDC00-\uDFFF]|[\uD800-\uDBFF]$/g, "");
  return makeFilter2((s) => s.includes(includes), {
    expected: `a string including ${formatted}`,
    representation: {
      id: "effect/schema/isIncluding",
      payload: {
        includes
      }
    },
    toJsonSchema: () => literalToJsonSchema(jsonSchemaLiteral, includes, escape(jsonSchemaLiteral)),
    toCode: () => ({
      runtime: `Schema.isIncluding(${format(includes)})`
    }),
    arbitraryConstraint: {
      patterns: [{
        source: regExp.source,
        flags: regExp.flags
      }]
    },
    ...annotations
  });
}
var UPPERCASED_PATTERN = "^[^a-z]*$";
function isUppercased(annotations) {
  let regExp = new globalThis.RegExp(UPPERCASED_PATTERN);
  return makeFilter2((s) => s.toUpperCase() === s, {
    expected: "a string with all characters in uppercase",
    representation: {
      id: "effect/schema/isUppercased",
      payload: null
    },
    toJsonSchema: () => [{
      pattern: regExp.source
    }, !0],
    toCode: () => ({
      runtime: "Schema.isUppercased()"
    }),
    arbitraryConstraint: {
      patterns: [{
        source: UPPERCASED_PATTERN,
        flags: ""
      }]
    },
    ...annotations
  });
}
var LOWERCASED_PATTERN = "^[^A-Z]*$";
function isLowercased(annotations) {
  let regExp = new globalThis.RegExp(LOWERCASED_PATTERN);
  return makeFilter2((s) => s.toLowerCase() === s, {
    expected: "a string with all characters in lowercase",
    representation: {
      id: "effect/schema/isLowercased",
      payload: null
    },
    toJsonSchema: () => [{
      pattern: regExp.source
    }, !0],
    toCode: () => ({
      runtime: "Schema.isLowercased()"
    }),
    arbitraryConstraint: {
      patterns: [{
        source: LOWERCASED_PATTERN,
        flags: ""
      }]
    },
    ...annotations
  });
}
var CAPITALIZED_PATTERN = "^(?:[^a-z][\\s\\S]*)?$";
function isCapitalized(annotations) {
  return makeFilter2((s) => {
    let [first = ""] = s;
    return first.toUpperCase() === first;
  }, {
    expected: "a string with the first character in uppercase",
    representation: {
      id: "effect/schema/isCapitalized",
      payload: null
    },
    toJsonSchema: () => [{
      pattern: CAPITALIZED_PATTERN
    }, !0],
    toCode: () => ({
      runtime: "Schema.isCapitalized()"
    }),
    arbitraryConstraint: {
      patterns: [{
        source: CAPITALIZED_PATTERN,
        flags: ""
      }]
    },
    ...annotations
  });
}
var UNCAPITALIZED_PATTERN = "^(?:[^A-Z][\\s\\S]*)?$";
function isUncapitalized(annotations) {
  return makeFilter2((s) => {
    let [first = ""] = s;
    return first.toLowerCase() === first;
  }, {
    expected: "a string with the first character in lowercase",
    representation: {
      id: "effect/schema/isUncapitalized",
      payload: null
    },
    toJsonSchema: () => [{
      pattern: UNCAPITALIZED_PATTERN
    }, !0],
    toCode: () => ({
      runtime: "Schema.isUncapitalized()"
    }),
    arbitraryConstraint: {
      patterns: [{
        source: UNCAPITALIZED_PATTERN,
        flags: ""
      }]
    },
    ...annotations
  });
}
var Finite = /* @__PURE__ */ make26(finite), isFinite3 = isFinite2;
function makeIsGreaterThan(options) {
  let gt = isGreaterThan(options.order), formatter = options.formatter ?? format;
  return (exclusiveMinimum, annotations) => makeFilter2((input) => gt(input, exclusiveMinimum), {
    expected: `a value greater than ${formatter(exclusiveMinimum)}`,
    arbitraryConstraint: {
      order: options.order,
      minimum: exclusiveMinimum,
      exclusiveMinimum: !0
    },
    ...options.annotate?.(exclusiveMinimum),
    ...annotations
  });
}
function makeIsGreaterThanOrEqualTo(options) {
  let gte = isGreaterThanOrEqualTo(options.order), formatter = options.formatter ?? format;
  return (minimum, annotations) => makeFilter2((input) => gte(input, minimum), {
    expected: `a value greater than or equal to ${formatter(minimum)}`,
    arbitraryConstraint: {
      order: options.order,
      minimum
    },
    ...options.annotate?.(minimum),
    ...annotations
  });
}
function makeIsLessThan(options) {
  let lt = isLessThan(options.order), formatter = options.formatter ?? format;
  return (exclusiveMaximum, annotations) => makeFilter2((input) => lt(input, exclusiveMaximum), {
    expected: `a value less than ${formatter(exclusiveMaximum)}`,
    arbitraryConstraint: {
      order: options.order,
      maximum: exclusiveMaximum,
      exclusiveMaximum: !0
    },
    ...options.annotate?.(exclusiveMaximum),
    ...annotations
  });
}
function makeIsLessThanOrEqualTo(options) {
  let lte = isLessThanOrEqualTo(options.order), formatter = options.formatter ?? format;
  return (maximum, annotations) => makeFilter2((input) => lte(input, maximum), {
    expected: `a value less than or equal to ${formatter(maximum)}`,
    arbitraryConstraint: {
      order: options.order,
      maximum
    },
    ...options.annotate?.(maximum),
    ...annotations
  });
}
function makeIsBetween(deriveOptions) {
  let greaterThanOrEqualTo = isGreaterThanOrEqualTo(deriveOptions.order), greaterThan = isGreaterThan(deriveOptions.order), lessThanOrEqualTo = isLessThanOrEqualTo(deriveOptions.order), lessThan = isLessThan(deriveOptions.order), formatter = deriveOptions.formatter ?? format;
  return (options, annotations) => {
    let gte = options.exclusiveMinimum ? greaterThan : greaterThanOrEqualTo, lte = options.exclusiveMaximum ? lessThan : lessThanOrEqualTo;
    return makeFilter2((input) => gte(input, options.minimum) && lte(input, options.maximum), {
      expected: `a value between ${formatter(options.minimum)}${options.exclusiveMinimum ? " (excluded)" : ""} and ${formatter(options.maximum)}${options.exclusiveMaximum ? " (excluded)" : ""}`,
      arbitraryConstraint: {
        order: deriveOptions.order,
        minimum: options.minimum,
        maximum: options.maximum,
        ...options.exclusiveMinimum && {
          exclusiveMinimum: !0
        },
        ...options.exclusiveMaximum && {
          exclusiveMaximum: !0
        }
      },
      ...deriveOptions.annotate?.(options),
      ...annotations
    });
  };
}
function makeIsMultipleOf(options) {
  return (divisor, annotations) => {
    let formatter = options.formatter ?? format;
    return makeFilter2((input) => options.remainder(input, divisor) === options.zero, {
      expected: `a value that is a multiple of ${formatter(divisor)}`,
      ...options.annotate?.(divisor),
      ...annotations
    });
  };
}
function encodeNumberPayload(number3) {
  if (!globalThis.Number.isFinite(number3))
    throw new globalThis.RangeError(`Expected a finite number, got ${format(number3)}`);
  return number3;
}
var isGreaterThan5 = /* @__PURE__ */ makeIsGreaterThan({
  order: Number2,
  annotate: (exclusiveMinimum) => ({
    representation: {
      id: "effect/schema/isGreaterThan",
      payload: {
        exclusiveMinimum: encodeNumberPayload(exclusiveMinimum)
      }
    },
    toJsonSchema: () => ({
      exclusiveMinimum
    }),
    toCode: () => ({
      runtime: `Schema.isGreaterThan(${format(exclusiveMinimum)})`
    })
  })
}), isGreaterThanOrEqualTo5 = /* @__PURE__ */ makeIsGreaterThanOrEqualTo({
  order: Number2,
  annotate: (minimum) => ({
    representation: {
      id: "effect/schema/isGreaterThanOrEqualTo",
      payload: {
        minimum: encodeNumberPayload(minimum)
      }
    },
    toJsonSchema: () => ({
      minimum
    }),
    toCode: () => ({
      runtime: `Schema.isGreaterThanOrEqualTo(${format(minimum)})`
    })
  })
}), isLessThan5 = /* @__PURE__ */ makeIsLessThan({
  order: Number2,
  annotate: (exclusiveMaximum) => ({
    representation: {
      id: "effect/schema/isLessThan",
      payload: {
        exclusiveMaximum: encodeNumberPayload(exclusiveMaximum)
      }
    },
    toJsonSchema: () => ({
      exclusiveMaximum
    }),
    toCode: () => ({
      runtime: `Schema.isLessThan(${format(exclusiveMaximum)})`
    })
  })
}), isLessThanOrEqualTo5 = /* @__PURE__ */ makeIsLessThanOrEqualTo({
  order: Number2,
  annotate: (maximum) => ({
    representation: {
      id: "effect/schema/isLessThanOrEqualTo",
      payload: {
        maximum: encodeNumberPayload(maximum)
      }
    },
    toJsonSchema: () => ({
      maximum
    }),
    toCode: () => ({
      runtime: `Schema.isLessThanOrEqualTo(${format(maximum)})`
    })
  })
}), isBetween2 = /* @__PURE__ */ makeIsBetween({
  order: Number2,
  annotate: (options) => {
    let exclusiveMinimum = options.exclusiveMinimum ? !0 : void 0, exclusiveMaximum = options.exclusiveMaximum ? !0 : void 0;
    return {
      representation: {
        id: "effect/schema/isBetween",
        payload: {
          minimum: encodeNumberPayload(options.minimum),
          maximum: encodeNumberPayload(options.maximum),
          ...exclusiveMinimum && {
            exclusiveMinimum
          },
          ...exclusiveMaximum && {
            exclusiveMaximum
          }
        }
      },
      toJsonSchema: () => ({
        [exclusiveMinimum ? "exclusiveMinimum" : "minimum"]: options.minimum,
        [exclusiveMaximum ? "exclusiveMaximum" : "maximum"]: options.maximum
      }),
      toCode: () => ({
        runtime: `Schema.isBetween({ minimum: ${format(options.minimum)}, maximum: ${format(options.maximum)}, exclusiveMinimum: ${format(exclusiveMinimum)}, exclusiveMaximum: ${format(exclusiveMaximum)} })`
      })
    };
  }
});
function isMultipleOf(divisor, annotations) {
  if (!globalThis.Number.isFinite(divisor) || divisor === 0)
    throw new globalThis.RangeError(`Expected a finite non-zero number, got ${globalThis.String(divisor)}`);
  return divisor = globalThis.Math.abs(divisor), makeFilter2((input) => remainder(input, divisor) === 0, {
    expected: `a value that is a multiple of ${divisor}`,
    representation: {
      id: "effect/schema/isMultipleOf",
      payload: {
        divisor
      }
    },
    toJsonSchema: () => ({
      multipleOf: divisor
    }),
    toCode: () => ({
      runtime: `Schema.isMultipleOf(${format(divisor)})`
    }),
    ...annotations
  });
}
function isInt(annotations) {
  return makeFilter2((n) => globalThis.Number.isSafeInteger(n), {
    expected: "an integer",
    representation: {
      id: "effect/schema/isInt",
      payload: null
    },
    toJsonSchema: () => ({
      type: "integer",
      minimum: globalThis.Number.MIN_SAFE_INTEGER,
      maximum: globalThis.Number.MAX_SAFE_INTEGER
    }),
    toCode: () => ({
      runtime: "Schema.isInt()"
    }),
    arbitraryConstraint: {
      number: "integer"
    },
    ...annotations
  });
}
var Int = /* @__PURE__ */ Number6.check(/* @__PURE__ */ isInt()), Natural = /* @__PURE__ */ Int.check(/* @__PURE__ */ isGreaterThanOrEqualTo5(0));
function isInt32(annotations) {
  return new FilterGroup([isInt(), isBetween2({
    minimum: -2147483648,
    maximum: 2147483647
  })], {
    expected: "a 32-bit integer",
    ...annotations
  });
}
function isUint322(annotations) {
  return new FilterGroup([isInt(), isBetween2({
    minimum: 0,
    maximum: 4294967295
  })], {
    expected: "a 32-bit unsigned integer",
    ...annotations
  });
}
function encodeDatePayload(date) {
  if (globalThis.Number.isNaN(date.getTime()))
    throw new globalThis.RangeError(`Expected a valid Date, got ${format(date)}`);
  return date.toISOString();
}
function formatDateRuntime(date) {
  return `new globalThis.Date(${format(date.getTime())})`;
}
var isGreaterThanDate = /* @__PURE__ */ makeIsGreaterThan({
  order: Date2,
  annotate: (exclusiveMinimum) => ({
    representation: {
      id: "effect/schema/isGreaterThanDate",
      payload: {
        exclusiveMinimum: encodeDatePayload(exclusiveMinimum)
      }
    },
    toJsonSchema: () => [{}, !0],
    toCode: () => ({
      runtime: `Schema.isGreaterThanDate(${formatDateRuntime(exclusiveMinimum)})`
    })
  })
}), isGreaterThanOrEqualToDate = /* @__PURE__ */ makeIsGreaterThanOrEqualTo({
  order: Date2,
  annotate: (minimum) => ({
    representation: {
      id: "effect/schema/isGreaterThanOrEqualToDate",
      payload: {
        minimum: encodeDatePayload(minimum)
      }
    },
    toJsonSchema: () => [{}, !0],
    toCode: () => ({
      runtime: `Schema.isGreaterThanOrEqualToDate(${formatDateRuntime(minimum)})`
    })
  })
}), isLessThanDate = /* @__PURE__ */ makeIsLessThan({
  order: Date2,
  annotate: (exclusiveMaximum) => ({
    representation: {
      id: "effect/schema/isLessThanDate",
      payload: {
        exclusiveMaximum: encodeDatePayload(exclusiveMaximum)
      }
    },
    toJsonSchema: () => [{}, !0],
    toCode: () => ({
      runtime: `Schema.isLessThanDate(${formatDateRuntime(exclusiveMaximum)})`
    })
  })
}), isLessThanOrEqualToDate = /* @__PURE__ */ makeIsLessThanOrEqualTo({
  order: Date2,
  annotate: (maximum) => ({
    representation: {
      id: "effect/schema/isLessThanOrEqualToDate",
      payload: {
        maximum: encodeDatePayload(maximum)
      }
    },
    toJsonSchema: () => [{}, !0],
    toCode: () => ({
      runtime: `Schema.isLessThanOrEqualToDate(${formatDateRuntime(maximum)})`
    })
  })
}), isBetweenDate = /* @__PURE__ */ makeIsBetween({
  order: Date2,
  annotate: (options) => {
    let exclusiveMinimum = options.exclusiveMinimum ? !0 : void 0, exclusiveMaximum = options.exclusiveMaximum ? !0 : void 0;
    return {
      representation: {
        id: "effect/schema/isBetweenDate",
        payload: {
          minimum: encodeDatePayload(options.minimum),
          maximum: encodeDatePayload(options.maximum),
          ...exclusiveMinimum && {
            exclusiveMinimum
          },
          ...exclusiveMaximum && {
            exclusiveMaximum
          }
        }
      },
      toJsonSchema: () => [{}, !0],
      toCode: () => ({
        runtime: `Schema.isBetweenDate({ minimum: ${formatDateRuntime(options.minimum)}, maximum: ${formatDateRuntime(options.maximum)}, exclusiveMinimum: ${format(exclusiveMinimum)}, exclusiveMaximum: ${format(exclusiveMaximum)} })`
      })
    };
  }
}), isGreaterThanBigInt = /* @__PURE__ */ makeIsGreaterThan({
  order: BigInt2,
  annotate: (exclusiveMinimum) => ({
    representation: {
      id: "effect/schema/isGreaterThanBigInt",
      payload: {
        exclusiveMinimum: exclusiveMinimum.toString(10)
      }
    },
    toJsonSchema: () => [{}, !0],
    toCode: () => ({
      runtime: `Schema.isGreaterThanBigInt(${format(exclusiveMinimum)})`
    })
  })
}), isGreaterThanOrEqualToBigInt = /* @__PURE__ */ makeIsGreaterThanOrEqualTo({
  order: BigInt2,
  annotate: (minimum) => ({
    representation: {
      id: "effect/schema/isGreaterThanOrEqualToBigInt",
      payload: {
        minimum: minimum.toString(10)
      }
    },
    toJsonSchema: () => [{}, !0],
    toCode: () => ({
      runtime: `Schema.isGreaterThanOrEqualToBigInt(${format(minimum)})`
    })
  })
}), isLessThanBigInt = /* @__PURE__ */ makeIsLessThan({
  order: BigInt2,
  annotate: (exclusiveMaximum) => ({
    representation: {
      id: "effect/schema/isLessThanBigInt",
      payload: {
        exclusiveMaximum: exclusiveMaximum.toString(10)
      }
    },
    toJsonSchema: () => [{}, !0],
    toCode: () => ({
      runtime: `Schema.isLessThanBigInt(${format(exclusiveMaximum)})`
    })
  })
}), isLessThanOrEqualToBigInt = /* @__PURE__ */ makeIsLessThanOrEqualTo({
  order: BigInt2,
  annotate: (maximum) => ({
    representation: {
      id: "effect/schema/isLessThanOrEqualToBigInt",
      payload: {
        maximum: maximum.toString(10)
      }
    },
    toJsonSchema: () => [{}, !0],
    toCode: () => ({
      runtime: `Schema.isLessThanOrEqualToBigInt(${format(maximum)})`
    })
  })
}), isBetweenBigInt = /* @__PURE__ */ makeIsBetween({
  order: BigInt2,
  annotate: (options) => {
    let exclusiveMinimum = options.exclusiveMinimum ? !0 : void 0, exclusiveMaximum = options.exclusiveMaximum ? !0 : void 0;
    return {
      representation: {
        id: "effect/schema/isBetweenBigInt",
        payload: {
          minimum: options.minimum.toString(10),
          maximum: options.maximum.toString(10),
          ...exclusiveMinimum && {
            exclusiveMinimum
          },
          ...exclusiveMaximum && {
            exclusiveMaximum
          }
        }
      },
      toJsonSchema: () => [{}, !0],
      toCode: () => ({
        runtime: `Schema.isBetweenBigInt({ minimum: ${format(options.minimum)}, maximum: ${format(options.maximum)}, exclusiveMinimum: ${format(exclusiveMinimum)}, exclusiveMaximum: ${format(exclusiveMaximum)} })`
      })
    };
  }
});
function isMinLength(minLength, annotations) {
  return minLength = normalizeCardinality(minLength), makeIsMinLength(minLength, Math.ceil(minLength / 2), annotations);
}
function makeIsMinLength(minLength, minCodePoints, annotations) {
  return makeFilter2((input) => input.length >= minLength, {
    expected: `a value with a length of at least ${minLength}`,
    representation: {
      id: "effect/schema/isMinLength",
      payload: {
        minLength
      }
    },
    toJsonSchema: ({
      type
    }) => type === "string" ? minLength <= 1 ? {
      minLength: minCodePoints
    } : [{
      minLength: minCodePoints
    }, !0] : type === "array" ? {
      minItems: minLength
    } : type === void 0 ? [{
      minLength: minCodePoints,
      minItems: minLength
    }, !0] : [{}, !0],
    toCode: () => ({
      runtime: `Schema.isMinLength(${minLength})`
    }),
    [STRUCTURAL_ANNOTATION_KEY]: !0,
    arbitraryConstraint: {
      minLength
    },
    ...annotations
  });
}
function isNonEmpty2(annotations) {
  return makeIsMinLength(1, 1, annotations);
}
function isMaxLength(maxLength, annotations) {
  return maxLength = normalizeCardinality(maxLength), makeFilter2((input) => input.length <= maxLength, {
    expected: `a value with a length of at most ${maxLength}`,
    representation: {
      id: "effect/schema/isMaxLength",
      payload: {
        maxLength
      }
    },
    toJsonSchema: ({
      type
    }) => type === "string" ? maxLength === 0 ? {
      maxLength
    } : [{
      maxLength
    }, !0] : type === "array" ? {
      maxItems: maxLength
    } : type === void 0 ? [{
      maxLength,
      maxItems: maxLength
    }, !0] : [{}, !0],
    toCode: () => ({
      runtime: `Schema.isMaxLength(${maxLength})`
    }),
    [STRUCTURAL_ANNOTATION_KEY]: !0,
    arbitraryConstraint: {
      maxLength
    },
    ...annotations
  });
}
function isBetweenLength(minimum, maximum, annotations) {
  return minimum = normalizeCardinality(minimum), maximum = normalizeCardinality(maximum), makeFilter2((input) => input.length >= minimum && input.length <= maximum, {
    expected: minimum === maximum ? `a value with a length of ${minimum}` : `a value with a length between ${minimum} and ${maximum}`,
    representation: {
      id: "effect/schema/isBetweenLength",
      payload: {
        minimum,
        maximum
      }
    },
    toJsonSchema: ({
      type
    }) => type === "string" ? maximum === 0 || Math.ceil(minimum / 2) > maximum ? {
      minLength: Math.ceil(minimum / 2),
      maxLength: maximum
    } : [{
      minLength: Math.ceil(minimum / 2),
      maxLength: maximum
    }, !0] : type === "array" ? {
      minItems: minimum,
      maxItems: maximum
    } : type === void 0 ? [{
      minLength: Math.ceil(minimum / 2),
      maxLength: maximum,
      minItems: minimum,
      maxItems: maximum
    }, !0] : [{}, !0],
    toCode: () => ({
      runtime: `Schema.isBetweenLength(${minimum}, ${maximum})`
    }),
    [STRUCTURAL_ANNOTATION_KEY]: !0,
    arbitraryConstraint: {
      minLength: minimum,
      maxLength: maximum
    },
    ...annotations
  });
}
function isMinCodePoints(minCodePoints, annotations) {
  return minCodePoints = normalizeCardinality(minCodePoints), makeFilter2((input) => countCodePointsUpTo(input, minCodePoints) >= minCodePoints, {
    expected: `a string with at least ${minCodePoints} code points`,
    representation: {
      id: "effect/schema/isMinCodePoints",
      payload: {
        minCodePoints
      }
    },
    toJsonSchema: () => ({
      minLength: minCodePoints
    }),
    toCode: () => ({
      runtime: `Schema.isMinCodePoints(${minCodePoints})`
    }),
    arbitraryConstraint: {
      minCodePoints
    },
    ...annotations
  });
}
function isMaxCodePoints(maxCodePoints, annotations) {
  return maxCodePoints = normalizeCardinality(maxCodePoints), makeFilter2((input) => countCodePointsUpTo(input, maxCodePoints + 1) <= maxCodePoints, {
    expected: `a string with at most ${maxCodePoints} code points`,
    representation: {
      id: "effect/schema/isMaxCodePoints",
      payload: {
        maxCodePoints
      }
    },
    toJsonSchema: () => ({
      maxLength: maxCodePoints
    }),
    toCode: () => ({
      runtime: `Schema.isMaxCodePoints(${maxCodePoints})`
    }),
    arbitraryConstraint: {
      maxCodePoints
    },
    ...annotations
  });
}
function isBetweenCodePoints(minimum, maximum, annotations) {
  return minimum = normalizeCardinality(minimum), maximum = normalizeCardinality(maximum), makeFilter2((input) => {
    let count = countCodePointsUpTo(input, maximum + 1);
    return count >= minimum && count <= maximum;
  }, {
    expected: minimum === maximum ? `a string with ${minimum} code points` : `a string with between ${minimum} and ${maximum} code points`,
    representation: {
      id: "effect/schema/isBetweenCodePoints",
      payload: {
        minimum,
        maximum
      }
    },
    toJsonSchema: () => ({
      allOf: [{
        minLength: minimum
      }, {
        maxLength: maximum
      }]
    }),
    toCode: () => ({
      runtime: `Schema.isBetweenCodePoints(${minimum}, ${maximum})`
    }),
    arbitraryConstraint: {
      minCodePoints: minimum,
      maxCodePoints: maximum
    },
    ...annotations
  });
}
function countCodePointsUpTo(input, limit) {
  if (limit === 0) return 0;
  let count = 0;
  for (let _ of input)
    if (++count >= limit) break;
  return count;
}
function normalizeCardinality(value3) {
  if (!globalThis.Number.isFinite(value3))
    throw new globalThis.RangeError(`Expected a finite number, got ${value3}`);
  return Math.max(0, Math.floor(value3));
}
function isMinSize(minSize, annotations) {
  return minSize = normalizeCardinality(minSize), makeFilter2((input) => input.size >= minSize, {
    expected: `a value with a size of at least ${minSize}`,
    representation: {
      id: "effect/schema/isMinSize",
      payload: {
        minSize
      }
    },
    toJsonSchema: () => [{}, !0],
    toCode: () => ({
      runtime: `Schema.isMinSize(${minSize})`
    }),
    [STRUCTURAL_ANNOTATION_KEY]: !0,
    arbitraryConstraint: {
      minSize
    },
    ...annotations
  });
}
function isMaxSize(maxSize, annotations) {
  return maxSize = normalizeCardinality(maxSize), makeFilter2((input) => input.size <= maxSize, {
    expected: `a value with a size of at most ${maxSize}`,
    representation: {
      id: "effect/schema/isMaxSize",
      payload: {
        maxSize
      }
    },
    toJsonSchema: () => [{}, !0],
    toCode: () => ({
      runtime: `Schema.isMaxSize(${maxSize})`
    }),
    [STRUCTURAL_ANNOTATION_KEY]: !0,
    arbitraryConstraint: {
      maxSize
    },
    ...annotations
  });
}
function isBetweenSize(minimum, maximum, annotations) {
  return minimum = normalizeCardinality(minimum), maximum = normalizeCardinality(maximum), makeFilter2((input) => input.size >= minimum && input.size <= maximum, {
    expected: minimum === maximum ? `a value with a size of ${minimum}` : `a value with a size between ${minimum} and ${maximum}`,
    representation: {
      id: "effect/schema/isBetweenSize",
      payload: {
        minimum,
        maximum
      }
    },
    toJsonSchema: () => [{}, !0],
    toCode: () => ({
      runtime: `Schema.isBetweenSize(${minimum}, ${maximum})`
    }),
    [STRUCTURAL_ANNOTATION_KEY]: !0,
    arbitraryConstraint: {
      minSize: minimum,
      maxSize: maximum
    },
    ...annotations
  });
}
function isMinProperties(minProperties, annotations) {
  return minProperties = normalizeCardinality(minProperties), makeFilter2((input) => Reflect.ownKeys(input).length >= minProperties, {
    expected: `a value with at least ${minProperties === 1 ? "1 entry" : `${minProperties} entries`}`,
    representation: {
      id: "effect/schema/isMinProperties",
      payload: {
        minProperties
      }
    },
    toJsonSchema: ({
      type
    }) => type === "object" ? {
      minProperties
    } : [{
      minProperties
    }, !0],
    toCode: () => ({
      runtime: `Schema.isMinProperties(${minProperties})`
    }),
    [STRUCTURAL_ANNOTATION_KEY]: !0,
    arbitraryConstraint: {
      minProperties
    },
    ...annotations
  });
}
function isMaxProperties(maxProperties, annotations) {
  return maxProperties = normalizeCardinality(maxProperties), makeFilter2((input) => Reflect.ownKeys(input).length <= maxProperties, {
    expected: `a value with at most ${maxProperties === 1 ? "1 entry" : `${maxProperties} entries`}`,
    representation: {
      id: "effect/schema/isMaxProperties",
      payload: {
        maxProperties
      }
    },
    toJsonSchema: ({
      type
    }) => type === "object" ? {
      maxProperties
    } : [{
      maxProperties
    }, !0],
    toCode: () => ({
      runtime: `Schema.isMaxProperties(${maxProperties})`
    }),
    [STRUCTURAL_ANNOTATION_KEY]: !0,
    arbitraryConstraint: {
      maxProperties
    },
    ...annotations
  });
}
function isBetweenProperties(minimum, maximum, annotations) {
  return minimum = normalizeCardinality(minimum), maximum = normalizeCardinality(maximum), makeFilter2((input) => Reflect.ownKeys(input).length >= minimum && Reflect.ownKeys(input).length <= maximum, {
    expected: minimum === maximum ? `a value with exactly ${minimum === 1 ? "1 entry" : `${minimum} entries`}` : `a value with between ${minimum} and ${maximum} entries`,
    representation: {
      id: "effect/schema/isBetweenProperties",
      payload: {
        minimum,
        maximum
      }
    },
    toJsonSchema: ({
      type
    }) => type === "object" ? {
      minProperties: minimum,
      maxProperties: maximum
    } : [{
      minProperties: minimum,
      maxProperties: maximum
    }, !0],
    toCode: () => ({
      runtime: `Schema.isBetweenProperties(${minimum}, ${maximum})`
    }),
    [STRUCTURAL_ANNOTATION_KEY]: !0,
    arbitraryConstraint: {
      minProperties: minimum,
      maxProperties: maximum
    },
    ...annotations
  });
}
function isPropertyNames(keySchema, annotations) {
  let propertyNames = toEncoded2(keySchema), parser = _issue(propertyNames.ast);
  return makeFilter2((input, ast, options) => {
    let keys3 = Reflect.ownKeys(input), issues = [];
    for (let key5 of keys3) {
      let issue = parser(key5, options);
      if (issue !== void 0 && (issues.push(new Pointer([key5], issue)), options.errors === "first"))
        break;
    }
    return isArrayNonEmpty2(issues) ? new Composite(ast, issues, input, options) : !0;
  }, {
    expected: "an object with property names matching the schema",
    representation: {
      id: "effect/schema/isPropertyNames",
      payload: null,
      schemas: [propertyNames.ast]
    },
    toJsonSchema: ({
      schemas,
      type
    }) => type === "object" ? {
      propertyNames: schemas[0]
    } : [{
      propertyNames: schemas[0]
    }, !0],
    toCode: ({
      schemas
    }) => ({
      runtime: `Schema.isPropertyNames(${schemas[0].runtime})`
    }),
    [STRUCTURAL_ANNOTATION_KEY]: !0,
    ...annotations
  });
}
function isUnique(annotations) {
  return makeFilter2((input) => dedupe(input).length === input.length, {
    expected: "an array with unique items",
    representation: {
      id: "effect/schema/isUnique",
      payload: null
    },
    toJsonSchema: () => ({
      uniqueItems: !0
    }),
    toCode: () => ({
      runtime: "Schema.isUnique()"
    }),
    arbitraryConstraint: {
      uniqueBy: identity
    },
    ...annotations
  });
}
function isUniqueKey(annotations) {
  return makeFilter2((input) => dedupe(input.map(([key5]) => key5)).length === input.length, {
    expected: "an array with unique keys",
    representation: {
      id: "effect/schema/isUniqueKey",
      payload: null
    },
    toCode: () => ({
      runtime: "Schema.isUniqueKey()"
    }),
    arbitraryConstraint: {
      uniqueBy: (entry) => entry[0]
    },
    ...annotations
  });
}
var NonEmptyString = /* @__PURE__ */ String6.check(/* @__PURE__ */ isNonEmpty2()), Char = /* @__PURE__ */ String6.check(/* @__PURE__ */ isBetweenLength(1, 1)), getErrorOptionsKey = (options) => (options?.includeStack === !0 ? 1 : 0) | (options?.excludeCause === !0 ? 2 : 0), getErrorOptions = (key5) => {
  switch (key5) {
    case 0:
      return;
    case 1:
      return {
        includeStack: !0
      };
    case 2:
      return {
        excludeCause: !0
      };
    case 3:
      return {
        includeStack: !0,
        excludeCause: !0
      };
  }
}, errorSchemaCache = [];
function ErrorInstance(options) {
  let key5 = getErrorOptionsKey(options), cached3 = errorSchemaCache[key5];
  if (cached3 !== void 0)
    return cached3;
  let normalizedOptions = getErrorOptions(key5), schema = instanceOf(globalThis.Error, {
    representation: {
      id: "effect/schema/Error",
      payload: normalizedOptions ?? null
    },
    toCode: () => ({
      runtime: normalizedOptions !== void 0 ? `Schema.ErrorInstance(${format(normalizedOptions)})` : "Schema.ErrorInstance()",
      Type: "globalThis.Error"
    }),
    expected: "Error",
    toCodecJson: () => link()(JsonError, errorFromJsonError(normalizedOptions))
  });
  return errorSchemaCache[key5] = schema, schema;
}
var defectSchemaCache = [];
function Defect(options) {
  let key5 = getErrorOptionsKey(options), cached3 = defectSchemaCache[key5];
  if (cached3 !== void 0)
    return cached3;
  let schema = Json2.pipe(decodeTo2(Unknown2, defectFromJson(getErrorOptions(key5))));
  return defectSchemaCache[key5] = schema, schema;
}
function ReadonlyMap(key5, value3) {
  let schema = declareConstructor()([key5, value3], ([key6, value4]) => {
    let array2 = ArraySchema(Tuple2([key6, value4]));
    return (input, ast, options) => input instanceof globalThis.Map ? mapBothEager2(decodeUnknownEffect(array2)([...input], options), {
      onSuccess: (array3) => new globalThis.Map(array3),
      onFailure: (issue) => makeCompositeAtKey(ast, "entries", issue, input, options)
    }) : fail5(new InvalidType(ast, input, options));
  }, {
    representation: {
      id: "effect/schema/ReadonlyMap",
      payload: null
    },
    toCode: ({
      typeParameters
    }) => ({
      runtime: `Schema.ReadonlyMap(${typeParameters[0].runtime}, ${typeParameters[1].runtime})`,
      Type: `globalThis.ReadonlyMap<${typeParameters[0].Type}, ${typeParameters[1].Type}>`
    }),
    expected: "ReadonlyMap",
    toCodec: ([key6, value4]) => link()(ArraySchema(Tuple2([key6, value4])), transform2({
      decode: (entries3) => new globalThis.Map(entries3),
      encode: (map11) => [...map11.entries()]
    }))
  });
  return make26(schema.ast, {
    key: key5,
    value: value3
  });
}
function ReadonlySet(value3) {
  let schema = declareConstructor()([value3], ([value4]) => {
    let array2 = ArraySchema(value4);
    return (input, ast, options) => input instanceof globalThis.Set ? mapBothEager2(decodeUnknownEffect(array2)([...input], options), {
      onSuccess: (array3) => new globalThis.Set(array3),
      onFailure: (issue) => makeCompositeAtKey(ast, "values", issue, input, options)
    }) : fail5(new InvalidType(ast, input, options));
  }, {
    representation: {
      id: "effect/schema/ReadonlySet",
      payload: null
    },
    toCode: ({
      typeParameters
    }) => ({
      runtime: `Schema.ReadonlySet(${typeParameters[0].runtime})`,
      Type: `globalThis.ReadonlySet<${typeParameters[0].Type}>`
    }),
    expected: "ReadonlySet",
    toCodec: ([value4]) => link()(ArraySchema(value4), transform2({
      decode: (values3) => new globalThis.Set(values3),
      encode: (set5) => [...set5.values()]
    }))
  });
  return make26(schema.ast, {
    value: value3
  });
}
var RegExp3 = /* @__PURE__ */ instanceOf(globalThis.RegExp, {
  representation: {
    id: "effect/schema/RegExp",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.RegExp",
    Type: "globalThis.RegExp"
  }),
  expected: "RegExp",
  toCodecJson: () => link()(Struct({
    source: String6,
    flags: String6
  }), transformEffect2({
    decode: (e, options) => try_3({
      try: () => new globalThis.RegExp(e.source, e.flags),
      catch: () => new InvalidValue({
        expected: "valid RegExp source and flags"
      }, e, options)
    }),
    encode: (regExp) => succeed6({
      source: regExp.source,
      flags: regExp.flags
    })
  }))
}), URLString = /* @__PURE__ */ String6.annotate({
  expected: "a string that will be decoded as a URL"
}), URL2 = /* @__PURE__ */ instanceOf(globalThis.URL, {
  representation: {
    id: "effect/schema/URL",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.URL",
    Type: "globalThis.URL"
  }),
  expected: "URL",
  toCodecJson: () => link()(URLString, urlFromString)
}), URLFromString = /* @__PURE__ */ URLString.pipe(/* @__PURE__ */ decodeTo2(URL2, urlFromString)), DateString = /* @__PURE__ */ String6.annotate({
  expected: "a string that will be decoded as a Date"
}), Date4 = /* @__PURE__ */ declare((input) => input instanceof globalThis.Date && !globalThis.Number.isNaN(input.getTime()), {
  representation: {
    id: "effect/schema/Date",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.Date",
    Type: "globalThis.Date"
  }),
  expected: "a valid Date",
  toCodecJson: () => link()(DateString, dateFromString)
}), DateFromString = /* @__PURE__ */ DateString.pipe(/* @__PURE__ */ decodeTo2(Date4, dateFromString)), DateFromMillis = /* @__PURE__ */ Int.pipe(/* @__PURE__ */ decodeTo2(Date4, dateFromMillis)), JsonString = /* @__PURE__ */ String6.annotate({
  expected: "a string that will be decoded as JSON"
});
function fromJsonString2(schema, options) {
  return JsonString.pipe(decodeTo2(schema, fromJsonString(options)));
}
var UnknownFromJsonString = /* @__PURE__ */ fromJsonString2(Unknown2), File = /* @__PURE__ */ instanceOf(globalThis.File, {
  representation: {
    id: "effect/schema/File",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.File",
    Type: "globalThis.File"
  }),
  expected: "File",
  toCodecJson: () => link()(Struct({
    data: String6.check(isBase64()),
    type: String6,
    name: String6,
    lastModified: Int
  }), transformEffect2({
    decode: (e, options) => match2(decode2(e.data), {
      onFailure: () => fail5(new InvalidValue({
        expected: "a valid Base64 string"
      }, e.data, options)),
      onSuccess: (bytes2) => {
        let buffer = new globalThis.Uint8Array(bytes2);
        return succeed6(new globalThis.File([buffer], e.name, {
          type: e.type,
          lastModified: e.lastModified
        }));
      }
    }),
    encode: (file, options) => tryPromise2({
      try: async () => {
        let bytes2 = new globalThis.Uint8Array(await file.arrayBuffer());
        return {
          data: encode2(bytes2),
          type: file.type,
          name: file.name,
          lastModified: file.lastModified
        };
      },
      catch: () => new InvalidValue({
        expected: "a readable File"
      }, file, options)
    })
  }))
}), FormData2 = /* @__PURE__ */ declare((u) => u instanceof globalThis.FormData, {
  representation: {
    id: "effect/schema/FormData",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.FormData",
    Type: "globalThis.FormData"
  }),
  expected: "FormData",
  toCodecJson: () => link()(ArraySchema(Tuple2([String6, Union2([Struct({
    _tag: tag("String"),
    value: String6
  }), Struct({
    _tag: tag("File"),
    value: File
  })])])), transformEffect2({
    decode: (e) => {
      let out = new globalThis.FormData();
      for (let [key5, entry] of e)
        out.append(key5, entry.value);
      return succeed6(out);
    },
    encode: (formData) => succeed6(globalThis.Array.from(formData.entries()).map(([key5, value3]) => typeof value3 == "string" ? [key5, {
      _tag: "String",
      value: value3
    }] : [key5, {
      _tag: "File",
      value: value3
    }]))
  }))
});
function fromFormData2(schema) {
  return FormData2.pipe(decodeTo2(schema, fromFormData));
}
var URLSearchParams2 = /* @__PURE__ */ instanceOf(globalThis.URLSearchParams, {
  representation: {
    id: "effect/schema/URLSearchParams",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.URLSearchParams",
    Type: "globalThis.URLSearchParams"
  }),
  expected: "URLSearchParams",
  toCodecJson: () => link()(String6.annotate({
    expected: "a query string that will be decoded as URLSearchParams"
  }), transform2({
    decode: (e) => new globalThis.URLSearchParams(e),
    encode: (params2) => params2.toString()
  }))
});
function fromURLSearchParams2(schema) {
  return URLSearchParams2.pipe(decodeTo2(schema, fromURLSearchParams));
}
var NumberFromString = /* @__PURE__ */ String6.annotate({
  expected: "a string that will be decoded as a number"
}).pipe(/* @__PURE__ */ decodeTo2(Number6, numberFromString)), FiniteFromString = /* @__PURE__ */ String6.annotate({
  expected: "a string that will be decoded as a finite number"
}).pipe(/* @__PURE__ */ decodeTo2(Finite, numberFromString)), BigIntFromString = /* @__PURE__ */ make26(bigIntString).pipe(/* @__PURE__ */ decodeTo2(BigInt6, bigintFromString)), Trimmed = /* @__PURE__ */ String6.check(/* @__PURE__ */ isTrimmed()), Trim = /* @__PURE__ */ String6.annotate({
  expected: "a string that will be decoded as a trimmed string"
}).pipe(/* @__PURE__ */ decodeTo2(Trimmed, /* @__PURE__ */ trim3())), StringFromBase64 = /* @__PURE__ */ String6.annotate({
  expected: "a base64 encoded string that will be decoded as a UTF-8 string"
}).pipe(/* @__PURE__ */ decodeTo2(String6, stringFromBase64String)), StringFromBase64Url = /* @__PURE__ */ String6.annotate({
  expected: "a base64 (URL) encoded string that will be decoded as a UTF-8 string"
}).pipe(/* @__PURE__ */ decodeTo2(String6, stringFromBase64UrlString)), StringFromHex = /* @__PURE__ */ String6.annotate({
  expected: "a hex encoded string that will be decoded as a UTF-8 string"
}).pipe(/* @__PURE__ */ decodeTo2(String6, stringFromHexString)), StringFromUriComponent = /* @__PURE__ */ String6.annotate({
  expected: "a URI component encoded string that will be decoded as a UTF-8 string"
}).pipe(/* @__PURE__ */ decodeTo2(String6, stringFromUriComponent)), PropertyKey = /* @__PURE__ */ Union2([Finite, Symbol3, String6]), StandardSchemaV1FailureResult = /* @__PURE__ */ Struct({
  issues: /* @__PURE__ */ ArraySchema(/* @__PURE__ */ Struct({
    message: String6,
    path: /* @__PURE__ */ optional2(/* @__PURE__ */ ArraySchema(/* @__PURE__ */ Union2([PropertyKey, /* @__PURE__ */ Struct({
      key: PropertyKey
    })])))
  }))
}), BooleanFromBit = /* @__PURE__ */ Literals([0, 1]).pipe(/* @__PURE__ */ decodeTo2(Boolean3, /* @__PURE__ */ transform2({
  decode: (bit) => bit === 1,
  encode: (bool) => bool ? 1 : 0
}))), Base64String = /* @__PURE__ */ String6.annotate({
  expected: "a base64 encoded string that will be decoded as Uint8Array",
  format: "byte",
  contentEncoding: "base64"
}), Uint8Array2 = /* @__PURE__ */ instanceOf(globalThis.Uint8Array, {
  representation: {
    id: "effect/schema/Uint8Array",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.Uint8Array",
    Type: "globalThis.Uint8Array"
  }),
  expected: "Uint8Array",
  toCodecJson: () => link()(Base64String, uint8ArrayFromBase64String)
}), Uint8ArrayFromBase64 = /* @__PURE__ */ Base64String.pipe(/* @__PURE__ */ decodeTo2(Uint8Array2, uint8ArrayFromBase64String)), Uint8ArrayFromBase64Url = /* @__PURE__ */ String6.annotate({
  expected: "a base64 (URL) encoded string that will be decoded as a Uint8Array"
}).pipe(/* @__PURE__ */ decodeTo2(Uint8Array2, {
  decode: /* @__PURE__ */ decodeBase64Url(),
  encode: /* @__PURE__ */ encodeBase64Url()
})), Uint8ArrayFromHex = /* @__PURE__ */ String6.annotate({
  expected: "a hex encoded string that will be decoded as a Uint8Array"
}).pipe(/* @__PURE__ */ decodeTo2(Uint8Array2, {
  decode: /* @__PURE__ */ decodeHex(),
  encode: /* @__PURE__ */ encodeHex()
})), bigDecimalFromString = /* @__PURE__ */ transformEffect2({
  decode: (s, options) => {
    let result3 = fromString(s);
    return isNone2(result3) ? fail5(new InvalidValue({
      expected: "a valid BigDecimal string"
    }, s, options)) : succeed6(result3.value);
  },
  encode: (bd) => succeed6(format3(bd))
}), isGreaterThanBigDecimal = /* @__PURE__ */ makeIsGreaterThan({
  order: Order3,
  formatter: (bd) => format3(bd)
}), isGreaterThanOrEqualToBigDecimal = /* @__PURE__ */ makeIsGreaterThanOrEqualTo({
  order: Order3,
  formatter: (bd) => format3(bd)
}), isLessThanBigDecimal = /* @__PURE__ */ makeIsLessThan({
  order: Order3,
  formatter: (bd) => format3(bd)
}), isLessThanOrEqualToBigDecimal = /* @__PURE__ */ makeIsLessThanOrEqualTo({
  order: Order3,
  formatter: (bd) => format3(bd)
}), isBetweenBigDecimal = /* @__PURE__ */ makeIsBetween({
  order: Order3,
  formatter: (bd) => format3(bd)
}), BigDecimalString = /* @__PURE__ */ String6.annotate({
  expected: "a string that will be decoded as a BigDecimal"
}), BigDecimal = /* @__PURE__ */ declare(isBigDecimal, {
  representation: {
    id: "effect/schema/BigDecimal",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.BigDecimal",
    Type: "BigDecimal.BigDecimal",
    importDeclarations: ['import * as BigDecimal from "effect/BigDecimal"']
  }),
  expected: "BigDecimal",
  toCodecJson: () => link()(BigDecimalString, bigDecimalFromString),
  toFormatter: () => (bd) => format3(bd)
}), BigDecimalFromString = /* @__PURE__ */ BigDecimalString.pipe(/* @__PURE__ */ decodeTo2(BigDecimal, bigDecimalFromString)), ByteSize = /* @__PURE__ */ declare(isByteSize, {
  representation: {
    id: "effect/schema/ByteSize",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.ByteSize",
    Type: "ByteSize.ByteSize",
    importDeclarations: ['import * as ByteSize from "effect/ByteSize"']
  }),
  expected: "ByteSize",
  toCodecJson: () => link()(BigInt6.check(isGreaterThanOrEqualToBigInt(globalThis.BigInt(0))), transform2({
    decode: bytes,
    encode: toBigInt
  })),
  toCodecStringTree: () => link()(ByteSizeString, byteSizeFromString)
}), ByteSizeString = /* @__PURE__ */ String6.annotate({
  expected: "a string that will be decoded as a ByteSize"
}), ByteSizeFromString = /* @__PURE__ */ ByteSizeString.pipe(/* @__PURE__ */ decodeTo2(ByteSize, byteSizeFromString)), ByteSizeFromBigInt = /* @__PURE__ */ BigInt6.pipe(/* @__PURE__ */ decodeTo2(ByteSize, byteSizeFromBigInt)), ByteSizeFromNumber = /* @__PURE__ */ Number6.pipe(/* @__PURE__ */ decodeTo2(ByteSize, byteSizeFromNumber));
function CauseReason(error, defect) {
  let schema = declareConstructor()([error, defect], ([error2, defect2]) => (input, ast, options) => {
    if (!isReason(input))
      return fail5(new InvalidType(ast, input, options));
    switch (input._tag) {
      case "Fail":
        return mapBothEager2(decodeUnknownEffect(error2)(input.error, options), {
          onSuccess: makeFailReason,
          onFailure: (issue) => makeCompositeAtKey(ast, "error", issue, input, options)
        });
      case "Die":
        return mapBothEager2(decodeUnknownEffect(defect2)(input.defect, options), {
          onSuccess: makeDieReason,
          onFailure: (issue) => makeCompositeAtKey(ast, "defect", issue, input, options)
        });
      case "Interrupt":
        return succeed6(input);
    }
  }, {
    representation: {
      id: "effect/schema/CauseReason",
      payload: null
    },
    toCode: ({
      typeParameters
    }) => ({
      runtime: `Schema.CauseReason(${typeParameters[0].runtime}, ${typeParameters[1].runtime})`,
      Type: `Cause.Failure<${typeParameters[0].Type}, ${typeParameters[1].Type}>`,
      importDeclarations: ['import * as Cause from "effect/Cause"']
    }),
    expected: "Cause.Failure",
    toCodec: ([error2, defect2]) => link()(Union2([Struct({
      _tag: Literal2("Fail"),
      error: error2
    }), Struct({
      _tag: Literal2("Die"),
      defect: defect2
    }), Struct({
      _tag: Literal2("Interrupt"),
      fiberId: UndefinedOr(Finite)
    })]), transform2({
      decode: (e) => {
        switch (e._tag) {
          case "Fail":
            return makeFailReason(e.error);
          case "Die":
            return makeDieReason(e.defect);
          case "Interrupt":
            return makeInterruptReason2(e.fiberId);
        }
      },
      encode: (reason) => {
        switch (reason._tag) {
          case "Fail":
            return {
              _tag: "Fail",
              error: reason.error
            };
          case "Die":
            return {
              _tag: "Die",
              defect: reason.defect
            };
          case "Interrupt":
            return {
              _tag: "Interrupt",
              fiberId: reason.fiberId
            };
        }
      }
    }))
  });
  return make26(schema.ast, {
    error,
    defect
  });
}
function Cause(error, defect) {
  let schema = declareConstructor()([error, defect], ([error2, defect2]) => {
    let failures = ArraySchema(CauseReason(error2, defect2));
    return (input, ast, options) => isCause2(input) ? mapBothEager2(decodeUnknownEffect(failures)(input.reasons, options), {
      onSuccess: fromReasons,
      onFailure: (issue) => makeCompositeAtKey(ast, "reasons", issue, input, options)
    }) : fail5(new InvalidType(ast, input, options));
  }, {
    representation: {
      id: "effect/schema/Cause",
      payload: null
    },
    toCode: ({
      typeParameters
    }) => ({
      runtime: `Schema.Cause(${typeParameters[0].runtime}, ${typeParameters[1].runtime})`,
      Type: `Cause.Cause<${typeParameters[0].Type}, ${typeParameters[1].Type}>`,
      importDeclarations: ['import * as Cause from "effect/Cause"']
    }),
    expected: "Cause",
    toCodec: ([error2, defect2]) => link()(ArraySchema(CauseReason(error2, defect2)), transform2({
      decode: fromReasons,
      encode: ({
        reasons: failures
      }) => failures
    }))
  });
  return make26(schema.ast, {
    error,
    defect
  });
}
function chunkLink(values3) {
  return link()(values3, transform2({
    decode: fromIterable2,
    encode: fromIterable
  }));
}
function Chunk(value3) {
  let schema = declareConstructor()([value3], ([value4]) => {
    let values3 = ArraySchema(value4);
    return (input, ast, options) => isChunk(input) ? mapBothEager2(decodeUnknownEffect(values3)(fromIterable(input), options), {
      onSuccess: fromIterable2,
      onFailure: (issue) => makeCompositeAtKey(ast, "values", issue, input, options)
    }) : fail5(new InvalidType(ast, input, options));
  }, {
    representation: {
      id: "effect/schema/Chunk",
      payload: null
    },
    toCode: ({
      typeParameters
    }) => ({
      runtime: `Schema.Chunk(${typeParameters[0].runtime})`,
      Type: `Chunk.Chunk<${typeParameters[0].Type}>`
    }),
    expected: "Chunk",
    toCodec: ([value4]) => chunkLink(ArraySchema(value4)),
    toCodecArbitrary: ({
      constraint,
      typeParameters: [value4]
    }) => chunkLink(withArrayLengthConstraints(ArraySchema(value4), constraint?.minLength, constraint?.maxLength)),
    toEquivalence: ([value4]) => makeEquivalence4(value4)
  });
  return make26(schema.ast, {
    value: value3
  });
}
function dateTimeUtcFromInput() {
  return transformEffect((input, options) => match(make14(input), {
    onNone: () => fail5(new InvalidValue({
      message: "Invalid DateTime input"
    }, input, options)),
    onSome: (dt) => succeed6(toUtc2(dt))
  }));
}
var timeZoneOffsetFromNumber = /* @__PURE__ */ transform2({
  decode: (n) => zoneMakeOffset2(n),
  encode: (tz) => tz.offset
}), timeZoneNamedFromString = /* @__PURE__ */ transformEffect2({
  decode: (s, options) => match(zoneMakeNamed2(s), {
    onNone: () => fail5(new InvalidValue({
      expected: "a valid IANA time zone"
    }, s, options)),
    onSome: succeed6
  }),
  encode: (tz) => succeed6(tz.id)
}), timeZoneFromString = /* @__PURE__ */ transformEffect2({
  decode: (s, options) => match(zoneFromString2(s), {
    onNone: () => fail5(new InvalidValue({
      expected: "a valid time zone"
    }, s, options)),
    onSome: succeed6
  }),
  encode: (tz) => succeed6(zoneToString2(tz))
}), dateTimeUtcFromString = /* @__PURE__ */ transformEffect2({
  decode: (s, options) => match(make14(s), {
    onNone: () => fail5(new InvalidValue({
      expected: "a valid UTC DateTime string"
    }, s, options)),
    onSome: (result3) => succeed6(toUtc2(result3))
  }),
  encode: (utc) => succeed6(formatIso3(utc))
}), dateTimeZonedFromString = /* @__PURE__ */ transformEffect2({
  decode: (s, options) => match(makeZonedFromString2(s), {
    onNone: () => fail5(new InvalidValue({
      expected: "a valid Zoned DateTime string"
    }, s, options)),
    onSome: succeed6
  }),
  encode: (zoned) => succeed6(formatIsoZoned2(zoned))
}), arbitraryMinimumDateTimestamp = -864e13, arbitraryMaximumDateTimestamp = 864e13, arbitraryMinimumZonedDateTimeTimestamp = arbitraryMinimumDateTimestamp + 840 * 60 * 1e3, arbitraryMaximumZonedDateTimeTimestamp = arbitraryMaximumDateTimestamp - 840 * 60 * 1e3, arbitraryMinimumTimeZoneOffset = -720 * 60 * 1e3, arbitraryMaximumTimeZoneOffset = 840 * 60 * 1e3, arbitraryNamedTimeZones = ["UTC", "Europe/London", "America/New_York", "Asia/Tokyo", "Australia/Sydney"];
function dateTimeArbitraryBounds(constraint, domainMinimum, domainMaximum) {
  let minimum = Math.max(domainMinimum, constraint?.minimum === void 0 ? domainMinimum : constraint.minimum.epochMilliseconds + (constraint.exclusiveMinimum === !0 ? 1 : 0)), maximum = Math.min(domainMaximum, constraint?.maximum === void 0 ? domainMaximum : constraint.maximum.epochMilliseconds - (constraint.exclusiveMaximum === !0 ? 1 : 0));
  return minimum <= maximum ? [minimum, maximum] : [domainMinimum, domainMaximum];
}
function dateTimeArbitraryInteger(minimum, maximum) {
  return Int.check(isBetween2({
    minimum,
    maximum
  }));
}
function timeZoneArbitrarySchema() {
  return Union2([dateTimeArbitraryInteger(arbitraryMinimumTimeZoneOffset, arbitraryMaximumTimeZoneOffset), Literals(arbitraryNamedTimeZones)]);
}
var DateTimeUtc = /* @__PURE__ */ declare((u) => isDateTime2(u) && isUtc2(u), {
  representation: {
    id: "effect/schema/DateTimeUtc",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.DateTimeUtc",
    Type: "DateTime.Utc",
    importDeclarations: ['import * as DateTime from "effect/DateTime"']
  }),
  expected: "DateTime.Utc",
  toCodecArbitrary: ({
    constraint
  }) => {
    let [minimum, maximum] = dateTimeArbitraryBounds(constraint, arbitraryMinimumDateTimestamp, arbitraryMaximumDateTimestamp);
    return linkDecoding()(dateTimeArbitraryInteger(minimum, maximum), transform(makeUnsafe6));
  },
  toCodecJson: () => link()(String6, dateTimeUtcFromString),
  toFormatter: () => (utc) => utc.toString()
}), DateTimeUtcFromDate = /* @__PURE__ */ Date4.pipe(/* @__PURE__ */ decodeTo2(DateTimeUtc, {
  decode: /* @__PURE__ */ dateTimeUtcFromInput(),
  encode: /* @__PURE__ */ transform(toDateUtc2)
})), DateTimeUtcFromString = /* @__PURE__ */ String6.annotate({
  expected: "a string that will be decoded as a DateTime.Utc"
}).pipe(/* @__PURE__ */ decodeTo2(DateTimeUtc, dateTimeUtcFromString)), dateTimeUtcFromHttpDate = /* @__PURE__ */ transformEffect2({
  decode: (s, options) => match2(parseHttpDate(s), {
    onFailure: () => fail5(new InvalidValue({
      expected: "an HTTP date (RFC 9110 \xA75.6.7)"
    }, s, options)),
    onSuccess: succeed6
  }),
  encode: (utc) => succeed6(formatHttpDate(utc))
}), DateTimeUtcFromHttpDate = /* @__PURE__ */ String6.annotate({
  expected: "an HTTP date string"
}).pipe(/* @__PURE__ */ decodeTo2(DateTimeUtc, dateTimeUtcFromHttpDate)), DateTimeUtcFromMillis = /* @__PURE__ */ Int.pipe(/* @__PURE__ */ decodeTo2(DateTimeUtc, {
  decode: /* @__PURE__ */ dateTimeUtcFromInput(),
  encode: /* @__PURE__ */ transform(toEpochMillis2)
})), TimeZoneOffset = /* @__PURE__ */ declare(isTimeZoneOffset2, {
  representation: {
    id: "effect/schema/TimeZoneOffset",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.TimeZoneOffset",
    Type: "DateTime.TimeZone.Offset",
    importDeclarations: ['import * as DateTime from "effect/DateTime"']
  }),
  expected: "DateTime.TimeZone.Offset",
  toCodecJson: () => link()(Int, timeZoneOffsetFromNumber),
  toFormatter: () => (tz) => zoneToString2(tz)
}), TimeZoneNamedString = /* @__PURE__ */ String6.annotate({
  expected: "an IANA time zone identifier"
}), TimeZoneNamed = /* @__PURE__ */ declare(isTimeZoneNamed2, {
  representation: {
    id: "effect/schema/TimeZoneNamed",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.TimeZoneNamed",
    Type: "DateTime.TimeZone.Named",
    importDeclarations: ['import * as DateTime from "effect/DateTime"']
  }),
  expected: "DateTime.TimeZone.Named",
  toCodecArbitrary: () => linkDecoding()(Literals(arbitraryNamedTimeZones), transform(zoneMakeNamedUnsafe2)),
  toCodecJson: () => link()(TimeZoneNamedString, timeZoneNamedFromString),
  toFormatter: () => (tz) => zoneToString2(tz)
}), TimeZoneNamedFromString = /* @__PURE__ */ TimeZoneNamedString.pipe(/* @__PURE__ */ decodeTo2(TimeZoneNamed, timeZoneNamedFromString)), TimeZoneString = /* @__PURE__ */ String6.annotate({
  expected: "a time zone string (IANA identifier or offset like +03:00)"
}), TimeZone = /* @__PURE__ */ declare(isTimeZone2, {
  representation: {
    id: "effect/schema/TimeZone",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.TimeZone",
    Type: "DateTime.TimeZone",
    importDeclarations: ['import * as DateTime from "effect/DateTime"']
  }),
  expected: "DateTime.TimeZone",
  toCodecArbitrary: () => linkDecoding()(timeZoneArbitrarySchema(), transform((value3) => typeof value3 == "number" ? zoneMakeOffset2(value3) : zoneMakeNamedUnsafe2(value3))),
  toCodecJson: () => link()(TimeZoneString, timeZoneFromString),
  toFormatter: () => (tz) => zoneToString2(tz)
}), TimeZoneFromString = /* @__PURE__ */ TimeZoneString.pipe(/* @__PURE__ */ decodeTo2(TimeZone, timeZoneFromString)), DateTimeZonedString = /* @__PURE__ */ String6.annotate({
  expected: "a zoned DateTime string (e.g. 2024-01-01T00:00:00.000+00:00[Europe/London])"
}), DateTimeZoned = /* @__PURE__ */ declare((u) => isDateTime2(u) && isZoned2(u), {
  representation: {
    id: "effect/schema/DateTimeZoned",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.DateTimeZoned",
    Type: "DateTime.Zoned",
    importDeclarations: ['import * as DateTime from "effect/DateTime"']
  }),
  expected: "DateTime.Zoned",
  toCodecArbitrary: ({
    constraint
  }) => {
    let [minimum, maximum] = dateTimeArbitraryBounds(constraint, arbitraryMinimumZonedDateTimeTimestamp, arbitraryMaximumZonedDateTimeTimestamp);
    return linkDecoding()(Struct({
      epochMilliseconds: dateTimeArbitraryInteger(minimum, maximum),
      timeZone: timeZoneArbitrarySchema()
    }), transform(({
      epochMilliseconds,
      timeZone
    }) => makeZonedUnsafe2(epochMilliseconds, {
      timeZone
    })));
  },
  toCodecJson: () => link()(DateTimeZonedString, dateTimeZonedFromString),
  toFormatter: () => (zoned) => formatIsoZoned2(zoned),
  toEquivalence: () => Equivalence5
}), DateTimeZonedFromString = /* @__PURE__ */ DateTimeZonedString.pipe(/* @__PURE__ */ decodeTo2(DateTimeZoned, dateTimeZonedFromString)), netAddressFromString = (declaration, parse4, encode7, identifier2) => String6.pipe(decodeTo2(declaration, transformEffect2({
  decode: (input, options) => {
    let result3 = parse4(input);
    return isSuccess2(result3) ? succeed6(result3.success) : fail5(new InvalidValue({
      message: result3.failure.message
    }, input, options));
  },
  encode: (value3) => succeed6(encode7(value3))
}))).annotate({
  identifier: identifier2
}), MacAddress = /* @__PURE__ */ declare(isMacAddress, {
  identifier: "MacAddress"
}), MacAddressFromString = /* @__PURE__ */ netAddressFromString(MacAddress, macAddressFromString, formatMacAddress, "MacAddressFromString"), Ipv4Address = /* @__PURE__ */ declare(isIpv4Address, {
  identifier: "Ipv4Address"
}), Ipv4AddressFromString = /* @__PURE__ */ netAddressFromString(Ipv4Address, ipv4FromString, formatIp, "Ipv4AddressFromString"), Ipv6Address = /* @__PURE__ */ declare(isIpv6Address, {
  identifier: "Ipv6Address"
}), Ipv6AddressFromString = /* @__PURE__ */ netAddressFromString(Ipv6Address, ipv6FromString, formatIp, "Ipv6AddressFromString"), IpAddress = /* @__PURE__ */ declare(isIpAddress, {
  identifier: "IpAddress"
}), IpAddressFromString = /* @__PURE__ */ netAddressFromString(IpAddress, ipFromString, formatIp, "IpAddressFromString"), netAddressRefinement = (schema, guard, expected, identifier2) => refine(guard, {
  expected
})(schema).annotate({
  identifier: identifier2
}), IpMulticastAddress = /* @__PURE__ */ netAddressRefinement(IpAddress, isMulticast, "a multicast address", "IpMulticastAddress"), IpMulticastAddressFromString = /* @__PURE__ */ netAddressRefinement(IpAddressFromString, isMulticast, "a multicast address", "IpMulticastAddressFromString"), MacMulticastAddress = /* @__PURE__ */ netAddressRefinement(MacAddress, isMulticast, "a multicast address", "MacMulticastAddress"), MacMulticastAddressFromString = /* @__PURE__ */ netAddressRefinement(MacAddressFromString, isMulticast, "a multicast address", "MacMulticastAddressFromString"), IpUnicastAddress = /* @__PURE__ */ netAddressRefinement(IpAddress, isUnicast, "a unicast address", "IpUnicastAddress"), IpUnicastAddressFromString = /* @__PURE__ */ netAddressRefinement(IpAddressFromString, isUnicast, "a unicast address", "IpUnicastAddressFromString"), MacUnicastAddress = /* @__PURE__ */ netAddressRefinement(MacAddress, isMacUnicast, "a unicast address", "MacUnicastAddress"), MacUnicastAddressFromString = /* @__PURE__ */ netAddressRefinement(MacAddressFromString, isMacUnicast, "a unicast address", "MacUnicastAddressFromString"), Ipv4BroadcastAddress = /* @__PURE__ */ netAddressRefinement(Ipv4Address, isBroadcast, "a broadcast address", "Ipv4BroadcastAddress"), Ipv4BroadcastAddressFromString = /* @__PURE__ */ netAddressRefinement(Ipv4AddressFromString, isBroadcast, "a broadcast address", "Ipv4BroadcastAddressFromString"), MacBroadcastAddress = /* @__PURE__ */ netAddressRefinement(MacAddress, isMacBroadcast, "a broadcast address", "MacBroadcastAddress"), MacBroadcastAddressFromString = /* @__PURE__ */ netAddressRefinement(MacAddressFromString, isMacBroadcast, "a broadcast address", "MacBroadcastAddressFromString"), IpLoopbackAddress = /* @__PURE__ */ netAddressRefinement(IpAddress, isLoopback, "a loopback address", "IpLoopbackAddress"), IpLoopbackAddressFromString = /* @__PURE__ */ netAddressRefinement(IpAddressFromString, isLoopback, "a loopback address", "IpLoopbackAddressFromString"), IpLinkLocalAddress = /* @__PURE__ */ netAddressRefinement(IpAddress, isLinkLocal, "a link-local address", "IpLinkLocalAddress"), IpLinkLocalAddressFromString = /* @__PURE__ */ netAddressRefinement(IpAddressFromString, isLinkLocal, "a link-local address", "IpLinkLocalAddressFromString"), IpUnspecifiedAddress = /* @__PURE__ */ netAddressRefinement(IpAddress, isUnspecified, "an unspecified address", "IpUnspecifiedAddress"), IpUnspecifiedAddressFromString = /* @__PURE__ */ netAddressRefinement(IpAddressFromString, isUnspecified, "an unspecified address", "IpUnspecifiedAddressFromString"), Ipv4PrivateAddress = /* @__PURE__ */ netAddressRefinement(Ipv4Address, isPrivate, "a private address", "Ipv4PrivateAddress"), Ipv4PrivateAddressFromString = /* @__PURE__ */ netAddressRefinement(Ipv4AddressFromString, isPrivate, "a private address", "Ipv4PrivateAddressFromString"), Ipv6UniqueLocalAddress = /* @__PURE__ */ netAddressRefinement(Ipv6Address, isUniqueLocal, "a unique-local address", "Ipv6UniqueLocalAddress"), Ipv6UniqueLocalAddressFromString = /* @__PURE__ */ netAddressRefinement(Ipv6AddressFromString, isUniqueLocal, "a unique-local address", "Ipv6UniqueLocalAddressFromString"), MacLocallyAdministeredAddress = /* @__PURE__ */ netAddressRefinement(MacAddress, isMacLocallyAdministered, "a locally administered address", "MacLocallyAdministeredAddress"), MacLocallyAdministeredAddressFromString = /* @__PURE__ */ netAddressRefinement(MacAddressFromString, isMacLocallyAdministered, "a locally administered address", "MacLocallyAdministeredAddressFromString"), MacUniversallyAdministeredAddress = /* @__PURE__ */ netAddressRefinement(MacAddress, isMacUniversallyAdministered, "a universally administered address", "MacUniversallyAdministeredAddress"), MacUniversallyAdministeredAddressFromString = /* @__PURE__ */ netAddressRefinement(MacAddressFromString, isMacUniversallyAdministered, "a universally administered address", "MacUniversallyAdministeredAddressFromString"), Ipv4Interface = /* @__PURE__ */ declare(isIpv4Interface, {
  identifier: "Ipv4Interface"
}), Ipv4InterfaceFromString = /* @__PURE__ */ netAddressFromString(Ipv4Interface, ipv4FromString2, format5, "Ipv4InterfaceFromString"), Ipv6Interface = /* @__PURE__ */ declare(isIpv6Interface, {
  identifier: "Ipv6Interface"
}), Ipv6InterfaceFromString = /* @__PURE__ */ netAddressFromString(Ipv6Interface, ipv6FromString2, format5, "Ipv6InterfaceFromString"), IpInterface = /* @__PURE__ */ declare(isIpInterface, {
  identifier: "IpInterface"
}), IpInterfaceFromString = /* @__PURE__ */ netAddressFromString(IpInterface, fromString3, format5, "IpInterfaceFromString"), Ipv4Network = /* @__PURE__ */ declare(isIpv4Network, {
  identifier: "Ipv4Network"
}), Ipv4NetworkFromString = /* @__PURE__ */ netAddressFromString(Ipv4Network, ipv4FromString3, format6, "Ipv4NetworkFromString"), Ipv6Network = /* @__PURE__ */ declare(isIpv6Network, {
  identifier: "Ipv6Network"
}), Ipv6NetworkFromString = /* @__PURE__ */ netAddressFromString(Ipv6Network, ipv6FromString3, format6, "Ipv6NetworkFromString"), IpNetwork = /* @__PURE__ */ declare(isIpNetwork, {
  identifier: "IpNetwork"
}), IpNetworkFromString = /* @__PURE__ */ netAddressFromString(IpNetwork, fromString4, format6, "IpNetworkFromString"), InetAddressV4 = /* @__PURE__ */ declare(isInetAddressV4, {
  identifier: "InetAddressV4"
}), InetAddressV6 = /* @__PURE__ */ declare(isInetAddressV6, {
  identifier: "InetAddressV6"
}), InetAddress = /* @__PURE__ */ declare(isInetAddress, {
  identifier: "InetAddress"
}), InetAddressFromString = /* @__PURE__ */ netAddressFromString(InetAddress, inetAddressFromString, formatInet, "InetAddressFromString"), UnixPathAddress = /* @__PURE__ */ declare(isUnixPathAddress, {
  identifier: "UnixPathAddress"
}), UnixPathAddressFromString = /* @__PURE__ */ String6.pipe(decodeTo2(UnixPathAddress, transform2({
  decode: unixPathAddress,
  encode: (address) => address.path
}))).annotate({
  identifier: "UnixPathAddressFromString"
}), SocketAddress = /* @__PURE__ */ declare(isSocketAddress, {
  identifier: "SocketAddress"
}), DomainName = /* @__PURE__ */ String6.check(makeFilter2(isDomainName, {
  expected: "a normalized domain name"
})).pipe(brand("~effect/net/Host/DomainName")).annotate({
  identifier: "DomainName"
}), DomainNameFromString = /* @__PURE__ */ netAddressFromString(DomainName, domainNameFromString, (name) => name, "DomainNameFromString"), ScopedIpv6Literal = /* @__PURE__ */ String6.check(makeFilter2(isScopedIpv6Literal, {
  expected: "a canonical scoped IPv6 literal"
})).pipe(brand("~effect/net/NetAddress/ScopedIpv6Literal")).annotate({
  identifier: "ScopedIpv6Literal"
}), ScopedIpv6LiteralFromString = /* @__PURE__ */ netAddressFromString(ScopedIpv6Literal, scopedIpv6LiteralFromString, (literal) => literal, "ScopedIpv6LiteralFromString"), Host = /* @__PURE__ */ Union2([IpAddress, ScopedIpv6Literal, DomainName]).annotate({
  identifier: "Host"
}), HostFromString = /* @__PURE__ */ Union2([IpAddressFromString, ScopedIpv6LiteralFromString, DomainNameFromString]).annotate({
  identifier: "HostFromString"
}), HostPort = /* @__PURE__ */ declare(isHostPort, {
  identifier: "HostPort"
}), HostPortFromString = /* @__PURE__ */ netAddressFromString(HostPort, hostPortFromString, formatHostPort, "HostPortFromString"), Port = /* @__PURE__ */ Int.check(/* @__PURE__ */ isBetween2({
  minimum: 0,
  maximum: 65535
}, {
  expected: "a port number"
})), durationFromString = /* @__PURE__ */ transformEffect2({
  decode: (s, options) => match(fromInput(s), {
    onNone: () => fail5(new InvalidValue({
      expected: "a valid Duration string"
    }, s, options)),
    onSome: succeed6
  }),
  encode: (duration2) => succeed6(globalThis.String(duration2))
}), durationFromNanos = /* @__PURE__ */ transformEffect2({
  decode: (i) => succeed6(nanos(i)),
  encode: (a, options) => match(toNanos(a), {
    onNone: () => fail5(new InvalidValue({
      expected: "a Duration representable as a bigint"
    }, a, options)),
    onSome: (nanos2) => succeed6(nanos2)
  })
}), durationFromMillis = /* @__PURE__ */ transform2({
  decode: (i) => millis(i),
  encode: (a) => toMillis(a)
}), durationFromIsoString = /* @__PURE__ */ transformEffect2({
  decode: (s, options) => match(fromIso(s), {
    onNone: () => fail5(new InvalidValue({
      expected: "an ISO 8601 duration without years or months"
    }, s, options)),
    onSome: succeed6
  }),
  encode: (a, options) => match(formatIso(a), {
    onNone: () => fail5(new InvalidValue({
      expected: "a finite Duration"
    }, a, options)),
    onSome: succeed6
  })
}), Duration = /* @__PURE__ */ declare(isDuration, {
  representation: {
    id: "effect/schema/Duration",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.Duration",
    Type: "Duration.Duration",
    importDeclarations: ['import * as Duration from "effect/Duration"']
  }),
  expected: "Duration",
  toCodecJson: () => link()(Union2([Struct({
    _tag: Literal2("Infinity")
  }), Struct({
    _tag: Literal2("NegativeInfinity")
  }), Struct({
    _tag: Literal2("Nanos"),
    value: BigInt6
  }), Struct({
    _tag: Literal2("Millis"),
    value: Int
  })]), transform2({
    decode: (e) => {
      switch (e._tag) {
        case "Infinity":
          return infinity;
        case "NegativeInfinity":
          return negativeInfinity;
        case "Nanos":
          return nanos(e.value);
        case "Millis":
          return millis(e.value);
      }
    },
    encode: (duration2) => {
      switch (duration2.value._tag) {
        case "Infinity":
          return {
            _tag: "Infinity"
          };
        case "NegativeInfinity":
          return {
            _tag: "NegativeInfinity"
          };
        case "Nanos":
          return {
            _tag: "Nanos",
            value: duration2.value.nanos
          };
        case "Millis":
          return {
            _tag: "Millis",
            value: duration2.value.millis
          };
      }
    }
  }))
}), DurationString = /* @__PURE__ */ String6.annotate({
  expected: "a string that will be decoded as a Duration"
}), DurationFromString = /* @__PURE__ */ DurationString.pipe(/* @__PURE__ */ decodeTo2(Duration, durationFromString)), DurationFromNanos = /* @__PURE__ */ BigInt6.pipe(/* @__PURE__ */ decodeTo2(Duration, durationFromNanos)), DurationFromMillis = /* @__PURE__ */ Number6.pipe(/* @__PURE__ */ decodeTo2(Duration, durationFromMillis)), DurationFromIsoString = /* @__PURE__ */ String6.annotate({
  expected: "an ISO 8601 duration string that will be decoded as a Duration"
}).pipe(/* @__PURE__ */ decodeTo2(Duration, durationFromIsoString)), DnsRecordType = /* @__PURE__ */ Literals(recordTypes), dnsCanonicalAddress = (schema, parse4) => String6.pipe(decodeTo2(schema, transformEffect2({
  decode: (input, options) => {
    let result3 = parse4(input);
    return isFailure2(result3) ? fail5(new InvalidValue({
      message: result3.failure.message
    }, input, options)) : formatIp(result3.success) === input ? succeed6(result3.success) : fail5(new InvalidValue({
      message: "expected a canonical address"
    }, input, options));
  },
  encode: (address) => succeed6(formatIp(address))
}))), dnsUint8 = /* @__PURE__ */ Int.check(/* @__PURE__ */ isBetween2({
  minimum: 0,
  maximum: 255
})), dnsUint16 = /* @__PURE__ */ Int.check(/* @__PURE__ */ isBetween2({
  minimum: 0,
  maximum: 65535
})), dnsUint32 = /* @__PURE__ */ Int.check(/* @__PURE__ */ isBetween2({
  minimum: 0,
  maximum: 4294967295
})), dnsSeconds = /* @__PURE__ */ dnsUint32.pipe(/* @__PURE__ */ decodeTo2(Duration, /* @__PURE__ */ transform2({
  decode: seconds,
  encode: toSeconds
}))), dnsRecordOfType = (type, fields) => declare((u) => isDnsRecord(u) && u._tag === type, {
  identifier: `Dns${type.charAt(0)}${type.slice(1).toLowerCase()}Record`,
  toCodecJson: () => {
    let json = TaggedStruct(type, fields);
    return link()(json, transformEffect2({
      decode: (input, options) => {
        let {
          _tag,
          ...rest
        } = input, result3 = makeRecord(type, rest);
        return isSuccess2(result3) ? succeed6(result3.success) : fail5(new InvalidValue({
          message: result3.failure.message
        }, input, options));
      },
      // Records hold only their tag and fields as own properties.
      encode: (record2) => succeed6({
        ...record2
      })
    }));
  }
}), DnsARecord = /* @__PURE__ */ dnsRecordOfType("A", {
  address: /* @__PURE__ */ dnsCanonicalAddress(Ipv4Address, ipv4FromString)
}), DnsAaaaRecord = /* @__PURE__ */ dnsRecordOfType("AAAA", {
  address: /* @__PURE__ */ dnsCanonicalAddress(Ipv6Address, ipv6FromString)
}), DnsCaaRecord = /* @__PURE__ */ dnsRecordOfType("CAA", {
  critical: Boolean3,
  tag: /* @__PURE__ */ String6.check(/* @__PURE__ */ isPattern2(/^[a-z0-9]+$/i)),
  value: String6
}), DnsCnameRecord = /* @__PURE__ */ dnsRecordOfType("CNAME", {
  target: DomainName
}), DnsMxRecord = /* @__PURE__ */ dnsRecordOfType("MX", {
  exchange: DomainName,
  priority: dnsUint16
}), DnsNaptrRecord = /* @__PURE__ */ dnsRecordOfType("NAPTR", {
  order: dnsUint16,
  preference: dnsUint16,
  flags: String6,
  service: String6,
  regexp: String6,
  replacement: DomainName
}), DnsNsRecord = /* @__PURE__ */ dnsRecordOfType("NS", {
  host: DomainName
}), DnsPtrRecord = /* @__PURE__ */ dnsRecordOfType("PTR", {
  host: NonEmptyString
}), DnsSoaRecord = /* @__PURE__ */ dnsRecordOfType("SOA", {
  primary: DomainName,
  admin: NonEmptyString,
  serial: dnsUint32,
  refresh: dnsSeconds,
  retry: dnsSeconds,
  expire: dnsSeconds,
  minimum: dnsSeconds
}), DnsSrvRecord = /* @__PURE__ */ dnsRecordOfType("SRV", {
  target: DomainName,
  port: dnsUint16,
  priority: dnsUint16,
  weight: dnsUint16
}), DnsTlsaRecord = /* @__PURE__ */ dnsRecordOfType("TLSA", {
  certUsage: dnsUint8,
  selector: dnsUint8,
  matchingType: dnsUint8,
  data: Uint8ArrayFromHex
}), DnsTxtRecord = /* @__PURE__ */ dnsRecordOfType("TXT", {
  chunks: /* @__PURE__ */ NonEmptyArray(String6)
}), DnsRecord = /* @__PURE__ */ Union2([DnsARecord, DnsAaaaRecord, DnsCaaRecord, DnsCnameRecord, DnsMxRecord, DnsNaptrRecord, DnsNsRecord, DnsPtrRecord, DnsSoaRecord, DnsSrvRecord, DnsTlsaRecord, DnsTxtRecord]).annotate({
  identifier: "DnsRecord"
}), cryptoAlgorithmEquals = (self, that) => self === that || self.name === that.name && self.hash?.name === that.hash?.name && self.saltLength === that.saltLength, cryptoDigestCode = (hash2) => `Digest.${hash2.name.toLowerCase().replace("-", "")}`, cryptoAlgorithmCode = (family4, algorithm) => {
  if (algorithm.modulusLength === void 0 || algorithm.hash === void 0 || algorithm._tag === void 0) {
    let code = `${family4}.${algorithm.name}`;
    return algorithm.hash === void 0 ? code : `{ ...${code}, hash: ${cryptoDigestCode(algorithm.hash)} }`;
  }
  let factory = algorithm._tag.charAt(0).toLowerCase() + algorithm._tag.slice(1), saltLength = algorithm.saltLength === void 0 ? "" : `, saltLength: ${algorithm.saltLength}`;
  return `${family4}.${factory}({ hash: ${cryptoDigestCode(algorithm.hash)}, modulusLength: ${algorithm.modulusLength}${saltLength} })`;
}, cryptoAlgorithmPayload = (algorithm) => {
  let payload = {
    name: algorithm.name
  };
  return algorithm.hash !== void 0 && (payload.hash = algorithm.hash.name), algorithm.modulusLength !== void 0 && (payload.modulusLength = algorithm.modulusLength), algorithm.saltLength !== void 0 && (payload.saltLength = algorithm.saltLength), payload;
}, declareCryptoKey = (name, family4, type, is3, algorithm) => {
  let code = cryptoAlgorithmCode(family4, algorithm), forbidden2 = forbidden(() => `Cannot serialize ${family4}.${type} values as JSON, use Schema.${name}FromFormat to read and write keys`);
  return declare((u) => is3(u) && cryptoAlgorithmEquals(u.algorithm, algorithm), {
    expected: `${family4}.${type} for ${algorithm.name}`,
    representation: {
      id: `effect/crypto/${name}`,
      payload: cryptoAlgorithmPayload(algorithm)
    },
    toCode: () => ({
      runtime: `Schema.${name}(${code})`,
      Type: `${family4}.${type}`,
      importDeclarations: [`import * as ${family4} from "effect/crypto/${family4}"`, ...code.includes("Digest.") ? ['import * as Digest from "effect/crypto/Digest"'] : []]
    }),
    toCodecJson: () => link()(Unknown2, {
      decode: forbidden2,
      encode: forbidden2
    }),
    // Keys have no Arbitrary: linking to `Never` makes derivation fail.
    toCodecArbitrary: () => link()(Never2, {
      decode: forbidden2,
      encode: forbidden2
    }),
    toFormatter: () => (key5) => globalThis.String(key5),
    toEquivalence: () => (self, that) => self === that
  });
}, cryptoIssue = (error, input, options) => new InvalidValue({
  message: error.message,
  cause: error
}, input, options), cryptoForbiddenEncode = (name, key5, options) => fail5(new Forbidden({
  message: `Schema.${name} only decodes, pass { allowEncode: true } to encode the key`
}, key5, options)), cryptoKeyFromBytes = (name, to, fromBytes2, toBytes10) => Uint8Array2.pipe(decodeTo2(to, transformEffect2({
  decode: (bytes2, options) => mapError3(fromBytes2(bytes2), (error) => cryptoIssue(error, bytes2, options)),
  encode: (key5, options) => toBytes10 === void 0 ? cryptoForbiddenEncode(name, key5, options) : mapError3(toBytes10(key5), (error) => cryptoIssue(error, key5, options))
}))), CryptoJsonWebKeyMember = /* @__PURE__ */ optionalKey2(String6), CryptoJsonWebKey = /* @__PURE__ */ Struct({
  kty: CryptoJsonWebKeyMember,
  crv: CryptoJsonWebKeyMember,
  alg: CryptoJsonWebKeyMember,
  use: CryptoJsonWebKeyMember,
  key_ops: /* @__PURE__ */ optionalKey2(/* @__PURE__ */ ArraySchema(String6)),
  ext: /* @__PURE__ */ optionalKey2(Boolean3),
  k: CryptoJsonWebKeyMember,
  x: CryptoJsonWebKeyMember,
  y: CryptoJsonWebKeyMember,
  d: CryptoJsonWebKeyMember,
  n: CryptoJsonWebKeyMember,
  e: CryptoJsonWebKeyMember,
  p: CryptoJsonWebKeyMember,
  q: CryptoJsonWebKeyMember,
  dp: CryptoJsonWebKeyMember,
  dq: CryptoJsonWebKeyMember,
  qi: CryptoJsonWebKeyMember,
  oth: /* @__PURE__ */ optionalKey2(/* @__PURE__ */ ArraySchema(/* @__PURE__ */ Struct({
    r: CryptoJsonWebKeyMember,
    d: CryptoJsonWebKeyMember,
    t: CryptoJsonWebKeyMember
  })))
}), cryptoFormatData = (format9) => format9._tag === "jwk" ? CryptoJsonWebKey : format9.pem ? String6 : Uint8Array2, cryptoKeyFromFormat = (name, to, format9, decode5, canEncode) => {
  let writable = canEncode && format9._tag !== "pkcs1" && format9._tag !== "sec1";
  return cryptoFormatData(format9).pipe(decodeTo2(to, transformEffect2({
    decode: (data, options) => (
      // Secret JWK decoding is synchronous, but all format schemas are async-only.
      flatMap5(promise2(() => Promise.resolve()), () => mapError3(decode5(data), (error) => cryptoIssue(error, data, options)))
    ),
    encode: (key5, options) => writable ? mapError3(encode5(format9, key5), (error) => cryptoIssue(error, key5, options)) : cryptoForbiddenEncode(name, key5, options)
  })));
}, MacKey = (algorithm) => declareCryptoKey("MacKey", "Mac", "Key", isKey4, algorithm), MacKeyFromBytes = (algorithm, options) => cryptoKeyFromBytes("MacKeyFromBytes", MacKey(algorithm), (bytes2) => key3(algorithm, bytes2), options?.allowEncode === !0 ? toBytes6 : void 0), MacKeyFromFormat = (format9, algorithm, options) => cryptoKeyFromFormat("MacKeyFromFormat", MacKey(algorithm), format9, (data) => decodeSecret(format9, algorithm, data), options?.allowEncode === !0), AeadKey = (algorithm) => declareCryptoKey("AeadKey", "Aead", "Key", isKey2, algorithm), AeadKeyFromBytes = (algorithm, options) => cryptoKeyFromBytes("AeadKeyFromBytes", AeadKey(algorithm), (bytes2) => key(algorithm, bytes2), options?.allowEncode === !0 ? toBytes2 : void 0), AeadKeyFromFormat = (format9, algorithm, options) => cryptoKeyFromFormat("AeadKeyFromFormat", AeadKey(algorithm), format9, (data) => decodeSecret(format9, algorithm, data), options?.allowEncode === !0), CipherKey = (algorithm) => declareCryptoKey("CipherKey", "Cipher", "Key", isKey3, algorithm), CipherKeyFromBytes = (algorithm, options) => cryptoKeyFromBytes("CipherKeyFromBytes", CipherKey(algorithm), (bytes2) => key2(algorithm, bytes2), options?.allowEncode === !0 ? toBytes3 : void 0), CipherKeyFromFormat = (format9, algorithm, options) => cryptoKeyFromFormat("CipherKeyFromFormat", CipherKey(algorithm), format9, (data) => decodeSecret(format9, algorithm, data), options?.allowEncode === !0), SignaturePublicKey = (algorithm) => declareCryptoKey("SignaturePublicKey", "Signature", "PublicKey", isPublicKey3, algorithm), SignaturePublicKeyFromBytes = (algorithm) => cryptoKeyFromBytes("SignaturePublicKeyFromBytes", SignaturePublicKey(algorithm), (bytes2) => publicKey2(algorithm, bytes2), toBytes8), SignaturePublicKeyFromFormat = (format9, algorithm) => cryptoKeyFromFormat("SignaturePublicKeyFromFormat", SignaturePublicKey(algorithm), format9, (data) => decodePublic(format9, algorithm, data), !0), SignaturePrivateKey = (algorithm) => declareCryptoKey("SignaturePrivateKey", "Signature", "PrivateKey", isPrivateKey3, algorithm), SignaturePrivateKeyFromBytes = (algorithm, options) => cryptoKeyFromBytes("SignaturePrivateKeyFromBytes", SignaturePrivateKey(algorithm), (bytes2) => privateKey2(algorithm, bytes2), options?.allowEncode === !0 ? toBytes8 : void 0), SignaturePrivateKeyFromFormat = (format9, algorithm, options) => cryptoKeyFromFormat("SignaturePrivateKeyFromFormat", SignaturePrivateKey(algorithm), format9, (data) => decodePrivate(format9, algorithm, data), options?.allowEncode === !0), KeyAgreementPublicKey = (algorithm) => declareCryptoKey("KeyAgreementPublicKey", "KeyAgreement", "PublicKey", isPublicKey, algorithm), KeyAgreementPublicKeyFromBytes = (algorithm) => cryptoKeyFromBytes("KeyAgreementPublicKeyFromBytes", KeyAgreementPublicKey(algorithm), (bytes2) => publicKey(algorithm, bytes2), toBytes5), KeyAgreementPublicKeyFromFormat = (format9, algorithm) => cryptoKeyFromFormat("KeyAgreementPublicKeyFromFormat", KeyAgreementPublicKey(algorithm), format9, (data) => decodePublic(format9, algorithm, data), !0), KeyAgreementPrivateKey = (algorithm) => declareCryptoKey("KeyAgreementPrivateKey", "KeyAgreement", "PrivateKey", isPrivateKey, algorithm), KeyAgreementPrivateKeyFromBytes = (algorithm, options) => cryptoKeyFromBytes("KeyAgreementPrivateKeyFromBytes", KeyAgreementPrivateKey(algorithm), (bytes2) => privateKey(algorithm, bytes2), options?.allowEncode === !0 ? toBytes5 : void 0), KeyAgreementPrivateKeyFromFormat = (format9, algorithm, options) => cryptoKeyFromFormat("KeyAgreementPrivateKeyFromFormat", KeyAgreementPrivateKey(algorithm), format9, (data) => decodePrivate(format9, algorithm, data), options?.allowEncode === !0), KeyWrapKey = (algorithm) => declareCryptoKey("KeyWrapKey", "KeyWrap", "Key", isKey5, algorithm), KeyWrapKeyFromBytes = (algorithm, options) => cryptoKeyFromBytes("KeyWrapKeyFromBytes", KeyWrapKey(algorithm), (bytes2) => key4(algorithm, bytes2), options?.allowEncode === !0 ? toBytes7 : void 0), KeyWrapKeyFromFormat = (format9, algorithm, options) => cryptoKeyFromFormat("KeyWrapKeyFromFormat", KeyWrapKey(algorithm), format9, (data) => decodeSecret(format9, algorithm, data), options?.allowEncode === !0), KeyWrapPublicKey = (algorithm) => declareCryptoKey("KeyWrapPublicKey", "KeyWrap", "PublicKey", isPublicKey2, algorithm), KeyWrapPublicKeyFromFormat = (format9, algorithm) => cryptoKeyFromFormat("KeyWrapPublicKeyFromFormat", KeyWrapPublicKey(algorithm), format9, (data) => decodePublic(format9, algorithm, data), !0), KeyWrapPrivateKey = (algorithm) => declareCryptoKey("KeyWrapPrivateKey", "KeyWrap", "PrivateKey", isPrivateKey2, algorithm), KeyWrapPrivateKeyFromFormat = (format9, algorithm, options) => cryptoKeyFromFormat("KeyWrapPrivateKeyFromFormat", KeyWrapPrivateKey(algorithm), format9, (data) => decodePrivate(format9, algorithm, data), options?.allowEncode === !0);
function Exit(value3, error, defect) {
  let schema = declareConstructor()([value3, error, defect], ([value4, error2, defect2]) => {
    let cause = Cause(error2, defect2);
    return (input, ast, options) => {
      if (!isExit2(input))
        return fail5(new InvalidType(ast, input, options));
      switch (input._tag) {
        case "Success":
          return mapBothEager2(decodeUnknownEffect(value4)(input.value, options), {
            onSuccess: succeed4,
            onFailure: (issue) => makeCompositeAtKey(ast, "value", issue, input, options)
          });
        case "Failure":
          return mapBothEager2(decodeUnknownEffect(cause)(input.cause, options), {
            onSuccess: failCause2,
            onFailure: (issue) => makeCompositeAtKey(ast, "cause", issue, input, options)
          });
      }
    };
  }, {
    representation: {
      id: "effect/schema/Exit",
      payload: null
    },
    toCode: ({
      typeParameters
    }) => ({
      runtime: `Schema.Exit(${typeParameters[0].runtime}, ${typeParameters[1].runtime}, ${typeParameters[2].runtime})`,
      Type: `Exit.Exit<${typeParameters[0].Type}, ${typeParameters[1].Type}, ${typeParameters[2].Type}>`,
      importDeclarations: ['import * as Exit from "effect/Exit"']
    }),
    expected: "Exit",
    toCodec: ([value4, error2, defect2]) => link()(Union2([Struct({
      _tag: Literal2("Success"),
      value: value4
    }), Struct({
      _tag: Literal2("Failure"),
      cause: Cause(error2, defect2)
    })]), transform2({
      decode: (e) => e._tag === "Success" ? succeed4(e.value) : failCause2(e.cause),
      encode: (exit3) => isSuccess4(exit3) ? {
        _tag: "Success",
        value: exit3.value
      } : {
        _tag: "Failure",
        cause: exit3.cause
      }
    }))
  });
  return make26(schema.ast, {
    value: value3,
    error,
    defect
  });
}
function graphEncodedSchema(type, node, edge) {
  return Struct({
    type: Literal2(type),
    nodes: ArraySchema(Struct({
      index: Natural,
      data: node
    })),
    edges: ArraySchema(Struct({
      index: Natural,
      source: Natural,
      target: Natural,
      data: edge
    }))
  });
}
function graphDecode(input, options) {
  let previous = -1, indexes = /* @__PURE__ */ new Set();
  for (let i = 0; i < input.nodes.length; i++) {
    let index2 = input.nodes[i].index;
    if (index2 <= previous)
      return fail5(new Pointer(["nodes", i, "index"], new InvalidValue({
        expected: "a strictly increasing node index"
      }, index2, options)));
    previous = index2, indexes.add(index2);
  }
  previous = -1;
  for (let i = 0; i < input.edges.length; i++) {
    let edge = input.edges[i];
    if (edge.index <= previous)
      return fail5(new Pointer(["edges", i, "index"], new InvalidValue({
        expected: "a strictly increasing edge index"
      }, edge.index, options)));
    if (previous = edge.index, !indexes.has(edge.source))
      return fail5(new Pointer(["edges", i, "source"], new InvalidValue({
        expected: "an encoded node index"
      }, edge.source, options)));
    if (!indexes.has(edge.target))
      return fail5(new Pointer(["edges", i, "target"], new InvalidValue({
        expected: "an encoded node index"
      }, edge.target, options)));
  }
  return succeed6(hydrate(input));
}
function graphEncode(input, type, options) {
  return !isGraph(input) || input.mutable || input.type !== type ? fail5(new InvalidValue({
    expected: `an immutable ${type} Graph`
  }, input, options)) : succeed6(snapshot(input));
}
function graphToEquivalence(node, edge) {
  return (self, that) => {
    let a = snapshot(self), b = snapshot(that);
    if (a.type !== b.type || a.nodes.length !== b.nodes.length || a.edges.length !== b.edges.length) return !1;
    for (let i = 0; i < a.nodes.length; i++)
      if (a.nodes[i].index !== b.nodes[i].index || !node(a.nodes[i].data, b.nodes[i].data)) return !1;
    for (let i = 0; i < a.edges.length; i++) {
      let ae = a.edges[i], be = b.edges[i], sameEndpoints = a.type === "directed" ? ae.source === be.source && ae.target === be.target : ae.source === be.source && ae.target === be.target || ae.source === be.target && ae.target === be.source;
      if (ae.index !== be.index || !sameEndpoints || !edge(ae.data, be.data)) return !1;
    }
    return !0;
  };
}
function graphToArbitrary(type, node, edge) {
  return linkDecoding()(Union2([Null2, Struct({
    nodes: NonEmptyArray(node),
    edges: ArraySchema(Tuple2([Natural, Natural, edge]))
  })]), transform((input) => {
    if (input === null) return hydrate({
      type,
      nodes: [],
      edges: []
    });
    let nodes = input.nodes.map((data, index2) => ({
      index: index2,
      data
    }));
    return hydrate({
      type,
      nodes,
      edges: input.edges.map(([source, target, data], index2) => ({
        index: index2,
        source: source % nodes.length,
        target: target % nodes.length,
        data
      }))
    });
  }));
}
function Graph(type, node, edge) {
  let schema = declareConstructor()([node, edge], ([node2, edge2]) => {
    let encoded = graphEncodedSchema(type, node2, edge2);
    return (input, ast, options) => !isGraph(input) || input.mutable || input.type !== type ? fail5(new InvalidType(ast, input, options)) : flatMap5(decodeUnknownEffect(encoded)(snapshot(input), options), (snapshot2) => graphDecode(snapshot2, options));
  }, {
    representation: {
      id: "effect/schema/Graph",
      payload: type
    },
    toCode: ({
      typeParameters
    }) => ({
      runtime: `Schema.Graph(${format(type)}, ${typeParameters[0].runtime}, ${typeParameters[1].runtime})`,
      Type: `Graph.Graph<${typeParameters[0].Type}, ${typeParameters[1].Type}, ${format(type)}>`,
      importDeclarations: ['import * as Graph from "effect/Graph"']
    }),
    expected: `an immutable ${type} Graph`,
    toCodec: ([node2, edge2]) => link()(graphEncodedSchema(type, node2, edge2), transformEffect2({
      decode: graphDecode,
      encode: (graph, options) => graphEncode(graph, type, options)
    })),
    toCodecArbitrary: ({
      typeParameters: [node2, edge2]
    }) => graphToArbitrary(type, node2, edge2),
    toEquivalence: ([node2, edge2]) => graphToEquivalence(node2, edge2)
  });
  return make26(schema.ast, {
    type,
    node,
    edge
  });
}
function hashMapLink(entries3) {
  return link()(entries3, transform2({
    decode: fromIterable4,
    encode: toEntries
  }));
}
function HashMap(key5, value3) {
  let schema = declareConstructor()([key5, value3], ([key6, value4]) => {
    let entries3 = ArraySchema(Tuple2([key6, value4]));
    return (input, ast, options) => isHashMap2(input) ? mapBothEager2(decodeUnknownEffect(entries3)(toEntries(input), options), {
      onSuccess: fromIterable4,
      onFailure: (issue) => makeCompositeAtKey(ast, "entries", issue, input, options)
    }) : fail5(new InvalidType(ast, input, options));
  }, {
    representation: {
      id: "effect/schema/HashMap",
      payload: null
    },
    toCode: ({
      typeParameters
    }) => ({
      runtime: `Schema.HashMap(${typeParameters[0].runtime}, ${typeParameters[1].runtime})`,
      Type: `HashMap.HashMap<${typeParameters[0].Type}, ${typeParameters[1].Type}>`,
      importDeclarations: ['import * as HashMap from "effect/HashMap"']
    }),
    expected: "HashMap",
    toCodec: ([key6, value4]) => hashMapLink(ArraySchema(Tuple2([key6, value4]))),
    toCodecArbitrary: ({
      constraint,
      typeParameters: [key6, value4]
    }) => hashMapLink(withArrayLengthConstraints(ArraySchema(Tuple2([key6, value4])).check(isUniqueKey()), constraint?.minSize, constraint?.maxSize)),
    toEquivalence: ([key6, value4]) => makeCompareMap(key6, value4)
  });
  return make26(schema.ast, {
    key: key5,
    value: value3
  });
}
function hashSetLink(values3) {
  return link()(values3, transform2({
    decode: fromIterable6,
    encode: fromIterable
  }));
}
function HashSet(value3) {
  let schema = declareConstructor()([value3], ([value4]) => {
    let values3 = ArraySchema(value4);
    return (input, ast, options) => isHashSet2(input) ? mapBothEager2(decodeUnknownEffect(values3)(fromIterable(input), options), {
      onSuccess: fromIterable6,
      onFailure: (issue) => makeCompositeAtKey(ast, "values", issue, input, options)
    }) : fail5(new InvalidType(ast, input, options));
  }, {
    representation: {
      id: "effect/schema/HashSet",
      payload: null
    },
    toCode: ({
      typeParameters
    }) => ({
      runtime: `Schema.HashSet(${typeParameters[0].runtime})`,
      Type: `HashSet.HashSet<${typeParameters[0].Type}>`
    }),
    expected: "HashSet",
    toCodec: ([value4]) => hashSetLink(ArraySchema(value4)),
    toCodecArbitrary: ({
      constraint,
      typeParameters: [value4]
    }) => hashSetLink(withArrayLengthConstraints(ArraySchema(value4).check(isUnique()), constraint?.minSize, constraint?.maxSize)),
    toEquivalence: ([value4]) => makeCompareSet(value4)
  });
  return make26(schema.ast, {
    value: value3
  });
}
function Option(value3) {
  let schema = declareConstructor()([value3], ([value4]) => (input, ast, options) => isOption2(input) ? isNone2(input) ? succeedNone2 : mapBothEager2(decodeUnknownEffect(value4)(input.value, options), {
    onSuccess: some2,
    onFailure: (issue) => makeCompositeAtKey(ast, "value", issue, input, options)
  }) : fail5(new InvalidType(ast, input, options)), {
    representation: {
      id: "effect/schema/Option",
      payload: null
    },
    toCode: ({
      typeParameters
    }) => ({
      runtime: `Schema.Option(${typeParameters[0].runtime})`,
      Type: `Option.Option<${typeParameters[0].Type}>`,
      importDeclarations: ['import * as Option from "effect/Option"']
    }),
    expected: "Option",
    toCodec: ([value4]) => link()(Union2([Struct({
      _tag: Literal2("Some"),
      value: value4
    }), Struct({
      _tag: Literal2("None")
    })]), transform2({
      decode: (e) => e._tag === "None" ? none2() : some2(e.value),
      encode: (o) => isSome2(o) ? {
        _tag: "Some",
        value: o.value
      } : {
        _tag: "None"
      }
    }))
  });
  return make26(schema.ast, {
    value: value3
  });
}
function OptionFromNullOr(schema) {
  return NullOr(schema).pipe(decodeTo2(Option(toType2(schema)), optionFromNullOr()));
}
function OptionFromUndefinedOr(schema) {
  return UndefinedOr(schema).pipe(decodeTo2(Option(toType2(schema)), optionFromUndefinedOr()));
}
function OptionFromNullishOr(schema, options) {
  return NullishOr(schema).pipe(decodeTo2(Option(toType2(schema)), optionFromNullishOr(options)));
}
var Cookie = /* @__PURE__ */ declare(isCookie, {
  representation: {
    id: "effect/http/Cookie",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.Cookie",
    Type: "Cookies.Cookie",
    importDeclarations: ['import * as Cookies from "effect/http/Cookies"']
  }),
  expected: "Cookie"
}), Cookies = /* @__PURE__ */ declare(isCookies, {
  representation: {
    id: "effect/http/Cookies",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.Cookies",
    Type: "Cookies.Cookies",
    importDeclarations: ['import * as Cookies from "effect/http/Cookies"']
  }),
  expected: "Cookies",
  toCodecJson: () => link()(ArraySchema(String6), transform2({
    decode: fromSetCookie,
    encode: toSetCookieHeaders
  })),
  toCodecIso: () => link()(Record(String6, Cookie), transform2({
    decode: fromReadonlyRecord,
    encode: (cookies) => cookies.cookies
  }))
}), RecordFromCookies = /* @__PURE__ */ Cookies.pipe(/* @__PURE__ */ decodeTo2(/* @__PURE__ */ Record(String6, String6), /* @__PURE__ */ transform2({
  decode: toRecord,
  encode: (self) => fromIterable7(globalThis.Object.entries(self).map(([name, value3]) => makeCookieUnsafe(name, value3)))
}))), Headers = /* @__PURE__ */ declare(isHeaders, {
  representation: {
    id: "effect/http/Headers",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.Headers",
    Type: "Headers.Headers",
    importDeclarations: ['import * as Headers from "effect/http/Headers"']
  }),
  expected: "Headers",
  toEquivalence: () => Equivalence6,
  toCodec: () => link()(Record(String6, String6), transform2({
    decode: fromInput3,
    encode: (headers) => ({
      ...headers
    })
  }))
}), RetryAfter = /* @__PURE__ */ Union2([/* @__PURE__ */ Struct({
  _tag: /* @__PURE__ */ tag("Duration"),
  duration: /* @__PURE__ */ Duration.check(/* @__PURE__ */ makeFilter2((d) => isFinite(d) && !isNegative(d), {
    expected: "a finite, non-negative duration"
  }))
}), /* @__PURE__ */ Struct({
  _tag: /* @__PURE__ */ tag("DateTime"),
  dateTime: DateTimeUtc
})]), retryAfterFromString = /* @__PURE__ */ transformEffect2({
  decode: (s, options) => match2(parseRetryAfter(s), {
    onFailure: () => fail5(new InvalidValue({
      expected: "whole non-negative seconds or an HTTP date (RFC 9110 \xA710.2.3)"
    }, s, options)),
    onSuccess: succeed6
  }),
  encode: (self) => succeed6(formatRetryAfter(self))
}), RetryAfterFromString = /* @__PURE__ */ String6.annotate({
  expected: "a Retry-After header value"
}).pipe(/* @__PURE__ */ decodeTo2(RetryAfter, retryAfterFromString)), UrlParams = /* @__PURE__ */ declare(isUrlParams, {
  representation: {
    id: "effect/http/UrlParams",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.UrlParams",
    Type: "UrlParams.UrlParams",
    importDeclarations: ['import * as UrlParams from "effect/http/UrlParams"']
  }),
  expected: "UrlParams",
  toEquivalence: () => Equivalence7,
  toCodec: () => link()(ArraySchema(Tuple2([String6, String6])), transform2({
    decode: make18,
    encode: (self) => self.params.map(([key5, value3]) => [key5, unwrap2(value3)])
  }))
}), JsonFromUrlParamsField = (field, options) => UrlParams.pipe(decodeTo2(fromJsonString2(Unknown2, options), transformEffect2({
  decode: (params2) => match(getFirst(params2, field), {
    onNone: () => fail5(new Pointer([field], new MissingKey(void 0))),
    onSome: succeed6
  }),
  encode: (value3) => succeed6(make18([[field, value3]]))
}))), RecordFromUrlParams = /* @__PURE__ */ UrlParams.pipe(/* @__PURE__ */ decodeTo2(/* @__PURE__ */ Record(String6, /* @__PURE__ */ Union2([String6, /* @__PURE__ */ NonEmptyArray(String6)])), /* @__PURE__ */ transform2({
  decode: toReadonlyRecord,
  encode: fromInput4
})));
function OptionFromOptionalKey(schema) {
  return optionalKey2(schema).pipe(decodeTo2(Option(toType2(schema)), optionFromOptionalKey()));
}
function OptionFromOptional(schema) {
  return optional2(schema).pipe(decodeTo2(Option(toType2(schema)), optionFromOptional()));
}
function OptionFromOptionalNullOr(schema, options) {
  let onNoneEncoding = options === void 0 ? "omit" : options.onNoneEncoding, noneValue = onNoneEncoding === null ? null : void 0;
  return optional2(NullOr(schema)).pipe(decodeTo2(Option(toType2(schema)), transformOptional2({
    decode: (oe) => oe.pipe(filter(isNotNullish), some2),
    encode: onNoneEncoding === "omit" ? flatten : (ot) => some2(getOrElse(flatten(ot), () => noneValue))
  })));
}
function Redacted(value3, options) {
  let label = typeof options?.label == "string" ? options.label : void 0, disallowJsonEncode = options?.disallowJsonEncode === !0, normalizedOptions = label !== void 0 ? disallowJsonEncode ? {
    label,
    disallowJsonEncode: !0
  } : {
    label
  } : disallowJsonEncode ? {
    disallowJsonEncode: !0
  } : void 0, decodeLabel = label !== void 0 ? decodeUnknownEffect(Literal2(label)) : void 0, schema = declareConstructor()([value3], ([value4]) => (input, ast, poptions) => {
    if (isRedacted(input)) {
      let label2 = decodeLabel !== void 0 ? mapErrorEager2(decodeLabel(input.label, poptions), (issue) => new Pointer(["label"], issue)) : void_3;
      return flatMapEager2(label2, () => mapBothEager2(decodeUnknownEffect(value4)(value2(input), poptions), {
        onSuccess: (value5) => make17(value5, {
          label: input.label
        }),
        onFailure: () => new Composite(ast, [new Pointer(["value"], new InvalidValue(void 0, input, poptions))], input, poptions)
      }));
    }
    return fail5(new InvalidType(ast, input, poptions));
  }, {
    representation: {
      id: "effect/schema/Redacted",
      payload: normalizedOptions ?? null
    },
    toCode: ({
      typeParameters
    }) => ({
      runtime: normalizedOptions !== void 0 ? `Schema.Redacted(${typeParameters[0].runtime}, ${format(normalizedOptions)})` : `Schema.Redacted(${typeParameters[0].runtime})`,
      Type: `Redacted.Redacted<${typeParameters[0].Type}>`,
      importDeclarations: ['import * as Redacted from "effect/Redacted"']
    }),
    expected: "Redacted",
    toCodecJson: ([value4]) => link()(value4, {
      decode: transform((e) => make17(e, {
        label
      })),
      encode: disallowJsonEncode ? forbidden((oe) => "Cannot serialize Redacted" + (isSome2(oe) && typeof oe.value.label == "string" ? ` with label: "${oe.value.label}"` : "")) : transform(value2)
    }),
    toEquivalence: ([value4]) => makeEquivalence5(value4)
  });
  return make26(schema.ast, {
    value: value3
  });
}
function RedactedFromValue(value3, options) {
  return decodeTo2(Redacted(toType2(value3), {
    label: options?.label,
    disallowJsonEncode: options?.disallowEncode
  }), {
    decode: transform((t) => make17(t, {
      label: options?.label
    })),
    encode: options?.disallowEncode ? forbidden((oe) => "Cannot encode Redacted" + (isSome2(oe) && typeof oe.value.label == "string" ? ` with label: "${oe.value.label}"` : "")) : transform(value2)
  })(value3);
}
function Result(success, failure) {
  let schema = declareConstructor()([success, failure], ([success2, failure2]) => (input, ast, options) => {
    if (!isResult2(input))
      return fail5(new InvalidType(ast, input, options));
    switch (input._tag) {
      case "Success":
        return mapBothEager2(decodeEffect(success2)(input.success, options), {
          onSuccess: succeed2,
          onFailure: (issue) => makeCompositeAtKey(ast, "success", issue, input, options)
        });
      case "Failure":
        return mapBothEager2(decodeEffect(failure2)(input.failure, options), {
          onSuccess: fail2,
          onFailure: (issue) => makeCompositeAtKey(ast, "failure", issue, input, options)
        });
    }
  }, {
    representation: {
      id: "effect/schema/Result",
      payload: null
    },
    toCode: ({
      typeParameters
    }) => ({
      runtime: `Schema.Result(${typeParameters[0].runtime}, ${typeParameters[1].runtime})`,
      Type: `Result.Result<${typeParameters[0].Type}, ${typeParameters[1].Type}>`,
      importDeclarations: ['import * as Result from "effect/Result"']
    }),
    expected: "Result",
    toCodec: ([success2, failure2]) => link()(Union2([Struct({
      _tag: Literal2("Success"),
      success: success2
    }), Struct({
      _tag: Literal2("Failure"),
      failure: failure2
    })]), transform2({
      decode: (e) => e._tag === "Success" ? succeed2(e.success) : fail2(e.failure),
      encode: (r) => isSuccess2(r) ? {
        _tag: "Success",
        success: r.success
      } : {
        _tag: "Failure",
        failure: r.failure
      }
    }))
  });
  return make26(schema.ast, {
    success,
    failure
  });
}
var semVerStringTransformation = (parse4, format9) => transformEffect2({
  decode: (input, options) => mapErrorEager2(fromResult2(parse4(input)), (error) => new InvalidValue({
    message: error.message
  }, input, options)),
  encode: (value3) => succeed6(format9(value3))
}), SemVerCoreArbitrary = /* @__PURE__ */ Struct({
  major: Natural,
  minor: Natural,
  patch: Natural,
  prerelease: /* @__PURE__ */ ArraySchema(/* @__PURE__ */ Union2([Natural, /* @__PURE__ */ String6.check(/* @__PURE__ */ isPattern2(/^[0-9]*[A-Za-z-][0-9A-Za-z-]*$/))]))
}), semVerFromString = /* @__PURE__ */ semVerStringTransformation(parse2, format7), SemVerString = /* @__PURE__ */ String6.annotate({
  expected: "a string that will be decoded as a SemVer"
}), SemVer = /* @__PURE__ */ declare(isSemVer, {
  representation: {
    id: "effect/schema/SemVer",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.SemVer",
    Type: "SemVer.SemVer",
    importDeclarations: ['import * as SemVer from "effect/SemVer"']
  }),
  expected: "SemVer",
  toCodecArbitrary: () => linkDecoding()(Struct({
    ...SemVerCoreArbitrary.fields,
    build: ArraySchema(String6.check(isPattern2(/^[0-9A-Za-z-]+$/)))
  }), transform(make25)),
  toCodecJson: () => link()(SemVerString, semVerFromString),
  toFormatter: () => format7
}), SemVerFromString = /* @__PURE__ */ SemVerString.pipe(/* @__PURE__ */ decodeTo2(SemVer, semVerFromString)), semVerRangeFromString = /* @__PURE__ */ semVerStringTransformation(parse3, format8), SemVerRangeString = /* @__PURE__ */ String6.annotate({
  expected: "a string that will be decoded as a SemVer range"
}), SemVerRange = /* @__PURE__ */ declare(isSemVerRange, {
  representation: {
    id: "effect/schema/SemVerRange",
    payload: null
  },
  toCode: () => ({
    runtime: "Schema.SemVerRange",
    Type: "SemVerRange.SemVerRange",
    importDeclarations: ['import * as SemVerRange from "effect/SemVerRange"']
  }),
  expected: "SemVerRange",
  toCodecArbitrary: () => linkDecoding()(ArraySchema(ArraySchema(Struct({
    operator: Literals(["", "=", "<", "<=", ">", ">=", "~", "^"]),
    version: SemVerCoreArbitrary
  })).check(isMinLength(1))), transform((sets) => parseUnsafe(sets.map((set5) => set5.map(({
    operator,
    version
  }) => `${operator}${format7(make25(version))}`).join(" ")).join(" || ")))),
  toCodecJson: () => link()(SemVerRangeString, semVerRangeFromString),
  toFormatter: () => format8
}), SemVerRangeFromString = /* @__PURE__ */ SemVerRangeString.pipe(/* @__PURE__ */ decodeTo2(SemVerRange, semVerRangeFromString)), immerable = /* @__PURE__ */ globalThis.Symbol.for("immer-draftable"), payloadToken = {};
function makeClass(Inherited, identifier2, struct2, annotations, proto) {
  let getClassSchema = getClassSchemaFactory(struct2, identifier2, annotations), ClassTypeId = getClassTypeId(identifier2), out = class extends Inherited {
    constructor(...[input, options]) {
      let payload = options?.["~payload"], value3 = payload?.token === payloadToken ? payload.value : struct2.make(input ?? {}, options);
      super(value3, {
        ...options,
        disableChecks: !0,
        "~payload": {
          token: payloadToken,
          value: value3
        }
      });
    }
    static [TypeId36] = TypeId36;
    get [ClassTypeId]() {
      return ClassTypeId;
    }
    static [immerable] = !0;
    static identifier = identifier2;
    static fields = struct2.fields;
    static get ast() {
      return getClassSchema(this).ast;
    }
    static pipe() {
      return pipeArguments(this, arguments);
    }
    static rebuild(ast) {
      return getClassSchema(this).rebuild(ast);
    }
    static make(input, options) {
      return makeClassSync(toType(getClassSchema(this).ast), input ?? {}, options, (fields) => makeClassTrusted(this, fields));
    }
    static makeOption(input, options) {
      return makeOption(getClassSchema(this))(input ?? {}, options);
    }
    static makeEffect(input, options) {
      return getClassSchema(this).makeEffect(input ?? {}, options);
    }
    static annotate(annotations2) {
      return this.rebuild(annotate(this.ast, annotations2));
    }
    static annotateKey(annotations2) {
      return this.rebuild(annotateKey(this.ast, annotations2));
    }
    static check(...checks) {
      return this.rebuild(appendChecks(this.ast, checks));
    }
    static extend(identifier3) {
      return (schema, annotations2) => {
        let extension = isStruct(schema) ? schema : Struct(schema), fields = {
          ...struct2.fields,
          ...extension.fields
        }, ast = struct(fields, struct2.ast.checks, {
          identifier: identifier3
        });
        return makeClass(this, identifier3, makeStruct(appendChecks(ast, extension.ast.checks), fields), annotations2, proto);
      };
    }
    static mapFields(f, options) {
      return struct2.mapFields(f, options);
    }
  };
  return proto !== void 0 && Object.assign(out.prototype, proto(identifier2)), out;
}
function makeClassTrusted(self, fields) {
  return new self(fields, {
    "~payload": {
      token: payloadToken,
      value: fields
    }
  });
}
function getClassTransformation(self) {
  return new Transformation(transform((input) => makeClassTrusted(self, input)), passthrough2());
}
function getClassTypeId(identifier2) {
  return `~effect/Schema/Class/${identifier2}`;
}
function getClassSchemaFactory(from, identifier2, annotations) {
  let memo;
  return (self) => {
    if (memo !== void 0)
      return memo;
    let ClassTypeId = getClassTypeId(identifier2), isClassValue = (input) => input instanceof self || hasProperty(input, ClassTypeId), transformation = getClassTransformation(self), to = make26(new Declaration([from.ast], () => (input, ast, options) => isClassValue(input) ? succeed6(input) : fail5(new InvalidType(ast, input, options)), {
      identifier: identifier2,
      [CONSTRUCTOR_ANNOTATION_KEY]: ([from2]) => ({
        isConstructed: isClassValue,
        link: new Link(from2, transformation)
      }),
      toCodec: ([from2]) => new Link(from2.ast, transformation),
      toEquivalence: ([from2]) => from2,
      toFormatter: ([from2]) => (t) => `${self.identifier}(${from2(t)})`,
      [SENTINELS_ANNOTATION_KEY]: collectSentinels(from.ast),
      ...annotations
    }));
    return memo = decodeTo2(to, transformation)(from);
  };
}
function isStruct(schema) {
  return isSchema(schema);
}
var Class4 = (identifier2) => (schema, annotations) => {
  let struct2 = isStruct(schema) ? schema : Struct(schema);
  return makeClass(Class3, identifier2, struct2, annotations, (identifier3) => ({
    toString() {
      return `${identifier3}(${format({
        ...this
      })})`;
    }
  }));
}, TaggedClass = (identifier2) => (tagValue, schema, annotations) => {
  let struct2 = isStruct(schema) ? schema.mapFields((fields) => ({
    _tag: tag(tagValue),
    ...fields
  }), {
    unsafePreserveChecks: !0
  }) : TaggedStruct(tagValue, schema);
  return Class4(identifier2 ?? tagValue)(struct2, annotations);
}, Error4 = (identifier2) => (schema, annotations) => {
  let struct2 = isStruct(schema) ? schema : Struct(schema);
  return makeClass(Error2, identifier2, struct2, annotations, (identifier3) => ({
    name: identifier3
  }));
}, TaggedError3 = (identifier2) => (tagValue, schema, annotations) => {
  let struct2 = isStruct(schema) ? schema.mapFields((fields) => ({
    _tag: tag(tagValue),
    ...fields
  }), {
    unsafePreserveChecks: !0
  }) : TaggedStruct(tagValue, schema);
  return Error4(identifier2 ?? tagValue)(struct2, annotations);
};
function overrideToFormatter(toFormatter3) {
  return (self) => self.annotate({
    toFormatter: toFormatter3
  });
}
function toFormatter2(schema, options) {
  return toFormatter(schema.ast, options);
}
function overrideToEquivalence(toEquivalence3) {
  return (self) => self.annotate({
    toEquivalence: toEquivalence3
  });
}
function toEquivalence2(schema) {
  return toEquivalence(schema.ast);
}
function toRepresentation2(schema, options) {
  return toRepresentation(schema.ast, options);
}
function toJsonSchemaDocument3(schema, options) {
  let document = toRepresentation(toCodecJsonAST(schema.ast), options);
  return toJsonSchemaDocument(document, options);
}
var toCodecJson2 = toCodecJson, toCodecIso2 = toCodecIso, toCodecStringTree2 = toCodecStringTree, toCodecArrayFromSingle2 = toCodecArrayFromSingle, toCodecGoJson2 = toCodecGoJson;
function toEncoderXml2(codec, options) {
  return toEncoderXml(codec, options);
}
function toIso2(schema) {
  return toIso(schema);
}
function toIsoSource2(schema) {
  return toIsoSource(schema);
}
function toIsoFocus2(schema) {
  return toIsoFocus(schema);
}
function overrideToCodecIso(to, transformation) {
  return (schema) => make26(annotate(schema.ast, {
    toCodecIso: () => new Link(to.ast, makeTransformation(transformation))
  }), {
    schema
  });
}
function toDifferJsonPatch2(schema) {
  return toDifferJsonPatch(schema);
}
function Tree(node) {
  let Tree$ref = suspend4(() => Tree2), Tree2 = Union2([node, ArraySchema(Tree$ref), Record(String6, Tree$ref)]);
  return Tree2;
}
var Json2 = /* @__PURE__ */ make26(/* @__PURE__ */ annotate(Json, {
  toCode: () => ({
    runtime: "Schema.Json",
    Type: "Schema.Json"
  })
})), JsonObject = /* @__PURE__ */ Record(String6, Json2), JsonError = /* @__PURE__ */ Struct({
  message: String6,
  name: /* @__PURE__ */ optionalKey2(String6),
  stack: /* @__PURE__ */ optionalKey2(String6),
  cause: /* @__PURE__ */ optionalKey2(Json2)
}), MutableJson2 = /* @__PURE__ */ make26(/* @__PURE__ */ annotate(MutableJson, {
  toCode: () => ({
    runtime: "Schema.MutableJson",
    Type: "Schema.MutableJson"
  })
}));
function resolveAnnotations(schema) {
  return resolve(schema.ast);
}
function resolveAnnotationsKey(schema) {
  return schema.ast.context?.annotations;
}

// ../../node_modules/effect/dist/FiberMap.js
var FiberMap_exports = {};
__export(FiberMap_exports, {
  awaitEmpty: () => awaitEmpty,
  clear: () => clear,
  get: () => get5,
  getUnsafe: () => getUnsafe3,
  has: () => has6,
  hasUnsafe: () => hasUnsafe,
  isFiberMap: () => isFiberMap,
  join: () => join2,
  make: () => make27,
  makeRuntime: () => makeRuntime,
  makeRuntimePromise: () => makeRuntimePromise,
  remove: () => remove6,
  run: () => run3,
  runtime: () => runtime,
  runtimePromise: () => runtimePromise,
  set: () => set4,
  setUnsafe: () => setUnsafe,
  size: () => size7
});
var TypeId37 = "~effect/FiberMap", isFiberMap = (u) => hasProperty(u, TypeId37), Proto8 = {
  [TypeId37]: TypeId37,
  [Symbol.iterator]() {
    return this.state._tag === "Closed" ? empty2() : this.state.backing[Symbol.iterator]();
  },
  ...PipeInspectableProto,
  toJSON() {
    return {
      _id: "FiberMap",
      state: this.state
    };
  }
}, makeUnsafe8 = (backing, deferred) => {
  let self = Object.create(Proto8);
  return self.state = {
    _tag: "Open",
    backing,
    fibers: /* @__PURE__ */ new Set()
  }, self.deferred = deferred, self;
}, make27 = () => acquireRelease2(sync3(() => makeUnsafe8(empty5(), makeUnsafe2())), (map11) => suspend3(() => {
  let state = map11.state;
  return state._tag === "Closed" ? void_3 : (map11.state = {
    _tag: "Closed"
  }, interruptAll(state.fibers).pipe(into(map11.deferred)));
})), makeRuntime = () => flatMap5(make27(), (self) => runtime(self)()), makeRuntimePromise = () => flatMap5(make27(), (self) => runtimePromise(self)()), internalFiberId = -1, isInternalInterruption = /* @__PURE__ */ toPredicate(/* @__PURE__ */ compose(filterInterruptors, /* @__PURE__ */ has2(internalFiberId))), setUnsafe = /* @__PURE__ */ dual((args2) => isFiberMap(args2[0]), (self, key5, fiber3, options) => {
  if (self.state._tag === "Closed") {
    fiber3.interruptUnsafe(internalFiberId);
    return;
  }
  let previous = get2(self.state.backing, key5);
  if (previous._tag === "Some") {
    if (previous.value === fiber3)
      return;
    if (options?.onlyIfMissing === !0) {
      fiber3.interruptUnsafe(internalFiberId);
      return;
    }
  }
  set(self.state.backing, key5, fiber3), self.state.fibers.add(fiber3), previous._tag === "Some" && previous.value.interruptUnsafe(internalFiberId), fiber3.addObserver((exit3) => {
    if (self.state._tag === "Closed")
      return;
    self.state.fibers.delete(fiber3);
    let current = get2(self.state.backing, key5);
    isSome2(current) && fiber3 === current.value && remove(self.state.backing, key5), isFailure4(exit3) && (options?.propagateInterruption === !0 ? !isInternalInterruption(exit3.cause) : !hasInterruptsOnly2(exit3.cause)) && doneUnsafe(self.deferred, exit3);
  });
}), set4 = /* @__PURE__ */ dual((args2) => isFiberMap(args2[0]), (self, key5, fiber3, options) => sync3(() => setUnsafe(self, key5, fiber3, options))), getUnsafe3 = /* @__PURE__ */ dual(2, (self, key5) => self.state._tag === "Closed" ? none2() : get2(self.state.backing, key5)), get5 = /* @__PURE__ */ dual(2, (self, key5) => suspend3(() => succeed6(getUnsafe3(self, key5)))), hasUnsafe = /* @__PURE__ */ dual(2, (self, key5) => self.state._tag === "Closed" ? !1 : has3(self.state.backing, key5)), has6 = /* @__PURE__ */ dual(2, (self, key5) => sync3(() => hasUnsafe(self, key5))), remove6 = /* @__PURE__ */ dual(2, (self, key5) => suspend3(() => {
  if (self.state._tag === "Closed")
    return void_3;
  let fiber3 = get2(self.state.backing, key5);
  return fiber3._tag === "None" ? void_3 : interruptAs(fiber3.value, internalFiberId);
})), clear = (self) => suspend3(() => self.state._tag === "Closed" ? void_3 : interruptAllAs(values(self.state.backing), internalFiberId)), constInterruptedFiber = /* @__PURE__ */ (function() {
  let fiber3;
  return () => (fiber3 === void 0 && (fiber3 = runFork2(interrupt2)), fiber3);
})(), run3 = function() {
  let self = arguments[0];
  if (isEffect2(arguments[2]))
    return runImpl(self, arguments[1], arguments[2], arguments[3]);
  let key5 = arguments[1], options = arguments[2];
  return (effect2) => runImpl(self, key5, effect2, options);
}, runImpl = (self, key5, effect2, options) => withFiber2((parent) => {
  if (self.state._tag === "Closed")
    return interrupt2;
  if (options?.onlyIfMissing === !0 && hasUnsafe(self, key5))
    return sync3(constInterruptedFiber);
  let fiber3 = forkUnsafe(parent, effect2, options?.startImmediately ?? !0, !0);
  return setUnsafe(self, key5, fiber3, options), succeed6(fiber3);
}), runtime = (self) => () => map8(context2(), (services) => {
  let runFork3 = runForkWith2(services);
  return (key5, effect2, options) => {
    if (self.state._tag === "Closed")
      return constInterruptedFiber();
    if (options?.onlyIfMissing === !0 && hasUnsafe(self, key5))
      return constInterruptedFiber();
    let fiber3 = runFork3(effect2, options);
    return setUnsafe(self, key5, fiber3, options), fiber3;
  };
}), runtimePromise = (self) => () => map8(runtime(self)(), (runFork3) => (key5, effect2, options) => new Promise((resolve3, reject) => runFork3(key5, effect2, options).addObserver((exit3) => {
  isSuccess4(exit3) ? resolve3(exit3.value) : reject(squash(exit3.cause));
}))), size7 = (self) => sync3(() => self.state._tag === "Closed" ? 0 : size(self.state.backing)), join2 = (self) => _await(self.deferred), awaitEmpty = (self) => whileLoop2({
  while: () => self.state._tag === "Open" && size(self.state.backing) > 0,
  body: () => await_(headUnsafe(self)[1]),
  step: constVoid
});

// ../../node_modules/effect/dist/ManagedRuntime.js
var ManagedRuntime_exports = {};
__export(ManagedRuntime_exports, {
  isManagedRuntime: () => isManagedRuntime,
  make: () => make28
});
var TypeId38 = "~effect/ManagedRuntime", isManagedRuntime = (input) => hasProperty(input, TypeId38), DisposingRuntimes = /* @__PURE__ */ Reference("effect/ManagedRuntime/DisposingRuntimes", {
  defaultValue: () => /* @__PURE__ */ new Set()
}), make28 = (layer, options) => {
  let memoMap = options?.memoMap ?? makeMemoMapUnsafe(), scope3 = makeUnsafe3("sequential"), layerScope = forkUnsafe2(scope3, "sequential"), fiberScope = forkUnsafe2(scope3, "parallel"), managedFibers = /* @__PURE__ */ new WeakSet(), disposingFibers = /* @__PURE__ */ new WeakSet(), defaultRunOptions = {
    onFiberStart(fiber3) {
      managedFibers.add(fiber3), !disposingFibers.has(fiber3) && runIn(fiber3, fiberScope);
    }
  }, mergeRunOptions = (options2) => options2 ? {
    ...options2,
    onFiberStart: options2.onFiberStart ? (fiber3) => {
      defaultRunOptions.onFiberStart(fiber3), options2.onFiberStart(fiber3);
    } : defaultRunOptions.onFiberStart
  } : defaultRunOptions, buildFiber, disposed, contextEffect = withFiber2((fiber3) => (buildFiber || (buildFiber = runFork2(tap4(buildWithMemoMap(layer, memoMap, layerScope), (context3) => sync3(() => {
    self.cachedContext = context3;
  })), {
    scheduler: fiber3.cache.scheduler,
    // Unlike requests, the build joins fiberScope even if it disposed the
    // runtime, so disposal still interrupts it.
    onFiberStart(fiber4) {
      managedFibers.add(fiber4), runIn(fiber4, fiberScope);
    }
  })), flatten4(await_(buildFiber)))), self = {
    [TypeId38]: TypeId38,
    memoMap,
    scope: scope3,
    contextEffect,
    cachedContext: void 0,
    context() {
      return self.cachedContext === void 0 ? runPromise2(self.contextEffect) : Promise.resolve(self.cachedContext);
    },
    dispose() {
      return runPromise2(self.disposeEffect);
    },
    [Symbol.asyncDispose]() {
      return self.dispose();
    },
    disposeEffect: withFiber2((fiber3) => {
      if (disposed !== void 0) {
        if (fiber3.getRef(DisposingRuntimes).has(self)) return void_3;
        for (let current = fiber3; current; current = current._parent)
          if (managedFibers.has(current)) return void_3;
        return _await(disposed);
      }
      fiberEnterUninterruptibleUnsafe(fiber3);
      let done4 = disposed = makeUnsafe2();
      for (let current = fiber3; current; current = current._parent)
        disposingFibers.add(current), scopeRemoveFinalizerUnsafe(fiberScope, current);
      return self.contextEffect = die3("ManagedRuntime disposed"), self.cachedContext = void 0, close(self.scope, void_2).pipe(provideService2(DisposingRuntimes, new Set(fiber3.getRef(DisposingRuntimes)).add(self)), ensuring2(done3(done4, void_2)));
    }),
    runFork(effect2, options2) {
      return self.cachedContext === void 0 ? runFork2(provide5(self, effect2), mergeRunOptions(options2)) : runForkWith2(self.cachedContext)(effect2, mergeRunOptions(options2));
    },
    runCallback(effect2, options2) {
      return self.cachedContext === void 0 ? runCallback2(provide5(self, effect2), mergeRunOptions(options2)) : runCallbackWith2(self.cachedContext)(effect2, mergeRunOptions(options2));
    },
    runSyncExit(effect2) {
      return self.cachedContext === void 0 ? runSyncExit2(provide5(self, effect2)) : runSyncExitWith2(self.cachedContext)(effect2);
    },
    runSync(effect2) {
      return self.cachedContext === void 0 ? runSync2(provide5(self, effect2)) : runSyncWith2(self.cachedContext)(effect2);
    },
    runPromiseExit(effect2, options2) {
      return self.cachedContext === void 0 ? runPromiseExit2(provide5(self, effect2), mergeRunOptions(options2)) : runPromiseExitWith2(self.cachedContext)(effect2, mergeRunOptions(options2));
    },
    runPromise(effect2, options2) {
      return self.cachedContext === void 0 ? runPromise2(provide5(self, effect2), mergeRunOptions(options2)) : runPromiseWith2(self.cachedContext)(effect2, mergeRunOptions(options2));
    }
  };
  return self;
};
function provide5(managed, effect2) {
  return flatMap5(managed.contextEffect, (context3) => provideContext2(effect2, context3));
}

// src/review-indicator.ts
var createReviewIndicator = Effect_exports.fn("ReviewIndicator.create")(function* (render) {
  let clock = yield* Clock_exports.Clock, pulses = yield* FiberMap_exports.make(), enabled, disposed = !1;
  return render({ enabled: void 0, dimmed: !1 }), yield* Effect_exports.addFinalizer(() => Effect_exports.sync(() => {
    disposed = !0;
  })), { update: Effect_exports.fn("ReviewIndicator.update")(function* (next2) {
    if (disposed || next2 === enabled) return;
    let previous = enabled;
    if (enabled = next2, yield* FiberMap_exports.remove(pulses, "pulse"), disposed || (render({ enabled, dimmed: !1 }), previous === void 0 || next2 === void 0)) return;
    let ticks = 0, blink = Effect_exports.gen(function* () {
      yield* clock.sleep(Duration_exports.millis(250)), ticks++, disposed || render({ enabled, dimmed: ticks < 4 && ticks % 2 === 1 });
    }).pipe(Effect_exports.repeat(Schedule_exports.recurs(3)), Effect_exports.asVoid);
    yield* FiberMap_exports.run(pulses, "pulse", blink);
  }) };
});

// src/review-state.ts
var ReviewSnapshot = Schema_exports.Struct({ enabled: Schema_exports.Boolean }), ReviewStatus = Schema_exports.Struct({
  enabled: Schema_exports.optionalKey(Schema_exports.Boolean),
  problem: Schema_exports.optionalKey(Schema_exports.String),
  idle: Schema_exports.optionalKey(Schema_exports.String),
  warning: Schema_exports.optionalKey(Schema_exports.String)
}), inactiveReason = (status) => status.problem ?? status.idle;

// src/review-presentation.ts
var ReviewPresentationError = class extends Schema_exports.TaggedError()("ReviewPresentationError", {
  message: Schema_exports.String
}) {
}, ANSWER_TIMEOUT = "10 seconds", ReviewPresentation = class _ReviewPresentation extends Context_exports.Service()("@jevvy/permissions/review-presentation/ReviewPresentation") {
  static layer = (host) => Layer_exports.effect(_ReviewPresentation, Effect_exports.gen(function* () {
    let mutex = yield* Semaphore_exports.make(1), refreshing = yield* Semaphore_exports.make(1), indicator = yield* createReviewIndicator(host.render), disposed = !1, reportedProblem, shown, report = (problem) => {
      disposed || problem === reportedProblem || (reportedProblem = problem, problem !== void 0 && host.report(problem));
    }, persistedToggle = Effect_exports.forkDetach(host.toggle).pipe(Effect_exports.flatMap(Fiber_exports.join)), operate = Effect_exports.fn("ReviewPresentation.operate")(function* (operation) {
      if (disposed) return;
      let state = yield* (operation === "toggle" ? persistedToggle : host.read).pipe(
        Effect_exports.timeoutOrElse({ duration: ANSWER_TIMEOUT, orElse: () => new ReviewPresentationError({ message: "Jevvy did not answer in time." }) }),
        Effect_exports.match({
          onSuccess: (status) => status,
          onFailure: (error) => ({ problem: error.message })
        })
      );
      if (disposed) return;
      let inactive = inactiveReason(state);
      if (shown = inactive === void 0 ? state.enabled : void 0, yield* indicator.update(shown), operation !== "read") {
        let answer = inactive ?? state.warning;
        answer !== void 0 && (reportedProblem = void 0, report(answer));
      } else report(state.problem ?? state.warning);
      return state;
    }, mutex.withPermits(1)), refresh = Effect_exports.fn("ReviewPresentation.refresh")(function* () {
      disposed || (yield* operate("read"));
    }, refreshing.withPermitsIfAvailable(1), Effect_exports.asVoid);
    return yield* refresh().pipe(Effect_exports.repeat(Schedule_exports.spaced("2 seconds")), Effect_exports.forkScoped), yield* Effect_exports.addFinalizer(() => Effect_exports.sync(() => {
      disposed = !0;
    })), _ReviewPresentation.of({
      refresh: refresh(),
      toggle: Effect_exports.suspend(() => operate(shown === void 0 ? "explain" : "toggle"))
    });
  }));
};

// src/claude/controls.js
var decodeState = Schema_exports.decodeUnknownSync(Schema_exports.fromJsonString(Schema_exports.Struct({
  status: ReviewStatus,
  transcriptNotes: Schema_exports.optionalKey(Schema_exports.Boolean)
}))), decodeReview = Schema_exports.decodeUnknownSync(Schema_exports.fromJsonString(Schema_exports.Struct({
  systemMessage: Schema_exports.String,
  hookSpecificOutput: Schema_exports.optionalKey(Schema_exports.Struct({
    decision: Schema_exports.Struct({ behavior: Schema_exports.Literals(["allow"]) })
  }))
}))), runOptions = { scheduler: new Scheduler_exports.MixedScheduler("sync") }, dispose = (runtime2) => runtime2 === void 0 ? Promise.resolve() : Effect_exports.runPromise(runtime2.disposeEffect, runOptions);
async function control($, operation) {
  let result3 = await $.process.run(["node", `${$.plugin.root}/dist/claude-control.js`, operation], { timeoutMs: 5e3 });
  if (result3.exitCode !== 0) throw new Error("Jevvy control is unavailable");
  return decodeState(result3.stdout);
}
async function reviewWithNote($, event) {
  try {
    let result3 = await $.process.run(["node", `${$.plugin.root}/dist/claude-hook.js`], {
      stdin: JSON.stringify(event),
      timeoutMs: 1e4
    });
    return decodeReview(result3.stdout);
  } catch {
    return;
  }
}
function nativeClock($) {
  let base = Clock_exports.Clock.defaultValue();
  return {
    currentTimeMillisUnsafe: () => base.currentTimeMillisUnsafe(),
    currentTimeMillis: base.currentTimeMillis,
    currentTimeNanosUnsafe: () => base.currentTimeNanosUnsafe(),
    currentTimeNanos: base.currentTimeNanos,
    monotonicTimeNanosUnsafe: () => base.monotonicTimeNanosUnsafe(),
    monotonicTimeNanos: base.monotonicTimeNanos,
    sleep: (duration2) => {
      let milliseconds = Duration_exports.toMillis(duration2);
      return milliseconds <= 0 ? Effect_exports.yieldNow : Number.isFinite(milliseconds) ? Effect_exports.callback((resume) => {
        let timer = $.clock.after(milliseconds, () => resume(Effect_exports.void));
        return Effect_exports.sync(() => timer.cancel());
      }) : Effect_exports.never;
    }
  };
}
function register(on) {
  let state = { enabled: void 0, dimmed: !1 }, runtime2, transcriptNotes = !1, remember = (current) => (transcriptNotes = current.transcriptNotes === !0, current.status);
  on("session.start", async ($, event, next2) => {
    let previous = runtime2, current = ManagedRuntime_exports.make(ReviewPresentation.layer({
      read: Effect_exports.tryPromise({
        try: () => control($, "read").then(remember),
        catch: () => new ReviewPresentationError({ message: "Could not read Jevvy's global configuration. Run npx @jevvy/permissions init or fix the configuration." })
      }),
      toggle: Effect_exports.tryPromise({
        try: () => control($, "toggle").then(remember),
        catch: () => new ReviewPresentationError({ message: "Could not update Jevvy's global configuration. Check that it is writable and try again." })
      }),
      render: (value3) => {
        state = value3, $.ui.invalidate("ui.render");
      },
      report: (message) => $.ui.toast(message)
    }).pipe(Layer_exports.provideMerge(Layer_exports.succeed(Clock_exports.Clock, nativeClock($)))));
    return runtime2 = current, await dispose(previous), runtime2 !== current || (await current.runPromise(ReviewPresentation, runOptions), runtime2 !== current) || await $.command.register({ name: "jevvy", description: "Toggle Jevvy", immediate: !0 }), next2(event);
  }), on("command.run", { command: "jevvy" }, async ($) => {
    let current = runtime2;
    return current !== void 0 && await current.runPromise(Effect_exports.gen(function* () {
      let status = yield* (yield* ReviewPresentation).toggle;
      status !== void 0 && inactiveReason(status) === void 0 && $.ui.toast(`Jevvy ${status.enabled ? "enabled" : "disabled"}`);
    }), runOptions), {};
  }), on("classic.PermissionRequest", async ($, event, next2) => {
    if (!transcriptNotes || state.enabled !== !0 || event.tool_name !== "Bash") return next2(event);
    let review = await reviewWithNote($, event);
    if (review === void 0) return next2(event);
    $.ui.log(review.systemMessage.replace(/^Jevvy: /, ""));
    let result3 = await next2({ ...event, jevvy_reviewed: !0 }), decision = result3.decision ?? review.hookSpecificOutput?.decision;
    return decision === void 0 ? result3 : { ...result3, decision };
  }), on("ui.render", { component: "SessionMode", surface: "terminal" }, async ($, event, next2) => {
    let original = await next2(event), enabled = state.enabled, badge = h("Text", { color: enabled === void 0 ? "gray" : enabled ? "green" : "red", dimColor: state.dimmed }, "Jevvy");
    return h("Box", { gap: 1 }, original, badge);
  }), on("session.end", async ($, event, next2) => {
    let previous = runtime2;
    return runtime2 = void 0, await dispose(previous), next2(event);
  });
}
export {
  register
};
