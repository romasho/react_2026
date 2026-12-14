# Decision log — Weather Dashboard (Task 1)

## 2026-12-14 — Branch setup and AI coaching

- **Did:** Checked the course coaching setup and prepared local branches for all eight features from the Task 1 starter.
- **Options considered:** We discussed how the feature branches feed into one submission branch. The React design choices are still open.
- **Decision & justification:** The student requested one branch per feature. We will integrate completed features in `functional-components_romasho` for the final pull request into `functional-components`.
- **Concepts explained:** Feature branches isolate changes during development. The submission branch collects the completed features for review.
- **TODO:** Verify Feature 1 tooling. Discuss and record the student's choices for saved-location state, hook extraction, effect cleanup, error recovery, and testing as the relevant features come up.

## 2026-12-14 — Feature 1 project setup

- **Did:** Installed the locked dependencies, activated Husky, and added an Oxlint error for `@ts-ignore`. The Vite build, TypeScript check, starter test, and Git pre-commit hook passed. A temporary lint example confirmed that both `any` and `@ts-ignore` fail lint.
- **Options considered:** For Git Bash, which could not find `pnpm` on PATH, use a project-level Corepack fallback or install a machine-level shim.
- **Decision & justification:** Codex used a Corepack fallback in pre-commit so Git can run the project's checks without a global shim. The tooling and TypeScript restrictions come from Feature 1.
- **Concepts explained:** Pre-commit runs the checks before Git creates a commit. TypeScript strict mode and the Oxlint rules cover different language checks.
- **TODO:** Continue with the layout, controlled search input, and units selector in Feature 2.

**2026-12-14 — Note:** The student asked Codex to implement Feature 2 in one step. Continued coaching by presenting options for where to keep the form state.

## 2026-12-14 — Search form state

- **Did:** Recorded where the search form state will live.
- **Options considered:** Keep the city and units in `App` and pass values and handlers to `SearchBar`, or keep them in `SearchBar` and pass them to `App` on submit. Consider whether results need draft values and what happens to a submitted search when the selector changes. Reading: `docs/hooks.md`, Basic Hooks → Using the State Hook.
- **Decision & justification:** The student chose `App`. Justification pending.
- **Concepts explained:** Values being edited in the form and values submitted for a search represent different moments in the interaction.
- **TODO:** Record the student's reason, then sketch the form and what it passes to the results area on submit.

## 2026-12-14 — Reason for keeping search form state in App

- **Did:** Recorded the student's reason for keeping the city and units in `App`.
- **Options considered:** Keep form values in `App` or in `SearchBar`. The criterion was which parts of the app need the values. Reading: `docs/hooks.md`, Basic Hooks → Using the State Hook.
- **Decision & justification:** `App`. In the student's words, «Логично все это хранить в app оно будет использоваться через все приложение».
- **Concepts explained:** The selected units can change after submit, while the submitted search retains the units it was sent with.
- **TODO:** Sketch what the form reads and what the results area receives on submit.

## 2026-12-14 — Weather search and units

- **Did:** Implemented the search form, current weather results, loading and error messages, and saving a result with its search units for the current session.
- **Decision & justification:** student used Open-Meteo because it provides geocoding and current weather without requiring an API key. The controlled values live in `App`, as previously chosen by the student.
- **Implementation:** The request uses the submitted city and units. The search effect cancels outstanding work during cleanup. Mocked tests cover loading, saving the submitted units, and search failures.

## 2026-12-14 — State for saved locations

- **Did:** Recorded the state management choice for the saved-locations collection.
- **Options considered:** `useState` with pure update functions or `useReducer` with actions. Considered where the add, remove, and refresh transitions live and how to test them without rendering React. Reading: `docs/hooks.md`, Basic Hooks and Advanced Hooks.
- **Decision & justification:** The student chose `useReducer`: «мы заранее сможем создать функции для добавить удаление и обновление отдельных городов, и добавления новых».
- **Concepts explained:** With `useReducer`, handlers dispatch actions and a pure reducer computes the next state.
- **TODO:** Sketch what data each action needs. Discuss where the refresh effect lives, how it handles stale responses, and what to test.

## 2026-12-14 — Identifying a saved location to remove

- **Did:** Recorded the identifier for the remove action.
- **Options considered:** Match by city name or by the existing `id`. Considered two saved entries for the same city in different units. Reading: `src/weather.ts` and the `SavedLocation` shape in `docs/TASK.md`.
- **Decision & justification:** The student chose `id`: «а тогда удаляем по id», after discussing how entries can share a name and have different IDs.
- **Concepts explained:** The existing ID combines the city identifier and the units, so it identifies one saved entry.
- **TODO:** Specify what the add and refresh actions receive and what happens if a refresh finishes after removal.

## 2026-12-14 — Repeat refresh clicks

- **Did:** Recorded the behavior of the refresh button during a request.
- **Options considered:** Considered repeat clicks for the same ID and simultaneous refreshes for different cities. Reading: `docs/hooks.md`, Basic Hooks → Using the Effect Hook.
- **Decision & justification:** While a city is refreshing, its button is disabled. The student described `isFetching` as a flag «которое блокирует повторное нажатие».
- **Concepts explained:** A location ID can stay the same between refreshes, so an effect also needs a value that signals when to start a request.
- **TODO:** Decide whether to derive the button flag from the saved item's status or store it separately, and finalize where the effect lives.

## 2026-12-14 — Refresh button state

- **Did:** Recorded the student's choice for the `isFetching` flag.
- **Options considered:** Derive `isFetching` from the saved item's `status` or store it separately. Considered how success and failure re-enable the button.
- **Decision & justification:** The student chose «хранить отдельным флагом». Justification pending.
- **Concepts explained:** Discussed the button's behavior during a refresh and after success or failure.
- **TODO:** Record why the flag needs separate state and how it stays in sync with the item's status. Decide where the refresh effect lives.

## 2026-12-14 — Resetting the refresh flag

- **Did:** Recorded where the student plans to clear `isFetching`.
- **Options considered:** Considered resetting the flag after both success and failure.
- **Decision & justification:** The student chose `finally` as the shared completion path for clearing the flag.
- **Concepts explained:** `finally` runs when the request settles, including after an aborted request rejects. Effect cleanup initiates cancellation.
- **TODO:** Decide how to ignore completion after cancellation and explain what separate flag state represents beyond `status`.

## 2026-12-14 — Deriving refresh button state from status

- **Did:** Recorded the student's revised decision for the refresh button.
- **Options considered:** Store a separate `isFetching` flag or derive the button state from `status === 'loading'`. Considered how immutable reducer updates trigger rendering and how separate values could diverge after success or failure.
- **Decision & justification:** Use `status` as the single stored value and derive the button state from it. In the student's words, «2 состояние избыточно, можно использовать одно».
- **Concepts explained:** A reducer update that returns new state lets React render the updated item. The button state can be computed during rendering, so clearing a separate flag in `finally` is unnecessary.
- **TODO:** Decide where the refresh effect lives and how it ignores stale responses. Sketch reducer actions and tests.

## 2026-12-14 — Effect for refreshing a saved location

- **Did:** Recorded that each saved-location row owns its refresh effect.
- **Options considered:** A row-level effect or an effect in the parent list. Considered simultaneous requests and removing one row while the other request continues. Reading: `docs/hooks.md`, Basic Hooks → Using the Effect Hook.
- **Decision & justification:** The student chose an effect inside each list item and identified `id` as the way to distinguish rows and associate a refresh with its item.
- **Concepts explained:** Each effect run owns its own `AbortController`. Removing a row keyed by `id` unmounts it and runs its cleanup. The request starts when the row enters `loading`.
- **TODO:** Sketch what data the refresh actions carry and how the effect ignores an aborted response.

## 2026-12-14 — Loading feedback for a saved location

- **Did:** Recorded what the user sees when refreshing one saved location.
- **Options considered:** Followed a refresh for Minsk while Brest is also displayed, and considered what each row should show.
- **Decision & justification:** The student described per-item loading: «лоадер какой-то должен появится, вторая строка остается неизменной». Only the selected row shows loading feedback.
- **Concepts explained:** The start action identifies the selected row by `id` and changes its state.
- **TODO:** Describe what the selected row displays after success and failure, then use those behaviors to outline tests.

## 2026-12-14 — Successful refresh action

- **Did:** Recorded what the successful refresh action carries.
- **Options considered:** Compared passing only the saved location's `id` with passing the `id` and the new weather data. Reading: `SavedLocation` in `docs/TASK.md`.
- **Decision & justification:** Pass the saved location's `id` and the `weather` object. The `id` identifies the entry, and `weather` supplies the new result to display.
- **Concepts explained:** The action identifies both the entry to update and the data that changes.
- **TODO:** Decide what the failure action carries and what to do with the previously cached weather.

## 2026-12-14 — Failed refresh action

- **Did:** Recorded what the failed refresh action carries.
- **Options considered:** Followed a failed refresh for one row and considered what data the row needs to display the failure. Reading: `SavedLocation` in `docs/TASK.md`.
- **Decision & justification:** Pass the saved location's `id` and an error message. The `id` identifies the entry, and the message explains the failure to the user.
- **Concepts explained:** The affected entry transitions to `error`, ending its loading state.
- **TODO:** Decide whether to display the previous weather alongside the error and outline the tests for refresh behavior.

## 2026-12-14 — Displaying when saved weather was updated

- **Did:** Recorded the student's decision to display when weather was last updated successfully.
- **Options considered:** Keep the cached temperature with a freshness indicator or show only the error after a failed refresh. Reading: `weather.fetchedAt` in `SavedLocation` in `docs/TASK.md`.
- **Decision & justification:** The student chose to show the time of the last successful refresh in the UI so the user can tell how old the displayed weather is. The existing `weather.fetchedAt` provides that timestamp.
- **Concepts explained:** A failed refresh does not produce a new successful weather timestamp.
- **TODO:** Implement the list in slices, then decide which reducer transitions and user-visible behaviors to test.

## 2026-12-14 — Feature 6 review

- **Did:** Verified that search and per-item refresh already run through `useEffect` and transition from `loading` to `success` or `error`. Both effects abort on cleanup and check the signal before updating state. All 7 existing tests passed.
- **Concepts explained:** Cleanup cancels the request. Checking the signal before applying a result also handles late responses from a fetch mock that ignores cancellation.
- **TODO:** If extending test coverage, check the search signal on unmount and count requests after repeated actions during loading.
- **Skills used:** /review

## 2026-12-14 — Error Boundary scope

- **Did:** Checked the app entry point and identified where an Error Boundary could be mounted.
- **Options considered:** Wrap the entire `App` or wrap an individual part of the dashboard. Consider which controls remain usable if a child throws. Reading: `docs/README.md`, Error Boundary design.
- **Decision & justification:** The student proposed wrapping `App`. Their reason for choosing that scope is pending.
- **Concepts explained:** `getDerivedStateFromError` switches rendering to the fallback, while `componentDidCatch` handles logging. The demo button can trigger an error in the next render of a child.
- **TODO:** Confirm the reason for the boundary scope, then decide what the fallback displays and how users recover.

## 2026-12-14 — One Error Boundary around App

- **Did:** Recorded the scope of the boundary. The app code is unchanged.
- **Options considered:** A single boundary around `App` or a boundary around a dashboard section. Compared whether search would remain usable if a saved row throws during render. Reading: `docs/README.md`, Error Boundary design.
- **Decision & justification:** The student confirmed «давай сделаем 1 обертку на все приложение». The reason for choosing this scope is pending.
- **Concepts explained:** Failed weather requests are handled inside their effects and already have their own error UI. The Error Boundary can replace the dashboard if a descendant throws while rendering.
- **TODO:** Record the reason for covering all of `App` and decide what the fallback shows and how the user returns to the dashboard.

## 2026-12-14 — Reason for wrapping App

- **Did:** Recorded the student's reason for using a single Error Boundary around `App`.
- **Options considered:** A boundary around `App` or around a dashboard section. Compared the scope of errors covered and what the fallback replaces. Reading: `docs/README.md`, Error Boundary design.
- **Decision & justification:** Wrap `App`. In the student's words, «Выбрал App чтобы отлавливать оишбки по всенму приложению».
- **Concepts explained:** If the underlying render error persists, resetting the boundary can show the fallback again.
- **TODO:** Choose the fallback message and whether to offer a manual recovery action.

## 2026-12-14 — Manual recovery from the fallback

- **Did:** Recorded that the fallback should show a message and a manual recovery action.
- **Options considered:** Show a message alone or include a manual retry. Considered what happens if the render error persists. Reading: `docs/README.md`, Error Boundary design.
- **Decision & justification:** The student chose «сообщение с ручной попыткой восстановления». They noted that another attempt returns to the fallback if the error persists.
- **Concepts explained:** With manual recovery, each new attempt starts when the user chooses to retry.
- **TODO:** Choose whether the button resets the boundary or reloads the page. Decide what the fallback displays and what goes into the error log.

## 2026-12-14 — Reset the boundary on retry

- **Did:** Recorded what the fallback button should do.
- **Options considered:** Reset the Error Boundary or reload the page. Considered what happens to the mounted app and which data returns from local storage. Reading: `docs/README.md`, Error Boundary design.
- **Decision & justification:** The student chose to reset the Error Boundary so React remounts `App` in the same tab. Their reason for choosing a reset over a reload is pending.
- **Concepts explained:** Resetting the boundary makes React render its children again. If a child throws again, the boundary returns to the fallback.
- **TODO:** Sketch the boundary state and render paths, then decide what to log and how to demonstrate the render error.
