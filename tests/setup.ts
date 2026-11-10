import { vi } from "vitest";

// The real Plotly bundle needs a browser canvas; tests swap in capturing stubs via src/ui/libs.ts.
vi.mock("plotly.js-dist-min", () => ({ default: {} }));

// jsdom does not implement scrolling.
if (typeof window !== "undefined") window.scrollTo = (() => {}) as typeof window.scrollTo;
