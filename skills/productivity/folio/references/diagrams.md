# Diagrams

A fenced block with the language `d2` renders with TALA and inlines as SVG. Adding `#fig:<name>` after `d2` (letters, digits, `-` and `_`) gives the diagram an `id` and auto-numbers it (`Figure 1`, `Figure 2`, ...) in document order so prose can link to it with `[@fig:<name>]`. An italic-only paragraph immediately after the closing fence becomes its `<figcaption>`. Both the label and the caption are optional.

Custom inline SVGs, animated SVGs, Canvas and interactive Svelte visuals are first-class alternatives when a D2 box-and-arrow layout is not the clearest medium. Style them with Tailwind's mapped house tokens or the house CSS variables so they work in both light and dark modes, and align them to the reading column by default. Use `width: wide` when the whole page needs a `1040px` column. A figure that needs extra room can use the wider span while the surrounding text keeps its measure.

````markdown
[@fig:order] shows the write and its confirmation.

```d2 #fig:order
direction: right
api: "acme-api" {class: part}
db: "Orders" {class: store}
api -> db: "writes the order"
db -> api: "confirms" {class: back}
```

*How acme-api stores an order*
````

Renders as `<figure class="diagram" id="fig-order">`, holding the inline SVG and a `<figcaption>` that starts with `<span class="fig-num">Figure 1</span>`. The reference renders as `<a class="xref" href="#fig-order">Figure 1</a>`. The SVG shows at its natural width and shrinks to fit the page. Below 720 px wide it keeps at least 600 px and scrolls sideways, so labels stay legible.

The build prepends `assets/house.d2` to every block, so a block must not declare `classes`, and declares `vars` only for its key (see [Key and read steps](#key-and-read-steps)). The house file sets `direction: right`, so diagrams read left to right unless a block sets its own `direction`. It defines these classes:

| Class | Use it for | Look |
|---|---|---|
| `person` | A human role | Person shape, blue |
| `part` | A component, step or file | White box |
| `store` | A database, file store or folder | Cylinder, red outline |
| `provider` | An outside service or tool | Grey box |
| `replace` | The thing being replaced | Red dashed box |
| `group` | A container that groups nodes | Light box with a bold label |
| `back` | A reply or optional edge | Dashed line |

Labels are plain strings. Write a line break as `\n`. A `|md` label fails the build.

### Key and read steps

A diagram can carry two reading aids. Both are optional, and either one can stand alone.

- **Key**: a short legend, opened from a Key button beside the caption. Each entry is one symbol from the diagram and a name of 1 to 4 words. Pointing at an entry lights every part of the diagram drawn the same way and dims the rest.
- **Read steps**: a walkthrough, opened from a Read button. Each step is one short sentence and lights the nodes and arrows it names.

Both need JavaScript, so a diagram with either one makes the page hydrate, like a multi-file diff. Without JavaScript the diagram and its caption show as usual, and nothing lights up.

The key is d2's own `vars: { d2-legend: { ... } }` block, inside the `d2` fence. It is the only `vars` a block may declare. Each node in it takes a house class, and each edge takes the style of the arrows it explains. Every node in the block is an entry, including a node that an edge creates by naming it, so an edge connects two entries of the key, or one entry to itself (`u -> u`) when the key lists a single box.

| Entry | Lights in the diagram | Example |
|---|---|---|
| Node | Every node with the same house class | `s: "Service" {class: part}` |
| Edge | Every arrow with the same colour and the same dashing | `t -> s: "Reply" {class: back}` |

The build cuts the block out of the diagram, so d2 draws no Legend box of its own. It renders the block on its own with d2 and takes each symbol from that drawing, so a swatch looks exactly like the diagram, in light and dark. Put in only the symbols a reader needs explained. In the prose, name a box by its label, such as "the box Orders", never by its colour.

Read steps go in a separate ` ```read #fig:<name> ` fence for the figure with that label. It can sit anywhere in the document; right after the caption is easiest to maintain. It renders nothing in place. Each line is one step, in the order of the story:

```text
<id>, <id>, ...: One short sentence.
```

An id is any node or edge of the diagram, written as in the `d2` block: `api`, a node in a container `known.sent`, the container `known`, or an edge `api -> db`. An edge id lights every edge from the first node to the second. A step's sentence has at most 20 words.

````markdown
```d2 #fig:order
direction: right
api: "acme-api" {class: part}
db: "Orders" {class: store}
api -> db: "writes the order"
db -> api: "confirms" {class: back}

vars: {
  d2-legend: {
    s: "Service" {class: part}
    t: "Table" {class: store}
    s -> t: "Request"
    t -> s: "Reply" {class: back}
  }
}
```

*How acme-api stores an order*

```read #fig:order
api, api -> db, db: acme-api writes the order to the Orders table.
db -> api: The table confirms the write.
```
````

See the [release example](../assets/showcase/publish.svx) for a walkthrough with no legend.
