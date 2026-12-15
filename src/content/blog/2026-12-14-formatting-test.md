---
title: Formatting test for blog posts
date: 2026-12-14
description: A draft that shows every kind of content a blog post can hold, from math to tables.
draft: true
---

This draft is never published. It exists to check how posts look: run `npm run dev` with the blog switched on and open it from /blog/.

## Math

Inline math sits in the text, as in $f(x) = \tfrac{1}{2}\|Ax - y\|_2^2$ or $\nabla f(x) = A^\mathsf{T}(Ax - y)$, without changing the line height much. A display equation gets its own line:

$$
\widehat{x} = \operatorname*{arg\,min}_{x \in \mathbb{R}^n} \left\{ \frac{1}{2}\|y - Ax\|_2^2 + \tau \|Dx\|_1 \right\}
$$

An aligned derivation over several lines:

$$
\begin{aligned}
x^{k+1} &= \operatorname{prox}_{\gamma g}\left(x^k - \gamma \nabla f(x^k)\right) \\
&= \operatorname{prox}_{\gamma g}\left(x^k - \gamma A^\mathsf{T}(Ax^k - y)\right) \\
&= \mathsf{D}_\sigma\left(x^k - \gamma A^\mathsf{T}(Ax^k - y)\right).
\end{aligned}
$$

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

![A cosine that decays inside two dashed envelopes](/assets/img/blog/damped-cosine.svg "A damped cosine between its two envelopes.")

## Footnotes and tables

Plug-and-play priors replace the proximal operator with a denoiser.[^pnp] The table compares three solvers on a made-up problem.

| Method        | Iterations | PSNR (dB) |
| ------------- | ---------: | --------: |
| Gradient      |        500 |     28.41 |
| Accelerated   |        120 |     29.03 |
| Plug-and-play |         60 |     31.27 |

[^pnp]: The denoiser need not be the proximal operator of any function; convergence then needs other arguments.
