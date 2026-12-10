# Browser tests

Playwright tests for the React app live in [`src/e2e/`](../../src/e2e/), next to the app's `package.json` so they share its dependencies. They start the Vite dev server with every `/api` route mocked (`VITE_API_MOCKS=all`), so no backend is needed.

```sh
cd src
npx playwright install chromium   # once
npm run e2e
```

Set `PLAYWRIGHT_CHROMIUM_PATH` to use an already-installed Chromium instead.

Each spec covers a full journey, a permission rule, or an accessibility check with axe. When the backend's booking and staff endpoints are live, add a project that runs the same specs against a seeded backend with `VITE_API_MOCKS=off`.
