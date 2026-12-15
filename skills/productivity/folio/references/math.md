# Writing with math

Start with something the reader can check. In [Six rolls, one six?](../assets/showcase/first-six.html), two people roll a die six times each. One gets no sixes and the other gets two. The average is one, yet only half the players saw a six. The [Markdown source](../assets/showcase/first-six.md) uses that distinction to explain expected value and probability.

Use a number if a number answers the question. Give a formula when the reader needs the rule. Define each symbol near its first use, including units and allowed values. Follow a calculation with what the answer means for the original question.

## Write fixed notation in Markdown

Use TeX in the Markdown body of `.md` or `.svx`. Folio builds the equations with KaTeX and embeds the fonts and MathML in the HTML. Fixed equations need no browser script.

```md
If a square has side length $s$ in metres, its area is $A(s)=s^2$.
Doubling the side gives four times the area.

$$
A(2s)=(2s)^2=4s^2=4A(s).
$$
```

- Keep inline math on one line, with no space just inside either `$`. A closing `$` immediately before a digit stays literal. Write `\$` for a literal dollar sign in ambiguous text. Keep code samples in backticks.
- Put `$$` on lines around a display or write the whole display on one line. A `math` fence works too. Use `tex` as the fence language to show the source.
- When adapting TeX, keep `\( ... \)` for inline math and `\[ ... \]` for displays. Leave the surrounding document setup out.
- Write TeX backslashes and braces directly. In `.svx`, a brace inside math belongs to TeX. Put changing values in `Equation`. Keep frontmatter plain and place notation in the body.
- Prefer a short display to an inline fraction that forces the text apart. Break a long derivation at the equals signs. Wide displays can scroll within the reading column.

| Idea | TeX inside the delimiters |
|---|---|
| Index, exponent, root | `a_{n+1} = \sqrt{a_n^2 + 1}` |
| Functions | `f(\theta) = \sin^2\theta + \cos^2\theta` |
| Average | `\bar{x} = \frac{1}{n}\sum_{i=1}^n x_i` |
| Conditional probability | `P(A\mid B) = \frac{P(A\cap B)}{P(B)}` for `P(B)>0` |
| Rate and accumulation | `v(t)=\frac{ds}{dt}` and `s(t)-s(0)=\int_0^t v(u)\,du` |
| Matrix | `\begin{pmatrix}1 & 2 \\ 3 & 4\end{pmatrix}` |
| A value with units | `v = 12\,\mathrm{m/s}` |

Use `\sin`, `\log` and `\operatorname{rank}` for named functions. Use `\text{...}` for words and `\approx` for rounded results. See the [KaTeX functions list](https://katex.org/docs/supported.html) for other commands. A build error points to the opening line of the expression.

## Make the reasoning visible

Give a reason for the step a reader might dispute. For example, the average speed on a round trip depends on how long each leg takes. A cyclist rides 12 km out at 12 km/h and 12 km back at 24 km/h. The slower trip takes twice as long, so the two speeds get different weights.

```math
\begin{aligned}
t &= \frac{12}{12} + \frac{12}{24} = 1.5\,\mathrm{h} \\[4pt]
\bar{v} &= \frac{24\,\mathrm{km}}{1.5\,\mathrm{h}} = 16\,\mathrm{km/h}
\end{aligned}
```

The arithmetic mean of 18 km/h would apply to equal times. For equal distances the answer is 16 km/h. Use `\underbrace{...}_{\text{...}}` for a short annotation when the reader needs to identify one term. Keep longer explanations between displays.

## Connect an equation to a graph

In [the slope experiment](../assets/cookbook/math.html), slide across the fixed point. At `x=2` the original quotient would divide by zero. The [source](../assets/cookbook/math.svx) switches to the limit there. The line and the displayed slope use the same calculation.

For a new experiment, decide what the reader should predict. In this example, change the coefficient to zero, then to a negative value. What happens to the curve? Keep the axes fixed so the change stays visible.

```svelte
<script lang="ts">
  import { Equation } from "$ui/equation";
  import { FunctionPlot } from "$ui/function-plot";
  import { InlineVariable } from "$ui/inline-variable";

  let a = $state(2);
  let x = $state(1);
  const f = (t: number) => a * t ** 2;
  const tex = $derived(String.raw`f(${x}) = ${a} \cdot (${x})^2 = ${Number(f(x).toFixed(2))}`);
</script>

# Which way does the parabola open?

<p>Set the coefficient to <InlineVariable label="Coefficient" bind:value={a} min={-2} max={2}/>.</p>

<FunctionPlot label="Quadratic function" domain={[-2, 2]} range={[-8, 8]}
  curves={[{ label: "f(x)", fn: f }]} steps={40} bind:x/>

<Equation {tex}/>
```

**[Equation](../app/src/lib/components/ui/equation/equation.svelte)** takes a `tex` string without delimiters. It displays a centered equation by default. Set `inline` to place it in a sentence. In a script, `String.raw` keeps the backslashes in TeX commands. Compute the answer in the model and format it at the end.

**[FunctionPlot](../app/src/lib/components/ui/function-plot/function-plot.svelte)** takes an accessible `label`, increasing horizontal `domain` and vertical `range` pairs, and a `curves` array. Each curve has a `label`, a numeric function `fn` and an optional CSS `color`. A reader can drag or tap the plot, or use the slider with the arrow keys, Home and End.

- Bind `x` to share the selected input. It starts at the midpoint by default. `steps` divides the domain into equal intervals, 100 by default. Pick a count that reaches the values in the text.
- Mark fixed coordinates with `points={[[2, 4]]}`. Set `showValues={false}` if a nearby equation already gives the values. The slider still announces them.
- Use `breaks: [0]` for `x => 1 / x`. Nonfinite samples also leave a gap. Declare known breaks even when they fall between samples. The plot samples 512 intervals, so check narrow peaks and fast oscillations on a smaller domain. A sampled curve alone cannot prove continuity.
- Use [LineChart](data.md#follow-a-change) for regularly spaced observations.

## Connect geometry to a simulation

For angles and circles, keep the same scale on both axes with a fixed SVG view box. In this `.svx` example a quarter circle covers exactly `\pi/4` of a unit square. The fraction of uniformly sampled points inside the arc estimates that area. The same test colors each dot and counts the hits.

```svelte
<script lang="ts">
  import { InlineVariable } from "$ui/inline-variable";
  import { Equation } from "$ui/equation";

  let seed = 42;
  const draw = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 2 ** 32;
  const dots = Array.from({ length: 1000 }, () => {
    const x = draw(), y = draw();
    return { x, y, inside: x*x + y*y <= 1 };
  });
  let count = $state(100);
  const sample = $derived(dots.slice(0, count));
  const hits = $derived(sample.filter(p => p.inside).length);
  const estimate = $derived(String.raw`\hat{\pi}=4\cdot\frac{${hits}}{${count}}\approx ${(4*hits/count).toFixed(3)}`);
</script>

# Measuring a circle with dots

<p>Scatter <InlineVariable label="Points" bind:value={count} min={50} max={1000} step={50}/> points across a unit square. The blue dots fall inside the quarter circle.</p>

<svg viewBox="0 0 1 1" style="width:100%;max-width:300px;margin:auto" role="img"
  aria-label="{hits} of {count} points fall inside the quarter circle">
  <rect width="1" height="1" fill="var(--grey-bg)"/>
  <path d="M0 0 A1 1 0 0 1 1 1 H0 Z" fill="var(--blue-bg)" stroke="var(--blue)" stroke-width=".005"/>
  {#each sample as p}
    <circle cx={p.x} cy={1-p.y} r=".007" fill={p.inside ? "var(--blue)" : "var(--muted)"}/>
  {/each}
</svg>

The quarter circle has area $\pi/4$. Multiply the fraction of blue dots by four to estimate $\pi$.

<Equation tex={estimate}/>
```

Keep the seed fixed so increasing the sample size adds points to the same run. Label the estimate separately from the exact value. A larger sample can still move farther from the expected value on a particular run.

## Verify the result

Check a simple input by hand, the ends of the domain and any place the rule changes. Look at both sides of a discontinuity. Confirm the equation, graph, units and nearby text agree after each action. Check small subscripts, fraction bars, minus signs and the widest display on a phone in both themes.

To test the bundled math examples and the parser, run `node app/checks.mjs --math --rebuild` from the Folio directory with the [test dependencies](interaction-design.md#check-the-bundled-examples) installed.
