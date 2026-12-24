import * as Clock from "effect/Clock"
import * as Effect from "effect/Effect"
import * as Ref from "effect/Ref"
import * as Schema from "effect/Schema"
import { JevProvider, JevProviderErrorKind } from "./core-schemas.ts"
import type { JevProviderFailure } from "./core.ts"

const MAX_PAUSE_MS = 5 * 60_000

const RATE_LIMIT_PAUSE_MS = 60_000

const OUTAGE_PAUSE_MS = 60_000

/** One slow answer is normal. Two in a row means each new command would wait for the timeout too. */
const OUTAGE_FAILURES = 2

/** Failures this close together are one short interruption. */
const SAME_OUTAGE_MS = 1000

const Milliseconds = Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0))

/** Recent provider trouble. It never holds commands, decisions, or provider messages. */
export const ProviderHealth = Schema.Struct({
  provider: JevProvider,
  kind: JevProviderErrorKind,
  status: Schema.optionalKey(Schema.Int),
  /** Outages in a row, without an answer in between. */
  outages: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  /** When the failed request began. Only an answer to a request at least as recent proves recovery. */
  startedMs: Milliseconds,
  /** When the last counted failure ended. Failures that overlap it do not move it, or the count would never grow. */
  failedAtMs: Milliseconds,
  pausedUntilMs: Milliseconds,
})

export interface ProviderHealth extends Schema.Schema.Type<typeof ProviderHealth> {}

type HealthChange = (current: ProviderHealth | undefined) => ProviderHealth | undefined

export interface ProviderHealthStore {
  readonly read: Effect.Effect<ProviderHealth | undefined>
  readonly update: (change: HealthChange) => Effect.Effect<void>
}

/** Enough for a host that keeps running. */
export const memoryHealthStore = Ref.make<ProviderHealth | undefined>(undefined).pipe(
  Effect.map((health): ProviderHealthStore => ({ read: Ref.get(health), update: (change) => Ref.update(health, change) })),
)

const pauseMs = (failure: JevProviderFailure, outages: number): number => {
  switch (failure.kind) {
    case "rate-limited":
      return failure.retryAfterMs ?? RATE_LIMIT_PAUSE_MS
    case "credits-exhausted":
    case "quota-exhausted":
      return failure.retryAfterMs ?? MAX_PAUSE_MS
    default:
      return Math.max(failure.retryAfterMs ?? 0, outages >= OUTAGE_FAILURES ? OUTAGE_PAUSE_MS : 0)
  }
}

const afterFailure = (previous: ProviderHealth | undefined, failure: JevProviderFailure, startedMs: number, now: number): ProviderHealth => {
  const sameOutage = previous !== undefined && previous.outages > 0 &&
    (startedMs < previous.failedAtMs || now < previous.failedAtMs + SAME_OUTAGE_MS)
  const outages = failure.kind !== "unavailable" ? 0 : sameOutage ? previous.outages : (previous?.outages ?? 0) + 1
  const failedAtMs = failure.kind === "unavailable" && sameOutage ? previous.failedAtMs : now
  // Capped, so adding credit or a provider recovering early is noticed without a restart.
  const pausedUntilMs = now + Math.min(pauseMs(failure, outages), MAX_PAUSE_MS)

  // A longer pause that still runs keeps its reason.
  const longer = previous !== undefined && previous.pausedUntilMs > Math.max(pausedUntilMs, now) ? previous : undefined
  const { provider, kind, status } = longer ?? failure

  return {
    provider,
    kind,
    ...(status === undefined ? {} : { status }),
    outages,
    startedMs: longer?.startedMs ?? startedMs,
    failedAtMs,
    pausedUntilMs: longer?.pausedUntilMs ?? pausedUntilMs,
  }
}

/** A record from the future means the clock moved back, so its times say nothing. */
const usable = (health: ProviderHealth | undefined, now: number): ProviderHealth | undefined =>
  health === undefined || health.failedAtMs > now || health.pausedUntilMs > now + MAX_PAUSE_MS ? undefined : health

export const recordFailure = Effect.fn("ProviderHealth.recordFailure")(function*(store: ProviderHealthStore, failure: JevProviderFailure, startedMs: number) {
  const now = yield* Clock.currentTimeMillis

  yield* store.update((current) => afterFailure(usable(current, now), failure, startedMs, now))
})

export const recordAnswer = (store: ProviderHealthStore, startedMs: number) =>
  store.update((current) => current !== undefined && startedMs < current.startedMs ? current : undefined)

export const currentPause = Effect.fn("ProviderHealth.currentPause")(function*(store: ProviderHealthStore): Effect.fn.Return<JevProviderFailure | undefined> {
  const now = yield* Clock.currentTimeMillis
  const health = usable(yield* store.read, now)

  if (health === undefined || health.pausedUntilMs <= now) return undefined

  return {
    provider: health.provider,
    kind: health.kind,
    message: `Reviews are paused after ${health.provider} failed (${health.kind})`,
    status: health.status,
    retryAfterMs: health.pausedUntilMs - now,
  }
})
