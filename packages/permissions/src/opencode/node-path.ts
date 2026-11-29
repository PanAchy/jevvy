import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import * as Option from "effect/Option"
import * as Path from "effect/Path"
import * as PlatformError from "effect/PlatformError"
import * as NodePath from "node:path"
import * as NodeUrl from "node:url"

const fileUrlOps = (windows: boolean | undefined) => ({
  fromFileUrl: (url: string | URL) => Effect.try({
    try: () => NodeUrl.fileURLToPath(url, { windows }),
    catch: (cause) => new PlatformError.BadArgument({ module: "Path", method: "fromFileUrl", cause }),
  }),
  toFileUrl: (path: string) => Effect.try({
    try: () => NodeUrl.pathToFileURL(path, { windows }),
    catch: (cause) => new PlatformError.BadArgument({ module: "Path", method: "toFileUrl", cause }),
  }),
})

const make = (impl: Omit<Path.Path, typeof Path.TypeId | "resolveWithin">): Path.Path => ({
  ...impl,
  [Path.TypeId]: Path.TypeId,
  resolveWithin(root, input) {
    if (impl.parse(input).root !== "") return Option.none()

    const base = impl.resolve(root)
    const candidate = impl.resolve(base, input)
    const relative = impl.relative(base, candidate)

    return relative === ".." || relative.startsWith(`..${impl.sep}`) || impl.isAbsolute(relative)
      ? Option.none()
      : Option.some(candidate)
  },
})

export const layer = Layer.succeed(Path.Path)(make({ ...NodePath, ...fileUrlOps(undefined) }))
