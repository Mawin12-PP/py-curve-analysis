import Plotly from "plotly.js-dist-min";
import katex from "katex";

/** Third-party rendering libraries, held in one object so tests can substitute capturing stubs. */
export const lib: { Plotly: any; katex: { renderToString(tex: string, opts?: object): string } } = { Plotly, katex };
