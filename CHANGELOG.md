# Decision log — Mini-shop (Task 3)

## 2026-12-27 — State library

- **Did:** Compared Redux Toolkit and Zustand using a counter example. Installed `@reduxjs/toolkit` and `react-redux`.
- **Options considered:** Redux Toolkit and Zustand, comparing structure, setup, subscriptions and testing. Reading from `docs/state-management.md`, Theory and Questions to weigh.
- **Decision & justification:** Redux Toolkit — «Очень давно его не использовал».
- **Concepts explained:** Dispatch, actions, reducers, Immer drafts and selector subscriptions.
- **Skills used:** /explain
- **TODO:** Decide how to structure product and cart state.

## 2026-12-27 — Product and cart slices

- **Did:** Defined the responsibilities of `productsSlice` and `cartSlice` in the store plan.
- **Options considered:** One shop slice or two separate slices. Compared responsibilities, independent updates, subscriptions and testing. Reading from `docs/state-management.md`.
- **Decision & justification:** Two slices — «По сути выполняют разную функцию и независимы друг от друга».
- **Concepts explained:** Separate state updates and shared data for display.
- **TODO:** Choose the data to store for each cart item.

## 2026-12-27 — Cart item data

- **Did:** Defined the fields for each cart item in the store plan.
- **Options considered:** A product copy with quantity or a product ID with quantity. Compared duplication, price updates, total calculation and persistence. Reading from `docs/state-management.md` and Redux’s Deriving Data with Selectors.
- **Decision & justification:** «Храним только productId и quantity, чтобы не дублировать данные и всегда получать актуальную цену из каталога».
- **Concepts explained:** Looking up products by ID, summing with `reduce`, and memoizing totals based on catalog and cart data.
- **TODO:** Choose how to organize the collection of cart items.

## 2026-12-27 — Cart collection

- **Did:** Defined the cart as a dictionary keyed by product ID with quantity as the value.
- **Options considered:** Array of items or dictionary. Compared lookup, quantity changes, deletion and iteration. Reading from `docs/state-management.md`.
- **Decision & justification:** Dictionary — «Объекты быстрее будут работать в некоторых случаях».
- **Concepts explained:** Keyed lookup versus array search and iteration for totals.
- **TODO:** Define what happens when an existing product is added again.

## 2026-12-27 — Adding an existing product

- **Did:** Defined the behavior and payload of `addItem`.
- **Options considered:** Increment by one, ignore repeat clicks, or accept a quantity. Compared repeat-click behavior and payload requirements using the Redux Toolkit `createSlice` reference.
- **Decision & justification:** «При повторном нажатии увеличиваем количество на 1, в payload передаем только productId». Rationale pending.
- **Concepts explained:** Missing dictionary keys and the first addition.
- **Skills used:** /state-review
- **Review:** Verified the student's `addItem` for first and repeat additions, a second product and unchanged prior states.
- **TODO:** Record the reason for the choice.

## 2026-12-27 — Changing quantities and removing items

- **Did:** Defined separate actions for changing a quantity and removing an item.
- **Options considered:** Pair `removeItem` with either `decrementItem` or `changeQuantity`. Compared button controls, manual entry and handling zero.
- **Decision & justification:** `changeQuantity` and `removeItem` — «Чтобы можно было менять количество как кнопками, так и вручную».
- **Concepts explained:** Changing a quantity and explicitly removing a line item are separate operations.
- **TODO:** Define what happens when the user enters zero.

## 2026-12-27 — Zero quantity

- **Did:** Defined how the cart handles a quantity of zero.
- **Options considered:** Remove the item, set the quantity to one, or keep the previous quantity. Compared the effects of manual input against Feature 3 in `docs/TASK.md`.
- **Decision & justification:** Remove the item at zero. Rationale pending.
- **Concepts explained:** Zero and invalid quantities can have separate behavior.
- **TODO:** Record the reason for removing at zero and decide how to handle negative and fractional values.

## 2026-12-27 — Quantity normalization

- **Did:** Confirmed removal at zero and chose normalization for negative and fractional inputs.
- **Options considered:** Ignore the input, normalize it, or show a validation error. Considered manual entry and removal under Feature 3 of `docs/TASK.md`.
- **Decision & justification:** «При 0 удаляем товар, а отрицательные и дробные значения давай нормализировать». Rationale pending.
- **Concepts explained:** Rounding a positive fraction to zero can trigger removal.
- **TODO:** Specify rounding, the lower bound and whether a normalized zero removes the item.

## 2026-12-27 — Revised quantity rules

- **Did:** Set the lower bound to zero, which removes the item. Replaced rounding with a ban on fractional input.
- **Options considered:** Clamp negatives to zero or one. Round fractions down, to nearest or up, or reject fractional input. Compared resulting quantities and removal behavior.
- **Decision & justification:** «Отрицательные будут 0, дробные запретим вводить». Rationale pending.
- **Concepts explained:** Input validation and reducer behavior are separate concerns.
- **TODO:** Clarify the reason for these rules and how to handle a fractional payload sent directly to the reducer.

## 2026-12-27 — removeItem review

- **Did:** Verified removal of a multi-unit item, a missing ID and the last item. Previous state stayed unchanged.
- **Options considered:** Reviewed the earlier choice of separate quantity and removal actions against Feature 3.
- **Decision & justification:** Existing decision to separate removal from quantity changes for button and manual input.
- **Concepts explained:** Deleting a key from an Immer draft removes the whole entry.
- **Skills used:** /state-review
- **TODO:** Implement and review `changeQuantity`.

## 2026-12-27 — Missing product ID in changeQuantity

- **Did:** Defined how `changeQuantity` handles an ID absent from the cart.
- **Options considered:** Create a new entry or ignore the action. Compared the responsibilities of `addItem` and `changeQuantity` under Feature 3 of `docs/TASK.md`.
- **Decision & justification:** «Игнорировать, так как для добавления товара у нас уже есть addItem».
- **Concepts explained:** Changing the quantity of a missing item leaves the cart unchanged.
- **TODO:** Verify that changing a missing ID leaves existing items intact.

## 2026-12-27 — changeQuantity review

- **Did:** Checked eight reducer inputs, including a missing ID, fractions and non-finite numbers. Prior state and unrelated items remained intact.
- **Options considered:** Reviewed the existing quantity rules against Feature 3 of `docs/TASK.md`.
- **Decision & justification:** Missing IDs are ignored because the student reserved creation for `addItem`.
- **Concepts explained:** The integer check runs before the removal check, so negative fractions are ignored.
- **Skills used:** /state-review
- **TODO:** Confirm expected behavior for negative fractions.

## 2026-12-27 — Fractional quantities

- **Did:** Confirmed the existing behavior for negative fractions. No reducer changes.
- **Options considered:** Ignore all fractions or remove the item for any negative number. Compared both rules using -0.5.
- **Decision & justification:** «Давай оставим как есть, дробные значения игнорируем». The same rule applies to both signs.
- **Concepts explained:** The integer check takes precedence over removal.
- **TODO:** Choose the product data source for `productsSlice`.

## 2026-12-27 — Product data source

- **Did:** Planned asynchronous loading of a local `products.json` catalog.
- **Options considered:** FakeStore API or local JSON in `docs/TASK.md`. Discussed availability, loading, errors and testing. Reading from `docs/state-management.md`, Redux Toolkit Path.
- **Decision & justification:** «Локальные, но будем их получать асинхронно». Rationale pending.
- **Concepts explained:** A local catalog can be requested by URL or loaded as a module.
- **TODO:** Choose the loading mechanism and record the reason for using local data.

## 2026-12-27 — Loading the local catalog

- **Did:** Planned an HTTP request for `public/products.json` with `fetch`.
- **Options considered:** FakeStore API or local JSON, then `fetch` or dynamic `import()`. Compared external availability, request behavior and error handling. Reading from `docs/state-management.md`, Redux Toolkit Path.
- **Decision & justification:** «Через fetch, чтобы имитировать работу с реальным API, а локальные данные выбрал, чтобы не зависеть от стороннего сервера».
- **Concepts explained:** HTTP responses, asynchronous module loading and the lifecycle of `createAsyncThunk`.
- **TODO:** Choose how to organize products in the store.

## 2026-12-27 — Product collection

- **Did:** Planned normalized catalog state using Redux Toolkit’s `createEntityAdapter`.
- **Options considered:** Array, dictionary or entity adapter. Compared display order, lookup by ID, updates and selectors. Reading from `docs/state-management.md`, Redux Toolkit Path.
- **Decision & justification:** `createEntityAdapter` — «Чтобы сохранить порядок товаров и быстро находить их по id для корзины».
- **Concepts explained:** `ids` represents display order and `entities` supports lookup by ID.
- **TODO:** Define the product fields and verify ordering with non-sequential IDs.

## 2026-12-27 — Product interface review

- **Did:** Reviewed `src/types/product.ts` against Feature 3 and the cart ID type. TypeScript, Oxlint and Oxfmt passed.
- **Options considered:** Reviewed fields for product identity, display and price calculations.
- **Decision & justification:** The student defined numeric IDs and prices plus required text fields. Field rationale pending.
- **Concepts explained:** The numeric ID matches the cart key. TypeScript does not validate JSON at runtime.
- **Skills used:** /state-review
- **TODO:** Check required fields against the catalog when available.

## 2026-12-27 — Catalog loading state

- **Did:** Defined the catalog loading fields as `isLoading: boolean` and `error: string | null`.
- **Options considered:** A loading flag or a four-value status, each with an error message. Compared complexity and how to distinguish initial and empty results. Reading from `docs/state-management.md`, Redux Toolkit Path.
- **Decision & justification:** Loading flag and error — «Он проще, у нас нет сложных состояний».
- **Concepts explained:** Before the first request and after an empty successful response, the same field values are possible.
- **TODO:** Initialize the product adapter with the loading fields.

## 2026-12-27 — Product adapter review

- **Did:** Verified initial state, order [3, 1, 2] after setAll and lookup by ID. TypeScript, Oxlint and Oxfmt passed.
- **Options considered:** Reviewed the selected entity adapter and loading fields against the existing catalog decisions.
- **Decision & justification:** Existing choices preserve product order and support ID lookup with simple loading state.
- **Concepts explained:** The explicit generic allows a string error message even though the initial value is null.
- **Skills used:** /state-review
- **TODO:** Review catalog loading when implemented.

## 2026-12-27 — Async actions walkthrough

- **Did:** Compared action creation and handling using a bookshelf example.
- **Options considered:** Reviewed `reducers` and `extraReducers` in the Redux Essentials reading from `docs/state-management.md`.
- **Decision & justification:** Unresolved (not student's call) — this walkthrough covered concepts only.
- **Concepts explained:** Generated action creators, external actions and the pending, fulfilled and rejected stages of a thunk.
- **Skills used:** /explain
- **TODO:** Check understanding of the failure path.
