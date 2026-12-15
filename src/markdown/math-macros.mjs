// Math shortcuts (KaTeX macros) available in every blog post, used by
// src/markdown/plugins.mjs. Add one per line in `macros` below:
//
//   "\\name": "what it stands for",
//
// Write every backslash twice (this is a JavaScript file). #1, #2, ... are the
// arguments: "\\norm": "\\left\\lVert #1 \\right\\rVert" makes \norm{x} into ‖x‖.
//
// Already built into KaTeX, so not listed here: \argmin, \argmax (arg min/max as
// operators, limits below in display math), \R, \N, \Z (blackboard-bold sets).
//
// Every macro is tried out when the site builds; a mistake (a missing brace, an
// unknown command, a name without its backslash) stops the build with a message
// naming this file and the macro. A JavaScript mistake (a missing quote or comma)
// stops it too, with the line number.

export const macros = {
	// Proximal operator: \prox_{\gamma g}(x)
	"\\prox": "\\operatorname{prox}",

	// Expectation: \E[X] or \E_{x \sim p}[f(x)]
	"\\E": "\\mathbb{E}",

	// Norm, sized to its contents: \norm{Ax - y}_2^2
	"\\norm": "\\left\\lVert #1 \\right\\rVert",

	// Absolute value, sized to its contents: \abs{x}
	"\\abs": "\\left\\lvert #1 \\right\\rvert",

	// Inner product: \inner{x}{y}
	"\\inner": "\\left\\langle #1, #2 \\right\\rangle",

	// Transpose: A^\T
	"\\T": "\\mathsf{T}",
};
