---
name: effect-ai
description: "Use when writing AI features with Effect AI (LanguageModel, Chat, DecisionModel, generateText, generateObject) or typed RPC between browser contexts: running one AI effect against several models, routing, rating or judging with a decision model, parallel calls that share a Chat, schemas the model generates at runtime, an iframe or worker as an RPC server. Also use when the user wants coding corrections enforced on later edits."
---

# Effect AI

Patterns from Harry Solovay's talk "Advanced Effect Design Patterns" (Effect Miami 3, https://www.youtube.com/watch?v=_tSGby_q890). The deck and its speaker notes are at https://github.com/harrysolovay/effect-miami. The speaker checked the examples on Effect 4.1.2. Before you use an API name, call the Skill tool with "effect-ts" and check it against the installed package.

The rule under every pattern: the model, the judge, the chat and the transport are all services. Write the effect once, and choose behavior by what you provide.

## One effect, many models

Every provider's model is a layer for the same `LanguageModel` service. A judge is a layer for a different service, `DecisionModel`.

```ts
const anthropic = AnthropicClient.layerConfig({ apiKey: Config.Redacted("ANTHROPIC_API_KEY") })
const openrouter = OpenRouterClient.layerConfig({ apiKey: Config.Redacted("OPENROUTER_API_KEY") })

const strong = AnthropicLanguageModel.layer({ model: "<model>" }).pipe(Layer.provide(anthropic))
const fast = OpenRouterLanguageModel.layer({ model: "<provider>/<model>" }).pipe(Layer.provide(openrouter))
const judge = OpenRouterDecisionModel.layer({ model: "<decision model>" }).pipe(Layer.provide(openrouter))

const idea = LanguageModel.generateText({ prompt: "…" }).pipe(Effect.map((r) => r.text)) // built once, not run

const PickBest = Decision.make({
  input: S.Struct({ strong: S.String, fast: S.String }),
  decisions: { best: Decision.classify({ instructions: "Which idea is best?", criteria: { strong: null, fast: null } }) },
})

const program = Effect.gen(function* () {
  const ideas = yield* Effect.all(
    { strong: idea.pipe(Effect.provide(strong)), fast: idea.pipe(Effect.provide(fast)) },
    { concurrency: "unbounded" },
  )
  const { answers: { best } } = yield* DecisionModel.decide(PickBest, { input: ideas })
  return ideas[best.label] // "strong" | "fast"
}).pipe(Effect.provide(judge), Effect.provide(FetchHttpClient.layer))
```

- Look the service up inside the effect, never outside it, so each copy resolves its own model.
- The judge returns a typed label with a probability for each candidate, not free text to parse, and you can swap it like the models it judges.
- A provider without an Effect 4 package can still go through OpenRouter.

## Decision models

When you need a label, a rating, a probability or a location, use a decision model, not structured output from an LLM. It answers a typed question with probabilities, and the talk cites it as about 400 times cheaper and faster than an LLM. A decision is data: an input schema plus named questions about it.

```ts
const Triage = Decision.make({
  input: S.Struct({ subject: S.String, body: S.String }),
  decisions: {
    team: Decision.classify({
      instructions: "Which team should handle this ticket?",
      criteria: { billing: "Charges, refunds, invoices", technical: "Bugs, errors, outages", sales: null },
    }),
    severity: Decision.rate({
      instructions: "How severe is the reported issue?",
      criteria: ["cosmetic", { label: "degraded", description: "Broken, but a workaround exists" }, { label: "blocking", description: "No workaround exists" }],
    }),
    urgent: Decision.probability({
      instructions: "The message is time-sensitive",
      criteria: { true: "Someone needs to act within the hour", false: "It can wait until the next business day" },
    }),
  },
})

const { answers } = yield* DecisionModel.decide(Triage, { input: ticket })
answers.team.label          // "billing" | "technical" | "sales"
answers.team.probabilities  // a probability for every label
answers.severity.rating     // e.g. 1.3: between degraded (1) and blocking (2)
if (answers.urgent.probability > 0.8) yield* pageOnCall(ticket)
```

| Kind | Answers | Notes |
|---|---|---|
| `classify` | One of several unordered labels | At least two labels. The criteria are the labels; use `null` when a label explains itself. |
| `rate` | A point on an ordered scale | Levels go from lowest to highest. Each is a string or `{ label, description }`. The rating is weighted by probability, so it can fall between levels. |
| `probability` | How likely a statement is | Write a statement, not a question. If you describe the outcomes, describe both. The threshold is a decision your code makes, where you can tune it. |
| `locate` | Where something is in an image | Mark the field with `Decision.Image`. `image` is the field's path in the encoded input and can go deep (`"frames[2].frame"`). The model must be created with `supportsLocate: true`. The box is `{ left, top, right, bottom }` as fractions from the top-left. It always returns one box, even when there is nothing to find, so pair it with a `probability` that the target is there. |

- One `Decision.make` can mix all four kinds, and one call answers them all.
- `decide` fails unless every decision is answered. `decideSettled` returns a `Result` per decision, so one refusal doesn't cost you the rest. A failure's reason is `"Missing" | "Refused" | "NoDistribution" | "Invalid"`.
- To choose a decision provider or find more uses for decision models, use TypeSafe's `typesafe-ai` skill. If it isn't installed, ask the user to run `npx skills add typesafe-ai/skills --skill typesafe-ai`, then continue.

## Branch a conversation

`Chat.Chat` is an ordinary service, and its history is a `Ref`. Each `generateText` call reads that history and appends to it. A one-permit semaphore keeps each turn whole, but the lock is per call, not per caller. Parallel fibers therefore interleave: all the role prompts land first, then all the questions, and every question sees every role. Give each branch its own copy:

```ts
export const branch = Effect.provideServiceEffect(
  Chat.Chat,
  Effect.gen(function* () {
    const chat = yield* Chat.Chat                // the outer chat
    const history = yield* Ref.get(chat.history) // snapshot it
    return yield* Chat.fromPrompt(history)       // a new chat seeded with the snapshot
  }),
)

const program = Effect.gen(function* () {
  const chat = yield* Chat.Chat
  yield* chat.generateText({ prompt: "Let's review some code." })
  yield* Effect.all(["security", "performance", "design"].map(flow(review, branch)), { concurrency: "unbounded" })
}).pipe(Effect.provideServiceEffect(Chat.Chat, Chat.empty), Effect.provide(XConfig.layer))
```

`branch` is a function from an effect to the same effect, still requiring a `Chat` to copy from, so it composes with `flow`. `review` doesn't change: it still just asks for `Chat.Chat`. Each branch sees the opening exchange plus only its own turns, and the outer chat keeps just the opening.

## Schemas from the model

A schema is a value, so the shape of one response can come from another. Both steps are ordinary structured output. The only new piece is turning a description back into a schema:

```ts
const Field = S.Struct({
  name: S.String,
  type: S.Literals(["string", "number", "boolean", "string[]", "number[]"]), // the whole vocabulary
  description: S.String,
})
const Shape = S.Struct({ title: S.String, fields: S.Array(Field) })

const types = {
  string: S.String, number: S.Finite, boolean: S.Boolean,
  "string[]": S.Array(S.String), "number[]": S.Array(S.Finite),
} as const

const hydrate = ({ title, fields }: typeof Shape.Type) =>
  S.Struct(Object.fromEntries(fields.map((f) => [f.name, types[f.type].annotate({ description: f.description })])))
    .annotate({ title })

const { value: shape } = yield* LanguageModel.generateObject({ prompt: `Describe the metadata worth tracking for ${world}.`, schema: Shape })
const { value } = yield* LanguageModel.generateObject({ prompt: `Invent ${world}.`, schema: hydrate(shape) })
```

- Use `S.Finite`, not `S.Number`. `S.Number`'s JSON codec also allows the strings `"Infinity"` and `"NaN"`, which clutters what is sent to the model and drops the field's description.
- The model's own field descriptions and title come back to it in step two, and the answer is decoded against them.

## RPC over any transport

The protocol behind an Effect RPC client and server is pluggable, and the `RpcGroup` contract stays the same:

```ts
RpcClient.layerProtocolHttp({ url })       // over HTTP
RpcClient.layerProtocolSocket()            // over a WebSocket
RpcClient.layerProtocolWorker({ size: 1 }) // over a worker or a MessagePort
```

A `MessagePort` is exactly what a Web Worker talks over, so the worker protocol also works for an iframe: the iframe becomes the worker. Use this to keep secrets on another origin (an embedded wallet, for example). The same-origin policy keeps the host page out of the iframe's storage, and `postMessage` alone carries only untyped data.

1. **Contract.** A library defines the `RpcGroup`, with one schema per call, including streams and typed errors. The host imports it to build a client, and the iframe app imports it to implement the server.
2. **Handshake.** The host mounts a hidden, sandboxed iframe. The iframe posts `RequestIframeIntroduction` to its parent ("I'm ready"). The host checks the origin, creates a `MessageChannel` and posts `IframeIntroduction` with `[port2]` ("here's your end"). Both sides then speak the worker protocol over `port1` and `port2`.
3. **Host layer:**

   ```ts
   export const layer = Effect.gen(function* () {
     const requested = yield* BrowserStream.fromEventListenerWindow("message").pipe(
       Stream.filter(({ data, origin }) => origin.startsWith(iframeOrigin) && S.is(RequestIframeIntroduction)(data)),
       Stream.take(1),
       Stream.runDrain,
       Effect.forkScoped, // listen before mounting, so the ready message can't be missed
     )
     const iframe = document.createElement("iframe")
     Object.assign(iframe, { sandbox: "allow-scripts allow-same-origin", src: iframeUrl })
     document.body.appendChild(iframe)
     yield* Fiber.join(requested)
     const context = yield* Effect.fromNullishOr(iframe.contentWindow)
     const { port1, port2 } = new MessageChannel()
     context.postMessage(IframeIntroduction.make({}), iframeOrigin, [port2]) // addressed to that origin only
     yield* Effect.addFinalizer(() => Effect.sync(() => iframe.remove()))    // the iframe lives as long as the layer
     return BrowserWorker.layer(() => port1)
   }).pipe(
     Effect.retry(Schedule.exponential("100 millis", 2).pipe(Schedule.jittered, Schedule.upTo({ times: 6 }))),
     Layer.unwrap,
   )
   ```

   The retry covers a flaky mount, for example when browser extensions send conflicting messages.
4. **Client.** It is an ordinary service, and everything specific to the iframe lives in the one layer above:

   ```ts
   export class IframeClient extends Context.Service<IframeClient>()("app/IframeClient", {
     make: RpcClient.make(IframeRpcGroup),
   }) {
     static readonly layer = Layer.effect(this, this.make).pipe(
       Layer.provide(RpcClient.layerProtocolWorker({ size: 1 }).pipe(Layer.provide(IframeWorker.layer))),
     )
   }

   const { payload } = yield* (yield* IframeClient).Propose(proposal) // typed success, typed error
   ```

5. **Iframe side:**

   ```ts
   export const serveIframe = Effect.gen(function* () {
     const deferred = yield* Deferred.make<MessagePort>()
     const scope = yield* Scope.make()
     yield* BrowserStream.fromEventListenerWindow("message").pipe(
       Stream.runForEach(Effect.fn(function* ({ data, ports: [port] }) {
         if (port && S.is(IframeIntroduction)(data)) {
           yield* Deferred.succeed(deferred, port)
           yield* Scope.close(scope, Exit.void) // the listener doesn't outlive its job
         }
       })),
       Effect.forkIn(scope, { startImmediately: true }),
     )
     parent.postMessage(RequestIframeIntroduction.make({}), "*") // carries no data, so "*" is fine
     const port = yield* Deferred.await(deferred)
     return yield* RpcServer.layer(IframeRpcGroup).pipe(
       Layer.provide([handlerLayers, RpcServer.layerProtocolWorkerRunner.pipe(Layer.provide(BrowserWorkerRunner.layerMessagePort(port)))]),
       Layer.launch,
     )
   })
   ```

## Traits: corrections that stay enforced

A correction given in chat is lost when the conversation ends. [Traits](https://traits.sh) saves each correction as `.agents/traits/<name>.md`, a natural-language assertion about code, and checks later edits against it. Each trait becomes one `Decision.classify` with the labels `compliant`, `violation`, `not-applicable` and `inconclusive`. Traits are batched (up to 16 per `Decision.make`), and anything marked `violation` or `inconclusive` goes back to the agent to fix.

If the `derive_trait` and `check_traits` tools aren't available, tell the user to run `/setup-traits`.
