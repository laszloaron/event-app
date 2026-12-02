# e2e/AGENTS.md – Playwright tests

Applies on top of the root [AGENTS.md](../AGENTS.md).

## Rules
- Test what `docs/` says. If docs disagree, `docs/user_stories.md` decides.
- **Don't read the source code** of `frontend/` or `backend/`. Find elements by role, label or text. If one is missing, look at the running app; for request fields use `/api/v1/docs`. Why: tests copied from the code repeat its mistakes.
- A failing test is a finding. Report it; never change the expected result just to make it pass.
- Work only in `e2e/`. Don't change app code to fix a test.

## Layout
- `tests/<area>/usNN-*.spec.ts`: one file per story; titles start with the test id (`US06-1 …`). Tag every test `P1`; `P1D` also runs on desktop.
- `support/kit.ts`: the single import for tests. `support/pages/`: one page object per screen. `support/api.ts`: prepares data.

## How to write a test
- Prepare data through the API; click only the behaviour under test.
- `actor("organizer")` makes a new person with their own browser. `area` is a spot no other test uses, so counts are exact.
- Ongoing or ended events: publish first, then `setEventTimes`.
- Events "later today" need `test.beforeEach(needsTimeToday)`.
- No fixed sleeps; use `expect(...)`, which waits.

## Commands (from `eventapp/`)
```bash
docker compose down                                   # free port 80; keeps normal data
docker compose -p eventmap-e2e up -d --build --wait   # test stack with its own database
cd e2e && npm ci && npx playwright install chromium   # first time only
npx playwright test                                   # all tests
npx playwright show-report
cd .. && docker compose -p eventmap-e2e down -v       # delete TEST data only
```
Every run empties the test database. Rebuild the test stack after changing the app.
