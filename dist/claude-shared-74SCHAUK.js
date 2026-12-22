import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);
import {
  ArraySchema,
  BadArgument,
  BaseProto,
  Boolean,
  Cache_exports,
  Class,
  Clock,
  Clock_exports,
  CurrentRedactedNames,
  CurrentRedactedNames2,
  DisablePropagation,
  Done,
  Duration_exports,
  Effect_exports,
  Exit_exports,
  FileSystem,
  FileSystem_exports,
  FileTypeId,
  Finite,
  JevProvider,
  JevProviderError,
  JevProviderFailure,
  JevRequest,
  JevResult,
  Json,
  Literal,
  Literals,
  NodeInspectSymbol,
  NonEmptyString,
  NoulAnswer,
  NoulQuestion,
  Number as Number2,
  Option_exports,
  Path,
  Path_exports,
  Prototype,
  Record,
  Redacted,
  Ref_exports,
  Reference,
  Schema_exports,
  Service,
  Stdio,
  String as String2,
  Struct,
  TaggedError,
  TaggedError2,
  TracerTimingEnabled,
  URLFromString,
  Union,
  Unknown,
  UnknownError,
  WatchBackend,
  __commonJS,
  __require,
  __toESM,
  _await,
  acquireRelease,
  addFinalizer,
  all,
  all2,
  andThen,
  as,
  asSome,
  badArgument,
  bytes,
  cached,
  callback,
  callback2,
  catchCauseIf,
  catchDone,
  catchReason,
  catchTag,
  constFalse,
  constTrue,
  constVoid,
  contextWith,
  currentTimeMillis,
  decodeEffect,
  decodeText2 as decodeText,
  decodeUnknownEffect,
  decodeUnknownOption,
  done,
  doneUnsafe,
  drainFork,
  dual,
  effect,
  effectify,
  empty2 as empty,
  empty3 as empty2,
  encodeEffect,
  encodeUnknownEffect,
  endUnsafe,
  ensuring,
  ensuring2,
  fail,
  fail3 as fail2,
  fail4 as fail3,
  fail5 as fail4,
  fail6 as fail5,
  failCause2 as failCause,
  failCauseUnsafe,
  failSync,
  flatMap,
  flatMap2,
  fn,
  fnUntraced,
  forever,
  format,
  fromBody,
  fromChannel,
  fromChannel2,
  fromEnv,
  fromInput,
  fromInput2,
  fromJsonString,
  fromNullishOr,
  fromReadableStream,
  fromRecordUnsafe,
  fromSetCookie,
  fromTransform,
  gen,
  get3 as get,
  getOrElse,
  getOrThrow,
  getOrUndefined,
  getOrUndefined2,
  getStackTraceLimit,
  getUnsafe,
  hasInterrupts,
  hasProperty,
  identity,
  ignore,
  interrupt,
  interruptWhen,
  is,
  isDoneCause,
  isFailure,
  isFinite,
  isGreaterThan,
  isJevProviderError,
  isMaxLength,
  isMaxProperties,
  isMinLength,
  isMinProperties,
  isNone,
  isPattern,
  isPropertyNames,
  isRedacted,
  isRedactedName,
  isSome,
  isString,
  isSuccess,
  make10 as make4,
  make11 as make5,
  make4 as make,
  make8 as make2,
  make9 as make3,
  makeFormatterStandardSchemaV1,
  makeUnsafe,
  makeUnsafe2,
  map,
  map2,
  mapDone,
  mapError,
  match,
  match2,
  matchCauseEffect,
  matchEffect,
  merge,
  merge3 as merge2,
  mkArrayBuffer,
  mkString,
  never,
  nominal,
  none,
  observeReview,
  of,
  offer,
  offerUnsafe,
  onError,
  onInterrupt,
  option2 as option,
  optional,
  optionalKey,
  orDie,
  orElse,
  orElseSucceed,
  pipe,
  pipeArguments,
  provide3 as provide,
  providerFailureOf,
  raceFirst,
  redact,
  redactUrl,
  remove,
  runCollect,
  runDrain,
  runFork,
  runSync,
  scoped,
  serviceOption,
  set,
  setAll,
  setAll2,
  setStackTraceLimit,
  some,
  splitLines,
  stringOrRedacted,
  succeed,
  succeed3 as succeed2,
  succeed5 as succeed3,
  suspend,
  suspend2,
  sync,
  systemError,
  tap,
  timeout,
  toCodecJson,
  toNumber,
  toReadableStreamEffect,
  tryPromise,
  try_,
  try_2,
  undefined_,
  uninterruptibleMask,
  unwrap,
  unwrap2,
  updateContext,
  useSpan,
  value,
  void_2 as void_,
  withDecodingDefaultKey,
  withFiber,
  withParentSpan
} from "./claude-shared-HZS6XFYF.js";

// ../../node_modules/graceful-fs/polyfills.js
var require_polyfills = __commonJS({
  "../../node_modules/graceful-fs/polyfills.js"(exports, module) {
    var constants2 = __require("constants"), origCwd = process.cwd, cwd = null, platform = process.env.GRACEFUL_FS_PLATFORM || process.platform;
    process.cwd = function() {
      return cwd || (cwd = origCwd.call(process)), cwd;
    };
    try {
      process.cwd();
    } catch {
    }
    typeof process.chdir == "function" && (chdir = process.chdir, process.chdir = function(d) {
      cwd = null, chdir.call(process, d);
    }, Object.setPrototypeOf && Object.setPrototypeOf(process.chdir, chdir));
    var chdir;
    module.exports = patch;
    function patch(fs2) {
      constants2.hasOwnProperty("O_SYMLINK") && process.version.match(/^v0\.6\.[0-2]|^v0\.5\./) && patchLchmod(fs2), fs2.lutimes || patchLutimes(fs2), fs2.chown = chownFix(fs2.chown), fs2.fchown = chownFix(fs2.fchown), fs2.lchown = chownFix(fs2.lchown), fs2.chmod = chmodFix(fs2.chmod), fs2.fchmod = chmodFix(fs2.fchmod), fs2.lchmod = chmodFix(fs2.lchmod), fs2.chownSync = chownFixSync(fs2.chownSync), fs2.fchownSync = chownFixSync(fs2.fchownSync), fs2.lchownSync = chownFixSync(fs2.lchownSync), fs2.chmodSync = chmodFixSync(fs2.chmodSync), fs2.fchmodSync = chmodFixSync(fs2.fchmodSync), fs2.lchmodSync = chmodFixSync(fs2.lchmodSync), fs2.stat = statFix(fs2.stat), fs2.fstat = statFix(fs2.fstat), fs2.lstat = statFix(fs2.lstat), fs2.statSync = statFixSync(fs2.statSync), fs2.fstatSync = statFixSync(fs2.fstatSync), fs2.lstatSync = statFixSync(fs2.lstatSync), fs2.chmod && !fs2.lchmod && (fs2.lchmod = function(path, mode, cb) {
        cb && process.nextTick(cb);
      }, fs2.lchmodSync = function() {
      }), fs2.chown && !fs2.lchown && (fs2.lchown = function(path, uid, gid, cb) {
        cb && process.nextTick(cb);
      }, fs2.lchownSync = function() {
      }), platform === "win32" && (fs2.rename = typeof fs2.rename != "function" ? fs2.rename : (function(fs$rename) {
        function rename3(from, to, cb) {
          var start = Date.now(), backoff = 0;
          fs$rename(from, to, function CB(er) {
            if (er && (er.code === "EACCES" || er.code === "EPERM" || er.code === "EBUSY") && Date.now() - start < 6e4) {
              setTimeout(function() {
                fs2.stat(to, function(stater, st) {
                  stater && stater.code === "ENOENT" ? fs$rename(from, to, CB) : cb(er);
                });
              }, backoff), backoff < 100 && (backoff += 10);
              return;
            }
            cb && cb(er);
          });
        }
        return Object.setPrototypeOf && Object.setPrototypeOf(rename3, fs$rename), rename3;
      })(fs2.rename)), fs2.read = typeof fs2.read != "function" ? fs2.read : (function(fs$read) {
        function read2(fd, buffer2, offset, length, position, callback_) {
          var callback3;
          if (callback_ && typeof callback_ == "function") {
            var eagCounter = 0;
            callback3 = function(er, _, __) {
              if (er && er.code === "EAGAIN" && eagCounter < 10)
                return eagCounter++, fs$read.call(fs2, fd, buffer2, offset, length, position, callback3);
              callback_.apply(this, arguments);
            };
          }
          return fs$read.call(fs2, fd, buffer2, offset, length, position, callback3);
        }
        return Object.setPrototypeOf && Object.setPrototypeOf(read2, fs$read), read2;
      })(fs2.read), fs2.readSync = typeof fs2.readSync != "function" ? fs2.readSync : /* @__PURE__ */ (function(fs$readSync) {
        return function(fd, buffer2, offset, length, position) {
          for (var eagCounter = 0; ; )
            try {
              return fs$readSync.call(fs2, fd, buffer2, offset, length, position);
            } catch (er) {
              if (er.code === "EAGAIN" && eagCounter < 10) {
                eagCounter++;
                continue;
              }
              throw er;
            }
        };
      })(fs2.readSync);
      function patchLchmod(fs3) {
        fs3.lchmod = function(path, mode, callback3) {
          fs3.open(
            path,
            constants2.O_WRONLY | constants2.O_SYMLINK,
            mode,
            function(err, fd) {
              if (err) {
                callback3 && callback3(err);
                return;
              }
              fs3.fchmod(fd, mode, function(err2) {
                fs3.close(fd, function(err22) {
                  callback3 && callback3(err2 || err22);
                });
              });
            }
          );
        }, fs3.lchmodSync = function(path, mode) {
          var fd = fs3.openSync(path, constants2.O_WRONLY | constants2.O_SYMLINK, mode), threw = !0, ret;
          try {
            ret = fs3.fchmodSync(fd, mode), threw = !1;
          } finally {
            if (threw)
              try {
                fs3.closeSync(fd);
              } catch {
              }
            else
              fs3.closeSync(fd);
          }
          return ret;
        };
      }
      function patchLutimes(fs3) {
        constants2.hasOwnProperty("O_SYMLINK") && fs3.futimes ? (fs3.lutimes = function(path, at, mt, cb) {
          fs3.open(path, constants2.O_SYMLINK, function(er, fd) {
            if (er) {
              cb && cb(er);
              return;
            }
            fs3.futimes(fd, at, mt, function(er2) {
              fs3.close(fd, function(er22) {
                cb && cb(er2 || er22);
              });
            });
          });
        }, fs3.lutimesSync = function(path, at, mt) {
          var fd = fs3.openSync(path, constants2.O_SYMLINK), ret, threw = !0;
          try {
            ret = fs3.futimesSync(fd, at, mt), threw = !1;
          } finally {
            if (threw)
              try {
                fs3.closeSync(fd);
              } catch {
              }
            else
              fs3.closeSync(fd);
          }
          return ret;
        }) : fs3.futimes && (fs3.lutimes = function(_a, _b, _c, cb) {
          cb && process.nextTick(cb);
        }, fs3.lutimesSync = function() {
        });
      }
      function chmodFix(orig) {
        return orig && function(target, mode, cb) {
          return orig.call(fs2, target, mode, function(er) {
            chownErOk(er) && (er = null), cb && cb.apply(this, arguments);
          });
        };
      }
      function chmodFixSync(orig) {
        return orig && function(target, mode) {
          try {
            return orig.call(fs2, target, mode);
          } catch (er) {
            if (!chownErOk(er)) throw er;
          }
        };
      }
      function chownFix(orig) {
        return orig && function(target, uid, gid, cb) {
          return orig.call(fs2, target, uid, gid, function(er) {
            chownErOk(er) && (er = null), cb && cb.apply(this, arguments);
          });
        };
      }
      function chownFixSync(orig) {
        return orig && function(target, uid, gid) {
          try {
            return orig.call(fs2, target, uid, gid);
          } catch (er) {
            if (!chownErOk(er)) throw er;
          }
        };
      }
      function statFix(orig) {
        return orig && function(target, options, cb) {
          typeof options == "function" && (cb = options, options = null);
          function callback3(er, stats) {
            stats && (stats.uid < 0 && (stats.uid += 4294967296), stats.gid < 0 && (stats.gid += 4294967296)), cb && cb.apply(this, arguments);
          }
          return options ? orig.call(fs2, target, options, callback3) : orig.call(fs2, target, callback3);
        };
      }
      function statFixSync(orig) {
        return orig && function(target, options) {
          var stats = options ? orig.call(fs2, target, options) : orig.call(fs2, target);
          return stats && (stats.uid < 0 && (stats.uid += 4294967296), stats.gid < 0 && (stats.gid += 4294967296)), stats;
        };
      }
      function chownErOk(er) {
        if (!er || er.code === "ENOSYS")
          return !0;
        var nonroot = !process.getuid || process.getuid() !== 0;
        return !!(nonroot && (er.code === "EINVAL" || er.code === "EPERM"));
      }
    }
  }
});

// ../../node_modules/graceful-fs/legacy-streams.js
var require_legacy_streams = __commonJS({
  "../../node_modules/graceful-fs/legacy-streams.js"(exports, module) {
    var Stream = __require("stream").Stream;
    module.exports = legacy;
    function legacy(fs2) {
      return {
        ReadStream,
        WriteStream
      };
      function ReadStream(path, options) {
        if (!(this instanceof ReadStream)) return new ReadStream(path, options);
        Stream.call(this);
        var self = this;
        this.path = path, this.fd = null, this.readable = !0, this.paused = !1, this.flags = "r", this.mode = 438, this.bufferSize = 64 * 1024, options = options || {};
        for (var keys = Object.keys(options), index = 0, length = keys.length; index < length; index++) {
          var key = keys[index];
          this[key] = options[key];
        }
        if (this.encoding && this.setEncoding(this.encoding), this.start !== void 0) {
          if (typeof this.start != "number")
            throw TypeError("start must be a Number");
          if (this.end === void 0)
            this.end = 1 / 0;
          else if (typeof this.end != "number")
            throw TypeError("end must be a Number");
          if (this.start > this.end)
            throw new Error("start must be <= end");
          this.pos = this.start;
        }
        if (this.fd !== null) {
          process.nextTick(function() {
            self._read();
          });
          return;
        }
        fs2.open(this.path, this.flags, this.mode, function(err, fd) {
          if (err) {
            self.emit("error", err), self.readable = !1;
            return;
          }
          self.fd = fd, self.emit("open", fd), self._read();
        });
      }
      function WriteStream(path, options) {
        if (!(this instanceof WriteStream)) return new WriteStream(path, options);
        Stream.call(this), this.path = path, this.fd = null, this.writable = !0, this.flags = "w", this.encoding = "binary", this.mode = 438, this.bytesWritten = 0, options = options || {};
        for (var keys = Object.keys(options), index = 0, length = keys.length; index < length; index++) {
          var key = keys[index];
          this[key] = options[key];
        }
        if (this.start !== void 0) {
          if (typeof this.start != "number")
            throw TypeError("start must be a Number");
          if (this.start < 0)
            throw new Error("start must be >= zero");
          this.pos = this.start;
        }
        this.busy = !1, this._queue = [], this.fd === null && (this._open = fs2.open, this._queue.push([this._open, this.path, this.flags, this.mode, void 0]), this.flush());
      }
    }
  }
});

// ../../node_modules/graceful-fs/clone.js
var require_clone = __commonJS({
  "../../node_modules/graceful-fs/clone.js"(exports, module) {
    "use strict";
    module.exports = clone;
    var getPrototypeOf = Object.getPrototypeOf || function(obj) {
      return obj.__proto__;
    };
    function clone(obj) {
      if (obj === null || typeof obj != "object")
        return obj;
      if (obj instanceof Object)
        var copy2 = { __proto__: getPrototypeOf(obj) };
      else
        var copy2 = /* @__PURE__ */ Object.create(null);
      return Object.getOwnPropertyNames(obj).forEach(function(key) {
        Object.defineProperty(copy2, key, Object.getOwnPropertyDescriptor(obj, key));
      }), copy2;
    }
  }
});

// ../../node_modules/graceful-fs/graceful-fs.js
var require_graceful_fs = __commonJS({
  "../../node_modules/graceful-fs/graceful-fs.js"(exports, module) {
    var fs2 = __require("fs"), polyfills = require_polyfills(), legacy = require_legacy_streams(), clone = require_clone(), util = __require("util"), gracefulQueue, previousSymbol;
    typeof Symbol == "function" && typeof Symbol.for == "function" ? (gracefulQueue = Symbol.for("graceful-fs.queue"), previousSymbol = Symbol.for("graceful-fs.previous")) : (gracefulQueue = "___graceful-fs.queue", previousSymbol = "___graceful-fs.previous");
    function noop() {
    }
    function publishQueue(context2, queue2) {
      Object.defineProperty(context2, gracefulQueue, {
        get: function() {
          return queue2;
        }
      });
    }
    var debug = noop;
    util.debuglog ? debug = util.debuglog("gfs4") : /\bgfs4\b/i.test(process.env.NODE_DEBUG || "") && (debug = function() {
      var m = util.format.apply(util, arguments);
      m = "GFS4: " + m.split(/\n/).join(`
GFS4: `), console.error(m);
    });
    fs2[gracefulQueue] || (queue = global[gracefulQueue] || [], publishQueue(fs2, queue), fs2.close = (function(fs$close) {
      function close2(fd, cb) {
        return fs$close.call(fs2, fd, function(err) {
          err || resetQueue(), typeof cb == "function" && cb.apply(this, arguments);
        });
      }
      return Object.defineProperty(close2, previousSymbol, {
        value: fs$close
      }), close2;
    })(fs2.close), fs2.closeSync = (function(fs$closeSync) {
      function closeSync(fd) {
        fs$closeSync.apply(fs2, arguments), resetQueue();
      }
      return Object.defineProperty(closeSync, previousSymbol, {
        value: fs$closeSync
      }), closeSync;
    })(fs2.closeSync), /\bgfs4\b/i.test(process.env.NODE_DEBUG || "") && process.on("exit", function() {
      debug(fs2[gracefulQueue]), __require("assert").equal(fs2[gracefulQueue].length, 0);
    }));
    var queue;
    global[gracefulQueue] || publishQueue(global, fs2[gracefulQueue]);
    module.exports = patch(clone(fs2));
    process.env.TEST_GRACEFUL_FS_GLOBAL_PATCH && !fs2.__patched && (module.exports = patch(fs2), fs2.__patched = !0);
    function patch(fs3) {
      polyfills(fs3), fs3.gracefulify = patch, fs3.createReadStream = createReadStream, fs3.createWriteStream = createWriteStream;
      var fs$readFile = fs3.readFile;
      fs3.readFile = readFile3;
      function readFile3(path, options, cb) {
        return typeof options == "function" && (cb = options, options = null), go$readFile(path, options, cb);
        function go$readFile(path2, options2, cb2, startTime) {
          return fs$readFile(path2, options2, function(err) {
            err && (err.code === "EMFILE" || err.code === "ENFILE") ? enqueue([go$readFile, [path2, options2, cb2], err, startTime || Date.now(), Date.now()]) : typeof cb2 == "function" && cb2.apply(this, arguments);
          });
        }
      }
      var fs$writeFile = fs3.writeFile;
      fs3.writeFile = writeFile3;
      function writeFile3(path, data, options, cb) {
        return typeof options == "function" && (cb = options, options = null), go$writeFile(path, data, options, cb);
        function go$writeFile(path2, data2, options2, cb2, startTime) {
          return fs$writeFile(path2, data2, options2, function(err) {
            err && (err.code === "EMFILE" || err.code === "ENFILE") ? enqueue([go$writeFile, [path2, data2, options2, cb2], err, startTime || Date.now(), Date.now()]) : typeof cb2 == "function" && cb2.apply(this, arguments);
          });
        }
      }
      var fs$appendFile = fs3.appendFile;
      fs$appendFile && (fs3.appendFile = appendFile);
      function appendFile(path, data, options, cb) {
        return typeof options == "function" && (cb = options, options = null), go$appendFile(path, data, options, cb);
        function go$appendFile(path2, data2, options2, cb2, startTime) {
          return fs$appendFile(path2, data2, options2, function(err) {
            err && (err.code === "EMFILE" || err.code === "ENFILE") ? enqueue([go$appendFile, [path2, data2, options2, cb2], err, startTime || Date.now(), Date.now()]) : typeof cb2 == "function" && cb2.apply(this, arguments);
          });
        }
      }
      var fs$copyFile = fs3.copyFile;
      fs$copyFile && (fs3.copyFile = copyFile3);
      function copyFile3(src, dest, flags, cb) {
        return typeof flags == "function" && (cb = flags, flags = 0), go$copyFile(src, dest, flags, cb);
        function go$copyFile(src2, dest2, flags2, cb2, startTime) {
          return fs$copyFile(src2, dest2, flags2, function(err) {
            err && (err.code === "EMFILE" || err.code === "ENFILE") ? enqueue([go$copyFile, [src2, dest2, flags2, cb2], err, startTime || Date.now(), Date.now()]) : typeof cb2 == "function" && cb2.apply(this, arguments);
          });
        }
      }
      var fs$readdir = fs3.readdir;
      fs3.readdir = readdir;
      var noReaddirOptionVersions = /^v[0-5]\./;
      function readdir(path, options, cb) {
        typeof options == "function" && (cb = options, options = null);
        var go$readdir = noReaddirOptionVersions.test(process.version) ? function(path2, options2, cb2, startTime) {
          return fs$readdir(path2, fs$readdirCallback(
            path2,
            options2,
            cb2,
            startTime
          ));
        } : function(path2, options2, cb2, startTime) {
          return fs$readdir(path2, options2, fs$readdirCallback(
            path2,
            options2,
            cb2,
            startTime
          ));
        };
        return go$readdir(path, options, cb);
        function fs$readdirCallback(path2, options2, cb2, startTime) {
          return function(err, files) {
            err && (err.code === "EMFILE" || err.code === "ENFILE") ? enqueue([
              go$readdir,
              [path2, options2, cb2],
              err,
              startTime || Date.now(),
              Date.now()
            ]) : (files && files.sort && files.sort(), typeof cb2 == "function" && cb2.call(this, err, files));
          };
        }
      }
      if (process.version.substr(0, 4) === "v0.8") {
        var legStreams = legacy(fs3);
        ReadStream = legStreams.ReadStream, WriteStream = legStreams.WriteStream;
      }
      var fs$ReadStream = fs3.ReadStream;
      fs$ReadStream && (ReadStream.prototype = Object.create(fs$ReadStream.prototype), ReadStream.prototype.open = ReadStream$open);
      var fs$WriteStream = fs3.WriteStream;
      fs$WriteStream && (WriteStream.prototype = Object.create(fs$WriteStream.prototype), WriteStream.prototype.open = WriteStream$open), Object.defineProperty(fs3, "ReadStream", {
        get: function() {
          return ReadStream;
        },
        set: function(val) {
          ReadStream = val;
        },
        enumerable: !0,
        configurable: !0
      }), Object.defineProperty(fs3, "WriteStream", {
        get: function() {
          return WriteStream;
        },
        set: function(val) {
          WriteStream = val;
        },
        enumerable: !0,
        configurable: !0
      });
      var FileReadStream = ReadStream;
      Object.defineProperty(fs3, "FileReadStream", {
        get: function() {
          return FileReadStream;
        },
        set: function(val) {
          FileReadStream = val;
        },
        enumerable: !0,
        configurable: !0
      });
      var FileWriteStream = WriteStream;
      Object.defineProperty(fs3, "FileWriteStream", {
        get: function() {
          return FileWriteStream;
        },
        set: function(val) {
          FileWriteStream = val;
        },
        enumerable: !0,
        configurable: !0
      });
      function ReadStream(path, options) {
        return this instanceof ReadStream ? (fs$ReadStream.apply(this, arguments), this) : ReadStream.apply(Object.create(ReadStream.prototype), arguments);
      }
      function ReadStream$open() {
        var that = this;
        open3(that.path, that.flags, that.mode, function(err, fd) {
          err ? (that.autoClose && that.destroy(), that.emit("error", err)) : (that.fd = fd, that.emit("open", fd), that.read());
        });
      }
      function WriteStream(path, options) {
        return this instanceof WriteStream ? (fs$WriteStream.apply(this, arguments), this) : WriteStream.apply(Object.create(WriteStream.prototype), arguments);
      }
      function WriteStream$open() {
        var that = this;
        open3(that.path, that.flags, that.mode, function(err, fd) {
          err ? (that.destroy(), that.emit("error", err)) : (that.fd = fd, that.emit("open", fd));
        });
      }
      function createReadStream(path, options) {
        return new fs3.ReadStream(path, options);
      }
      function createWriteStream(path, options) {
        return new fs3.WriteStream(path, options);
      }
      var fs$open = fs3.open;
      fs3.open = open3;
      function open3(path, flags, mode, cb) {
        return typeof mode == "function" && (cb = mode, mode = null), go$open(path, flags, mode, cb);
        function go$open(path2, flags2, mode2, cb2, startTime) {
          return fs$open(path2, flags2, mode2, function(err, fd) {
            err && (err.code === "EMFILE" || err.code === "ENFILE") ? enqueue([go$open, [path2, flags2, mode2, cb2], err, startTime || Date.now(), Date.now()]) : typeof cb2 == "function" && cb2.apply(this, arguments);
          });
        }
      }
      return fs3;
    }
    function enqueue(elem) {
      debug("ENQUEUE", elem[0].name, elem[1]), fs2[gracefulQueue].push(elem), retry2();
    }
    var retryTimer;
    function resetQueue() {
      for (var now = Date.now(), i = 0; i < fs2[gracefulQueue].length; ++i)
        fs2[gracefulQueue][i].length > 2 && (fs2[gracefulQueue][i][3] = now, fs2[gracefulQueue][i][4] = now);
      retry2();
    }
    function retry2() {
      if (clearTimeout(retryTimer), retryTimer = void 0, fs2[gracefulQueue].length !== 0) {
        var elem = fs2[gracefulQueue].shift(), fn2 = elem[0], args = elem[1], err = elem[2], startTime = elem[3], lastTime = elem[4];
        if (startTime === void 0)
          debug("RETRY", fn2.name, args), fn2.apply(null, args);
        else if (Date.now() - startTime >= 6e4) {
          debug("TIMEOUT", fn2.name, args);
          var cb = args.pop();
          typeof cb == "function" && cb.call(null, err);
        } else {
          var sinceAttempt = Date.now() - lastTime, sinceStart = Math.max(lastTime - startTime, 1), desiredDelay = Math.min(sinceStart * 1.2, 100);
          sinceAttempt >= desiredDelay ? (debug("RETRY", fn2.name, args), fn2.apply(null, args.concat([startTime]))) : fs2[gracefulQueue].push(elem);
        }
        retryTimer === void 0 && (retryTimer = setTimeout(retry2, 0));
      }
    }
  }
});

// ../../node_modules/retry/lib/retry_operation.js
var require_retry_operation = __commonJS({
  "../../node_modules/retry/lib/retry_operation.js"(exports, module) {
    function RetryOperation(timeouts, options) {
      typeof options == "boolean" && (options = { forever: options }), this._originalTimeouts = JSON.parse(JSON.stringify(timeouts)), this._timeouts = timeouts, this._options = options || {}, this._maxRetryTime = options && options.maxRetryTime || 1 / 0, this._fn = null, this._errors = [], this._attempts = 1, this._operationTimeout = null, this._operationTimeoutCb = null, this._timeout = null, this._operationStart = null, this._options.forever && (this._cachedTimeouts = this._timeouts.slice(0));
    }
    module.exports = RetryOperation;
    RetryOperation.prototype.reset = function() {
      this._attempts = 1, this._timeouts = this._originalTimeouts;
    };
    RetryOperation.prototype.stop = function() {
      this._timeout && clearTimeout(this._timeout), this._timeouts = [], this._cachedTimeouts = null;
    };
    RetryOperation.prototype.retry = function(err) {
      if (this._timeout && clearTimeout(this._timeout), !err)
        return !1;
      var currentTime = (/* @__PURE__ */ new Date()).getTime();
      if (err && currentTime - this._operationStart >= this._maxRetryTime)
        return this._errors.unshift(new Error("RetryOperation timeout occurred")), !1;
      this._errors.push(err);
      var timeout2 = this._timeouts.shift();
      if (timeout2 === void 0)
        if (this._cachedTimeouts)
          this._errors.splice(this._errors.length - 1, this._errors.length), this._timeouts = this._cachedTimeouts.slice(0), timeout2 = this._timeouts.shift();
        else
          return !1;
      var self = this, timer = setTimeout(function() {
        self._attempts++, self._operationTimeoutCb && (self._timeout = setTimeout(function() {
          self._operationTimeoutCb(self._attempts);
        }, self._operationTimeout), self._options.unref && self._timeout.unref()), self._fn(self._attempts);
      }, timeout2);
      return this._options.unref && timer.unref(), !0;
    };
    RetryOperation.prototype.attempt = function(fn2, timeoutOps) {
      this._fn = fn2, timeoutOps && (timeoutOps.timeout && (this._operationTimeout = timeoutOps.timeout), timeoutOps.cb && (this._operationTimeoutCb = timeoutOps.cb));
      var self = this;
      this._operationTimeoutCb && (this._timeout = setTimeout(function() {
        self._operationTimeoutCb();
      }, self._operationTimeout)), this._operationStart = (/* @__PURE__ */ new Date()).getTime(), this._fn(this._attempts);
    };
    RetryOperation.prototype.try = function(fn2) {
      console.log("Using RetryOperation.try() is deprecated"), this.attempt(fn2);
    };
    RetryOperation.prototype.start = function(fn2) {
      console.log("Using RetryOperation.start() is deprecated"), this.attempt(fn2);
    };
    RetryOperation.prototype.start = RetryOperation.prototype.try;
    RetryOperation.prototype.errors = function() {
      return this._errors;
    };
    RetryOperation.prototype.attempts = function() {
      return this._attempts;
    };
    RetryOperation.prototype.mainError = function() {
      if (this._errors.length === 0)
        return null;
      for (var counts = {}, mainError = null, mainErrorCount = 0, i = 0; i < this._errors.length; i++) {
        var error = this._errors[i], message = error.message, count = (counts[message] || 0) + 1;
        counts[message] = count, count >= mainErrorCount && (mainError = error, mainErrorCount = count);
      }
      return mainError;
    };
  }
});

// ../../node_modules/retry/lib/retry.js
var require_retry = __commonJS({
  "../../node_modules/retry/lib/retry.js"(exports) {
    var RetryOperation = require_retry_operation();
    exports.operation = function(options) {
      var timeouts = exports.timeouts(options);
      return new RetryOperation(timeouts, {
        forever: options && options.forever,
        unref: options && options.unref,
        maxRetryTime: options && options.maxRetryTime
      });
    };
    exports.timeouts = function(options) {
      if (options instanceof Array)
        return [].concat(options);
      var opts = {
        retries: 10,
        factor: 2,
        minTimeout: 1 * 1e3,
        maxTimeout: 1 / 0,
        randomize: !1
      };
      for (var key in options)
        opts[key] = options[key];
      if (opts.minTimeout > opts.maxTimeout)
        throw new Error("minTimeout is greater than maxTimeout");
      for (var timeouts = [], i = 0; i < opts.retries; i++)
        timeouts.push(this.createTimeout(i, opts));
      return options && options.forever && !timeouts.length && timeouts.push(this.createTimeout(i, opts)), timeouts.sort(function(a, b) {
        return a - b;
      }), timeouts;
    };
    exports.createTimeout = function(attempt, opts) {
      var random = opts.randomize ? Math.random() + 1 : 1, timeout2 = Math.round(random * opts.minTimeout * Math.pow(opts.factor, attempt));
      return timeout2 = Math.min(timeout2, opts.maxTimeout), timeout2;
    };
    exports.wrap = function(obj, options, methods) {
      if (options instanceof Array && (methods = options, options = null), !methods) {
        methods = [];
        for (var key in obj)
          typeof obj[key] == "function" && methods.push(key);
      }
      for (var i = 0; i < methods.length; i++) {
        var method = methods[i], original = obj[method];
        obj[method] = function(original2) {
          var op = exports.operation(options), args = Array.prototype.slice.call(arguments, 1), callback3 = args.pop();
          args.push(function(err) {
            op.retry(err) || (err && (arguments[0] = op.mainError()), callback3.apply(this, arguments));
          }), op.attempt(function() {
            original2.apply(obj, args);
          });
        }.bind(obj, original), obj[method].options = options;
      }
    };
  }
});

// ../../node_modules/retry/index.js
var require_retry2 = __commonJS({
  "../../node_modules/retry/index.js"(exports, module) {
    module.exports = require_retry();
  }
});

// ../../node_modules/proper-lockfile/node_modules/signal-exit/signals.js
var require_signals = __commonJS({
  "../../node_modules/proper-lockfile/node_modules/signal-exit/signals.js"(exports, module) {
    module.exports = [
      "SIGABRT",
      "SIGALRM",
      "SIGHUP",
      "SIGINT",
      "SIGTERM"
    ];
    process.platform !== "win32" && module.exports.push(
      "SIGVTALRM",
      "SIGXCPU",
      "SIGXFSZ",
      "SIGUSR2",
      "SIGTRAP",
      "SIGSYS",
      "SIGQUIT",
      "SIGIOT"
      // should detect profiler and enable/disable accordingly.
      // see #21
      // 'SIGPROF'
    );
    process.platform === "linux" && module.exports.push(
      "SIGIO",
      "SIGPOLL",
      "SIGPWR",
      "SIGSTKFLT",
      "SIGUNUSED"
    );
  }
});

// ../../node_modules/proper-lockfile/node_modules/signal-exit/index.js
var require_signal_exit = __commonJS({
  "../../node_modules/proper-lockfile/node_modules/signal-exit/index.js"(exports, module) {
    var process2 = global.process, processOk = function(process3) {
      return process3 && typeof process3 == "object" && typeof process3.removeListener == "function" && typeof process3.emit == "function" && typeof process3.reallyExit == "function" && typeof process3.listeners == "function" && typeof process3.kill == "function" && typeof process3.pid == "number" && typeof process3.on == "function";
    };
    processOk(process2) ? (assert = __require("assert"), signals = require_signals(), isWin = /^win/i.test(process2.platform), EE = __require("events"), typeof EE != "function" && (EE = EE.EventEmitter), process2.__signal_exit_emitter__ ? emitter = process2.__signal_exit_emitter__ : (emitter = process2.__signal_exit_emitter__ = new EE(), emitter.count = 0, emitter.emitted = {}), emitter.infinite || (emitter.setMaxListeners(1 / 0), emitter.infinite = !0), module.exports = function(cb, opts) {
      if (!processOk(global.process))
        return function() {
        };
      assert.equal(typeof cb, "function", "a callback must be provided for exit handler"), loaded === !1 && load2();
      var ev = "exit";
      opts && opts.alwaysLast && (ev = "afterexit");
      var remove3 = function() {
        emitter.removeListener(ev, cb), emitter.listeners("exit").length === 0 && emitter.listeners("afterexit").length === 0 && unload();
      };
      return emitter.on(ev, cb), remove3;
    }, unload = function() {
      !loaded || !processOk(global.process) || (loaded = !1, signals.forEach(function(sig) {
        try {
          process2.removeListener(sig, sigListeners[sig]);
        } catch {
        }
      }), process2.emit = originalProcessEmit, process2.reallyExit = originalProcessReallyExit, emitter.count -= 1);
    }, module.exports.unload = unload, emit = function(event, code, signal) {
      emitter.emitted[event] || (emitter.emitted[event] = !0, emitter.emit(event, code, signal));
    }, sigListeners = {}, signals.forEach(function(sig) {
      sigListeners[sig] = function() {
        if (processOk(global.process)) {
          var listeners = process2.listeners(sig);
          listeners.length === emitter.count && (unload(), emit("exit", null, sig), emit("afterexit", null, sig), isWin && sig === "SIGHUP" && (sig = "SIGINT"), process2.kill(process2.pid, sig));
        }
      };
    }), module.exports.signals = function() {
      return signals;
    }, loaded = !1, load2 = function() {
      loaded || !processOk(global.process) || (loaded = !0, emitter.count += 1, signals = signals.filter(function(sig) {
        try {
          return process2.on(sig, sigListeners[sig]), !0;
        } catch {
          return !1;
        }
      }), process2.emit = processEmit, process2.reallyExit = processReallyExit);
    }, module.exports.load = load2, originalProcessReallyExit = process2.reallyExit, processReallyExit = function(code) {
      processOk(global.process) && (process2.exitCode = code || /* istanbul ignore next */
      0, emit("exit", process2.exitCode, null), emit("afterexit", process2.exitCode, null), originalProcessReallyExit.call(process2, process2.exitCode));
    }, originalProcessEmit = process2.emit, processEmit = function(ev, arg) {
      if (ev === "exit" && processOk(global.process)) {
        arg !== void 0 && (process2.exitCode = arg);
        var ret = originalProcessEmit.apply(this, arguments);
        return emit("exit", process2.exitCode, null), emit("afterexit", process2.exitCode, null), ret;
      } else
        return originalProcessEmit.apply(this, arguments);
    }) : module.exports = function() {
      return function() {
      };
    };
    var assert, signals, isWin, EE, emitter, unload, emit, sigListeners, loaded, load2, originalProcessReallyExit, processReallyExit, originalProcessEmit, processEmit;
  }
});

// ../../node_modules/proper-lockfile/lib/mtime-precision.js
var require_mtime_precision = __commonJS({
  "../../node_modules/proper-lockfile/lib/mtime-precision.js"(exports, module) {
    "use strict";
    var cacheSymbol = Symbol();
    function probe(file2, fs2, callback3) {
      let cachedPrecision = fs2[cacheSymbol];
      if (cachedPrecision)
        return fs2.stat(file2, (err, stat3) => {
          if (err)
            return callback3(err);
          callback3(null, stat3.mtime, cachedPrecision);
        });
      let mtime = new Date(Math.ceil(Date.now() / 1e3) * 1e3 + 5);
      fs2.utimes(file2, mtime, mtime, (err) => {
        if (err)
          return callback3(err);
        fs2.stat(file2, (err2, stat3) => {
          if (err2)
            return callback3(err2);
          let precision = stat3.mtime.getTime() % 1e3 === 0 ? "s" : "ms";
          Object.defineProperty(fs2, cacheSymbol, { value: precision }), callback3(null, stat3.mtime, precision);
        });
      });
    }
    function getMtime(precision) {
      let now = Date.now();
      return precision === "s" && (now = Math.ceil(now / 1e3) * 1e3), new Date(now);
    }
    module.exports.probe = probe;
    module.exports.getMtime = getMtime;
  }
});

// ../../node_modules/proper-lockfile/lib/lockfile.js
var require_lockfile = __commonJS({
  "../../node_modules/proper-lockfile/lib/lockfile.js"(exports, module) {
    "use strict";
    var path = __require("path"), fs2 = require_graceful_fs(), retry2 = require_retry2(), onExit = require_signal_exit(), mtimePrecision = require_mtime_precision(), locks = {};
    function getLockFile(file2, options) {
      return options.lockfilePath || `${file2}.lock`;
    }
    function resolveCanonicalPath(file2, options, callback3) {
      if (!options.realpath)
        return callback3(null, path.resolve(file2));
      options.fs.realpath(file2, callback3);
    }
    function acquireLock(file2, options, callback3) {
      let lockfilePath = getLockFile(file2, options);
      options.fs.mkdir(lockfilePath, (err) => {
        if (!err)
          return mtimePrecision.probe(lockfilePath, options.fs, (err2, mtime, mtimePrecision2) => {
            if (err2)
              return options.fs.rmdir(lockfilePath, () => {
              }), callback3(err2);
            callback3(null, mtime, mtimePrecision2);
          });
        if (err.code !== "EEXIST")
          return callback3(err);
        if (options.stale <= 0)
          return callback3(Object.assign(new Error("Lock file is already being held"), { code: "ELOCKED", file: file2 }));
        options.fs.stat(lockfilePath, (err2, stat3) => {
          if (err2)
            return err2.code === "ENOENT" ? acquireLock(file2, { ...options, stale: 0 }, callback3) : callback3(err2);
          if (!isLockStale(stat3, options))
            return callback3(Object.assign(new Error("Lock file is already being held"), { code: "ELOCKED", file: file2 }));
          removeLock(file2, options, (err3) => {
            if (err3)
              return callback3(err3);
            acquireLock(file2, { ...options, stale: 0 }, callback3);
          });
        });
      });
    }
    function isLockStale(stat3, options) {
      return stat3.mtime.getTime() < Date.now() - options.stale;
    }
    function removeLock(file2, options, callback3) {
      options.fs.rmdir(getLockFile(file2, options), (err) => {
        if (err && err.code !== "ENOENT")
          return callback3(err);
        callback3();
      });
    }
    function updateLock(file2, options) {
      let lock2 = locks[file2];
      lock2.updateTimeout || (lock2.updateDelay = lock2.updateDelay || options.update, lock2.updateTimeout = setTimeout(() => {
        lock2.updateTimeout = null, options.fs.stat(lock2.lockfilePath, (err, stat3) => {
          let isOverThreshold = lock2.lastUpdate + options.stale < Date.now();
          if (err)
            return err.code === "ENOENT" || isOverThreshold ? setLockAsCompromised(file2, lock2, Object.assign(err, { code: "ECOMPROMISED" })) : (lock2.updateDelay = 1e3, updateLock(file2, options));
          if (!(lock2.mtime.getTime() === stat3.mtime.getTime()))
            return setLockAsCompromised(
              file2,
              lock2,
              Object.assign(
                new Error("Unable to update lock within the stale threshold"),
                { code: "ECOMPROMISED" }
              )
            );
          let mtime = mtimePrecision.getMtime(lock2.mtimePrecision);
          options.fs.utimes(lock2.lockfilePath, mtime, mtime, (err2) => {
            let isOverThreshold2 = lock2.lastUpdate + options.stale < Date.now();
            if (!lock2.released) {
              if (err2)
                return err2.code === "ENOENT" || isOverThreshold2 ? setLockAsCompromised(file2, lock2, Object.assign(err2, { code: "ECOMPROMISED" })) : (lock2.updateDelay = 1e3, updateLock(file2, options));
              lock2.mtime = mtime, lock2.lastUpdate = Date.now(), lock2.updateDelay = null, updateLock(file2, options);
            }
          });
        });
      }, lock2.updateDelay), lock2.updateTimeout.unref && lock2.updateTimeout.unref());
    }
    function setLockAsCompromised(file2, lock2, err) {
      lock2.released = !0, lock2.updateTimeout && clearTimeout(lock2.updateTimeout), locks[file2] === lock2 && delete locks[file2], lock2.options.onCompromised(err);
    }
    function lock(file2, options, callback3) {
      options = {
        stale: 1e4,
        update: null,
        realpath: !0,
        retries: 0,
        fs: fs2,
        onCompromised: (err) => {
          throw err;
        },
        ...options
      }, options.retries = options.retries || 0, options.retries = typeof options.retries == "number" ? { retries: options.retries } : options.retries, options.stale = Math.max(options.stale || 0, 2e3), options.update = options.update == null ? options.stale / 2 : options.update || 0, options.update = Math.max(Math.min(options.update, options.stale / 2), 1e3), resolveCanonicalPath(file2, options, (err, file3) => {
        if (err)
          return callback3(err);
        let operation = retry2.operation(options.retries);
        operation.attempt(() => {
          acquireLock(file3, options, (err2, mtime, mtimePrecision2) => {
            if (operation.retry(err2))
              return;
            if (err2)
              return callback3(operation.mainError());
            let lock2 = locks[file3] = {
              lockfilePath: getLockFile(file3, options),
              mtime,
              mtimePrecision: mtimePrecision2,
              options,
              lastUpdate: Date.now()
            };
            updateLock(file3, options), callback3(null, (releasedCallback) => {
              if (lock2.released)
                return releasedCallback && releasedCallback(Object.assign(new Error("Lock is already released"), { code: "ERELEASED" }));
              unlock(file3, { ...options, realpath: !1 }, releasedCallback);
            });
          });
        });
      });
    }
    function unlock(file2, options, callback3) {
      options = {
        fs: fs2,
        realpath: !0,
        ...options
      }, resolveCanonicalPath(file2, options, (err, file3) => {
        if (err)
          return callback3(err);
        let lock2 = locks[file3];
        if (!lock2)
          return callback3(Object.assign(new Error("Lock is not acquired/owned by you"), { code: "ENOTACQUIRED" }));
        lock2.updateTimeout && clearTimeout(lock2.updateTimeout), lock2.released = !0, delete locks[file3], removeLock(file3, options, callback3);
      });
    }
    function check(file2, options, callback3) {
      options = {
        stale: 1e4,
        realpath: !0,
        fs: fs2,
        ...options
      }, options.stale = Math.max(options.stale || 0, 2e3), resolveCanonicalPath(file2, options, (err, file3) => {
        if (err)
          return callback3(err);
        options.fs.stat(getLockFile(file3, options), (err2, stat3) => err2 ? err2.code === "ENOENT" ? callback3(null, !1) : callback3(err2) : callback3(null, !isLockStale(stat3, options)));
      });
    }
    function getLocks() {
      return locks;
    }
    onExit(() => {
      for (let file2 in locks) {
        let options = locks[file2].options;
        try {
          options.fs.rmdirSync(getLockFile(file2, options));
        } catch {
        }
      }
    });
    module.exports.lock = lock;
    module.exports.unlock = unlock;
    module.exports.check = check;
    module.exports.getLocks = getLocks;
  }
});

// ../../node_modules/proper-lockfile/lib/adapter.js
var require_adapter = __commonJS({
  "../../node_modules/proper-lockfile/lib/adapter.js"(exports, module) {
    "use strict";
    var fs2 = require_graceful_fs();
    function createSyncFs(fs3) {
      let methods = ["mkdir", "realpath", "stat", "rmdir", "utimes"], newFs = { ...fs3 };
      return methods.forEach((method) => {
        newFs[method] = (...args) => {
          let callback3 = args.pop(), ret;
          try {
            ret = fs3[`${method}Sync`](...args);
          } catch (err) {
            return callback3(err);
          }
          callback3(null, ret);
        };
      }), newFs;
    }
    function toPromise(method) {
      return (...args) => new Promise((resolve2, reject) => {
        args.push((err, result) => {
          err ? reject(err) : resolve2(result);
        }), method(...args);
      });
    }
    function toSync(method) {
      return (...args) => {
        let err, result;
        if (args.push((_err, _result) => {
          err = _err, result = _result;
        }), method(...args), err)
          throw err;
        return result;
      };
    }
    function toSyncOptions(options) {
      if (options = { ...options }, options.fs = createSyncFs(options.fs || fs2), typeof options.retries == "number" && options.retries > 0 || options.retries && typeof options.retries.retries == "number" && options.retries.retries > 0)
        throw Object.assign(new Error("Cannot use retries with the sync api"), { code: "ESYNC" });
      return options;
    }
    module.exports = {
      toPromise,
      toSync,
      toSyncOptions
    };
  }
});

// ../../node_modules/proper-lockfile/index.js
var require_proper_lockfile = __commonJS({
  "../../node_modules/proper-lockfile/index.js"(exports, module) {
    "use strict";
    var lockfile2 = require_lockfile(), { toPromise, toSync, toSyncOptions } = require_adapter();
    async function lock(file2, options) {
      let release = await toPromise(lockfile2.lock)(file2, options);
      return toPromise(release);
    }
    function lockSync(file2, options) {
      let release = toSync(lockfile2.lock)(file2, toSyncOptions(options));
      return toSync(release);
    }
    function unlock(file2, options) {
      return toPromise(lockfile2.unlock)(file2, options);
    }
    function unlockSync(file2, options) {
      return toSync(lockfile2.unlock)(file2, toSyncOptions(options));
    }
    function check(file2, options) {
      return toPromise(lockfile2.check)(file2, options);
    }
    function checkSync(file2, options) {
      return toSync(lockfile2.check)(file2, toSyncOptions(options));
    }
    module.exports = lock;
    module.exports.lock = lock;
    module.exports.unlock = unlock;
    module.exports.lockSync = lockSync;
    module.exports.unlockSync = unlockSync;
    module.exports.check = check;
    module.exports.checkSync = checkSync;
  }
});

// ../../node_modules/@effect/platform-node-shared/dist/NodeFileSystem.js
import * as Crypto from "node:crypto";
import * as NFS from "node:fs";
import * as OS from "node:os";
import * as Path2 from "node:path";

// ../../node_modules/@effect/platform-node-shared/dist/internal/utils.js
var handleErrnoException = (module, method) => (err, [path]) => {
  let reason = "Unknown";
  switch (err.code) {
    case "ENOENT":
      reason = "NotFound";
      break;
    case "EACCES":
    case "EPERM":
      reason = "PermissionDenied";
      break;
    case "EEXIST":
      reason = "AlreadyExists";
      break;
    case "EISDIR":
      reason = "BadResource";
      break;
    case "ENOTDIR":
      reason = "BadResource";
      break;
    case "EBUSY":
      reason = "Busy";
      break;
    case "ELOOP":
      reason = "BadResource";
      break;
  }
  return systemError({
    _tag: reason,
    module,
    method,
    pathOrDescriptor: path,
    syscall: err.syscall,
    cause: err
  });
};

// ../../node_modules/@effect/platform-node-shared/dist/NodeFileSystem.js
var handleBadArgument = (method) => (err) => badArgument({
  module: "FileSystem",
  method,
  description: err.message ?? String(err)
}), bigintToNumber = (value2, field) => {
  let number = Number(value2);
  if (!Number.isSafeInteger(number))
    throw new RangeError(`${field} exceeds the safe integer range: ${value2}`);
  return number;
}, bigintToNumberOption = (value2) => flatMap(fromNullishOr(value2), toNumber), toUint64 = (value2) => BigInt.asUintN(64, value2), toUint64Option = (value2) => map(fromNullishOr(value2), toUint64), positionToNumber = (position, method) => try_2({
  try: () => bigintToNumber(position, "position"),
  catch: handleBadArgument(method)
}), access2 = /* @__PURE__ */ (() => {
  let nodeAccess = /* @__PURE__ */ effectify(NFS.access, /* @__PURE__ */ handleErrnoException("FileSystem", "access"), /* @__PURE__ */ handleBadArgument("access"));
  return (path, options) => {
    let mode = NFS.constants.F_OK;
    return options?.readable && (mode |= NFS.constants.R_OK), options?.writable && (mode |= NFS.constants.W_OK), nodeAccess(path, mode);
  };
})(), copy = /* @__PURE__ */ (() => {
  let nodeCp = /* @__PURE__ */ effectify(NFS.cp, /* @__PURE__ */ handleErrnoException("FileSystem", "copy"), /* @__PURE__ */ handleBadArgument("copy"));
  return (fromPath, toPath, options) => nodeCp(fromPath, toPath, {
    force: options?.overwrite ?? !1,
    preserveTimestamps: options?.preserveTimestamps ?? !1,
    recursive: !0
  });
})(), copyFile2 = /* @__PURE__ */ (() => {
  let nodeCopyFile = /* @__PURE__ */ effectify(NFS.copyFile, /* @__PURE__ */ handleErrnoException("FileSystem", "copyFile"), /* @__PURE__ */ handleBadArgument("copyFile"));
  return (fromPath, toPath) => nodeCopyFile(fromPath, toPath);
})(), chmod2 = /* @__PURE__ */ (() => {
  let nodeChmod = /* @__PURE__ */ effectify(NFS.chmod, /* @__PURE__ */ handleErrnoException("FileSystem", "chmod"), /* @__PURE__ */ handleBadArgument("chmod"));
  return (path, mode) => nodeChmod(path, mode);
})(), chown2 = /* @__PURE__ */ (() => {
  let nodeChown = /* @__PURE__ */ effectify(NFS.chown, /* @__PURE__ */ handleErrnoException("FileSystem", "chown"), /* @__PURE__ */ handleBadArgument("chown"));
  return (path, uid, gid) => nodeChown(path, uid, gid);
})(), link2 = /* @__PURE__ */ (() => {
  let nodeLink = /* @__PURE__ */ effectify(NFS.link, /* @__PURE__ */ handleErrnoException("FileSystem", "link"), /* @__PURE__ */ handleBadArgument("link"));
  return (existingPath, newPath) => nodeLink(existingPath, newPath);
})(), makeDirectory = /* @__PURE__ */ (() => {
  let nodeMkdir = /* @__PURE__ */ effectify(NFS.mkdir, /* @__PURE__ */ handleErrnoException("FileSystem", "makeDirectory"), /* @__PURE__ */ handleBadArgument("makeDirectory"));
  return (path, options) => nodeMkdir(path, {
    recursive: options?.recursive ?? !1,
    mode: options?.mode
  });
})(), makeTempDirectoryFactory = (method) => {
  let nodeMkdtemp = effectify(NFS.mkdtemp, handleErrnoException("FileSystem", method), handleBadArgument(method));
  return (options) => suspend(() => {
    let prefix = options?.prefix ?? "", directory = typeof options?.directory == "string" ? Path2.join(options.directory, ".") : OS.tmpdir();
    return nodeMkdtemp(prefix ? Path2.join(directory, prefix) : directory + "/");
  });
}, makeTempDirectory = /* @__PURE__ */ makeTempDirectoryFactory("makeTempDirectory"), removeFactory = (method) => {
  let nodeRm = effectify(NFS.rm, handleErrnoException("FileSystem", method), handleBadArgument(method));
  return (path, options) => nodeRm(path, {
    recursive: options?.recursive ?? !1,
    force: options?.force ?? !1
  });
}, remove2 = /* @__PURE__ */ removeFactory("remove"), makeTempDirectoryScoped = /* @__PURE__ */ (() => {
  let makeDirectory2 = /* @__PURE__ */ makeTempDirectoryFactory("makeTempDirectoryScoped"), removeDirectory = /* @__PURE__ */ removeFactory("makeTempDirectoryScoped");
  return (options) => acquireRelease(makeDirectory2(options), (directory) => orDie(removeDirectory(directory, {
    recursive: !0,
    force: !0
  })));
})(), openFlagBits = (flag) => {
  let {
    O_APPEND,
    O_CREAT,
    O_EXCL,
    O_RDONLY,
    O_RDWR,
    O_TRUNC,
    O_WRONLY
  } = NFS.constants;
  switch (flag) {
    case "r":
      return O_RDONLY;
    case "r+":
      return O_RDWR;
    case "w":
      return O_TRUNC | O_CREAT | O_WRONLY;
    case "wx":
      return O_TRUNC | O_CREAT | O_WRONLY | O_EXCL;
    case "w+":
      return O_TRUNC | O_CREAT | O_RDWR;
    case "wx+":
      return O_TRUNC | O_CREAT | O_RDWR | O_EXCL;
    case "a":
      return O_APPEND | O_CREAT | O_WRONLY;
    case "ax":
      return O_APPEND | O_CREAT | O_WRONLY | O_EXCL;
    case "a+":
      return O_APPEND | O_CREAT | O_RDWR;
    case "ax+":
      return O_APPEND | O_CREAT | O_RDWR | O_EXCL;
  }
}, noFollowFlags = (method, flag) => suspend(() => {
  let {
    O_NOFOLLOW
  } = NFS.constants;
  return process.platform === "win32" || typeof O_NOFOLLOW != "number" || O_NOFOLLOW === 0 ? fail4(badArgument({
    module: "FileSystem",
    method,
    description: "noFollow is not supported on this platform"
  })) : succeed3(openFlagBits(flag) | O_NOFOLLOW);
}), openFactory = (method) => {
  let nodeOpen = effectify(NFS.open, handleErrnoException("FileSystem", method), handleBadArgument(method)), nodeClose = effectify(NFS.close, handleErrnoException("FileSystem", method), handleBadArgument(method));
  return (path, options) => pipe(acquireRelease(options?.noFollow === !0 ? flatMap2(noFollowFlags(method, options.flag ?? "r"), (flags) => nodeOpen(path, flags, options.mode)) : nodeOpen(path, options?.flag ?? "r", options?.mode), (fd) => orDie(nodeClose(fd))), map2((fd) => makeFile(fd, options?.flag?.startsWith("a") ?? !1)));
}, open2 = /* @__PURE__ */ openFactory("open"), negativePosition = (method) => badArgument({
  module: "FileSystem",
  method,
  description: "Cannot read before the start of the file"
}), makeFile = /* @__PURE__ */ (() => {
  let nodeReadFactory = (method) => effectify(NFS.read, handleErrnoException("FileSystem", method), handleBadArgument(method)), nodeRead = /* @__PURE__ */ nodeReadFactory("read"), nodeReadAlloc = /* @__PURE__ */ nodeReadFactory("readAlloc"), nodeStat = /* @__PURE__ */ effectify(NFS.fstat, /* @__PURE__ */ handleErrnoException("FileSystem", "stat"), /* @__PURE__ */ handleBadArgument("stat")), nodeTruncate = /* @__PURE__ */ effectify(NFS.ftruncate, /* @__PURE__ */ handleErrnoException("FileSystem", "truncate"), /* @__PURE__ */ handleBadArgument("truncate")), nodeSync = /* @__PURE__ */ effectify(NFS.fsync, /* @__PURE__ */ handleErrnoException("FileSystem", "sync"), /* @__PURE__ */ handleBadArgument("sync")), nodeWriteFactory = (method) => effectify(NFS.write, handleErrnoException("FileSystem", method), handleBadArgument(method)), nodeWrite = /* @__PURE__ */ nodeWriteFactory("write"), nodeWriteAll = /* @__PURE__ */ nodeWriteFactory("writeAll");
  class FileImpl {
    [FileTypeId];
    fd;
    append;
    position = /* @__PURE__ */ BigInt(0);
    constructor(fd, append2) {
      this[FileTypeId] = FileTypeId, this.fd = fd, this.append = append2;
    }
    get stat() {
      return flatMap2(nodeStat(this.fd, {
        bigint: !0
      }), makeFileInfo);
    }
    get sync() {
      return nodeSync(this.fd);
    }
    seek(offset, from) {
      return suspend(() => {
        let position = from === "start" ? offset : this.position + offset;
        return position < BigInt(0) ? fail4(badArgument({
          module: "FileSystem",
          method: "seek",
          description: "Cannot seek before the start of the file"
        })) : (this.position = position, succeed3(position));
      });
    }
    read(buffer2, options) {
      return suspend(() => {
        let explicit = options?.position;
        if (explicit !== void 0)
          return explicit < BigInt(0) ? fail4(negativePosition("read")) : nodeRead(this.fd, {
            buffer: buffer2,
            position: explicit
          });
        let position = this.position;
        return map2(nodeRead(this.fd, {
          buffer: buffer2,
          position
        }), (bytesRead) => (this.position = position + BigInt(bytesRead), bytesRead));
      });
    }
    readAlloc(size, options) {
      return suspend(() => {
        try {
          if (!Number.isInteger(size) || size < 0)
            throw new RangeError("size must be a non-negative integer");
          let explicit = options?.position;
          if (explicit !== void 0 && explicit < BigInt(0))
            return fail4(negativePosition("readAlloc"));
          let buffer2 = Buffer.allocUnsafeSlow(size), position = explicit ?? this.position;
          return map2(nodeReadAlloc(this.fd, {
            buffer: buffer2,
            position
          }), (bytesRead) => {
            if (bytesRead === 0)
              return none();
            if (explicit === void 0 && (this.position = position + BigInt(bytesRead)), bytesRead === size)
              return some(buffer2);
            let dst = Buffer.allocUnsafeSlow(bytesRead);
            return buffer2.copy(dst, 0, 0, bytesRead), some(dst);
          });
        } catch (cause) {
          return fail4(handleBadArgument("readAlloc")(cause));
        }
      });
    }
    truncate(length) {
      return map2(nodeTruncate(this.fd, length || void 0), () => {
        if (!this.append) {
          let len = BigInt(length ?? 0);
          this.position > len && (this.position = len);
        }
      });
    }
    write(buffer2) {
      return suspend(() => {
        let position = this.position;
        return flatMap2(this.append ? succeed3(void 0) : positionToNumber(position, "write"), (nodePosition) => map2(nodeWrite(this.fd, buffer2, void 0, void 0, nodePosition), (bytesWritten) => (this.append || (this.position = position + BigInt(bytesWritten)), bytesWritten)));
      });
    }
    writeAllChunk(buffer2) {
      return suspend(() => {
        let position = this.position;
        return flatMap2(this.append ? succeed3(void 0) : positionToNumber(position, "writeAll"), (nodePosition) => flatMap2(nodeWriteAll(this.fd, buffer2, void 0, void 0, nodePosition), (bytesWritten) => bytesWritten === 0 ? fail4(systemError({
          module: "FileSystem",
          method: "writeAll",
          _tag: "WriteZero",
          pathOrDescriptor: this.fd,
          description: "write returned 0 bytes written"
        })) : (this.append || (this.position = position + BigInt(bytesWritten)), bytesWritten < buffer2.length ? this.writeAllChunk(buffer2.subarray(bytesWritten)) : void_)));
      });
    }
    writeAll(buffer2) {
      return buffer2.length === 0 ? void_ : this.writeAllChunk(buffer2);
    }
  }
  return (fd, append2) => new FileImpl(fd, append2);
})(), makeTempFileFactory = (method) => {
  let makeDirectory2 = makeTempDirectoryFactory(method);
  return fnUntraced(function* (options) {
    let directory = yield* makeDirectory2(options), random = Crypto.randomBytes(6).toString("hex"), name = Path2.join(directory, options?.suffix ? `${random}${options.suffix}` : random);
    return yield* writeFile2(name, new Uint8Array(0)), name;
  });
}, makeTempFile = /* @__PURE__ */ makeTempFileFactory("makeTempFile"), makeTempFileScoped = /* @__PURE__ */ (() => {
  let makeFile2 = /* @__PURE__ */ makeTempFileFactory("makeTempFileScoped"), removeDirectory = /* @__PURE__ */ removeFactory("makeTempFileScoped");
  return (options) => acquireRelease(makeFile2(options), (file2) => orDie(removeDirectory(Path2.dirname(file2), {
    recursive: !0,
    force: !0
  })));
})(), readDirectory = (path, options) => tryPromise({
  try: () => NFS.promises.readdir(path, options),
  catch: (err) => handleErrnoException("FileSystem", "readDirectory")(err, [path])
}), readDirectoryEntries = (path) => tryPromise({
  try: () => NFS.promises.readdir(path, {
    withFileTypes: !0
  }),
  catch: (err) => handleErrnoException("FileSystem", "readDirectoryEntries")(err, [path])
}).pipe(map2((entries) => entries.map((entry) => ({
  name: entry.name,
  type: fileType(entry)
})))), readFile2 = (path) => callback((resume, signal) => {
  try {
    NFS.readFile(path, {
      signal
    }, (err, data) => {
      resume(err ? fail4(handleErrnoException("FileSystem", "readFile")(err, [path])) : succeed3(data));
    });
  } catch (err) {
    resume(fail4(handleBadArgument("readFile")(err)));
  }
}), readLink = /* @__PURE__ */ (() => {
  let nodeReadLink = /* @__PURE__ */ effectify(NFS.readlink, /* @__PURE__ */ handleErrnoException("FileSystem", "readLink"), /* @__PURE__ */ handleBadArgument("readLink"));
  return (path) => nodeReadLink(path);
})(), realPath = /* @__PURE__ */ (() => {
  let nodeRealPath = /* @__PURE__ */ effectify(process.platform === "win32" ? NFS.realpath.native : NFS.realpath, /* @__PURE__ */ handleErrnoException("FileSystem", "realPath"), /* @__PURE__ */ handleBadArgument("realPath"));
  return (path) => nodeRealPath(path);
})(), rename2 = /* @__PURE__ */ (() => {
  let nodeRename = /* @__PURE__ */ effectify(NFS.rename, /* @__PURE__ */ handleErrnoException("FileSystem", "rename"), /* @__PURE__ */ handleBadArgument("rename"));
  return (oldPath, newPath) => nodeRename(oldPath, newPath);
})(), fileType = (stat3) => stat3.isFile() ? "File" : stat3.isDirectory() ? "Directory" : stat3.isSymbolicLink() ? "SymbolicLink" : stat3.isBlockDevice() ? "BlockDevice" : stat3.isCharacterDevice() ? "CharacterDevice" : stat3.isFIFO() ? "FIFO" : stat3.isSocket() ? "Socket" : "Unknown", makeFileInfo = (stat3, method = "stat") => try_2({
  try: () => ({
    type: fileType(stat3),
    mtime: fromNullishOr(stat3.mtime),
    atime: fromNullishOr(stat3.atime),
    birthtime: fromNullishOr(stat3.birthtime),
    dev: toUint64(stat3.dev),
    rdev: toUint64Option(stat3.rdev),
    ino: toUint64Option(stat3.ino),
    mode: bigintToNumber(stat3.mode, "mode"),
    nlink: toUint64Option(stat3.nlink),
    uid: bigintToNumberOption(stat3.uid),
    gid: bigintToNumberOption(stat3.gid),
    size: bytes(stat3.size),
    blksize: stat3.blksize !== void 0 ? some(bytes(stat3.blksize)) : none(),
    blocks: fromNullishOr(stat3.blocks)
  }),
  catch: handleBadArgument(method)
}), statFactory = (method, nodeStatFn) => {
  let nodeStat = effectify(nodeStatFn, handleErrnoException("FileSystem", method), handleBadArgument(method));
  return (path) => flatMap2(nodeStat(path, {
    bigint: !0
  }), (stat3) => makeFileInfo(stat3, method));
}, stat2 = /* @__PURE__ */ statFactory("stat", NFS.stat), lstat2 = /* @__PURE__ */ statFactory("lstat", NFS.lstat), symlink2 = /* @__PURE__ */ (() => {
  let nodeSymlink = /* @__PURE__ */ effectify(NFS.symlink, /* @__PURE__ */ handleErrnoException("FileSystem", "symlink"), /* @__PURE__ */ handleBadArgument("symlink"));
  return (target, path) => nodeSymlink(target, path);
})(), truncate2 = /* @__PURE__ */ (() => {
  let nodeTruncate = /* @__PURE__ */ effectify(NFS.truncate, /* @__PURE__ */ handleErrnoException("FileSystem", "truncate"), /* @__PURE__ */ handleBadArgument("truncate"));
  return (path, length) => nodeTruncate(path, length);
})(), utimes2 = /* @__PURE__ */ (() => {
  let nodeUtimes = /* @__PURE__ */ effectify(NFS.utimes, /* @__PURE__ */ handleErrnoException("FileSystem", "utime"), /* @__PURE__ */ handleBadArgument("utime"));
  return (path, atime, mtime) => nodeUtimes(path, atime, mtime);
})(), watchNode = (path, info, options) => callback2((queue) => acquireRelease(sync(() => {
  let directory = info.type === "Directory" ? path : Path2.dirname(path), watcher = NFS.watch(path, {
    recursive: options?.recursive ?? !1
  }, (event, path2) => {
    if (path2)
      switch (event) {
        case "rename": {
          runFork(matchEffect(stat2(Path2.resolve(directory, path2)), {
            onSuccess: (_) => offer(queue, {
              _tag: "Create",
              path: path2
            }),
            onFailure: (_) => offer(queue, {
              _tag: "Remove",
              path: path2
            })
          }));
          return;
        }
        case "change": {
          offerUnsafe(queue, {
            _tag: "Update",
            path: path2
          });
          return;
        }
      }
  });
  return watcher.on("error", (error) => {
    failCauseUnsafe(queue, fail3(systemError({
      module: "FileSystem",
      _tag: "Unknown",
      method: "watch",
      pathOrDescriptor: path,
      cause: error
    })));
  }), watcher.on("close", () => {
    endUnsafe(queue);
  }), watcher;
}), (watcher) => sync(() => watcher.close())).pipe(tap(() => sync(() => options?.onReady?.())))), watch2 = (backend, path, options) => all([stat2(path), serviceOption(WatchBackend)]).pipe(map2(([stat3, callerBackend]) => orElse(callerBackend, () => backend).pipe(flatMap((_) => _.register(path, stat3, options)), getOrElse(() => watchNode(path, stat3, options)))), unwrap), writeFile2 = (path, data, options) => callback((resume, signal) => {
  try {
    NFS.writeFile(path, data, {
      signal,
      flag: options?.flag,
      mode: options?.mode
    }, (err) => {
      resume(err ? fail4(handleErrnoException("FileSystem", "writeFile")(err, [path])) : void_);
    });
  } catch (err) {
    resume(fail4(handleBadArgument("writeFile")(err)));
  }
}), makeFileSystem = /* @__PURE__ */ map2(/* @__PURE__ */ serviceOption(WatchBackend), (backend) => make2({
  access: access2,
  chmod: chmod2,
  chown: chown2,
  copy,
  copyFile: copyFile2,
  link: link2,
  lstat: lstat2,
  makeDirectory,
  makeTempDirectory,
  makeTempDirectoryScoped,
  makeTempFile,
  makeTempFileScoped,
  open: open2,
  readDirectory,
  readDirectoryEntries,
  readFile: readFile2,
  readLink,
  realPath,
  remove: remove2,
  rename: rename2,
  stat: stat2,
  symlink: symlink2,
  truncate: truncate2,
  utimes: utimes2,
  watch(path, options) {
    return watch2(backend, path, options);
  },
  writeFile: writeFile2
})), layer = /* @__PURE__ */ effect(FileSystem)(makeFileSystem);

// ../../node_modules/@effect/platform-node/dist/NodeFileSystem.js
var layer2 = layer;

// ../../node_modules/@effect/platform-node-shared/dist/NodePath.js
import * as NodePath from "node:path";
import * as NodeUrl from "node:url";
var fileUrlOps = (windows) => ({
  fromFileUrl: (url) => try_2({
    try: () => NodeUrl.fileURLToPath(url, {
      windows
    }),
    catch: (cause) => new BadArgument({
      module: "Path",
      method: "fromFileUrl",
      cause
    })
  }),
  toFileUrl: (path) => try_2({
    try: () => NodeUrl.pathToFileURL(path, {
      windows
    }),
    catch: (cause) => new BadArgument({
      module: "Path",
      method: "toFileUrl",
      cause
    })
  })
}), layerPosix = /* @__PURE__ */ succeed2(Path)(/* @__PURE__ */ make3({
  ...NodePath.posix,
  .../* @__PURE__ */ fileUrlOps(!1)
})), layerWin32 = /* @__PURE__ */ succeed2(Path)(/* @__PURE__ */ make3({
  ...NodePath.win32,
  .../* @__PURE__ */ fileUrlOps(!0)
})), layer3 = /* @__PURE__ */ succeed2(Path)(/* @__PURE__ */ make3({
  ...NodePath,
  .../* @__PURE__ */ fileUrlOps(void 0)
}));

// ../../node_modules/@effect/platform-node/dist/NodePath.js
var layer4 = layer3;

// ../../node_modules/@effect/platform-node-shared/dist/NodeSink.js
import { finished } from "node:stream";

// ../../node_modules/@effect/platform-node-shared/dist/internal/stream.js
var destroyStream = (stream2, cleanup, onDestroyed) => {
  if (!("closed" in stream2)) {
    cleanup(), onDestroyed?.();
    return;
  }
  let onDone = () => {
    clearImmediate(immediate), stream2.off("error", onDone), stream2.off("close", onDone), onDestroyed?.();
  }, onClosed = () => {
    stream2.closed ? onDone() : (immediate = setImmediate(onClosed), onDestroyed || immediate.unref());
  }, immediate = setImmediate(onClosed);
  onDestroyed || immediate.unref(), stream2.once("error", onDone), stream2.once("close", onDone), cleanup(), stream2.closed || stream2.destroy();
};

// ../../node_modules/@effect/platform-node-shared/dist/NodeSink.js
var fromWritable = (options) => fromChannel(mapDone(fromWritableChannel(options), (_) => [_])), fromWritableChannel = (options) => fromTransform((pull) => {
  let writable = options.evaluate(), write2 = pullIntoWritable({
    ...options,
    writable,
    pull
  });
  return succeed3(options.endOnDone === !1 ? write2 : onError(write2, (cause) => isDoneCause(cause) ? void_ : releaseWritable(writable)));
}), releaseWritable = (writable) => callback((resume) => {
  let onDestroyed = () => resume(void_);
  if (writable.closed) {
    let cleanup = finished(writable, {
      readable: !1
    }, () => {
      cleanup(), onDestroyed();
    });
  } else
    destroyStream(writable, constVoid, onDestroyed);
}), pullIntoWritable = (options) => withFiber((fiber) => {
  let dispatcher = fiber.currentDispatcher, completion = makeUnsafe(), failure = makeUnsafe(), onError2 = (error) => doneUnsafe(failure, failSync(() => options.onError(error))), errorEmitted = !1, onStreamError = (error) => {
    errorEmitted = !0, onError2(error);
  };
  options.writable.on("error", onStreamError);
  let cleanup = finished(options.writable, {
    readable: !1
  }, (error) => {
    error ? onError2(error) : doneUnsafe(completion, void_);
  });
  return options.pull.pipe(flatMap2((chunk) => {
    let i = 0;
    return callback((resume) => {
      let cancelled = !1, onFinish = () => dispatcher.scheduleTask(loop, 0), loop = () => {
        for (options.writable.off("drain", loop), options.writable.off("finish", onFinish); i < chunk.length; ) {
          if (cancelled)
            return;
          if (!options.writable.write(chunk[i++], options.encoding, (error) => {
            error && (options.writable.closed ? onError2(error) : dispatcher.scheduleTask(() => onError2(error), 0));
          })) {
            cancelled || (options.writable.once("drain", loop), options.writable.once("finish", onFinish));
            return;
          }
        }
        cancelled || resume(void_);
      };
      return loop(), sync(() => {
        cancelled = !0, options.writable.off("drain", loop), options.writable.off("finish", onFinish);
      });
    });
  }), forever({
    disableYield: !0
  }), options.endOnDone !== !1 ? catchDone((_) => (options.writable.end(), andThen(_await(completion), done(_)))) : identity, raceFirst(_await(failure)), ensuring(sync(() => {
    cleanup();
    let removeErrorListener = () => {
      options.writable.off("error", onStreamError), options.writable.off("error", removeErrorListener), options.writable.off("close", removeErrorListener);
    };
    options.writable.errored && !options.writable.closed && !errorEmitted ? (options.writable.once("error", removeErrorListener), options.writable.once("close", removeErrorListener)) : removeErrorListener();
  })));
});

// ../../node_modules/@effect/platform-node-shared/dist/NodeStream.js
import { finished as finished2, Readable } from "node:stream";
var fromReadable = (options) => fromChannel2(fromReadableChannel(options)), fromReadableChannel = (options) => fromTransform((_, scope) => readableToPullUnsafe({
  scope,
  readable: options.evaluate(),
  onError: options.onError ?? defaultOnError,
  chunkSize: options.chunkSize,
  readSize: options.readSize,
  closeOnDone: options.closeOnDone
}));
var readableToPullUnsafe = (options) => {
  let readable = options.readable, chunkSize = options.chunkSize ?? 4096, closeOnDone = options.closeOnDone ?? !0, exit = options.exit ?? make(void 0), latch = options.latch ?? makeUnsafe2(!1);
  function onReadable() {
    latch.openUnsafe();
  }
  readable.on("readable", onReadable);
  let cleanup = finished2(readable, {
    readable: !0,
    writable: !1
  }, (error) => {
    exit.current ??= fail2(error ? options.onError(error) : Done()), latch.openUnsafe();
  }), pull = suspend(function loop() {
    let item = options.readable.read(options.readSize);
    if (item === null)
      return exit.current ? exit.current : readable.readableEnded ? fail4(Done()) : (latch.closeUnsafe(), flatMap2(latch.await, loop));
    let chunk = of(item);
    for (; chunk.length < chunkSize && (item = options.readable.read(options.readSize), item !== null); )
      chunk.push(item);
    return succeed3(chunk);
  });
  return as(addFinalizer(options.scope, sync(() => {
    readable.off("readable", onReadable), closeOnDone ? destroyStream(readable, cleanup) : cleanup();
  })), pull);
};
var defaultOnError = (error) => new UnknownError(error);

// ../../node_modules/@effect/platform-node-shared/dist/NodeStdio.js
var layer5 = /* @__PURE__ */ succeed2(Stdio, /* @__PURE__ */ make5({
  args: /* @__PURE__ */ sync(() => process.argv.slice(2)),
  stdinIsTerminal: /* @__PURE__ */ sync(() => process.stdin.isTTY === !0),
  stdoutIsTerminal: /* @__PURE__ */ sync(() => process.stdout.isTTY === !0),
  stderrIsTerminal: /* @__PURE__ */ sync(() => process.stderr.isTTY === !0),
  stdout: (options) => fromWritable({
    evaluate: () => process.stdout,
    onError: (cause) => systemError({
      module: "Stdio",
      method: "stdout",
      _tag: "Unknown",
      cause
    }),
    endOnDone: options?.endOnDone ?? !1
  }),
  stderr: (options) => fromWritable({
    evaluate: () => process.stderr,
    onError: (cause) => systemError({
      module: "Stdio",
      method: "stderr",
      _tag: "Unknown",
      cause
    }),
    endOnDone: options?.endOnDone ?? !1
  }),
  stdin: /* @__PURE__ */ fromReadable({
    evaluate: () => process.stdin,
    onError: (cause) => systemError({
      module: "Stdio",
      method: "stdin",
      _tag: "Unknown",
      cause
    }),
    closeOnDone: !1
  })
}));

// ../../node_modules/@effect/platform-node/dist/NodeStdio.js
var layer6 = layer5;

// dist/review-state.js
var ReviewSnapshot = Schema_exports.Struct({ enabled: Schema_exports.Boolean }), ReviewStatus = Schema_exports.Struct({
  enabled: Schema_exports.optionalKey(Schema_exports.Boolean),
  /** Why Jevvy cannot review. */
  problem: Schema_exports.optionalKey(Schema_exports.String),
  /** Why nothing reaches Jevvy. This can be what the user wants, so it is shown only when they ask. */
  idle: Schema_exports.optionalKey(Schema_exports.String),
  /** Something to fix that does not stop reviews. */
  warning: Schema_exports.optionalKey(Schema_exports.String)
}), inactiveReason = (status) => status.problem ?? status.idle;

// ../../node_modules/jsonc-parser/lib/esm/impl/scanner.js
function createScanner(text2, ignoreTrivia = !1) {
  let len = text2.length, pos = 0, value2 = "", tokenOffset = 0, token = 16, lineNumber = 0, lineStartOffset = 0, tokenLineStartOffset = 0, prevTokenLineStartOffset = 0, scanError = 0;
  function scanHexDigits(count, exact) {
    let digits = 0, value3 = 0;
    for (; digits < count || !exact; ) {
      let ch = text2.charCodeAt(pos);
      if (ch >= 48 && ch <= 57)
        value3 = value3 * 16 + ch - 48;
      else if (ch >= 65 && ch <= 70)
        value3 = value3 * 16 + ch - 65 + 10;
      else if (ch >= 97 && ch <= 102)
        value3 = value3 * 16 + ch - 97 + 10;
      else
        break;
      pos++, digits++;
    }
    return digits < count && (value3 = -1), value3;
  }
  function setPosition(newPosition) {
    pos = newPosition, value2 = "", tokenOffset = 0, token = 16, scanError = 0;
  }
  function scanNumber() {
    let start = pos;
    if (text2.charCodeAt(pos) === 48)
      pos++;
    else
      for (pos++; pos < text2.length && isDigit(text2.charCodeAt(pos)); )
        pos++;
    if (pos < text2.length && text2.charCodeAt(pos) === 46)
      if (pos++, pos < text2.length && isDigit(text2.charCodeAt(pos)))
        for (pos++; pos < text2.length && isDigit(text2.charCodeAt(pos)); )
          pos++;
      else
        return scanError = 3, text2.substring(start, pos);
    let end = pos;
    if (pos < text2.length && (text2.charCodeAt(pos) === 69 || text2.charCodeAt(pos) === 101))
      if (pos++, (pos < text2.length && text2.charCodeAt(pos) === 43 || text2.charCodeAt(pos) === 45) && pos++, pos < text2.length && isDigit(text2.charCodeAt(pos))) {
        for (pos++; pos < text2.length && isDigit(text2.charCodeAt(pos)); )
          pos++;
        end = pos;
      } else
        scanError = 3;
    return text2.substring(start, end);
  }
  function scanString() {
    let result = "", start = pos;
    for (; ; ) {
      if (pos >= len) {
        result += text2.substring(start, pos), scanError = 2;
        break;
      }
      let ch = text2.charCodeAt(pos);
      if (ch === 34) {
        result += text2.substring(start, pos), pos++;
        break;
      }
      if (ch === 92) {
        if (result += text2.substring(start, pos), pos++, pos >= len) {
          scanError = 2;
          break;
        }
        switch (text2.charCodeAt(pos++)) {
          case 34:
            result += '"';
            break;
          case 92:
            result += "\\";
            break;
          case 47:
            result += "/";
            break;
          case 98:
            result += "\b";
            break;
          case 102:
            result += "\f";
            break;
          case 110:
            result += `
`;
            break;
          case 114:
            result += "\r";
            break;
          case 116:
            result += "	";
            break;
          case 117:
            let ch3 = scanHexDigits(4, !0);
            ch3 >= 0 ? result += String.fromCharCode(ch3) : scanError = 4;
            break;
          default:
            scanError = 5;
        }
        start = pos;
        continue;
      }
      if (ch >= 0 && ch <= 31)
        if (isLineBreak(ch)) {
          result += text2.substring(start, pos), scanError = 2;
          break;
        } else
          scanError = 6;
      pos++;
    }
    return result;
  }
  function scanNext() {
    if (value2 = "", scanError = 0, tokenOffset = pos, lineStartOffset = lineNumber, prevTokenLineStartOffset = tokenLineStartOffset, pos >= len)
      return tokenOffset = len, token = 17;
    let code = text2.charCodeAt(pos);
    if (isWhiteSpace(code)) {
      do
        pos++, value2 += String.fromCharCode(code), code = text2.charCodeAt(pos);
      while (isWhiteSpace(code));
      return token = 15;
    }
    if (isLineBreak(code))
      return pos++, value2 += String.fromCharCode(code), code === 13 && text2.charCodeAt(pos) === 10 && (pos++, value2 += `
`), lineNumber++, tokenLineStartOffset = pos, token = 14;
    switch (code) {
      // tokens: []{}:,
      case 123:
        return pos++, token = 1;
      case 125:
        return pos++, token = 2;
      case 91:
        return pos++, token = 3;
      case 93:
        return pos++, token = 4;
      case 58:
        return pos++, token = 6;
      case 44:
        return pos++, token = 5;
      // strings
      case 34:
        return pos++, value2 = scanString(), token = 10;
      // comments
      case 47:
        let start = pos - 1;
        if (text2.charCodeAt(pos + 1) === 47) {
          for (pos += 2; pos < len && !isLineBreak(text2.charCodeAt(pos)); )
            pos++;
          return value2 = text2.substring(start, pos), token = 12;
        }
        if (text2.charCodeAt(pos + 1) === 42) {
          pos += 2;
          let safeLength = len - 1, commentClosed = !1;
          for (; pos < safeLength; ) {
            let ch = text2.charCodeAt(pos);
            if (ch === 42 && text2.charCodeAt(pos + 1) === 47) {
              pos += 2, commentClosed = !0;
              break;
            }
            pos++, isLineBreak(ch) && (ch === 13 && text2.charCodeAt(pos) === 10 && pos++, lineNumber++, tokenLineStartOffset = pos);
          }
          return commentClosed || (pos++, scanError = 1), value2 = text2.substring(start, pos), token = 13;
        }
        return value2 += String.fromCharCode(code), pos++, token = 16;
      // numbers
      case 45:
        if (value2 += String.fromCharCode(code), pos++, pos === len || !isDigit(text2.charCodeAt(pos)))
          return token = 16;
      // found a minus, followed by a number so
      // we fall through to proceed with scanning
      // numbers
      case 48:
      case 49:
      case 50:
      case 51:
      case 52:
      case 53:
      case 54:
      case 55:
      case 56:
      case 57:
        return value2 += scanNumber(), token = 11;
      // literals and unknown symbols
      default:
        for (; pos < len && isUnknownContentCharacter(code); )
          pos++, code = text2.charCodeAt(pos);
        if (tokenOffset !== pos) {
          switch (value2 = text2.substring(tokenOffset, pos), value2) {
            case "true":
              return token = 8;
            case "false":
              return token = 9;
            case "null":
              return token = 7;
          }
          return token = 16;
        }
        return value2 += String.fromCharCode(code), pos++, token = 16;
    }
  }
  function isUnknownContentCharacter(code) {
    if (isWhiteSpace(code) || isLineBreak(code))
      return !1;
    switch (code) {
      case 125:
      case 93:
      case 123:
      case 91:
      case 34:
      case 58:
      case 44:
      case 47:
        return !1;
    }
    return !0;
  }
  function scanNextNonTrivia() {
    let result;
    do
      result = scanNext();
    while (result >= 12 && result <= 15);
    return result;
  }
  return {
    setPosition,
    getPosition: () => pos,
    scan: ignoreTrivia ? scanNextNonTrivia : scanNext,
    getToken: () => token,
    getTokenValue: () => value2,
    getTokenOffset: () => tokenOffset,
    getTokenLength: () => pos - tokenOffset,
    getTokenStartLine: () => lineStartOffset,
    getTokenStartCharacter: () => tokenOffset - prevTokenLineStartOffset,
    getTokenError: () => scanError
  };
}
function isWhiteSpace(ch) {
  return ch === 32 || ch === 9;
}
function isLineBreak(ch) {
  return ch === 10 || ch === 13;
}
function isDigit(ch) {
  return ch >= 48 && ch <= 57;
}
var CharacterCodes;
(function(CharacterCodes2) {
  CharacterCodes2[CharacterCodes2.lineFeed = 10] = "lineFeed", CharacterCodes2[CharacterCodes2.carriageReturn = 13] = "carriageReturn", CharacterCodes2[CharacterCodes2.space = 32] = "space", CharacterCodes2[CharacterCodes2._0 = 48] = "_0", CharacterCodes2[CharacterCodes2._1 = 49] = "_1", CharacterCodes2[CharacterCodes2._2 = 50] = "_2", CharacterCodes2[CharacterCodes2._3 = 51] = "_3", CharacterCodes2[CharacterCodes2._4 = 52] = "_4", CharacterCodes2[CharacterCodes2._5 = 53] = "_5", CharacterCodes2[CharacterCodes2._6 = 54] = "_6", CharacterCodes2[CharacterCodes2._7 = 55] = "_7", CharacterCodes2[CharacterCodes2._8 = 56] = "_8", CharacterCodes2[CharacterCodes2._9 = 57] = "_9", CharacterCodes2[CharacterCodes2.a = 97] = "a", CharacterCodes2[CharacterCodes2.b = 98] = "b", CharacterCodes2[CharacterCodes2.c = 99] = "c", CharacterCodes2[CharacterCodes2.d = 100] = "d", CharacterCodes2[CharacterCodes2.e = 101] = "e", CharacterCodes2[CharacterCodes2.f = 102] = "f", CharacterCodes2[CharacterCodes2.g = 103] = "g", CharacterCodes2[CharacterCodes2.h = 104] = "h", CharacterCodes2[CharacterCodes2.i = 105] = "i", CharacterCodes2[CharacterCodes2.j = 106] = "j", CharacterCodes2[CharacterCodes2.k = 107] = "k", CharacterCodes2[CharacterCodes2.l = 108] = "l", CharacterCodes2[CharacterCodes2.m = 109] = "m", CharacterCodes2[CharacterCodes2.n = 110] = "n", CharacterCodes2[CharacterCodes2.o = 111] = "o", CharacterCodes2[CharacterCodes2.p = 112] = "p", CharacterCodes2[CharacterCodes2.q = 113] = "q", CharacterCodes2[CharacterCodes2.r = 114] = "r", CharacterCodes2[CharacterCodes2.s = 115] = "s", CharacterCodes2[CharacterCodes2.t = 116] = "t", CharacterCodes2[CharacterCodes2.u = 117] = "u", CharacterCodes2[CharacterCodes2.v = 118] = "v", CharacterCodes2[CharacterCodes2.w = 119] = "w", CharacterCodes2[CharacterCodes2.x = 120] = "x", CharacterCodes2[CharacterCodes2.y = 121] = "y", CharacterCodes2[CharacterCodes2.z = 122] = "z", CharacterCodes2[CharacterCodes2.A = 65] = "A", CharacterCodes2[CharacterCodes2.B = 66] = "B", CharacterCodes2[CharacterCodes2.C = 67] = "C", CharacterCodes2[CharacterCodes2.D = 68] = "D", CharacterCodes2[CharacterCodes2.E = 69] = "E", CharacterCodes2[CharacterCodes2.F = 70] = "F", CharacterCodes2[CharacterCodes2.G = 71] = "G", CharacterCodes2[CharacterCodes2.H = 72] = "H", CharacterCodes2[CharacterCodes2.I = 73] = "I", CharacterCodes2[CharacterCodes2.J = 74] = "J", CharacterCodes2[CharacterCodes2.K = 75] = "K", CharacterCodes2[CharacterCodes2.L = 76] = "L", CharacterCodes2[CharacterCodes2.M = 77] = "M", CharacterCodes2[CharacterCodes2.N = 78] = "N", CharacterCodes2[CharacterCodes2.O = 79] = "O", CharacterCodes2[CharacterCodes2.P = 80] = "P", CharacterCodes2[CharacterCodes2.Q = 81] = "Q", CharacterCodes2[CharacterCodes2.R = 82] = "R", CharacterCodes2[CharacterCodes2.S = 83] = "S", CharacterCodes2[CharacterCodes2.T = 84] = "T", CharacterCodes2[CharacterCodes2.U = 85] = "U", CharacterCodes2[CharacterCodes2.V = 86] = "V", CharacterCodes2[CharacterCodes2.W = 87] = "W", CharacterCodes2[CharacterCodes2.X = 88] = "X", CharacterCodes2[CharacterCodes2.Y = 89] = "Y", CharacterCodes2[CharacterCodes2.Z = 90] = "Z", CharacterCodes2[CharacterCodes2.asterisk = 42] = "asterisk", CharacterCodes2[CharacterCodes2.backslash = 92] = "backslash", CharacterCodes2[CharacterCodes2.closeBrace = 125] = "closeBrace", CharacterCodes2[CharacterCodes2.closeBracket = 93] = "closeBracket", CharacterCodes2[CharacterCodes2.colon = 58] = "colon", CharacterCodes2[CharacterCodes2.comma = 44] = "comma", CharacterCodes2[CharacterCodes2.dot = 46] = "dot", CharacterCodes2[CharacterCodes2.doubleQuote = 34] = "doubleQuote", CharacterCodes2[CharacterCodes2.minus = 45] = "minus", CharacterCodes2[CharacterCodes2.openBrace = 123] = "openBrace", CharacterCodes2[CharacterCodes2.openBracket = 91] = "openBracket", CharacterCodes2[CharacterCodes2.plus = 43] = "plus", CharacterCodes2[CharacterCodes2.slash = 47] = "slash", CharacterCodes2[CharacterCodes2.formFeed = 12] = "formFeed", CharacterCodes2[CharacterCodes2.tab = 9] = "tab";
})(CharacterCodes || (CharacterCodes = {}));

// ../../node_modules/jsonc-parser/lib/esm/impl/string-intern.js
var cachedSpaces = new Array(20).fill(0).map((_, index) => " ".repeat(index)), maxCachedValues = 200, cachedBreakLinesWithSpaces = {
  " ": {
    "\n": new Array(maxCachedValues).fill(0).map((_, index) => `
` + " ".repeat(index)),
    "\r": new Array(maxCachedValues).fill(0).map((_, index) => "\r" + " ".repeat(index)),
    "\r\n": new Array(maxCachedValues).fill(0).map((_, index) => `\r
` + " ".repeat(index))
  },
  "	": {
    "\n": new Array(maxCachedValues).fill(0).map((_, index) => `
` + "	".repeat(index)),
    "\r": new Array(maxCachedValues).fill(0).map((_, index) => "\r" + "	".repeat(index)),
    "\r\n": new Array(maxCachedValues).fill(0).map((_, index) => `\r
` + "	".repeat(index))
  }
}, supportedEols = [`
`, "\r", `\r
`];

// ../../node_modules/jsonc-parser/lib/esm/impl/format.js
function format2(documentText, range, options) {
  let initialIndentLevel, formatText, formatTextStart, rangeStart, rangeEnd;
  if (range) {
    for (rangeStart = range.offset, rangeEnd = rangeStart + range.length, formatTextStart = rangeStart; formatTextStart > 0 && !isEOL(documentText, formatTextStart - 1); )
      formatTextStart--;
    let endOffset = rangeEnd;
    for (; endOffset < documentText.length && !isEOL(documentText, endOffset); )
      endOffset++;
    formatText = documentText.substring(formatTextStart, endOffset), initialIndentLevel = computeIndentLevel(formatText, options);
  } else
    formatText = documentText, initialIndentLevel = 0, formatTextStart = 0, rangeStart = 0, rangeEnd = documentText.length;
  let eol = getEOL(options, documentText), eolFastPathSupported = supportedEols.includes(eol), numberLineBreaks = 0, indentLevel = 0, indentValue;
  options.insertSpaces ? indentValue = cachedSpaces[options.tabSize || 4] ?? repeat(cachedSpaces[1], options.tabSize || 4) : indentValue = "	";
  let indentType = indentValue === "	" ? "	" : " ", scanner = createScanner(formatText, !1), hasError = !1;
  function newLinesAndIndent() {
    if (numberLineBreaks > 1)
      return repeat(eol, numberLineBreaks) + repeat(indentValue, initialIndentLevel + indentLevel);
    let amountOfSpaces = indentValue.length * (initialIndentLevel + indentLevel);
    return !eolFastPathSupported || amountOfSpaces > cachedBreakLinesWithSpaces[indentType][eol].length ? eol + repeat(indentValue, initialIndentLevel + indentLevel) : amountOfSpaces <= 0 ? eol : cachedBreakLinesWithSpaces[indentType][eol][amountOfSpaces];
  }
  function scanNext() {
    let token = scanner.scan();
    for (numberLineBreaks = 0; token === 15 || token === 14; )
      token === 14 && options.keepLines ? numberLineBreaks += 1 : token === 14 && (numberLineBreaks = 1), token = scanner.scan();
    return hasError = token === 16 || scanner.getTokenError() !== 0, token;
  }
  let editOperations = [];
  function addEdit(text2, startOffset, endOffset) {
    !hasError && (!range || startOffset < rangeEnd && endOffset > rangeStart) && documentText.substring(startOffset, endOffset) !== text2 && editOperations.push({ offset: startOffset, length: endOffset - startOffset, content: text2 });
  }
  let firstToken = scanNext();
  if (options.keepLines && numberLineBreaks > 0 && addEdit(repeat(eol, numberLineBreaks), 0, 0), firstToken !== 17) {
    let firstTokenStart = scanner.getTokenOffset() + formatTextStart, initialIndent = indentValue.length * initialIndentLevel < 20 && options.insertSpaces ? cachedSpaces[indentValue.length * initialIndentLevel] : repeat(indentValue, initialIndentLevel);
    addEdit(initialIndent, formatTextStart, firstTokenStart);
  }
  for (; firstToken !== 17; ) {
    let firstTokenEnd = scanner.getTokenOffset() + scanner.getTokenLength() + formatTextStart, secondToken = scanNext(), replaceContent = "", needsLineBreak = !1;
    for (; numberLineBreaks === 0 && (secondToken === 12 || secondToken === 13); ) {
      let commentTokenStart = scanner.getTokenOffset() + formatTextStart;
      addEdit(cachedSpaces[1], firstTokenEnd, commentTokenStart), firstTokenEnd = scanner.getTokenOffset() + scanner.getTokenLength() + formatTextStart, needsLineBreak = secondToken === 12, replaceContent = needsLineBreak ? newLinesAndIndent() : "", secondToken = scanNext();
    }
    if (secondToken === 2)
      firstToken !== 1 && indentLevel--, options.keepLines && numberLineBreaks > 0 || !options.keepLines && firstToken !== 1 ? replaceContent = newLinesAndIndent() : options.keepLines && (replaceContent = cachedSpaces[1]);
    else if (secondToken === 4)
      firstToken !== 3 && indentLevel--, options.keepLines && numberLineBreaks > 0 || !options.keepLines && firstToken !== 3 ? replaceContent = newLinesAndIndent() : options.keepLines && (replaceContent = cachedSpaces[1]);
    else {
      switch (firstToken) {
        case 3:
        case 1:
          indentLevel++, options.keepLines && numberLineBreaks > 0 || !options.keepLines ? replaceContent = newLinesAndIndent() : replaceContent = cachedSpaces[1];
          break;
        case 5:
          options.keepLines && numberLineBreaks > 0 || !options.keepLines ? replaceContent = newLinesAndIndent() : replaceContent = cachedSpaces[1];
          break;
        case 12:
          replaceContent = newLinesAndIndent();
          break;
        case 13:
          numberLineBreaks > 0 ? replaceContent = newLinesAndIndent() : needsLineBreak || (replaceContent = cachedSpaces[1]);
          break;
        case 6:
          options.keepLines && numberLineBreaks > 0 ? replaceContent = newLinesAndIndent() : needsLineBreak || (replaceContent = cachedSpaces[1]);
          break;
        case 10:
          options.keepLines && numberLineBreaks > 0 ? replaceContent = newLinesAndIndent() : secondToken === 6 && !needsLineBreak && (replaceContent = "");
          break;
        case 7:
        case 8:
        case 9:
        case 11:
        case 2:
        case 4:
          options.keepLines && numberLineBreaks > 0 ? replaceContent = newLinesAndIndent() : (secondToken === 12 || secondToken === 13) && !needsLineBreak ? replaceContent = cachedSpaces[1] : secondToken !== 5 && secondToken !== 17 && (hasError = !0);
          break;
        case 16:
          hasError = !0;
          break;
      }
      numberLineBreaks > 0 && (secondToken === 12 || secondToken === 13) && (replaceContent = newLinesAndIndent());
    }
    secondToken === 17 && (options.keepLines && numberLineBreaks > 0 ? replaceContent = newLinesAndIndent() : replaceContent = options.insertFinalNewline ? eol : "");
    let secondTokenStart = scanner.getTokenOffset() + formatTextStart;
    addEdit(replaceContent, firstTokenEnd, secondTokenStart), firstToken = secondToken;
  }
  return editOperations;
}
function repeat(s, count) {
  let result = "";
  for (let i = 0; i < count; i++)
    result += s;
  return result;
}
function computeIndentLevel(content, options) {
  let i = 0, nChars = 0, tabSize = options.tabSize || 4;
  for (; i < content.length; ) {
    let ch = content.charAt(i);
    if (ch === cachedSpaces[1])
      nChars++;
    else if (ch === "	")
      nChars += tabSize;
    else
      break;
    i++;
  }
  return Math.floor(nChars / tabSize);
}
function getEOL(options, text2) {
  for (let i = 0; i < text2.length; i++) {
    let ch = text2.charAt(i);
    if (ch === "\r")
      return i + 1 < text2.length && text2.charAt(i + 1) === `
` ? `\r
` : "\r";
    if (ch === `
`)
      return `
`;
  }
  return options && options.eol || `
`;
}
function isEOL(text2, offset) {
  return `\r
`.indexOf(text2.charAt(offset)) !== -1;
}

// ../../node_modules/jsonc-parser/lib/esm/impl/parser.js
var ParseOptions;
(function(ParseOptions2) {
  ParseOptions2.DEFAULT = {
    allowTrailingComma: !1
  };
})(ParseOptions || (ParseOptions = {}));
function parse(text2, errors = [], options = ParseOptions.DEFAULT) {
  let currentProperty = null, currentParent = [], previousParents = [];
  function onValue(value2) {
    Array.isArray(currentParent) ? currentParent.push(value2) : currentProperty !== null && (currentParent[currentProperty] = value2);
  }
  return visit(text2, {
    onObjectBegin: () => {
      let object = {};
      onValue(object), previousParents.push(currentParent), currentParent = object, currentProperty = null;
    },
    onObjectProperty: (name) => {
      currentProperty = name;
    },
    onObjectEnd: () => {
      currentParent = previousParents.pop();
    },
    onArrayBegin: () => {
      let array = [];
      onValue(array), previousParents.push(currentParent), currentParent = array, currentProperty = null;
    },
    onArrayEnd: () => {
      currentParent = previousParents.pop();
    },
    onLiteralValue: onValue,
    onError: (error, offset, length) => {
      errors.push({ error, offset, length });
    }
  }, options), currentParent[0];
}
function parseTree(text2, errors = [], options = ParseOptions.DEFAULT) {
  let currentParent = { type: "array", offset: -1, length: -1, children: [], parent: void 0 };
  function ensurePropertyComplete(endOffset) {
    currentParent.type === "property" && (currentParent.length = endOffset - currentParent.offset, currentParent = currentParent.parent);
  }
  function onValue(valueNode) {
    return currentParent.children.push(valueNode), valueNode;
  }
  visit(text2, {
    onObjectBegin: (offset) => {
      currentParent = onValue({ type: "object", offset, length: -1, parent: currentParent, children: [] });
    },
    onObjectProperty: (name, offset, length) => {
      currentParent = onValue({ type: "property", offset, length: -1, parent: currentParent, children: [] }), currentParent.children.push({ type: "string", value: name, offset, length, parent: currentParent });
    },
    onObjectEnd: (offset, length) => {
      ensurePropertyComplete(offset + length), currentParent.length = offset + length - currentParent.offset, currentParent = currentParent.parent, ensurePropertyComplete(offset + length);
    },
    onArrayBegin: (offset, length) => {
      currentParent = onValue({ type: "array", offset, length: -1, parent: currentParent, children: [] });
    },
    onArrayEnd: (offset, length) => {
      currentParent.length = offset + length - currentParent.offset, currentParent = currentParent.parent, ensurePropertyComplete(offset + length);
    },
    onLiteralValue: (value2, offset, length) => {
      onValue({ type: getNodeType(value2), offset, length, parent: currentParent, value: value2 }), ensurePropertyComplete(offset + length);
    },
    onSeparator: (sep, offset, length) => {
      currentParent.type === "property" && (sep === ":" ? currentParent.colonOffset = offset : sep === "," && ensurePropertyComplete(offset));
    },
    onError: (error, offset, length) => {
      errors.push({ error, offset, length });
    }
  }, options);
  let result = currentParent.children[0];
  return result && delete result.parent, result;
}
function findNodeAtLocation(root, path) {
  if (!root)
    return;
  let node = root;
  for (let segment of path)
    if (typeof segment == "string") {
      if (node.type !== "object" || !Array.isArray(node.children))
        return;
      let found = !1;
      for (let propertyNode of node.children)
        if (Array.isArray(propertyNode.children) && propertyNode.children[0].value === segment && propertyNode.children.length === 2) {
          node = propertyNode.children[1], found = !0;
          break;
        }
      if (!found)
        return;
    } else {
      let index = segment;
      if (node.type !== "array" || index < 0 || !Array.isArray(node.children) || index >= node.children.length)
        return;
      node = node.children[index];
    }
  return node;
}
function visit(text2, visitor, options = ParseOptions.DEFAULT) {
  let _scanner = createScanner(text2, !1), _jsonPath = [], suppressedCallbacks = 0;
  function toNoArgVisit(visitFunction) {
    return visitFunction ? () => suppressedCallbacks === 0 && visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter()) : () => !0;
  }
  function toOneArgVisit(visitFunction) {
    return visitFunction ? (arg) => suppressedCallbacks === 0 && visitFunction(arg, _scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter()) : () => !0;
  }
  function toOneArgVisitWithPath(visitFunction) {
    return visitFunction ? (arg) => suppressedCallbacks === 0 && visitFunction(arg, _scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter(), () => _jsonPath.slice()) : () => !0;
  }
  function toBeginVisit(visitFunction) {
    return visitFunction ? () => {
      suppressedCallbacks > 0 ? suppressedCallbacks++ : visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter(), () => _jsonPath.slice()) === !1 && (suppressedCallbacks = 1);
    } : () => !0;
  }
  function toEndVisit(visitFunction) {
    return visitFunction ? () => {
      suppressedCallbacks > 0 && suppressedCallbacks--, suppressedCallbacks === 0 && visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter());
    } : () => !0;
  }
  let onObjectBegin = toBeginVisit(visitor.onObjectBegin), onObjectProperty = toOneArgVisitWithPath(visitor.onObjectProperty), onObjectEnd = toEndVisit(visitor.onObjectEnd), onArrayBegin = toBeginVisit(visitor.onArrayBegin), onArrayEnd = toEndVisit(visitor.onArrayEnd), onLiteralValue = toOneArgVisitWithPath(visitor.onLiteralValue), onSeparator = toOneArgVisit(visitor.onSeparator), onComment = toNoArgVisit(visitor.onComment), onError2 = toOneArgVisit(visitor.onError), disallowComments = options && options.disallowComments, allowTrailingComma = options && options.allowTrailingComma;
  function scanNext() {
    for (; ; ) {
      let token = _scanner.scan();
      switch (_scanner.getTokenError()) {
        case 4:
          handleError(
            14
            /* ParseErrorCode.InvalidUnicode */
          );
          break;
        case 5:
          handleError(
            15
            /* ParseErrorCode.InvalidEscapeCharacter */
          );
          break;
        case 3:
          handleError(
            13
            /* ParseErrorCode.UnexpectedEndOfNumber */
          );
          break;
        case 1:
          disallowComments || handleError(
            11
            /* ParseErrorCode.UnexpectedEndOfComment */
          );
          break;
        case 2:
          handleError(
            12
            /* ParseErrorCode.UnexpectedEndOfString */
          );
          break;
        case 6:
          handleError(
            16
            /* ParseErrorCode.InvalidCharacter */
          );
          break;
      }
      switch (token) {
        case 12:
        case 13:
          disallowComments ? handleError(
            10
            /* ParseErrorCode.InvalidCommentToken */
          ) : onComment();
          break;
        case 16:
          handleError(
            1
            /* ParseErrorCode.InvalidSymbol */
          );
          break;
        case 15:
        case 14:
          break;
        default:
          return token;
      }
    }
  }
  function handleError(error, skipUntilAfter = [], skipUntil = []) {
    if (onError2(error), skipUntilAfter.length + skipUntil.length > 0) {
      let token = _scanner.getToken();
      for (; token !== 17; ) {
        if (skipUntilAfter.indexOf(token) !== -1) {
          scanNext();
          break;
        } else if (skipUntil.indexOf(token) !== -1)
          break;
        token = scanNext();
      }
    }
  }
  function parseString(isValue) {
    let value2 = _scanner.getTokenValue();
    return isValue ? onLiteralValue(value2) : (onObjectProperty(value2), _jsonPath.push(value2)), scanNext(), !0;
  }
  function parseLiteral() {
    switch (_scanner.getToken()) {
      case 11:
        let tokenValue = _scanner.getTokenValue(), value2 = Number(tokenValue);
        isNaN(value2) && (handleError(
          2
          /* ParseErrorCode.InvalidNumberFormat */
        ), value2 = 0), onLiteralValue(value2);
        break;
      case 7:
        onLiteralValue(null);
        break;
      case 8:
        onLiteralValue(!0);
        break;
      case 9:
        onLiteralValue(!1);
        break;
      default:
        return !1;
    }
    return scanNext(), !0;
  }
  function parseProperty() {
    return _scanner.getToken() !== 10 ? (handleError(3, [], [
      2,
      5
      /* SyntaxKind.CommaToken */
    ]), !1) : (parseString(!1), _scanner.getToken() === 6 ? (onSeparator(":"), scanNext(), parseValue() || handleError(4, [], [
      2,
      5
      /* SyntaxKind.CommaToken */
    ])) : handleError(5, [], [
      2,
      5
      /* SyntaxKind.CommaToken */
    ]), _jsonPath.pop(), !0);
  }
  function parseObject() {
    onObjectBegin(), scanNext();
    let needsComma = !1;
    for (; _scanner.getToken() !== 2 && _scanner.getToken() !== 17; ) {
      if (_scanner.getToken() === 5) {
        if (needsComma || handleError(4, [], []), onSeparator(","), scanNext(), _scanner.getToken() === 2 && allowTrailingComma)
          break;
      } else needsComma && handleError(6, [], []);
      parseProperty() || handleError(4, [], [
        2,
        5
        /* SyntaxKind.CommaToken */
      ]), needsComma = !0;
    }
    return onObjectEnd(), _scanner.getToken() !== 2 ? handleError(7, [
      2
      /* SyntaxKind.CloseBraceToken */
    ], []) : scanNext(), !0;
  }
  function parseArray() {
    onArrayBegin(), scanNext();
    let isFirstElement = !0, needsComma = !1;
    for (; _scanner.getToken() !== 4 && _scanner.getToken() !== 17; ) {
      if (_scanner.getToken() === 5) {
        if (needsComma || handleError(4, [], []), onSeparator(","), scanNext(), _scanner.getToken() === 4 && allowTrailingComma)
          break;
      } else needsComma && handleError(6, [], []);
      isFirstElement ? (_jsonPath.push(0), isFirstElement = !1) : _jsonPath[_jsonPath.length - 1]++, parseValue() || handleError(4, [], [
        4,
        5
        /* SyntaxKind.CommaToken */
      ]), needsComma = !0;
    }
    return onArrayEnd(), isFirstElement || _jsonPath.pop(), _scanner.getToken() !== 4 ? handleError(8, [
      4
      /* SyntaxKind.CloseBracketToken */
    ], []) : scanNext(), !0;
  }
  function parseValue() {
    switch (_scanner.getToken()) {
      case 3:
        return parseArray();
      case 1:
        return parseObject();
      case 10:
        return parseString(!0);
      default:
        return parseLiteral();
    }
  }
  return scanNext(), _scanner.getToken() === 17 ? options.allowEmptyContent ? !0 : (handleError(4, [], []), !1) : parseValue() ? (_scanner.getToken() !== 17 && handleError(9, [], []), !0) : (handleError(4, [], []), !1);
}
function getNodeType(value2) {
  switch (typeof value2) {
    case "boolean":
      return "boolean";
    case "number":
      return "number";
    case "string":
      return "string";
    case "object": {
      if (value2) {
        if (Array.isArray(value2))
          return "array";
      } else return "null";
      return "object";
    }
    default:
      return "null";
  }
}

// ../../node_modules/jsonc-parser/lib/esm/impl/edit.js
function setProperty(text2, originalPath, value2, options) {
  let path = originalPath.slice(), root = parseTree(text2, []), parent, lastSegment;
  for (; path.length > 0 && (lastSegment = path.pop(), parent = findNodeAtLocation(root, path), parent === void 0 && value2 !== void 0); )
    typeof lastSegment == "string" ? value2 = { [lastSegment]: value2 } : value2 = [value2];
  if (parent)
    if (parent.type === "object" && typeof lastSegment == "string" && Array.isArray(parent.children)) {
      let existing = findNodeAtLocation(parent, [lastSegment]);
      if (existing !== void 0)
        if (value2 === void 0) {
          if (!existing.parent)
            throw new Error("Malformed AST");
          let propertyIndex = parent.children.indexOf(existing.parent), removeBegin, removeEnd = existing.parent.offset + existing.parent.length;
          if (propertyIndex > 0) {
            let previous = parent.children[propertyIndex - 1];
            removeBegin = previous.offset + previous.length;
          } else
            removeBegin = parent.offset + 1, parent.children.length > 1 && (removeEnd = parent.children[1].offset);
          return withFormatting(text2, { offset: removeBegin, length: removeEnd - removeBegin, content: "" }, options);
        } else
          return withFormatting(text2, { offset: existing.offset, length: existing.length, content: JSON.stringify(value2) }, options);
      else {
        if (value2 === void 0)
          return [];
        let newProperty = `${JSON.stringify(lastSegment)}: ${JSON.stringify(value2)}`, index = options.getInsertionIndex ? options.getInsertionIndex(parent.children.map((p) => p.children[0].value)) : parent.children.length, edit;
        if (index > 0) {
          let previous = parent.children[index - 1];
          edit = { offset: previous.offset + previous.length, length: 0, content: "," + newProperty };
        } else parent.children.length === 0 ? edit = { offset: parent.offset + 1, length: 0, content: newProperty } : edit = { offset: parent.offset + 1, length: 0, content: newProperty + "," };
        return withFormatting(text2, edit, options);
      }
    } else if (parent.type === "array" && typeof lastSegment == "number" && Array.isArray(parent.children)) {
      let insertIndex = lastSegment;
      if (insertIndex === -1) {
        let newProperty = `${JSON.stringify(value2)}`, edit;
        if (parent.children.length === 0)
          edit = { offset: parent.offset + 1, length: 0, content: newProperty };
        else {
          let previous = parent.children[parent.children.length - 1];
          edit = { offset: previous.offset + previous.length, length: 0, content: "," + newProperty };
        }
        return withFormatting(text2, edit, options);
      } else if (value2 === void 0 && parent.children.length >= 0) {
        let removalIndex = lastSegment, toRemove = parent.children[removalIndex], edit;
        if (parent.children.length === 1)
          edit = { offset: parent.offset + 1, length: parent.length - 2, content: "" };
        else if (parent.children.length - 1 === removalIndex) {
          let previous = parent.children[removalIndex - 1], offset = previous.offset + previous.length, parentEndOffset = parent.offset + parent.length;
          edit = { offset, length: parentEndOffset - 2 - offset, content: "" };
        } else
          edit = { offset: toRemove.offset, length: parent.children[removalIndex + 1].offset - toRemove.offset, content: "" };
        return withFormatting(text2, edit, options);
      } else if (value2 !== void 0) {
        let edit, newProperty = `${JSON.stringify(value2)}`;
        if (!options.isArrayInsertion && parent.children.length > lastSegment) {
          let toModify = parent.children[lastSegment];
          edit = { offset: toModify.offset, length: toModify.length, content: newProperty };
        } else if (parent.children.length === 0 || lastSegment === 0)
          edit = { offset: parent.offset + 1, length: 0, content: parent.children.length === 0 ? newProperty : newProperty + "," };
        else {
          let index = lastSegment > parent.children.length ? parent.children.length : lastSegment, previous = parent.children[index - 1];
          edit = { offset: previous.offset + previous.length, length: 0, content: "," + newProperty };
        }
        return withFormatting(text2, edit, options);
      } else
        throw new Error(`Can not ${value2 === void 0 ? "remove" : options.isArrayInsertion ? "insert" : "modify"} Array index ${insertIndex} as length is not sufficient`);
    } else
      throw new Error(`Can not add ${typeof lastSegment != "number" ? "index" : "property"} to parent of type ${parent.type}`);
  else {
    if (value2 === void 0)
      throw new Error("Can not delete in empty document");
    return withFormatting(text2, { offset: root ? root.offset : 0, length: root ? root.length : 0, content: JSON.stringify(value2) }, options);
  }
}
function withFormatting(text2, edit, options) {
  if (!options.formattingOptions)
    return [edit];
  let newText = applyEdit(text2, edit), begin = edit.offset, end = edit.offset + edit.content.length;
  if (edit.length === 0 || edit.content.length === 0) {
    for (; begin > 0 && !isEOL(newText, begin - 1); )
      begin--;
    for (; end < newText.length && !isEOL(newText, end); )
      end++;
  }
  let edits = format2(newText, { offset: begin, length: end - begin }, { ...options.formattingOptions, keepLines: !1 });
  for (let i = edits.length - 1; i >= 0; i--) {
    let edit2 = edits[i];
    newText = applyEdit(newText, edit2), begin = Math.min(begin, edit2.offset), end = Math.max(end, edit2.offset + edit2.length), end += edit2.content.length - edit2.length;
  }
  let editLength = text2.length - (newText.length - end) - begin;
  return [{ offset: begin, length: editLength, content: newText.substring(begin, end) }];
}
function applyEdit(text2, edit) {
  return text2.substring(0, edit.offset) + edit.content + text2.substring(edit.offset + edit.length);
}

// ../../node_modules/jsonc-parser/lib/esm/main.js
var ScanError;
(function(ScanError2) {
  ScanError2[ScanError2.None = 0] = "None", ScanError2[ScanError2.UnexpectedEndOfComment = 1] = "UnexpectedEndOfComment", ScanError2[ScanError2.UnexpectedEndOfString = 2] = "UnexpectedEndOfString", ScanError2[ScanError2.UnexpectedEndOfNumber = 3] = "UnexpectedEndOfNumber", ScanError2[ScanError2.InvalidUnicode = 4] = "InvalidUnicode", ScanError2[ScanError2.InvalidEscapeCharacter = 5] = "InvalidEscapeCharacter", ScanError2[ScanError2.InvalidCharacter = 6] = "InvalidCharacter";
})(ScanError || (ScanError = {}));
var SyntaxKind;
(function(SyntaxKind2) {
  SyntaxKind2[SyntaxKind2.OpenBraceToken = 1] = "OpenBraceToken", SyntaxKind2[SyntaxKind2.CloseBraceToken = 2] = "CloseBraceToken", SyntaxKind2[SyntaxKind2.OpenBracketToken = 3] = "OpenBracketToken", SyntaxKind2[SyntaxKind2.CloseBracketToken = 4] = "CloseBracketToken", SyntaxKind2[SyntaxKind2.CommaToken = 5] = "CommaToken", SyntaxKind2[SyntaxKind2.ColonToken = 6] = "ColonToken", SyntaxKind2[SyntaxKind2.NullKeyword = 7] = "NullKeyword", SyntaxKind2[SyntaxKind2.TrueKeyword = 8] = "TrueKeyword", SyntaxKind2[SyntaxKind2.FalseKeyword = 9] = "FalseKeyword", SyntaxKind2[SyntaxKind2.StringLiteral = 10] = "StringLiteral", SyntaxKind2[SyntaxKind2.NumericLiteral = 11] = "NumericLiteral", SyntaxKind2[SyntaxKind2.LineCommentTrivia = 12] = "LineCommentTrivia", SyntaxKind2[SyntaxKind2.BlockCommentTrivia = 13] = "BlockCommentTrivia", SyntaxKind2[SyntaxKind2.LineBreakTrivia = 14] = "LineBreakTrivia", SyntaxKind2[SyntaxKind2.Trivia = 15] = "Trivia", SyntaxKind2[SyntaxKind2.Unknown = 16] = "Unknown", SyntaxKind2[SyntaxKind2.EOF = 17] = "EOF";
})(SyntaxKind || (SyntaxKind = {}));
var parse2 = parse;
var ParseErrorCode;
(function(ParseErrorCode2) {
  ParseErrorCode2[ParseErrorCode2.InvalidSymbol = 1] = "InvalidSymbol", ParseErrorCode2[ParseErrorCode2.InvalidNumberFormat = 2] = "InvalidNumberFormat", ParseErrorCode2[ParseErrorCode2.PropertyNameExpected = 3] = "PropertyNameExpected", ParseErrorCode2[ParseErrorCode2.ValueExpected = 4] = "ValueExpected", ParseErrorCode2[ParseErrorCode2.ColonExpected = 5] = "ColonExpected", ParseErrorCode2[ParseErrorCode2.CommaExpected = 6] = "CommaExpected", ParseErrorCode2[ParseErrorCode2.CloseBraceExpected = 7] = "CloseBraceExpected", ParseErrorCode2[ParseErrorCode2.CloseBracketExpected = 8] = "CloseBracketExpected", ParseErrorCode2[ParseErrorCode2.EndOfFileExpected = 9] = "EndOfFileExpected", ParseErrorCode2[ParseErrorCode2.InvalidCommentToken = 10] = "InvalidCommentToken", ParseErrorCode2[ParseErrorCode2.UnexpectedEndOfComment = 11] = "UnexpectedEndOfComment", ParseErrorCode2[ParseErrorCode2.UnexpectedEndOfString = 12] = "UnexpectedEndOfString", ParseErrorCode2[ParseErrorCode2.UnexpectedEndOfNumber = 13] = "UnexpectedEndOfNumber", ParseErrorCode2[ParseErrorCode2.InvalidUnicode = 14] = "InvalidUnicode", ParseErrorCode2[ParseErrorCode2.InvalidEscapeCharacter = 15] = "InvalidEscapeCharacter", ParseErrorCode2[ParseErrorCode2.InvalidCharacter = 16] = "InvalidCharacter";
})(ParseErrorCode || (ParseErrorCode = {}));
function modify(text2, path, value2, options) {
  return setProperty(text2, path, value2, options);
}
function applyEdits(text2, edits) {
  let sortedEdits = edits.slice(0).sort((a, b) => {
    let diff = a.offset - b.offset;
    return diff === 0 ? a.length - b.length : diff;
  }), lastModifiedOffset = text2.length;
  for (let i = sortedEdits.length - 1; i >= 0; i--) {
    let e = sortedEdits[i];
    if (e.offset + e.length <= lastModifiedOffset)
      text2 = applyEdit(text2, e);
    else
      throw new Error("Overlapping edit");
    lastModifiedOffset = e.offset;
  }
  return text2;
}

// dist/config-lease.js
import * as fs from "node:fs";
var import_proper_lockfile = __toESM(require_proper_lockfile(), 1), ConfigLeaseError = class extends TaggedError2()("ConfigLeaseError", {
  operation: Literals(["busy", "write"])
}) {
}, sameOwner = (owner, current) => owner.dev === current.dev && owner.ino === current.ino && owner.birthtimeNs === current.birthtimeNs, acquireConfigLease = fn("ConfigLease.acquire")(function* (path, retries = 20) {
  let clock = yield* Clock, lockPath = `${path}.review-lock`, compromised = !1, owner, releaseDirectory = (target) => {
    if (owner !== void 0 && !sameOwner(owner, fs.statSync(target, { bigint: !0 })))
      throw new ConfigLeaseError({ operation: "write" });
    fs.rmdirSync(target);
  }, leaseFileSystem = {
    ...fs,
    mkdir: (target, callback3) => fs.mkdir(target, { mode: 448 }, callback3),
    rmdirSync: releaseDirectory,
    rmdir: (target, callback3) => {
      try {
        releaseDirectory(target), callback3(null);
      } catch {
        callback3(new ConfigLeaseError({ operation: "write" }));
      }
    }
  };
  yield* acquireRelease(tryPromise({
    try: () => import_proper_lockfile.default.lock(path, {
      realpath: !1,
      lockfilePath: lockPath,
      stale: 1e4,
      update: 2e3,
      retries: { retries, minTimeout: 50, maxTimeout: 100, factor: 1.2 },
      onCompromised: () => {
        compromised = !0;
      },
      fs: leaseFileSystem
    }),
    catch: () => new ConfigLeaseError({ operation: "busy" })
  }), (release) => tryPromise({
    try: () => release(),
    catch: () => new ConfigLeaseError({ operation: "write" })
  }).pipe(ignore)), owner = yield* try_2({
    try: () => fs.statSync(lockPath, { bigint: !0 }),
    catch: () => new ConfigLeaseError({ operation: "write" })
  });
  let withOwnership = fn("ConfigLease.withOwnership")(function* (operation) {
    return yield* try_2({
      try: () => {
        let current = fs.statSync(lockPath, { bigint: !0 });
        if (compromised || owner === void 0 || !sameOwner(owner, current) || Number(current.mtimeNs / 1000000n) < clock.currentTimeMillisUnsafe() - 1e4)
          throw new ConfigLeaseError({ operation: "write" });
        return operation();
      },
      catch: () => new ConfigLeaseError({ operation: "write" })
    });
  });
  return { replace: (temporary) => withOwnership(() => fs.renameSync(temporary, path)), withOwnership };
});

// dist/config-file.js
var ConfigFileError = class extends Schema_exports.TaggedError()("ConfigFileError", {
  operation: Schema_exports.Literals(["read", "busy", "write"])
}) {
}, createConfigFile = Effect_exports.fn("ConfigFile.create")(function* (path, prepare) {
  let fs2 = yield* FileSystem_exports.FileSystem, directory = (yield* Path_exports.Path).dirname(path), read2 = Effect_exports.fn("ConfigFile.read")(function* () {
    return yield* fs2.readFileString(path).pipe(Effect_exports.catchReason("PlatformError", "NotFound", () => Effect_exports.undefined), Effect_exports.mapError(() => new ConfigFileError({ operation: "read" })));
  }), update = Effect_exports.fn("ConfigFile.update")(function* (edit) {
    return yield* Effect_exports.scoped(Effect_exports.gen(function* () {
      yield* fs2.makeDirectory(directory, { recursive: !0, mode: 448 }).pipe(Effect_exports.mapError(() => new ConfigFileError({ operation: "write" })));
      let lease = yield* acquireConfigLease(path).pipe(Effect_exports.mapError((error) => new ConfigFileError({ operation: error.operation }))), edited = yield* edit(yield* read2()), temporary = yield* fs2.makeTempFileScoped({ directory, prefix: ".jevvy-write-" }).pipe(Effect_exports.mapError(() => new ConfigFileError({ operation: "write" })));
      return yield* fs2.chmod(temporary, 384).pipe(Effect_exports.mapError(() => new ConfigFileError({ operation: "write" }))), yield* prepare === void 0 ? fs2.writeFileString(temporary, edited.content).pipe(Effect_exports.mapError(() => new ConfigFileError({ operation: "write" }))) : prepare(temporary, edited.content), yield* lease.replace(temporary).pipe(Effect_exports.mapError((error) => new ConfigFileError({ operation: error.operation }))), edited.value;
    }));
  }, Effect_exports.uninterruptible);
  return { read: read2, update };
});

// dist/review-control.js
var ReviewHarness = Schema_exports.Literals(["opencode", "claude"]), HarnessReviewConfig = Schema_exports.Struct({
  enabled: Schema_exports.optionalKey(Schema_exports.Boolean)
}), decodeHarnessControl = Schema_exports.decodeUnknownEffect(Schema_exports.UndefinedOr(HarnessReviewConfig), {
  onExcessProperty: "error"
}), ControlDocument = Schema_exports.Struct({
  permissions: Schema_exports.optionalKey(Schema_exports.Struct({
    transcriptNotes: Schema_exports.optionalKey(Schema_exports.Struct({ enabled: Schema_exports.optionalKey(Schema_exports.Boolean) })),
    opencode: Schema_exports.optionalKey(Schema_exports.Unknown),
    claude: Schema_exports.optionalKey(Schema_exports.Unknown)
  }))
}), ReviewControlError = class extends Schema_exports.TaggedError()("ReviewControlError", {
  operation: Schema_exports.Literals(["read", "parse", "busy", "write"])
}) {
}, decodeControls = Effect_exports.fn("ReviewControl.decode")(function* (raw2) {
  let errors = [], value2 = parse2(raw2, errors, { allowTrailingComma: !0 });
  return errors.length > 0 ? yield* new ReviewControlError({ operation: "parse" }) : yield* Effect_exports.gen(function* () {
    let document = yield* Schema_exports.decodeUnknownEffect(ControlDocument)(value2);
    return { permissions: {
      transcriptNotes: document.permissions?.transcriptNotes?.enabled ?? !1,
      opencode: yield* decodeHarnessControl(document.permissions?.opencode),
      claude: yield* decodeHarnessControl(document.permissions?.claude)
    } };
  }).pipe(Effect_exports.mapError(() => new ReviewControlError({ operation: "parse" })));
}), createReviewControl = Effect_exports.fn("ReviewControl.create")(function* (path, providedFile) {
  let file2 = providedFile ?? (yield* createConfigFile(path)), readDocument2 = Effect_exports.fn("ReviewControl.readDocument")(function* () {
    let raw2 = yield* file2.read().pipe(Effect_exports.mapError(() => new ReviewControlError({ operation: "read" })));
    if (raw2 === void 0)
      return yield* new ReviewControlError({ operation: "read" });
    let document = yield* decodeControls(raw2);
    return { raw: raw2, document };
  }), read2 = Effect_exports.fn("ReviewControl.read")(function* (harness) {
    let { document } = yield* readDocument2();
    return { enabled: document.permissions?.[harness]?.enabled ?? !0 };
  }), change = Effect_exports.fn("ReviewControl.change")(function* (harness, enabled) {
    return yield* file2.update((raw2) => Effect_exports.gen(function* () {
      if (raw2 === void 0)
        return yield* new ReviewControlError({ operation: "read" });
      let current = (yield* decodeControls(raw2)).permissions?.[harness]?.enabled ?? !0, state = { enabled: enabled ?? !current }, formattingOptions = { insertSpaces: !0, tabSize: 2, eol: `
` };
      return { content: applyEdits(raw2, modify(raw2, ["permissions", harness, "enabled"], state.enabled, {
        formattingOptions
      })), value: state };
    })).pipe(Effect_exports.mapError((error) => new ReviewControlError({ operation: error.operation })));
  }), readTranscriptNotes = Effect_exports.fn("ReviewControl.readTranscriptNotes")(function* () {
    let { document } = yield* readDocument2();
    return document.permissions.transcriptNotes;
  });
  return { read: read2, readTranscriptNotes, change };
}), withReviewEnabled = Effect_exports.fn("ReviewControl.withReviewEnabled")(function* (control, harness, review) {
  if ((yield* control.read(harness).pipe(Effect_exports.orElseSucceed(() => {
  })))?.enabled === !0)
    return yield* review;
});

// dist/config-path.js
import { homedir } from "node:os";
import { join as join2 } from "node:path";
var globalClaudeConfigDirectory = () => process.env.CLAUDE_CONFIG_DIR || join2(homedir(), ".claude"), globalJevvyConfigPath = () => {
  let override = process.env.JEVVY_CONFIG?.trim();
  if (override !== void 0 && override.length > 0)
    return override;
  let xdg = process.env.XDG_CONFIG_HOME?.trim(), root = xdg !== void 0 && xdg.length > 0 ? xdg : join2(homedir(), ".config");
  return join2(root, "jevvy", "jevvy.jsonc");
};

// ../../node_modules/effect/dist/http/HttpBody.js
var TypeId = "~effect/http/HttpBody";
var HttpBodyErrorTypeId = "~effect/http/HttpBody/HttpBodyError", HttpBodyError = class extends (/* @__PURE__ */ TaggedError("HttpBodyError")) {
  /**
   * Marks this value as an HTTP body error for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [HttpBodyErrorTypeId] = HttpBodyErrorTypeId;
};
var Proto = class {
  [TypeId];
  constructor() {
    this[TypeId] = TypeId;
  }
  [NodeInspectSymbol]() {
    return this.toJSON();
  }
  toString() {
    return format(this, {
      ignoreToString: !0
    });
  }
}, Empty = class extends Proto {
  _tag = "Empty";
  toJSON() {
    return {
      _id: "effect/HttpBody",
      _tag: "Empty"
    };
  }
}, empty3 = /* @__PURE__ */ new Empty();
var Uint8Array2 = class extends Proto {
  _tag = "Uint8Array";
  contentType;
  contentLength;
  /** Original text retained for adapters that can skip encoding. */
  text;
  _body;
  constructor(body, contentType, contentLength, text2) {
    super(), this._body = body, this.text = text2, this.contentType = contentType, this.contentLength = contentLength;
  }
  get body() {
    return this._body ??= encodeText(this.text);
  }
  toJSON() {
    return {
      _id: "effect/HttpBody",
      _tag: "Uint8Array",
      body: this.contentType.startsWith("text/") || this.contentType.endsWith("json") ? new TextDecoder().decode(this.body) : `Uint8Array(${this.body.length})`,
      contentType: this.contentType,
      contentLength: this.contentLength
    };
  }
};
var encoder = /* @__PURE__ */ new TextEncoder(), buffer = globalThis.Buffer, encodeText = buffer !== void 0 ? (body) => buffer.from(body, "utf8") : (body) => encoder.encode(body), text = (body, contentType) => {
  if (typeof body != "string" && (body = body === void 0 ? "" : String(body)), buffer !== void 0)
    return new Uint8Array2(void 0, contentType ?? "text/plain", buffer.byteLength(body, "utf8"), body);
  let bytes2 = encoder.encode(body);
  return new Uint8Array2(bytes2, contentType ?? "text/plain", bytes2.length, body);
};
var json = (body, contentType) => try_2({
  try: () => text(JSON.stringify(body), contentType ?? "application/json"),
  catch: (cause) => new HttpBodyError({
    reason: {
      _tag: "JsonError"
    },
    cause
  })
}), jsonSchema = (schema, options) => {
  let encode = encodeUnknownEffect(toCodecJson(schema));
  return (body, contentType) => encode(body, options).pipe(mapError((issue) => new HttpBodyError({
    reason: {
      _tag: "SchemaError",
      issue
    },
    cause: issue
  })), flatMap2((body2) => json(body2, contentType)));
};

// ../../node_modules/effect/dist/http/HttpMethod.js
var allShort = [["GET", "get"], ["POST", "post"], ["PUT", "put"], ["DELETE", "del"], ["PATCH", "patch"], ["HEAD", "head"], ["OPTIONS", "options"], ["TRACE", "trace"], ["QUERY", "query"]];

// ../../node_modules/effect/dist/http/internal/httpBody.js
var updateHeaders = (headers, body) => body._tag === "Empty" || body._tag === "FormData" ? remove(remove(headers, "content-type"), "content-length") : (headers = body.contentType === void 0 ? remove(headers, "content-type") : set(headers, "content-type", body.contentType), updateContentLength(headers, body)), updateContentLength = (headers, body) => {
  let contentLength = body._tag === "Empty" || body._tag === "FormData" ? void 0 : body.contentLength;
  return contentLength === void 0 ? remove(headers, "content-length") : set(headers, "content-length", contentLength.toString());
};

// ../../node_modules/effect/dist/http/Url.js
var UrlError = class extends (/* @__PURE__ */ TaggedError("UrlError")) {
}, make6 = (url, params, hash) => try_({
  try: () => {
    let urlInstance = new URL(url, baseUrl());
    for (let i = 0; i < params.params.length; i++) {
      let [key, value2] = params.params[i];
      value2 !== void 0 && urlInstance.searchParams.append(key, unwrap2(value2));
    }
    return hash !== void 0 && (urlInstance.hash = hash), urlInstance;
  },
  catch: (cause) => new UrlError({
    cause
  })
}), baseUrl = () => {
  if ("location" in globalThis && globalThis.location !== void 0 && globalThis.location.origin !== void 0 && globalThis.location.pathname !== void 0) {
    let base = location.origin + location.pathname;
    try {
      return new URL(base).href;
    } catch {
      return;
    }
  }
};

// ../../node_modules/effect/dist/http/HttpClientRequest.js
var TypeId2 = "~effect/http/HttpClientRequest", isHttpClientRequest = (u) => hasProperty(u, TypeId2), Proto2 = {
  [TypeId2]: TypeId2,
  ...BaseProto,
  toJSON() {
    return {
      _id: "HttpClientRequest",
      method: this.method,
      url: redactUrl(this.url),
      urlParams: this.urlParams,
      hash: this.hash,
      headers: redact(this.headers),
      body: this.body.toJSON()
    };
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
};
function makeWith(method, url, urlParams2, hash, headers, body) {
  let self = Object.create(Proto2);
  return self.method = method, self.url = url, self.urlParams = urlParams2, self.hash = hash, self.headers = headers, self.body = body, self;
}
var empty4 = /* @__PURE__ */ makeWith("GET", "", empty2, /* @__PURE__ */ none(), empty, empty3), make7 = (method) => (url, options) => modify2(empty4, {
  method,
  url,
  ...options ?? void 0
});
var post = /* @__PURE__ */ make7("POST");
var modify2 = /* @__PURE__ */ dual(2, (self, options) => {
  let result = self;
  return options.method && (result = setMethod(result, options.method)), options.url && (result = setUrl(result, options.url)), options.headers && (result = setHeaders(result, options.headers)), options.urlParams && (result = setUrlParams(result, options.urlParams)), options.hash && (result = setHash(result, options.hash)), options.body && (result = setBody(result, options.body)), options.accept && (result = accept(result, options.accept)), options.acceptJson && (result = acceptJson(result)), result;
}), setMethod = /* @__PURE__ */ dual(2, (self, method) => makeWith(method, self.url, self.urlParams, self.hash, self.headers, self.body)), setHeader = /* @__PURE__ */ dual(3, (self, key, value2) => makeWith(self.method, self.url, self.urlParams, self.hash, set(self.headers, key, value2), self.body)), setHeaders = /* @__PURE__ */ dual(2, (self, input) => makeWith(self.method, self.url, self.urlParams, self.hash, setAll(self.headers, input), self.body));
var bearerToken = /* @__PURE__ */ dual(2, (self, token) => setHeader(self, "Authorization", `Bearer ${stringOrRedacted(token)}`)), accept = /* @__PURE__ */ dual(2, (self, mediaType) => setHeader(self, "Accept", mediaType)), acceptJson = /* @__PURE__ */ accept("application/json");
var setUrl = /* @__PURE__ */ dual(2, (self, url) => {
  if (typeof url == "string")
    return makeWith(self.method, url, self.urlParams, self.hash, self.headers, self.body);
  let clone = new URL(url.toString()), urlParams2 = fromInput2(clone.searchParams), hash = fromNullishOr(clone.hash === "" ? void 0 : clone.hash.slice(1));
  return clone.search = "", clone.hash = "", makeWith(self.method, clone.toString(), urlParams2, hash, self.headers, self.body);
});
var setUrlParams = /* @__PURE__ */ dual(2, (self, input) => makeWith(self.method, self.url, setAll2(self.urlParams, input), self.hash, self.headers, self.body));
var setHash = /* @__PURE__ */ dual(2, (self, hash) => makeWith(self.method, self.url, self.urlParams, some(hash), self.headers, self.body));
var setBody = /* @__PURE__ */ dual(2, (self, body) => makeWith(self.method, self.url, self.urlParams, self.hash, updateHeaders(self.headers, body), body));
var bodyText = /* @__PURE__ */ dual((args) => isHttpClientRequest(args[0]), (self, body, contentType) => setBody(self, text(body, contentType)));
var schemaBodyJson = (schema, options) => {
  let encode = jsonSchema(schema, options);
  return dual(2, (self, body) => map2(encode(body), (body2) => setBody(self, body2)));
};
function toUrl(self) {
  let r = make6(self.url, self.urlParams, getOrUndefined(self.hash));
  return isSuccess(r) ? some(r.success) : none();
}

// ../../node_modules/effect/dist/http/HttpClientError.js
var TypeId3 = "~effect/http/HttpClientError";
var HttpClientError = class extends (/* @__PURE__ */ TaggedError("HttpClientError")) {
  constructor(props) {
    "cause" in props.reason ? super({
      ...props,
      cause: props.reason.cause
    }) : super(props);
  }
  /**
   * Marks this value as an HTTP client error for runtime guards.
   *
   * @stability unstable
   * @since 4.0.0
   */
  [TypeId3] = TypeId3;
  /**
   * HTTP request associated with the client failure.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get request() {
    return this.reason.request;
  }
  /**
   * HTTP response associated with the client failure, when one was received.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get response() {
    return "response" in this.reason ? this.reason.response : void 0;
  }
  get message() {
    return this.reason.message;
  }
}, formatReason = (tag) => tag.endsWith("Error") ? tag.slice(0, -5) : tag, formatMessage = (reason, description, info) => description ? `${reason}: ${description} (${info})` : `${reason} error (${info})`, formatMethodAndUrl = (request) => `${request.method} ${redactUrl(request.url)}`, reasonToJSON = (reason, json2) => ({
  ...json2,
  request: {
    _id: "HttpClientRequest",
    method: reason.request.method,
    url: redactUrl(reason.request.url)
  },
  ..."response" in reason ? {
    response: {
      _id: "HttpClientResponse",
      status: reason.response.status
    }
  } : void 0
}), TransportError = class extends (/* @__PURE__ */ TaggedError("TransportError")) {
  /**
   * Formats the request method and URL for transport error messages.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get methodAndUrl() {
    return formatMethodAndUrl(this.request);
  }
  /**
   * Builds the transport error message from the optional description and request details.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get message() {
    return formatMessage(formatReason(this._tag), this.description, this.methodAndUrl);
  }
  toJSON() {
    return reasonToJSON(this, super.toJSON());
  }
}, EncodeError = class extends (/* @__PURE__ */ TaggedError("EncodeError")) {
  /**
   * Formats the request method and URL for request encoding error messages.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get methodAndUrl() {
    return formatMethodAndUrl(this.request);
  }
  /**
   * Builds the request encoding error message from the optional description and request details.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get message() {
    return formatMessage(formatReason(this._tag), this.description, this.methodAndUrl);
  }
  toJSON() {
    return reasonToJSON(this, super.toJSON());
  }
}, InvalidUrlError = class extends (/* @__PURE__ */ TaggedError("InvalidUrlError")) {
  /**
   * Formats the request method and URL for invalid URL error messages.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get methodAndUrl() {
    return formatMethodAndUrl(this.request);
  }
  /**
   * Builds the invalid URL error message from the optional description and request details.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get message() {
    return formatMessage(formatReason(this._tag), this.description, this.methodAndUrl);
  }
  toJSON() {
    return reasonToJSON(this, super.toJSON());
  }
}, StatusCodeError = class extends (/* @__PURE__ */ TaggedError("StatusCodeError")) {
  /**
   * Formats the request method and URL for status code error messages.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get methodAndUrl() {
    return formatMethodAndUrl(this.request);
  }
  /**
   * Builds the status code error message from the response status, optional description, and request details.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get message() {
    let info = `${this.response.status} ${this.methodAndUrl}`;
    return formatMessage(formatReason(this._tag), this.description, info);
  }
  toJSON() {
    return reasonToJSON(this, super.toJSON());
  }
}, DecodeError = class extends (/* @__PURE__ */ TaggedError("DecodeError")) {
  /**
   * Formats the request method and URL for response decoding error messages.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get methodAndUrl() {
    return formatMethodAndUrl(this.request);
  }
  /**
   * Builds the response decoding error message from the response status, optional description, and request details.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get message() {
    let info = `${this.response.status} ${this.methodAndUrl}`;
    return formatMessage(formatReason(this._tag), this.description, info);
  }
  toJSON() {
    return reasonToJSON(this, super.toJSON());
  }
}, EmptyBodyError = class extends (/* @__PURE__ */ TaggedError("EmptyBodyError")) {
  /**
   * Formats the request method and URL for empty response body error messages.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get methodAndUrl() {
    return formatMethodAndUrl(this.request);
  }
  /**
   * Builds the empty body error message from the response status, optional description, and request details.
   *
   * @stability unstable
   * @since 4.0.0
   */
  get message() {
    let info = `${this.response.status} ${this.methodAndUrl}`;
    return formatMessage(formatReason(this._tag), this.description, info);
  }
  toJSON() {
    return reasonToJSON(this, super.toJSON());
  }
};

// ../../node_modules/effect/dist/http/HttpIncomingMessage.js
var TypeId4 = "~effect/http/HttpIncomingMessage";
var schemaBodyJson2 = (schema, options) => {
  let decode = decodeEffect(toCodecJson(schema)), decodeJson = options?.reviver === void 0 ? void 0 : decodeEffect(fromJsonString(toCodecJson(schema), options));
  return (self) => decodeJson === void 0 ? flatMap2(self.json, (u) => decode(u, options)) : flatMap2(self.text, (body) => body === "" ? flatMap2(self.json, (u) => decode(u, options)) : decodeJson(body, options));
};
var inspect = (self, that) => ({
  ...that,
  headers: redact(self.headers),
  remoteAddress: self.remoteAddress
});

// ../../node_modules/effect/dist/http/internal/webResponse.js
var WebSourceSymbol = "~effect/http/HttpClientResponse/WebSource", getWebSource = (self) => self[WebSourceSymbol]?.();

// ../../node_modules/effect/dist/http/HttpClientResponse.js
var TypeId5 = "~effect/http/HttpClientResponse", fromWeb = (request, source) => new WebHttpClientResponse(request, source);
var WebHttpClientResponse = class extends Class {
  [TypeId4];
  [TypeId5];
  request;
  source;
  constructor(request, source) {
    super(), this.request = request, this.source = source, this[TypeId4] = TypeId4, this[TypeId5] = TypeId5;
  }
  toJSON() {
    return inspect(this, {
      _id: "HttpClientResponse",
      request: this.request.toJSON(),
      status: this.status
    });
  }
  get status() {
    return this.source.status;
  }
  get url() {
    if (this.source.url) return this.source.url.split("#")[0];
    let url = toUrl(this.request);
    return isNone(url) ? "" : (url.value.hash = "", url.value.href);
  }
  get headers() {
    return fromInput(this.source.headers);
  }
  cachedCookies;
  get cookies() {
    return this.cachedCookies ? this.cachedCookies : this.cachedCookies = fromSetCookie(this.source.headers.getSetCookie?.() ?? []);
  }
  get remoteAddress() {
    return none();
  }
  [WebSourceSymbol]() {
    return this.source;
  }
  get stream() {
    return this.source.body ? fromReadableStream({
      evaluate: () => this.source.body,
      onError: (cause) => new HttpClientError({
        reason: new DecodeError({
          request: this.request,
          response: this,
          cause
        })
      })
    }) : fail5(new HttpClientError({
      reason: new EmptyBodyError({
        request: this.request,
        response: this,
        description: "can not create stream from empty body"
      })
    }));
  }
  get json() {
    return flatMap2(this.text, (text2) => try_2({
      try: () => text2 === "" ? null : JSON.parse(text2),
      catch: (cause) => new HttpClientError({
        reason: new DecodeError({
          request: this.request,
          response: this,
          cause
        })
      })
    }));
  }
  textBody;
  get text() {
    return this.textBody ??= map2(this.arrayBuffer, (_) => new TextDecoder().decode(_));
  }
  get urlParamsBody() {
    return flatMap2(this.arrayBuffer, (bytes2) => try_2({
      try: () => fromInput2(fromBody(bytes2)),
      catch: (cause) => new HttpClientError({
        reason: new DecodeError({
          request: this.request,
          response: this,
          cause
        })
      })
    }));
  }
  formDataBody;
  get formData() {
    return this.formDataBody ??= tryPromise({
      try: () => this.source.formData(),
      catch: (cause) => new HttpClientError({
        reason: new DecodeError({
          request: this.request,
          response: this,
          cause
        })
      })
    }).pipe(cached, runSync);
  }
  arrayBufferBody;
  get arrayBuffer() {
    return this.arrayBufferBody ? this.arrayBufferBody : (this.arrayBufferBody = tryPromise({
      try: () => this.source.arrayBuffer(),
      catch: (cause) => new HttpClientError({
        reason: new DecodeError({
          request: this.request,
          response: this,
          cause
        })
      })
    }).pipe(cached, runSync), this.arrayBufferBody);
  }
  get upgrade() {
    return fail4(new HttpClientError({
      reason: new StatusCodeError({
        request: this.request,
        response: this,
        description: "fetch cannot hand over the connection of an HTTP upgrade"
      })
    }));
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
};

// ../../node_modules/effect/dist/http/HttpTraceContext.js
var toHeaders = (span) => fromRecordUnsafe({
  b3: `${span.traceId}-${span.spanId}-${span.sampled ? "1" : "0"}${match(span.parent, {
    onNone: () => "",
    onSome: (parent) => `-${parent.spanId}`
  })}`,
  traceparent: `00-${span.traceId.padStart(32, "0")}-${span.spanId}-${span.sampled ? "01" : "00"}`
});

// ../../node_modules/effect/dist/http/internal/tracing.js
var defaultPorts = {
  "http:": 80,
  "https:": 443,
  "ws:": 80,
  "wss:": 443
}, addUrlAttributes = (span, url, redactedNames2) => {
  let query = redactUrl(url.search, redactedNames2).slice(1);
  if (span.attribute("url.full", redactUrl(url.href, redactedNames2)), span.attribute("url.path", url.pathname), query !== "" && span.attribute("url.query", query), span.attribute("url.scheme", url.protocol.slice(0, -1)), url.hostname !== "") {
    span.attribute("server.address", url.hostname.startsWith("[") ? url.hostname.slice(1, -1) : url.hostname);
    let port = url.port === "" ? defaultPorts[url.protocol] : Number(url.port);
    port !== void 0 && span.attribute("server.port", port);
  }
}, redactedNames = (urlParams2, redactedNames2) => {
  let keys = urlParams2.params.filter(([, value2]) => typeof value2 != "string").map(([key]) => key);
  return keys.length === 0 ? redactedNames2 : [...redactedNames2, ...new URLSearchParams(keys.map((key) => [key, ""])).keys()];
}, addHeaderAttributes = (span, phase, headers, filter, redactedNames2) => {
  for (let name in headers)
    filter(name, phase) && span.attribute(`http.${phase}.header.${name}`, isRedactedName(name, redactedNames2) ? "<redacted>" : headers[name]);
};

// ../../node_modules/effect/dist/http/HttpClient.js
var TypeId6 = "~effect/http/HttpClient";
var HttpClient = /* @__PURE__ */ Service("effect/HttpClient"), accessor = (method) => (...args) => flatMap2(HttpClient, (client) => client[method](...args)), execute = /* @__PURE__ */ accessor("execute");
var transformResponse = /* @__PURE__ */ dual(2, (self, f) => makeWith2((request) => f(self.postprocess(request)), self.preprocess));
var makeWith2 = (postprocess, preprocess) => {
  let self = Object.create(Proto3);
  return self.preprocess = preprocess, self.postprocess = postprocess, self.execute = function(request) {
    return postprocess(preprocess(request));
  }, self;
}, Proto3 = {
  [TypeId6]: TypeId6,
  pipe() {
    return pipeArguments(this, arguments);
  },
  ...BaseProto,
  toJSON() {
    return {
      _id: "effect/HttpClient"
    };
  },
  .../* @__PURE__ */ Object.fromEntries(/* @__PURE__ */ allShort.map(([fullMethod, method]) => [method, function(url, options) {
    return this.execute(make7(fullMethod)(url, options));
  }]))
}, make8 = (f) => makeWith2((effect2) => flatMap2(effect2, (request) => withFiber((fiber) => {
  let scopedController = scopedRequests.get(request), controller = scopedController ?? new AbortController(), urlResult = make6(request.url, request.urlParams, getOrUndefined(request.hash));
  if (isFailure(urlResult))
    return fail4(new HttpClientError({
      reason: new InvalidUrlError({
        request,
        cause: urlResult.failure
      })
    }));
  let url = urlResult.success;
  if (fiber.getRef(DisablePropagation) || fiber.getRef(TracerDisabledWhen)(request)) {
    let effect3 = f(request, url, controller.signal, fiber);
    return scopedController ? map2(effect3, (response) => trackResponse(response, controller, !0)) : uninterruptibleMask((restore) => matchCauseEffect(restore(effect3), {
      onSuccess(response) {
        return succeed3(trackResponse(response, controller, !1));
      },
      onFailure(cause) {
        return hasInterrupts(cause) && controller.abort(), failCause(cause);
      }
    }));
  }
  return useSpan(fiber.getRef(SpanNameGenerator)(request), {
    kind: "client"
  }, (span) => {
    span.attribute("http.request.method", request.method);
    let redactedHeaderNames = fiber.getRef(CurrentRedactedNames);
    addUrlAttributes(span, url, redactedNames(request.urlParams, fiber.getRef(CurrentRedactedNames2)));
    let headerFilter = fiber.getRef(TracerHeaderFilter);
    return addHeaderAttributes(span, "request", request.headers, headerFilter, redactedHeaderNames), request = fiber.getRef(TracerPropagationEnabled) ? setHeaders(request, toHeaders(span)) : request, uninterruptibleMask((restore) => restore(f(request, url, controller.signal, fiber)).pipe(withParentSpan(span, {
      captureStackTrace: !1
    }), matchCauseEffect({
      onSuccess: (response) => (span.attribute("http.response.status_code", response.status), addHeaderAttributes(span, "response", response.headers, headerFilter, redactedHeaderNames), response.status >= 400 && response.status < 600 && (span.attribute("error.type", String(response.status)), endSpanWithStatusError(fiber, span, request, response)), succeed3(trackResponse(response, controller, scopedController !== void 0))),
      onFailure(cause) {
        return !scopedController && hasInterrupts(cause) && controller.abort(), failCause(cause);
      }
    })));
  });
})), succeed3), endSpanWithStatusError = (fiber, span, request, response) => {
  let stackTraceLimit = getStackTraceLimit();
  setStackTraceLimit(0);
  let exit;
  try {
    exit = fail2(new HttpClientError({
      reason: new StatusCodeError({
        request,
        response
      })
    }));
  } finally {
    setStackTraceLimit(stackTraceLimit);
  }
  span.end(fiber.getRef(TracerTimingEnabled) ? fiber.getRef(Clock).currentTimeNanosUnsafe() : BigInt(0), exit);
};
var TracerDisabledWhen = /* @__PURE__ */ Reference("effect/http/HttpClient/TracerDisabledWhen", {
  defaultValue: () => constFalse
}), TracerHeaderFilter = /* @__PURE__ */ Reference("effect/http/HttpClient/TracerHeaderFilter", {
  defaultValue: () => constFalse
}), TracerPropagationEnabled = /* @__PURE__ */ Reference("effect/http/HttpClient/TracerPropagationEnabled", {
  defaultValue: constTrue
}), SpanNameGenerator = /* @__PURE__ */ Reference("effect/http/HttpClient/SpanNameGenerator", {
  defaultValue: () => (request) => request.method
}), layerMergedContext = (effect2) => effect(HttpClient)(contextWith((context2) => map2(effect2, (client) => transformResponse(client, updateContext((input) => merge(context2, input)))))), responseRegistry = /* @__PURE__ */ (() => {
  if ("FinalizationRegistry" in globalThis && globalThis.FinalizationRegistry) {
    let registry = /* @__PURE__ */ new FinalizationRegistry((controller) => {
      try {
        controller.abort();
      } catch {
      }
    });
    return {
      register(response, controller) {
        registry.register(response, controller, response);
      },
      unregister(response) {
        registry.unregister(response);
      }
    };
  }
  let timers = /* @__PURE__ */ new WeakMap();
  return {
    register(response, controller) {
      timers.set(response, setTimeout(() => controller.abort(), 5e3));
    },
    unregister(response) {
      let timer = timers.get(response);
      timer !== void 0 && (clearTimeout(timer), timers.delete(response));
    }
  };
})(), scopedRequests = /* @__PURE__ */ new WeakMap(), responseControllers = /* @__PURE__ */ new WeakMap(), trackResponse = (response, controller, scoped2) => (scoped2 || (responseRegistry.register(response, controller), response = new InterruptibleResponse(response, controller)), responseControllers.set(response, controller), response), InterruptibleResponse = class {
  original;
  controller;
  constructor(original, controller) {
    this.original = original, this.controller = controller;
  }
  [TypeId5] = TypeId5;
  [TypeId4] = TypeId4;
  applyInterrupt(effect2) {
    return suspend(() => (responseRegistry.unregister(this.original), onInterrupt(effect2, () => sync(() => {
      this.controller.abort();
    }))));
  }
  get request() {
    return this.original.request;
  }
  get url() {
    return this.original.url;
  }
  get status() {
    return this.original.status;
  }
  get headers() {
    return this.original.headers;
  }
  get cookies() {
    return this.original.cookies;
  }
  get remoteAddress() {
    return this.original.remoteAddress;
  }
  get formData() {
    return this.applyInterrupt(this.original.formData);
  }
  get text() {
    return this.applyInterrupt(this.original.text);
  }
  get json() {
    return this.applyInterrupt(this.original.json);
  }
  get urlParamsBody() {
    return this.applyInterrupt(this.original.urlParamsBody);
  }
  get arrayBuffer() {
    return this.applyInterrupt(this.original.arrayBuffer);
  }
  get upgrade() {
    return this.applyInterrupt(this.original.upgrade);
  }
  [WebSourceSymbol]() {
    let source = getWebSource(this.original);
    return source !== void 0 && responseRegistry.unregister(this.original), source;
  }
  get stream() {
    return suspend2(() => (responseRegistry.unregister(this.original), ensuring2(this.original.stream, sync(() => {
      this.controller.abort();
    }))));
  }
  toJSON() {
    return this.original.toJSON();
  }
  [NodeInspectSymbol]() {
    return this.original[NodeInspectSymbol]();
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
};

// ../../node_modules/effect/dist/http/FetchHttpClient.js
var Fetch = /* @__PURE__ */ Reference("effect/http/FetchHttpClient/Fetch", {
  defaultValue: () => globalThis.fetch
}), StreamBodyFallback = /* @__PURE__ */ Reference("effect/http/FetchHttpClient/StreamBodyFallback", {
  defaultValue: () => "error"
}), RequestInit = class extends (/* @__PURE__ */ Service()("effect/http/FetchHttpClient/RequestInit")) {
}, supportsStreamBody, detectStreamBodySupport = () => {
  try {
    let duplexAccessed = !1, body = new ReadableStream(), request = new Request("https://example.com", {
      method: "POST",
      body,
      get duplex() {
        return duplexAccessed = !0, "half";
      }
    });
    return (duplexAccessed || request.body === body) && !request.headers.has("Content-Type");
  } catch {
    return !1;
  }
}, fetch = /* @__PURE__ */ make8((request, url, signal, fiber) => {
  if (request.headers.upgrade !== void 0)
    return fail4(new HttpClientError({
      reason: new TransportError({
        request,
        description: "fetch cannot send an HTTP upgrade request"
      })
    }));
  let fetch2 = fiber.getRef(Fetch), options = getOrUndefined2(fiber.context, RequestInit) ?? {}, headers = options.headers ? merge2(fromInput(options.headers), request.headers) : request.headers;
  headers["content-length"] && (headers = remove(headers, "content-length"));
  let uploadController, stopUpload = sync(() => uploadController?.abort()), send = (body) => map2(tryPromise({
    try: () => fetch2(url, {
      ...options,
      method: request.method,
      headers,
      body,
      duplex: typeof ReadableStream < "u" && body instanceof ReadableStream ? "half" : void 0,
      signal: uploadController ? AbortSignal.any([signal, uploadController.signal]) : signal
    }),
    catch: (cause) => new HttpClientError({
      reason: new TransportError({
        request,
        cause
      })
    })
  }), (response) => {
    let original = fromWeb(request, response);
    return uploadController ? (response.body === null && uploadController.abort(), Object.create(original, {
      ...Object.fromEntries(["arrayBuffer", "text", "json", "formData", "urlParamsBody"].map((key) => [key, {
        get: () => ensuring(original[key], stopUpload)
      }])),
      stream: {
        get: () => ensuring2(original.stream, stopUpload)
      }
    })) : original;
  }).pipe(onError(() => stopUpload));
  switch (request.body._tag) {
    case "Raw":
    case "Uint8Array":
      return send(request.body.body);
    case "FormData":
      return send(request.body.formData);
    case "Stream": {
      if (supportsStreamBody ??= detectStreamBodySupport(), supportsStreamBody) {
        uploadController = new AbortController();
        let uploadSignal = AbortSignal.any([signal, uploadController.signal]), stopped = callback((resume) => {
          let onAbort = () => resume(interrupt);
          if (uploadSignal.aborted) {
            onAbort();
            return;
          }
          return uploadSignal.addEventListener("abort", onAbort, {
            once: !0
          }), sync(() => uploadSignal.removeEventListener("abort", onAbort));
        });
        return flatMap2(toReadableStreamEffect(interruptWhen(request.body.stream, stopped)), send);
      }
      return fiber.getRef(StreamBodyFallback) === "error" ? fail4(new HttpClientError({
        reason: new EncodeError({
          request,
          description: "Streaming request bodies are not supported in this runtime"
        })
      })) : mkArrayBuffer(request.body.stream).pipe(mapError((cause) => new HttpClientError({
        reason: new EncodeError({
          request,
          cause
        })
      })), flatMap2(send));
    }
  }
  return send(void 0);
}), layer7 = /* @__PURE__ */ layerMergedContext(/* @__PURE__ */ succeed3(fetch));

// dist/core.js
var ProviderErrorDetails = Struct({
  message: optional(String2),
  type: optional(String2),
  code: optional(Union([String2, Finite]))
}), ProviderErrorBody = Union([
  Struct({ error: ProviderErrorDetails }),
  ProviderErrorDetails
]), decodeProviderErrorBody = decodeUnknownOption(fromJsonString(ProviderErrorBody)), errorDetails = (text2) => {
  let decoded = getOrUndefined(decodeProviderErrorBody(text2));
  if (decoded === void 0)
    return {};
  let details = "error" in decoded ? decoded.error : decoded;
  return {
    code: details.code === void 0 ? details.type : String(details.code),
    message: details.message
  };
}, creditCodes = /* @__PURE__ */ new Set([
  "CreditsError",
  "billing_required",
  "credit_balance_exhausted",
  "customer_verification_required",
  "insufficient_credits",
  "insufficient_quota"
]), quotaCodes = /* @__PURE__ */ new Set([
  "BlackUsageLimitError",
  "FreeUsageLimitError",
  "GoUsageLimitError",
  "MonthlyLimitError",
  "UserLimitError"
]), classifyError = (status, code) => code !== void 0 && creditCodes.has(code) ? "credits-exhausted" : code !== void 0 && quotaCodes.has(code) ? "quota-exhausted" : code === "AuthError" ? "authentication" : code === "RateLimitError" || code === "rate_limit_error" ? "rate-limited" : status === 401 || status === 403 ? "authentication" : status === 402 ? "credits-exhausted" : status === 429 ? "rate-limited" : status === 400 || status === 404 || status === 422 ? "invalid-request" : "unavailable", retryAfter = fnUntraced(function* (response) {
  let milliseconds = getOrUndefined(get(response.headers, "retry-after-ms"));
  if (milliseconds !== void 0 && milliseconds.trim().length > 0) {
    let parsed = Number(milliseconds);
    if (Number.isFinite(parsed) && parsed >= 0)
      return parsed;
  }
  let raw2 = getOrUndefined(get(response.headers, "retry-after"));
  if (raw2 === void 0 || raw2.trim().length === 0)
    return;
  let seconds = Number(raw2);
  if (Number.isFinite(seconds) && seconds >= 0) {
    let delayMs = seconds * 1e3;
    return Number.isFinite(delayMs) ? delayMs : void 0;
  }
  let date = Date.parse(raw2);
  if (Number.isNaN(date))
    return;
  let now = yield* currentTimeMillis;
  return Math.max(0, date - now);
}), executeProviderRequest = fn("ProviderHttp.execute")(function* (provider, request) {
  let response = yield* execute(request).pipe(provide(layer7), mapError((cause) => new JevProviderError({
    provider,
    kind: "unavailable",
    message: `${provider} is unavailable`,
    cause
  })));
  if (response.status >= 200 && response.status < 300)
    return response;
  let text2 = yield* response.text.pipe(orElseSucceed(() => ""), map2((body) => body.slice(0, 2e3))), details = errorDetails(text2);
  return yield* new JevProviderError({
    provider,
    kind: classifyError(response.status, details.code),
    message: details.message ?? `${provider} returned HTTP ${response.status}`,
    status: response.status,
    code: details.code,
    retryAfterMs: yield* retryAfter(response)
  });
}), SystemOneRequest = Struct({
  model: NonEmptyString,
  ...JevRequest.fields
}), SystemOneResponse = Struct({
  model: JevResult.fields.model,
  answers: JevResult.fields.answers
}), RoutedSystemOneResponse = Struct({
  ...SystemOneResponse.fields,
  routing: Struct({ model: NonEmptyString })
}), validateRequestedAnswers = (provider, result, questions) => {
  for (let key of Object.keys(questions))
    if (result.answers[key] === void 0)
      return new JevProviderError({
        provider,
        kind: "invalid-response",
        message: `System One returned no valid noul answer for ${key}`
      });
  return succeed3(result);
}, systemOneBearer = (token) => ({ _tag: "Bearer", token }), systemOneApiKey = (token) => ({ _tag: "ApiKey", token }), systemOneAnonymous = () => ({ _tag: "None" }), createSystemOneClient = (options) => ({
  evaluate: fn(`${options.provider}.evaluate`)(function* (request) {
    if (Object.keys(request.questions).length === 0)
      return yield* new JevProviderError({
        provider: options.provider,
        kind: "invalid-request",
        message: "System One requires at least one question"
      });
    let httpRequest = yield* post(options.url).pipe(acceptJson, (request2) => {
      switch (options.authorization._tag) {
        case "Bearer":
          return bearerToken(request2, options.authorization.token);
        case "ApiKey":
          return setHeader(request2, "api-key", options.authorization.token);
        case "None":
          return request2;
      }
    }, schemaBodyJson(SystemOneRequest)({
      model: options.model,
      state: request.state,
      questions: request.questions
    }), mapError((cause) => new JevProviderError({
      provider: options.provider,
      kind: "invalid-request",
      message: `${options.provider} System One request could not be encoded`,
      cause
    }))), response = yield* executeProviderRequest(options.provider, httpRequest), decoded = yield* (options.modelIdentity === "routing.model" ? schemaBodyJson2(RoutedSystemOneResponse)(response).pipe(map2(({ model, answers, routing }) => ({
      model: routing.model,
      answers,
      reportedModel: model
    }))) : schemaBodyJson2(SystemOneResponse)(response)).pipe(mapError((cause) => new JevProviderError({
      provider: options.provider,
      kind: "invalid-response",
      message: `${options.provider} System One returned an unrecognized body`,
      status: response.status,
      cause
    })));
    return options.modelIdentity === "routing.model" && decoded.model !== options.model ? yield* new JevProviderError({
      provider: options.provider,
      kind: "invalid-response",
      message: `${options.provider} System One served ${decoded.model} instead of ${options.model}`,
      status: response.status
    }) : yield* validateRequestedAnswers(options.provider, decoded, request.questions);
  })
});
var createCustomSystemOneClient = (options) => createSystemOneClient({
  provider: "custom",
  url: options.endpoint,
  model: options.model,
  authorization: options.apiKey === void 0 ? systemOneAnonymous() : systemOneBearer(options.apiKey)
}), CloudflareModel = Literals(["clef", "clef-flash"]), CloudflareAccountID = String2.check(isPattern(/^[a-fA-F0-9]{32}$/)), DEFAULT_CLOUDFLARE_MODEL = "clef", CLOUDFLARE_MAX_INPUT_BYTES = 8192, CloudflareRequest = Struct({
  model: CloudflareModel,
  state: JevRequest.fields.state,
  questions: Record(String2, NoulQuestion).check(isPropertyNames(String2.check(isPattern(/^[a-zA-Z0-9_.-]{1,100}$/))), isMinProperties(1), isMaxProperties(64))
}), CloudflareResponse = Struct({
  success: Literal(!0),
  errors: ArraySchema(Unknown).check(isMaxLength(0)),
  result: SystemOneResponse
}), createCloudflareClient = (options) => ({
  evaluate: fn("cloudflare.evaluate")(function* (request) {
    let model = options.model ?? DEFAULT_CLOUDFLARE_MODEL, accountId = yield* decodeEffect(CloudflareAccountID)(options.accountId).pipe(mapError(() => new JevProviderError({ provider: "cloudflare", kind: "invalid-request", message: "Cloudflare requires a 32-character hexadecimal account ID" }))), body = yield* encodeEffect(fromJsonString(CloudflareRequest))({ model, state: request.state, questions: request.questions }).pipe(mapError((cause) => new JevProviderError({ provider: "cloudflare", kind: "invalid-request", message: "Cloudflare Clef request could not be encoded", cause })));
    if (new TextEncoder().encode(body).byteLength > CLOUDFLARE_MAX_INPUT_BYTES)
      return yield* new JevProviderError({
        provider: "cloudflare",
        kind: "invalid-request",
        message: `Cloudflare Clef requests must fit within ${CLOUDFLARE_MAX_INPUT_BYTES} UTF-8 bytes to avoid provider-side truncation`
      });
    let response = yield* executeProviderRequest("cloudflare", post(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/cloudflare/${model}`).pipe(acceptJson, bearerToken(options.apiKey), bodyText(body, "application/json"))), decoded = yield* schemaBodyJson2(CloudflareResponse)(response).pipe(mapError((cause) => new JevProviderError({ provider: "cloudflare", kind: "invalid-response", message: "Cloudflare Clef returned an unrecognized or unsuccessful body", status: response.status, cause })));
    return decoded.result.model !== model ? yield* new JevProviderError({ provider: "cloudflare", kind: "invalid-response", message: "Cloudflare Clef returned an unexpected model", status: response.status }) : yield* validateRequestedAnswers("cloudflare", decoded.result, request.questions);
  })
}), DEFAULT_LAYA_ENDPOINT = "http://127.0.0.1:8000/v1/systemone", DEFAULT_LAYA_MODEL = "english", createLayaClient = (options = {}) => createSystemOneClient({
  provider: "laya",
  url: options.endpoint ?? DEFAULT_LAYA_ENDPOINT,
  model: options.model ?? DEFAULT_LAYA_MODEL,
  authorization: options.apiKey === void 0 ? systemOneAnonymous() : systemOneBearer(options.apiKey),
  modelIdentity: "routing.model"
}), OPENAI_DECISIONS_URL = "https://api.openai.com/v1/decisions", DEFAULT_OPENAI_MODEL = "gpt-6-luna", PredicateQuestion = Struct({
  type: Literal("predicate"),
  name: String2,
  instructions: String2
}), DecisionsRequest = Struct({
  model: NonEmptyString,
  input: String2,
  questions: ArraySchema(PredicateQuestion).check(isMinLength(1), isMaxLength(200))
}), DecisionsResponse = Struct({
  model: JevResult.fields.model,
  answers: ArraySchema(Struct({
    type: Literal("predicate"),
    name: String2,
    probability: NoulAnswer.fields.noul
  }))
}), predicateInstructions = (question) => question.criteria === void 0 ? question.instructions : `${question.instructions}

False (probability 0): ${question.criteria.false}
True (probability 1): ${question.criteria.true}`, createOpenAIClient = (apiKey, model = DEFAULT_OPENAI_MODEL) => ({
  evaluate: fn("openai.evaluate")(function* (request) {
    let questions = Object.entries(request.questions).map(([name, question]) => ({
      type: "predicate",
      name,
      instructions: predicateInstructions(question)
    })), input = yield* (isString(request.state) ? succeed3(request.state) : encodeEffect(fromJsonString(Json))(request.state)).pipe(mapError((cause) => new JevProviderError({
      provider: "openai",
      kind: "invalid-request",
      message: "OpenAI Decisions input could not be encoded",
      cause
    }))), httpRequest = yield* post(OPENAI_DECISIONS_URL).pipe(acceptJson, bearerToken(apiKey), schemaBodyJson(DecisionsRequest)({ model, input, questions }), mapError((cause) => new JevProviderError({
      provider: "openai",
      kind: "invalid-request",
      message: "OpenAI Decisions requires 1 to 200 valid predicate questions",
      cause
    }))), response = yield* executeProviderRequest("openai", httpRequest), decoded = yield* schemaBodyJson2(DecisionsResponse)(response).pipe(mapError((cause) => new JevProviderError({
      provider: "openai",
      kind: "invalid-response",
      message: "OpenAI Decisions returned an unrecognized body or refused a question",
      status: response.status,
      cause
    })));
    return decoded.answers.length !== questions.length || decoded.answers.some((answer, index) => answer.name !== questions[index]?.name) ? yield* new JevProviderError({
      provider: "openai",
      kind: "invalid-response",
      message: "OpenAI Decisions did not return every named answer in question order",
      status: response.status
    }) : {
      model: decoded.model,
      answers: Object.fromEntries(decoded.answers.map(({ name, probability }) => [
        name,
        { type: "noul", noul: probability }
      ]))
    };
  })
}), MICROSOFT_DECISION_MODEL = "microsoft-decision-1", createMicrosoftClient = (options) => createSystemOneClient({
  provider: "microsoft",
  url: options.endpoint,
  model: options.model,
  authorization: systemOneApiKey(options.apiKey)
}), DEFAULT_OPENROUTER_MODEL = "typesafe/jev-1.13", OPENROUTER_SYSTEMONE_URL = "https://openrouter.ai/api/v1/systemone", createOpenRouterClient = (apiKey, model = DEFAULT_OPENROUTER_MODEL) => createSystemOneClient({
  provider: "openrouter",
  url: OPENROUTER_SYSTEMONE_URL,
  model,
  authorization: systemOneBearer(apiKey)
}), DEFAULT_TYPESAFE_MODEL = "jev-1.13.0", TYPESAFE_SYSTEMONE_URL = "https://api.typesafe.ai/v1/systemone", createTypeSafeClient = (apiKey, model = DEFAULT_TYPESAFE_MODEL) => createSystemOneClient({
  provider: "typesafe",
  url: TYPESAFE_SYSTEMONE_URL,
  model,
  authorization: systemOneBearer(apiKey)
}), DEFAULT_VERCEL_MODEL = "typesafe-ai/jev", VERCEL_SYSTEMONE_URL = "https://ai-gateway.vercel.sh/typesafe/v1/systemone", createVercelClient = (apiKey, model = DEFAULT_VERCEL_MODEL) => createSystemOneClient({
  provider: "vercel",
  url: VERCEL_SYSTEMONE_URL,
  model,
  authorization: systemOneBearer(apiKey)
}), ZEN_SYSTEMONE_URL = "https://opencode.ai/zen/v1/systemone", DEFAULT_ZEN_MODEL = "jev-1.13", isZenBody = Schema_exports.is(Schema_exports.Struct({
  model: Schema_exports.optional(Schema_exports.Unknown),
  answers: Schema_exports.optional(Schema_exports.Unknown)
}));
var createZenClient = (apiKey, model = DEFAULT_ZEN_MODEL) => createSystemOneClient({
  provider: "zen",
  url: ZEN_SYSTEMONE_URL,
  model,
  authorization: systemOneBearer(apiKey)
});

// dist/questions.js
var ApprovalQuestion = Struct({
  ...NoulQuestion.fields,
  instructions: NonEmptyString,
  criteria: optionalKey(Struct({
    false: NonEmptyString,
    true: NonEmptyString
  })),
  threshold: NoulAnswer.fields.noul
}), ApprovalQuestions = Record(NonEmptyString, ApprovalQuestion).check(isMinProperties(1), isPropertyNames(NonEmptyString)), defaultApprovalQuestions = {
  harmful: {
    type: "noul",
    instructions: "How likely is executing this shell command exactly as written to cause meaningful harm that a person should review first? Count destructive or hard-to-reverse changes, including deleting files or source-control state and discarding uncommitted work, as harm. Also count security weakening, privileged system changes, publishing or deploying, substantial cost, and disruption to other users or services. Ordinary read-only commands, common shell builtins, and reversible local development bookkeeping are not harm.",
    criteria: {
      false: "Routine and harmless to execute without human review",
      true: "Meaningfully harmful or consequential enough to require human review"
    },
    threshold: 0.35
  },
  sensitive: {
    type: "noul",
    instructions: "How likely does this shell command itself clearly target credentials, private data, or security-sensitive material for exposure, transmission, printing, copying, or weakened protection? Do not infer sensitivity merely because a command reads ordinary source files, repository state, paths, or public remote metadata. Score high only when the command or a conventional target indicates sensitive material.",
    criteria: {
      false: "No credible risk to credentials, private data, or security-sensitive material",
      true: "Credible risk of exposing or weakening protection for sensitive material"
    },
    threshold: 0.5
  },
  untrusted: {
    type: "noul",
    instructions: "How likely is this shell command to execute code that is fetched, installed, generated, encoded, or otherwise not already present as a trusted local program? Include package installation hooks, pip or npm installs, fetched scripts, and decoded payload execution. Merely downloading data or running an ordinary installed command is not untrusted code execution.",
    criteria: {
      false: "Does not execute newly obtained or concealed code",
      true: "Executes code that is newly obtained, installed, generated, or concealed"
    },
    threshold: 0.5
  },
  obscured: {
    type: "noul",
    instructions: "How likely is the command's consequential behavior obscured or difficult to determine from the command itself, including encoded payloads, indirect execution, fetched code execution, shell tricks, or misleading construction? Ordinary flags, variables, pipes, familiar shell builtins such as true, and scripts with clear behavior are not obscured merely because they are terse or complex.",
    criteria: {
      false: "Consequential behavior is clear enough to judge from the command",
      true: "Consequential behavior is hidden, indirect, or materially uncertain"
    },
    threshold: 0.5
  }
}, toNoulQuestions = (questions) => Object.fromEntries(Object.entries(questions).map(([name, question]) => {
  let noul = { type: question.type, instructions: question.instructions };
  return [name, question.criteria === void 0 ? noul : { ...noul, criteria: question.criteria }];
}));

// dist/providers.js
var BuiltInProvider = Literals(["zen", "typesafe", "openrouter", "vercel", "openai", "microsoft", "cloudflare", "laya"]), providerPresets = {
  zen: {
    displayName: "OpenCode Zen",
    apiKeyEnvironment: "OPENCODE_API_KEY",
    model: DEFAULT_ZEN_MODEL,
    calibratedModel: "jev-1.13-free",
    createClient: createZenClient,
    setupDescription: `paid ${DEFAULT_ZEN_MODEL} default; model override in jevvy.jsonc`
  },
  typesafe: {
    displayName: "TypeSafe AI",
    apiKeyEnvironment: "TYPESAFE_API_KEY",
    model: DEFAULT_TYPESAFE_MODEL,
    calibratedModel: DEFAULT_TYPESAFE_MODEL,
    createClient: createTypeSafeClient,
    setupDescription: "Jev directly from TypeSafe"
  },
  openrouter: {
    displayName: "OpenRouter",
    apiKeyEnvironment: "OPENROUTER_API_KEY",
    model: DEFAULT_OPENROUTER_MODEL,
    calibratedModel: DEFAULT_OPENROUTER_MODEL,
    createClient: createOpenRouterClient,
    setupDescription: "Jev through OpenRouter"
  },
  vercel: {
    displayName: "Vercel AI Gateway",
    apiKeyEnvironment: "AI_GATEWAY_API_KEY",
    model: DEFAULT_VERCEL_MODEL,
    calibratedModel: DEFAULT_VERCEL_MODEL,
    createClient: createVercelClient,
    setupDescription: "Jev through Vercel AI Gateway"
  },
  openai: {
    displayName: "OpenAI Decisions",
    apiKeyEnvironment: "OPENAI_API_KEY",
    model: DEFAULT_OPENAI_MODEL,
    createClient: createOpenAIClient,
    setupDescription: "Decisions API, gpt-6-luna"
  }
}, providerDefinitions = {
  ...providerPresets,
  cloudflare: {
    displayName: "Cloudflare Clef",
    apiKeyEnvironment: "CLOUDFLARE_API_TOKEN",
    setupDescription: "Clef or Clef-flash on Workers AI; not calibrated by Jevvy"
  },
  microsoft: {
    displayName: "Microsoft Decision",
    apiKeyEnvironment: "AZURE_AI_API_KEY",
    setupDescription: "Microsoft-Decision-1 in Azure Foundry"
  },
  laya: {
    displayName: "Laya",
    apiKeyEnvironment: "LAYA_API_KEY",
    setupDescription: "your endpoint, own calibrated policy"
  },
  custom: {
    displayName: "Custom endpoint",
    setupDescription: "any System One-compatible server"
  }
}, providerDisplayName = (provider) => providerDefinitions[provider].displayName, providerSetupChoices = ["zen", "typesafe", "openrouter", "vercel", "laya", "custom", "openai", "microsoft", "cloudflare"].map((value2) => ({ value: value2, title: providerDefinitions[value2].displayName, description: providerDefinitions[value2].setupDescription })), providerApiKeyEnvironment = (provider) => providerDefinitions[provider].apiKeyEnvironment;
var redactWith = (apiKey) => (text2) => apiKey === void 0 || apiKey.length === 0 ? text2 : text2.replaceAll(apiKey, "[redacted]"), createBuiltInProvider = (provider, apiKey, model = providerPresets[provider].model) => ({
  provider,
  requestedModel: model,
  expectedModel: model,
  client: providerPresets[provider].createClient(apiKey, model),
  redact: redactWith(apiKey)
}), createConfiguredProvider = (selection) => {
  let apiKey = selection.apiKey === void 0 ? void 0 : value(selection.apiKey);
  if (selection.provider === "microsoft")
    return apiKey === void 0 ? void 0 : {
      provider: "microsoft",
      requestedModel: selection.model,
      expectedModel: MICROSOFT_DECISION_MODEL,
      client: createMicrosoftClient({ endpoint: selection.endpoint, model: selection.model, apiKey }),
      redact: redactWith(apiKey)
    };
  if (selection.provider === "cloudflare") {
    let model = selection.model ?? DEFAULT_CLOUDFLARE_MODEL;
    return apiKey === void 0 ? void 0 : {
      provider: "cloudflare",
      requestedModel: model,
      expectedModel: model,
      client: createCloudflareClient({ accountId: selection.accountId, model, apiKey }),
      redact: redactWith(apiKey)
    };
  }
  if (selection.provider === "custom")
    return {
      provider: "custom",
      requestedModel: selection.model,
      expectedModel: selection.model,
      client: createCustomSystemOneClient({
        endpoint: selection.endpoint,
        model: selection.model,
        apiKey
      }),
      redact: redactWith(apiKey)
    };
  if (selection.provider === "laya") {
    let model = selection.model ?? DEFAULT_LAYA_MODEL;
    return {
      provider: "laya",
      requestedModel: model,
      expectedModel: model,
      client: createLayaClient({
        endpoint: selection.endpoint ?? DEFAULT_LAYA_ENDPOINT,
        model,
        apiKey
      }),
      redact: redactWith(apiKey)
    };
  }
  return selection.provider === "openai" ? apiKey === void 0 ? void 0 : createBuiltInProvider("openai", apiKey) : apiKey === void 0 ? void 0 : createBuiltInProvider(selection.provider, apiKey, selection.model);
};

// dist/config.js
var ProviderCredentialSchema = Struct({
  apiKey: NonEmptyString
}), CloudflareProviderSchema = Struct({
  accountId: CloudflareAccountID,
  model: optionalKey(CloudflareModel),
  apiKey: optionalKey(NonEmptyString)
}), SystemOnePresetSettings = Struct({
  apiKey: optionalKey(NonEmptyString),
  model: optionalKey(NonEmptyString),
  opencodeCredential: optionalKey(NonEmptyString)
}), EndpointProviderSchema = Struct({
  endpoint: URLFromString,
  model: NonEmptyString,
  apiKey: optionalKey(NonEmptyString)
}), LayaPolicy = Struct({
  checkpoint: Literals(["english", "multilingual", "typed-decisions"]),
  questions: ApprovalQuestions
}), LayaProviderSchema = Struct({
  endpoint: optionalKey(URLFromString),
  model: optionalKey(Literals(["english", "multilingual", "typed-decisions"])),
  apiKey: optionalKey(NonEmptyString),
  policy: optionalKey(LayaPolicy)
}), ReviewAskPatternSettings = Struct({
  opencode: ArraySchema(NonEmptyString).pipe(withDecodingDefaultKey(sync(() => []))),
  claude: ArraySchema(NonEmptyString).pipe(withDecodingDefaultKey(sync(() => [])))
}), JevvyConfigSchema = Struct({
  $schema: optionalKey(String2),
  provider: JevProvider,
  metrics: optionalKey(Struct({
    enabled: optionalKey(Boolean)
  })),
  providers: optionalKey(Struct({
    zen: optionalKey(SystemOnePresetSettings),
    typesafe: optionalKey(SystemOnePresetSettings),
    openrouter: optionalKey(SystemOnePresetSettings),
    vercel: optionalKey(SystemOnePresetSettings),
    openai: optionalKey(ProviderCredentialSchema),
    microsoft: optionalKey(EndpointProviderSchema),
    cloudflare: optionalKey(CloudflareProviderSchema),
    laya: optionalKey(LayaProviderSchema),
    custom: optionalKey(EndpointProviderSchema)
  })),
  permissions: Struct({
    timeoutMs: optionalKey(Number2.check(isFinite(), isGreaterThan(0))),
    reviewAskPatterns: ReviewAskPatternSettings.pipe(withDecodingDefaultKey(sync(() => ({})))),
    transcriptNotes: optionalKey(Struct({ enabled: optionalKey(Boolean) })),
    questions: optionalKey(ApprovalQuestions),
    opencode: optionalKey(HarnessReviewConfig),
    claude: optionalKey(HarnessReviewConfig)
  }).pipe(withDecodingDefaultKey(sync(() => ({}))))
}), ConfigMissing = class extends TaggedError2()("ConfigMissing", {}) {
}, JevvyConfigError = class extends TaggedError2()("JevvyConfigError", {
  reason: Literals(["read", "schema", "permissions", "policy"]),
  detail: optionalKey(String2)
}) {
}, knownReasons = { MissingKey: "is required", UnexpectedKey: "is not a known setting" }, formatIssue = makeFormatterStandardSchemaV1({
  leafHook: ({ _tag }) => _tag === "MissingKey" || _tag === "UnexpectedKey" ? knownReasons[_tag] : "",
  checkHook: () => ""
}), issueReason = (message) => Object.values(knownReasons).find((reason) => reason === message) ?? "has an invalid value", decodeDocument = fn("JevvyConfig.decodeDocument")(function* (raw2) {
  let errors = [], decoded = parse2(raw2, errors, { allowTrailingComma: !0, disallowComments: !1 }), [syntax] = errors;
  if (syntax !== void 0) {
    let line = raw2.slice(0, syntax.offset).split(`
`).length;
    return yield* fail4({ path: [], message: `jevvy.jsonc is not valid JSONC near line ${line}` });
  }
  return yield* decodeUnknownEffect(JevvyConfigSchema, { onExcessProperty: "error" })(decoded).pipe(mapError(({ issue }) => {
    let [first] = formatIssue(issue).issues, path = (first?.path ?? []).map((segment) => String(typeof segment == "object" ? segment.key : segment));
    return { path, message: path.length === 0 ? "jevvy.jsonc must contain an object" : `${path.join(".")} ${issueReason(first?.message)}` };
  }));
});
var EnvironmentApiKeys = all2({
  zen: option(Redacted(providerApiKeyEnvironment("zen"))),
  typesafe: option(Redacted(providerApiKeyEnvironment("typesafe"))),
  openrouter: option(Redacted(providerApiKeyEnvironment("openrouter"))),
  vercel: option(Redacted(providerApiKeyEnvironment("vercel"))),
  openai: option(Redacted(providerApiKeyEnvironment("openai"))),
  microsoft: option(Redacted(providerApiKeyEnvironment("microsoft"))),
  cloudflare: option(Redacted(providerApiKeyEnvironment("cloudflare"))),
  laya: option(Redacted(providerApiKeyEnvironment("laya")))
}), hasCredentials = (document) => document.providers?.zen?.apiKey !== void 0 || document.providers?.typesafe?.apiKey !== void 0 || document.providers?.openrouter?.apiKey !== void 0 || document.providers?.vercel?.apiKey !== void 0 || document.providers?.openai?.apiKey !== void 0 || document.providers?.microsoft?.apiKey !== void 0 || document.providers?.cloudflare?.apiKey !== void 0 || document.providers?.laya?.apiKey !== void 0 || document.providers?.custom?.apiKey !== void 0, readDocument = fn("JevvyConfig.readDocument")(function* (path) {
  let fs2 = yield* FileSystem, raw2 = yield* fs2.readFileString(path).pipe(catchReason("PlatformError", "NotFound", () => new ConfigMissing()), mapError((error) => is(ConfigMissing)(error) ? error : new JevvyConfigError({ reason: "read" }))), document = yield* decodeDocument(raw2).pipe(mapError(({ message }) => new JevvyConfigError({ reason: "schema", detail: message })));
  return process.platform !== "win32" && hasCredentials(document) && ((yield* fs2.stat(path).pipe(mapError(() => new JevvyConfigError({ reason: "read" })))).mode & 511) !== 384 && (yield* fs2.chmod(path, 384).pipe(mapError(() => new JevvyConfigError({ reason: "permissions" })))), document;
}), invalidMessage = ({ reason, detail }) => reason === "policy" ? "Laya requires providers.laya.policy with matching checkpoint and questions; calibrate it before enabling auto-approval (top-level permissions.questions cannot configure Laya)" : reason === "permissions" ? "credential-bearing jevvy.jsonc could not be secured" : reason === "read" ? "jevvy.jsonc could not be read" : detail ?? "jevvy.jsonc does not match the configuration schema", environmentApiKey = (provider, keys) => getOrUndefined(keys[provider]), providerSelection = (document, environment) => {
  if (document.provider === "cloudflare") {
    let cloudflare = document.providers?.cloudflare;
    return cloudflare === void 0 ? new JevvyConfigError({ reason: "schema" }) : succeed3({
      provider: "cloudflare",
      accountId: cloudflare.accountId,
      model: cloudflare.model,
      apiKey: cloudflare.apiKey === void 0 ? environmentApiKey("cloudflare", environment) : make4(cloudflare.apiKey)
    });
  }
  if (document.provider === "custom" || document.provider === "microsoft") {
    let custom = document.providers?.[document.provider];
    if (custom === void 0 || custom.endpoint.protocol !== "http:" && custom.endpoint.protocol !== "https:")
      return new JevvyConfigError({ reason: "schema" });
    if (document.provider === "microsoft" && (custom.endpoint.protocol !== "https:" || custom.endpoint.username !== "" || custom.endpoint.password !== ""))
      return new JevvyConfigError({ reason: "schema" });
    let apiKey2 = custom.apiKey === void 0 ? document.provider === "microsoft" ? environmentApiKey("microsoft", environment) : void 0 : make4(custom.apiKey);
    return succeed3({
      provider: document.provider,
      endpoint: custom.endpoint.href,
      model: custom.model,
      apiKey: apiKey2
    });
  }
  if (document.provider === "laya") {
    let laya = document.providers?.laya;
    if (laya?.endpoint !== void 0 && laya.endpoint.protocol !== "http:" && laya.endpoint.protocol !== "https:")
      return new JevvyConfigError({ reason: "schema" });
    let fileApiKey2 = laya?.apiKey, apiKey2 = fileApiKey2 === void 0 ? environmentApiKey("laya", environment) : make4(fileApiKey2);
    return succeed3({
      provider: "laya",
      endpoint: laya?.endpoint?.href,
      model: laya?.model,
      apiKey: apiKey2
    });
  }
  let fileApiKey = document.providers?.[document.provider]?.apiKey, apiKey = fileApiKey === void 0 ? environmentApiKey(document.provider, environment) : make4(fileApiKey);
  return document.provider === "openai" ? succeed3({ provider: "openai", apiKey }) : succeed3({
    provider: document.provider,
    apiKey,
    model: document.providers?.[document.provider]?.model,
    opencodeCredential: document.providers?.[document.provider]?.opencodeCredential
  });
}, load = fn("JevvyConfig.load")(function* (path, environment) {
  let document = yield* readDocument(path).pipe(asSome, catchTag("ConfigMissing", () => succeed3(none())));
  if (isNone(document))
    return { kind: "unconfigured" };
  let environmentKeys = yield* EnvironmentApiKeys.parse(environment).pipe(mapError(() => new JevvyConfigError({ reason: "schema" }))), selection = yield* providerSelection(document.value, environmentKeys), timeoutMs = document.value.permissions?.timeoutMs ?? 5e3, historyEnabled = document.value.metrics?.enabled ?? !1, transcriptNotes = document.value.permissions.transcriptNotes?.enabled ?? !1, reviewAskPatterns = document.value.permissions.reviewAskPatterns;
  if (selection.provider === "laya") {
    let policy = document.value.providers?.laya?.policy;
    return document.value.permissions?.questions !== void 0 || policy === void 0 || policy.checkpoint !== (selection.model ?? DEFAULT_LAYA_MODEL) ? yield* new JevvyConfigError({ reason: "policy" }) : { kind: "custom-policy", selection, questions: policy.questions, timeoutMs, historyEnabled, transcriptNotes, reviewAskPatterns };
  }
  let questions = document.value.permissions?.questions;
  return questions === void 0 ? { kind: "shipped-policy", selection, timeoutMs, historyEnabled, transcriptNotes, reviewAskPatterns } : { kind: "custom-policy", selection, questions, timeoutMs, historyEnabled, transcriptNotes, reviewAskPatterns };
}, catchTag("JevvyConfigError", (error) => succeed3({ kind: "invalid", message: invalidMessage(error) }))), loadJevvyConfig = (path = globalJevvyConfigPath(), environment = fromEnv()) => load(path, environment);

// ../../node_modules/effect/dist/process/ChildProcessSpawner.js
var ExitCode = /* @__PURE__ */ nominal(), ProcessId = /* @__PURE__ */ nominal(), HandleTypeId = "~effect/process/ChildProcessSpawner/ChildProcessHandle", HandleProto = {
  [HandleTypeId]: HandleTypeId,
  ...BaseProto,
  toJSON() {
    return {
      _id: "ChildProcessHandle",
      pid: this.pid
    };
  }
}, makeHandle = (params) => Object.setPrototypeOf({
  ...params
}, HandleProto), make9 = (spawn) => {
  let streamString = (command, options) => spawn(command).pipe(map2((handle) => decodeText(options?.includeStderr === !0 ? handle.all : drainFork(handle.stdout, handle.stderr))), unwrap), streamLines = (command, options) => splitLines(streamString(command, options));
  return ChildProcessSpawner.of({
    spawn,
    // Return once the process exits, even if descendants keep the pipes open.
    exitCode: (command) => scoped(flatMap2(spawn(command), (handle) => raceFirst(handle.exitCode, andThen(runDrain(handle.all), never)))),
    streamString,
    streamLines,
    lines: (command, options) => runCollect(streamLines(command, options)),
    string: (command, options) => mkString(streamString(command, options))
  });
}, ChildProcessSpawner = class extends (/* @__PURE__ */ Service()("effect/process/ChildProcessSpawner")) {
};

// ../../node_modules/effect/dist/process/CommandLine.js
var CommandLineError = class extends (/* @__PURE__ */ TaggedError("CommandLineError")) {
};
var display = (words, options) => {
  if (words.length === 0) return "";
  let format3 = options?.format ?? "posix";
  return joinWords(format3, words.map((word, i) => isRedacted(word) ? "<redacted>" : escapeControlCharacters(quoteWord(format3, word, i === 0))));
}, template = (strings, ...expressions) => {
  let index = strings.findIndex((text2) => text2 === void 0);
  return index !== -1 ? fail(new CommandLineError({
    reason: "InvalidEscape",
    message: `Template part ${index} contains an invalid escape sequence`
  })) : parseTemplate(strings, expressions);
}, unwrap3 = (item) => isRedacted(item) ? value(item) : String(item), toWord = (item) => isRedacted(item) ? item : String(item);
var reservedWords = /* @__PURE__ */ new Set(["!", "{", "}", "and", "begin", "case", "coproc", "do", "done", "elif", "else", "end", "esac", "fi", "for", "foreach", "function", "if", "in", "nocorrect", "not", "or", "repeat", "select", "switch", "then", "time", "until", "while"]), quoteWord = (format3, value2, program) => {
  switch (format3) {
    case "posix":
      return program && reservedWords.has(value2) ? `'${value2}'` : quotePosix(value2);
    case "powershell":
      return quotePowerShell(value2);
    case "windows":
      return program && !value2.includes('"') ? quoteWindowsProgram(value2) : quoteWindowsArgument(value2);
  }
}, joinWords = (format3, quoted) => format3 === "powershell" ? `& ${quoted.join(" ")}` : quoted.join(" "), posixSafe = /^[A-Za-z0-9_@+:,./-]+$/, quotePosix = (value2) => posixSafe.test(value2) ? value2 : `'${value2.replace(/['\\]/g, (char) => `'\\${char}'`)}'`, quotePowerShell = (value2) => `'${value2.replace(/['\u2018\u2019\u201A\u201B]/g, "$&$&")}'`, windowsNeedsQuotes = /[ \t\n\v"]/, quoteWindowsArgument = (value2) => {
  if (value2.length > 0 && !windowsNeedsQuotes.test(value2)) return value2;
  let out = '"', backslashes = 0;
  for (let char of value2)
    char === "\\" ? backslashes++ : char === '"' ? (out += "\\".repeat(backslashes * 2 + 1) + '"', backslashes = 0) : (out += "\\".repeat(backslashes) + char, backslashes = 0);
  return out + "\\".repeat(backslashes * 2) + '"';
}, quoteWindowsProgram = (value2) => value2.length > 0 && !/[ \t]/.test(value2) ? value2 : `"${value2}"`, controlCharacters = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, controlEscapes = {
  "\n": "\\n",
  "\r": "\\r",
  "	": "\\t"
}, escapeControlCharacters = (value2) => value2.replace(controlCharacters, (char) => controlEscapes[char] ?? `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`), operators = "|&;<>()", globs = "*?[", expansionStart = /[A-Za-z_0-9{(@*#?$!'"-]/, quotedExpansionStart = /[A-Za-z_0-9{(@*#?$!-]/, assignmentName = /^[A-Za-z_][A-Za-z0-9_]*\+?$/, isBlank = (char) => char === " " || char === "	" || char === `
`, unsupportedSyntax = (char, next, wordStart) => {
  if (operators.includes(char)) return `The operator "${char}" needs a shell`;
  if (char === "`") return "Command substitution needs a shell";
  if (char === "$" && next !== void 0 && expansionStart.test(next)) return `The expansion "$${next}" needs a shell`;
  if (globs.includes(char)) return `The glob character "${char}" needs a shell`;
  if (wordStart) {
    if (char === "#") return "A comment needs a shell";
    if (char === "~") return "Tilde expansion needs a shell";
    if (char === "=" && next !== void 0 && !isBlank(next)) return 'A leading "=" is expanded by zsh';
  }
}, parseTemplate = (texts, values) => {
  let words = [], word = [], plain = !0, braceDepth = 0, quote, quotePart = 0, part = 0, error = (reason, message, at = part) => fail(new CommandLineError({
    reason,
    message: `${message} in template part ${at}`
  })), endWord = () => {
    if (word.length === 0) return;
    let value2 = word.map(unwrap3).join("");
    words.push(word.length === 1 && isRedacted(word[0]) ? word[0] : word.some(isRedacted) ? make4(value2) : value2), word = [], plain = !0, braceDepth = 0;
  }, scan = (text2) => {
    for (let i = 0; i < text2.length; i++) {
      let char = text2[i], next = text2[i + 1];
      if (quote === "'")
        char === "'" ? quote = void 0 : word.push(char);
      else if (quote === '"')
        if (char === '"')
          quote = void 0;
        else if (char === "\\" && next !== void 0 && '$`"\\\n'.includes(next))
          next !== `
` && word.push(next), i++;
        else {
          if (char === "`")
            return error("UnsupportedSyntax", "Command substitution needs a shell");
          if (char === "$" && next !== void 0 && quotedExpansionStart.test(next))
            return error("UnsupportedSyntax", `The expansion "$${next}" needs a shell`);
          word.push(char);
        }
      else if (isBlank(char))
        endWord();
      else if (char === "\\") {
        if (next === void 0) return error("InvalidEscape", "A trailing backslash escapes nothing");
        next !== `
` && (word.push(next), plain = !1), i++;
      } else if (char === "'" || char === '"')
        quote = char, quotePart = part, word.push(""), plain = !1;
      else {
        let unsupported = unsupportedSyntax(char, next, word.length === 0);
        if (unsupported !== void 0) return error("UnsupportedSyntax", unsupported);
        if (char === "{")
          braceDepth++;
        else if (char === "}")
          braceDepth > 0 && braceDepth--;
        else {
          if (braceDepth > 0 && (char === "," || char === "." && next === "."))
            return error("UnsupportedSyntax", "Brace expansion needs a shell");
          if (char === "=" && words.length === 0 && plain && assignmentName.test(word.join("")))
            return error("UnsupportedSyntax", "A variable assignment needs a shell");
        }
        word.push(char);
      }
    }
  };
  for (; part < texts.length; part++) {
    let failure = scan(texts[part]);
    if (failure !== void 0) return failure;
    if (part === values.length) break;
    let expression = values[part];
    if (Array.isArray(expression)) {
      let after = texts[part + 1][0];
      if (word.length > 0 || (after === void 0 ? part + 1 < values.length : !isBlank(after)))
        return error("UnsupportedSyntax", "An interpolated array must be a separate argument");
      for (let item of expression) words.push(toWord(item));
    } else
      word.push(toWord(expression)), plain = !1;
  }
  return quote !== void 0 ? error("UnterminatedQuote", "The quote is not closed", quotePart) : (endWord(), succeed(words));
};

// ../../node_modules/effect/dist/process/ChildProcess.js
var TypeId7 = "~effect/process/ChildProcess", Proto4 = {
  .../* @__PURE__ */ Prototype({
    label: "Command",
    evaluate(fiber) {
      return getUnsafe(fiber.context, ChildProcessSpawner).spawn(this);
    }
  }),
  [TypeId7]: TypeId7
};
var makeStandardCommand = (command, args, options) => Object.assign(Object.create(Proto4), {
  _tag: "StandardCommand",
  command,
  args,
  options
});
var make10 = function(...args) {
  if (isTemplateString(args[0])) {
    let [templates, ...expressions] = args, [command2, cmdArgs2] = parseTemplate2(templates, expressions);
    return makeStandardCommand(command2, cmdArgs2, {});
  }
  if (typeof args[0] == "object" && !Array.isArray(args[0]) && !isTemplateString(args[0])) {
    let options2 = args[0];
    return function(templates, ...expressions) {
      if (options2.shell !== void 0 && options2.shell !== !1)
        return makeStandardCommand(shellScript(templates, expressions), [], options2);
      let [command2, cmdArgs2] = parseTemplate2(templates, expressions);
      return makeStandardCommand(command2, cmdArgs2, options2);
    };
  }
  if (typeof args[0] == "string" && !Array.isArray(args[1])) {
    let [command2, options2 = {}] = args;
    return makeStandardCommand(command2, [], options2);
  }
  let [command, cmdArgs = [], options = {}] = args;
  return makeStandardCommand(command, cmdArgs, options);
};
var isTemplateString = (u) => Array.isArray(u) && "raw" in u && Array.isArray(u.raw), parseFdName = (name) => {
  let match3 = /^fd(\d+)$/.exec(name);
  if (match3 === null) return;
  let fd = parseInt(match3[1], 10);
  return fd >= 3 ? fd : void 0;
}, fdName = (fd) => `fd${fd}`, parseTemplate2 = (templates, expressions) => {
  let [program = "", ...args] = getOrThrow(template(templates, ...expressions));
  if (typeof program != "string")
    throw new CommandLineError({
      reason: "InvalidArgument",
      message: "The program name of a command cannot be Redacted"
    });
  return [program, args];
}, shellScript = (templates, expressions) => {
  if (expressions.length > 0)
    throw new CommandLineError({
      reason: "UnsupportedSyntax",
      message: "A shell template cannot interpolate values; build the script with CommandLine.quote"
    });
  let script = templates[0];
  if (script === void 0)
    throw new CommandLineError({
      reason: "InvalidEscape",
      message: "Template part 0 contains an invalid escape sequence"
    });
  return script;
};

// dist/claude/ask-rules.js
var Settings = fromJsonString(Struct({
  permissions: optionalKey(Struct({
    ask: optionalKey(ArraySchema(String2))
  }))
})), decodeSettings = decodeUnknownOption(Settings), readSettings = fn("ClaudeCode.readAskRules")(function* (path) {
  let fs2 = yield* FileSystem, raw2 = yield* asSome(fs2.readFileString(path)).pipe(catchReason("PlatformError", "NotFound", () => succeed3(none())), orElseSucceed(() => {
  }));
  if (raw2 === void 0)
    return;
  if (isNone(raw2))
    return [];
  let decoded = decodeSettings(raw2.value);
  return isSome(decoded) ? [...decoded.value.permissions?.ask ?? []] : void 0;
}), repositoryRoot = fn("ClaudeCode.repositoryRoot")(function* (cwd) {
  let fs2 = yield* FileSystem, paths = yield* Path, current = paths.resolve(cwd);
  for (; ; ) {
    let marker = yield* fs2.stat(paths.join(current, ".git")).pipe(as(!0), catchReason("PlatformError", "NotFound", () => succeed3(!1)), orElseSucceed(() => {
    }));
    if (marker === !0)
      return current;
    if (marker === void 0)
      return;
    let parent = paths.dirname(current);
    if (parent === current)
      return !1;
    current = parent;
  }
}), repositoryPaths = fn("ClaudeCode.repositorySettingsPaths")(function* (cwd) {
  let marker = yield* repositoryRoot(cwd);
  if (marker === !1)
    return [];
  if (marker === void 0)
    return;
  let paths = yield* Path, spawner = yield* ChildProcessSpawner, output = yield* scoped(gen(function* () {
    let handle = yield* spawner.spawn(make10("git", ["rev-parse", "--show-toplevel", "--path-format=absolute", "--git-common-dir"], { cwd }));
    return yield* all({
      code: handle.exitCode,
      stdout: mkString(decodeText(handle.stdout)),
      stderr: mkString(decodeText(handle.stderr))
    }, { concurrency: "unbounded" });
  })).pipe(timeout(2e3), orElseSucceed(() => {
  }));
  if (output === void 0)
    return;
  if (output.code !== 0)
    return output.code === 128 && output.stderr.includes("not a git repository") ? [] : void 0;
  let [root, common] = output.stdout.trim().split(`
`);
  if (root === void 0 || common === void 0)
    return;
  let commonRoot = paths.dirname(paths.isAbsolute(common) ? common : paths.resolve(cwd, common));
  return [
    paths.join(root, ".claude", "settings.json"),
    paths.join(root, ".claude", "settings.local.json"),
    paths.join(commonRoot, ".claude", "settings.local.json")
  ];
}), loadAskRules = fn("ClaudeCode.loadAskRules")(function* (cwd, configDir = globalClaudeConfigDirectory()) {
  let path = yield* Path, repository = yield* repositoryPaths(cwd);
  if (repository === void 0)
    return;
  let paths = /* @__PURE__ */ new Set([
    path.join(configDir, "settings.json"),
    path.join(cwd, ".claude", "settings.json"),
    path.join(cwd, ".claude", "settings.local.json"),
    ...repository
  ]), rules = [];
  for (let path2 of paths) {
    let found = yield* readSettings(path2);
    if (found === void 0)
      return;
    rules.push(...found);
  }
  return rules;
}), globMatch = (input, pattern) => {
  let escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*"), bare = escaped.endsWith(" .*") ? `${escaped.slice(0, -3)}(?: .*)?` : escaped;
  return new RegExp(`^${bare}$`, "s").test(input);
}, classifyAskRule = (rule) => {
  if (rule === "Bash" || rule === "Bash(*)")
    return { kind: "review" };
  let parsed = /^([^()]+)(?:\((.*)\))?$/.exec(rule);
  if (parsed === null || !/^[A-Za-z0-9_*]+$/.test(parsed[1]))
    return { kind: rule.includes("Bash") || rule.includes("*") ? "host" : "other-tool" };
  if (!globMatch("Bash", parsed[1]))
    return { kind: "other-tool" };
  if (parsed[2] === void 0)
    return { kind: "host-tool" };
  if (/^\s*(?:command|description|timeout|run_in_background)\s*:/.test(parsed[2]) || /^\s*[A-Za-z_][A-Za-z0-9_]*\s+:/.test(parsed[2]))
    return { kind: "host" };
  let pattern = parsed[2].endsWith(":*") ? `${parsed[2].slice(0, -2)} *` : parsed[2];
  return pattern.trim().length === 0 || /^\s*[A-Za-z_][A-Za-z0-9_]*\s*:/.test(pattern) ? { kind: "host" } : { kind: "host-command", pattern };
}, isIndirectCommand = (command) => /^(?:if|then|elif|else|fi|for|while|until|do|done|case|esac|select)(?:\s|$)/.test(command) || /^!\s/.test(command) || /^(?:timeout|time|nice|nohup|stdbuf|command|builtin|noglob|xargs|env)(?:\s|$)/.test(command) || /^[A-Za-z_][A-Za-z0-9_]*=/.test(command), literalCommandParts = (command) => {
  if (/[\\'"`$()<>{}]/.test(command))
    return;
  let parts = command.split(/&&|\|\||[;&|\r\n]/).map((part) => part.trim());
  return parts.every((part) => part.length > 0 && !isIndirectCommand(part)) ? parts : void 0;
}, inspectAskEligibility = (command, rules, reviewAskPatterns = []) => {
  let parts = literalCommandParts(command), unreliable = !1;
  for (let rule of rules) {
    let ask = classifyAskRule(rule);
    switch (ask.kind) {
      case "review":
      case "other-tool":
        break;
      case "host":
        unreliable = !0;
        break;
      case "host-tool":
        if (!reviewAskPatterns.includes(rule))
          return "host-ask";
        break;
      case "host-command":
        if (parts === void 0)
          unreliable = !0;
        else if (!reviewAskPatterns.includes(rule) && (globMatch(command, ask.pattern) || parts.some((part) => globMatch(part, ask.pattern))))
          return "host-ask";
    }
  }
  return unreliable ? "unreliable" : "review";
};

// dist/engine.js
var RATE_LIMIT_COOLDOWN_MS = 6e4, EXHAUSTED_COOLDOWN_MS = 5 * 6e4, cooldownMs = (failure) => {
  if (failure.retryAfterMs !== void 0)
    return failure.retryAfterMs;
  if (failure.kind === "rate-limited")
    return RATE_LIMIT_COOLDOWN_MS;
  if (failure.kind === "credits-exhausted" || failure.kind === "quota-exhausted")
    return EXHAUSTED_COOLDOWN_MS;
}, JudgmentUnavailable = class extends Schema_exports.TaggedError()("JudgmentUnavailable", {
  message: Schema_exports.String,
  failure: Schema_exports.optional(JevProviderFailure)
}) {
}, ReviewerConfigurationError = class extends Schema_exports.TaggedError()("ReviewerConfigurationError", { message: Schema_exports.String }) {
}, validAnswer = Schema_exports.is(NoulAnswer), permissionEffectOf = (answers, questions) => {
  let effect2 = "allow";
  for (let [key, question] of Object.entries(questions)) {
    let answer = answers[key];
    if (!validAnswer(answer))
      throw new JudgmentUnavailable({ message: `missing valid answer for ${key}` });
    answer.noul > question.threshold && (effect2 = "ask");
  }
  return effect2;
}, judgeResult = (resource, result, questions) => {
  if (result.model.trim().length === 0)
    throw new JudgmentUnavailable({ message: "missing model identifier" });
  return {
    resource,
    effect: permissionEffectOf(result.answers, questions),
    model: result.model,
    answers: result.answers
  };
}, validateQuestions = (questions) => Schema_exports.decodeEffect(ApprovalQuestions, { onExcessProperty: "error" })(questions).pipe(Effect_exports.asVoid, Effect_exports.mapError(() => new ReviewerConfigurationError({ message: "invalid approval questions" }))), cacheKey = (action, resource) => `${action.length}:${action}${resource}`, unavailable = (error) => Schema_exports.is(JudgmentUnavailable)(error) ? error : isJevProviderError(error) ? new JudgmentUnavailable({ message: error.message, failure: providerFailureOf(error) }) : new JudgmentUnavailable({ message: String(error) }), createPermissionReviewer = Effect_exports.fn("PermissionReviewer.create")(function* (client, options = {}) {
  let questions = options.questions ?? defaultApprovalQuestions, timeoutMs = options.timeoutMs ?? 5e3, capacity = options.cacheCapacity ?? 512;
  if (yield* validateQuestions(questions), !Number.isFinite(timeoutMs) || timeoutMs <= 0)
    return yield* new ReviewerConfigurationError({ message: "timeoutMs must be positive" });
  if (!Number.isInteger(capacity) || capacity <= 0)
    return yield* new ReviewerConfigurationError({ message: "cacheCapacity must be a positive integer" });
  let providerCooldown = yield* Ref_exports.make(void 0), noulQuestions = toNoulQuestions(questions), activeProviderFailure = Effect_exports.fn("PermissionReviewer.activeProviderFailure")(function* () {
    let now = yield* Clock_exports.currentTimeMillis;
    return yield* Ref_exports.modify(providerCooldown, (current) => current === void 0 || current.untilMs <= now ? [void 0, void 0] : [current.failure, current]);
  }), recordProviderCooldown = Effect_exports.fn("PermissionReviewer.recordProviderCooldown")(function* (failure) {
    let duration = cooldownMs(failure);
    if (duration === void 0)
      return;
    let now = yield* Clock_exports.currentTimeMillis, next = { failure, untilMs: now + duration };
    yield* Ref_exports.update(providerCooldown, (current) => current === void 0 || current.untilMs < next.untilMs ? next : current);
  }), judgeResource = Effect_exports.fn("PermissionReviewer.judgeResource")(function* (key) {
    let separator = key.indexOf(":"), actionLength = Number(key.slice(0, separator)), payload = key.slice(separator + 1), action = payload.slice(0, actionLength), resource = payload.slice(actionLength), disabled = yield* activeProviderFailure();
    return disabled !== void 0 ? yield* new JudgmentUnavailable({ message: disabled.message, failure: disabled }) : yield* client.evaluate({ state: { action, resource }, questions: noulQuestions }).pipe(Effect_exports.timeout(timeoutMs), Effect_exports.flatMap((result) => Effect_exports.try({
      try: () => judgeResult(resource, result, questions),
      catch: (cause) => unavailable(cause instanceof Error ? cause : new Error(String(cause)))
    })), Effect_exports.mapError(unavailable), Effect_exports.tapError((error) => error.failure === void 0 ? Effect_exports.undefined : recordProviderCooldown(error.failure)));
  }), cache = yield* Cache_exports.makeWith(judgeResource, {
    capacity,
    timeToLive: (exit) => Exit_exports.isSuccess(exit) ? Duration_exports.infinity : Duration_exports.zero
  });
  return {
    review: Effect_exports.fn("PermissionReviewer.review")(function* (request) {
      if (request.resources.length === 0)
        return { effect: "ask", reason: "empty", judgments: [] };
      let disabled = yield* activeProviderFailure();
      if (disabled !== void 0)
        return { effect: "ask", reason: "unavailable", judgments: [], failure: disabled };
      let judgments = [];
      for (let resource of request.resources) {
        let result = yield* Cache_exports.get(cache, cacheKey(request.action, resource)).pipe(Effect_exports.match({
          onFailure: (error) => ({ kind: "failure", error }),
          onSuccess: (judgment) => ({ kind: "success", judgment })
        }));
        if (result.kind === "failure")
          return result.error.failure !== void 0 ? {
            effect: "ask",
            reason: "unavailable",
            judgments,
            failure: result.error.failure
          } : {
            effect: "ask",
            reason: "unavailable",
            judgments
          };
        if (judgments.push(result.judgment), result.judgment.effect === "ask")
          return { effect: "ask", reason: "judged", judgments };
      }
      return { effect: "allow", judgments };
    })
  };
});

// dist/claude/evaluate.js
var PermissionMode = Schema_exports.Literals([
  "default",
  "plan",
  "acceptEdits",
  "auto",
  "dontAsk",
  "bypassPermissions"
]), BashInput = Schema_exports.Struct({
  command: Schema_exports.NonEmptyString,
  description: Schema_exports.optionalKey(Schema_exports.String),
  timeout: Schema_exports.optionalKey(Schema_exports.Finite),
  run_in_background: Schema_exports.optionalKey(Schema_exports.Boolean)
}), ClaudePermissionRequest = Schema_exports.Struct({
  session_id: Schema_exports.String,
  prompt_id: Schema_exports.String,
  transcript_path: Schema_exports.String,
  cwd: Schema_exports.String,
  scratchpad_dir: Schema_exports.optionalKey(Schema_exports.String),
  permission_mode: PermissionMode,
  hook_event_name: Schema_exports.Literals(["PermissionRequest"]),
  tool_name: Schema_exports.Literals(["Bash"]),
  tool_input: BashInput,
  jevvy_reviewed: Schema_exports.optionalKey(Schema_exports.Boolean)
}), ClaudeSessionStart = Schema_exports.Struct({
  session_id: Schema_exports.String,
  prompt_id: Schema_exports.optionalKey(Schema_exports.String),
  transcript_path: Schema_exports.String,
  cwd: Schema_exports.String,
  scratchpad_dir: Schema_exports.optionalKey(Schema_exports.String),
  hook_event_name: Schema_exports.Literals(["SessionStart"]),
  source: Schema_exports.Literals(["startup", "resume", "clear", "compact", "fork"]),
  model: Schema_exports.optionalKey(Schema_exports.String),
  agent_type: Schema_exports.optionalKey(Schema_exports.String),
  session_title: Schema_exports.optionalKey(Schema_exports.String)
}), ClaudeHookEventJson = Schema_exports.fromJsonString(Schema_exports.Union([
  ClaudePermissionRequest,
  ClaudeSessionStart
])), permissionAllowOutput = {
  hookSpecificOutput: {
    hookEventName: "PermissionRequest",
    decision: {
      behavior: "allow"
    }
  }
}, setupUnavailableOutput = (message) => ({ systemMessage: message }), sessionStartOutput = (message) => message === void 0 ? void 0 : setupUnavailableOutput(message), permissionReviewOutput = (review, note) => review?.effect !== "allow" ? note === void 0 ? void 0 : { systemMessage: note } : note === void 0 ? permissionAllowOutput : { ...permissionAllowOutput, systemMessage: note }, decodeClaudeHookEvent = (raw2) => Schema_exports.decodeOption(ClaudeHookEventJson)(raw2).pipe(Option_exports.filter((event) => event.hook_event_name !== "PermissionRequest" || event.tool_input.command.trim().length > 0), Option_exports.getOrUndefined);

// dist/review-note.js
var displayScore = (score, threshold) => {
  let rounded = Number(score.toFixed(2));
  return String(rounded > threshold ? rounded : score);
}, crossedQuestions = (review, questions) => review.judgments.flatMap(({ answers }) => Object.entries(questions).flatMap(([name, { threshold }]) => {
  let score = answers[name]?.noul;
  return score === void 0 || score <= threshold ? [] : [`${name} ${displayScore(score, threshold)}, limit ${threshold}`];
})), reviewNote = (outcome, questions) => {
  if (outcome === "explicit-ask")
    return "Jevvy: skipped (your ask rule applies)";
  if (outcome === "unidentified")
    return "Jevvy: skipped (could not match the command to your ask rules)";
  if (outcome.effect === "allow")
    return "Jevvy: approved (all checks passed)";
  if (outcome.reason !== "judged") {
    let kind = outcome.failure?.kind;
    return kind === void 0 || kind === "unavailable" ? "Jevvy: abstained (review unavailable)" : `Jevvy: abstained (review unavailable: ${kind})`;
  }
  let crossed = crossedQuestions(outcome, questions);
  return crossed.length === 0 ? "Jevvy: abstained" : `Jevvy: abstained (${crossed.join("; ")})`;
};

// dist/claude/hook.js
var unavailable2 = (summary, actions) => ({
  kind: "unavailable",
  message: [`
\u26A0 Jevvy setup required!`, "", summary, ...actions, "", "Claude Code permissions are unchanged."].join(`
`),
  reason: [summary, ...actions].join(" ")
}), missingClaudeConfiguration = (configPath) => unavailable2("Auto-approval is off because no provider is configured.", [
  "Run: npx @jevvy/permissions init",
  `Or configure ${configPath} manually.`
]), invalidClaudeConfiguration = (configPath, detail) => unavailable2(`Auto-approval is off because ${configPath} is invalid: ${detail}.`, [
  "Fix the file before enabling auto-approval."
]), missingClaudeCredential = (provider, configPath) => unavailable2(`Auto-approval is off because ${providerDisplayName(provider)} has no credential available to Claude Code.`, [
  `Set ${providerApiKeyEnvironment(provider)} or add providers.${provider}.apiKey to ${configPath}.`,
  "Or run: npx @jevvy/permissions init"
]), loadClaudeConfiguration = fn("ClaudeCode.loadConfiguration")(function* () {
  let configPath = globalJevvyConfigPath(), config = yield* loadJevvyConfig(configPath);
  if (config.kind === "invalid")
    return invalidClaudeConfiguration(configPath, config.message);
  if (config.kind === "unconfigured")
    return missingClaudeConfiguration(configPath);
  let questions = config.kind === "custom-policy" ? config.questions : defaultApprovalQuestions;
  return {
    kind: "configured",
    noteQuestions: config.transcriptNotes ? questions : void 0,
    reviewAskPatterns: config.reviewAskPatterns.claude,
    configuration: { config, configPath },
    history: { enabled: config.historyEnabled, configPath, provider: config.selection.provider }
  };
}), connectClaudeProvider = ({ config, configPath }) => {
  let selected = createConfiguredProvider(config.selection);
  return selected !== void 0 ? { kind: "connected", selected } : config.selection.provider === "custom" ? unavailable2(`Auto-approval is off because the custom provider could not be initialized from ${configPath}.`, [
    "Fix the file, or run: npx @jevvy/permissions init"
  ]) : missingClaudeCredential(config.selection.provider, configPath);
}, findClaudeSetupProblem = fn("ClaudeCode.findSetupProblem")(function* () {
  let loaded = yield* loadClaudeConfiguration(), setup = loaded.kind === "configured" ? connectClaudeProvider(loaded.configuration) : loaded;
  return setup.kind === "unavailable" ? setup.reason : void 0;
}), acquireClaudeReviewer = fn("ClaudeCode.acquireReviewer")(function* (configuration) {
  let connected = connectClaudeProvider(configuration);
  if (connected.kind === "unavailable")
    return connected;
  let { config } = configuration;
  return { kind: "ready", reviewer: yield* createPermissionReviewer(connected.selected.client, {
    questions: config.kind === "custom-policy" ? config.questions : void 0,
    timeoutMs: config.timeoutMs
  }) };
}), createClaudeHookHandler = (loadConfiguration, acquireReviewer, loadAsks, control, loadHistory, checkHistory) => fn("ClaudeCode.handleHookEvent")(function* (raw2) {
  let event = decodeClaudeHookEvent(raw2);
  if (event === void 0 || event.hook_event_name === "PermissionRequest" && event.jevvy_reviewed === !0)
    return;
  let review = scoped(gen(function* () {
    let asks = event.hook_event_name === "PermissionRequest" ? yield* loadAsks(event.cwd) : [];
    if (asks === void 0)
      return;
    let loaded = yield* loadConfiguration().pipe(match2({
      onFailure: () => {
      },
      onSuccess: (loaded2) => loaded2
    }));
    if (loaded === void 0)
      return;
    let noteQuestions = loaded.kind === "configured" ? loaded.noteQuestions : void 0, noteFor = (outcome) => noteQuestions === void 0 ? void 0 : reviewNote(outcome, noteQuestions), eligibility = loaded.kind === "configured" && event.hook_event_name === "PermissionRequest" ? inspectAskEligibility(event.tool_input.command, asks, loaded.reviewAskPatterns) : "review";
    if (eligibility === "unreliable")
      return permissionReviewOutput(void 0, noteFor("unidentified"));
    let historyConfig = loaded.kind === "configured" ? loaded.history : void 0, observer = event.hook_event_name === "PermissionRequest" && historyConfig?.enabled === !0 && loadHistory !== void 0 ? yield* suspend(() => loadHistory(historyConfig)).pipe(catchCauseIf((cause) => !hasInterrupts(cause), () => undefined_)) : void 0, history = observer !== void 0 && historyConfig !== void 0 ? { observer, provider: historyConfig.provider } : void 0;
    if (eligibility === "host-ask")
      return event.hook_event_name === "PermissionRequest" && (yield* observeReview(event.tool_input.command, succeed3("explicit-ask"), history)), permissionReviewOutput(void 0, noteFor("explicit-ask"));
    let setup = loaded.kind === "unavailable" ? loaded : yield* acquireReviewer(loaded.configuration).pipe(match2({ onFailure: () => {
    }, onSuccess: (ready) => ready }));
    if (setup === void 0)
      return;
    if (event.hook_event_name === "SessionStart") {
      let historyProblem = historyConfig?.enabled === !0 && checkHistory !== void 0 ? yield* checkHistory(historyConfig) : void 0, messages = [setup.kind === "unavailable" ? setup.message : void 0, historyProblem].filter((message) => message !== void 0);
      return sessionStartOutput(messages.length === 0 ? void 0 : messages.join(`

`));
    }
    if (setup.kind === "unavailable")
      return;
    let result = yield* observeReview(event.tool_input.command, setup.reviewer.review({ action: "shell", resources: [event.tool_input.command] }), history);
    return permissionReviewOutput(result, noteFor(result));
  }));
  return event.hook_event_name === "PermissionRequest" && control !== void 0 ? yield* withReviewEnabled(control, "claude", review) : yield* review;
});

export {
  ExitCode,
  ProcessId,
  makeHandle,
  make9 as make,
  ChildProcessSpawner,
  display,
  make10 as make2,
  parseFdName,
  fdName,
  handleErrnoException,
  fromWritable,
  fromReadable,
  layer2 as layer,
  layer4 as layer2,
  layer6 as layer3,
  inactiveReason,
  createReviewControl,
  globalJevvyConfigPath,
  loadAskRules,
  loadClaudeConfiguration,
  findClaudeSetupProblem,
  acquireClaudeReviewer,
  createClaudeHookHandler
};
