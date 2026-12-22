/** Build-time entry: renders one route to HTML (scripts/prerender.mjs). Never shipped to the browser. */
import { StrictMode } from "react";
import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import { AppRoutes, Providers } from "./App";
import { routeMeta } from "./data/pages";

export const paths = routeMeta.map((m) => m.path);

export async function render(path: string): Promise<string> {
  const { prelude } = await prerender(
    <StrictMode>
      <Providers>
        <StaticRouter location={path}>
          <AppRoutes />
        </StaticRouter>
      </Providers>
    </StrictMode>,
    // keep every section in place in the HTML instead of streaming late ones in with a script
    { progressiveChunkSize: Number.POSITIVE_INFINITY, onError: (err) => { throw err; } },
  );
  return new Response(prelude).text();
}
