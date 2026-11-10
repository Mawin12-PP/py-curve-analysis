/** One reproducible user session: a file, the inputs typed into the form and the toolbar choice. */
export type Scenario = {
  name: string;
  file: { name: string; data: Uint8Array };
  sheet?: string;
  /** element id -> value (string for inputs/selects, boolean for checkboxes) */
  values: Record<string, string | boolean>;
  /** column index (0-based within the sheet range) -> gauge selection */
  gauges: Record<number, { on: boolean; z?: number }>;
  method: "poly" | "lin" | "cub";
  bc: 1 | 2 | 3;
};

export type PlotCapture = { data: unknown[]; layout: unknown; config: unknown };

/** Everything observable after running a scenario. */
export type Capture = {
  status: { kind: string; text: string };
  resBodyText: string;
  R: any;
  csvProfile: string | null;
  csvPy: string | null;
  csvNames: string[];
  plots: Record<string, PlotCapture>;
  plotOrder: string[];
  tex: string[];
  tableText: string;
  storage: Record<string, string>;
  /** the page's window, for test-specific inspection */
  win?: any;
};
