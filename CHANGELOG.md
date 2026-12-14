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
