---
date: 2026-12-15
---

# Six rolls, one six?

Roll a fair die six times. You expect one six on average, yet about a third of the time you won't see a single one.

It's easier to count the misses. On each roll, five of the six faces miss. Since the rolls are independent, we can multiply those probabilities. Let $X$ count the sixes in our six rolls.

$$
P(X=0) = \left(\frac{5}{6}\right)^6 \approx 33.5\%.
$$

The remaining outcomes all have at least one six.

$$
P(X\geq 1) = 1-P(X=0) \approx 66.5\%.
$$

## Where the average comes from

A roll contributes 1 to the count if it lands on six and 0 otherwise. Its average contribution is $\frac{1}{6}$. Adding those contributions gives the expected count.

$$
\mathbb{E}[X] = \sum_{i=1}^{6} \frac{1}{6} = 1.
$$

Suppose one player rolls no sixes and a second rolls two. They average one each. Only one of them got a six.

<style>
  :global(main) { max-width: 600px; }
</style>
