import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);
import {
  Stdio,
  createReviewControl,
  exit,
  findClaudeSetupProblem,
  fn,
  gen,
  globalJevvyConfigPath,
  inactiveReason,
  isFailure,
  layer,
  layer2,
  layer3,
  orElseSucceed,
  provide,
  run,
  runPromise,
  succeed3 as succeed
} from "./claude-shared-INIHQRWB.js";

// dist/claude/control.js
var readStatus = fn("ClaudeCode.readStatus")(function* (control) {
  let state = yield* control.read("claude").pipe(orElseSucceed(() => {
  }));
  if (state?.enabled === !1)
    return state;
  let idle = yield* findClaudeSetupProblem();
  return state === void 0 ? { idle: idle ?? `Jevvy could not read ${globalJevvyConfigPath()}.` } : idle === void 0 ? state : { enabled: !0, idle };
}), run2 = fn("ClaudeCode.runControl")(function* () {
  let stdio = yield* Stdio, [operation] = yield* stdio.args, result = yield* gen(function* () {
    let control = yield* createReviewControl(globalJevvyConfigPath()), status = yield* readStatus(control);
    operation === "toggle" && inactiveReason(status) === void 0 && (yield* control.change("claude"), status = yield* readStatus(control));
    let transcriptNotes = yield* control.readTranscriptNotes().pipe(orElseSucceed(() => !1));
    return { status, transcriptNotes };
  }).pipe(exit);
  return isFailure(result) ? (yield* run(succeed("Jevvy could not read or update its global configuration. Check that it is writable and try again."), stdio.stderr()), 1) : (yield* run(succeed(JSON.stringify(result.value)), stdio.stdout()), 0);
}), code = await runPromise(run2().pipe(provide([layer, layer2, layer3])));
code !== 0 && (process.exitCode = code);
