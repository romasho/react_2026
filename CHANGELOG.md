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
