# Advanced patterns

Patterns from Harry Solovay's talk "Advanced Effect Design Patterns" (Effect Miami 3, https://www.youtube.com/watch?v=_tSGby_q890). The deck and its speaker notes are at https://github.com/harrysolovay/effect-miami. The speaker checked the examples on Effect 4.1.2. Check every API name against the installed package before you use it.

Each pattern removes repetition or a class of bug. Use one only when the code in front of you has that repetition or that bug.

| Pattern | Use it when |
|---|---|
| [Service factory](#service-factory) | Several tags have the same shape |
| [The layer is the plugin](#the-layer-is-the-plugin) | A library needs an implementation the user chooses |
| [Capability tags](#capability-tags) | Code must adapt to whichever implementations were provided |
| [Carry context](#carry-context) | An effect is stored and run later or elsewhere |
| [Errors render themselves](#errors-render-themselves) | HTTP handlers map expected errors to statuses by hand |
| [Atomic writes](#atomic-writes) | A file is created or replaced while other code may read it |
| [Variant schemas](#variant-schemas) | One record has several shapes (select, insert, json) |
| [Shared env](#shared-env) | Services in a monorepo share part of their config |
| [Layers that register](#layers-that-register) | The point of a layer is to add an entry to a registry |
| [One memoMap across runtimes](#one-memomap-across-runtimes) | Atoms and a `ManagedRuntime` (or per-request handlers) must share service instances |
| [Correlate requests with Deferred](#correlate-requests-with-deferred) | One fiber must wait until a different request arrives |

The last two, and the fallback in [Shared env](#shared-env), come from the deck repo's `PATTERNS.md`, not from the talk.

## Service factory

A curried factory returns a `Context.Service` tag with the shared members (schema, layer) attached. Each member of the family is one line.

```ts
export interface Topic<Self, Id extends string, Item extends S.Top>
  extends Context.Service<Self, PubSub.PubSub<Item["Type"]>> {
  new (_: never): Context.ServiceClass.Shape<Id, PubSub.PubSub<Item["Type"]>>
  readonly schema: Item
  readonly layer: Layer.Layer<Self>
}

export const Service =
  <Self>() =>
  <Id extends string, Item extends S.Top>(id: Id, schema: Item): Topic<Self, Id, Item> => {
    const tag = Context.Service<Self, PubSub.PubSub<Item["Type"]>>()(id)
    const layer = Layer.effect(tag, PubSub.unbounded<Item["Type"]>())
    return Object.assign(tag, { schema, layer })
  }

export class OrderPlaced extends Topic.Service<OrderPlaced>()("app/OrderPlaced", Order) {}
OrderPlaced.layer   // the layer comes with the class
OrderPlaced.schema  // so does the schema
```

- Keep `<Self>()` as a separate first call, as `Context.Service` does: TypeScript can't infer some type arguments while you write others explicitly.
- `Item extends S.Top` accepts any schema. (`S.Any` would mean the schema for `any`.)
- The tag is a plain `Context.Service`, and consumers never learn there was a factory: `yield*`, `Layer` and `Effect.provide` work unchanged. `Object.assign` keeps the tag's constructor type, so `extends` still works.
- Type the constructor argument as `never`: members are yielded, never constructed.
- Annotate the return type with a named interface, so hovers and docs show `Topic`. The body doesn't change, and a body that drifts from the interface fails at the factory, not at every call site. Skip it in app code, but add it once a library exports the factory.

## The layer is the plugin

Don't build a provider registry keyed by strings (`{ provider: "openrouter" }` → `providers[name](options)`). Let the user's config file export a layer. The user picks the implementation and wires its dependencies and secrets, and the library only yields the service.

```ts
// x-config.ts (user)
export default {
  layerLanguageModel: OpenRouterLanguageModel.layer({ model: "<provider>/<model>" }).pipe(
    Layer.provide(OpenRouterClient.layerConfig({ apiKey: Config.Redacted("OPENROUTER_API_KEY") })),
  ),
} satisfies XConfig

// XConfig.ts (library)
export const XConfig = S.Struct({
  layerLanguageModel: S.declare(
    (u): u is Layer.Layer<LanguageModel.LanguageModel, unknown, HttpClient.HttpClient> => Layer.isLayer(u),
  ),
})
export const layer = Effect.gen(function* () {
  const module = yield* Effect.promise(() => import(configUrl))
  const config = yield* S.decodeUnknownEffect(XConfig)(module.default)
  return config.layerLanguageModel.pipe(Layer.orDie)
}).pipe(Layer.unwrap)
```

- `satisfies XConfig` gives the user a type error. At runtime the guard can only check `Layer.isLayer`: building the layer to inspect it could open connections or spend tokens.
- `S.declare` makes "a layer that provides `LanguageModel`" a schema, so a bad config fails with a `SchemaError` when it loads, not with a crash later.
- `Layer.orDie`: the library can't know the layer's errors, so they are defects.
- Library code asks for `LanguageModel` and never names a provider. After `XConfig.layer` is provided, the only requirement left is `HttpClient`, which the app supplies.
- Switching to another provider or an internal gateway changes only the user's config, never the library.

## Capability tags

A tag is a key plus a type, with no implementation, so it can sit in plain metadata without bundling any code. `yield*` on a tag makes it a requirement the type system enforces. `Effect.serviceOption` turns it into a question asked at runtime.

```ts
export const eip155 = {
  8453: { asset: Eip155Asset.make("0x…", …), decimals: 6, schemes: [Erc3009Scheme.Erc3009Scheme, Permit2Scheme.Permit2Scheme] },
} as const satisfies References

const pay = Effect.fn(function* (deployments: Record<string, Deployment>) {
  for (const [network, deployment] of Object.entries(deployments)) {
    for (const scheme of deployment.schemes) {
      const adapter = yield* Effect.serviceOption(scheme) // Option<Adapter>
      if (Option.isSome(adapter)) { /* use the scheme */ }
    }
  }
  return yield* new NoSupportedScheme()
})

pay(EURC).pipe(Effect.provide([layerErc3009, layerPermit2])) // providing a layer opts in
```

The first provided scheme wins, and nothing provided is a typed failure, not a crash. The set of layers you provide is the configuration: no flags, no registry and no list of enabled schemes to keep in sync.

## Carry context

An effect stored in a registry (a `Context.Reference` map of hooks) is registered at one point in the lifecycle and run at another, by code with a different context. Its requirements no longer type-check: `Effect<void, never, Database>` is not `Effect<void>`. Capture the context where you register it:

```ts
const hooks = yield* Hooks
const context = yield* Effect.context<Database>() // propagates the requirement to the outer effect
hooks.set(name, flow(f, Effect.scoped, Effect.provideContext(context)))
```

- Register the hook inside a layer (`layerHook("order.placed", saveOrder).pipe(Layer.provide(Database.layer))`). The hook's requirements become the layer's requirements, so the type system still checks that `Database` is provided.
- `Effect.context<R>()` is typed by `R`, but at runtime it captures every service in the fiber. `provideContext` merges: the runner's services stay visible, and the captured ones win. Choose what the stored effect inherits with `Context.pick(Database)(context)` or `Context.omit(Scope.Scope)(context)`.
- **The Scope trap:** `flow(f, Effect.provideContext(context), Effect.scoped)` is wrong. The captured context includes the layer's `Scope`. With `provideContext` innermost, that Scope shadows the fresh one from `Effect.scoped`, so whatever a hook acquires stays open until the app's layers are torn down. Swap them, as above: the innermost provide wins, so the fresh Scope sits closest to `f` and each call releases what it acquired. Both orders type-check, which is why this is easy to miss.

## Errors render themselves

Don't `catchTag` in each handler and map the error to a status. That repeats the error definition, and a forgotten mapping turns an expected error into a 500. Put the response on the error:

```ts
export class UserNotFound extends Data.TaggedError("UserNotFound")<{ readonly id: string }>
  implements HttpServerRespondable.Respondable {
  [HttpServerRespondable.symbol]() {
    return HttpServerResponse.json({ error: "UserNotFound", id: this.id }, { status: 404 })
  }
  readonly [ErrorReporter.ignore] = true // expected: keep it out of tracing and error reporting
}
```

- Handlers just `yield* findUser(id)`, with no `catchTag` and no status code. The error stays in the typed channel all the way to the wire.
- A respondable error becomes exactly the response it describes. Anything else still falls back to a 500.
- `ErrorReporter.ignore` keeps an expected failure out of every reporter built with `ErrorReporter.make`, including the OTel one, without changing its response. A respondable error without it (a 403, say) is still reported.
- For standard bodies, return `Effect.succeed(ProblemDetails.toResponse({ type, status, title, detail }))` (RFC 9457, `application/problem+json`).
- With `HttpApi`, put the status on the schema instead: `S.TaggedError<UserNotFound>()("UserNotFound", { id: S.String }, { httpApiStatus: 404 })`. The status then also appears in the OpenAPI responses.

## Atomic writes

Checking `exists` and then calling `writeFileString` has three bugs: two concurrent creates can both pass the check, readers and file watchers can see a half-written file, and a crash partway through leaves a truncated file. (In the speaker's test, 10 concurrent creates of one name all reported success, and the last writer won.) Write somewhere private, then publish with one atomic file-system call:

```ts
export const create = Effect.fn(function* (directory: string, name: string, contents: string) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const staging = yield* fs.makeTempDirectoryScoped({ directory, prefix: ".write-" })
  const staged = path.join(staging, name)
  yield* fs.writeFileString(staged, contents)
  yield* fs.link(staged, path.join(directory, name)).pipe(
    Effect.catchReason("PlatformError", "AlreadyExists", () => new FileAlreadyExists({ name })),
  )
}, Effect.scoped)
```

- **Create if absent:** `link` fails when the target exists, so the existence check and the write are one step.
- **Replace:** `stat` the target, `chmod` the staged file to the same `mode`, then `rename(staged, target)`. Readers see the old contents or the new ones, never a mix, and the permissions don't silently change.
- `catchReason` picks the `AlreadyExists` reason out of `PlatformError`.
- `makeTempDirectoryScoped` ties the staging directory to the Scope, so it is deleted on success, failure or interruption.
- Stage beside the target, not in `/tmp`: `link` and `rename` only work within one filesystem. The `.write-` prefix keeps the staging directory out of watchers that look for a pattern such as `*.md`.

## Variant schemas

Define the fields once and extract a schema for each place the record is used. `VariantSchema` comes from `effect/schema`, and every export of it and of `Model` is marked `@stability unstable`.

```ts
const variants = VariantSchema.make({ variants: ["select", "insert", "json"], defaultVariant: "select" })
const fields = variants.Struct({
  id: S.Number.pipe(variants.FieldOnly(["select", "json"])),
  email: S.String,
  passwordHash: S.String.pipe(variants.FieldOnly(["select", "insert"])),
  createdAt: S.DateTimeUtc.pipe(variants.FieldOnly(["select", "json"])),
})
export const User = variants.extract(fields, "select")
export const UserInsert = variants.extract(fields, "insert")
export const UserJson = variants.extract(fields, "json")
```

- The result is three ordinary `Schema.Struct`s, each with its own type.
- Sending a generated column on an insert is a type error.
- Encoding a response with `UserJson` leaves `passwordHash` behind.
- Why not derive the variants with `mapFields(Struct.omit(...))`? That handles one field missing from one variant, but with several variants the rules spread across several derivations. A variant field keeps the decision next to the field.
- For SQL rows, `Model.Class` packages the same idea: `Model.GeneratedByDb(...)` and `Model.Sensitive(...)` produce `select`, `insert`, `update`, `json`, `jsonCreate` and `jsonUpdate`.

## Shared env

One `SharedEnv` effect holds the fields every service needs. Each package's env is a `Context.Service` that extends it:

```ts
export const SharedEnv = Effect.gen(function* () {
  const STAGE = Config.schema(Stage, "STAGE")
  return yield* Config.all({
    STAGE,
    OTEL_EXPORTER_OTLP_ENDPOINT: Config.String("OTEL_EXPORTER_OTLP_ENDPOINT"),
    OTEL_EXPORTER_OTLP_HEADERS: Config.Redacted("OTEL_EXPORTER_OTLP_HEADERS"),
    OTEL_METRICS_EXPORTER: STAGE.pipe(Config.map((v) => (v.startsWith("dev_") ? "none" : "otlp"))),
  })
})

export class ServiceAEnv extends Context.Service<ServiceAEnv>()("service-a/Env", {
  make: Effect.gen(function* () {
    const shared = yield* SharedEnv
    return yield* Config.all({ STRIPE_API_KEY: Config.Redacted("STRIPE_API_KEY") }).pipe(
      Effect.map(Struct.assign(shared)),
    )
  }),
}) {}

const { STRIPE_API_KEY, STAGE } = yield* ServiceAEnv // Redacted<string>, Stage
```

- Each package gets one typed object with the shared fields defined once. `Stage` is a schema (`dev_*`, `staging-N` or `prod`), secrets print as `<redacted>`, and derived values such as the metrics exporter live in the base.
- A missing variable fails at startup with a `ConfigError` that names the key.
- Provide each env with `Layer.effect(ServiceAEnv, ServiceAEnv.make)`.
- To let one caller supply a value directly while the others read it from the environment, prefer a service that is already provided and fall back to `Config`. In the deck's code, the deploy stack provides the stage as a service, and the runtime reads it from an environment variable:

  ```ts
  const STAGE = yield* Effect.serviceOption(StageService).pipe(
    Effect.map(Option.flatMap(S.decodeUnknownOption(Stage))),
    Effect.map(Option.match({ onSome: Config.succeed, onNone: () => Config.schema(Stage, "STAGE") })),
  )
  ```

The deploy code and the service read the same definition, so they can't disagree about what is required. In the talk's Alchemy setup, the deploy runs the Worker's init and binds every `Config` it reads onto the Worker as a secret, and at runtime the same reads resolve from the Worker's environment. A one-time bootstrap stack turns each `Config.Redacted` in the local `.env` into a GitHub Actions secret. A secret then travels as one `Config.Redacted("STRIPE_API_KEY")` the whole way: `.env` → GitHub secret → workflow env → Worker secret → `yield* ServiceAEnv`, and nobody copies it by hand.

## Layers that register

A layer can fill a registry instead of providing a service. Combine it with [carry context](#carry-context), so each entry keeps the services it needs:

```ts
type Handler = (input: string) => Effect.Effect<string>

class HandlerRegistry extends Context.Reference<Map<string, Handler>>("app/HandlerRegistry", {
  defaultValue: () => new Map(),
}) {} // a Reference always has a value, so yielding it never fails

const layerHandler = <R>(name: string, f: (input: string) => Effect.Effect<string, never, R>) =>
  Effect.gen(function* () {
    const registry = yield* HandlerRegistry
    const context = yield* Effect.context<R>()
    registry.set(name, flow(f, Effect.provideContext(context)))
    return Layer.empty
  }).pipe(Layer.unwrap)
```

- Anything that yields `HandlerRegistry` sees the same instance unless another one is explicitly provided.
- Providing `layerHandler("upper", upper)` adds no service. It adds an entry to a `Map` the consumer already holds, and building the layer is the whole point.
- Consumers look entries up when a handler is called, not when they are built. Then the order of the layers doesn't matter.

## One memoMap across runtimes

A `MemoMap` is how Effect deduplicates layer construction. Each runtime has its own by default, so building `layerApp` once for React atoms and again for a `ManagedRuntime` creates two copies of every service: two WebSockets, two key stores. Give both runtimes one memoMap, and they share the same instances:

```ts
export const memoMap = Layer.makeMemoMapUnsafe()
export const atomRuntime = Atom.context({ memoMap })(layerApp)
export const AppRuntime = ManagedRuntime.make(layerApp, { memoMap })
```

The same idea separates a long-lived prelude from per-request services. Build one `ManagedRuntime` from the prelude, then provide the request-scoped services on each call and pass the runtime's memoMap on, so per-request layers reuse the prelude's services:

```ts
const runtime = ManagedRuntime.make(layerPrelude) // module level, built once

export default {
  fetch: (request: Request, ctx: ExecutionContext) =>
    handler.pipe(
      Effect.provide([
        Layer.succeed(ExecutionContextService, ctx),
        Layer.succeed(HttpServerRequest.HttpServerRequest, HttpServerRequest.fromWeb(request)),
      ]),
      Effect.scoped,
      Effect.provideService(Layer.CurrentMemoMap, runtime.memoMap),
      runtime.runPromise,
    ),
}
```

Create the runtime at module level. The deck's notes flag the bug in their own code: with the runtime declared inside `fetch`, the prelude was rebuilt on every request.

## Correlate requests with Deferred

When one fiber must pause until a different request arrives (for example, an LLM stream that needs a payment before it can call a tool), keep a service that maps an ID to a `Deferred`:

```ts
export const layerMemory = Layer.effect(
  Invoices,
  Effect.sync(() => {
    const pending: Record<InvoiceId, { readonly accepts: Accepts; readonly deferred: Deferred.Deferred<Payload> }> = {}
    return {
      add: Effect.fnUntraced(function* (accepts, id) {
        pending[id] = { accepts, deferred: yield* Deferred.make<Payload>() }
      }),
      await: Effect.fnUntraced(function* (id) {
        const { deferred } = yield* Effect.fromNullishOr(pending[id])
        return yield* Deferred.await(deferred)
      }),
      resolve: Effect.fnUntraced(function* (id, payload) {
        const { deferred, accepts } = yield* Effect.fromNullishOr(pending[id])
        if (!isAcceptable(accepts, payload)) {
          delete pending[id]
          return yield* new PayloadUnacceptableError({ accepts })
        }
        return yield* Deferred.succeed(deferred, payload)
      }),
    }
  }),
)

// the waiting side
yield* invoices.add(required.accepts, id)
const payloadFiber = yield* invoices.await(id).pipe(Effect.forkChild) // start waiting before notifying
yield* client.send("PaymentRequired", { required })
const payload = yield* Fiber.join(payloadFiber)
```

- A later RPC (`SendPayment`) calls `resolve` with the same ID, and the waiting effect reads as one sequence.
- Fork the wait before notifying the client, so a fast reply can't arrive before anyone is waiting.
- Callers see only the `Invoices` interface, so swapping the in-memory layer for a durable one changes no caller.
