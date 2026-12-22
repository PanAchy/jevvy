#!/usr/bin/env node
import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);
import {
  ChildProcessSpawner,
  ExitCode,
  ProcessId,
  acquireClaudeReviewer,
  createClaudeHookHandler,
  createReviewControl,
  display,
  fdName,
  fromReadable,
  fromWritable,
  globalJevvyConfigPath,
  handleErrnoException,
  layer,
  layer2,
  layer3,
  loadAskRules,
  loadClaudeConfiguration,
  make as make5,
  make2 as make6,
  makeHandle,
  parseFdName
} from "./claude-shared-74SCHAUK.js";
import {
  HistoryReply,
  WorkerError,
  WorkerReceiveError,
  WorkerSendError,
  WorkerSpawnError,
  preflightHistoryStore
} from "./claude-shared-HMKRDT2I.js";
import {
  FileSystem,
  Finite,
  HISTORY_BATCH_BYTES,
  HISTORY_BATCH_ROWS,
  HISTORY_QUEUE_BYTES,
  HISTORY_QUEUE_ROWS,
  Literal,
  Path,
  QuitError,
  Service,
  Stdio,
  Struct,
  TaggedError2 as TaggedError,
  Terminal,
  Tuple,
  Union,
  Unknown,
  _await,
  acquireRelease,
  addFinalizer,
  addFinalizer2,
  andThen,
  as,
  asVoid,
  badArgument,
  callback,
  catchCause,
  catchCauseIf,
  catchTag,
  catch_,
  close,
  decodeText,
  decodeUnknownResult,
  doneUnsafe,
  drain,
  effect,
  empty,
  endUnsafe,
  ensuring,
  eventBytes,
  fail2 as fail,
  fail3 as fail2,
  fail5 as fail3,
  fail6 as fail4,
  flatMap2 as flatMap,
  fn,
  fnUntraced,
  forEach,
  forever,
  forkChild,
  forkIn,
  forkScoped,
  fromUndefinedOr,
  gen,
  get2 as get,
  get5 as get2,
  getOrUndefined,
  hasInterrupts,
  ignore,
  interrupt2 as interrupt,
  interruptible,
  is,
  isDone,
  isDoneUnsafe,
  isFailure,
  isNone,
  isNotNull,
  isNotUndefined,
  isNullish,
  isRedacted,
  isSink,
  isSome,
  isStream,
  isSuccess,
  isUndefined,
  join,
  join2,
  make12 as make7,
  make13 as make8,
  make14 as make9,
  make2 as make,
  make3 as make2,
  make5 as make3,
  make7 as make4,
  makeUnsafe,
  makeUnsafe2,
  map2 as map,
  mapError,
  match,
  match2,
  merge2 as merge,
  mergeAll,
  mkString,
  none,
  offerUnsafe,
  option,
  pipeThroughChannel,
  poll,
  projectHistory,
  provide,
  provide3 as provide2,
  provideMerge,
  provideService,
  raceFirst,
  result,
  run,
  runPromise,
  runtime,
  scoped,
  scopedWith,
  set2 as set,
  sleep,
  sliding,
  some,
  succeed2 as succeed,
  succeed3 as succeed2,
  succeed4 as succeed3,
  succeed5 as succeed4,
  succeed6 as succeed5,
  suspend,
  suspend2,
  sync,
  take,
  tapError,
  timeoutOption,
  timeoutOrElse,
  toMillis,
  transduce,
  tryPromise,
  try_2 as try_,
  unbounded,
  undefined_,
  uninterruptible,
  uninterruptibleMask,
  unwrap,
  update,
  value,
  void_,
  void_2
} from "./claude-shared-HZS6XFYF.js";

// ../../node_modules/@effect/platform-node-shared/dist/NodeChildProcessSpawner.js
import * as NodeChildProcess from "node:child_process";
import { PassThrough } from "node:stream";

// ../../node_modules/@effect/platform-node-shared/dist/internal/nodeChildProcessSpawner.js
var buildSpawnOptions = (options, base, platform) => {
  let detached = options.detached ?? platform !== "win32";
  return {
    ...base,
    detached,
    shell: options.shell,
    windowsHide: options.windowsHide ?? !detached
  };
};

// ../../node_modules/@effect/platform-node-shared/dist/NodeChildProcessSpawner.js
var toError = (error) => error instanceof globalThis.Error ? error : new globalThis.Error(String(error)), toPlatformError = (method, error, command) => {
  let {
    commands
  } = flattenCommand(command), format = globalThis.process.platform === "win32" ? "windows" : "posix", commandStr = commands.map((cmd) => display([cmd.command, ...cmd.args], {
    format
  })).join(" | ");
  return handleErrnoException("ChildProcess", method)(error, [commandStr]);
}, unwrap2 = (value2) => isRedacted(value2) ? value(value2) : value2, findNulCharacter = (command) => {
  if (command.command.includes("\0")) return "The command contains a NUL character";
  let index = command.args.findIndex((arg) => unwrap2(arg).includes("\0"));
  if (index !== -1) return `Argument ${index + 1} contains a NUL character`;
  for (let [name, value2] of Object.entries(command.options.env ?? {}))
    if (value2 !== void 0 && unwrap2(value2).includes("\0"))
      return `The environment variable ${name} contains a NUL character`;
}, processGroupGraceMillis = 1e3, processGroupPollIntervalMillis = 10, handleInputErrors = (writable) => {
  let onError = () => {
  };
  writable.on("error", onError), writable.once("close", () => writable.off("error", onError));
}, hasExited = (childProcess) => childProcess.exitCode !== null || childProcess.signalCode !== null, ownsProcessGroup = (command, childProcess) => command.options.detached !== !1 || !hasExited(childProcess), isUnsignallableProcessGroup = (error) => error?.code === "EPERM", isProcessAlive = (command, childProcess) => {
  if (!hasExited(childProcess))
    return !0;
  if (globalThis.process.platform === "win32" || !ownsProcessGroup(command, childProcess))
    return !1;
  try {
    return globalThis.process.kill(-childProcess.pid, 0), !0;
  } catch (error) {
    return isUnsignallableProcessGroup(error);
  }
}, taskkill = (childProcess, onExit = () => {
}) => {
  if (hasExited(childProcess)) {
    onExit(null);
    return;
  }
  NodeChildProcess.execFile("taskkill", ["/pid", String(childProcess.pid), "/T", "/F"], {
    windowsHide: !0
  }, onExit);
}, make10 = /* @__PURE__ */ gen(function* () {
  let fs = yield* FileSystem, path = yield* Path, resolveWorkingDirectory = fnUntraced(function* (options) {
    if (!isUndefined(options.cwd))
      return yield* fs.access(options.cwd), path.resolve(options.cwd);
  }), resolveEnvironment = (options) => {
    if (options.env === void 0) return;
    let env = options.extendEnv === !0 ? {
      ...globalThis.process.env
    } : {};
    for (let [key, value2] of Object.entries(options.env))
      value2 === void 0 ? delete env[key] : env[key] = unwrap2(value2);
    return env;
  }, inputToStdioOption = (input) => isStream(input) ? "pipe" : input, outputToStdioOption = (input) => isSink(input) ? "pipe" : input, resolveStdinOption = (options) => {
    let defaultConfig = {
      stream: "pipe",
      encoding: "utf-8",
      endOnDone: !0
    };
    return isUndefined(options.stdin) ? defaultConfig : typeof options.stdin == "string" ? {
      ...defaultConfig,
      stream: options.stdin
    } : isStream(options.stdin) ? {
      ...defaultConfig,
      stream: options.stdin
    } : {
      stream: options.stdin.stream,
      encoding: options.stdin.encoding ?? defaultConfig.encoding,
      endOnDone: options.stdin.endOnDone ?? defaultConfig.endOnDone
    };
  }, resolveOutputOption = (options, streamName) => {
    let option2 = options[streamName];
    return isUndefined(option2) ? {
      stream: "pipe"
    } : typeof option2 == "string" ? {
      stream: option2
    } : isSink(option2) ? {
      stream: option2
    } : {
      stream: option2.stream
    };
  }, resolveAdditionalFds = (options) => {
    if (isUndefined(options.additionalFds))
      return [];
    let result2 = [];
    for (let [name, config] of Object.entries(options.additionalFds)) {
      let fd = parseFdName(name);
      isNotUndefined(fd) && result2.push({
        fd,
        config
      });
    }
    return result2.sort((a, b) => a.fd - b.fd);
  }, buildStdioArray = (stdinConfig, stdoutConfig, stderrConfig, additionalFds) => {
    let stdio = [inputToStdioOption(stdinConfig.stream), outputToStdioOption(stdoutConfig.stream), outputToStdioOption(stderrConfig.stream)];
    if (additionalFds.length === 0)
      return stdio;
    let maxFd = additionalFds.reduce((max, {
      fd
    }) => Math.max(max, fd), 2);
    for (let i = 3; i <= maxFd; i++)
      stdio[i] = "ignore";
    for (let {
      fd
    } of additionalFds)
      stdio[fd] = "pipe";
    return stdio;
  }, runInputStream = (stream, sink, inputFailure) => forkScoped(run(tapError(stream, (error) => fail(inputFailure, error)), sink)), setupAdditionalFds = fnUntraced(function* (command, childProcess, additionalFds, inputFailure) {
    if (additionalFds.length === 0)
      return {
        getInputFd: () => drain,
        getOutputFd: () => empty
      };
    let inputSinks = /* @__PURE__ */ new Map(), outputStreams = /* @__PURE__ */ new Map(), setupInput = (fd, nodeStream, stream) => suspend(() => {
      let sink = drain;
      return nodeStream && "write" in nodeStream && (handleInputErrors(nodeStream), sink = fromWritable({
        evaluate: () => nodeStream,
        onError: (error) => toPlatformError(`fromWritable(fd${fd})`, toError(error), command)
      })), stream ? map(runInputStream(stream, sink, inputFailure), () => {
        inputSinks.set(fd, sink);
      }) : (inputSinks.set(fd, sink), void_2);
    }), setupOutput = (fd, nodeStream, sink) => {
      let stream = empty;
      if (nodeStream && "read" in nodeStream) {
        let passThrough = new PassThrough(), error;
        passThrough.on("error", (cause) => {
          error ??= cause;
        }), nodeStream.on("error", (cause) => passThrough.destroy(cause)), nodeStream.pipe(passThrough);
        let onError = (cause) => toPlatformError(`fromReadable(fd${fd})`, toError(cause), command);
        stream = suspend2(() => error === void 0 ? fromReadable({
          evaluate: () => passThrough,
          onError
        }) : fail4(onError(error)));
      }
      sink && (stream = transduce(stream, sink)), outputStreams.set(fd, stream);
    };
    for (let {
      config,
      fd
    } of additionalFds) {
      let nodeStream = childProcess.stdio[fd];
      switch (config.type) {
        case "input": {
          yield* setupInput(fd, nodeStream, config.stream);
          break;
        }
        case "output": {
          setupOutput(fd, nodeStream, config.sink);
          break;
        }
        case "duplex": {
          nodeStream && "allowHalfOpen" in nodeStream && (nodeStream.allowHalfOpen = !0), setupOutput(fd, nodeStream, config.sink), yield* setupInput(fd, nodeStream, config.stream);
          break;
        }
      }
    }
    return {
      getInputFd: (fd) => inputSinks.get(fd) ?? drain,
      getOutputFd: (fd) => outputStreams.get(fd) ?? empty
    };
  }), setupChildStdin = (command, childProcess, config, inputFailure) => suspend(() => {
    let sink = drain;
    return isNotNull(childProcess.stdin) && (handleInputErrors(childProcess.stdin), sink = fromWritable({
      evaluate: () => childProcess.stdin,
      onError: (error) => toPlatformError("fromWritable(stdin)", toError(error), command),
      endOnDone: config.endOnDone,
      encoding: config.encoding
    })), isStream(config.stream) ? as(runInputStream(config.stream, sink, inputFailure), sink) : succeed4(sink);
  }), setupChildOutputStreams = (command, childProcess, stdoutConfig, stderrConfig) => {
    let stdout = childProcess.stdout ? (() => {
      let passThrough = new PassThrough();
      return childProcess.stdout.on("error", (error) => passThrough.destroy(error)), childProcess.stdout.pipe(passThrough), fromReadable({
        evaluate: () => passThrough,
        onError: (error) => toPlatformError("fromReadable(stdout)", toError(error), command)
      });
    })() : empty, stderr = childProcess.stderr ? (() => {
      let passThrough = new PassThrough();
      return childProcess.stderr.on("error", (error) => passThrough.destroy(error)), childProcess.stderr.pipe(passThrough), fromReadable({
        evaluate: () => passThrough,
        onError: (error) => toPlatformError("fromReadable(stderr)", toError(error), command)
      });
    })() : empty;
    isSink(stdoutConfig.stream) && (stdout = transduce(stdout, stdoutConfig.stream)), isSink(stderrConfig.stream) && (stderr = transduce(stderr, stderrConfig.stream));
    let all = merge(stdout, stderr);
    return {
      stdout,
      stderr,
      all
    };
  }, spawn2 = (command, spawnOptions) => callback((resume) => {
    let deferred = makeUnsafe(), handle = NodeChildProcess.spawn(command.command, command.args.map(unwrap2), spawnOptions);
    return handle.on("error", (error) => {
      command.args.some(isRedacted) && Object.assign(error, {
        spawnargs: [command.command, ...command.args.map((arg) => isRedacted(arg) ? "<redacted>" : arg)]
      }), resume(fail3(toPlatformError("spawn", error, command)));
    }), handle.on("exit", (...args) => {
      doneUnsafe(deferred, succeed3(args));
    }), handle.on("spawn", () => {
      resume(succeed4([handle, deferred]));
    }), sync(() => {
      handle.kill("SIGTERM");
    });
  }), killProcessGroup = (command, childProcess, signal) => globalThis.process.platform === "win32" ? callback((resume) => {
    taskkill(childProcess, (error) => {
      resume(error ? fail3(toPlatformError("kill", toError(error), command)) : void_2);
    });
  }) : try_({
    try: () => {
      globalThis.process.kill(-childProcess.pid, signal);
    },
    catch: (error) => toPlatformError("kill", toError(error), command)
  }), killProcessGroupOnExit = (childProcess, signal) => {
    if (globalThis.process.platform === "win32") {
      taskkill(childProcess);
      return;
    }
    try {
      globalThis.process.kill(-childProcess.pid, signal);
    } catch {
    }
  }, killProcess = (command, childProcess, signal) => suspend(() => {
    if (!childProcess.kill(signal)) {
      let error = new globalThis.Error("Failed to kill child process");
      return fail3(toPlatformError("kill", error, command));
    }
    return void_2;
  }), awaitProcessExit = (command, childProcess, timeoutMillis) => callback((resume) => {
    let deadline = Date.now() + timeoutMillis, timer, stop = () => {
      clearTimeout(timer), childProcess.removeListener("exit", poll2);
    }, poll2 = () => {
      if (clearTimeout(timer), Date.now() >= deadline || !isProcessAlive(command, childProcess)) {
        stop(), resume(void_2);
        return;
      }
      timer = setTimeout(poll2, processGroupPollIntervalMillis);
    };
    return childProcess.on("exit", poll2), poll2(), sync(stop);
  }), terminateProcessGroup = fnUntraced(function* (command, childProcess, exitSignal, options) {
    let signalGroup = (signal) => ownsProcessGroup(command, childProcess) ? killProcessGroup(command, childProcess, signal).pipe(catch_((error) => (
      // Only zombies remain in the exited leader's group, so nothing is left to signal.
      hasExited(childProcess) && isUnsignallableProcessGroup(error.cause) ? void_2 : killProcess(command, childProcess, signal)
    ))) : killProcess(command, childProcess, signal);
    yield* signalGroup(options?.killSignal ?? "SIGTERM"), isUndefined(options?.forceKillAfter) ? (yield* _await(exitSignal), yield* awaitProcessExit(command, childProcess, processGroupGraceMillis)) : (yield* awaitProcessExit(command, childProcess, toMillis(options.forceKillAfter)), isProcessAlive(command, childProcess) && (yield* signalGroup("SIGKILL"), yield* awaitProcessExit(command, childProcess, processGroupGraceMillis))), yield* _await(exitSignal);
  }), getSourceStream = (handle, from) => {
    let fromOption = from ?? "stdout";
    switch (fromOption) {
      case "stdout":
        return handle.stdout;
      case "stderr":
        return handle.stderr;
      case "all":
        return handle.all;
      default: {
        let fd = parseFdName(fromOption);
        return isNotUndefined(fd) ? handle.getOutputFd(fd) : handle.stdout;
      }
    }
  }, spawnCommand = fnUntraced(function* (cmd) {
    switch (cmd._tag) {
      case "StandardCommand": {
        if (cmd.options.shell !== void 0 && cmd.options.shell !== !1 && cmd.args.length > 0)
          return yield* fail3(badArgument({
            module: "ChildProcess",
            method: "spawn",
            description: "The shell option cannot be combined with arguments; pass the whole script as the command"
          }));
        let nulCharacter = findNulCharacter(cmd);
        if (nulCharacter !== void 0)
          return yield* fail3(badArgument({
            module: "ChildProcess",
            method: "spawn",
            description: nulCharacter
          }));
        let stdinConfig = resolveStdinOption(cmd.options), stdoutConfig = resolveOutputOption(cmd.options, "stdout"), stderrConfig = resolveOutputOption(cmd.options, "stderr"), resolvedAdditionalFds = resolveAdditionalFds(cmd.options), isReferenced = !0, cwd = yield* resolveWorkingDirectory(cmd.options), env = resolveEnvironment(cmd.options), stdio = buildStdioArray(stdinConfig, stdoutConfig, stderrConfig, resolvedAdditionalFds), [childProcess, exitSignal] = yield* acquireRelease(spawn2(cmd, buildSpawnOptions(cmd.options, {
          cwd,
          env,
          stdio
        }, process.platform)), fnUntraced(function* ([childProcess2, exitSignal2]) {
          if (yield* isDone(exitSignal2)) {
            let [code] = yield* _await(exitSignal2);
            code !== 0 && isNotNull(code) ? yield* ignore(terminateProcessGroup(cmd, childProcess2, exitSignal2, cmd.options)) : isReferenced && process.platform !== "win32" && cmd.options.detached !== !1 && (yield* ignore(terminateProcessGroup(cmd, childProcess2, exitSignal2, cmd.options)));
            return;
          }
          isReferenced && (yield* ignore(terminateProcessGroup(cmd, childProcess2, exitSignal2, cmd.options)));
        })), pid = ProcessId(childProcess.pid);
        cmd.options.detached !== !1 && childProcess.on("exit", (code) => {
          code !== 0 && isNotNull(code) && killProcessGroupOnExit(childProcess, cmd.options.killSignal ?? "SIGTERM");
        });
        let reref = sync(() => {
          isReferenced || (childProcess.ref(), isReferenced = !0);
        }), unref = sync(() => (isReferenced && (childProcess.unref(), isReferenced = !1), reref)), inputFailure = makeUnsafe(), stdin = yield* setupChildStdin(cmd, childProcess, stdinConfig, inputFailure), {
          all,
          stderr,
          stdout
        } = setupChildOutputStreams(cmd, childProcess, stdoutConfig, stderrConfig), {
          getInputFd,
          getOutputFd
        } = yield* setupAdditionalFds(cmd, childProcess, resolvedAdditionalFds, inputFailure), isRunning = map(isDone(exitSignal), (done) => !done), exitCode = flatMap(raceFirst(_await(exitSignal), _await(inputFailure)), ([code, signal]) => {
          if (isDoneUnsafe(inputFailure))
            return _await(inputFailure);
          if (isNotNull(code))
            return succeed4(ExitCode(code));
          let error = new globalThis.Error(`Process interrupted due to receipt of signal: '${signal}'`);
          return fail3(toPlatformError("exitCode", error, cmd));
        });
        return makeHandle({
          pid,
          exitCode,
          isRunning,
          kill: (options) => terminateProcessGroup(cmd, childProcess, exitSignal, options),
          stdin,
          stdout,
          stderr,
          all,
          getInputFd,
          getOutputFd,
          unref
        });
      }
      case "PipedCommand": {
        let {
          commands,
          pipeOptions
        } = flattenCommand(cmd), [root, ...pipeline] = commands, handles = [yield* spawnCommand(root)];
        for (let i = 0; i < pipeline.length; i++) {
          let command = pipeline[i], options = pipeOptions[i] ?? {}, stdinConfig = resolveStdinOption(command.options), sourceStream = unwrap(succeed4(getSourceStream(handles[handles.length - 1], options.from))), toOption = options.to ?? "stdin";
          if (toOption === "stdin")
            handles.push(yield* spawnCommand(make6(command.command, command.args, {
              ...command.options,
              stdin: {
                ...stdinConfig,
                stream: sourceStream
              }
            })));
          else {
            let fd = parseFdName(toOption);
            if (isNotUndefined(fd)) {
              let fdName2 = fdName(fd), existingFds = command.options.additionalFds ?? {}, existingFd = existingFds[fdName2], fdConfig = existingFd?.type === "duplex" ? {
                ...existingFd,
                stream: sourceStream
              } : {
                type: "input",
                stream: sourceStream
              };
              handles.push(yield* spawnCommand(make6(command.command, command.args, {
                ...command.options,
                additionalFds: {
                  ...existingFds,
                  [fdName2]: fdConfig
                }
              })));
            } else
              handles.push(yield* spawnCommand(make6(command.command, command.args, {
                ...command.options,
                stdin: {
                  ...stdinConfig,
                  stream: sourceStream
                }
              })));
          }
        }
        let handle = handles[handles.length - 1], kill = (options) => forEach([...handles].reverse(), (handle2) => ignore(handle2.kill(options)), {
          discard: !0
        }), unref = gen(function* () {
          let rerefs = [];
          for (let handle2 of handles)
            rerefs.push(yield* handle2.unref);
          return forEach([...rerefs].reverse(), (reref) => reref, {
            discard: !0
          });
        });
        return makeHandle({
          pid: handle.pid,
          exitCode: handle.exitCode,
          isRunning: handle.isRunning,
          kill,
          stdin: handles[0].stdin,
          stdout: handle.stdout,
          stderr: handle.stderr,
          all: handle.all,
          getInputFd: handle.getInputFd,
          getOutputFd: handle.getOutputFd,
          unref
        });
      }
    }
  });
  return make5(spawnCommand);
}), layer4 = /* @__PURE__ */ effect(ChildProcessSpawner, make10), flattenCommand = (command) => {
  let commands = [], pipeOptions = [], flatten = (cmd) => {
    switch (cmd._tag) {
      case "StandardCommand": {
        commands.push(cmd);
        break;
      }
      case "PipedCommand": {
        flatten(cmd.left), pipeOptions.push(cmd.options), flatten(cmd.right);
        break;
      }
    }
  };
  if (flatten(command), commands.length === 0)
    throw new Error("flattenCommand produced empty commands array");
  let [first, ...rest] = commands;
  return {
    commands: [first, ...rest],
    pipeOptions
  };
};

// ../../node_modules/@effect/platform-node-shared/dist/NodeTerminal.js
import * as readline from "node:readline";
var make11 = /* @__PURE__ */ fnUntraced(function* (shouldQuit = defaultShouldQuit) {
  let stdin = process.stdin, stdout = process.stdout, lines = yield* make3(), inputEnded = stdin.readableEnded, readlineActive = !1, onStdinEnd = () => {
    inputEnded = !0, readlineActive || endUnsafe(lines);
  };
  stdin.once("end", onStdinEnd), yield* addFinalizer2(() => sync(() => stdin.off("end", onStdinEnd)));
  let rlRef = yield* make4({
    acquire: acquireRelease(sync(() => {
      let rl = readline.createInterface({
        input: stdin,
        escapeCodeTimeout: 50
      }), onLine = (line) => offerUnsafe(lines, line), onClose = () => {
        readlineActive = !1, endUnsafe(lines);
      };
      return readlineActive = !0, readline.emitKeypressEvents(stdin, rl), rl.on("line", onLine), rl.once("close", onClose), {
        rl,
        onClose,
        onLine
      };
    }), ({
      rl,
      onClose,
      onLine
    }) => sync(() => {
      readlineActive = !1, rl.off("line", onLine), rl.off("close", onClose), rl.close(), inputEnded && endUnsafe(lines);
    })),
    idleTimeToLive: "10 millis"
  }), setRawMode = (enabled) => sync(() => {
    stdin.isTTY && stdin.setRawMode(enabled);
  }), rawModeRef = yield* make4({
    acquire: acquireRelease(setRawMode(!0), () => setRawMode(!1)),
    idleTimeToLive: "10 millis"
  }), columns = sync(() => stdout.columns ?? 0), rows = sync(() => stdout.rows ?? 0), size = gen(function* () {
    let queue = yield* sliding(1), onResize = () => offerUnsafe(queue, {
      columns: stdout.columns ?? 0,
      rows: stdout.rows ?? 0
    });
    return yield* addFinalizer2(() => sync(() => {
      stdout.off("resize", onResize), endUnsafe(queue);
    })), stdout.on("resize", onResize), onResize(), queue;
  }), readInput = gen(function* () {
    let queue = yield* make3(), handleKeypress = (s, k) => {
      let userInput = {
        input: fromUndefinedOr(s),
        key: {
          name: k.name ?? "",
          ctrl: !!k.ctrl,
          meta: !!k.meta,
          shift: !!k.shift
        }
      };
      offerUnsafe(queue, userInput), shouldQuit(userInput) && endUnsafe(queue);
    }, keepAlive = setInterval(() => {
    }, 2147483647), handleEnd = () => {
      clearInterval(keepAlive), endUnsafe(queue);
    };
    return yield* addFinalizer2(() => sync(() => {
      clearInterval(keepAlive), stdin.off("keypress", handleKeypress), stdin.off("end", handleEnd);
    })), stdin.on("keypress", handleKeypress), inputEnded ? handleEnd() : (yield* get(rlRef), yield* get(rawModeRef), stdin.once("end", handleEnd)), queue;
  }), readLine = suspend(() => poll(lines).pipe(flatMap(match({
    onNone: () => scoped(andThen(get(rlRef), take(lines))),
    onSome: succeed4
  })), mapError(() => new QuitError({}))));
  return make7({
    columns,
    rows,
    size,
    readInput,
    readLine,
    display: (prompt) => uninterruptible(callback((resume) => {
      stdout.write(prompt, (err) => isNullish(err) ? resume(void_2) : resume(fail3(badArgument({
        module: "Terminal",
        method: "display",
        description: "Failed to write prompt to stdout",
        cause: err
      }))));
    }))
  });
}), layer5 = /* @__PURE__ */ effect(Terminal, /* @__PURE__ */ make11(defaultShouldQuit));
function defaultShouldQuit(input) {
  let key = input.key;
  return key.name === "escape" || key.ctrl && (key.name === "c" || key.name === "d");
}

// ../../node_modules/@effect/platform-node/dist/NodeTerminal.js
var layer6 = layer5;

// ../../node_modules/@effect/platform-node/dist/NodeServices.js
var layer7 = /* @__PURE__ */ provideMerge(layer4, /* @__PURE__ */ mergeAll(layer, layer2, layer3, layer6));

// dist/history/observer.js
import { randomUUID } from "node:crypto";

// ../../node_modules/xstate/dist/createActor-810efa07.esm.js
var isDevelopment = !1;
function xstateError(code, ...values) {
  return `XState error E${code}${values.length ? ` (${values.map((value2) => typeof value2 == "string" ? JSON.stringify(value2) : String(value2)).join(", ")})` : ""}. See https://github.com/statelyai/xstate/blob/next/docs/errors.md#e${code}`;
}
var REMOVED_ROOT_KEY_NAMES = ["types", "tsTypes", "schema", "internalEvents", "services", "devTools"], TRANSITION_KEYS = ["onDone", "onError", "onTimeout", "always"], INVOKE_TRANSITION_KEYS = ["onDone", "onError", "onSnapshot", "onTimeout"], SUFFIXED_LIFECYCLE = /^xstate\.(done\.actor|error\.actor|snapshot|done\.state|after)\.(.+)$/;
function checkLifecycleEventKey(eventType, stateId) {
  let match3 = SUFFIXED_LIFECYCLE.exec(eventType);
  if (!(!match3 || match3[2] === "*" || match3[1] === "snapshot" && (match3[2] === "actor" || match3[2] === "actor.*")))
    throw new Error(xstateError(3, eventType, stateId));
}
function checkTransitions(transitions, name, stateId) {
  if (transitions) {
    for (let t of Array.isArray(transitions) ? transitions : [transitions])
      if (!(!t || typeof t != "object")) {
        if (t.cond !== void 0)
          throw new Error(xstateError(4, name, stateId, "cond"));
        if (t.guard !== void 0)
          throw new Error(xstateError(4, name, stateId, "guard"));
        if (t.actions !== void 0)
          throw new Error(xstateError(4, name, stateId, "actions"));
      }
  }
}
function checkInitialTransition(initial, stateId) {
  if (!(!initial || typeof initial != "object")) {
    if (initial.cond !== void 0)
      throw new Error(xstateError(5, stateId, "cond"));
    if (initial.guard !== void 0)
      throw new Error(xstateError(5, stateId, "guard"));
    if (initial.actions !== void 0)
      throw new Error(xstateError(5, stateId, "actions"));
  }
}
function checkStateNode(node, stateId) {
  if (checkInitialTransition(node.initial, stateId), node.activities !== void 0)
    throw new Error(xstateError(6, stateId));
  for (let key of ["entry", "exit"]) {
    let action = node[key];
    if (action !== void 0 && typeof action != "function")
      throw new Error(xstateError(7, stateId, key));
  }
  if (node.on)
    for (let eventType of Object.keys(node.on))
      checkLifecycleEventKey(eventType, stateId), checkTransitions(node.on[eventType], eventType, stateId);
  if (node.after)
    for (let delay of Object.keys(node.after))
      checkTransitions(node.after[delay], `after.${delay}`, stateId);
  for (let key of TRANSITION_KEYS)
    checkTransitions(node[key], key, stateId);
  if (node.invoke) {
    for (let invoke of Array.isArray(node.invoke) ? node.invoke : [node.invoke])
      if (!(!invoke || typeof invoke != "object"))
        for (let key of INVOKE_TRANSITION_KEYS)
          checkTransitions(invoke[key], `invoke.${key}`, stateId);
  }
  if (node.states)
    for (let key of Object.keys(node.states)) {
      let child = node.states[key];
      child && typeof child == "object" && checkStateNode(child, child.id ?? (stateId ? `${stateId}.${key}` : key));
    }
}
function diagnoseAuthorConfig(config) {
  if (!(!config || typeof config != "object")) {
    for (let key of REMOVED_ROOT_KEY_NAMES)
      if (config[key] !== void 0)
        throw new Error(xstateError(1, key));
    checkStateNode(config, config.id ?? "");
  }
}
function diagnoseSetupConfig(config) {
  if (!(!config || typeof config != "object") && config.internalEvents !== void 0)
    throw new Error(xstateError(2));
}
var ACTOR_OPTIONS = /* @__PURE__ */ new Set(["clock", "logger", "syncSnapshot", "id", "registryKey", "input", "simulate", "src", "inspect", "onRejectedEvent", "onUnhandledEvent", "_systemRef", "_sessionId", "_inert", "_restore"]);
function diagnoseActorOptions(options) {
  if (!(!options || typeof options != "object")) {
    for (let key of Object.keys(options))
      if (!ACTOR_OPTIONS.has(key))
        throw new Error(xstateError(8, key));
  }
}
var STATE_DELIMITER = ".", TARGETLESS_KEY = "", NULL_EVENT = "", STATE_IDENTIFIER = "#", WILDCARD = "*", XSTATE_INIT = "xstate.init", XSTATE_START = "@xstate.start", XSTATE_SPAWN = "@xstate.spawn", XSTATE_STOP = "xstate.stop";
var XSTATE_TERMINATE = "@xstate.terminate", XSTATE_TIMER = "xstate.timer", XSTATE_LOGIC_EFFECT_RESOLVE = "xstate.logic.effect.resolve", XSTATE_LOGIC_EFFECT_REJECT = "xstate.logic.effect.reject", XSTATE_LOGIC_EFFECT_START = "xstate.logic.effect.start", emptySubscription = {
  unsubscribe() {
  }
};
function isRemoteActorRef(actorRef) {
  return actorRef._remote === !0;
}
function isSerializedActorRef(target) {
  if (typeof target != "object" || target === null || Array.isArray(target) || typeof target["@actor"] != "string")
    return !1;
  for (let key in target)
    if (key !== "@actor" && key !== "incarnation")
      return !1;
  let incarnation = target.incarnation;
  return incarnation === void 0 || typeof incarnation == "string";
}
function getAddressId(address) {
  let segment = address.slice(address.lastIndexOf("/") + 1);
  return segment.includes("%") ? segment.replaceAll("%2F", "/").replaceAll("%25", "%") : segment;
}
function createMissingAddressError(target) {
  return new Error(xstateError(50, ...target.incarnation === void 0 ? [target["@actor"]] : [target["@actor"], target.incarnation]));
}
function resolveSerializedActorRef(system, target) {
  let live = system._getByAddress?.(target["@actor"]);
  return live && (target.incarnation === void 0 || live.sessionId === target.incarnation) ? live : void 0;
}
var remoteSnapshot = Object.freeze({
  status: "active",
  output: void 0,
  error: void 0
});
function createInertActorRef(options) {
  let {
    id,
    address
  } = options, handle = {
    ref: void 0,
    id,
    address,
    src: options.src,
    sessionId: void 0,
    send() {
    },
    getSnapshot() {
      return remoteSnapshot;
    },
    subscribe() {
      return emptySubscription;
    },
    on() {
      return emptySubscription;
    },
    toJSON() {
      if (address === void 0)
        throw new Error(xstateError(51, id));
      return {
        "@actor": address
      };
    }
  }, ref = handle;
  return handle.ref = ref, ref;
}
var lifecycleDeliveries = /* @__PURE__ */ new WeakMap();
function relayChildLifecycleEvent(source, target, event) {
  return lifecycleDeliveries.set(Object.freeze(event), {
    source,
    target
  }), source.system._relay(source, target, event);
}
function publishEmittedEvent(source, event, runtime2) {
  return source.system._notifyEmitted(source, event), runtime2.emitEvent(source, event);
}
function getStepEffect(actor, key) {
  let effects = actor.getSnapshot().effects;
  return effects && Object.prototype.hasOwnProperty.call(effects, key) ? effects[key] : void 0;
}
var pendingSteps = /* @__PURE__ */ new WeakMap();
async function runStep(actor, key, exec, sendSelf = (event) => void actor.system.sendEvent(actor, actor, event)) {
  let effect2 = getStepEffect(actor, key);
  if (effect2?.status === "done")
    return effect2.output;
  if (effect2?.status === "error")
    throw effect2.error;
  let running = pendingSteps.get(actor)?.get(key);
  if (running)
    return running;
  if (actor.getSnapshot().status !== "active")
    throw new Error(xstateError(72, key));
  let resolve, reject2, promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise, reject2 = rejectPromise;
  }), steps = pendingSteps.get(actor);
  steps || (steps = /* @__PURE__ */ new Map(), pendingSteps.set(actor, steps)), steps.set(key, promise);
  let subscription, cleanup = () => {
    subscription?.unsubscribe(), steps.delete(key), steps.size || pendingSteps.delete(actor);
  };
  return promise.then(cleanup, cleanup), subscription = actor.subscribe({
    error: reject2,
    complete: () => reject2(new Error(xstateError(72, key)))
  }), (async () => {
    try {
      sendSelf({
        type: XSTATE_LOGIC_EFFECT_START,
        key
      });
      let output = await exec();
      actor.getSnapshot().status === "active" && (sendSelf({
        type: XSTATE_LOGIC_EFFECT_RESOLVE,
        key,
        output
      }), resolve(output));
    } catch (error) {
      actor.getSnapshot().status === "active" && sendSelf({
        type: XSTATE_LOGIC_EFFECT_REJECT,
        key,
        error
      }), reject2(error);
    }
  })().catch(reject2), promise;
}
function deliverEvent(source, target, event) {
  if (isSerializedActorRef(target)) {
    let serialized = target, system = source?.system, live = system && resolveSerializedActorRef(system, serialized);
    if (!live) {
      let error = createMissingAddressError(serialized);
      if (!system)
        throw error;
      system.deadLetter(source, void 0, event, "missingTarget", {
        targetId: getAddressId(serialized["@actor"]),
        error
      });
      return;
    }
    target = live;
  }
  if (rejectUndeliverableEvent(source, target, event, !0))
    return;
  target._send(event, source);
}
function getEventBoundaryError(source, target, event, directDelivery) {
  switch (event.type) {
    case "xstate.done.actor":
    case "xstate.error.actor":
    case "xstate.snapshot.actor": {
      let origin = lifecycleDeliveries.get(event);
      if (origin && origin.source === source && origin.target === target) {
        directDelivery && lifecycleDeliveries.delete(event);
        return;
      }
      return directDelivery && source && isRemoteActorRef(source) && source._parent === target && source.id === event.actorId && typeof event.sessionId == "string" && (source.sessionId === void 0 || source.sessionId === event.sessionId) && target.getSnapshot().children?.[source.id] === source ? void 0 : lifecycleOriginError(event.type, target.id);
    }
    case "xstate.done.state":
    case "xstate.error.execution":
      return lifecycleOriginError(event.type, target.id);
  }
  if (source !== target && target.logic?.isInternalEventType?.(event.type))
    return new Error(xstateError(73, event.type, target.id));
}
function lifecycleOriginError(eventType, targetId) {
  return new Error(xstateError(80, eventType, targetId));
}
function rejectUndeliverableEvent(source, target, event, directDelivery = !1) {
  let error = getEventBoundaryError(source, target, event, directDelivery);
  return error ? (target.system.deadLetter(source, target, event, "internalEvent", {
    error
  }), !0) : !1;
}
function terminateActor(actor, termination) {
  actor._terminate(termination);
}
function stopActor(actor) {
  actor._stop();
}
var Mailbox = class {
  constructor(_process) {
    this._process = _process, this._active = !1, this._current = null, this._last = null;
  }
  start() {
    this._active = !0, this.flush();
  }
  clear() {
    this._current && (this._current.next = null, this._last = this._current);
  }
  enqueue(event) {
    let enqueued = {
      value: event,
      next: null
    };
    if (this._current) {
      this._last.next = enqueued, this._last = enqueued;
      return;
    }
    this._current = enqueued, this._last = enqueued, this._active && this.flush();
  }
  flush() {
    for (; this._current; ) {
      let consumed = this._current;
      this._process(consumed.value), this._current = consumed.next;
    }
    this._last = null;
  }
}, starts = /* @__PURE__ */ new WeakMap();
function getTimerStart(timer) {
  return starts.get(timer) ?? timer.scheduledAt;
}
function getBuiltInTimerIdentity(event) {
  let {
    stateId,
    delay,
    actorId
  } = event;
  switch (event.type) {
    case "xstate.after":
      return {
        type: event.type,
        delay,
        stateId
      };
    case "xstate.timeout.state":
      return {
        type: event.type,
        stateId
      };
    case "xstate.timeout.actor":
      return {
        type: event.type,
        actorId
      };
  }
}
function getTimerKey(timer) {
  return timer.id !== void 0 ? {
    id: timer.id
  } : timer.seq !== void 0 ? {
    seq: timer.seq
  } : {
    event: getBuiltInTimerIdentity(timer.event) ?? timer.event
  };
}
function readTimerKey(input) {
  let value2 = input;
  if (typeof value2.id == "string")
    return {
      id: value2.id
    };
  if (typeof value2.seq == "number")
    return {
      seq: value2.seq
    };
  if (value2.event && typeof value2.event == "object" && typeof value2.event.type == "string")
    return {
      event: value2.event
    };
}
function matchesTimerKey(timer, key) {
  if ("id" in key)
    return timer.id === key.id;
  if (timer.id !== void 0)
    return !1;
  if ("seq" in key)
    return timer.seq === key.seq;
  if (timer.seq !== void 0)
    return !1;
  let event = timer.event, pattern = key.event;
  for (let field in pattern)
    if (event[field] !== pattern[field])
      return !1;
  return !0;
}
function serializeTimerKey(key) {
  return "id" in key ? JSON.stringify(["id", key.id]) : "seq" in key ? JSON.stringify(["seq", key.seq]) : JSON.stringify(["event", getBuiltInTimerIdentity(key.event) ?? key.event]);
}
function getScheduledTimerKey(actor, key) {
  return `${actor.sessionId}|${serializeTimerKey(key)}`;
}
function isReason(value2) {
  return !!value2 && typeof value2 == "object" && "type" in value2 && typeof value2.type == "string";
}
function reject(reasons) {
  if (!Array.isArray(reasons))
    throw new Error("reject(...) requires a nonempty array of rejection objects with a string type.");
  let parsed = [];
  for (let reason of reasons) {
    if (!isReason(reason)) throw new Error("reject(...) requires a nonempty array of rejection objects with a string type.");
    parsed.push(reason);
  }
  let [first, ...rest] = parsed;
  if (!first) throw new Error("reject(...) requires a nonempty array of rejection objects with a string type.");
  return {
    reject: [first, ...rest]
  };
}
function isRejection(value2) {
  return !!value2 && typeof value2 == "object" && "reject" in value2;
}
function assertRejectionResult(value2, schemas) {
  if (reject(value2.reject), ["target", "context", "input", "reenter"].some((key) => key in value2))
    throw new Error("A rejection cannot include a target, context, input, or reenter.");
  if (schemas)
    for (let reason of value2.reject) {
      let schema = schemas[reason.type];
      if (!schema) throw new Error(`Unknown rejection type "${reason.type}".`);
      let {
        type: _type,
        ...payload
      } = reason, result2 = schema["~standard"].validate(payload);
      if ("then" in result2)
        throw Promise.resolve(result2).catch(() => {
        }), new Error("Rejection schemas must be synchronous.");
      if (result2.issues) throw new Error(`Invalid rejection "${reason.type}": ${result2.issues.map((issue) => issue.message).join(", ")}`);
    }
}
function createAfterEvent(delayRef, id) {
  return {
    type: "xstate.after",
    delay: delayRef,
    stateId: id
  };
}
function createTimeoutEvent(id) {
  return {
    type: "xstate.timeout.state",
    stateId: id
  };
}
function createInvokeTimeoutEvent(invokeId, sessionId) {
  return {
    type: "xstate.timeout.actor",
    actorId: invokeId,
    sessionId
  };
}
function createDoneStateEvent(id, output) {
  return {
    type: "xstate.done.state",
    stateId: id,
    output
  };
}
function createDoneActorEvent(invokeId, output, sessionId) {
  return {
    type: "xstate.done.actor",
    output,
    actorId: invokeId,
    sessionId
  };
}
function createErrorActorEvent(id, error, sessionId) {
  return {
    type: "xstate.error.actor",
    error,
    actorId: id,
    sessionId
  };
}
function createErrorPlatformEvent(kind, error) {
  return {
    type: `xstate.error.${kind}`,
    error
  };
}
function createInitEvent(input) {
  return {
    type: XSTATE_INIT,
    input
  };
}
function matchesState(parentStateId, childStateId) {
  let parentStateValue = toStateValue(parentStateId), childStateValue = toStateValue(childStateId);
  return typeof childStateValue == "string" ? typeof parentStateValue == "string" ? childStateValue === parentStateValue : !1 : typeof parentStateValue == "string" ? parentStateValue in childStateValue : Object.keys(parentStateValue).every((key) => key in childStateValue ? matchesState(parentStateValue[key], childStateValue[key]) : !1);
}
function hasUnescapedDot(key) {
  for (let i = 0; i < key.length; i++)
    if (key[i] === "\\")
      i++;
    else if (key[i] === ".")
      return !0;
  return !1;
}
function toStatePath(stateId) {
  if (isArray(stateId))
    return stateId;
  let result2 = [], segment = "";
  for (let i = 0; i < stateId.length; i++) {
    switch (stateId.charCodeAt(i)) {
      // \
      case 92:
        segment += stateId[i + 1] === "." ? "\\." : stateId[i + 1], i++;
        continue;
      // .
      case 46:
        result2.push(segment), segment = "";
        continue;
    }
    segment += stateId[i];
  }
  return result2.push(segment), result2;
}
function toStateValue(stateValue) {
  if (isMachineSnapshot(stateValue))
    return stateValue.value;
  if (typeof stateValue != "string")
    return stateValue;
  let statePath = toStatePath(stateValue);
  return pathToStateValue(statePath);
}
function pathToStateValue(statePath) {
  if (statePath.length === 1)
    return statePath[0];
  let value2 = {}, marker = value2;
  for (let i = 0; i < statePath.length - 1; i++)
    if (i === statePath.length - 2)
      marker[statePath[i]] = statePath[i + 1];
    else {
      let previous = marker;
      marker = {}, previous[statePath[i]] = marker;
    }
  return value2;
}
function mapValues(collection, iteratee) {
  let result2 = {}, collectionKeys = Object.keys(collection);
  for (let i = 0; i < collectionKeys.length; i++) {
    let key = collectionKeys[i], value2 = iteratee(collection[key], key, collection, i);
    key === "__proto__" ? Object.defineProperty(result2, key, {
      value: value2,
      enumerable: !0,
      configurable: !0,
      writable: !0
    }) : result2[key] = value2;
  }
  return result2;
}
function toArrayStrict(value2) {
  return isArray(value2) ? value2 : [value2];
}
function toArray(value2) {
  return value2 === void 0 ? [] : toArrayStrict(value2);
}
function resolveOutput(mapper, context, event, self, input) {
  if (typeof mapper == "function") {
    let outputMapper = mapper, args = {
      context,
      event,
      output: getEventOutput(event),
      self,
      input
    };
    return outputMapper(args);
  }
  return mapper;
}
function getEventOutput(event) {
  if (isDoneEvent(event))
    return event.output;
}
function isDoneEvent(event) {
  return event.type === "xstate.done.actor" || event.type === "xstate.done.state";
}
function isArray(value2) {
  return Array.isArray(value2);
}
function isErrorEvent(event) {
  return event.type.startsWith("xstate.error.");
}
function toTransitionConfigArray(configLike, name, stateId) {
  return toArrayStrict(configLike).map((transitionLike) => {
    let value2 = transitionLike;
    if (typeof value2 == "string")
      throw new Error(xstateError(38, name, stateId, value2));
    return typeof transitionLike > "u" ? {
      target: void 0
    } : typeof transitionLike == "function" ? {
      to: transitionLike
    } : transitionLike;
  });
}
function normalizeTarget(target) {
  if (!(target === void 0 || target === TARGETLESS_KEY))
    return toArray(target);
}
function toObserver(nextHandler, errorHandler, completionHandler) {
  let isObserver = typeof nextHandler == "object", self = isObserver ? nextHandler : void 0;
  return {
    next: (isObserver ? nextHandler.next : nextHandler)?.bind(self),
    error: (isObserver ? nextHandler.error : errorHandler)?.bind(self),
    complete: (isObserver ? nextHandler.complete : completionHandler)?.bind(self),
    ...isObserver && nextHandler.passive ? {
      passive: !0
    } : {}
  };
}
function describeMachine(id) {
  return id ? `machine '${id}'` : "the machine";
}
function createInvokeId(stateNodeId, index) {
  return `${stateNodeId}:${index}`;
}
function isActorRefLike(value2) {
  return "sessionId" in value2 && "send" in value2 && "ref" in value2;
}
function matchesEvent(event, pattern) {
  return Object.entries(pattern).every(([key, value2]) => Object.is(event[key], value2));
}
function matchesEventDescriptor(eventType, descriptor) {
  if (descriptor === eventType || descriptor === WILDCARD)
    return !0;
  if (!descriptor.endsWith(".*"))
    return !1;
  let partialEventTokens = descriptor.split("."), eventTokens = eventType.split(".");
  for (let tokenIndex = 0; tokenIndex < partialEventTokens.length; tokenIndex++) {
    let partialEventToken = partialEventTokens[tokenIndex], eventToken = eventTokens[tokenIndex];
    if (partialEventToken === "*")
      return tokenIndex === partialEventTokens.length - 1;
    if (partialEventToken !== eventToken)
      return !1;
  }
  return !0;
}
function assertSendToEvent(event) {
  if (typeof event == "string")
    throw new Error(xstateError(70, event));
}
var builtInActions = {
  // Actor refs are created while resolving the next snapshot. Starting is a
  // separate deferred effect so the returned list remains execution-complete.
  "@xstate.spawn": (actor) => actor.system.spawnActor(actor._parent, actor),
  "@xstate.start": (actor) => actor.system.startActor(actor),
  "@xstate.raise": (actorScope, event, options) => actorScope.system.scheduleTimer(actorScope.self, getTimerKey({
    id: options.id,
    seq: options.seq,
    event
  }), options?.delay ?? 0),
  "@xstate.sendTo": (actorScope, actor, event, options) => (assertSendToEvent(event), options?.delay !== void 0 ? actorScope.system.scheduleTimer(actorScope.self, getTimerKey({
    id: options.id,
    seq: options.seq,
    event
  }), options?.delay ?? 0) : actorScope.system._relay(actorScope.self, actor, event)),
  "@xstate.cancel": (actorScope, key) => actorScope.system.cancelTimer(actorScope.self, key),
  "@xstate.stop": (actorScope, actor) => actorScope.system.stopActor(actor),
  "@xstate.terminate": (actor, termination) => actor.system.terminateActor(actor, termination)
}, sourceKeyCaches = /* @__PURE__ */ new WeakMap();
function resolveRegisteredActorSource(actors, logic) {
  let cache2 = sourceKeyCaches.get(actors);
  if (!cache2) {
    cache2 = /* @__PURE__ */ new Map();
    for (let key of Object.keys(actors)) {
      let registeredLogic = actors[key];
      cache2.has(registeredLogic) || cache2.set(registeredLogic, key);
    }
    sourceKeyCaches.set(actors, cache2);
  }
  return cache2.get(logic);
}
var systemLogicMetadata = Symbol("xstate.systemLogicMetadata"), subscriptions = /* @__PURE__ */ new WeakMap(), XSTATE_ATTACHED_FORWARD = "xstate.attached.forward";
function createAttachedLogic(attach, id) {
  let initialTransition2 = (input, _) => [{
    status: "active",
    output: void 0,
    error: void 0,
    input
  }, []], logic = {
    id,
    start: (state, {
      self,
      system
    }) => {
      let target = state.input.actor;
      if (!target || target.getSnapshot().status === "stopped")
        return;
      let subscription = attach(state.input, {
        self,
        system
      });
      if (!subscription)
        return;
      let parentSubscription, torndown = !1, teardown = () => {
        torndown || (torndown = !0, subscription.unsubscribe(), parentSubscription?.unsubscribe());
      }, parent = self._parent;
      parent && (parentSubscription = parent.subscribe({
        complete: teardown,
        error: teardown
      })), subscriptions.set(self, {
        unsubscribe: teardown
      });
    },
    transition: (state, event, scope) => {
      let self = scope.self;
      return event.type === XSTATE_ATTACHED_FORWARD ? [state, state.status === "active" && self._parent ? [createSendToEffect(scope, self._parent, event.event)] : []] : event.type === XSTATE_STOP ? (subscriptions.get(self)?.unsubscribe(), subscriptions.delete(self), [{
        ...state,
        status: "stopped",
        error: void 0
      }, []]) : [state, []];
    },
    initialTransition: initialTransition2,
    getInitialSnapshot: (actorScope, input) => initialTransition2(input)[0],
    getPersistedSnapshot: (snapshot) => snapshot,
    restoreSnapshot: (snapshot) => snapshot,
    isInternalEventType: (eventType) => eventType === XSTATE_ATTACHED_FORWARD
  };
  return Object.defineProperty(logic, systemLogicMetadata, {
    value: {
      kind: id
    }
  }), logic;
}
function relayMappedToParent(self, system, getEvent) {
  self.getSnapshot().status === "stopped" || !self._parent || system._relay(self, self, {
    type: XSTATE_ATTACHED_FORWARD,
    event: getEvent()
  });
}
function createListenerLogic() {
  return createAttachedLogic(({
    actor,
    eventType,
    mapper
  }, {
    self,
    system
  }) => {
    let isPartialWildcard = eventType !== "*" && eventType.endsWith(".*");
    return actor.on(isPartialWildcard ? "*" : eventType, (emittedEvent) => {
      isPartialWildcard && !matchesEventDescriptor(emittedEvent.type, eventType) || relayMappedToParent(self, system, () => mapper(emittedEvent));
    });
  }, "@xstate.listener");
}
var listenerLogic = /* @__PURE__ */ createListenerLogic();
function createSubscriptionLogic() {
  return createAttachedLogic(({
    actor,
    mappers
  }, {
    self,
    system
  }) => {
    let {
      done,
      error,
      snapshot: onSnapshot
    } = mappers;
    return actor.subscribe({
      next: (snapshot) => {
        snapshot.status === "done" && done ? relayMappedToParent(self, system, () => done(snapshot.output)) : snapshot.status === "error" && error ? relayMappedToParent(self, system, () => error(snapshot.error)) : snapshot.status === "active" && onSnapshot && relayMappedToParent(self, system, () => onSnapshot(snapshot));
      },
      error: (err) => {
        error && relayMappedToParent(self, system, () => error(err));
      },
      complete: () => {
      }
    });
  }, "@xstate.subscription");
}
var subscriptionLogic = /* @__PURE__ */ createSubscriptionLogic(), selectionFrames = [], transitionEffectSignal = new Error("Transition effect");
function protectSelectionRelay(target) {
  let matched = !1, abort = !1;
  for (let frame of selectionFrames)
    frame.parent === target && (frame.requiresReevaluation = !0, matched = !0, abort ||= frame.mode === "abort");
  if (abort)
    throw transitionEffectSignal;
  return matched;
}
function beginTransitionSelection(parent, mode = "abort") {
  let frame = {
    mode,
    parent,
    requiresReevaluation: !1
  };
  return selectionFrames.push(frame), {
    frame,
    close() {
      selectionFrames.pop();
    }
  };
}
function reportUnhandledError(err) {
  setTimeout(() => {
    throw err;
  });
}
var ambientInspection;
function isAmbientInspectionActive() {
  return ambientInspection?.isActive() ?? !1;
}
function attachAmbientInspector(system) {
  ambientInspection?.isActive() && ambientInspection.attach(system);
}
function getAmbientInspection() {
  return ambientInspection;
}
var snapshotSystemViews = /* @__PURE__ */ new WeakMap(), executionFacilities = ["runtime", "_timerMap", "_rejectionListeners", "_inspectionObservers", "_emissionListeners"], executionOwners = /* @__PURE__ */ new WeakMap(), ambientExecutionOwner, snapshotActorRefs = /* @__PURE__ */ new WeakMap(), lazySnapshotActorRefs = /* @__PURE__ */ new WeakMap(), emptyKeyedActors = /* @__PURE__ */ new Map();
function copyRegisteredActors(system, state) {
  if (state) {
    let children = new Map(state.children);
    return state.root?.sessionId && children.set(state.root.sessionId, state.root), children;
  }
  return new Map(system.children);
}
function captureRegisteredActors(system) {
  let root = system._getRootActor?.(), peekedChildren = system._peekChildren?.();
  if (!root && !peekedChildren) {
    if (system._getRootActor && system._peekChildren)
      return {};
    let children = new Map(system.children);
    return children.size ? {
      children
    } : {};
  }
  return peekedChildren?.size ? {
    children: new Map(system.children)
  } : root ? {
    root
  } : {};
}
function getKeyedActors(system) {
  let peek = system._peekKeyedActors;
  return peek ? peek.call(system) ?? emptyKeyedActors : system.keyedActors;
}
function markSystemSnapshotDirty(system) {
  system._snapshotVersion++;
}
function getSystemSnapshotVersion(system) {
  return system._snapshotVersion;
}
function getSnapshotChildren(snapshot) {
  return "children" in snapshot && snapshot.children ? snapshot.children : {};
}
function createSnapshotSystem(baseSystem, children, baseState, owner) {
  let baseView = snapshotSystemViews.get(baseSystem), baseExecutionSystem = baseView?.executionSystem ?? baseSystem, rootSystem = baseView?.rootSystem ?? baseSystem, forks = owner !== void 0 && executionOwners.get(baseExecutionSystem) !== owner, ambient = getAmbientInspection(), inspection = owner?.inspection ?? (ambient && (baseView ? baseView.inspection : ambient)), registeredActors = copyRegisteredActors(baseSystem, baseState), keyedActors = new Map(baseState?.keyedActors ?? getKeyedActors(baseSystem)), reverseKeyedActors = /* @__PURE__ */ new WeakMap(), execution = () => snapshotSystemViews.get(system).executionSystem, forwards = () => {
    let inspection2 = snapshotSystemViews.get(system).inspection;
    return inspection2 !== void 0 && (getAmbientInspection() !== inspection2 || inspection2.isActive());
  }, system = Object.assign(Object.create(baseExecutionSystem), {
    children: registeredActors,
    keyedActors,
    reverseKeyedActors,
    _snapshot: {
      ...baseState?.snapshot ?? baseSystem._snapshot
    },
    _snapshotVersion: baseState?.sourceVersion ?? baseSystem._snapshotVersion,
    _register: (sessionId, actor) => (registeredActors.set(sessionId, actor), markSystemSnapshotDirty(system), sessionId),
    _unregister: (actor) => {
      actor.sessionId && registeredActors.delete(actor.sessionId);
      let registryKey = reverseKeyedActors.get(actor);
      registryKey !== void 0 && keyedActors.get(registryKey) === actor && keyedActors.delete(registryKey), reverseKeyedActors.delete(actor), markSystemSnapshotDirty(system);
    },
    _set: (registryKey, actor) => {
      let existing = keyedActors.get(registryKey);
      if (existing && existing !== actor)
        throw new Error(xstateError(45, String(registryKey)));
      keyedActors.set(registryKey, actor), reverseKeyedActors.set(actor, registryKey), markSystemSnapshotDirty(system);
    },
    get: (registryKey) => keyedActors.get(registryKey),
    getAll: () => Object.fromEntries(keyedActors),
    onEmitted: (listener) => rootSystem.onEmitted.call(execution(), listener),
    _notifyEmitted: (actorRef, event) => rootSystem._notifyEmitted.call(execution(), actorRef, event),
    // Pure transition resolution must not leak topology inspection events
    // into a live runtime system — planning branches stay silent. The one
    // exception is a durable execution's own transitions (marked by the
    // ambient inspector at creation time): there the pure path IS the
    // execution, so inspection forwards to the execution system's observers.
    _hasInspectionObservers: () => forwards() && (rootSystem._hasInspectionObservers?.call(execution()) ?? !1),
    _sendInspectionEvent: (event) => {
      forwards() && rootSystem._sendInspectionEvent.call(execution(), event);
    }
  }), executionSystem = forks ? system : baseExecutionSystem;
  if (forks)
    forkFacilities(system, baseExecutionSystem, owner);
  else
    for (let key of executionFacilities)
      Object.defineProperty(system, key, {
        configurable: !0,
        get: () => execution()[key],
        set: (value2) => {
          execution()[key] = value2;
        }
      });
  snapshotSystemViews.set(system, {
    executionSystem,
    rootSystem,
    inspection
  }), forks && owner.inspection.attach(system);
  for (let [registryKey, actor] of keyedActors)
    actor && reverseKeyedActors.set(actor, registryKey);
  for (let actor of Object.values(children)) {
    if (!actor)
      continue;
    actor.sessionId && registeredActors.set(actor.sessionId, actor);
    let registryKey = actor.registryKey;
    registryKey && (keyedActors.set(registryKey, actor), reverseKeyedActors.set(actor, registryKey));
  }
  return system;
}
function forkFacilities(system, from, owner) {
  let timers = from._timerMap;
  for (let key of executionFacilities)
    Object.defineProperty(system, key, {
      configurable: !0,
      writable: !0,
      value: key === "runtime" ? owner.runtime : key === "_timerMap" && timers ? {
        ...timers
      } : void 0
    });
  executionOwners.set(system, owner);
}
function takeExecutionOwner() {
  let owner = ambientExecutionOwner;
  return ambientExecutionOwner = void 0, owner;
}
function getSnapshotActorRef(snapshot) {
  let existing = snapshotActorRefs.get(snapshot);
  if (existing)
    return existing;
  let create = lazySnapshotActorRefs.get(snapshot);
  if (!create)
    return;
  let created = create();
  return snapshotActorRefs.set(snapshot, created), lazySnapshotActorRefs.delete(snapshot), created;
}
function peekSnapshotActorRef(snapshot) {
  return snapshotActorRefs.get(snapshot);
}
function getSnapshotActorRefProvider(snapshot) {
  let existing = snapshotActorRefs.get(snapshot);
  return existing ? () => existing : lazySnapshotActorRefs.get(snapshot);
}
function setLazySnapshotActorRef(snapshot, create) {
  snapshotActorRefs.delete(snapshot), lazySnapshotActorRefs.set(snapshot, create);
}
function copySnapshotActorRef(source, target) {
  let ref = snapshotActorRefs.get(source);
  if (ref)
    return snapshotActorRefs.set(target, ref), !0;
  let create = lazySnapshotActorRefs.get(source);
  return create ? (lazySnapshotActorRefs.set(target, create), !0) : !1;
}
function refreshSnapshotActorRefRoot(snapshot, actor, system) {
  let ref = snapshotActorRefs.get(snapshot), sourceVersion = getSystemSnapshotVersion(system);
  return ref?.actor !== actor || ref.systemState.sourceSystem !== system || ref.systemState.sourceVersion + 1 !== sourceVersion || system._getRootActor?.() !== actor || system._peekChildren?.() ? !1 : (ref.systemState.root = actor, ref.systemState.sourceVersion = sourceVersion, !0);
}
function setSnapshotActorRef(snapshot, actor, baseSystem = actor.system, previousSnapshot) {
  lazySnapshotActorRefs.delete(snapshot);
  let sourceVersion = getSystemSnapshotVersion(baseSystem), previousRef = previousSnapshot ? getSnapshotActorRef(previousSnapshot) : void 0, reusableRef = previousRef?.actor === actor ? previousRef : getSnapshotActorRef(snapshot);
  if (reusableRef?.actor === actor && reusableRef.systemState.sourceSystem === baseSystem && reusableRef.systemState.sourceVersion === sourceVersion) {
    snapshotActorRefs.set(snapshot, reusableRef);
    return;
  }
  let capturedActors = captureRegisteredActors(baseSystem), children = capturedActors.children, baseKeyedActors = getKeyedActors(baseSystem), keyedActors = baseKeyedActors.size ? new Map(baseKeyedActors) : emptyKeyedActors;
  for (let child of Object.values(getSnapshotChildren(snapshot))) {
    if (!child)
      continue;
    child.sessionId && (children ??= /* @__PURE__ */ new Map()).set(child.sessionId, child);
    let registryKey = child.registryKey;
    registryKey && (keyedActors === emptyKeyedActors && (keyedActors = /* @__PURE__ */ new Map()), keyedActors.set(registryKey, child));
  }
  snapshotActorRefs.set(snapshot, {
    actor,
    systemState: {
      ...capturedActors,
      children,
      keyedActors,
      snapshot: {
        ...baseSystem._snapshot
      },
      sourceSystem: baseSystem,
      sourceVersion
    }
  });
}
var executionIdPrefix, nextExecutionId = 0;
function createExecutionIdPrefix() {
  let crypto;
  try {
    crypto = globalThis.crypto;
  } catch {
  }
  if (crypto?.getRandomValues)
    try {
      let values = new Uint32Array(4);
      return crypto.getRandomValues(values), Array.from(values, (value2) => value2.toString(36).padStart(7, "0")).join("");
    } catch {
    }
  if (crypto?.randomUUID)
    try {
      return crypto.randomUUID().replaceAll("-", "");
    } catch {
    }
  return `xstate-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
function createExecutionId() {
  return executionIdPrefix ??= createExecutionIdPrefix(), `${executionIdPrefix}:${(nextExecutionId++).toString(36)}`;
}
var ambientExecutionIdentity;
function getActorIdPrefix(src) {
  if (typeof src == "string")
    return src;
  let logicId = src?.id;
  return typeof logicId == "string" && logicId.length ? logicId : "x";
}
function encodeAddressSegment(id) {
  return id.includes("/") || id.includes("%") ? id.replaceAll("%", "%25").replaceAll("/", "%2F") : id;
}
function parseGeneratedActorId(id) {
  let separator = id.lastIndexOf(":");
  if (separator <= 0 || separator === id.length - 1)
    return;
  let index = Number(id.slice(separator + 1));
  return Number.isSafeInteger(index) && index >= 0 ? {
    prefix: id.slice(0, separator),
    index
  } : void 0;
}
function getActorIdCounterKey(parent, prefix) {
  return `${parent ? parent.address : ""}|${prefix}`;
}
function bumpActorIdCounter(system, counterKey, next) {
  let counters = system._snapshot._nextActorIds;
  (counters[counterKey] ?? 0) >= next || (system._snapshot._nextActorIds = {
    ...counters,
    [counterKey]: next
  }, markSystemSnapshotDirty(system));
}
function resolveActorId(system, requestedId, options) {
  if (requestedId !== void 0) {
    let generated = parseGeneratedActorId(requestedId);
    return generated ? bumpActorIdCounter(system, getActorIdCounterKey(options?.parent, generated.prefix), generated.index + 1) : options?.parent || bumpActorIdCounter(system, getActorIdCounterKey(void 0, requestedId), 1), requestedId;
  }
  let prefix = getActorIdPrefix(options?.src), counterKey = getActorIdCounterKey(options?.parent, prefix), counter = system._snapshot._nextActorIds[counterKey] ?? 0;
  return bumpActorIdCounter(system, counterKey, counter + 1), !options?.parent && prefix !== "x" && counter === 0 ? prefix : `${prefix}:${counter}`;
}
function bookSessionId(system) {
  return `${system._identity.executionId}:${system._identity.nextSessionId++}`;
}
var emptyScheduledTimers = Object.freeze({});
function createScheduledTimerId(actor, key) {
  return getScheduledTimerKey(actor, key);
}
function findLogicalTimer(source, key) {
  return source.getSnapshot()?.timers?.find((timer) => matchesTimerKey(timer, key));
}
var RuntimeSystem = class {
  get children() {
    let children = this._children ??= /* @__PURE__ */ new Map();
    return this._getRootActor() && children.set(this._rootActor.sessionId, this._rootActor), children;
  }
  set children(children) {
    this._children = children;
  }
  _getRootActor() {
    return this._rootActor._isRunning() ? this._rootActor : void 0;
  }
  _peekChildren() {
    return this._children;
  }
  get keyedActors() {
    return this._keyedActors ??= /* @__PURE__ */ new Map();
  }
  set keyedActors(actors) {
    this._keyedActors = actors;
  }
  get reverseKeyedActors() {
    return this._reverseKeyedActors ??= /* @__PURE__ */ new WeakMap();
  }
  set reverseKeyedActors(actors) {
    this._reverseKeyedActors = actors;
  }
  /** @internal Avoids materializing the receptionist for empty systems. */
  _peekKeyedActors() {
    return this._keyedActors;
  }
  constructor(_rootActor, options) {
    this._rootActor = _rootActor, this._identity = ambientExecutionIdentity ?? {
      executionId: createExecutionId(),
      nextSessionId: 0
    }, this._snapshot = void 0, this._snapshotVersion = 0, this.scheduler = this, this._clock = void 0, this._logger = void 0, this.createActorRef = void 0, this.initializeActorRef = void 0, this.discardActorRef = void 0, this._clock = options.clock, this._logger = options.logger, this.createActorRef = options.createActorRef, this.initializeActorRef = options.initializeActorRef, this.discardActorRef = options.discardActorRef, attachAmbientInspector(this), this._snapshot = {
      _scheduledTimers: emptyScheduledTimers,
      // System-level counters are process-local backstops; per-actor
      // counters persist on each machine snapshot, and restored explicit ids
      // reserve their numbering here via `resolveActorId`.
      _nextActorIds: {}
    };
  }
  // Records a send on the *sender's* transition for the `sent[]` inspection
  // facet. Captures the send when it is initiated (including delayed sends that
  // may never deliver), keyed to the source actor's in-flight transition.
  // A send made with no transition in flight (a callback's `sendBack`, a value
  // an observable relays to its parent) is not recorded: no transition reports
  // it, so it would be held until the source's next transition, or for as long
  // as the source lives if it never makes one.
  _recordSent(source, target, event, delay, id) {
    if (!this._inspectionObservers?.size || !source)
      return;
    let inspectionSource = source;
    if (!inspectionSource._inTransition)
      return;
    (inspectionSource._collectedSent ??= []).push({
      targetRef: target,
      targetId: target.id,
      event,
      delay,
      id
    });
  }
  schedule(source, key, delay) {
    let scheduledTimerId = createScheduledTimerId(source, key);
    this._timerMap?.[scheduledTimerId] !== void 0 && this.cancel(source, key);
    let timer = findLogicalTimer(source, key);
    if (timer) {
      let target = timer.target === "self" ? source : timer.target;
      this._recordSent(source, target, timer.event, delay, timer.id);
    }
    let scheduledAt = this._clock.now?.() ?? Date.now(), scheduledTimer = {
      source,
      delay,
      key,
      scheduledAt,
      dueAt: scheduledAt + delay
    };
    this._snapshot._scheduledTimers === emptyScheduledTimers && (this._snapshot._scheduledTimers = {}), this._snapshot._scheduledTimers[scheduledTimerId] = scheduledTimer, markSystemSnapshotDirty(this);
    let timeout = this._clock.setTimeout(() => {
      this._timerMap && delete this._timerMap[scheduledTimerId], delete this._snapshot._scheduledTimers[scheduledTimerId], markSystemSnapshotDirty(this), this._deliver(source, source, {
        type: XSTATE_TIMER,
        ...key
      });
    }, delay);
    (this._timerMap ??= {})[scheduledTimerId] = timeout;
  }
  cancel(source, key) {
    let scheduledTimerId = createScheduledTimerId(source, key), timeout = this._timerMap?.[scheduledTimerId];
    this._timerMap && delete this._timerMap[scheduledTimerId], this._snapshot._scheduledTimers !== emptyScheduledTimers && delete this._snapshot._scheduledTimers[scheduledTimerId], markSystemSnapshotDirty(this), timeout !== void 0 && this._clock.clearTimeout(timeout);
  }
  cancelAll(actor) {
    for (let scheduledTimerId in this._snapshot._scheduledTimers) {
      let scheduledTimer = this._snapshot._scheduledTimers[scheduledTimerId];
      scheduledTimer.source === actor && this.cancel(actor, scheduledTimer.key);
    }
  }
  // Delivers an event to the target actor. Used by both `_relay` (which also
  // records the send) and the scheduler's timer (which already recorded it).
  _deliver(source, target, event) {
    deliverEvent(source, target, event);
  }
  _register(sessionId, actor) {
    return actor === this._rootActor ? this._children?.set(sessionId, actor) : (this._children ??= /* @__PURE__ */ new Map()).set(sessionId, actor), markSystemSnapshotDirty(this), sessionId;
  }
  _getByAddress(address) {
    let root = this._getRootActor();
    if (root?.address === address)
      return root;
    for (let actor of this._children?.values() ?? [])
      if (actor.address === address && actor._isRunning())
        return actor;
  }
  _unregister(actor) {
    let changed;
    actor === this._rootActor ? (changed = this._getRootActor() !== void 0, changed = actor.sessionId !== void 0 && (this._children?.delete(actor.sessionId) ?? !1) || changed) : changed = actor.sessionId !== void 0 && (this._children?.delete(actor.sessionId) ?? !1);
    let registryKey = this._reverseKeyedActors?.get(actor);
    registryKey !== void 0 && (this._keyedActors?.get(registryKey) === actor && (this._keyedActors.delete(registryKey), changed = !0), this._reverseKeyedActors?.delete(actor)), changed && markSystemSnapshotDirty(this);
  }
  get(registryKey) {
    return this._keyedActors?.get(registryKey);
  }
  getAll() {
    return Object.fromEntries(this._keyedActors?.entries() ?? []);
  }
  _set(registryKey, actor) {
    let existing = this._keyedActors?.get(registryKey);
    if (existing && existing !== actor)
      throw new Error(xstateError(45, String(registryKey)));
    (this._keyedActors ??= /* @__PURE__ */ new Map()).set(registryKey, actor), (this._reverseKeyedActors ??= /* @__PURE__ */ new WeakMap()).set(actor, registryKey), existing !== actor && markSystemSnapshotDirty(this);
  }
  inspect(observerOrFn) {
    let observer = toObserver(observerOrFn);
    return (this._inspectionObservers ??= /* @__PURE__ */ new Set()).add(observer), {
      unsubscribe: () => {
        this._inspectionObservers?.delete(observer);
      }
    };
  }
  onRejectedEvent(listener) {
    let entry = (rejection) => listener(rejection);
    return (this._rejectionListeners ??= /* @__PURE__ */ new Set()).add(entry), {
      unsubscribe: () => {
        this._rejectionListeners?.delete(entry);
      }
    };
  }
  onEmitted(listener) {
    let entry = (emission) => listener(emission);
    return (this._emissionListeners ??= /* @__PURE__ */ new Set()).add(entry), {
      unsubscribe: () => {
        this._emissionListeners?.delete(entry);
      }
    };
  }
  _notifyEmitted(actorRef, event) {
    let listeners = this._emissionListeners;
    if (!listeners?.size)
      return;
    let emission = {
      actorRef,
      event
    };
    for (let listener of Array.from(listeners))
      try {
        listener(emission);
      } catch (err) {
        reportUnhandledError(err);
      }
  }
  _hasInspectionObservers() {
    return !!this._inspectionObservers?.size;
  }
  _sendInspectionEvent(event) {
    if (!this._inspectionObservers?.size)
      return;
    let resolvedInspectionEvent = {
      ...event,
      rootId: this._rootActor.sessionId
    };
    this._inspectionObservers.forEach((observer) => {
      try {
        observer.next?.(resolvedInspectionEvent);
      } catch (err) {
        reportUnhandledError(err);
      }
    });
  }
  // Unlike the other operations, spawn has no local work: local actors
  // register with the system when they are constructed, so this only
  // notifies a host runtime.
  spawnActor(source, actor) {
    return this.runtime?.spawnActor?.(source, actor);
  }
  startActor(actor) {
    let override = this.runtime?.startActor;
    if (override)
      return override(actor);
    actor.start();
  }
  stopActor(actor) {
    let override = this.runtime?.stopActor;
    if (override)
      return override(actor);
    stopActor(actor);
  }
  terminateActor(actor, termination) {
    let override = this.runtime?.terminateActor;
    if (override)
      return override(actor, termination);
    terminateActor(actor, termination);
  }
  sendEvent(source, target, event) {
    if (isSerializedActorRef(target)) {
      let live = resolveSerializedActorRef(this, target);
      if (live)
        target = live;
      else if (
        // A live actor of another incarnation is stale locally; an
        // address this system cannot see may belong to a host runtime.
        this._getByAddress(target["@actor"]) || !this.runtime?.sendEvent
      )
        return this.deadLetter(source, void 0, event, "missingTarget", {
          targetId: getAddressId(target["@actor"]),
          error: createMissingAddressError(target)
        });
    }
    if (rejectUndeliverableEvent(source, target, event))
      return;
    this._recordSent(source, target, event);
    let override = this.runtime?.sendEvent;
    if (override)
      return override(source, target, event);
    this._deliver(source, target, event);
  }
  emitEvent(source, event) {
    let override = this.runtime?.emitEvent;
    if (override)
      return override(source, event);
    source._emit(event);
  }
  deadLetter(source, target, event, reason, detail) {
    let listeners = this._rejectionListeners;
    if (listeners?.size) {
      let rejection = {
        event,
        targetRef: target,
        targetId: target?.id ?? detail?.targetId,
        sourceRef: source,
        eventOrigin: source ? "actor" : "external",
        reason,
        issues: detail?.issues,
        error: detail?.error
      };
      for (let listener of [...listeners])
        try {
          listener(rejection);
        } catch (err) {
          reportUnhandledError(err);
        }
    }
    let override = this.runtime?.deadLetter;
    if (override)
      return override(source, target, event, reason, detail);
  }
  runStep(actor, key, exec) {
    let override = this.runtime?.runStep;
    return override ? override(actor, key, exec) : runStep(actor, key, exec);
  }
  runLogic(actor, exec) {
    let override = this.runtime?.runLogic;
    return override ? override(actor, exec) : exec();
  }
  scheduleTimer(source, key, delay) {
    let override = this.runtime?.scheduleTimer;
    if (override) {
      let timer = findLogicalTimer(source, key);
      if (timer) {
        let target = timer.target === "self" ? source : timer.target;
        this._recordSent(source, target, timer.event, delay, timer.id);
      }
      return override(source, key, delay);
    }
    this.schedule(source, key, delay);
  }
  cancelTimer(source, key) {
    let override = this.runtime?.cancelTimer;
    if (override)
      return override(source, key);
    this.cancel(source, key);
  }
  cancelAllTimers(source) {
    let override = this.runtime?.cancelAllTimers;
    if (override)
      return override(source);
    this.cancelAll(source);
  }
  _relay(source, target, event) {
    if (!protectSelectionRelay(target))
      return this.sendEvent(source, target, event);
  }
  getSnapshot() {
    return {
      _scheduledTimers: {
        ...this._snapshot._scheduledTimers
      }
    };
  }
  start() {
    let scheduledTimers = this._snapshot._scheduledTimers, resetScheduledTimers = !0;
    for (let scheduledId in scheduledTimers) {
      resetScheduledTimers && (this._snapshot._scheduledTimers = {}, resetScheduledTimers = !1);
      let {
        source,
        dueAt,
        key
      } = scheduledTimers[scheduledId];
      this.scheduleTimer(source, key, Math.max(0, dueAt - (this._clock.now?.() ?? Date.now())));
    }
  }
};
function createRuntimeSystem(rootActor, options) {
  return new RuntimeSystem(rootActor, options);
}
function execCustomEffect() {
  return this.action?.(...this.args);
}
function execEmitEffect(runtime2 = this.source.system) {
  return publishEmittedEvent(this.source, this.event, runtime2);
}
function createEmitEffect(actorScope, event) {
  return {
    kind: "emit",
    exec: execEmitEffect,
    type: event.type,
    source: actorScope.self,
    event,
    params: void 0,
    args: []
  };
}
function execDeadLetterEffect(runtime2 = (this.target ?? this.source).system) {
  return runtime2.deadLetter(this.source, this.target, this.event, this.reason, this.detail);
}
function createDeadLetterEffect(actorScope, source, event, reason, detail) {
  return {
    kind: "builtin",
    type: "@xstate.deadLetter",
    exec: execDeadLetterEffect,
    source,
    target: actorScope.self,
    event,
    reason,
    detail,
    params: void 0,
    args: []
  };
}
function createMissingTargetEffect(actorScope, event, targetId) {
  return {
    kind: "builtin",
    type: "@xstate.deadLetter",
    exec: execDeadLetterEffect,
    source: actorScope.self,
    target: void 0,
    event,
    reason: "missingTarget",
    detail: {
      targetId,
      error: new Error(xstateError(65, targetId))
    },
    params: void 0,
    args: []
  };
}
function createCustomEffect(type, action, params) {
  return {
    kind: "action",
    exec: action,
    type,
    action,
    params,
    args: []
  };
}
function execSpawnEffect(runtime2 = this.actor.system) {
  return runtime2.spawnActor(this.source, this.actor);
}
function execStartEffect(runtime2 = this.actor.system) {
  if (this.actor._processingStatus !== 2)
    return runtime2.startActor(this.actor);
}
function execStopEffect(runtime2 = this.source.system) {
  return runtime2.stopActor(this.actor);
}
function execTerminateEffect(runtime2 = this.actor.system) {
  let termination = this.status === "done" ? {
    status: "done",
    output: this.output,
    error: void 0
  } : {
    status: "error",
    output: void 0,
    error: this.error
  };
  return runtime2.terminateActor(this.actor, termination);
}
function execRaiseEffect(runtime2 = this.source.system) {
  return runtime2.scheduleTimer(this.source, {
    ...getTimerKey(this),
    occurrence: this.occurrence
  }, this.delay ?? 0);
}
function execSendToEffect(runtime2 = this.source.system) {
  return assertSendToEvent(this.event), this.delay !== void 0 ? runtime2.scheduleTimer(this.source, {
    ...getTimerKey(this),
    occurrence: this.occurrence
  }, this.delay) : runtime2.sendEvent(this.source, this.target, this.event);
}
function execCancelEffect(runtime2 = this.source.system) {
  return runtime2.cancelTimer(this.source, readTimerKey(this));
}
function updateLogicalTimers(snapshot, effect2, actorScope) {
  if (!isBuiltInExecutableEffect(effect2))
    return snapshot;
  if (effect2.type === "@xstate.cancel") {
    let key2 = readTimerKey(effect2);
    return snapshot.timers?.some((timer2) => matchesTimerKey(timer2, key2)) ? {
      ...snapshot,
      timers: snapshot.timers.filter((timer2) => !matchesTimerKey(timer2, key2))
    } : snapshot;
  }
  if (effect2.type !== "@xstate.raise" && effect2.type !== "@xstate.sendTo" || effect2.delay === void 0)
    return snapshot;
  let nextTimerId = snapshot._nextTimerId ?? 0;
  if (effect2.id === void 0 && !getBuiltInTimerIdentity(effect2.event)) {
    effect2.seq = nextTimerId++;
    let args = effect2.args;
    args[args.length - 1] = {
      ...args[args.length - 1],
      seq: effect2.seq
    };
  }
  let occurrence = snapshot._nextTimerOccurrence ?? 0;
  effect2.occurrence = occurrence;
  let target = effect2.type === "@xstate.raise" || effect2.target === actorScope.self ? "self" : effect2.target, timer = {
    occurrence,
    ...effect2.id !== void 0 && {
      id: effect2.id
    },
    ...effect2.seq !== void 0 && {
      seq: effect2.seq
    },
    delay: effect2.delay,
    type: effect2.type,
    event: effect2.event,
    target
  }, key = getTimerKey(timer), timers = snapshot.timers ?? [], index = timers.findIndex((pending) => matchesTimerKey(pending, key));
  return {
    ...snapshot,
    timers: index === -1 ? [...timers, timer] : timers.map((pending, i) => i === index ? timer : pending),
    _nextTimerId: nextTimerId,
    _nextTimerOccurrence: occurrence + 1
  };
}
function mergeContextPatch(context, patch) {
  return {
    ...context,
    ...patch
  };
}
function pushBuiltInAction(actions, action, ...args) {
  let actionRecord = {
    action,
    args
  };
  return actions.push(actionRecord), actionRecord;
}
function mergeActorIdCounters(current, update2) {
  let merged = {
    ...current
  };
  for (let key of Object.keys(update2))
    merged[key] = Math.max(merged[key] ?? 0, update2[key]);
  return merged;
}
function applyChildUpdate(snapshot, update2, actorScope) {
  if (update2.type === "add")
    return {
      ...snapshot,
      children: {
        ...snapshot.children,
        [update2.id]: update2.actor
      },
      ...update2.counters && {
        _nextActorIds: mergeActorIdCounters(snapshot._nextActorIds, update2.counters)
      }
    };
  let children = {
    ...snapshot.children
  }, owned = update2.actor._parent === actorScope.self;
  for (let key of Object.keys(children))
    children[key] === update2.actor && (owned = !0, delete children[key]);
  if (!owned)
    throw new Error(xstateError(47, update2.actor.id, actorScope.self.id));
  return actorScope.system._unregister(update2.actor), {
    ...snapshot,
    children
  };
}
function getTransitionActionRecord(action) {
  if (typeof action == "object" && action !== null && "action" in action && typeof action.action == "function")
    return action;
}
function createChildActorRef(actorScope, logic, options, localAllocation) {
  let allocation = spawnAllocations.get(actorScope) ?? localAllocation;
  try {
    let actor = actorScope.system.createActorRef(logic, options);
    return allocation?.actors.push(actor), actor;
  } catch (error) {
    throw options.id !== void 0 && allocation?.explicitIds.delete(options.id), error;
  }
}
function discardSpawnedActors(actorScope) {
  let actors = spawnAllocations.get(actorScope)?.actors.splice(0) ?? [];
  for (let actor of actors)
    actorScope.system.discardActorRef(actor), recordStoppedChild(actorScope, actor);
}
function completeSpawnAllocation(actorScope) {
  let allocation = spawnAllocations.get(actorScope);
  allocation && (allocation.actors.length = 0);
}
function pushSpawnedChild(actions, actor, id, counters) {
  let action = pushBuiltInAction(actions, builtInActions["@xstate.spawn"], actor);
  action.childUpdate = {
    type: "add",
    actor,
    id,
    counters
  };
}
var spawnAllocations = /* @__PURE__ */ new WeakMap(), createSpawnAllocation = () => ({
  actors: [],
  counters: /* @__PURE__ */ new Map(),
  explicitIds: /* @__PURE__ */ new Set(),
  stoppedIds: /* @__PURE__ */ new Set()
});
function beginSpawnAllocation(actorScope) {
  spawnAllocations.set(actorScope, createSpawnAllocation());
}
function getWorkingSnapshotOf(actorScope) {
  return actorScope.self._snapshot;
}
function resolveTransitionSpawnSource(registeredActors, source) {
  if (typeof source == "string") {
    let logic = registeredActors?.[source];
    if (!logic)
      throw new Error(xstateError(66, source));
    return {
      logic,
      src: source
    };
  }
  return registeredActors ? {
    logic: source,
    src: resolveRegisteredActorSource(registeredActors, source)
  } : {
    logic: source,
    src: void 0
  };
}
function nextChildIndex(actorScope, allocation, prefix) {
  return Math.max(allocation.counters.get(prefix) ?? 0, getWorkingSnapshotOf(actorScope)?._nextActorIds?.[prefix] ?? 0);
}
function nextFreeChildIndex(actorScope, allocation, prefix) {
  let next = nextChildIndex(actorScope, allocation, prefix), children = getWorkingSnapshotOf(actorScope)?.children;
  for (; allocation.explicitIds.has(`${prefix}:${next}`) || children?.[`${prefix}:${next}`]; )
    next++;
  return next;
}
function allocateChildId(actorScope, src, localAllocation) {
  let allocation = spawnAllocations.get(actorScope) ?? localAllocation ?? createSpawnAllocation(), prefix = getActorIdPrefix(src), next = nextFreeChildIndex(actorScope, allocation, prefix);
  return allocation.counters.set(prefix, next + 1), {
    id: `${prefix}:${next}`,
    counters: {
      [prefix]: next + 1
    }
  };
}
function assertChildIdFree(actorScope, id, localAllocation) {
  let allocation = spawnAllocations.get(actorScope) ?? localAllocation ?? createSpawnAllocation(), existing = getWorkingSnapshotOf(actorScope)?.children?.[id], occupied = existing !== void 0 && !allocation.stoppedIds.has(id) && existing.getSnapshot().status === "active";
  if (allocation.explicitIds.has(id) || occupied)
    throw new Error(xstateError(67, id, actorScope.self.id));
  allocation.explicitIds.add(id);
}
function recordStoppedChild(actorScope, actor) {
  let allocation = spawnAllocations.get(actorScope);
  allocation && (allocation.stoppedIds.add(actor.id), allocation.explicitIds.delete(actor.id));
}
function reserveChildId(actorScope, id, localAllocation) {
  let generated = parseGeneratedActorId(id);
  if (!generated)
    return;
  generated.prefix;
  let allocation = spawnAllocations.get(actorScope) ?? localAllocation ?? createSpawnAllocation(), next = Math.max(nextChildIndex(actorScope, allocation, generated.prefix), generated.index + 1);
  return allocation.counters.set(generated.prefix, next), {
    [generated.prefix]: next
  };
}
function takeSpawnAllocationCounters(actorScope) {
  let counters = spawnAllocations.get(actorScope)?.counters;
  if (counters?.size)
    return Object.fromEntries(counters);
}
var detachedScopes = /* @__PURE__ */ new WeakSet();
function assertRaiseEvent(event) {
  if (typeof event == "string")
    throw new Error(xstateError(68, event));
}
function createTransitionEnqueue(actorScope, actions, internalEvents, {
  registeredActors,
  actorSubscriptions = !1,
  createActors = !0,
  onRefProducingCall
} = {}) {
  let localAllocation = spawnAllocations.get(actorScope) ?? createSpawnAllocation(), props = {
    cancel: (id) => {
      pushBuiltInAction(actions, builtInActions["@xstate.cancel"], actorScope, typeof id == "string" ? {
        id
      } : id);
    },
    emit: (emittedEvent) => {
      actions.push(emittedEvent);
    },
    log: (...args) => {
      pushBuiltInAction(actions, actorScope.logger, ...args);
    },
    raise: (raisedEvent, options) => {
      assertRaiseEvent(raisedEvent), options?.delay !== void 0 ? pushBuiltInAction(actions, builtInActions["@xstate.raise"], actorScope, raisedEvent, options) : internalEvents.push(raisedEvent);
    },
    spawn: (source, options) => {
      let {
        logic,
        src
      } = resolveTransitionSpawnSource(registeredActors, source);
      if (!createActors) {
        onRefProducingCall?.();
        let prefix = getActorIdPrefix(src ?? logic), id2 = options?.id ?? `${prefix}:${nextFreeChildIndex(actorScope, spawnAllocations.get(actorScope) ?? localAllocation, prefix)}`;
        return createInertActorRef({
          id: id2,
          address: detachedScopes.has(actorScope) ? void 0 : `${actorScope.self.address}/${encodeAddressSegment(id2)}`,
          src
        });
      }
      let id = options?.id, counters;
      id === void 0 ? {
        id,
        counters
      } = allocateChildId(actorScope, src ?? logic, localAllocation) : (assertChildIdFree(actorScope, id, localAllocation), counters = reserveChildId(actorScope, id, localAllocation));
      let actor = createChildActorRef(actorScope, logic, {
        ...options,
        ...src !== void 0 && {
          src
        },
        id,
        parent: actorScope.self
      }, localAllocation);
      return pushSpawnedChild(actions, actor, id, counters), actor;
    },
    sendTo: (actor, event, options) => {
      pushBuiltInAction(actions, builtInActions["@xstate.sendTo"], actorScope, actor, event, options);
    },
    stop: (actor) => {
      if (actor) {
        let actorInstance = actor, action = pushBuiltInAction(actions, builtInActions["@xstate.stop"], actorScope, actorInstance);
        action.childUpdate = {
          type: "remove",
          actor: actorInstance
        }, recordStoppedChild(actorScope, actorInstance);
      }
    }
  };
  actorSubscriptions && Object.assign(props, {
    listen: (actor, eventType, mapper) => {
      if (!createActors)
        return onRefProducingCall?.(), {
          id: void 0
        };
      let listenerActor = createChildActorRef(actorScope, listenerLogic, {
        input: {
          actor,
          eventType,
          mapper
        },
        parent: actorScope.self
      });
      return pushBuiltInAction(actions, builtInActions["@xstate.spawn"], listenerActor), listenerActor;
    },
    subscribeTo: (actor, mappers) => {
      if (!createActors)
        return onRefProducingCall?.(), {
          id: void 0
        };
      let subscriptionActor = createChildActorRef(actorScope, subscriptionLogic, {
        input: {
          actor,
          mappers: typeof mappers == "function" ? {
            snapshot: mappers
          } : mappers
        },
        parent: actorScope.self
      });
      return pushBuiltInAction(actions, builtInActions["@xstate.spawn"], subscriptionActor), subscriptionActor;
    }
  });
  let closed = !1, guard = (fn2) => (...args) => closed ? void 0 : fn2(...args);
  for (let key of Object.keys(props))
    props[key] = guard(props[key]);
  let enqueue = createEnqueueObject(props, guard((action, ...args) => {
    typeof action == "function" && pushBuiltInAction(actions, action, ...args);
  }));
  return enqueueClosers.set(enqueue, () => {
    closed = !0;
  }), enqueue;
}
var enqueueClosers = /* @__PURE__ */ new WeakMap();
function closeTransitionEnqueue(enqueue) {
  enqueueClosers.get(enqueue)?.();
}
function getBuiltInActionFields(action, args) {
  switch (action) {
    case builtInActions["@xstate.spawn"]: {
      let [actor] = args;
      return {
        type: "@xstate.spawn",
        kind: "builtin",
        exec: execSpawnEffect,
        source: actor._parent,
        actor,
        id: actor.id,
        logic: actor.logic,
        src: actor.src,
        input: actor.options?.input
      };
    }
    case builtInActions["@xstate.raise"]: {
      let [, event, options] = args;
      return {
        type: "@xstate.raise",
        kind: "builtin",
        exec: execRaiseEffect,
        source: args[0].self,
        event,
        id: options?.id,
        delay: options?.delay
      };
    }
    case builtInActions["@xstate.sendTo"]: {
      let [, target, event, options] = args;
      return {
        type: "@xstate.sendTo",
        kind: "builtin",
        exec: execSendToEffect,
        source: args[0].self,
        target,
        event,
        id: options?.id,
        delay: options?.delay
      };
    }
    case builtInActions["@xstate.cancel"]: {
      let [, key] = args;
      return {
        type: "@xstate.cancel",
        kind: "builtin",
        exec: execCancelEffect,
        source: args[0].self,
        ...key
      };
    }
    case builtInActions["@xstate.stop"]: {
      let [, actor] = args;
      return {
        type: "@xstate.stop",
        kind: "builtin",
        exec: execStopEffect,
        source: args[0].self,
        actor,
        id: actor.id
      };
    }
    default:
      return;
  }
}
function createStartEffect(actor) {
  let args = [actor];
  return {
    kind: "builtin",
    exec: execStartEffect,
    type: XSTATE_START,
    source: actor._parent,
    params: void 0,
    args,
    actor,
    id: actor.id
  };
}
function createSpawnEffect(actor) {
  let args = [actor];
  return {
    kind: "builtin",
    exec: execSpawnEffect,
    type: XSTATE_SPAWN,
    source: actor._parent,
    params: void 0,
    args,
    actor,
    id: actor.id,
    logic: actor.logic,
    src: actor.src,
    input: actor.options?.input
  };
}
function createSendToEffect(actorScope, target, event) {
  let args = [actorScope, target, event, {}];
  return {
    kind: "builtin",
    exec: execSendToEffect,
    type: "@xstate.sendTo",
    source: actorScope.self,
    target,
    event,
    id: void 0,
    delay: void 0,
    params: void 0,
    args
  };
}
function createTerminationEffect(actorScope, snapshot) {
  if (snapshot.status !== "done" && snapshot.status !== "error")
    throw new Error(xstateError(69, actorScope.self.id, snapshot.status));
  let termination = snapshot.status === "done" ? {
    status: "done",
    output: snapshot.output,
    error: void 0
  } : {
    status: "error",
    output: void 0,
    error: snapshot.error
  }, args = [actorScope.self, termination];
  return {
    kind: "builtin",
    exec: execTerminateEffect,
    type: XSTATE_TERMINATE,
    source: actorScope.self,
    actor: actorScope.self,
    id: actorScope.self.id,
    ...termination,
    params: void 0,
    args
  };
}
function finalizeTransitionResult(actorScope, previousSnapshot, [nextSnapshot, effects]) {
  let becameTerminal = nextSnapshot.status === "done" || nextSnapshot.status === "error", wasTerminal = previousSnapshot?.status === "done" || previousSnapshot?.status === "error", hasTerminationEffect = effects.some((effect2) => typeof effect2 == "object" && effect2 !== null && "type" in effect2 && effect2.type === XSTATE_TERMINATE);
  return becameTerminal && !wasTerminal && !hasTerminationEffect ? [nextSnapshot, [...effects, createTerminationEffect(actorScope, nextSnapshot)]] : [nextSnapshot, effects];
}
function deriveDeferredStarts(effects) {
  let attachedStarts = [], childStarts = [];
  for (let effect2 of effects) {
    if (!isBuiltInExecutableEffect(effect2) || effect2.type !== XSTATE_SPAWN)
      continue;
    let {
      actor,
      logic
    } = effect2, start = createStartEffect(actor);
    logic === listenerLogic || logic === subscriptionLogic ? attachedStarts.push(start) : childStarts.push(start);
  }
  return [...attachedStarts, ...childStarts];
}
function isBuiltInExecutableEffect(action) {
  return action.kind === "builtin";
}
function resolveActionsWithContext(currentSnapshot, _event, actorScope, actions) {
  let intermediateSnapshot = currentSnapshot, executableActions = [];
  for (let action of actions) {
    let isInline = typeof action == "function", actionRecord = getTransitionActionRecord(action), resolvedActionArgs = actionRecord?.args;
    if (actionRecord?.action === builtInActions["@xstate.sendTo"] && (actionRecord.args[1] === void 0 || typeof actionRecord.args[1] == "string")) {
      let childId = actionRecord.args[1], target = childId !== void 0 && Object.hasOwn(intermediateSnapshot.children, childId) ? intermediateSnapshot.children[childId] : void 0;
      if (!target) {
        executableActions.push(createMissingTargetEffect(actorScope, actionRecord.args[2], childId));
        continue;
      }
      resolvedActionArgs = [actionRecord.args[0], target, ...actionRecord.args.slice(2)];
    }
    let resolvedAction = isInline ? action : actionRecord ? actionRecord.action.bind(null, ...resolvedActionArgs) : !1, actionParams;
    if (typeof action == "object" && action !== null) {
      let {
        type: _,
        childUpdate: _childUpdate,
        ...emittedEventParams
      } = action;
      actionParams = emittedEventParams;
    }
    if (actionRecord?.childUpdate && (intermediateSnapshot = applyChildUpdate(intermediateSnapshot, actionRecord.childUpdate, actorScope)), !resolvedAction || !("resolve" in resolvedAction)) {
      let builtInFields = typeof action == "object" && action !== null && "action" in action && typeof action.action == "function" ? getBuiltInActionFields(action.action, resolvedActionArgs) : void 0, isEmittedEvent = typeof action == "object" && action !== null && !actionRecord, typedExecutableEffect = {
        kind: builtInFields ? "builtin" : isEmittedEvent ? "emit" : "action",
        type: typeof action == "object" ? "action" in action && typeof action.action == "function" ? action.action.name ?? "(anonymous)" : action.type : action.name || "(anonymous)",
        params: builtInFields ? void 0 : actionParams,
        args: typeof action == "object" && "action" in action ? resolvedActionArgs : [],
        ...builtInFields ? {} : isEmittedEvent ? {
          source: actorScope.self,
          event: action
        } : {
          action: actionRecord?.action ?? (isInline ? action : void 0)
        },
        ...builtInFields ? {} : {
          exec: isEmittedEvent ? execEmitEffect : execCustomEffect
        },
        ...builtInFields
      };
      intermediateSnapshot = updateLogicalTimers(intermediateSnapshot, typedExecutableEffect, actorScope), executableActions.push(typedExecutableEffect);
      continue;
    }
  }
  return [intermediateSnapshot, executableActions];
}
function createEnqueueObject(props, action) {
  let enqueueFn = (fn2, ...args) => {
    action(fn2, ...args);
  };
  return Object.assign(enqueueFn, {
    cancel: noop,
    emit: noop,
    log: noop,
    raise: noop,
    spawn: emptyActor,
    sendTo: noop,
    stop: noop,
    listen: emptyActor,
    subscribeTo: emptyActor,
    ...props
  }), enqueueFn;
}
var noop = () => {
}, emptyActor = () => ({});
function parseDurationToMilliseconds(duration) {
  let normalizedDuration = duration.trim(), millisecondsMatch = normalizedDuration.match(/^(\d+)ms$/i);
  if (millisecondsMatch)
    return parseInt(millisecondsMatch[1], 10);
  let secondsMatch = normalizedDuration.match(/^(\d*)(\.?)(\d*)s$/i);
  if (secondsMatch && (secondsMatch[1] || secondsMatch[3])) {
    let wholePart = secondsMatch[1] ? parseInt(secondsMatch[1], 10) : 0, hasDecimal = !!secondsMatch[2], fracPart = secondsMatch[3] ? parseInt(secondsMatch[3].padEnd(3, "0").slice(0, 3), 10) : 0;
    return wholePart * 1e3 + (hasDecimal ? fracPart : 0);
  }
  let iso8601DurationMatch = normalizedDuration.match(/^P(?:(?<weeks>\d+(?:[.,]\d+)?)W)?(?:(?<days>\d+(?:[.,]\d+)?)D)?(?:T(?:(?<hours>\d+(?:[.,]\d+)?)H)?(?:(?<minutes>\d+(?:[.,]\d+)?)M)?(?:(?<seconds>\d+(?:[.,]\d+)?)S)?)?$/i);
  if (!iso8601DurationMatch?.groups)
    return;
  let {
    weeks,
    days,
    hours,
    minutes,
    seconds
  } = iso8601DurationMatch.groups;
  if (!weeks && !days && !hours && !minutes && !seconds)
    return;
  let toNumber = (value2) => value2 ? Number(value2.replace(",", ".")) : 0;
  return toNumber(weeks) * 7 * 24 * 60 * 60 * 1e3 + toNumber(days) * 24 * 60 * 60 * 1e3 + toNumber(hours) * 60 * 60 * 1e3 + toNumber(minutes) * 60 * 1e3 + toNumber(seconds) * 1e3;
}
function parseDelayToMilliseconds(delay) {
  if (delay !== void 0)
    return typeof delay == "number" ? delay : parseDurationToMilliseconds(delay);
}
var lazyActorScope = Symbol();
function isLazyActorScope(actorScope) {
  return !!actorScope[lazyActorScope];
}
function getActorScopeParent(actorScope) {
  return isLazyActorScope(actorScope) ? actorScope._parent : actorScope.self._parent;
}
function withActorSelf(args, actorScope) {
  return isLazyActorScope(actorScope) ? (Object.defineProperty(args, "self", {
    enumerable: !0,
    get: () => actorScope.self
  }), args) : Object.assign(args, {
    self: actorScope.self
  });
}
function withActorSelfAndParent(args, actorScope) {
  if (!isLazyActorScope(actorScope)) {
    let self = actorScope.self;
    return Object.assign(args, {
      self,
      parent: self._parent
    });
  }
  return Object.defineProperties(args, {
    self: {
      enumerable: !0,
      get: () => actorScope.self
    },
    parent: {
      enumerable: !0,
      get: () => getActorScopeParent(actorScope)
    }
  }), args;
}
function withActorScope(args, actorScope) {
  if (!isLazyActorScope(actorScope)) {
    let actorArgs = args, self = actorScope.self;
    return actorArgs.self = self, actorArgs.system = actorScope.system, actorArgs.parent = self._parent, actorArgs;
  }
  return Object.defineProperties(args, {
    self: {
      enumerable: !0,
      get: () => actorScope.self
    },
    system: {
      enumerable: !0,
      get: () => actorScope.system
    },
    parent: {
      enumerable: !0,
      get: () => getActorScopeParent(actorScope)
    }
  }), args;
}
function setInertActorScopeSnapshot(actorScope, snapshot, attachActorRef = !0) {
  let lazyState = getLazyInertActorState(actorScope);
  if (lazyState) {
    lazyState.snapshot = snapshot;
    let scope = lazyState.materialized ?? lazyState.identityScope;
    scope && (scope.self._snapshot = snapshot);
  } else
    actorScope.self._snapshot = snapshot;
  return attachActorRef && snapshot && typeof snapshot == "object" && setSnapshotActorRef(snapshot, actorScope.self), snapshot;
}
function isInertActorScope(actorScope) {
  return !!getLazyInertActorState(actorScope) || !!actorScope.self.options?._inert;
}
function attachSnapshotActorRef(actorScope, snapshot) {
  setInertActorScopeSnapshot(actorScope, snapshot, !1);
  let lazyState = getLazyInertActorState(actorScope);
  snapshotActorScopes.set(snapshot, actorScope);
  let create = () => (setSnapshotActorRef(snapshot, actorScope.self, actorScope.system), getSnapshotActorRef(snapshot));
  return lazyState && (lazyState.materialized ? lazyState.identityProvider = create : lazyState.identityProvider ??= create), setLazySnapshotActorRef(snapshot, create), snapshot;
}
function commitMaterialization(state, scope) {
  return state.sourceRef = void 0, state.sourceChildren = {}, state.materialized = scope, state.materialize = () => scope, scope;
}
var lazyInertActorState = Symbol(), snapshotActorScopes = /* @__PURE__ */ new WeakMap(), inertActorMaterializationObserver;
function getLazyInertActorState(actorScope) {
  return actorScope[lazyInertActorState];
}
function materializeInertActorScope(actorScope) {
  return getLazyInertActorState(actorScope).materialize();
}
var lazyInertActorScopePrototype = {
  [lazyActorScope]: !0,
  get _parent() {
    let actorScope = this, state = getLazyInertActorState(actorScope);
    return state.parentKnown ? state.parent : materializeInertActorScope(actorScope).self._parent;
  },
  get self() {
    return materializeInertActorScope(this).self;
  },
  get defer() {
    return materializeInertActorScope(this).defer;
  },
  get id() {
    return materializeInertActorScope(this).id;
  },
  get logger() {
    return materializeInertActorScope(this).logger;
  },
  get sessionId() {
    return materializeInertActorScope(this).sessionId;
  },
  get stopChild() {
    return materializeInertActorScope(this).stopChild;
  },
  get system() {
    return materializeInertActorScope(this).system;
  },
  get emit() {
    return materializeInertActorScope(this).emit;
  },
  get actionExecutor() {
    return materializeInertActorScope(this).actionExecutor;
  }
};
function createMaterializedInertActorScope(actorLogic, sourceRef, sourceChildren, currentSnapshot, sourceSelf, owner) {
  inertActorMaterializationObserver?.();
  let snapshotRef = sourceRef?.(currentSnapshot), previousSelf = sourceSelf ?? snapshotRef?.actor, baseSystem = previousSelf?.system, system = previousSelf && baseSystem ? createSnapshotSystem(baseSystem, sourceChildren, sourceSelf ? void 0 : snapshotRef?.systemState, owner) : void 0, self = createActor(actorLogic, {
    _inert: !0,
    ...previousSelf ? {
      id: previousSelf.id,
      _sessionId: previousSelf.sessionId
    } : {},
    ...system ? {
      _systemRef: {
        current: system
      }
    } : {}
  });
  previousSelf?._parent && (self._parent = previousSelf._parent, self._address = void 0);
  let scope = Object.create(self._actorScope, {
    defer: {
      value: () => {
      }
    },
    stopChild: {
      value: (child) => child._stop()
    },
    actionExecutor: {
      value: () => {
      }
    },
    _snapshot: {
      enumerable: !0,
      configurable: !0,
      get: () => self._snapshot,
      set: (snapshot) => {
        self._snapshot = snapshot;
      }
    }
  });
  return currentSnapshot && (scope._snapshot = currentSnapshot), scope;
}
function createIdentityScope(actorLogic, sourceSelf, owner) {
  let identitySnapshot = {}, identityRef, cell = {}, setSnapshot = (snapshot) => {
    cell.snapshot = snapshot && typeof snapshot == "object" ? new WeakRef(snapshot) : void 0;
  }, getIdentityScope = () => {
    if (!cell.scope) {
      cell.scope = createMaterializedInertActorScope(actorLogic, void 0, {}, void 0, sourceSelf, owner);
      let actor = Object.getPrototypeOf(cell.scope).self;
      Object.defineProperty(actor, "_snapshot", {
        configurable: !0,
        enumerable: !0,
        ...isAmbientInspectionActive() ? {
          writable: !0,
          value: cell.snapshot?.deref()
        } : {
          get: () => cell.snapshot?.deref(),
          set: setSnapshot
        }
      });
    }
    return cell.scope;
  };
  return {
    setSnapshot,
    getScope: getIdentityScope,
    peekScope: () => cell.scope,
    getRef: (snapshot) => {
      if (!cell.snapshot?.deref() && snapshot !== void 0 && setSnapshot(snapshot), identityRef)
        return identityRef;
      let scope = getIdentityScope();
      return setSnapshotActorRef(identitySnapshot, scope.self, scope.system), identityRef = getSnapshotActorRef(identitySnapshot);
    }
  };
}
function createInertActorScope(actorLogic, snapshot, sourceSelf, sourceActorScope) {
  let sourceScope = sourceActorScope ?? (snapshot && typeof snapshot == "object" ? snapshotActorScopes.get(snapshot) : void 0), sourceState = sourceScope ? getLazyInertActorState(sourceScope) : void 0, eagerSourceRef = snapshot && typeof snapshot == "object" ? peekSnapshotActorRef(snapshot) : void 0, sourceRef = sourceState?.identityProvider ?? (snapshot && typeof snapshot == "object" ? getSnapshotActorRefProvider(snapshot) : void 0), state = {
    snapshot,
    sourceRef,
    sourceChildren: isMachineSnapshot(snapshot) ? snapshot.children : {},
    identityProvider: sourceState?.identityProvider ?? sourceRef,
    parent: sourceSelf?._parent ?? sourceState?.parent ?? eagerSourceRef?.actor._parent,
    // Only the outermost scope of an owned transition belongs to the owner;
    // scopes for its intermediate snapshots inherit it, and nested pure
    // transitions run unowned.
    owner: sourceActorScope ? sourceState?.owner : takeExecutionOwner(),
    parentKnown: !!sourceSelf || !!sourceState?.parentKnown || !!eagerSourceRef || !snapshot
  };
  if (state.materialize = () => {
    let scope = createMaterializedInertActorScope(actorLogic, state.sourceRef, state.sourceChildren, state.snapshot, sourceSelf, state.owner);
    return commitMaterialization(state, scope);
  }, !state.identityProvider && !snapshot) {
    let identity = createIdentityScope(actorLogic, sourceSelf, state.owner), currentSnapshot;
    Object.defineProperty(state, "snapshot", {
      configurable: !0,
      get: () => currentSnapshot,
      set: (snapshot2) => {
        currentSnapshot = snapshot2, identity.setSnapshot(snapshot2);
      }
    }), Object.defineProperty(state, "identityScope", {
      configurable: !0,
      get: () => identity.peekScope()
    }), state.materialize = () => {
      let scope = identity.getScope();
      return Object.defineProperty(Object.getPrototypeOf(scope).self, "_snapshot", {
        configurable: !0,
        enumerable: !0,
        writable: !0,
        value: state.snapshot
      }), commitMaterialization(state, scope);
    }, state.identityProvider = identity.getRef;
  }
  let actorScope = Object.create(lazyInertActorScopePrototype);
  return actorScope[lazyInertActorState] = state, actorScope;
}
function getConfiguredDelayValue(delay, delaySource) {
  if (typeof delay != "string")
    return delay;
  let referencedDelay = delaySource[delay];
  if (referencedDelay !== void 0)
    return referencedDelay;
  let parsedDelay = parseDurationToMilliseconds(delay);
  if (parsedDelay === void 0)
    throw new Error(xstateError(9, delay));
  return parsedDelay;
}
function resolveDelay(delay, delaySource, args) {
  if (typeof delay == "function")
    return delay(args);
  let configuredDelay = getConfiguredDelayValue(delay, delaySource);
  return typeof configuredDelay == "function" ? configuredDelay(args) : configuredDelay;
}
function getStateInput(snapshot, stateNodeId) {
  return snapshot._stateInputs?.[stateNodeId];
}
function isAtomicStateNode(stateNode) {
  return stateNode.type === "atomic" || stateNode.type === "final" || stateNode.type === "choice";
}
function getChildren(stateNode) {
  return Object.values(stateNode.states).filter((sn) => sn.type !== "history");
}
function getProperAncestors(stateNode, toStateNode) {
  let ancestors = [];
  if (toStateNode === stateNode)
    return ancestors;
  let m = stateNode.parent;
  for (; m && m !== toStateNode; )
    ancestors.push(m), m = m.parent;
  return ancestors;
}
function getAllStateNodes(stateNodes) {
  let nodeSet = new Set(stateNodes), activeParentSet = /* @__PURE__ */ new Set();
  for (let stateNode of nodeSet)
    stateNode.parent && activeParentSet.add(stateNode.parent);
  for (let s of nodeSet) {
    if (s.type === "compound" && !activeParentSet.has(s)) {
      for (let sn of getInitialStateNodes(s))
        nodeSet.add(sn);
      continue;
    }
    if (s.type === "parallel") {
      for (let child of getChildren(s))
        if (!nodeSet.has(child)) {
          let initialStates = getInitialStateNodes(child);
          for (let initialStateNode of initialStates)
            nodeSet.add(initialStateNode);
        }
    }
  }
  for (let s of nodeSet) {
    let m = s.parent;
    for (; m && !nodeSet.has(m); )
      nodeSet.add(m), m = m.parent;
  }
  return nodeSet;
}
function getStateValue(rootNode, stateNodes) {
  let config = getAllStateNodes(stateNodes), adjList = /* @__PURE__ */ new Map();
  for (let s of config)
    adjList.has(s) || adjList.set(s, []), s.parent && (adjList.has(s.parent) || adjList.set(s.parent, []), adjList.get(s.parent).push(s));
  let getValueFromAdj = (baseNode) => {
    let childStateNodes = adjList.get(baseNode);
    if (!childStateNodes)
      return {};
    if (baseNode.type === "compound") {
      let childStateNode = childStateNodes[0];
      if (!childStateNode)
        return {};
      if (isAtomicStateNode(childStateNode))
        return childStateNode.key;
    }
    let stateValue = {};
    for (let childStateNode of childStateNodes)
      stateValue[childStateNode.key] = getValueFromAdj(childStateNode);
    return stateValue;
  };
  return getValueFromAdj(rootNode);
}
function isInFinalState(stateNodeSet, stateNode) {
  return stateNode.type === "compound" ? getChildren(stateNode).some((s) => s.type === "final" && stateNodeSet.has(s)) : stateNode.type === "parallel" ? getChildren(stateNode).every((sn) => isInFinalState(stateNodeSet, sn)) : stateNode.type === "final";
}
var isStateId = (str) => str[0] === STATE_IDENTIFIER;
function matchesActorSession(event, snapshot, actorId) {
  let child = snapshot.children[actorId];
  return !child || !("sessionId" in event) ? !0 : child.sessionId === void 0 || child.sessionId === event.sessionId;
}
function getCandidates(stateNode, event) {
  let exactMatches = stateNode.transitions.get(event.type) ?? [], wildcardCandidates = [...stateNode.transitions.keys()].filter((eventDescriptor) => eventDescriptor !== event.type && matchesEventDescriptor(event.type, eventDescriptor)).sort((a, b) => b.length - a.length).flatMap((key) => stateNode.transitions.get(key));
  return exactMatches.length ? [...exactMatches, ...wildcardCandidates] : wildcardCandidates;
}
function scheduleDelayedEvent(stateNode, timerEvent2, resolveEvent, resolveScheduledDelay) {
  let oldEntry = stateNode.entry;
  stateNode.entry = (x, enq) => {
    let result2 = typeof oldEntry == "function" ? oldEntry(x, enq) : void 0, context = result2?.context !== void 0 ? mergeContextPatch(x.context, result2.context) : x.context;
    return enq.raise(resolveEvent(x), {
      delay: resolveScheduledDelay({
        context,
        event: x.event,
        delays: x.delays,
        input: x.input
      })
    }), result2;
  };
  let oldExit = stateNode.exit;
  stateNode.exit = (_, enq) => (enq.cancel({
    event: getBuiltInTimerIdentity(timerEvent2)
  }), typeof oldExit == "function" ? oldExit(_, enq) : void 0);
}
function getDelayedTransitions(stateNode) {
  let afterConfig = stateNode.config.after, timeoutConfig = stateNode.config.timeout, onTimeoutConfig = stateNode.config.onTimeout, invokeDefs = stateNode.invoke.filter((invokeDef) => invokeDef.timeout !== void 0);
  if (!afterConfig && timeoutConfig === void 0 && invokeDefs.length === 0)
    return [];
  let sources = [];
  if (afterConfig)
    for (let key of Object.keys(afterConfig)) {
      let delay = Number.isNaN(+key) ? key : +key;
      sources.push({
        event: createAfterEvent(delay, stateNode.id),
        delay,
        transitions: afterConfig[key],
        fromDelaysMap: !0,
        name: `after.${key}`
      });
    }
  timeoutConfig !== void 0 && onTimeoutConfig && sources.push({
    event: createTimeoutEvent(stateNode.id),
    delay: timeoutConfig,
    transitions: onTimeoutConfig,
    fromDelaysMap: !0,
    name: "onTimeout"
  });
  for (let invokeDef of invokeDefs)
    sources.push({
      event: createInvokeTimeoutEvent(invokeDef.id),
      resolveEvent: ({
        children
      }) => createInvokeTimeoutEvent(invokeDef.id, children[invokeDef.id]?.sessionId),
      eventMatcher: (event, snapshot) => matchesActorSession(event, snapshot, invokeDef.id),
      delay: invokeDef.timeout,
      transitions: invokeDef.onTimeout,
      fromDelaysMap: !1,
      name: "invoke.onTimeout"
    });
  let delayedTransitions = [];
  for (let {
    event,
    resolveEvent,
    eventMatcher,
    delay,
    transitions,
    fromDelaysMap,
    name
  } of sources) {
    scheduleDelayedEvent(stateNode, event, resolveEvent ?? (() => event), (x) => resolveDelay(delay, fromDelaysMap ? x.delays : {}, {
      context: x.context,
      event: x.event,
      stateNode,
      input: x.input
    }));
    let {
      type: eventType,
      ...eventPattern
    } = event;
    for (let transition2 of toTransitionConfigArray(transitions, name, stateNode.id))
      delayedTransitions.push({
        ...transition2,
        matches: {
          ...transition2.matches,
          ...Object.fromEntries(Object.entries(eventPattern).filter(([, value2]) => value2 !== void 0))
        },
        event: eventType,
        delay,
        _eventMatcher: eventMatcher
      });
  }
  return delayedTransitions.map((delayedTransition) => ({
    ...formatTransition(stateNode, delayedTransition.event, delayedTransition),
    delay: delayedTransition.delay
  }));
}
function formatTransition(stateNode, descriptor, transitionConfig) {
  let removedKey = getRemovedTransitionKey(transitionConfig);
  if (removedKey)
    throw new Error(xstateError(10, descriptor || "always", stateNode.id, removedKey));
  let normalizedTarget = normalizeTarget(transitionConfig.target), reenter = transitionConfig.reenter ?? !1, target = resolveTarget(stateNode, normalizedTarget);
  assertLegalTargetSet(stateNode, target);
  let transition2 = {
    ...transitionConfig,
    target,
    source: stateNode,
    reenter,
    eventType: descriptor,
    toJSON: () => transitionDefinitionToJSON(transition2)
  };
  return transition2;
}
function transitionDefinitionToJSON(transition2) {
  let {
    definition: _,
    ...serializableTransition
  } = transition2;
  return {
    ...serializableTransition,
    source: `#${transition2.source.id}`,
    target: transition2.target?.map((target) => `#${target.id}`)
  };
}
function getRemovedTransitionKey(transitionConfig) {
  let {
    cond,
    actions,
    guard
  } = transitionConfig;
  if (cond !== void 0)
    return '"cond"';
  if (actions !== void 0)
    return '"actions"';
  if (guard !== void 0 && typeof guard != "function")
    return 'an object-form "guard"';
}
function isStateNodeDescendantOf(stateNode, ancestor) {
  for (let current = stateNode.parent; current; current = current.parent)
    if (current === ancestor)
      return !0;
  return !1;
}
function getLeastCommonStateNodeAncestor(left, right) {
  let leftAncestors = /* @__PURE__ */ new Set();
  for (let current = left; current; current = current.parent)
    leftAncestors.add(current);
  for (let current = right; current; current = current.parent)
    if (leftAncestors.has(current))
      return current;
}
function assertLegalTargetSet(source, targets) {
  if (!(!targets || targets.length < 2))
    for (let leftIndex = 0; leftIndex < targets.length; leftIndex++)
      for (let rightIndex = leftIndex + 1; rightIndex < targets.length; rightIndex++) {
        let left = targets[leftIndex], right = targets[rightIndex], commonAncestor = getLeastCommonStateNodeAncestor(left, right);
        if (left === right || isStateNodeDescendantOf(left, right) || isStateNodeDescendantOf(right, left) || commonAncestor?.type !== "parallel")
          throw new Error(xstateError(11, source.id));
      }
}
function formatRouteTransitions(rootStateNode) {
  let routeTransitions = [], collectRoutes = (states) => {
    Object.values(states).forEach((sn) => {
      if (sn.config.route && sn.config.id) {
        let routeId = sn.config.id, routeConfig = sn.config.route, routeMatches = ({
          event
        }) => event.to === `#${routeId}`;
        if (typeof routeConfig == "function") {
          routeTransitions.push(formatTransition(rootStateNode, "xstate.route", {
            guard: routeMatches,
            to: (args) => {
              let result2 = routeConfig(args);
              if (result2)
                return {
                  ...result2 === !0 ? {} : result2,
                  target: `#${routeId}`
                };
            }
          })), sn.states && collectRoutes(sn.states);
          return;
        }
        let {
          guard: _guard,
          ...routeOptions
        } = routeConfig, transition2 = {
          ...routeOptions,
          guard: routeMatches,
          target: `#${routeId}`
        };
        routeTransitions.push(formatTransition(rootStateNode, "xstate.route", transition2));
      }
      sn.states && collectRoutes(sn.states);
    });
  };
  collectRoutes(rootStateNode.states), routeTransitions.length > 0 && rootStateNode.transitions.set("xstate.route", routeTransitions);
}
function resolveTarget(stateNode, targets) {
  if (targets !== void 0)
    return targets.map((target) => {
      if (typeof target != "string")
        return target;
      if (isStateId(target))
        return stateNode.machine.getStateNodeById(target);
      let isInternalTarget = target[0] === STATE_DELIMITER;
      if (isInternalTarget && !stateNode.parent)
        return getStateNodeByPath(stateNode, target.slice(1));
      let resolvedTarget = isInternalTarget ? stateNode.key + target : target;
      if (stateNode.parent)
        try {
          return getStateNodeByPath(stateNode.parent, resolvedTarget);
        } catch (err) {
          throw new Error(xstateError(12, stateNode.id, err.message));
        }
      else
        throw new Error(xstateError(13, target));
    });
}
function resolveHistoryDefaultTransition(stateNode) {
  let normalizedTarget = normalizeTarget(stateNode.config.target);
  if (!normalizedTarget)
    return stateNode.parent.type === "parallel" ? {
      target: [stateNode.parent],
      source: stateNode,
      reenter: !1,
      eventType: ""
    } : stateNode.parent.initial;
  let target = normalizedTarget.map((t) => typeof t == "string" ? getStateNodeByPath(stateNode.parent, t) : t);
  return assertLegalTargetSet(stateNode, target), {
    target,
    source: stateNode,
    reenter: !1,
    eventType: "",
    to: stateNode.config._historyDefaultTransition
  };
}
function isHistoryNode(stateNode) {
  return stateNode.type === "history";
}
function getInitialStateNodes(stateNode) {
  let set2 = /* @__PURE__ */ new Set();
  function iter(descStateNode) {
    if (!set2.has(descStateNode)) {
      if (set2.add(descStateNode), descStateNode.type === "compound")
        for (let target of descStateNode.initial.target ?? [])
          iter(target);
      else if (descStateNode.type === "parallel")
        for (let child of getChildren(descStateNode))
          iter(child);
    }
  }
  iter(stateNode);
  for (let initialState of set2)
    for (let ancestor of getProperAncestors(initialState, stateNode))
      set2.add(ancestor);
  return set2;
}
function getStateNode(stateNode, stateKey) {
  let result2 = stateNode.states?.[stateKey];
  if (!result2)
    throw new Error(xstateError(14, stateKey, stateNode.id));
  return result2;
}
function getStateNodeByPath(stateNode, statePath) {
  if (typeof statePath == "string" && isStateId(statePath))
    return stateNode.machine.getStateNodeById(statePath);
  let arrayStatePath = toStatePath(statePath).slice(), currentStateNode = stateNode;
  for (; arrayStatePath.length; ) {
    let key = arrayStatePath.shift();
    if (!key.length)
      break;
    currentStateNode = getStateNode(currentStateNode, key);
  }
  return currentStateNode;
}
function getStateNodes(stateNode, stateValue) {
  if (typeof stateValue == "string") {
    let childStateNode = stateNode.states[stateValue];
    if (!childStateNode)
      throw new Error(xstateError(14, stateValue, stateNode.id));
    return [stateNode, childStateNode];
  }
  let childStateKeys = Object.keys(stateValue), childStateNodes = new Array(childStateKeys.length), allStateNodes = [stateNode.machine.root, stateNode];
  for (let i = 0; i < childStateKeys.length; i++) {
    let subStateNode = getStateNode(stateNode, childStateKeys[i]);
    childStateNodes[i] = subStateNode, allStateNodes.push(subStateNode);
  }
  for (let i = 0; i < childStateKeys.length; i++)
    allStateNodes.push(...getStateNodes(childStateNodes[i], stateValue[childStateKeys[i]]));
  return allStateNodes;
}
function selectEventTransitions(root, snapshot, event, actorScope, selectionResults) {
  let transitions = [], checked;
  function selectFromLeaf(leaf) {
    for (let node = leaf; node && !checked?.has(node); node = node.parent) {
      checked?.add(node);
      let selected = node.next(snapshot, event, actorScope, selectionResults);
      if (selected?.length) {
        transitions.push(...selected);
        break;
      }
    }
  }
  function visit(node, value2) {
    if (typeof value2 == "string") {
      selectFromLeaf(getStateNode(node, value2));
      return;
    }
    let keys = Object.keys(value2);
    if (keys.length === 0) {
      selectFromLeaf(node);
      return;
    }
    keys.length > 1 && (checked ??= /* @__PURE__ */ new Set(), keys.sort((a, b) => getStateNode(node, a).order - getStateNode(node, b).order));
    for (let key of keys)
      visit(getStateNode(node, key), value2[key]);
  }
  return visit(root, snapshot.value), transitions;
}
function isDescendant(childStateNode, parentStateNode) {
  let marker = childStateNode;
  for (; marker.parent && marker.parent !== parentStateNode; )
    marker = marker.parent;
  return marker.parent === parentStateNode;
}
function hasDescendantState(stateNodes, parentStateNode) {
  for (let stateNode of stateNodes)
    if (isDescendant(stateNode, parentStateNode))
      return !0;
  return !1;
}
function hasIntersection(s1, s2) {
  let s1Size = s1 instanceof Set ? s1.size : Array.isArray(s1) ? s1.length : void 0, s2Size = s2 instanceof Set ? s2.size : Array.isArray(s2) ? s2.length : void 0;
  s1Size !== void 0 && s2Size !== void 0 && s2Size < s1Size && ([s1, s2] = [s2, s1]);
  let set1 = s1 instanceof Set ? s1 : new Set(s1);
  for (let item of s2)
    if (set1.has(item))
      return !0;
  return !1;
}
function selectNonConflictingTransitions(transitions, snapshot, event, actorScope, selectionResults) {
  return removeConflictingTransitions(transitions, new Set(snapshot.nodes), snapshot, createTransitionResultResolver(snapshot, event, actorScope, !1, selectionResults));
}
function removeConflictingTransitions(enabledTransitions, stateNodeSet, snapshot, resolveTransition) {
  let filteredTransitions = /* @__PURE__ */ new Set(), exitSets = /* @__PURE__ */ new Map(), getExitSet = (transition2) => {
    let exitSet = exitSets.get(transition2);
    return exitSet || (exitSet = computeExitSet([transition2], stateNodeSet, snapshot, resolveTransition), exitSets.set(transition2, exitSet)), exitSet;
  };
  for (let t1 of enabledTransitions) {
    let t1Preempted = !1, transitionsToRemove = /* @__PURE__ */ new Set();
    for (let t2 of filteredTransitions)
      if (hasIntersection(getExitSet(t1), getExitSet(t2)))
        if (isDescendant(t1.source, t2.source))
          transitionsToRemove.add(t2);
        else {
          t1Preempted = !0;
          break;
        }
    if (!t1Preempted) {
      for (let t3 of transitionsToRemove)
        filteredTransitions.delete(t3);
      filteredTransitions.add(t1);
    }
  }
  return Array.from(filteredTransitions);
}
function createTransitionResultResolver(snapshot, event, actorScope, resolveActions, selectionResults) {
  let cache2;
  return (transition2, applied) => {
    if (!transition2.to && !applied)
      return {
        targets: transition2.target,
        context: void 0,
        reenter: transition2.reenter,
        actions: void 0,
        internalEvents: void 0,
        input: void 0
      };
    let result2 = cache2?.get(transition2);
    return result2 || (result2 = getTransitionResult(transition2, snapshot, event, actorScope, {
      resolveActions,
      selectionResult: selectionResults?.get(transition2)
    }), (cache2 ??= /* @__PURE__ */ new Map()).set(transition2, result2)), result2;
  };
}
function getEffectiveTargetStates(transition2, historyValue, resolveTransition) {
  let {
    targets
  } = resolveTransition(transition2);
  if (!targets)
    return [];
  let targetSet = /* @__PURE__ */ new Set();
  for (let targetNode of targets)
    if (isHistoryNode(targetNode))
      if (historyValue[targetNode.id])
        for (let node of historyValue[targetNode.id])
          targetSet.add(node);
      else
        for (let node of getEffectiveTargetStates(resolveHistoryDefaultTransition(targetNode), historyValue, resolveTransition))
          targetSet.add(node);
    else
      targetSet.add(targetNode);
  return [...targetSet];
}
function narrowParallelDomain(domain, targetStates) {
  let narrowed = domain;
  for (; narrowed.type === "parallel"; ) {
    let region = getChildren(narrowed).find((child) => targetStates.every((target) => target === child || isDescendant(target, child)));
    if (!region)
      break;
    narrowed = region;
  }
  return narrowed;
}
function getTransitionDomain(transition2, snapshot, resolveTransition) {
  let targetStates = getEffectiveTargetStates(transition2, snapshot.historyValue, resolveTransition), {
    targets,
    reenter
  } = resolveTransition(transition2);
  if (transition2._transitionDomain) {
    if (transition2._transitionDomain === "internal" && transition2.source.type === "compound" && targetStates.every((target) => isDescendant(target, transition2.source)))
      return transition2.source;
    let [head2, ...tail2] = targetStates.concat(transition2.source);
    for (let ancestor of getProperAncestors(head2, void 0))
      if (ancestor.type === "compound" && tail2.every((stateNode) => isDescendant(stateNode, ancestor)))
        return ancestor;
    return;
  }
  if (!(targets?.some(isHistoryNode) && targetStates.some((target) => target === transition2.source)) && targetStates.every((target) => target === transition2.source || isDescendant(target, transition2.source)))
    return reenter ? transition2.source : narrowParallelDomain(transition2.source, targetStates);
  let sourceAndTargets = targetStates.concat(transition2.source), [head, ...tail] = sourceAndTargets;
  for (let ancestor of getProperAncestors(head, void 0))
    if (tail.every((sn) => isDescendant(sn, ancestor)))
      return ancestor.type === "parallel" && narrowParallelDomain(ancestor, sourceAndTargets) === ancestor ? getProperAncestors(ancestor, void 0).find((parent) => parent.type === "compound") : reenter ? ancestor : narrowParallelDomain(ancestor, targetStates);
  if (!reenter)
    return narrowParallelDomain(transition2.source.machine.root, targetStates);
}
function computeExitSet(transitions, stateNodeSet, snapshot, resolveTransition) {
  let statesToExit = /* @__PURE__ */ new Set();
  for (let transition2 of transitions) {
    let {
      targets,
      reenter
    } = resolveTransition(transition2);
    if (targets?.length) {
      let domain = getTransitionDomain(transition2, snapshot, resolveTransition);
      reenter && transition2.source === domain && statesToExit.add(domain);
      for (let stateNode of stateNodeSet)
        isDescendant(stateNode, domain) && statesToExit.add(stateNode);
    }
  }
  return [...statesToExit];
}
function initialMicrostep(root, preInitialState, actorScope, initEvent, internalQueue) {
  root.machine._microstepHooks?.begin(actorScope.self);
  let initialStateNodes = [...getInitialStateNodes(root)], statesForDefaultEntry = /* @__PURE__ */ new Set(), collectDefaultEntryStates = (stateNode) => {
    if (stateNode.type === "compound") {
      statesForDefaultEntry.add(stateNode);
      for (let target of stateNode.initial.target ?? [])
        collectDefaultEntryStates(target);
    } else if (stateNode.type === "parallel")
      for (let child of getChildren(stateNode))
        collectDefaultEntryStates(child);
  };
  return collectDefaultEntryStates(root), microstep([{
    target: initialStateNodes.filter((stateNode) => !initialStateNodes.some((other) => other !== stateNode && isDescendant(other, stateNode))),
    source: root,
    reenter: !0,
    eventType: null,
    toJSON: null,
    _statesForDefaultEntry: [...statesForDefaultEntry]
  }], preInitialState, actorScope, initEvent, !0, internalQueue);
}
function microstep(transitions, currentSnapshot, actorScope, event, isInitial, internalQueue, selectionResults) {
  let executableActions = [], internalEvents = currentSnapshot.machine._microstepHooks?.drain(actorScope.self);
  if (internalEvents?.length && internalQueue.push(...internalEvents), !transitions.length)
    return [currentSnapshot, executableActions];
  {
    let mutStateNodeSet = new Set(currentSnapshot.nodes), historyValue = currentSnapshot.historyValue, originalContext = currentSnapshot.context, filteredTransitions = transitions.length === 1 ? transitions : removeConflictingTransitions(transitions, mutStateNodeSet, currentSnapshot, createTransitionResultResolver(currentSnapshot, event, actorScope, !1, selectionResults)), getCurrentTransitionResult = createTransitionResultResolver(currentSnapshot, event, actorScope, !0, selectionResults), changesState = filteredTransitions.some((transition2) => {
      let {
        targets,
        reenter
      } = getCurrentTransitionResult(transition2);
      return !!targets?.length || !!reenter;
    }), getStateActionsAndContext = (transitionFn, context2, children, input, kind, stateNode) => {
      let actions = [], internalEvents3 = [], updatedContext, enqueue = createTransitionEnqueue(actorScope, actions, internalEvents3, {
        registeredActors: currentSnapshot.machine.sources.actors,
        actorSubscriptions: !0
      }), args = isLazyActorScope(actorScope) ? withActorScope({
        context: context2,
        event,
        output: getEventOutput(event),
        children,
        actions: currentSnapshot.machine.sources.actions,
        actors: currentSnapshot.machine.sources.actors,
        guards: currentSnapshot.machine.sources.guards,
        delays: currentSnapshot.machine.sources.delays,
        input,
        stateNode
      }, actorScope) : {
        context: context2,
        event,
        output: getEventOutput(event),
        parent: actorScope.self._parent,
        self: actorScope.self,
        children,
        system: actorScope.system,
        actions: currentSnapshot.machine.sources.actions,
        actors: currentSnapshot.machine.sources.actors,
        guards: currentSnapshot.machine.sources.guards,
        delays: currentSnapshot.machine.sources.delays,
        input,
        stateNode
      };
      try {
        let res = transitionFn(args, enqueue);
        return assertSyncTransitionResult(res, event, stateNode.id, kind), res?.context !== void 0 && (updatedContext = mergeContextPatch(context2, res.context)), [actions, updatedContext, internalEvents3, res?.children];
      } catch (error) {
        throw discardSpawnedActors(actorScope), error;
      } finally {
        closeTransitionEnqueue(enqueue);
      }
    }, nextState = currentSnapshot, getInvokeStopActions = (stateNode, children) => {
      let actions = [], enqueue = createTransitionEnqueue(actorScope, actions, []);
      for (let invokeDef of stateNode.invoke) {
        let child = children[invokeDef.id];
        child && enqueue.stop(child);
      }
      return actions;
    };
    !isInitial && changesState && (() => {
      let statesToExit = computeExitSet(filteredTransitions, mutStateNodeSet, currentSnapshot, getCurrentTransitionResult);
      statesToExit.sort((a, b) => b.order - a.order);
      let changedHistory, currentStateNodes = [...mutStateNodeSet];
      for (let exitStateNode of statesToExit)
        for (let historyNode of Object.values(exitStateNode.states)) {
          if (historyNode.type !== "history")
            continue;
          let predicate = historyNode.history === "deep" ? (sn) => isAtomicStateNode(sn) && isDescendant(sn, exitStateNode) : (sn) => sn.parent === exitStateNode;
          changedHistory ??= {
            ...historyValue
          }, changedHistory[historyNode.id] = currentStateNodes.filter(predicate);
        }
      for (let exitStateNode of statesToExit) {
        let stateInput = getStateInput(currentSnapshot, exitStateNode.id), [exitActions, nextContext, internalEvents3, nextChildren] = exitStateNode.exit ? getStateActionsAndContext(exitStateNode.exit, nextState.context, nextState.children, stateInput, "exit", exitStateNode) : [[], void 0, void 0, void 0];
        internalEvents3?.length && internalQueue.push(...internalEvents3), (nextContext || nextChildren) && (nextState = cloneMachineSnapshot(nextState, {
          ...nextContext ? {
            context: nextContext
          } : {},
          ...nextChildren ? {
            children: nextChildren
          } : {}
        }));
        let [resolvedState, resolvedActions] = resolveActionsWithContext(nextState, event, actorScope, exitActions);
        nextState = resolvedState, executableActions.push(...resolvedActions);
        let invokeStopActions = getInvokeStopActions(exitStateNode, nextState.children);
        if (invokeStopActions.length) {
          let [stoppedState, stopEffects] = resolveActionsWithContext(nextState, event, actorScope, invokeStopActions);
          nextState = stoppedState, executableActions.push(...stopEffects);
        }
        mutStateNodeSet.delete(exitStateNode);
      }
      historyValue = changedHistory || historyValue;
    })();
    let context = nextState.context, transitionActions = [], internalEvents2 = [], resolvedTransitions = [];
    for (let t of filteredTransitions) {
      let res = getCurrentTransitionResult(t, !0);
      if (t.to) {
        let resolvedTransition = {
          ...t,
          target: res.targets,
          definition: t
        };
        resolvedTransition.toJSON = () => transitionDefinitionToJSON(resolvedTransition), resolvedTransitions.push(resolvedTransition);
      } else
        resolvedTransitions.push(t);
      res.context !== void 0 && (context = mergeContextPatch(context, res.context)), res.actions && transitionActions.push(...res.actions), res.internalEvents && internalEvents2.push(...res.internalEvents);
    }
    internalEvents2.length && internalQueue.push(...internalEvents2);
    let enterStates = () => {
      let getMachineOutput = (rootCompletionNode) => {
        let rootNode = nextState.machine.root, completionOutput;
        if (rootCompletionNode.output !== void 0 && rootCompletionNode.parent) {
          let rootDoneEvent = internalQueue.find((e) => e.type === "xstate.done.state" && e.stateId === rootNode.id);
          completionOutput = rootDoneEvent && rootCompletionNode.parent === rootNode ? rootDoneEvent.output : resolveOutput(rootCompletionNode.output, nextState.context, event, actorScope.self, stateInputMap[rootCompletionNode.id]);
        } else rootCompletionNode.type === "parallel" && (completionOutput = internalQueue.find((e) => e.type === "xstate.done.state" && e.stateId === rootCompletionNode.id)?.output);
        return rootNode.output === void 0 ? rootCompletionNode.parent === rootNode ? completionOutput : void 0 : resolveOutput(rootNode.output, nextState.context, createDoneStateEvent(rootCompletionNode.id, completionOutput), actorScope.self);
      }, statesToEnter = /* @__PURE__ */ new Set(), statesForDefaultEntry = /* @__PURE__ */ new Set(), historyDefaultsByParent = /* @__PURE__ */ new Map(), addAncestorStatesToEnter = (ancestors, reentrancyDomain) => {
        for (let anc of ancestors)
          if ((!reentrancyDomain || isDescendant(anc, reentrancyDomain)) && statesToEnter.add(anc), anc.type === "parallel")
            for (let child of getChildren(anc))
              hasDescendantState(statesToEnter, child) || (statesToEnter.add(child), addDescendantStatesToEnter(child));
      }, addDescendantStatesToEnter = (stateNode) => {
        if (isHistoryNode(stateNode)) {
          if (historyValue[stateNode.id]) {
            let historyStateNodes = historyValue[stateNode.id];
            for (let s of historyStateNodes)
              statesToEnter.add(s), addDescendantStatesToEnter(s);
            for (let s of historyStateNodes)
              addAncestorStatesToEnter(getProperAncestors(s, stateNode.parent), void 0);
          } else {
            let historyDefaultTransition = resolveHistoryDefaultTransition(stateNode), historyParent = stateNode.parent;
            statesForDefaultEntry.add(historyParent);
            let defaults = historyDefaultsByParent.get(historyParent) ?? [];
            defaults.push(historyDefaultTransition), historyDefaultsByParent.set(historyParent, defaults);
            let {
              targets
            } = getCurrentTransitionResult(historyDefaultTransition);
            for (let s of targets ?? [])
              statesToEnter.add(s), historyDefaultTransition === stateNode.parent?.initial && statesForDefaultEntry.add(stateNode.parent), addDescendantStatesToEnter(s);
            for (let s of targets ?? [])
              addAncestorStatesToEnter(getProperAncestors(s, stateNode.parent), void 0);
          }
          return;
        }
        if (stateNode.type === "compound") {
          let initialStates = getCurrentTransitionResult(stateNode.initial).targets ?? [];
          for (let initialState of initialStates)
            isHistoryNode(initialState) || statesToEnter.add(initialState);
          statesForDefaultEntry.add(stateNode);
          for (let initialState of initialStates)
            addDescendantStatesToEnter(initialState);
          for (let initialState of initialStates)
            addAncestorStatesToEnter(getProperAncestors(initialState, stateNode), void 0);
          return;
        }
        if (stateNode.type === "parallel")
          for (let child of getChildren(stateNode))
            hasDescendantState(statesToEnter, child) || (statesToEnter.add(child), statesForDefaultEntry.add(child), addDescendantStatesToEnter(child));
      }, enteredTargetsByTransition = /* @__PURE__ */ new Map();
      for (let transition2 of filteredTransitions) {
        let domain = getTransitionDomain(transition2, currentSnapshot, getCurrentTransitionResult), {
          targets,
          reenter
        } = getCurrentTransitionResult(transition2), enteredTargets = /* @__PURE__ */ new Set();
        enteredTargetsByTransition.set(transition2, enteredTargets);
        for (let targetNode of targets ?? [])
          !isHistoryNode(targetNode) && (transition2.source !== targetNode || transition2.source !== domain || reenter) && (enteredTargets.add(targetNode), statesToEnter.add(targetNode), statesForDefaultEntry.add(targetNode)), addDescendantStatesToEnter(targetNode);
        let targetStates = getEffectiveTargetStates(transition2, historyValue, getCurrentTransitionResult);
        for (let s of targetStates) {
          let ancestors = getProperAncestors(s, domain);
          domain?.type === "parallel" && ancestors.push(domain), addAncestorStatesToEnter(ancestors, !transition2.source.parent && reenter ? void 0 : domain);
        }
        targets?.length && reenter && domain === transition2.source && statesToEnter.add(transition2.source);
      }
      if (isInitial)
        for (let stateNode of filteredTransitions[0]._statesForDefaultEntry ?? [currentSnapshot.machine.root])
          statesForDefaultEntry.add(stateNode);
      let stateInputMap = {}, stateInputsChanged = !1, activeIds = new Set([...mutStateNodeSet].map((sn) => sn.id));
      for (let [id, input] of Object.entries(currentSnapshot._stateInputs ?? {}))
        activeIds.has(id) ? stateInputMap[id] = input : stateInputsChanged = !0;
      for (let transition2 of filteredTransitions) {
        let {
          targets,
          input
        } = getCurrentTransitionResult(transition2, !0);
        if (input && targets)
          for (let targetNode of targets.filter((targetNode2) => enteredTargetsByTransition.get(transition2)?.has(targetNode2)))
            stateInputMap[targetNode.id] = input, stateInputsChanged = !0;
      }
      let completedNodes = /* @__PURE__ */ new Set();
      for (let stateNodeToEnter of [...statesToEnter].sort((a, b) => a.order - b.order)) {
        mutStateNodeSet.add(stateNodeToEnter);
        let actions = [], children = nextState.children, pendingInvokes = [], stateInput = stateInputMap[stateNodeToEnter.id];
        try {
          for (let invokeDef of stateNodeToEnter.type === "final" ? [] : stateNodeToEnter.invoke) {
            let src = invokeDef.logic;
            typeof src == "function" && (src = src({
              actors: currentSnapshot.machine.sources.actors,
              context: nextState.context,
              event,
              self: actorScope.self
            }));
            let logic = typeof src == "string" ? currentSnapshot.machine.sources.actors[src] : src;
            if (!logic)
              throw new Error(isDevelopment ? `Actor logic '${typeof src == "string" ? src : "inline"}' not implemented in ${describeMachine(currentSnapshot.machine.id)}` : xstateError(15, typeof src == "string" ? src : "inline"));
            assertChildIdFree(actorScope, invokeDef.id);
            let actor = createChildActorRef(actorScope, logic, {
              ...invokeDef,
              // A `src` function may return a registered key, which persists.
              src: typeof src == "string" ? src : void 0,
              input: void 0,
              _deferInitialization: !0,
              parent: actorScope.self,
              syncSnapshot: !!invokeDef.onSnapshot
            });
            actor._invoked = !0, pendingInvokes.push({
              actor,
              input: invokeDef.input
            }), actions.push({
              action: builtInActions["@xstate.spawn"],
              args: [actor]
            }), invokeDef.id && (children = {
              ...children,
              [invokeDef.id]: actor
            });
          }
          pendingInvokes.length && (nextState = cloneMachineSnapshot(nextState, {
            children
          }));
          let context2 = nextState.context, contextChangedByEntry = !1;
          if (stateNodeToEnter.entry) {
            let [resultActions, nextContext, nextInternalEvents, nextChildren] = getStateActionsAndContext(stateNodeToEnter.entry, context2, children, stateInput, "entry", stateNodeToEnter);
            actions.push(...resultActions), nextInternalEvents?.length && internalQueue.push(...nextInternalEvents), nextContext && (context2 = nextContext, contextChangedByEntry = !0), nextChildren && (nextState = cloneMachineSnapshot(nextState, {
              children: nextChildren
            }));
          }
          contextChangedByEntry && (nextState = cloneMachineSnapshot(nextState, {
            context: context2
          }));
          for (let {
            actor,
            input
          } of pendingInvokes)
            actorScope.system.initializeActorRef(actor, typeof input == "function" ? input({
              self: actorScope.self,
              context: nextState.context,
              event,
              input: stateInput,
              output: getEventOutput(event)
            }) : input);
        } catch (error) {
          throw discardSpawnedActors(actorScope), error;
        }
        if (statesForDefaultEntry.has(stateNodeToEnter)) {
          let defaultTransitions = [stateNodeToEnter.initial, ...historyDefaultsByParent.get(stateNodeToEnter) ?? []].filter(Boolean);
          for (let defaultTransition of defaultTransitions) {
            let {
              actions: initialActions,
              context: initialContext,
              input: initialInput,
              internalEvents: initialInternalEvents
            } = getTransitionResult(defaultTransition, nextState, event, actorScope);
            if (initialActions && actions.push(...initialActions), initialInternalEvents?.length && internalQueue.push(...initialInternalEvents), initialContext !== void 0 && (nextState = cloneMachineSnapshot(nextState, {
              context: mergeContextPatch(nextState.context, initialContext)
            })), initialInput && defaultTransition.target)
              for (let targetNode of defaultTransition.target)
                stateInputMap[targetNode.id] = initialInput, stateInputsChanged = !0;
          }
        }
        let [resolvedState, resolvedActions] = resolveActionsWithContext(nextState, event, actorScope, actions);
        if (nextState = resolvedState, actions.length = 0, executableActions.push(...resolvedActions), stateNodeToEnter.type !== "final")
          continue;
        let parent = stateNodeToEnter.parent, ancestorMarker = parent?.type === "parallel" ? parent : parent?.parent, rootCompletionNode = ancestorMarker || stateNodeToEnter;
        for (parent?.type === "compound" && internalQueue.push(createDoneStateEvent(parent.id, stateNodeToEnter.output !== void 0 ? resolveOutput(stateNodeToEnter.output, nextState.context, event, actorScope.self, stateInput) : void 0)); ancestorMarker?.type === "parallel" && !completedNodes.has(ancestorMarker) && isInFinalState(mutStateNodeSet, ancestorMarker); ) {
          completedNodes.add(ancestorMarker);
          let regionOutput = {};
          for (let region of getChildren(ancestorMarker)) {
            if (region.type === "final") {
              regionOutput[region.key] = region.output !== void 0 ? resolveOutput(region.output, nextState.context, event, actorScope.self, stateInputMap[region.id]) : void 0;
              continue;
            }
            if (region.type === "parallel") {
              let regionDoneEvent = internalQueue.find((e) => e.type === "xstate.done.state" && e.stateId === region.id);
              regionOutput[region.key] = regionDoneEvent?.output;
              continue;
            }
            let finalChild = getChildren(region).find((s) => s.type === "final" && mutStateNodeSet.has(s));
            regionOutput[region.key] = finalChild?.output !== void 0 ? resolveOutput(finalChild.output, nextState.context, event, actorScope.self, stateInputMap[finalChild.id]) : void 0;
          }
          internalQueue.push(createDoneStateEvent(ancestorMarker.id, regionOutput)), rootCompletionNode = ancestorMarker, ancestorMarker = ancestorMarker.parent;
        }
        ancestorMarker || (nextState = cloneMachineSnapshot(nextState, {
          status: "done",
          output: getMachineOutput(rootCompletionNode)
        }));
      }
      stateInputsChanged && (nextState = cloneMachineSnapshot(nextState, {
        _stateInputs: stateInputMap
      }));
    }, [resolvedTransitionState, transitionExecutableEffects] = resolveActionsWithContext(nextState, event, actorScope, transitionActions);
    nextState = resolvedTransitionState, executableActions.push(...transitionExecutableEffects), context && context !== currentSnapshot.context && (nextState = cloneMachineSnapshot(nextState, {
      context
    }));
    let transitionContent = nextState.machine._microstepHooks?.transitionContent?.(filteredTransitions, [...mutStateNodeSet]);
    if (transitionContent) {
      let source = filteredTransitions[0].source, [actions, nextContext, raisedEvents, nextChildren] = getStateActionsAndContext(transitionContent, nextState.context, nextState.children, getStateInput(nextState, source.id), "transition", source);
      raisedEvents?.length && internalQueue.push(...raisedEvents), (nextContext || nextChildren) && (nextState = cloneMachineSnapshot(nextState, {
        ...nextContext ? {
          context: nextContext
        } : {},
        ...nextChildren ? {
          children: nextChildren
        } : {}
      }));
      let [resolvedState, effects] = resolveActionsWithContext(nextState, event, actorScope, actions);
      nextState = resolvedState, executableActions.push(...effects);
    }
    (isInitial || changesState) && enterStates();
    let nextStateNodes = [...mutStateNodeSet];
    if (nextState.status === "done") {
      let allExitActions = [];
      nextStateNodes.sort((a, b) => b.order - a.order).forEach((stateNode) => {
        if (stateNode.exit) {
          let stateInput = getStateInput(nextState, stateNode.id), [exitActions, nextContext, nextInternalEvents, nextChildren] = getStateActionsAndContext(stateNode.exit, nextState.context, nextState.children, stateInput, "exit", stateNode);
          (nextContext || nextChildren) && (nextState = cloneMachineSnapshot(nextState, {
            ...nextContext ? {
              context: nextContext
            } : {},
            ...nextChildren ? {
              children: nextChildren
            } : {}
          })), allExitActions.push(...exitActions), nextInternalEvents?.length && internalQueue.push(...nextInternalEvents);
        }
      });
      let [resolvedState, resolvedActions] = resolveActionsWithContext(nextState, event, actorScope, allExitActions);
      nextState = resolvedState, executableActions.push(...resolvedActions);
      let [stoppedState, stopEffects] = stopChildren(nextState, event, actorScope);
      nextState = stoppedState, executableActions.push(...stopEffects);
      let [withoutTimers, cancelEffects] = cancelTimers(nextState, event, actorScope);
      nextState = withoutTimers, executableActions.push(...cancelEffects);
    }
    return historyValue === currentSnapshot.historyValue && currentSnapshot.nodes.length === mutStateNodeSet.size && currentSnapshot.nodes.every((node) => mutStateNodeSet.has(node)) ? nextState.context !== originalContext ? [nextState === currentSnapshot ? cloneMachineSnapshot(nextState) : nextState, executableActions, resolvedTransitions] : [nextState, executableActions, resolvedTransitions] : [cloneMachineSnapshot(nextState, {
      _nodes: nextStateNodes,
      historyValue
    }), executableActions, resolvedTransitions];
  }
}
function getTransitionResult(transition2, snapshot, event, actorScope, options) {
  let transitionArgs, getTransitionArgs = () => transitionArgs ??= isLazyActorScope(actorScope) ? withActorScope({
    context: snapshot.context,
    event,
    output: getEventOutput(event),
    value: snapshot.value,
    children: snapshot.children,
    actions: snapshot.machine.sources.actions,
    actors: snapshot.machine.sources.actors,
    guards: snapshot.machine.sources.guards,
    delays: snapshot.machine.sources.delays,
    reject,
    input: getStateInput(snapshot, transition2.source.id)
  }, actorScope) : {
    context: snapshot.context,
    event,
    output: getEventOutput(event),
    value: snapshot.value,
    children: snapshot.children,
    system: actorScope.system,
    parent: actorScope.self._parent,
    self: actorScope.self,
    actions: snapshot.machine.sources.actions,
    actors: snapshot.machine.sources.actors,
    guards: snapshot.machine.sources.guards,
    delays: snapshot.machine.sources.delays,
    reject,
    input: getStateInput(snapshot, transition2.source.id)
  };
  if (transition2.to) {
    let actions = [], internalEvents = [], attemptedRefProducingEffect = !1, res;
    if (options?.selectionResult?.reusable && (options.resolveActions === !1 || options.selectionResult.operations.length === 0))
      res = options.selectionResult.result;
    else {
      let enqueue = createTransitionEnqueue(actorScope, actions, internalEvents, {
        registeredActors: snapshot.machine.sources.actors,
        actorSubscriptions: !0,
        createActors: options?.resolveActions ?? !0,
        onRefProducingCall: () => {
          attemptedRefProducingEffect = !0;
        }
      }), speculativeSelection = options?.resolveActions === !1 ? beginTransitionSelection(getActorScopeParent(actorScope), "suppress") : void 0;
      try {
        if (options?.selectionResult?.reusable) {
          res = options.selectionResult.result;
          for (let operation of options.selectionResult.operations)
            operation(enqueue);
        } else
          res = transition2.to(getTransitionArgs(), enqueue), assertSyncTransitionResult(res, event, transition2.source.id);
      } finally {
        speculativeSelection?.close(), closeTransitionEnqueue(enqueue);
      }
    }
    if (isRejection(res)) {
      if (assertRejectionResult(res, snapshot.machine.schemas?.rejections), actions.length || internalEvents.length || attemptedRefProducingEffect)
        throw new Error("A rejecting transition cannot enqueue effects. Check rejection conditions before calling enq.");
      return {
        targets: void 0,
        context: void 0,
        actions: void 0,
        internalEvents: void 0,
        input: void 0
      };
    }
    let targets = res?.target ? resolveTarget(transition2.source, toArray(res.target)) : void 0, resolvedInput2 = res?.input ?? (typeof transition2.input == "function" ? transition2.input({
      context: snapshot.context,
      event,
      output: getEventOutput(event)
    }) : transition2.input);
    return {
      targets,
      context: res?.context,
      reenter: res?.reenter,
      actions,
      internalEvents,
      input: resolvedInput2
    };
  }
  let resolvedInput = typeof transition2.input == "function" ? transition2.input({
    context: snapshot.context,
    event,
    output: getEventOutput(event)
  }) : transition2.input, resolvedContext = typeof transition2.context == "function" ? transition2.context(getTransitionArgs()) : transition2.context;
  return {
    targets: transition2.target,
    context: resolvedContext,
    reenter: transition2.reenter,
    actions: void 0,
    internalEvents: void 0,
    input: resolvedInput
  };
}
var InfiniteTransitionError = class extends Error {
  constructor(actorId, event, maxIterations, states) {
    super(xstateError(16, actorId, event.type, maxIterations)), this.actorId = void 0, this.event = void 0, this.maxIterations = void 0, this.states = void 0, this.name = "InfiniteTransitionError", this.actorId = actorId, this.event = event, this.maxIterations = maxIterations, this.states = states.slice();
  }
};
function macrostep(snapshot, event, actorScope, internalQueue, initialMicrosteps = []) {
  if (snapshot.status !== "active" && !initialMicrosteps.length)
    return {
      snapshot,
      microsteps: [[snapshot, [], []]]
    };
  let nextSnapshot = snapshot, microsteps = initialMicrosteps.slice(), handled = !1;
  function removeTerminatedChild(terminalEvent) {
    if (terminalEvent.type !== "xstate.done.actor" && terminalEvent.type !== "xstate.error.actor")
      return;
    let {
      actorId,
      sessionId
    } = terminalEvent;
    if (!actorId)
      return;
    let child = nextSnapshot.children[actorId];
    if (!child || child.sessionId !== void 0 && child.sessionId !== sessionId)
      return;
    let children = {
      ...nextSnapshot.children
    };
    if (delete children[actorId], actorScope.system._unregister(child), nextSnapshot = cloneMachineSnapshot(nextSnapshot, {
      children
    }), microsteps.length) {
      let [, lastEffects, lastTransitions] = microsteps.at(-1);
      microsteps[microsteps.length - 1] = [nextSnapshot, lastEffects, lastTransitions];
    } else
      microsteps.push([nextSnapshot, [], []]);
  }
  function completeMacrostep() {
    if (handled && nextSnapshot === snapshot && (nextSnapshot = cloneMachineSnapshot(snapshot, {}), microsteps.at(-1)?.[0] === snapshot)) {
      let [, lastEffects, lastTransitions] = microsteps.at(-1);
      microsteps[microsteps.length - 1] = [nextSnapshot, lastEffects, lastTransitions];
    }
    let effects = microsteps.flatMap(([, actions]) => actions), starts2 = deriveDeferredStarts(effects), shouldTerminate = (snapshot.status === "active" || initialMicrosteps.length > 0) && (nextSnapshot.status === "done" || nextSnapshot.status === "error");
    if (starts2.length || shouldTerminate) {
      let terminalEffects = shouldTerminate ? [...starts2, createTerminationEffect(actorScope, nextSnapshot)] : starts2;
      if (microsteps.length) {
        let [lastSnapshot, lastEffects, lastTransitions] = microsteps.at(-1);
        microsteps[microsteps.length - 1] = [lastSnapshot, [...lastEffects, ...terminalEffects], lastTransitions];
      } else
        microsteps.push([nextSnapshot, terminalEffects, []]);
    }
    return completeSpawnAllocation(actorScope), {
      snapshot: nextSnapshot,
      microsteps
    };
  }
  function addMicrostep(step, transitions) {
    if (transitions = step[2] ?? transitions, !isInertActorScope(actorScope) && (event.type === XSTATE_INIT || (actorScope.system._hasInspectionObservers?.() ?? !0))) {
      let collectedMicrosteps = actorScope.self._collectedMicrosteps || [];
      collectedMicrosteps.push(...transitions), actorScope.self._collectedMicrosteps = collectedMicrosteps;
    }
    microsteps.push([step[0], step[1], transitions]);
  }
  if (event.type === XSTATE_STOP) {
    let [stoppedChildrenSnapshot, stopEffects] = stopChildren(nextSnapshot, event, actorScope), [withoutTimers, cancelEffects] = cancelTimers(stoppedChildrenSnapshot, event, actorScope);
    return nextSnapshot = cloneMachineSnapshot(withoutTimers, {
      status: "stopped"
    }), addMicrostep([nextSnapshot, [...stopEffects, ...cancelEffects]], []), completeMacrostep();
  }
  let nextEvent = event;
  if (event.type === XSTATE_TIMER) {
    let key = readTimerKey(event), index = key ? nextSnapshot.timers.findIndex((timer2) => matchesTimerKey(timer2, key) && (!("occurrence" in event) || timer2.occurrence === event.occurrence)) : -1;
    if (index === -1)
      return completeMacrostep();
    let timer = nextSnapshot.timers[index], timers = nextSnapshot.timers.filter((_, i) => i !== index);
    if (nextSnapshot = cloneMachineSnapshot(nextSnapshot, {
      timers
    }), timer.type === "@xstate.raise")
      internalQueue.push(timer.event), addMicrostep([nextSnapshot, []], []);
    else {
      let target = timer.target === "self" ? actorScope.self : timer.target;
      addMicrostep([nextSnapshot, [createSendToEffect(actorScope, target, timer.event)]], []);
    }
  }
  if (nextEvent.type !== XSTATE_INIT && nextEvent.type !== XSTATE_TIMER) {
    let currentEvent = nextEvent, isErr = isErrorEvent(currentEvent), selectionResults = /* @__PURE__ */ new Map(), transitions = nextSnapshot.machine.getTransitionData(nextSnapshot, currentEvent, actorScope, selectionResults), rejected = [...selectionResults.values()].some((result2) => isRejection(result2.result));
    if (isErr && !transitions.length && !rejected)
      return currentEvent.type === "xstate.error.actor" && !matchesActorSession(currentEvent, nextSnapshot, currentEvent.actorId) || (nextSnapshot = cloneMachineSnapshot(snapshot, {
        status: "error",
        error: currentEvent.error
      }), addMicrostep([nextSnapshot, []], []), removeTerminatedChild(currentEvent)), completeMacrostep();
    handled = transitions.length > 0 || rejected;
    let step = microstep(
      transitions,
      snapshot,
      actorScope,
      nextEvent,
      !1,
      // isInitial
      internalQueue,
      selectionResults
    );
    nextSnapshot = step[0], addMicrostep(step, transitions), removeTerminatedChild(currentEvent);
  }
  if (!internalQueue.length && snapshot.machine._hasEventlessTransitions === !1)
    return completeMacrostep();
  let shouldSelectEventlessTransitions = event.type !== XSTATE_TIMER, maxIterations = snapshot.machine.options?.maxIterations ?? 1 / 0, iterationCount = 0, recentStates = [];
  for (; nextSnapshot.status === "active"; ) {
    if (iterationCount++, iterationCount > maxIterations)
      throw new InfiniteTransitionError(actorScope.self?.id, event, maxIterations, recentStates);
    recentStates.push(nextSnapshot.value), recentStates.length > 5 && recentStates.shift();
    let selectionResults, enabledTransitions = [];
    shouldSelectEventlessTransitions && (selectionResults = /* @__PURE__ */ new Map(), enabledTransitions = selectEventlessTransitions(nextSnapshot, nextEvent, actorScope, selectionResults));
    let previousState = enabledTransitions.length ? nextSnapshot : void 0, raisedEvents = nextSnapshot.machine._microstepHooks?.drain(actorScope.self);
    if (raisedEvents?.length && internalQueue.push(...raisedEvents), !enabledTransitions.length) {
      if (!internalQueue.length)
        break;
      nextEvent = internalQueue.shift(), selectionResults = /* @__PURE__ */ new Map(), enabledTransitions = nextSnapshot.machine.getTransitionData(nextSnapshot, nextEvent, actorScope, selectionResults);
    }
    let step = microstep(enabledTransitions, nextSnapshot, actorScope, nextEvent, !1, internalQueue, selectionResults);
    nextSnapshot = step[0], shouldSelectEventlessTransitions = nextSnapshot !== previousState, addMicrostep(step, enabledTransitions), removeTerminatedChild(nextEvent);
  }
  return completeMacrostep();
}
function resolveStateValue(rootNode, stateValue) {
  let allStateNodes = getAllStateNodes(getStateNodes(rootNode, stateValue));
  return getStateValue(rootNode, allStateNodes);
}
function hasEffect(transition2, context, event, snapshot, actorScope) {
  return transition2.to ? evaluateTransitionFunction(transition2.to, context, event, snapshot, actorScope, snapshot.machine.sources, transition2.source.id).enabled : !1;
}
function assertSyncTransitionResult(res, event, sourceId, kind) {
  if (res && typeof res.then == "function")
    throw Promise.resolve(res).catch(() => {
    }), new Error(xstateError(17, kind ?? "transition", sourceId, event.type));
}
function createTransitionSelection(parent) {
  let selection = beginTransitionSelection(parent), {
    frame
  } = selection, operations = [], closed = !1, record = (operation) => {
    if (closed)
      return void 0;
    operations.push(operation);
  }, abortRefProducingCall = () => {
    if (closed)
      return void 0;
    throw frame.requiresReevaluation = !0, transitionEffectSignal;
  }, enqueue = createEnqueueObject({
    cancel: (...args) => record((enq) => enq.cancel(...args)),
    emit: (...args) => record((enq) => enq.emit(...args)),
    log: (...args) => record((enq) => enq.log(...args)),
    raise: (event, options) => {
      if (closed)
        return void 0;
      assertRaiseEvent(event), record((enq) => enq.raise(event, options));
    },
    sendTo: (...args) => record((enq) => enq.sendTo(...args)),
    stop: (...args) => record((enq) => enq.stop(...args)),
    spawn: abortRefProducingCall,
    listen: abortRefProducingCall,
    subscribeTo: abortRefProducingCall
  }, (...args) => record((enq) => enq(...args)));
  return {
    frame,
    enqueue,
    operations,
    close() {
      closed = !0, selection.close();
    }
  };
}
function evaluateTransitionFunction(transitionTo, context, event, snapshot, actorScope, sources, sourceId) {
  let res, selection = createTransitionSelection(getActorScopeParent(actorScope));
  try {
    res = transitionTo(withActorScope({
      context,
      event,
      output: getEventOutput(event),
      value: snapshot.value,
      children: snapshot.children,
      actions: sources.actions,
      actors: sources.actors,
      guards: sources.guards,
      delays: sources.delays,
      reject,
      input: getStateInput(snapshot, sourceId)
    }, actorScope), selection.enqueue);
  } catch (err) {
    if (err === transitionEffectSignal)
      return {
        enabled: !0,
        result: void 0,
        reusable: !1
      };
    throw err;
  } finally {
    selection.close();
  }
  if (assertSyncTransitionResult(res, event, sourceId), isRejection(res) && (assertRejectionResult(res, snapshot.machine.schemas?.rejections), selection.operations.length || selection.frame.requiresReevaluation))
    throw new Error("A rejecting transition cannot enqueue effects. Check rejection conditions before calling enq.");
  return selection.frame.requiresReevaluation ? {
    enabled: !0,
    result: void 0,
    reusable: !1
  } : {
    enabled: res !== void 0 || selection.operations.length > 0,
    result: res,
    reusable: !0,
    operations: selection.operations
  };
}
function stopChildren(snapshot, event, actorScope) {
  let children;
  if (!snapshot.children || (children = Object.values(snapshot.children).filter(Boolean)).length === 0)
    return [snapshot, []];
  let actions = [], enqueue = createTransitionEnqueue(actorScope, actions, []);
  for (let child of children)
    enqueue.stop(child);
  return resolveActionsWithContext(snapshot, event, actorScope, actions);
}
function cancelTimers(snapshot, event, actorScope) {
  if (!snapshot.timers.length)
    return [snapshot, []];
  let actions = [], enqueue = createTransitionEnqueue(actorScope, actions, []);
  for (let timer of snapshot.timers)
    enqueue.cancel(getTimerKey(timer));
  return resolveActionsWithContext(snapshot, event, actorScope, actions);
}
function selectEventlessTransitions(snapshot, event, actorScope, selectionResults) {
  snapshot.machine._microstepHooks?.begin(actorScope.self), selectionResults ??= /* @__PURE__ */ new Map();
  let enabledTransitionSet = /* @__PURE__ */ new Set(), atomicStates = snapshot.nodes.filter(isAtomicStateNode).sort((a, b) => a.order - b.order);
  for (let atomicStateNode of atomicStates)
    loop: for (let stateNode = atomicStateNode; stateNode; stateNode = stateNode.parent)
      if (stateNode.always) {
        for (let transition2 of stateNode.always)
          if (evaluateCandidate(transition2, event, snapshot, stateNode, actorScope, selectionResults)) {
            let result2 = selectionResults?.get(transition2);
            isRejection(result2?.result) || enabledTransitionSet.add(transition2);
            break loop;
          }
      }
  return removeConflictingTransitions(Array.from(enabledTransitionSet), new Set(snapshot.nodes), snapshot, createTransitionResultResolver(snapshot, event, actorScope, !1, selectionResults));
}
function evaluateCandidate(candidate, event, snapshot, stateNode, actorScope, selectionResults) {
  if (candidate.matches && !matchesEvent(event, candidate.matches) || candidate._eventMatcher && !candidate._eventMatcher(event, snapshot))
    return !1;
  if (candidate.guard) {
    let guardArgs = withActorSelfAndParent({
      context: snapshot.context,
      event,
      output: getEventOutput(event),
      children: snapshot.children,
      actions: stateNode.machine.sources.actions,
      actors: stateNode.machine.sources.actors,
      guards: stateNode.machine.sources.guards,
      delays: stateNode.machine.sources.delays,
      _snapshot: snapshot
    }, actorScope);
    if (!candidate.guard(guardArgs))
      return !1;
  }
  if (candidate.to) {
    let cachedEvaluation = selectionResults?.get(candidate);
    if (cachedEvaluation)
      return cachedEvaluation.enabled;
    let evaluation = evaluateTransitionFunction(candidate.to, snapshot.context, event, snapshot, actorScope, stateNode.machine.sources, candidate.source.id);
    return selectionResults?.set(candidate, evaluation), evaluation.enabled;
  }
  return !0;
}
var emptySnapshotRecord = Object.freeze({}), emptyTimers = Object.freeze([]);
function compactTimers(timers) {
  return timers?.length ? timers : emptyTimers;
}
function compactSnapshotRecord(value2) {
  return value2 === emptySnapshotRecord || value2 && Object.keys(value2).length ? value2 : emptySnapshotRecord;
}
function isMachineSnapshot(value2) {
  return !!value2 && typeof value2 == "object" && "machine" in value2 && "value" in value2;
}
var machineSnapshotMatches = function(testValue) {
  if (typeof testValue == "string" && isStateId(testValue)) {
    let stateNode = this.machine.getStateNodeById(testValue);
    return this.nodes.includes(stateNode);
  }
  return matchesState(testValue, this.value);
}, machineSnapshotHasTag = function(tag) {
  return this.tags.has(tag);
}, machineSnapshotCan = function(event) {
  return this.machine?._canTransition(this, event) ?? !1;
}, machineSnapshotCheck = function(event) {
  return this.machine?._checkTransition(this, event) ?? {
    status: "unhandled"
  };
}, machineSnapshotToJSON = function() {
  let {
    nodes,
    _stateInputs,
    _nextTimerId,
    _nextTimerOccurrence,
    _nextActorIds,
    tags,
    machine,
    getMeta: getMeta2,
    getInputs: getInputs2,
    toJSON: toJSON2,
    can: can2,
    check: check2,
    hasTag: hasTag2,
    matches: matches2,
    ...jsonValues
  } = this;
  return {
    ...jsonValues,
    tags: Array.from(tags)
  };
}, machineSnapshotGetMeta = function() {
  let meta = {};
  for (let stateNode of this.nodes)
    stateNode.meta !== void 0 && (meta[stateNode.id] = stateNode.meta);
  return meta;
}, machineSnapshotGetInputs = function() {
  return this._stateInputs;
};
function collectTags(stateNodes) {
  let tags = /* @__PURE__ */ new Set();
  for (let stateNode of stateNodes)
    for (let tag of stateNode.tags)
      tags.add(tag);
  return tags;
}
function createMachineSnapshot(config, machine, actorRef) {
  let snapshot = {
    status: config.status,
    output: config.output,
    error: config.error,
    machine,
    context: config.context,
    nodes: config._nodes,
    value: config.value ?? getStateValue(machine.root, config._nodes),
    tags: collectTags(config._nodes),
    children: compactSnapshotRecord(config.children),
    timers: compactTimers(config.timers),
    historyValue: compactSnapshotRecord(config.historyValue),
    _stateInputs: compactSnapshotRecord(config._stateInputs),
    _nextTimerId: config._nextTimerId ?? 0,
    _nextTimerOccurrence: config._nextTimerOccurrence ?? 0,
    _nextActorIds: config._nextActorIds,
    matches: machineSnapshotMatches,
    hasTag: machineSnapshotHasTag,
    can: machineSnapshotCan,
    check: machineSnapshotCheck,
    getMeta: machineSnapshotGetMeta,
    getInputs: machineSnapshotGetInputs,
    toJSON: machineSnapshotToJSON
  };
  return actorRef && setSnapshotActorRef(snapshot, actorRef), snapshot;
}
function cloneMachineSnapshot(snapshot, config = {}) {
  let configWithSnapshot = {
    ...snapshot,
    ...config
  };
  if ((config._nodes ?? snapshot.nodes) === snapshot.nodes) {
    let clonedSnapshot2 = {
      status: configWithSnapshot.status,
      output: configWithSnapshot.output,
      error: configWithSnapshot.error,
      machine: snapshot.machine,
      context: configWithSnapshot.context,
      nodes: snapshot.nodes,
      value: snapshot.value,
      tags: snapshot.tags,
      children: compactSnapshotRecord(configWithSnapshot.children),
      timers: compactTimers(configWithSnapshot.timers),
      historyValue: compactSnapshotRecord(configWithSnapshot.historyValue),
      _stateInputs: compactSnapshotRecord(configWithSnapshot._stateInputs),
      _nextTimerId: configWithSnapshot._nextTimerId ?? 0,
      _nextTimerOccurrence: configWithSnapshot._nextTimerOccurrence ?? 0,
      _nextActorIds: configWithSnapshot._nextActorIds,
      matches: machineSnapshotMatches,
      hasTag: machineSnapshotHasTag,
      can: machineSnapshotCan,
      check: machineSnapshotCheck,
      getMeta: machineSnapshotGetMeta,
      getInputs: machineSnapshotGetInputs,
      toJSON: machineSnapshotToJSON
    };
    return copySnapshotActorRef(snapshot, clonedSnapshot2), clonedSnapshot2;
  }
  let clonedSnapshot = createMachineSnapshot({
    ...configWithSnapshot,
    value: void 0
  }, snapshot.machine);
  return copySnapshotActorRef(snapshot, clonedSnapshot), clonedSnapshot;
}
function serializeHistoryValue(historyValue) {
  let result2 = {};
  for (let key in historyValue) {
    let value2 = historyValue[key];
    Array.isArray(value2) && (result2[key] = value2.map((item) => ({
      id: item.id
    })));
  }
  return result2;
}
function getPersistedSnapshot(snapshot, options) {
  let {
    nodes,
    _stateInputs,
    _nextTimerId,
    _nextTimerOccurrence,
    _nextActorIds,
    tags,
    machine,
    children,
    timers,
    context,
    can: can2,
    check: check2,
    hasTag: hasTag2,
    matches: matches2,
    getMeta: getMeta2,
    getInputs: getInputs2,
    toJSON: toJSON2,
    ...jsonValues
  } = snapshot, childrenJson = {}, timersJson = [], snapshotActor = getSnapshotActorRef(snapshot)?.actor, persistInvocation = snapshotActor && "simulate" in snapshotActor && !!snapshotActor.simulate, embedChildren = options?.embedChildren !== !1;
  for (let id in children) {
    let child = children[id], sourceKey = typeof child.src == "string" ? child.src : void 0, invoked = sourceKey === void 0 && child._invoked === !0 && nodes.some((node) => node.invoke.some((def) => def.id === id));
    if (sourceKey === void 0 && !invoked && (!options || !("__unsafeAllowInlineActors" in options)))
      throw new Error(xstateError(41, id));
    let embed = embedChildren && !isRemoteActorRef(child);
    if (!embed && sourceKey === void 0)
      throw new Error(xstateError(42, id));
    childrenJson[id] = {
      address: child.address,
      // The explicit marker disambiguates a by-address reference from a child
      // whose own persisted snapshot happens to be undefined.
      ...embed ? {
        snapshot: child.getPersistedSnapshot(options)
      } : {
        remote: !0,
        // A remote handle's sessionId IS the host-supplied incarnation
        // token, round-tripped verbatim. A local child persisted by
        // address never stamps its own sessionId: that value is this
        // incarnation's, not a durable identity, and it would make
        // persisted snapshots nondeterministic across replays.
        incarnation: isRemoteActorRef(child) ? child.sessionId : void 0
      },
      ...invoked ? {} : {
        src: child.src
      },
      ...persistInvocation && embed && !invoked && child._invoked === !0 ? {
        invoked: !0
      } : {},
      registryKey: child.registryKey,
      syncSnapshot: child._syncSnapshot
    };
  }
  let scheduledTimers = snapshotActor?.system?._clock?.now ? void 0 : snapshotActor?.system?._snapshot?._scheduledTimers;
  for (let timer of timers) {
    let event = timer.event;
    event.type === "xstate.timeout.actor" && (event = {
      ...event
    }, delete event.sessionId);
    let target;
    if (timer.target === "self")
      target = "self";
    else if (isSerializedActorRef(timer.target))
      target = {
        ...timer.target
      };
    else {
      let childId = Object.entries(children).find(([, child]) => child === timer.target)?.[0];
      if (childId)
        target = childId;
      else if (timer.target === getSnapshotActorRef(snapshot)?.actor._parent)
        target = {
          type: "parent"
        };
      else
        throw new Error(xstateError(43, timer.target.id));
    }
    let scheduled = scheduledTimers?.[getScheduledTimerKey(snapshotActor, getTimerKey(timer))], scheduledAt = scheduled ? scheduled.dueAt - timer.delay : getTimerStart(timer);
    timersJson.push({
      ...timer.occurrence !== void 0 && {
        occurrence: timer.occurrence
      },
      ...timer.id !== void 0 && {
        id: timer.id
      },
      ...timer.seq !== void 0 && {
        seq: timer.seq
      },
      delay: timer.delay,
      type: timer.type,
      event,
      target,
      ...scheduledAt !== void 0 && {
        scheduledAt
      }
    });
  }
  let persisted = {
    ...jsonValues,
    context: persistContext(context, () => getSnapshotActorRef(snapshot)?.actor.id ?? machine.id),
    children: childrenJson,
    timers: timersJson,
    historyValue: serializeHistoryValue(jsonValues.historyValue)
  };
  return _stateInputs && Object.keys(_stateInputs).length > 0 && (persisted.stateInputs = _stateInputs), persisted.nextTimerId = _nextTimerId, _nextTimerOccurrence > 0 && (persisted.nextTimerOccurrence = _nextTimerOccurrence), _nextActorIds && Object.keys(_nextActorIds).length > 0 && (persisted.nextActorIds = _nextActorIds), machine.version !== void 0 && (persisted.machine = {
    id: machine.id,
    version: machine.version
  }), persisted;
}
function persistContext(contextPart, getActorId, path = "context", ancestors = []) {
  ancestors.push(contextPart);
  let copy;
  for (let key in contextPart) {
    let value2 = contextPart[key];
    if (value2 && typeof value2 == "object")
      if (isActorRefLike(value2))
        copy ??= Array.isArray(contextPart) ? contextPart.slice() : {
          ...contextPart
        }, copy[key] = {
          "@actor": value2.address
        };
      else {
        let valuePath = Array.isArray(contextPart) ? `${path}[${key}]` : `${path}.${key}`;
        if (ancestors.includes(value2))
          throw new Error(xstateError(44, getActorId(), valuePath));
        let result2 = persistContext(value2, getActorId, valuePath, ancestors);
        result2 !== value2 && (copy ??= Array.isArray(contextPart) ? contextPart.slice() : {
          ...contextPart
        }, copy[key] = result2);
      }
  }
  return ancestors.pop(), copy ?? contextPart;
}
var symbolObservable = typeof Symbol == "function" && Symbol.observable || "@@observable";
function assertValid(validator, request) {
  let error = validator.check(request);
  if (error)
    throw error;
}
var executingCustomAction = !1, emptyInspectionRecords = Object.freeze([]), reservedMachineEventTypes = {
  "xstate.done.actor": !0,
  "xstate.error.actor": !0,
  "xstate.error.execution": !0,
  "xstate.snapshot.actor": !0,
  "xstate.done.state": !0,
  "xstate.after": !0,
  "xstate.timeout.state": !0,
  "xstate.timeout.actor": !0,
  [XSTATE_TIMER]: !0
}, ProcessingStatus = /* @__PURE__ */ (function(ProcessingStatus2) {
  return ProcessingStatus2[ProcessingStatus2.NotStarted = 0] = "NotStarted", ProcessingStatus2[ProcessingStatus2.Running = 1] = "Running", ProcessingStatus2[ProcessingStatus2.Stopped = 2] = "Stopped", ProcessingStatus2;
})({}), defaultOptions = Object.freeze({
  clock: {
    setTimeout: (fn2, ms) => setTimeout(fn2, ms),
    clearTimeout: (id) => clearTimeout(id)
  },
  logger: console.log.bind(console)
});
function safeCall(fn2, arg) {
  try {
    fn2?.(arg);
  } catch (err) {
    reportUnhandledError(err);
  }
}
function executeExecutableEffects(effects, actorScope) {
  if (effects?.length)
    for (let effect2 of effects)
      actorScope.actionExecutor(effect2);
}
function createActorRef(logic, options) {
  return new Actor(logic, options);
}
function initializeActorRef(actor, input) {
  actor._initialize(input);
}
function discardActorRef(actor) {
  actor._discard();
}
var Actor = class _Actor {
  /**
   * The deterministic logical address of this actor within its system: the
   * `/`-joined path of actor ids from the root. Stable across persistence and
   * restore, unlike `sessionId`, which identifies one incarnation.
   *
   * `/` separates segments, so an id containing one (a state name with a
   * slash reaches its invoked child's id) is percent-encoded to keep the
   * path unambiguous.
   */
  get address() {
    return this._address ??= this._parent ? `${this._parent.address}/${encodeAddressSegment(this.id)}` : encodeAddressSegment(this.id);
  }
  /** The system to which this actor belongs. */
  get trigger() {
    return this._trigger ??= new Proxy({}, {
      get: (_, eventType) => (payload) => {
        this.send({
          ...payload,
          type: eventType
        });
      }
    });
  }
  get send() {
    return this._boundSend ??= this._sendPublic.bind(this);
  }
  /**
   * Creates a new actor instance for the given logic with the provided options,
   * if any.
   *
   * @param logic The logic to create an actor from
   * @param options Actor options
   */
  constructor(logic, options) {
    this.logic = logic, this._snapshot = void 0, this.clock = void 0, this.options = void 0, this.id = void 0, this._boundProcess = void 0, this.mailbox = void 0, this._mailboxStarted = !1, this.observers = void 0, this._errorObserved = !1, this.eventListeners = void 0, this.logger = void 0, this._processingStatus = ProcessingStatus.NotStarted, this._forceDeferredActions = !1, this._parent = void 0, this._syncSnapshot = void 0, this.ref = void 0, this._actorScope = void 0, this._lastSourceRef = void 0, this._collectedMicrosteps = void 0, this._collectedActions = void 0, this._collectedSent = void 0, this._inTransition = !1, this._initialEffects = void 0, this.registryKey = void 0, this.sessionId = void 0, this._address = void 0, this.system = void 0, this.simulate = void 0, this._trigger = void 0, this._boundSend = void 0, this.src = void 0, this._deferred = void 0, this._restored = !1, this._warnedUnhandledTypes = void 0;
    let resolvedOptions = options ? {
      ...defaultOptions,
      ...options
    } : defaultOptions, {
      clock,
      logger,
      parent,
      syncSnapshot,
      id,
      registryKey,
      inspect
    } = resolvedOptions;
    this.system = parent ? parent.system : resolvedOptions._systemRef?.current ?? createRuntimeSystem(this, {
      clock,
      logger,
      createActorRef,
      initializeActorRef,
      discardActorRef
    }), !parent && resolvedOptions._systemRef && !resolvedOptions._systemRef.current && (resolvedOptions._systemRef.current = this.system, resolvedOptions._systemRef.initialize?.()), inspect && !parent && this.system.inspect(toObserver(inspect)), resolvedOptions.onRejectedEvent && !parent && this.system.onRejectedEvent(resolvedOptions.onRejectedEvent), this.sessionId = resolvedOptions._sessionId ?? bookSessionId(this.system), this.id = resolveActorId(this.system, id, {
      parent,
      src: resolvedOptions.src ?? logic
    }), this.logger = options?.logger ?? this.system._logger, this.clock = options?.clock ?? this.system._clock, this._parent = parent, this._syncSnapshot = syncSnapshot, this.options = resolvedOptions, this.src = resolvedOptions.src ?? logic, resolvedOptions.simulate === !0 && (this.simulate = {
      childDone: ({
        id: id2,
        output
      }) => this._simulateChildDone(id2, output)
    }), this.ref = this, this._actorScope = this, registryKey && (this.registryKey = registryKey, this.system._set(registryKey, this)), this._collectedMicrosteps = void 0, resolvedOptions._deferInitialization || this._initialize();
  }
  /** @internal Initializes a reserved invoke reference after parent entry. */
  _initialize(input = this.options.input) {
    input !== this.options.input && (this.options = {
      ...this.options,
      input
    });
    let options = this.options, registryKey = this.registryKey, restore = options._restore;
    this._restored = restore !== void 0;
    try {
      if (restore)
        this._setSnapshot(restore.restore(this._actorScope));
      else if (!options?._inert) {
        this._inTransition = !0;
        try {
          let [snapshot, effects] = finalizeTransitionResult(this._actorScope, void 0, this.logic.initialTransition(this.options?.input, this._actorScope));
          this._setSnapshot(snapshot), this._initialEffects = effects.length ? effects : void 0;
        } finally {
          this._inTransition = !1;
        }
      }
    } catch (err) {
      this._setSnapshot(restore?.error?.(err) ?? {
        status: "error",
        output: void 0,
        error: err
      }), this._deferred && (this._deferred.length = 0);
    }
    registryKey && this._snapshot.status !== "active" && this.system._unregister(this), (this.system._hasInspectionObservers?.() ?? !0) && this.system._sendInspectionEvent({
      type: "@xstate.actor",
      actorRef: this,
      parentRef: this._parent,
      id: this.id,
      src: this.src,
      snapshot: this._snapshot
    });
  }
  /** @internal */
  _getLogger() {
    return this.logger;
  }
  get self() {
    return this;
  }
  get defer() {
    let defer = (fn2) => this._defer(fn2);
    return Object.defineProperty(this, "defer", {
      value: defer
    }), defer;
  }
  get stopChild() {
    let stopChild = (child) => this._stopChild(child);
    return Object.defineProperty(this, "stopChild", {
      value: stopChild
    }), stopChild;
  }
  get emit() {
    let emit2 = (event) => publishEmittedEvent(this, event, this.system);
    return Object.defineProperty(this, "emit", {
      value: emit2
    }), emit2;
  }
  get actionExecutor() {
    let actionExecutor = (action) => this._executeAction(action);
    return Object.defineProperty(this, "actionExecutor", {
      value: actionExecutor
    }), actionExecutor;
  }
  /** @internal */
  _isRunning() {
    return this._processingStatus === ProcessingStatus.Running;
  }
  /** @internal */
  _defer(fn2) {
    (this._deferred ??= []).push(fn2);
  }
  /** @internal */
  _stopChild(child) {
    if (child._parent !== this)
      throw new Error(xstateError(47, child.id, this.id));
    child._stop();
  }
  /** @internal */
  _executeAction(action) {
    let exec = () => {
      (this.system._hasInspectionObservers?.() ?? !0) && (this._collectedActions ??= []).push({
        type: action.type,
        params: action.params
      });
      let saveExecutingCustomAction = executingCustomAction;
      try {
        executingCustomAction = !0;
        let result2 = action.exec();
        result2 && typeof result2.then == "function" && Promise.resolve(result2).catch((err) => {
          this._processingStatus !== ProcessingStatus.Stopped && this._recoverOrError(err);
        });
      } finally {
        executingCustomAction = saveExecutingCustomAction;
      }
    };
    this._processingStatus === ProcessingStatus.Running && !this._forceDeferredActions ? exec() : (this._deferred ??= []).push(exec);
  }
  /** Associates each live snapshot with this actor for later pure transitions. */
  _setSnapshot(snapshot) {
    let previousSnapshot = this._snapshot;
    this._snapshot = snapshot, setSnapshotActorRef(snapshot, this, this.system, previousSnapshot);
  }
  _setErrorSnapshot(err, snapshot = this._snapshot) {
    this._setSnapshot({
      ...snapshot,
      status: "error",
      error: err
    });
  }
  /** Recover via the logic's error event if possible; otherwise error out. */
  _recoverOrError(err, snapshot, previousSnapshot) {
    return this._tryHandleExecutionError(err, snapshot) ? !0 : (this._setErrorSnapshot(err), this._error(err, previousSnapshot), !1);
  }
  _tryHandleExecutionError(err, snapshot = this._snapshot) {
    let errorEvent = this.logic.getExecutionErrorEvent?.(snapshot, err);
    if (!errorEvent)
      return !1;
    let inTransition = this._inTransition;
    this._inTransition = !0;
    try {
      let [nextSnapshot, effects] = finalizeTransitionResult(this._actorScope, snapshot, this.logic.transition(snapshot, errorEvent, this._actorScope));
      return this._setSnapshot(nextSnapshot), executeExecutableEffects(effects, this._actorScope), this.update(nextSnapshot, errorEvent), !0;
    } catch {
      return !1;
    } finally {
      this._inTransition = inTransition;
    }
  }
  _next(snapshot) {
    for (let observer of this.observers ?? emptyInspectionRecords)
      safeCall(observer.next, snapshot);
  }
  update(snapshot, event) {
    this._setSnapshot(snapshot);
    let deferred = this._deferred;
    for (let i = 0; i < (deferred?.length ?? 0); i++) {
      let deferredFn = deferred[i];
      try {
        deferredFn();
      } catch (err) {
        if (deferred.length = 0, this._tryHandleExecutionError(err, snapshot))
          return;
        this._setErrorSnapshot(err, snapshot), this._error(err);
        break;
      }
    }
    switch (deferred && (deferred.length = 0), this._snapshot.status) {
      case "active":
        this._next(snapshot);
        break;
    }
    this._inspectTransition(this._snapshot, event);
  }
  /** @internal Emits the transition inspection event; used by the pure
   * `transition()` path for snapshots driven outside a live actor. */
  _inspectTransition(snapshot, event) {
    (this.system._hasInspectionObservers?.() ?? !0) && this.system._sendInspectionEvent({
      type: "@xstate.transition",
      actorRef: this,
      event,
      sourceRef: this._lastSourceRef,
      targetRef: this,
      snapshot,
      microsteps: this._collectedMicrosteps ?? emptyInspectionRecords,
      actions: this._collectedActions ?? emptyInspectionRecords,
      sent: this._collectedSent ?? emptyInspectionRecords,
      eventType: event.type
    }), this._collectedMicrosteps = void 0, this._collectedActions = void 0, this._collectedSent = void 0;
  }
  _flushInitialEffects() {
    if (!this._initialEffects?.length)
      return !0;
    this._forceDeferredActions = !0;
    try {
      return executeExecutableEffects(this._initialEffects, this._actorScope), this._initialEffects = void 0, !0;
    } catch (err) {
      return this._initialEffects = void 0, this._deferred && (this._deferred.length = 0), this._recoverOrError(err), this._snapshot.status === "active";
    } finally {
      this._forceDeferredActions = !1;
    }
  }
  /**
   * Subscribe an observer to an actor’s snapshot values.
   *
   * @remarks
   * The observer will receive the actor’s snapshot value when it is emitted.
   * The observer can be:
   *
   * - A plain function that receives the latest snapshot, or
   * - An observer object whose `.next(snapshot)` method receives the latest
   *   snapshot
   *
   * @example
   *
   * ```ts
   * // Observer as a plain function
   * const subscription = actor.subscribe((snapshot) => {
   *   console.log(snapshot);
   * });
   * ```
   *
   * @example
   *
   * ```ts
   * // Observer as an object
   * const subscription = actor.subscribe({
   *   next(snapshot) {
   *     console.log(snapshot);
   *   },
   *   error(err) {
   *     // ...
   *   },
   *   complete() {
   *     // ...
   *   }
   * });
   * ```
   *
   * The return value of `actor.subscribe(observer)` is a subscription object
   * that has an `.unsubscribe()` method. You can call
   * `subscription.unsubscribe()` to unsubscribe the observer:
   *
   * @example
   *
   * ```ts
   * const subscription = actor.subscribe((snapshot) => {
   *   // ...
   * });
   *
   * // Unsubscribe the observer
   * subscription.unsubscribe();
   * ```
   *
   * When the actor is stopped, all of its observers will automatically be
   * unsubscribed.
   *
   * @param observer - Either a plain function that receives the latest
   *   snapshot, or an observer object whose `.next(snapshot)` method receives
   *   the latest snapshot
   */
  subscribe(nextListenerOrObserver, errorListener, completeListener) {
    let observer = toObserver(nextListenerOrObserver, errorListener, completeListener);
    if (this._processingStatus !== ProcessingStatus.Stopped)
      (this.observers ??= /* @__PURE__ */ new Set()).add(observer);
    else
      switch (this._snapshot.status) {
        case "done":
          safeCall(observer.complete);
          break;
        case "error": {
          let err = this._snapshot.error;
          observer.error ? (observer.passive || (this._errorObserved = !0), safeCall(observer.error, err)) : reportUnhandledError(err);
          break;
        }
      }
    return {
      unsubscribe: () => {
        this.observers?.delete(observer);
      }
    };
  }
  on(type, handler) {
    let listeners = this.eventListeners?.get(type);
    return listeners || (listeners = /* @__PURE__ */ new Set(), (this.eventListeners ??= /* @__PURE__ */ new Map()).set(type, listeners)), listeners.add(handler), {
      unsubscribe: () => {
        listeners.delete(handler);
      }
    };
  }
  select(selector, equalityFn = Object.is) {
    return {
      subscribe: (observerOrFn, errorListener, completeListener) => {
        let observer = toObserver(observerOrFn, errorListener, completeListener), selected = selector(this.getSnapshot());
        return this.subscribe({
          next: (snapshot) => {
            let next = selector(snapshot);
            equalityFn(selected, next) || (selected = next, observer.next?.(next));
          },
          error: observer.error,
          complete: observer.complete
        });
      },
      get: () => selector(this.getSnapshot())
    };
  }
  /** Starts the Actor from the initial state */
  start() {
    let inTransition = this._inTransition;
    this._inTransition = !0;
    try {
      return this._start();
    } finally {
      this._inTransition = inTransition;
    }
  }
  _start() {
    if (this._processingStatus === ProcessingStatus.Running)
      return this;
    if (this._processingStatus === ProcessingStatus.Stopped) {
      let status2 = this._snapshot.status;
      if (status2 === "done" || status2 === "error")
        return this;
      throw new Error(xstateError(48, this.id));
    }
    switch (this._syncSnapshot && this.subscribe({
      next: (snapshot) => {
        snapshot.status === "active" && relayChildLifecycleEvent(this, this._parent, {
          type: "xstate.snapshot.actor",
          actorId: this.id,
          sessionId: this.sessionId,
          snapshot
        });
      },
      error: () => {
      }
    }), this.system._register(this.sessionId, this), this.registryKey && this.system._set(this.registryKey, this), this._processingStatus = ProcessingStatus.Running, this._lastSourceRef = this._parent, this._snapshot.status) {
      case "done":
        return this._restored ? (this._next(this._snapshot), this._stopProcedure(), this._complete(), this) : this._flushInitialEffects() ? (this.update(this._snapshot, createInitEvent(this.options.input)), this) : this;
      case "error":
        return this._error(this._snapshot.error), this;
      case "stopped":
        return this._stopProcedure(), this._complete(), this;
    }
    if (this._parent || this.system.start(), !this._flushInitialEffects())
      return this;
    if (this.logic.start)
      try {
        this.logic.start(this._snapshot, this._actorScope, {
          restored: this._restored
        });
      } catch (err) {
        return this._setErrorSnapshot(err), this._error(err), this;
      }
    if (!this._restored && !this._deferred?.length && !this.observers?.size && !(this.system._hasInspectionObservers?.() ?? !0) ? (refreshSnapshotActorRefRoot(this._snapshot, this, this.system) || this._setSnapshot(this._snapshot), this._collectedMicrosteps = void 0, this._collectedActions = void 0, this._collectedSent = void 0) : this.update(this._snapshot, createInitEvent(this.options.input)), this._restored) {
      let timers = this._snapshot.timers ?? [], wallClock = !this.system._clock.now, now = Date.now();
      for (let timer of timers) {
        let delay = wallClock && timer.scheduledAt !== void 0 ? Math.min(timer.delay, Math.max(0, timer.scheduledAt + timer.delay - now)) : timer.delay;
        this.system.scheduleTimer(this, {
          ...getTimerKey(timer),
          occurrence: timer.occurrence
        }, delay);
      }
      this._restored = !1;
    }
    return this._mailboxStarted = !0, this.mailbox?.start(), this;
  }
  _process(item) {
    let inTransition = this._inTransition;
    this._inTransition = !0;
    try {
      this._processEvent(item);
    } finally {
      this._inTransition = inTransition;
    }
  }
  _processEvent({
    event,
    sourceRef,
    simulatedCompletion
  }) {
    this._lastSourceRef = sourceRef;
    let previousSnapshot = this._snapshot, nextState, caughtError;
    try {
      nextState = finalizeTransitionResult(this._actorScope, previousSnapshot, simulatedCompletion ? this._prepareSimulatedCompletion(event, simulatedCompletion.output) : this.logic.transition(previousSnapshot, event, this._actorScope));
    } catch (err) {
      caughtError = {
        err
      };
    }
    if (caughtError) {
      if (this._collectedMicrosteps = void 0, this._collectedActions = void 0, this._collectedSent = void 0, simulatedCompletion) {
        simulatedCompletion.failure = {
          error: caughtError.err
        };
        return;
      }
      this._recoverOrError(caughtError.err) || this._inspectTransition(this._snapshot, event);
      return;
    }
    if (!nextState)
      return;
    let snapshot = this._snapshot;
    try {
      let [nextSnapshot, effects] = nextState;
      nextSnapshot === previousSnapshot && !effects.length && // State machine snapshots only; other logic may ignore events freely.
      "machine" in previousSnapshot && event.type !== XSTATE_STOP && (!sourceRef || !Object.hasOwn(reservedMachineEventTypes, event.type)) && this._reportUnhandledEvent(event), snapshot = nextSnapshot, this._setSnapshot(snapshot), executeExecutableEffects(effects, this._actorScope), this.update(snapshot, event);
    } catch (err) {
      this._recoverOrError(err, snapshot, previousSnapshot) || this._inspectTransition(this._snapshot, event);
      return;
    }
    event.type === XSTATE_STOP && !simulatedCompletion && (this._stopProcedure(), this._complete());
  }
  _simulateChildDone(id, output) {
    if (protectSelectionRelay(this))
      return;
    let snapshot = this.getSnapshot(), child = isMachineSnapshot(snapshot) && snapshot.nodes.some((node) => node.invoke.some((invoke) => invoke.id === id)) ? snapshot.children[id] : void 0;
    if (!this._isRunning() || !(child instanceof _Actor) || child._parent !== this || child._invoked !== !0 || !child._isRunning() || child.getSnapshot().status !== "active")
      throw new Error(xstateError(77, id, this.id));
    if (!child._mailboxStarted || child._inTransition)
      throw new Error(xstateError(78, id));
    let completion = {
      output
    };
    if (child._enqueue({
      event: {
        type: XSTATE_STOP
      },
      sourceRef: void 0,
      simulatedCompletion: completion
    }), completion.failure)
      throw completion.failure.error;
  }
  _prepareSimulatedCompletion(stopEvent, output) {
    let [stopped, cleanup] = this.logic.transition(this._snapshot, stopEvent, this._actorScope);
    if (stopped.status === "done" || stopped.status === "error")
      return [stopped, cleanup];
    let completionEvent = this.logic[systemLogicMetadata]?.simulationCompletionEvent?.(output);
    if (completionEvent) {
      this._lastSourceRef = this;
      try {
        let [completed2, effects] = this.logic.transition(this._snapshot, completionEvent, this._actorScope);
        if (completed2.status !== "done")
          throw new Error(isDevelopment ? `Simulated completion did not finish child actor "${this.id}".` : xstateError(79, this.id));
        return [completed2, [...cleanup, ...effects]];
      } finally {
        this._lastSourceRef = void 0;
      }
    }
    let completed = {
      ...stopped,
      status: "done",
      output,
      error: void 0
    };
    return this.logic.validator && assertValid(this.logic.validator, {
      kind: "result",
      logic: this.logic,
      snapshot: completed,
      effects: cleanup
    }), [completed, cleanup];
  }
  _reportUnhandledEvent(event) {
    safeCall(() => this.options.onUnhandledEvent?.(event, this._snapshot));
  }
  /** @internal */
  _emit(event) {
    for (let listeners of [this.eventListeners?.get(event.type), this.eventListeners?.get("*")])
      if (listeners)
        for (let handler of listeners)
          safeCall(handler, event);
  }
  /** @internal */
  _terminate(termination) {
    if (termination.status === "done") {
      this._next(this._snapshot), this._stopProcedure(), this._complete(), this._parent && relayChildLifecycleEvent(this, this._parent, createDoneActorEvent(this.id, termination.output, this.sessionId));
      return;
    }
    termination.status === "error" && this._error(termination.error);
  }
  /** @internal Discards a newly allocated actor without running its effects. */
  _discard() {
    if (this._processingStatus === ProcessingStatus.NotStarted) {
      this._stop();
      for (let child of Object.values(this._snapshot?.children ?? {}))
        child?._parent === this && this.system.discardActorRef(child);
      for (let effect2 of this._initialEffects ?? [])
        isBuiltInExecutableEffect(effect2) && effect2.type === XSTATE_SPAWN && effect2.actor._parent === this && this.system.discardActorRef(effect2.actor);
      this._initialEffects = void 0, this._deferred = void 0;
    }
  }
  /** @internal */
  _stop() {
    return this._processingStatus === ProcessingStatus.Stopped ? this : (this.mailbox?.clear(), this._processingStatus === ProcessingStatus.NotStarted ? (this._processingStatus = ProcessingStatus.Stopped, this.system._unregister(this), this) : (this._send({
      type: XSTATE_STOP
    }), this.system._unregister(this), this));
  }
  /** Stops the Actor and unsubscribe all listeners. */
  stop() {
    if (this._parent)
      throw new Error(xstateError(49, this.id));
    return this._stop();
  }
  _complete() {
    for (let observer of this.observers ?? emptyInspectionRecords)
      safeCall(observer.complete);
    this.observers?.clear(), this.eventListeners?.clear();
  }
  /**
   * Reports an unhandled error unless a consumer observes it before the
   * report runs. An actor can error before its creator has a chance to
   * subscribe, so the check waits one macrotask for a subscriber with an
   * `error` callback.
   */
  _reportUnlessObserved(err) {
    setTimeout(() => {
      this._errorObserved || reportUnhandledError(err);
    });
  }
  _error(err, previousSnapshot) {
    this._stopProcedure();
    let children = /* @__PURE__ */ new Set();
    for (let snapshot of [this._snapshot, previousSnapshot]) {
      let snapshotChildren = snapshot?.children;
      for (let child of Object.values(snapshotChildren ?? {}))
        child?._parent === this && typeof child.getSnapshot == "function" && children.add(child);
    }
    for (let child of this.system._peekChildren?.()?.values() ?? [])
      child._parent === this && children.add(child);
    for (let child of children)
      try {
        if (child.getSnapshot().status !== "active")
          continue;
        let result2 = this.system.stopActor(child);
        result2 && Promise.resolve(result2).catch(reportUnhandledError);
      } catch (error) {
        reportUnhandledError(error);
      }
    if (!this.observers?.size)
      this._parent || this._reportUnlessObserved(err);
    else {
      let reportError = !1, handled = !1;
      for (let observer of this.observers) {
        let errorListener = observer.error;
        observer.passive || (reportError ||= !errorListener, handled ||= !!errorListener), safeCall(errorListener, err);
      }
      reportError ||= !handled, this.observers.clear(), reportError && this._reportUnlessObserved(err);
    }
    this.eventListeners?.clear(), this._parent && relayChildLifecycleEvent(this, this._parent, createErrorActorEvent(this.id, err, this.sessionId));
  }
  _stopProcedure() {
    this._processingStatus === ProcessingStatus.Running && (this.system.cancelAllTimers(this), this.mailbox?.clear(), this.mailbox = void 0, this._boundProcess = void 0, this._mailboxStarted = !1, this._processingStatus = ProcessingStatus.Stopped, this.system._unregister(this));
  }
  /** @internal */
  _send(event, sourceRef) {
    if (this._processingStatus === ProcessingStatus.Stopped) {
      this.system.deadLetter(sourceRef, this, event, "stopped");
      return;
    }
    this._enqueue({
      event,
      sourceRef
    });
  }
  _enqueue(item) {
    let mailbox = this.mailbox;
    mailbox || (this._boundProcess ??= this._process.bind(this), mailbox = this.mailbox = new Mailbox(this._boundProcess), this._mailboxStarted && mailbox.start()), mailbox.enqueue(item);
  }
  /**
   * Sends an event to the running Actor to trigger a transition.
   *
   * @param event The event to send
   */
  _sendPublic(event) {
    this.system._relay(void 0, this, event);
  }
  /**
   * Returns the actor's serializable logical identity: `{ "@actor": address }`.
   * The result can be used as an `enq.sendTo(...)` target.
   */
  toJSON() {
    return {
      "@actor": this.address
    };
  }
  /**
   * Obtain the internal state of the actor, which can be persisted.
   *
   * @remarks
   * The internal state can be persisted from any actor, not only machines.
   *
   * Note that the persisted state is not the same as the snapshot from
   * {@link Actor.getSnapshot}. Persisted state represents the internal state of
   * the actor, while snapshots represent the actor's last emitted value.
   *
   * Can be restored with {@link ActorOptions.snapshot}
   * @see https://stately.ai/docs/persistence
   */
  getPersistedSnapshot(options) {
    return this.logic.getPersistedSnapshot(this._snapshot, options);
  }
  [symbolObservable]() {
    return this;
  }
  /**
   * Read an actor’s snapshot synchronously.
   *
   * @remarks
   * The snapshot is the last value the actor published, not a query of its
   * private state: the actor emits a snapshot when it transitions, and this
   * returns that cached last emission. The read is coherent within one
   * synchronous transition turn because event processing runs to completion;
   * across asynchronous boundaries it may be stale, like any observed value.
   *
   * Only co-located actors publish full snapshots. A location-transparent
   * remote handle exposes lifecycle only ({ status, output?, error? }): while
   * the handle exists among its parent's children the child is presumed
   * `active`, and its terminal result arrives as a completion event.
   *
   * Note that some actors, such as callback actors generated with
   * `createCallbackLogic`, will not emit snapshots.
   * @see {@link Actor.subscribe} to subscribe to an actor’s snapshot values.
   * @see {@link Actor.getPersistedSnapshot} to persist the internal state of an actor (which is more than just a snapshot).
   */
  getSnapshot() {
    return this._snapshot;
  }
};
function createActor(logic, ...[options]) {
  return diagnoseActorOptions(options), new Actor(logic, options);
}

// ../../node_modules/xstate/dist/xstate-actors.esm.js
var effectStates = /* @__PURE__ */ new WeakMap();
function getEffectState(self) {
  let state = effectStates.get(self);
  return state || (state = /* @__PURE__ */ new Map(), effectStates.set(self, state)), state;
}
function executeLogicEffect(self, key, effect2) {
  let state = getEffectState(self);
  if (key !== void 0 && state.has(key))
    return;
  let cleanup = effect2();
  state.set(key ?? Symbol(), {
    cleanup: typeof cleanup == "function" ? cleanup : void 0
  });
}
function cleanupLogicEffects(self) {
  let state = effectStates.get(self);
  if (!state)
    return;
  effectStates.delete(self);
  let failure;
  for (let {
    cleanup
  } of state.values())
    try {
      cleanup?.();
    } catch (error) {
      failure ??= {
        error
      };
    }
  if (failure) throw failure.error;
}
function resolveContext(context, input) {
  return typeof context == "function" ? context({
    input
  }) : context;
}
function createStepLogic(config) {
  let calculateTransition = (snapshot, event, actorScope) => {
    if (snapshot.status !== "active")
      return [snapshot, []];
    if (event.type === XSTATE_STOP)
      return [{
        ...snapshot,
        status: "stopped",
        input: void 0
      }, [createCustomEffect("@xstate.cleanup", () => cleanupLogicEffects(actorScope.self))]];
    if (event.type === XSTATE_LOGIC_EFFECT_START)
      return [{
        ...snapshot,
        effects: {
          ...snapshot.effects,
          [event.key]: {
            status: "active"
          }
        }
      }, []];
    if (event.type === XSTATE_LOGIC_EFFECT_RESOLVE)
      return [{
        ...snapshot,
        effects: {
          ...snapshot.effects,
          [event.key]: {
            status: "done",
            output: event.output
          }
        }
      }, []];
    if (event.type === XSTATE_LOGIC_EFFECT_REJECT)
      return [{
        ...snapshot,
        effects: {
          ...snapshot.effects,
          [event.key]: {
            status: "error",
            error: event.error
          }
        }
      }, []];
    let effects = [], trackedEffects = /* @__PURE__ */ Object.create(null), enqueueEffect = (key, exec) => {
      let recorded = snapshot.effects && Object.prototype.hasOwnProperty.call(snapshot.effects, key) ? snapshot.effects[key] : void 0;
      recorded && !(event.type === XSTATE_INIT && recorded.status === "active") || (effects.push(createCustomEffect("@xstate.effect", (runtime2 = actorScope.self.system) => executeLogicEffect(actorScope.self, key, () => exec(runtime2)), {
        key
      })), trackedEffects[key] = {
        status: "active"
      });
    }, enq = {
      emit: (emitted) => {
        effects.push(createEmitEffect(actorScope, emitted));
      },
      sendBack: (sentEvent) => {
        let parent = actorScope.self._parent;
        parent && effects.push(createSendToEffect(actorScope, parent, sentEvent));
      },
      raise: (raisedEvent) => {
        effects.push(createSendToEffect(actorScope, actorScope.self, raisedEvent));
      },
      effect: (keyOrExec, maybeExec) => {
        if (typeof keyOrExec == "string") {
          enqueueEffect(keyOrExec, maybeExec);
          return;
        }
        let exec = keyOrExec;
        effects.push(createCustomEffect("@xstate.effect", (runtime2 = actorScope.self.system) => executeLogicEffect(actorScope.self, void 0, () => exec(runtime2))));
      }
    }, patch = config.run({
      context: snapshot.context,
      event,
      input: snapshot.input,
      system: actorScope.system,
      self: actorScope.self,
      emit: actorScope.emit
    }, enq), nextSnapshot = {
      ...snapshot,
      ...patch || {}
    };
    return ("context" in snapshot || patch?.context !== void 0) && (nextSnapshot.context = patch?.context ?? snapshot.context), (patch?.effects || Object.keys(trackedEffects).length) && (nextSnapshot.effects = {
      ...snapshot.effects,
      ...patch?.effects,
      ...trackedEffects
    }), finalizeTransitionResult(actorScope, snapshot, [nextSnapshot, effects]);
  }, transition2 = (snapshot, event, actorScope) => {
    if (config.validator) {
      let sourceRef = actorScope.self._lastSourceRef, eventOrigin = sourceRef ? "actor" : "external", error = config.validator.check({
        kind: "event",
        logic,
        event,
        eventOrigin
      });
      if (error)
        return [snapshot, [createDeadLetterEffect(actorScope, sourceRef, event, "invalidEvent", {
          issues: error.issues,
          error
        })]];
    }
    let result2 = calculateTransition(snapshot, event, actorScope);
    return config.validator && assertValid(config.validator, {
      kind: "result",
      logic,
      snapshot: result2[0],
      effects: result2[1]
    }), result2;
  }, logic = {
    id: config.id,
    config,
    validator: config.validator,
    transition: transition2,
    start: (snapshot, actorScope, options) => {
      if (!options?.restored)
        return;
      let [nextSnapshot, effects] = transition2(snapshot, createInitEvent(snapshot.input), actorScope);
      Object.assign(snapshot, nextSnapshot);
      for (let effect2 of effects)
        actorScope.actionExecutor(effect2);
    },
    initialTransition: (input, actorScope) => {
      config.validator && assertValid(config.validator, {
        kind: "input",
        logic,
        input
      });
      let context = resolveContext(config.context, input), snapshot = {
        status: "active",
        output: void 0,
        error: void 0,
        input
      };
      return context !== void 0 && (snapshot.context = context), transition2({
        ...snapshot
      }, createInitEvent(input), actorScope);
    },
    getInitialSnapshot: (actorScope, input) => logic.initialTransition(input, actorScope)[0],
    getPersistedSnapshot: (snapshot) => snapshot,
    restoreSnapshot: (snapshot) => snapshot
  };
  return logic;
}
var XSTATE_ASYNC_RESOLVE = "xstate.async.resolve", XSTATE_ASYNC_REJECT = "xstate.async.reject", TimeoutError = class extends Error {
  constructor(timeout) {
    super(`Async logic timed out after ${timeout}.`), this.name = "TimeoutError";
  }
};
function createAsyncLogic(asyncLogic) {
  let config = asyncLogic, logic = createStepLogic({
    id: config.id,
    validator: config.validator,
    schemas: config.schemas,
    context: void 0,
    run: ({
      event,
      input,
      self,
      system
    }, enq) => {
      switch (event.type) {
        case XSTATE_ASYNC_RESOLVE: {
          let resolvedValue = "data" in event ? event.data : event.output;
          return {
            status: "done",
            output: resolvedValue,
            input: void 0,
            effects: {
              async: {
                status: "done",
                output: resolvedValue
              }
            }
          };
        }
        case XSTATE_ASYNC_REJECT: {
          let error = "data" in event ? event.data : event.error;
          return {
            status: "error",
            error,
            input: void 0,
            effects: {
              async: {
                status: "error",
                error
              }
            }
          };
        }
      }
      if (event.type === XSTATE_INIT)
        return enq.effect((runtime2 = system) => {
          let actorSelf = self, sendSelf = (event2) => void runtime2.sendEvent(actorSelf, actorSelf, event2), controller = new AbortController(), timeout = config.timeout, timeoutMs = parseDelayToMilliseconds(timeout);
          if (timeout !== void 0 && timeoutMs === void 0) {
            sendSelf({
              type: XSTATE_ASYNC_REJECT,
              data: new Error("Unable to resolve async actor timeout.")
            });
            return;
          }
          let timeoutId = timeoutMs === void 0 ? void 0 : system._clock.setTimeout(() => {
            self.getSnapshot().status === "active" && (controller.abort(), sendSelf({
              type: XSTATE_ASYNC_REJECT,
              data: new TimeoutError(timeout)
            }));
          }, timeoutMs), clearTimeout2 = () => {
            timeoutId !== void 0 && system._clock.clearTimeout(timeoutId);
          }, runBody = () => {
            try {
              return Promise.resolve(config.run({
                input,
                system,
                self,
                signal: controller.signal
              }, {
                emit: (event2) => void publishEmittedEvent(actorSelf, event2, runtime2),
                // Steps route through the runtime: a durable host that
                // implements `runStep` owns the step journal; otherwise the
                // built-in behavior memoizes into this actor's own snapshot,
                // self-sending through the same runtime as the other effects.
                step: (key, exec) => runtime2.runStep ? Promise.resolve(runtime2.runStep(actorSelf, key, exec)) : runStep(actorSelf, key, exec, sendSelf)
              }));
            } catch (err) {
              return Promise.reject(err);
            }
          };
          return (runtime2.runLogic ? Promise.resolve(runtime2.runLogic(actorSelf, runBody)) : runBody()).then((response) => {
            clearTimeout2(), self.getSnapshot().status === "active" && sendSelf({
              type: XSTATE_ASYNC_RESOLVE,
              data: response
            });
          }, (errorData) => {
            clearTimeout2(), self.getSnapshot().status === "active" && sendSelf({
              type: XSTATE_ASYNC_REJECT,
              data: errorData
            });
          }), () => {
            controller.abort(), clearTimeout2();
          };
        }), {
          effects: {
            async: {
              status: "active"
            }
          }
        };
    }
  });
  return Object.defineProperty(logic, systemLogicMetadata, {
    value: {
      kind: "async",
      timeout: config.timeout,
      simulationCompletionEvent: (data) => ({
        type: XSTATE_ASYNC_RESOLVE,
        data
      })
    }
  }), logic;
}

// ../../node_modules/xstate/dist/legacySnapshot-cc8f90d0.esm.js
function createSpawner(actorScope, actors, spawnedChildren) {
  return (src, options) => {
    let referencedSrc = resolveRegisteredActorSource(actors, src), id = options?.id ?? allocateChildId(actorScope, referencedSrc ?? src).id;
    options?.id !== void 0 && (assertChildIdFree(actorScope, options.id), reserveChildId(actorScope, options.id));
    let actor = actorScope.system.createActorRef(src, {
      id,
      parent: actorScope.self,
      syncSnapshot: options?.syncSnapshot,
      input: options?.input,
      src: referencedSrc ?? src,
      registryKey: options?.registryKey
    });
    return spawnedChildren[actor.id] = actor, actor;
  };
}
var cache = /* @__PURE__ */ new WeakMap();
function memo$1(object, key, fn2) {
  let memoizedData = cache.get(object);
  return memoizedData ? key in memoizedData || (memoizedData[key] = fn2()) : (memoizedData = {
    [key]: fn2()
  }, cache.set(object, memoizedData)), memoizedData[key];
}
var EMPTY_OBJECT = {}, StateNode = class _StateNode {
  constructor(config, options) {
    if (this.config = config, this.key = void 0, this.id = void 0, this.type = void 0, this.path = void 0, this.states = void 0, this.history = void 0, this.entry = void 0, this.exit = void 0, this.parent = void 0, this.machine = void 0, this.meta = void 0, this.output = void 0, this.order = -1, this.description = void 0, this.schemas = void 0, this.tags = [], this.transitions = void 0, this.always = void 0, this.invoke = void 0, this.on = void 0, this.after = void 0, this.events = void 0, this.ownEvents = void 0, this._candidateCache = void 0, this.parent = options._parent, this.key = options._key, this.machine = options._machine, this.parent && hasUnescapedDot(this.key))
      throw new Error(xstateError(57, this.key));
    this.path = this.parent ? this.parent.path.concat(this.key) : [];
    let firstStateKey = this.config.states ? Object.keys(this.config.states)[0] : void 0;
    if (this.id = this.config.id || (this.machine.id ? [this.machine.id, ...this.path] : this.path).join(STATE_DELIMITER), this.type = this.config.type || (firstStateKey !== void 0 ? "compound" : this.config.history ? "history" : "atomic"), this.description = this.config.description, this.schemas = this.config.schemas, validateStateNodeConfig(this), this.machine.idMap.get(this.id))
      throw new Error(xstateError(58, this.id));
    if (this.order = this.machine.idMap.size, this.machine.idMap.set(this.id, this), this.states = this.config.states ? mapValues(this.config.states, (stateConfig, key) => new _StateNode(stateConfig, {
      _parent: this,
      _key: key,
      _machine: this.machine
    })) : EMPTY_OBJECT, this.type === "compound" && !this.config.initial)
      throw new Error(xstateError(59, this.id));
    this.history = this.config.history === !0 ? "shallow" : this.config.history || !1, this.entry = this.config.entry, this.exit = this.config.exit, this.meta = this.config.meta, this.output = this.type === "final" || !this.parent ? this.config.output : void 0, this.tags = toArray(config.tags).slice(), this.invoke = toArray(this.config.invoke).map((invokeConfig, i) => {
      let {
        src,
        registryKey
      } = invokeConfig, invokeId = createInvokeId(this.id, i), resolvedId = invokeConfig.id ?? invokeId;
      return {
        ...invokeConfig,
        // Registered (string) sources persist by key; inline logic has no
        // source key and restores through this invoke definition's id.
        src: typeof src == "string" ? src : void 0,
        logic: src,
        id: resolvedId,
        registryKey
      };
    });
  }
  /** @internal */
  _initialize() {
    this.after = getDelayedTransitions(this), this.transitions = formatTransitions(this), this.type === "choice" ? this.always = formatChoiceTransitions(this) : this.config.always && (this.always = mapTransitionConfigs(this, "always", this.config.always, (transition2) => formatTransition(this, NULL_EVENT, transition2)));
    for (let key of Object.keys(this.states))
      this.states[key]._initialize();
    this._refreshEventMetadata();
  }
  /** @internal */
  _refreshEventMetadata() {
    let on = {}, ownEvents = [];
    for (let [descriptor, transitions] of this.transitions)
      on[descriptor] = transitions.slice(), transitions.some((transition2) => transition2.target || transition2.reenter || transition2.to) && ownEvents.push(descriptor);
    this.on = on, this.ownEvents = ownEvents;
    let events = new Set(ownEvents);
    for (let state of Object.values(this.states))
      for (let event of state.events)
        events.add(event);
    this.events = Array.from(events);
  }
  get initial() {
    return memo$1(this, "initial", () => formatInitialTransition(this, this.config.initial));
  }
  /** @internal */
  next(snapshot, event, actorScope, selectionResults) {
    if (this.type === "final")
      return;
    let candidates = this._candidateCache?.get(event.type);
    candidates || (candidates = getCandidates(this, event), (this._candidateCache ??= /* @__PURE__ */ new Map()).set(event.type, candidates));
    for (let candidate of candidates)
      if (evaluateCandidate(candidate, event, snapshot, this, actorScope, selectionResults))
        return [candidate];
  }
};
function validateStateNodeConfig(stateNode) {
  let config = stateNode.config;
  if (stateNode.type === "history" && !(typeof config.target == "string" && config.target.trim().length > 0 || Array.isArray(config.target) && config.target.length > 0 && config.target.every((target) => typeof target == "string" && target.trim().length > 0)))
    throw new Error(xstateError(60, stateNode.id));
  if (stateNode.type === "choice" && typeof config.choice != "function")
    throw new Error(xstateError(61, stateNode.id));
}
function formatChoiceTransitions(stateNode) {
  let choice = stateNode.config.choice, validateChoiceResult = (result2) => {
    if (!result2 || result2.target === void 0)
      throw new Error(xstateError(62, stateNode.id));
    return result2;
  };
  return [formatTransition(stateNode, NULL_EVENT, {
    to: (args) => validateChoiceResult(choice(args))
  })];
}
function mapTransitionConfigs(stateNode, name, transitionsConfig, mapper) {
  let transitionConfigs = toTransitionConfigArray(transitionsConfig, name, stateNode.id), transitions = new Array(transitionConfigs.length);
  for (let i = 0; i < transitionConfigs.length; i++)
    transitions[i] = mapper(transitionConfigs[i]);
  return transitions;
}
function formatTransitions(stateNode) {
  let transitions = /* @__PURE__ */ new Map(), addTransitions = (descriptor, additions) => {
    transitions.set(descriptor, [...transitions.get(descriptor) ?? [], ...additions]);
  };
  if (stateNode.config.on)
    for (let descriptor of Object.keys(stateNode.config.on)) {
      if (descriptor === NULL_EVENT)
        throw new Error(xstateError(63, stateNode.id));
      let transitionsConfig = stateNode.config.on[descriptor];
      transitions.set(descriptor, mapTransitionConfigs(stateNode, descriptor, transitionsConfig, (transition2) => formatTransition(stateNode, descriptor, transition2)));
    }
  if (stateNode.config.onDone) {
    let descriptor = "xstate.done.state";
    addTransitions(descriptor, mapTransitionConfigs(stateNode, "onDone", stateNode.config.onDone, (transition2) => formatTransition(stateNode, descriptor, {
      ...transition2,
      matches: {
        ...transition2.matches,
        stateId: stateNode.id
      }
    })));
  }
  if (stateNode.config.onError) {
    let descriptor = "xstate.error.*";
    transitions.set(descriptor, mapTransitionConfigs(stateNode, "onError", stateNode.config.onError, (transition2) => formatTransition(stateNode, descriptor, transition2)));
  }
  let createCancelInvokeTimeoutTransition = (descriptor, timeoutKey, actorId) => formatTransition(stateNode, descriptor, {
    matches: {
      actorId
    },
    _eventMatcher: (event, snapshot) => matchesActorSession(event, snapshot, actorId),
    to: (_args, enq) => (enq.cancel(timeoutKey), {})
  }), formatInvokeCompletionTransition = (descriptor, transitionConfig, timeoutKey) => {
    let {
      target,
      to,
      reenter,
      ...rest
    } = transitionConfig;
    return formatTransition(stateNode, descriptor, {
      ...rest,
      reenter,
      to: (args, enq) => {
        if (to) {
          let didEnqueue = !1, trackingEnqueue = new Proxy(enq, {
            apply(target2, thisArg, argArray) {
              return didEnqueue = !0, Reflect.apply(target2, thisArg, argArray);
            },
            get(target2, prop, receiver) {
              let value2 = Reflect.get(target2, prop, receiver);
              return typeof value2 != "function" ? value2 : (...argArray) => (didEnqueue = !0, value2.apply(target2, argArray));
            }
          }), result2 = to(args, trackingEnqueue);
          return (result2 !== void 0 || didEnqueue) && enq.cancel(timeoutKey), result2;
        }
        return enq.cancel(timeoutKey), {
          target,
          reenter
        };
      }
    });
  };
  for (let invokeDef of stateNode.invoke) {
    let withInvokeMatch = (transition2) => ({
      ...transition2,
      matches: {
        ...transition2.matches,
        actorId: invokeDef.id
      },
      _eventMatcher: (event, snapshot) => matchesActorSession(event, snapshot, invokeDef.id)
    }), invokeTimeoutKey = invokeDef.timeout !== void 0 ? {
      event: {
        type: "xstate.timeout.actor",
        actorId: invokeDef.id
      }
    } : void 0;
    if (invokeDef.onDone) {
      let descriptor = "xstate.done.actor", invokeDoneTransitions = mapTransitionConfigs(stateNode, "invoke.onDone", invokeDef.onDone, (rawTransition) => {
        let transition2 = withInvokeMatch(rawTransition);
        return invokeTimeoutKey ? formatInvokeCompletionTransition(descriptor, transition2, invokeTimeoutKey) : formatTransition(stateNode, descriptor, transition2);
      });
      invokeTimeoutKey && invokeDoneTransitions.push(createCancelInvokeTimeoutTransition(descriptor, invokeTimeoutKey, invokeDef.id)), addTransitions(descriptor, invokeDoneTransitions);
    } else if (invokeTimeoutKey) {
      let descriptor = "xstate.done.actor";
      addTransitions(descriptor, [createCancelInvokeTimeoutTransition(descriptor, invokeTimeoutKey, invokeDef.id)]);
    }
    if (invokeDef.onError) {
      let descriptor = "xstate.error.actor";
      addTransitions(descriptor, mapTransitionConfigs(stateNode, "invoke.onError", invokeDef.onError, (rawTransition) => {
        let transition2 = withInvokeMatch(rawTransition);
        return invokeTimeoutKey ? formatInvokeCompletionTransition(descriptor, transition2, invokeTimeoutKey) : formatTransition(stateNode, descriptor, transition2);
      }));
    }
    if (invokeDef.onSnapshot) {
      let descriptor = "xstate.snapshot.actor";
      addTransitions(descriptor, mapTransitionConfigs(stateNode, "invoke.onSnapshot", invokeDef.onSnapshot, (transition2) => formatTransition(stateNode, descriptor, withInvokeMatch(transition2))));
    }
  }
  for (let delayedTransition of stateNode.after) {
    let existing = transitions.get(delayedTransition.eventType);
    existing || (existing = [], transitions.set(delayedTransition.eventType, existing)), existing.push(delayedTransition);
  }
  return transitions;
}
function formatInitialTransition(stateNode, _target) {
  let targetString = typeof _target == "object" && _target !== null ? _target.target : _target, input = typeof _target == "object" && _target !== null ? _target.input : void 0, to = typeof _target == "object" && _target !== null ? _target.to : void 0, meta = typeof _target == "object" && _target !== null ? _target.meta : void 0, description = typeof _target == "object" && _target !== null ? _target.description : void 0, targetStrings = Array.isArray(targetString) ? targetString : targetString ? [targetString] : [], resolvedTargets = targetStrings.map((target) => target.startsWith("#") ? stateNode.machine.getStateNodeById(target.slice(1)) : stateNode.states[target]);
  if (resolvedTargets.some((target) => !target))
    throw new Error(xstateError(64, targetStrings.find((_, index) => !resolvedTargets[index]), stateNode.id));
  return {
    source: stateNode,
    target: resolvedTargets.length ? resolvedTargets : void 0,
    input,
    to,
    meta,
    description
  };
}
var STATE_IDENTIFIER2 = "#", emptyCanActor, emptyCanActorScope;
function getEmptyCanActor() {
  return emptyCanActor ??= createActor({
    transition: (snapshot) => [snapshot, []],
    initialTransition: () => [{
      status: "active",
      output: void 0,
      error: void 0
    }, []],
    getInitialSnapshot: () => ({
      status: "active",
      output: void 0,
      error: void 0
    }),
    getPersistedSnapshot: (snapshot) => snapshot
  });
}
function getEmptyCanActorScope() {
  if (emptyCanActorScope)
    return emptyCanActorScope;
  let actor = getEmptyCanActor();
  return emptyCanActorScope = {
    self: actor,
    logger: () => {
    },
    id: "",
    sessionId: "",
    defer: () => {
    },
    system: actor.system,
    stopChild: () => {
    },
    emit: () => {
    },
    actionExecutor: () => {
    }
  }, detachedScopes.add(emptyCanActorScope), emptyCanActorScope;
}
var StateMachine = class _StateMachine {
  constructor(config, sources, validator) {
    if (this.config = config, this.validator = validator, this._internalEventType = void 0, this._transitionMetaType = void 0, this._inputType = void 0, this._actionMap = void 0, this._actorMap = void 0, this._stateSchema = void 0, this.version = void 0, this.schemas = void 0, this.sources = void 0, this.options = void 0, this.idMap = /* @__PURE__ */ new Map(), this.root = void 0, this._raw = () => this, this.id = void 0, this.states = void 0, this.events = void 0, this.internalEventDescriptors = void 0, this._hasEventlessTransitions = void 0, this._microstepHooks = void 0, this._json = void 0, config.version !== void 0 && !config.id)
      throw new Error(xstateError(18, config.version));
    this.id = config.id ?? "", this.sources = {
      actors: config.actors ?? {},
      actions: config.actions ?? {},
      delays: config.delays ?? {},
      guards: config.guards ?? {},
      ...sources
    }, this.version = this.config.version, this.schemas = this.config.schemas, this.internalEventDescriptors = Object.keys(this.schemas?.internalEvents ?? {}), this.options = {
      ...this.config.options
    }, this.transition = this.transition.bind(this), this.initialTransition = this.initialTransition.bind(this), this.getInitialSnapshot = this.getInitialSnapshot.bind(this), this.getPersistedSnapshot = this.getPersistedSnapshot.bind(this), this.start = this.start.bind(this), this.root = new StateNode(config, {
      _key: this.id,
      _machine: this
    }), this.root._initialize(), formatRouteTransitions(this.root), this.root._refreshEventMetadata(), this._hasEventlessTransitions = Array.from(this.idMap.values()).some((stateNode) => !!stateNode.always?.length), this.states = this.root.states, this.events = this.root.events;
  }
  /**
   * Clones this state machine with the provided sources.
   *
   * @param sources Options (`actions`, `guards`, `actors`, `delays`) to
   *   recursively merge with the existing options.
   * @returns A new `StateMachine` instance with the provided sources.
   */
  provide(sources) {
    let {
      actions,
      guards,
      actors,
      delays
    } = this.sources, provided = new _StateMachine(this.config, {
      actions: {
        ...actions,
        ...sources.actions
      },
      guards: {
        ...guards,
        ...sources.guards
      },
      actors: {
        ...actors,
        ...sources.actors
      },
      delays: {
        ...delays,
        ...sources.delays
      }
    }, this.validator);
    return provided._json = this._json, provided.internalEventDescriptors = this.internalEventDescriptors, provided._microstepHooks = this._microstepHooks, provided;
  }
  resolveState(config) {
    let resolvedStateValue = resolveStateValue(this.root, config.value), nodeSet = getAllStateNodes(getStateNodes(this.root, resolvedStateValue)), nodes = [...nodeSet];
    return createMachineSnapshot({
      _nodes: nodes,
      value: resolvedStateValue,
      context: config.context || {},
      children: {},
      status: isInFinalState(nodeSet, this.root) ? "done" : config.status || "active",
      output: config.output,
      error: config.error,
      historyValue: config.historyValue
    }, this);
  }
  /**
   * Determines the next snapshot given the current `snapshot` and received
   * `event`. Calculates a full macrostep from all microsteps.
   *
   * @param snapshot The current snapshot
   * @param event The received event
   */
  transition(snapshot, event, actorScope) {
    let usesInertScope = !actorScope, resolvedActorScope = actorScope ?? createInertActorScope(this, snapshot);
    if (usesInertScope && setInertActorScopeSnapshot(resolvedActorScope, snapshot, !1), this.validator) {
      let sourceRef = actorScope && actorScope.self._lastSourceRef, eventOrigin = sourceRef ? "actor" : "external", error = this.validator.check({
        kind: "event",
        logic: this,
        event,
        eventOrigin
      });
      if (error)
        return [snapshot, [createDeadLetterEffect(resolvedActorScope, sourceRef, event, "invalidEvent", {
          issues: error.issues,
          error
        })]];
    }
    beginSpawnAllocation(resolvedActorScope);
    let fastSnapshot = this._transitionFast(snapshot, event, resolvedActorScope);
    if (fastSnapshot) {
      usesInertScope && setInertActorScopeSnapshot(resolvedActorScope, fastSnapshot, !1);
      let returnedSnapshot2 = usesInertScope && fastSnapshot !== snapshot ? attachSnapshotActorRef(resolvedActorScope, fastSnapshot) : this._attachPureActorRef(fastSnapshot, resolvedActorScope);
      return this.validator && assertValid(this.validator, {
        kind: "result",
        logic: this,
        snapshot: returnedSnapshot2,
        effects: []
      }), [returnedSnapshot2, []];
    }
    let {
      snapshot: nextSnapshot,
      microsteps
    } = macrostep(snapshot, event, resolvedActorScope, []);
    usesInertScope && setInertActorScopeSnapshot(resolvedActorScope, nextSnapshot, !1);
    let returnedSnapshot = usesInertScope ? nextSnapshot === snapshot ? nextSnapshot : attachSnapshotActorRef(resolvedActorScope, nextSnapshot) : this._attachPureActorRef(nextSnapshot, resolvedActorScope), effects = this._collectEffects(microsteps);
    return this.validator && assertValid(this.validator, {
      kind: "result",
      logic: this,
      snapshot: returnedSnapshot,
      effects
    }), [returnedSnapshot, effects];
  }
  _collectEffects(microsteps) {
    return microsteps.flatMap(([, actions]) => actions);
  }
  _attachPureActorRef(snapshot, actorScope, skipInitializingActor = !1) {
    return isInertActorScope(actorScope) || skipInitializingActor && actorScope.self._actorScope === actorScope && actorScope.self._snapshot === void 0 || setSnapshotActorRef(snapshot, actorScope.self, actorScope.system), snapshot;
  }
  _transitionFast(snapshot, event, actorScope) {
    if (snapshot.status !== "active" || typeof snapshot.value != "string" || this.root.always?.length)
      return;
    let sourceNode = this.root.states[snapshot.value];
    if (!sourceNode || sourceNode.type !== "atomic" || sourceNode.exit || sourceNode.invoke.length || sourceNode.always?.length || sourceNode.after?.length)
      return;
    let transitions = sourceNode.transitions.get(event.type);
    if (transitions?.length !== 1)
      return;
    let selected = transitions[0];
    if (selected.guard || selected.actions || selected.to || selected.reenter || selected.input || typeof selected.context == "function" || selected.target && selected.target.length !== 1)
      return;
    let targetNode = selected.target?.[0] ?? sourceNode, stateChanged = targetNode !== sourceNode;
    if (targetNode.parent !== this.root || targetNode.type !== "atomic" || stateChanged && (targetNode.entry || targetNode.invoke.length || targetNode.always?.length || targetNode.after?.length))
      return;
    let context = selected.context !== void 0 ? {
      ...snapshot.context,
      ...selected.context
    } : snapshot.context;
    if (!isInertActorScope(actorScope) && (actorScope.system._hasInspectionObservers?.() ?? !0)) {
      let collectedMicrosteps = actorScope.self._collectedMicrosteps || [];
      collectedMicrosteps.push(selected), actorScope.self._collectedMicrosteps = collectedMicrosteps;
    }
    let rootInput = snapshot._stateInputs[this.root.id];
    return cloneMachineSnapshot(snapshot, {
      ...context !== snapshot.context ? {
        context
      } : {},
      ...stateChanged ? {
        _nodes: [this.root, targetNode],
        // The source state exited, so only the root input remains.
        _stateInputs: rootInput ? {
          [this.root.id]: rootInput
        } : {}
      } : {}
    });
  }
  /**
   * Determines the next state given the current `state` and `event`. Calculates
   * a microstep.
   *
   * @param state The current state
   * @param event The received event
   */
  microstep(snapshot, event, actorScope) {
    let {
      microsteps
    } = macrostep(snapshot, event, actorScope, []), snapshots = new Array(microsteps.length);
    for (let i = 0; i < microsteps.length; i++)
      snapshots[i] = microsteps[i][0];
    return snapshots;
  }
  getTransitionData(snapshot, event, actorScope, selectionResults = /* @__PURE__ */ new Map(), includeRejections = !1) {
    this._microstepHooks?.begin(actorScope.self);
    let transitions = selectEventTransitions(this.root, snapshot, event, actorScope, selectionResults);
    return includeRejections ? transitions : transitions.filter((t) => !isRejection(selectionResults.get(t)?.result));
  }
  isInternalEventType(eventType) {
    if (eventType === XSTATE_TIMER)
      return !0;
    for (let descriptor of this.internalEventDescriptors)
      if (matchesEventDescriptor(eventType, descriptor))
        return !0;
    return !1;
  }
  /**
   * Determines whether sending the `event` to the given snapshot would select a
   * non-forbidden transition. Backs `snapshot.can(...)`; lives here so that
   * non-machine bundles don't pay for the transition-resolution machinery.
   *
   * @internal
   */
  _canTransition(snapshot, event) {
    let {
      status
    } = this._checkTransition(snapshot, event);
    return status === "accepted" || status === "partial";
  }
  /** @internal */
  _checkTransition(snapshot, event) {
    if (snapshot.status !== "active") return {
      status: "unhandled"
    };
    let scope = getEmptyCanActorScope(), selections = /* @__PURE__ */ new Map(), transitions = selectNonConflictingTransitions(this.getTransitionData(snapshot, event, scope, selections, !0), snapshot, event, scope, selections), rejections = [], accepted = !1;
    for (let transition2 of transitions) {
      let selection = selections.get(transition2);
      if (isRejection(selection?.result)) {
        rejections.push({
          source: transition2.source.id,
          reasons: selection.result.reject
        });
        continue;
      }
      if (transition2.target !== void 0 || selection?.reusable && selection.enabled) {
        accepted = !0;
        continue;
      }
      let result2 = getTransitionResult(transition2, snapshot, event, scope, {
        resolveActions: !1,
        selectionResult: selection
      });
      (result2.targets?.length || result2.context || !selection?.reusable && hasEffect(transition2, snapshot.context, event, snapshot, scope)) && (accepted = !0);
    }
    let [first, ...rest] = rejections;
    return first ? {
      status: accepted ? "partial" : "rejected",
      rejections: [first, ...rest]
    } : {
      status: accepted ? "accepted" : "unhandled"
    };
  }
  /**
   * Returns the error event that the actor should transition with to recover
   * from an execution error, if any active state node declares `onError`.
   *
   * @internal
   */
  getExecutionErrorEvent(snapshot, error) {
    if (!(snapshot?.status !== "active" || !snapshot.nodes?.some((stateNode) => stateNode.config.onError)))
      return createErrorPlatformEvent("execution", error);
  }
  /**
   * The initial state _before_ evaluating any microsteps. This "pre-initial"
   * state is provided to initial actions executed in the initial state.
   *
   * @internal
   */
  _getPreInitialState(actorScope, initEvent) {
    let {
      context
    } = this.config, preInitial = createMachineSnapshot({
      context: typeof context != "function" && context ? context : {},
      _nodes: [this.root],
      children: {},
      status: "active"
    }, this);
    if (typeof context == "function") {
      let children = {}, spawn2 = createSpawner(actorScope, this.sources.actors, children), resolvedContext = context(withActorSelf({
        spawn: spawn2,
        input: initEvent.input,
        actors: this.sources.actors
      }, actorScope)), [nextState] = resolveActionsWithContext(preInitial, initEvent, actorScope, []);
      if (resolvedContext && (nextState.context = resolvedContext), Object.keys(children).length > 0) {
        nextState.children = {
          ...nextState.children,
          ...children
        };
        let counters = takeSpawnAllocationCounters(actorScope);
        counters && (nextState._nextActorIds = mergeActorIdCounters(nextState._nextActorIds, counters));
      }
      return nextState;
    }
    return preInitial;
  }
  /**
   * Returns the initial `State` instance, with reference to `self` as an
   * `ActorRef`.
   */
  getInitialSnapshot(actorScope, input) {
    return this.initialTransition(input, actorScope)[0];
  }
  initialTransition(input, actorScope) {
    this.validator && assertValid(this.validator, {
      kind: "input",
      logic: this,
      input
    });
    let usesInertScope = !actorScope, resolvedActorScope = actorScope ?? createInertActorScope(this);
    beginSpawnAllocation(resolvedActorScope);
    let initEvent = createInitEvent(input), internalQueue = [], finalizeInitialResult = (macroState, microsteps) => {
      usesInertScope && setInertActorScopeSnapshot(resolvedActorScope, macroState, !1);
      let returnedSnapshot = usesInertScope ? attachSnapshotActorRef(resolvedActorScope, macroState) : this._attachPureActorRef(macroState, resolvedActorScope, !0), effects = this._collectEffects(microsteps);
      return this.validator && macroState.status !== "error" && assertValid(this.validator, {
        kind: "result",
        logic: this,
        snapshot: returnedSnapshot,
        effects
      }), [returnedSnapshot, effects];
    }, preInitialState;
    try {
      preInitialState = this._getPreInitialState(resolvedActorScope, initEvent);
    } catch (error) {
      let errorSnapshot = cloneMachineSnapshot(createMachineSnapshot({
        context: typeof this.config.context != "function" && this.config.context ? this.config.context : {},
        _nodes: [this.root],
        children: {},
        status: "active"
      }, this), {
        status: "error",
        error
      });
      return finalizeInitialResult(errorSnapshot, []);
    }
    let contextSpawnEffects = Object.values(preInitialState.children).filter(Boolean).map((actor) => createSpawnEffect(actor));
    try {
      let [nextState, initialActions] = initialMicrostep(this.root, preInitialState, resolvedActorScope, initEvent, internalQueue), {
        snapshot: macroState,
        microsteps
      } = macrostep(nextState, initEvent, resolvedActorScope, internalQueue, [[nextState, [...contextSpawnEffects, ...initialActions]]]);
      return finalizeInitialResult(macroState, microsteps);
    } catch (err) {
      if (!this.root.config.onError)
        throw err;
      let errorEvent = createErrorPlatformEvent("execution", err), errorMacrostep = macrostep(preInitialState, errorEvent, resolvedActorScope, [], [[preInitialState, contextSpawnEffects]]);
      return finalizeInitialResult(errorMacrostep.snapshot, errorMacrostep.microsteps);
    }
  }
  start(snapshot, actorScope) {
    if (!snapshot?.children)
      return;
    let children = snapshot.children;
    for (let childId in children) {
      if (!Object.hasOwn(children, childId))
        continue;
      let child = children[childId];
      child._rehydrated && child.getSnapshot?.().status === "active" && (actorScope ? actorScope.actionExecutor(createStartEffect(child)) : child.system.startActor(child));
    }
  }
  getStateNodeById(stateId) {
    let hasPrefix = isStateId(stateId), id = hasPrefix ? stateId.slice(STATE_IDENTIFIER2.length) : stateId;
    if (id === "" && hasPrefix)
      throw new Error(xstateError(19, this.id));
    let stateNode = this.idMap.get(id);
    if (stateNode)
      return stateNode;
    throw new Error(xstateError(20, id));
  }
  getPersistedSnapshot(snapshot, options) {
    return getPersistedSnapshot(snapshot, options);
  }
};

// ../../node_modules/xstate/dist/schema.types-0ecd17b8.esm.js
function types() {
  return {
    "~standard": {
      version: 1,
      vendor: "xstate.types",
      validate: (value2) => ({
        value: value2
      })
    }
  };
}

// ../../node_modules/xstate/dist/effectDescriptor-b0fc3bf9.esm.js
function transition(logic, snapshot, event) {
  let actorScope = createInertActorScope(logic, snapshot);
  setInertActorScopeSnapshot(actorScope, snapshot, !1);
  let [nextSnapshot, effects] = finalizeTransitionResult(actorScope, snapshot, logic.transition(snapshot, event, actorScope));
  setInertActorScopeSnapshot(actorScope, nextSnapshot, !1);
  let returnedSnapshot = nextSnapshot === snapshot ? nextSnapshot : attachSnapshotActorRef(actorScope, nextSnapshot);
  return inspectPureTransition(actorScope, returnedSnapshot, event), [returnedSnapshot, effects];
}
function initialTransition(logic, ...[input]) {
  let actorScope = createInertActorScope(logic), [nextSnapshot, executableActions] = finalizeTransitionResult(actorScope, void 0, logic.initialTransition(input, actorScope));
  setInertActorScopeSnapshot(actorScope, nextSnapshot, !1);
  let returnedSnapshot = attachSnapshotActorRef(actorScope, nextSnapshot);
  return inspectPureTransition(actorScope, returnedSnapshot, createInitEvent(input)), [returnedSnapshot, executableActions];
}
function inspectPureTransition(actorScope, snapshot, event) {
  if (!isAmbientInspectionActive())
    return;
  let self = actorScope.self;
  self?.system._hasInspectionObservers?.() && self._inspectTransition(snapshot, event);
}

// ../../node_modules/xstate/dist/xstate.esm.js
var setup = function(config = {}) {
  diagnoseSetupConfig(config);
  let {
    validator,
    states = {},
    schemas,
    actions,
    actors,
    guards,
    delays
  } = config;
  return {
    extend(extension) {
      return setup(mergeSetupConfigs(config, extension));
    },
    createMachine(machineConfig, ...rest) {
      if (rest[0] !== void 0)
        throw new Error(xstateError(71));
      let configSchemas = machineConfig.schemas, mergedSchemas = mergeSchemas(configSchemas, schemas), mergedStates = mergeStateSchemas(machineConfig.states, states), mergedActions = mergeMaps(actions, machineConfig.actions), mergedActors = mergeMaps(actors, machineConfig.actors), mergedGuards = mergeMaps(guards, machineConfig.guards), mergedDelays = mergeMaps(delays, machineConfig.delays), config2 = {
        ...machineConfig,
        ...mergedSchemas ? {
          schemas: mergedSchemas
        } : void 0,
        ...mergedStates ? {
          states: mergedStates
        } : void 0,
        ...mergedActions ? {
          actions: mergedActions
        } : void 0,
        ...mergedActors ? {
          actors: mergedActors
        } : void 0,
        ...mergedGuards ? {
          guards: mergedGuards
        } : void 0,
        ...mergedDelays ? {
          delays: mergedDelays
        } : void 0
      };
      return diagnoseAuthorConfig(config2), new StateMachine(config2, void 0, validator);
    },
    createInvoke(invokeConfig, ..._check) {
      return typeof invokeConfig.src == "function" ? {
        ...invokeConfig,
        src: createAsyncLogic({
          schemas: invokeConfig.schemas,
          run: invokeConfig.src
        })
      } : invokeConfig;
    },
    createStateConfig(...args) {
      return args.length > 1 ? args[1] : args[0];
    },
    states,
    schemas: schemas ?? {}
  };
};
function mergeMaps(left, right) {
  return left || right ? {
    ...left,
    ...right
  } : void 0;
}
function mergeSetupStateSchemas(left, right) {
  if (!(!left && !right))
    return left ? right ? Object.fromEntries(Array.from(/* @__PURE__ */ new Set([...Object.keys(left), ...Object.keys(right)])).map((key) => {
      let leftState = left[key], rightState = right[key];
      if (!leftState)
        return [key, rightState];
      if (!rightState)
        return [key, leftState];
      let schemas = mergeSchemas(leftState.schemas, rightState.schemas), states = mergeSetupStateSchemas(leftState.states, rightState.states);
      return [key, {
        ...leftState,
        ...rightState,
        ...schemas ? {
          schemas
        } : void 0,
        ...states ? {
          states
        } : void 0
      }];
    })) : left : right;
}
function mergeSchemas(left, right) {
  if (!(!left && !right))
    return {
      ...left,
      ...right,
      events: mergeMaps(left?.events, right?.events),
      internalEvents: mergeMaps(left?.internalEvents, right?.internalEvents),
      actions: mergeMaps(left?.actions, right?.actions),
      guards: mergeMaps(left?.guards, right?.guards),
      emitted: mergeMaps(left?.emitted, right?.emitted),
      rejections: mergeMaps(left?.rejections, right?.rejections),
      children: mergeMaps(left?.children, right?.children)
    };
}
function mergeStateSchemas(configStates, setupStates) {
  return !configStates || !setupStates ? configStates : Object.fromEntries(Object.entries(configStates).map(([key, configState]) => {
    let setupState = setupStates[key];
    if (!setupState)
      return [key, configState];
    let schemas = mergeMaps(configState.schemas, setupState.schemas), states = mergeStateSchemas(configState.states, setupState.states), structural = Object.fromEntries(["type", "id", "initial", "history", "target", "route"].flatMap((field) => configState[field] === void 0 && setupState[field] !== void 0 ? [[field, setupState[field]]] : []));
    return [key, {
      ...configState,
      ...structural,
      ...schemas ? {
        schemas
      } : void 0,
      ...states ? {
        states
      } : void 0
    }];
  }));
}
function mergeSetupConfigs(base, extension) {
  return {
    ...base,
    ...extension,
    schemas: mergeSchemas(base.schemas, extension.schemas),
    states: mergeSetupStateSchemas(base.states, extension.states),
    actions: mergeMaps(base.actions, extension.actions),
    actors: mergeMaps(base.actors, extension.actors),
    guards: mergeMaps(base.guards, extension.guards),
    delays: mergeMaps(base.delays, extension.delays)
  };
}
var systemActorHandle = Symbol("xstate.systemActorHandle");

// dist/history/history-machine.js
var lossReasons = ["overflow", "oversized", "projection", "undrained"], TIMEOUTS = { startup: 5e3, append: 5e3, backoff: 3e4 }, emit = (_intent) => {
}, recordLoss = (context, loss) => {
  let { diagnostics } = context;
  if (diagnostics.losses.includes(loss))
    return context;
  let losses = lossReasons.filter((reason) => reason === loss || diagnostics.losses.includes(reason));
  return { ...context, diagnostics: { ...diagnostics, losses } };
}, setWriterFault = (context, writer) => context.diagnostics.writer === writer ? context : { ...context, diagnostics: { ...context.diagnostics, writer } }, observe = (context, event) => {
  if (context.stopping)
    return { accepted: !1, context };
  if ("projectionFailed" in event)
    return { accepted: !1, context: recordLoss(context, "projection") };
  if ("oversized" in event)
    return { accepted: !1, context: recordLoss(context, "oversized") };
  let overRows = context.buffer.length >= context.limits.rows, overBytes = context.bufferBytes + event.bytes > context.limits.bytes;
  return overRows || overBytes ? { accepted: !1, context: recordLoss(context, "overflow") } : {
    accepted: !0,
    context: {
      ...context,
      buffer: [...context.buffer, { id: event.id, bytes: event.bytes, event: event.event }],
      bufferBytes: context.bufferBytes + event.bytes
    }
  };
}, takeBatch = (context) => {
  let events = [], bytes = 0;
  for (let entry of context.buffer) {
    if (events.length === context.limits.batchRows || bytes + entry.bytes > context.limits.batchBytes)
      break;
    events.push(entry), bytes += entry.bytes;
  }
  return {
    events,
    context: { ...context, buffer: context.buffer.slice(events.length), bufferBytes: context.bufferBytes - bytes }
  };
}, appendIntents = (context) => {
  let batch = takeBatch(context);
  return batch.events.length === 0 ? { context: batch.context, intents: [] } : {
    context: batch.context,
    intents: [
      {
        type: "Send",
        attemptId: context.attemptId,
        command: {
          _tag: "Append",
          sequence: context.sequence,
          events: batch.events.map((entry) => entry.event)
        }
      },
      { type: "StartTimer", attemptId: context.attemptId, timer: "append", durationMs: TIMEOUTS.append }
    ]
  };
}, closeIntents = (context) => ({
  context,
  intents: [{
    type: "Send",
    attemptId: context.attemptId,
    command: { _tag: "Close", sequence: context.sequence }
  }]
}), beginAttempt = (context) => ({
  attemptId: context.attemptId + 1,
  sequence: 1,
  settled: !1,
  attemptLive: !0,
  closeAcknowledged: !1,
  buffer: context.buffer,
  bufferBytes: context.bufferBytes
}), settle = (context, target) => ({
  target,
  context: {
    ...context.buffer.length === 0 ? context : recordLoss(context, "undrained"),
    settled: !0,
    attemptLive: !1,
    buffer: [],
    bufferBytes: 0
  }
}), fail5 = (context, kind) => {
  let fault = kind === "overflow" || kind === "unsupported-platform" ? "worker" : kind, retry = context.stopping || context.lifetime !== "host" ? [] : [{ type: "StartTimer", attemptId: context.attemptId, timer: "backoff", durationMs: TIMEOUTS.backoff }], intents = [
    { type: "CancelTimers", attemptId: context.attemptId },
    ...retry,
    ...context.attemptLive ? [{ type: "Dispose", attemptId: context.attemptId }] : []
  ], next = { ...setWriterFault(context, fault), attemptLive: !1 };
  if (context.stopping) {
    let done = settle(next, "stopped");
    return { ...done, context: { ...done.context, stopping: !0 }, intents };
  }
  return context.lifetime === "host" ? {
    target: "backoff",
    context: { ...next, settled: !1, stopping: !1 },
    intents
  } : { ...settle(next, "stopped"), intents };
}, receiveStored = (context, event) => {
  if (HistoryReply.guards.Failed(event.reply)) {
    let { kind } = event.reply;
    return fail5(kind === "oversized" ? recordLoss(context, kind) : context, kind);
  }
  if (!HistoryReply.guards.Stored(event.reply) || event.reply.sequence !== context.sequence)
    return fail5(context, "worker");
  let committed = { ...setWriterFault(context, void 0), sequence: context.sequence + 1 }, intents = [
    { type: "CancelTimer", attemptId: context.attemptId, timer: "append" }
  ];
  if (committed.buffer.length > 0) {
    let next = appendIntents(committed);
    return { target: "appending", context: next.context, intents: [...intents, ...next.intents] };
  }
  if (committed.stopping) {
    let next = closeIntents(committed);
    return { target: "closing", context: next.context, intents: [...intents, ...next.intents] };
  }
  return { target: "idle", context: committed, intents };
}, receiveClosed = (context, event) => {
  if (HistoryReply.guards.Failed(event.reply))
    return fail5(context, event.reply.kind);
  if (!HistoryReply.guards.Closed(event.reply) || event.reply.sequence !== context.sequence)
    return fail5(context, "worker");
  let intents = [
    { type: "CancelTimers", attemptId: context.attemptId }
  ], done = settle({ ...context, sequence: context.sequence + 1 }, "stopped");
  return { ...done, context: { ...done.context, stopping: !0, closeAcknowledged: !0 }, intents };
}, stopFinalize = (context) => context.stopping ? { context, intents: [] } : { context: { ...context, stopping: !0 }, intents: [] }, finalize = (context) => {
  if (!context.stopping || context.settled)
    return;
  let intents = [
    { type: "CancelTimers", attemptId: context.attemptId },
    ...context.attemptLive ? [{ type: "Dispose", attemptId: context.attemptId }] : []
  ], done = settle(setWriterFault(context, "worker"), "stopped");
  return { ...done, context: { ...done.context, stopping: !0 }, intents };
}, guardAttempt = (context, event) => event.attemptId === context.attemptId && context.attemptLive, isTimer = (value2) => value2 === "startup" || value2 === "append" || value2 === "backoff", isIntent = (value2) => {
  if (typeof value2 != "object" || value2 === null || !("type" in value2) || !("attemptId" in value2) || typeof value2.attemptId != "number")
    return !1;
  switch (value2.type) {
    case "Open":
    case "CancelTimers":
    case "Dispose":
      return !0;
    case "Send":
      return "command" in value2 && typeof value2.command == "object" && value2.command !== null && "_tag" in value2.command;
    case "StartTimer":
      return "timer" in value2 && isTimer(value2.timer) && "durationMs" in value2 && typeof value2.durationMs == "number";
    case "CancelTimer":
      return "timer" in value2 && isTimer(value2.timer);
    default:
      return !1;
  }
}, intentsOf = (effects) => effects.flatMap((effect2) => {
  if (effect2.kind !== "action" || effect2.args.length !== 1)
    return [];
  let value2 = effect2.args[0];
  return isIntent(value2) ? [value2] : [];
}), createHistoryMachine = (options) => {
  let limits = {
    rows: options.limits?.rows ?? HISTORY_QUEUE_ROWS,
    bytes: options.limits?.bytes ?? HISTORY_QUEUE_BYTES,
    batchRows: options.limits?.batchRows ?? HISTORY_BATCH_ROWS,
    batchBytes: options.limits?.batchBytes ?? HISTORY_BATCH_BYTES
  };
  return setup({
    schemas: {
      context: types(),
      input: types(),
      events: {
        Observe: types(),
        Stop: types(),
        WorkerReady: types(),
        Failure: types(),
        Reply: types(),
        StartupTimeout: types(),
        AppendTimeout: types(),
        BackoffElapsed: types(),
        FinalizeTimeout: types(),
        Exit: types(),
        TerminationFailed: types()
      }
    }
  }).createMachine({
    id: "historyProtocol",
    context: ({ input }) => ({
      lifetime: input.lifetime,
      maxAttempts: input.maxAttempts,
      limits,
      attemptId: 0,
      sequence: 1,
      buffer: [],
      bufferBytes: 0,
      diagnostics: { writer: void 0, losses: [] },
      stopping: !1,
      settled: !1,
      attemptLive: !1,
      closeAcknowledged: !1
    }),
    initial: options.lifetime === "invocation" ? "starting" : "dormant",
    on: {
      TerminationFailed: ({ context, event }) => {
        if (!(event.attemptId !== context.attemptId || context.diagnostics.writer !== void 0))
          return { context: setWriterFault(context, "worker") };
      },
      FinalizeTimeout: ({ context, event }, enq) => {
        if (event.attemptId !== context.attemptId)
          return;
        let result2 = finalize(context);
        if (result2 !== void 0) {
          for (let intent of result2.intents)
            enq(emit, intent);
          return { target: "#historyProtocol.stopped", context: result2.context };
        }
      },
      Exit: ({ context, event }, enq) => {
        if (event.attemptId !== context.attemptId)
          return;
        if (context.closeAcknowledged)
          return event.code === 0 ? void 0 : { context: setWriterFault(context, "worker") };
        if (context.settled || !context.attemptLive)
          return;
        let result2 = fail5(context, "worker");
        for (let intent of result2.intents)
          enq(emit, intent);
        return {
          target: result2.target === "backoff" ? "#historyProtocol.backoff" : "#historyProtocol.stopped",
          context: result2.context
        };
      }
    },
    states: {
      dormant: {
        on: {
          Observe: ({ context, event }) => {
            let seen = observe(context, event);
            return seen.accepted ? { target: "starting", context: seen.context } : { context: seen.context };
          },
          Stop: ({ context }) => ({
            target: "stopped",
            context: { ...context, stopping: !0, settled: !0, attemptLive: !1, buffer: [], bufferBytes: 0 }
          })
        }
      },
      starting: {
        entry: ({ context }, enq) => {
          let begun = beginAttempt(context);
          return enq(emit, { type: "Open", attemptId: begun.attemptId }), enq(emit, { type: "StartTimer", attemptId: begun.attemptId, timer: "startup", durationMs: TIMEOUTS.startup }), { context: { ...context, ...begun } };
        },
        on: {
          Observe: ({ context, event }) => ({ context: observe(context, event).context }),
          Reply: ({ context, event }, enq) => {
            if (event.attemptId === context.attemptId) {
              if (HistoryReply.guards.Failed(event.reply)) {
                let result2 = fail5(context, event.reply.kind);
                for (let intent of result2.intents)
                  enq(emit, intent);
                return { target: result2.target, context: result2.context };
              }
              return { context: setWriterFault(context, "worker") };
            }
          },
          WorkerReady: ({ context, event }, enq) => {
            if (guardAttempt(context, event)) {
              if (enq(emit, { type: "CancelTimer", attemptId: context.attemptId, timer: "startup" }), context.buffer.length > 0) {
                let next = appendIntents(context);
                for (let intent of next.intents)
                  enq(emit, intent);
                return { target: "appending", context: next.context };
              }
              if (context.stopping) {
                let next = closeIntents(context);
                for (let intent of next.intents)
                  enq(emit, intent);
                return { target: "closing", context: next.context };
              }
              return { target: "idle", context };
            }
          },
          Failure: ({ context, event }, enq) => {
            if (!guardAttempt(context, event))
              return;
            let result2 = fail5(context, event.kind);
            for (let intent of result2.intents)
              enq(emit, intent);
            return { target: result2.target, context: result2.context };
          },
          StartupTimeout: ({ context, event }, enq) => {
            if (!guardAttempt(context, event))
              return;
            let result2 = fail5(context, "worker");
            for (let intent of result2.intents)
              enq(emit, intent);
            return { target: result2.target, context: result2.context };
          },
          Stop: ({ context }, enq) => {
            let result2 = stopFinalize(context);
            for (let intent of result2.intents)
              enq(emit, intent);
            return { context: result2.context };
          }
        }
      },
      idle: {
        on: {
          Observe: ({ context, event }, enq) => {
            let seen = observe(context, event);
            if (!seen.accepted)
              return { context: seen.context };
            let next = appendIntents(seen.context);
            for (let intent of next.intents)
              enq(emit, intent);
            return { target: "appending", context: next.context };
          },
          Reply: ({ context, event }, enq) => {
            if (event.attemptId === context.attemptId) {
              if (HistoryReply.guards.Failed(event.reply)) {
                let result2 = fail5(context, event.reply.kind);
                for (let intent of result2.intents)
                  enq(emit, intent);
                return { target: result2.target, context: result2.context };
              }
              return { context: setWriterFault(context, "worker") };
            }
          },
          Stop: ({ context }, enq) => {
            let stopped = stopFinalize(context), close2 = closeIntents(stopped.context);
            for (let intent of stopped.intents)
              enq(emit, intent);
            for (let intent of close2.intents)
              enq(emit, intent);
            return { target: "closing", context: close2.context };
          },
          Failure: ({ context, event }, enq) => {
            if (!guardAttempt(context, event))
              return;
            let result2 = fail5(context, event.kind);
            for (let intent of result2.intents)
              enq(emit, intent);
            return { target: result2.target, context: result2.context };
          }
        }
      },
      appending: {
        on: {
          Observe: ({ context, event }) => ({ context: observe(context, event).context }),
          Reply: ({ context, event }, enq) => {
            if (!guardAttempt(context, event))
              return;
            let result2 = receiveStored(context, event);
            for (let intent of result2.intents)
              enq(emit, intent);
            return { target: result2.target, context: result2.context };
          },
          AppendTimeout: ({ context, event }, enq) => {
            if (!guardAttempt(context, event))
              return;
            let result2 = fail5(context, "worker");
            for (let intent of result2.intents)
              enq(emit, intent);
            return { target: result2.target, context: result2.context };
          },
          Failure: ({ context, event }, enq) => {
            if (!guardAttempt(context, event))
              return;
            let result2 = fail5(context, event.kind);
            for (let intent of result2.intents)
              enq(emit, intent);
            return { target: result2.target, context: result2.context };
          },
          Stop: ({ context }, enq) => {
            let result2 = stopFinalize(context);
            for (let intent of result2.intents)
              enq(emit, intent);
            return { context: result2.context };
          }
        }
      },
      closing: {
        on: {
          Reply: ({ context, event }, enq) => {
            if (!guardAttempt(context, event))
              return;
            let result2 = receiveClosed(context, event);
            for (let intent of result2.intents)
              enq(emit, intent);
            return { target: result2.target, context: result2.context };
          },
          Failure: ({ context, event }, enq) => {
            if (!guardAttempt(context, event))
              return;
            let result2 = fail5(context, event.kind);
            for (let intent of result2.intents)
              enq(emit, intent);
            return { target: result2.target, context: result2.context };
          },
          Stop: ({ context }, enq) => {
            let result2 = stopFinalize(context);
            for (let intent of result2.intents)
              enq(emit, intent);
            return { context: result2.context };
          }
        }
      },
      backoff: {
        on: {
          Observe: ({ context, event }) => ({ context: observe(context, event).context }),
          BackoffElapsed: ({ context, event }) => {
            if (event.attemptId === context.attemptId && !(context.stopping || context.attemptId >= context.maxAttempts))
              return { target: "starting", context };
          },
          Stop: ({ context }, enq) => (enq(emit, { type: "CancelTimer", attemptId: context.attemptId, timer: "backoff" }), settle({ ...context, stopping: !0 }, "stopped"))
        }
      },
      stopped: {
        on: {
          Failure: ({ context, event }) => {
            if (!(event.attemptId !== context.attemptId || !context.closeAcknowledged))
              return { context: setWriterFault(context, "worker") };
          },
          Reply: ({ context, event }) => {
            if (!(event.attemptId !== context.attemptId || !context.closeAcknowledged))
              return { context: setWriterFault(context, "worker") };
          },
          Stop: ({ context }) => ({
            context: { ...context, stopping: !0, settled: !0, attemptLive: !1, buffer: [], bufferBytes: 0 }
          })
        }
      }
    }
  });
}, advanceHistory = (machine, current, event) => {
  let [next, effects] = transition(machine, current, event), diagnostics = next.context.diagnostics;
  return {
    next,
    intents: intentsOf(effects),
    report: current.context.diagnostics === diagnostics ? void 0 : diagnostics
  };
};

// dist/history/history-transport.js
import { Worker as NativeWorker } from "node:worker_threads";

// ../../node_modules/effect/dist/workers/Worker.js
var WorkerPlatform = class extends (/* @__PURE__ */ Service()("effect/workers/Worker/WorkerPlatform")) {
};
var Spawner = /* @__PURE__ */ Service("effect/workers/Worker/Spawner");
var makePlatform = () => (options) => WorkerPlatform.of({
  spawn(id) {
    return gen(function* () {
      let spawn2 = yield* Spawner, currentPort, buffer = [], sendToPort = (port, message, transfers) => try_({
        try: () => port.postMessage([0, message], transfers),
        catch: (cause) => new WorkerError({
          reason: new WorkerSendError({
            message: "Failed to send message to worker",
            cause
          })
        })
      });
      return {
        run: (handler, opts) => uninterruptibleMask((restore) => scopedWith(fnUntraced(function* (scope) {
          let port = yield* options.setup({
            worker: spawn2(id),
            scope
          });
          yield* addFinalizer(scope, sync(() => {
            currentPort = void 0;
          }));
          let fiberSet = yield* make8().pipe(provide(scope)), run4 = yield* runtime(fiberSet)(), ready = makeUnsafe2();
          if (yield* options.listen({
            port,
            scope,
            emit(data) {
              if (data[0] === 0) {
                opts?.onSpawn ? run4(ensuring(opts.onSpawn, ready.open)) : ready.openUnsafe();
                return;
              }
              run4(handler(data[1]));
            },
            deferred: fiberSet.deferred
          }), yield* restore(raceFirst(ready.await, join2(fiberSet))), currentPort = port, buffer.length > 0) {
            for (let [message, transfers] of buffer)
              yield* sendToPort(port, message, transfers);
            buffer.length = 0;
          }
          return yield* restore(join2(fiberSet));
        }))),
        send: (message, transfers) => suspend(() => currentPort === void 0 ? (buffer.push([message, transfers]), void_2) : sendToPort(currentPort, message, transfers))
      };
    });
  }
});

// dist/history/history-transport.js
var HistoryTerminationError = class extends TaggedError()("HistoryTerminationError", {}) {
}, terminateHistoryWorker = fn("ReviewHistory.terminateWorker")((worker) => tryPromise({
  try: () => worker.terminate(),
  catch: () => new HistoryTerminationError()
}).pipe(interruptible, timeoutOrElse({ duration: "500 millis", orElse: () => new HistoryTerminationError() }))), HistoryWorkers = class extends Service()("@jevvy/permissions/history/history-transport/HistoryWorkers") {
}, PlatformFrame = Union([
  Tuple([Literal(0)]),
  Tuple([Literal(1), Unknown])
]), makeHistoryWorkersLayer = (spawn2) => succeed2(HistoryWorkers, HistoryWorkers.of({
  open: fn("ReviewHistory.openWorker")(function* (configPath, terminationFailed, workerFault) {
    return yield* makePlatform()({
      setup: ({ worker: path, scope }) => gen(function* () {
        let worker = yield* try_({
          try: () => spawn2(path),
          catch: (cause) => new WorkerError({ reason: new WorkerSpawnError({ message: "History worker could not start", cause }) })
        });
        return yield* addFinalizer(scope, terminateHistoryWorker(worker).pipe(catchTag("HistoryTerminationError", () => sync(() => worker.unref()).pipe(andThen(terminationFailed))), asVoid)), worker;
      }),
      listen: ({ port, emit: emit2, deferred }) => sync(() => {
        let fail6 = (exitCode) => doneUnsafe(deferred, fail2(new WorkerError({
          reason: new WorkerReceiveError({
            message: "History worker transport failed",
            cause: exitCode === void 0 ? void 0 : { exitCode }
          })
        }))), fault = () => {
          workerFault(), fail6();
        }, message = (cause) => {
          let decoded = decodeUnknownResult(PlatformFrame, { onExcessProperty: "error" })(cause);
          if (isFailure(decoded)) {
            fault();
            return;
          }
          emit2(decoded.success);
        }, exit = (code) => {
          fail6(code), port.off("message", message), port.off("messageerror", fault), port.off("error", fault);
        };
        port.on("message", message), port.on("messageerror", fault), port.on("error", fault), port.once("exit", exit);
      })
    }).spawn(0).pipe(provideService(Spawner, () => configPath));
  })
})), historyWorkersLayer = makeHistoryWorkersLayer((configPath) => new NativeWorker(new URL("./history-worker.js", import.meta.url), { workerData: { configPath } })), claudeHistoryWorkersLayer = makeHistoryWorkersLayer((configPath) => {
  let worker = new NativeWorker(new URL("./claude-history-worker.js", import.meta.url), { workerData: { configPath }, stderr: !0, stdout: !0 });
  return worker.stderr.resume(), worker.stdout.resume(), worker;
});

// dist/history/observer.js
var writerAdvice = {
  "unsafe-path": "Check ownership and permissions on the private global metrics directory and its files.",
  "unsupported-schema": "Check that the metrics directory and database use the supported history format.",
  busy: "Check for storage contention in the private global metrics directory.",
  oversized: "The history worker rejected a batch that exceeded its storage limits.",
  storage: "Check free space and access to the private global metrics directory.",
  worker: "The history worker could not complete its work."
}, lossAdvice = {
  overflow: "The history queue filled.",
  oversized: "Some observations did not fit the history record limits.",
  projection: "Some observations could not be prepared for storage.",
  undrained: "Some queued observations were discarded when the writer stopped."
}, historyProblemMessage = ({ writer, losses }, lifetime) => {
  let messages = [];
  if (writer !== void 0 && (messages.push(`Jevvy Permissions history writer reported a problem (${writer}). ${writerAdvice[writer]}`), lifetime === "host" && messages.push("OpenCode waits 30 seconds before retrying a failed writer. A confirmed write clears this warning.")), losses.length > 0 && messages.push(`Jevvy Permissions history is incomplete (${losses.join(", ")}). ${losses.map((loss) => lossAdvice[loss]).join(" ")}`), messages.length !== 0)
    return [...messages, "Set metrics.enabled to false to disable history. Permission reviews are unchanged."].join(" ");
}, HistoryProjectionError = class extends TaggedError()("HistoryProjectionError", {}) {
}, EXIT_GRACE = "100 millis", attemptHandle = (worker, finished) => ({
  worker,
  finished,
  sends: /* @__PURE__ */ new Set(),
  fiber: none(),
  disposed: !1,
  retiring: !1
}), timerEvent = (timer, attemptId) => {
  switch (timer) {
    case "startup":
      return { type: "StartupTimeout", attemptId };
    case "append":
      return { type: "AppendTimeout", attemptId };
    case "backoff":
      return { type: "BackoffElapsed", attemptId };
  }
}, ExitCause = Struct({ exitCode: Finite }), exitCodeOf = (error) => {
  if (!is(WorkerReceiveError)(error.reason))
    return;
  let decoded = decodeUnknownResult(ExitCause)(error.reason.cause);
  return isSuccess(decoded) ? decoded.success.exitCode : void 0;
}, createHistoryObserver = fn("ReviewHistory.createObserver")(function* (options) {
  if (!options.enabled)
    return;
  let report = (message) => {
    try {
      options.report(message);
    } catch {
      return;
    }
  };
  if (process.platform === "win32") {
    report("Jevvy Permissions history is unavailable on Windows because user-only ACLs cannot be verified. Set metrics.enabled to false to dismiss this diagnostic. Permission reviews are unchanged.");
    return;
  }
  let workers = yield* HistoryWorkers, workerScope = yield* make2();
  yield* addFinalizer2(() => close(workerScope, void_));
  let machine = createHistoryMachine({ lifetime: options.lifetime }), input = { lifetime: options.lifetime, maxAttempts: Number.MAX_SAFE_INTEGER }, [initial, initialEffects] = initialTransition(machine, input), snapshot = initial, settled = yield* make(), timers = yield* make9(/* @__PURE__ */ new Map()), attempts = yield* make9(/* @__PURE__ */ new Map()), faults = yield* unbounded(), timerKey = (attemptId, timer) => `${attemptId}:${timer}`, cancelTimer = fn("ReviewHistory.cancelTimer")(function* (attemptId, timer) {
    let key = timerKey(attemptId, timer), fiber = (yield* get2(timers)).get(key);
    fiber !== void 0 && (yield* update(timers, (map2) => {
      let next = new Map(map2);
      return next.delete(key), next;
    }), yield* interrupt(fiber));
  }), cancelTimersFor = fn("ReviewHistory.cancelTimersFor")(function* (attemptId) {
    let prefix = `${attemptId}:`, current = yield* get2(timers);
    yield* update(timers, (map2) => new Map([...map2].filter(([key]) => !key.startsWith(prefix))));
    for (let [key, fiber] of current)
      key.startsWith(prefix) && (yield* interrupt(fiber));
  }), dispatch, startTimer = fn("ReviewHistory.startTimer")(function* (intent) {
    let { attemptId, timer, durationMs } = intent, key = timerKey(attemptId, timer), previous = (yield* get2(timers)).get(key);
    previous !== void 0 && (yield* update(timers, (map2) => {
      let next = new Map(map2);
      return next.delete(key), next;
    }), yield* interrupt(previous));
    let fiber = yield* sleep(durationMs).pipe(andThen(gen(function* () {
      yield* update(timers, (map2) => {
        let next = new Map(map2);
        return next.delete(key), next;
      }), yield* dispatch(timerEvent(timer, attemptId));
    })), forkIn(workerScope));
    yield* update(timers, (map2) => {
      let next = new Map(map2);
      return next.set(key, fiber), next;
    });
  }), interrupt2 = (fiber) => interrupt(fiber).pipe(forkIn(workerScope), asVoid), handleRunFailure = fn("ReviewHistory.handleRunFailure")(function* (attemptId, error) {
    let exitCode = exitCodeOf(error);
    yield* dispatch(exitCode === void 0 ? { type: "Failure", attemptId, kind: "worker" } : { type: "Exit", attemptId, code: exitCode });
  }), runAttempt = fn("ReviewHistory.runAttempt")(function* (attemptId, handle) {
    let worker = yield* workers.open(options.configPath, dispatch({ type: "TerminationFailed", attemptId }), () => {
      handle.retiring || offerUnsafe(faults, attemptId);
    });
    yield* succeed(handle.worker, worker);
    let outcome = yield* worker.run((raw) => gen(function* () {
      let decoded = decodeUnknownResult(HistoryReply, { onExcessProperty: "error" })(raw);
      if (isFailure(decoded)) {
        handle.retiring || (yield* dispatch({ type: "Failure", attemptId, kind: "worker" }));
        return;
      }
      yield* dispatch({ type: "Reply", attemptId, reply: decoded.success });
    }), { onSpawn: dispatch({ type: "WorkerReady", attemptId }) }).pipe(result);
    isFailure(outcome) && !handle.retiring && (yield* handleRunFailure(attemptId, outcome.failure));
  }), open = fn("ReviewHistory.open")(function* (attemptId) {
    let workerCell = yield* make(), finished = yield* make(), handle = attemptHandle(workerCell, finished);
    yield* update(attempts, (map2) => new Map(map2).set(attemptId, handle));
    let fiber = yield* runAttempt(attemptId, handle).pipe(catchCause((cause) => hasInterrupts(cause) || handle.retiring ? void_2 : dispatch({ type: "Failure", attemptId, kind: "worker" })), ensuring(succeed(finished, void 0)), forkIn(workerScope));
    handle.fiber = some(fiber), handle.disposed && (yield* interrupt2(fiber));
  }), send = fn("ReviewHistory.send")(function* (intent) {
    let { attemptId, command } = intent, handle = (yield* get2(attempts)).get(attemptId);
    if (handle === void 0 || handle.disposed)
      return;
    let fiber = yield* gen(function* () {
      yield* (yield* _await(handle.worker)).send(command).pipe(catch_(() => handle.retiring ? void_2 : dispatch({ type: "Failure", attemptId, kind: "worker" })));
    }).pipe(forkIn(workerScope));
    handle.sends.add(fiber), fiber.addObserver(() => {
      handle.sends.delete(fiber);
    }), handle.disposed && (yield* interrupt2(fiber));
  }), dispose = fn("ReviewHistory.dispose")(function* (attemptId) {
    let handle = (yield* get2(attempts)).get(attemptId);
    if (handle === void 0)
      return;
    yield* update(attempts, (map2) => {
      let next = new Map(map2);
      return next.delete(attemptId), next;
    }), handle.disposed = !0, handle.retiring = !0;
    let sends = [...handle.sends];
    handle.sends.clear();
    for (let send2 of sends)
      yield* interrupt2(send2);
    isSome(handle.fiber) && (yield* interrupt2(handle.fiber.value));
  }), handleIntent = fn("ReviewHistory.handleIntent")(function* (intent) {
    switch (intent.type) {
      case "Open":
        yield* open(intent.attemptId);
        return;
      case "Send":
        yield* send(intent);
        return;
      case "Dispose":
        yield* dispose(intent.attemptId);
        return;
      case "StartTimer":
        yield* startTimer(intent);
        return;
      case "CancelTimer":
        yield* cancelTimer(intent.attemptId, intent.timer);
        return;
      case "CancelTimers":
        yield* cancelTimersFor(intent.attemptId);
        return;
    }
  });
  dispatch = fn("ReviewHistory.dispatch")(function* (event) {
    let result2 = yield* sync(() => {
      let next = advanceHistory(machine, snapshot, event);
      return snapshot = next.next, next.report !== void 0 && report(historyProblemMessage(next.report, options.lifetime)), next;
    });
    for (let intent of result2.intents)
      yield* handleIntent(intent);
    result2.next.context.settled && (yield* succeed(settled, void 0));
  }), yield* take(faults).pipe(flatMap((attemptId) => dispatch({ type: "Failure", attemptId, kind: "worker" })), forever, forkIn(workerScope));
  for (let intent of intentsOf(initialEffects))
    yield* handleIntent(intent);
  return yield* addFinalizer2(() => gen(function* () {
    let deadline = yield* sleep("500 millis").pipe(as("timeout"), forkChild);
    yield* dispatch({ type: "Stop" });
    let first = yield* _await(settled).pipe(as("settled"), raceFirst(join(deadline)));
    yield* interrupt(deadline), first === "timeout" && (yield* dispatch({ type: "FinalizeTimeout", attemptId: snapshot.context.attemptId }), yield* _await(settled).pipe(timeoutOption("500 millis")));
    let currentTimers = yield* get2(timers);
    for (let fiber of currentTimers.values())
      yield* interrupt(fiber);
    if (yield* set(timers, /* @__PURE__ */ new Map()), snapshot.context.closeAcknowledged)
      for (let handle of (yield* get2(attempts)).values())
        yield* _await(handle.finished).pipe(timeoutOption(EXIT_GRACE));
    let currentAttempts = yield* get2(attempts);
    for (let attemptId of currentAttempts.keys())
      yield* dispose(attemptId);
    yield* set(attempts, /* @__PURE__ */ new Map()), yield* close(workerScope, void_);
  })), { observe: fn("ReviewHistory.observe")(function* (input2) {
    if (snapshot.context.stopping || snapshot.context.settled)
      return;
    let projected = yield* try_({
      try: () => projectHistory(input2, randomUUID()),
      catch: () => new HistoryProjectionError()
    }).pipe(option);
    if (isNone(projected)) {
      yield* dispatch({ type: "Observe", projectionFailed: !0 });
      return;
    }
    if (projected.value === void 0) {
      yield* dispatch({ type: "Observe", oversized: !0 });
      return;
    }
    yield* dispatch({ type: "Observe", id: projected.value.id, bytes: eventBytes(projected.value), event: projected.value });
  }) };
});

// dist/claude/history-setup.js
var historySetupMessage = (problem) => {
  if (problem.kind === "unsupported-platform")
    return "Jevvy Permissions review history is unavailable on Windows because user-only ACLs cannot be verified. Set metrics.enabled to false to disable history. Permission reviews are unchanged.";
  if (problem.kind === "unsafe-path")
    return "Jevvy Permissions review history is unavailable because another user could change or read its files. Make sure you own the configuration folder and only you can write to it, the metrics folder has mode 0700, and its files have mode 0600. Remove symlinks and hardlinks from these paths, or set metrics.enabled to false. Permission reviews are unchanged.";
  if (problem.kind === "unsupported-schema")
    return "Jevvy Permissions review history is unavailable because the private global metrics directory contains unsupported entries. Check the existing history directory contents without modifying active database files, or set metrics.enabled to false. Permission reviews are unchanged.";
}, checkClaudeHistorySetup = fn("ClaudeCode.checkHistorySetup")(function* (configuration, preflight = preflightHistoryStore) {
  return yield* suspend(() => preflight(configuration.configPath)).pipe(match2({ onFailure: historySetupMessage, onSuccess: () => {
  } }), timeoutOption("500 millis"), map(getOrUndefined), catchCauseIf((cause) => !hasInterrupts(cause), () => undefined_));
});

// dist/claude/main.js
var handleInvocation = fn("ClaudeCode.handleInvocation")(function* () {
  let stdio = yield* Stdio, raw = yield* stdio.stdin.pipe(pipeThroughChannel(decodeText("utf-8", { ignoreBOM: !0 })), mkString), control = yield* createReviewControl(globalJevvyConfigPath()), output = yield* createClaudeHookHandler(loadClaudeConfiguration, acquireClaudeReviewer, loadAskRules, control, (configuration) => createHistoryObserver({ ...configuration, lifetime: "invocation", report: () => {
  } }).pipe(provide2(claudeHistoryWorkersLayer)), checkClaudeHistorySetup)(raw);
  output !== void 0 && (yield* run(succeed5(JSON.stringify(output)), stdio.stdout()));
}), run2 = async () => {
  try {
    await runPromise(handleInvocation().pipe(provide2(layer7)));
  } catch {
  }
};
run2();
