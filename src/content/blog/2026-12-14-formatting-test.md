---
title: Formatting test for blog posts
date: 2026-12-14
description: A draft that shows every kind of content a blog post can hold, from math to tables.
draft: true
---

This draft is never published. It exists to check how posts look: run `npm run dev` with the blog switched on and open it from /blog/.

## Math

Inline math sits in the text, as in $f(x) = \tfrac{1}{2}\norm{Ax - y}_2^2$ or $\nabla f(x) = A^\T(Ax - y)$, at the size of the text around it (the x of $x$ matches the x of text). A display equation gets its own line:

$$
\widehat{x} = \argmin_{x \in \R^n} \left\{ \frac{1}{2}\norm{y - Ax}_2^2 + \tau \norm{Dx}_1 \right\}
$$

An aligned derivation over several lines:

$$
\begin{aligned}
x^{k+1} &= \prox_{\gamma g}\left(x^k - \gamma \nabla f(x^k)\right) \\
&= \prox_{\gamma g}\left(x^k - \gamma A^\T(Ax^k - y)\right) \\
&= \mathsf{D}_\sigma\left(x^k - \gamma A^\T(Ax^k - y)\right).
\end{aligned}
$$

Shared shortcuts from src/markdown/math-macros.mjs work in every post: $\E_{x \sim p}\big[\abs{f(x)}\big]$ and $\inner{Ax}{y} = \inner{x}{A^\T y}$.

A long equation scrolls sideways on a phone instead of widening the page:

$$
p(x \mid y) = \frac{p(y \mid x)\, p(x)}{\int p(y \mid x')\, p(x')\, \mathrm{d}x'} \propto \exp\left(-\frac{1}{2\sigma^2}\|y - Ax\|_2^2\right) \exp\left(-\lambda \sum_{i=1}^{n} \phi\big([Dx]_i\big)\right)
$$

## Code

```python
import numpy as np

def pgm(A, y, prox, step, iters=100):
    """Proximal gradient method for 0.5 * ||Ax - y||^2 + g(x)."""
    x = np.zeros(A.shape[1])
    for _ in range(iters):
        x = prox(x - step * A.T @ (A @ x - y), step)  # gradient step, then prox
    return x
```

## Figure

![A cosine that decays inside two dashed envelopes](/assets/img/blog/formatting-test/damped-cosine.svg "A damped cosine between its two envelopes.")

## Footnotes and tables

Plug-and-play priors replace the proximal operator with a denoiser.[^pnp] The table compares three solvers on a made-up problem.

| Method        | Iterations | PSNR (dB) |
| ------------- | ---------: | --------: |
| Gradient      |        500 |     28.41 |
| Accelerated   |        120 |     29.03 |
| Plug-and-play |         60 |     31.27 |

[^pnp]: The denoiser need not be the proximal operator of any function; convergence then needs other arguments.
