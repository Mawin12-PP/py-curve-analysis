import { vi } from "vitest";

// The real Plotly bundle needs a browser canvas; tests swap in capturing stubs via src/ui/libs.ts.
vi.mock("plotly.js-dist-min", () => ({ default: {} }));
