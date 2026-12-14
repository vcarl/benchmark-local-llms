import "./styles/tokens.css";
import "./styles/global.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createRouter, createHashHistory } from "@tanstack/react-router";
import posthog from "posthog-js";
import { routeTree } from "./routeTree.gen";

// Hash routing keeps every route under `#`, so one index.html serves every view
// at any mount point (and behind the vcarl.com/evals proxy, docs/DEPLOY.md).
const router = createRouter({
  routeTree,
  history: createHashHistory(),
  scrollRestoration: true,
});

// Analytics: production builds only. Cookieless (no cookies or storage, so no
// consent banner); `site` separates this from other sites in the PostHog project.
// Pageviews are sent per route change because hash routes look like one page to PostHog.
if (import.meta.env.PROD) {
  posthog.init("phc_wmSwV0x9o6VcJQonzFizOYdHSvPwIy49LGhsRS9w1JR", {
    api_host: "https://us.i.posthog.com",
    cookieless_mode: "always",
    capture_pageview: false,
  });
  posthog.register({ site: "evals" });
  router.subscribe("onResolved", ({ toLocation }) => {
    posthog.capture("$pageview", { route: toLocation.pathname });
  });
}

const root = createRoot(document.getElementById("root")!);
root.render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
