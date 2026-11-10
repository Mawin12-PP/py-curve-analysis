/* Verbatim from ref/index.html:771-772 — used in chart titles, CSV headers and file names. */
export const METHOD_NAME: Record<string, string> = { poly: "Polynomial degree 5", lin: "B-spline linear", cub: "Cubic spline" };
export const BC_NAME: Record<number, string> = { 1: "BC(1) y(L)=0, θ(L)=0", 2: "BC(2) y(L)=0 + LVDT at h", 3: "BC(3) y(0)=LVDT, y(L)=0" };
