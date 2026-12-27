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

## 2026-12-27 — Catalog request errors

- **Did:** Added `fetchProducts` at the student's request. Verified mocked HTTP 200 and 404 responses.
- **Options considered:** Throw an Error or use rejectWithValue. Compared error text and structured data using Redux Toolkit’s Handling Thunk Errors.
- **Decision & justification:** `throw new Error()` — «Нам достаточно текстового сообщения об ошибке».
- **Concepts explained:** Throwing on a failed HTTP response triggers rejection.
- **TODO:** Verify the real catalog when available.

## 2026-12-27 — Catalog request lifecycle

- **Did:** Planned the three handlers for `fetchProducts`.
- **Options considered:** Reviewed the loading flag and error field against the request lifecycle in Redux Essentials.
- **Decision & justification:** «pending — isLoading true, error null, fulfilled — isLoading false, записываем товары через productsAdapter.setAll, rejected — isLoading false, в error записываем action.error.message». Loading flags were chosen for simplicity.
- **Concepts explained:** The rejected action's message is optional.
- **TODO:** Decide how to handle a missing message and implement the handlers.

## 2026-12-27 — Product reducer review

- **Did:** Verified loading, ordered replacement, empty results, retained catalog on failure, fallback message and retry. TypeScript, Oxlint and Oxfmt passed.
- **Options considered:** Slice actions and external thunk actions in Redux Essentials.
- **Decision & justification:** «Поле reducers останется пустым». The slice handles the three existing fetchProducts actions.
- **Concepts explained:** An empty reducers object creates no local action creators.
- **Skills used:** /state-review
- **TODO:** Verify loading with the real catalog.

## 2026-12-27 — Store integration review

- **Did:** Reviewed store, typed hooks, startup dispatch and tests. All 16 tests, lint, formatting and build passed. Checked six unique products and image files in the build.
- **Options considered:** Shared store or independent test stores. Reviewed isolation against Questions to weigh in `docs/state-management.md`.
- **Decision & justification:** Unresolved (not student's call) — test isolation strategy had not been discussed.
- **Concepts explained:** Restoring mocked globals leaves Redux state intact.
- **Skills used:** /state-review
- **TODO:** Discuss test isolation and verify runtime catalog loading separately from mocked requests.

## 2026-12-27 — Redux test isolation

- **Did:** Chose a fresh store for each integration test.
- **Options considered:** Create a store per test or reset a shared store. Compared starting state and test order independence using Testing in `docs/state-management.md`.
- **Decision & justification:** «Чтобы каждый тест начинался с чистого состояния и не зависел от других тестов».
- **Concepts explained:** A factory can reuse the reducer configuration while creating independent store instances.
- **TODO:** Use a fresh store in both integration tests and verify isolation.

## 2026-12-27 — Store isolation review

- **Did:** Verified separate stores in both integration tests. Independently checked cart updates, catalog data and errors across instances. The application store stayed unchanged. All 16 Vitest tests, TypeScript, lint and formatting passed.
- **Options considered:** Reviewed the chosen factory against the previous shared instance using the isolation criteria in `docs/state-management.md`.
- **Decision & justification:** Per-test stores — «Чтобы каждый тест начинался с чистого состояния и не зависел от других тестов».
- **Concepts explained:** Each call to setupStore creates a new store with the same reducer configuration.
- **Skills used:** /state-review
- **TODO:** No open findings for store isolation.

## 2026-12-27 — Catalog and cart selectors

- **Did:** Planned selectors for product lookup, quantities, totals and cart lines.
- **Options considered:** Plain selectors, adapter selectors and createSelector. Compared direct reads and repeated calculations using `docs/state-management.md`.
- **Decision & justification:** «Для списка товаров и поиска по id используем productsAdapter.getSelectors(), для количества конкретного товара обычный селектор, а для общей суммы, количества и списка позиций корзины createSelector, чтобы не пересчитывать их каждый раз».
- **Concepts explained:** Memoized calculations reuse cached results when the input selector results stay the same.
- **TODO:** Implement catalog selectors and verify ordering and missing-ID behavior.

## 2026-12-27 — Catalog selector review

- **Did:** Checked an empty catalog, six products in reverse input order, missing ID and reference stability after a cart update. All 16 existing tests, type checking, lint and formatting passed.
- **Options considered:** Reviewed the selected adapter selectors against the partial update requirement in Feature 3.
- **Decision & justification:** Existing adapter choice preserves input order and supports ID lookup.
- **Concepts explained:** The input selector locates the catalog in RootState.
- **Skills used:** /state-review
- **TODO:** Implement the per-product quantity selector.

## 2026-12-27 — Missing cart quantity

- **Did:** Defined the result of a quantity lookup for a missing product.
- **Options considered:** Return zero or undefined. Compared how callers represent an absent entry.
- **Decision & justification:** `undefined`. Rationale pending.
- **Concepts explained:** With the current compiler settings, indexing a Record<number, number> infers number even when a missing key yields undefined at runtime.
- **TODO:** Explain the choice and reflect both possible results in the selector type.

## 2026-12-27 — Quantity selector review

- **Did:** Verified empty cart, repeated additions, missing ID and removal using a fresh store. All 16 existing tests, type checking, lint and formatting passed.
- **Options considered:** Reviewed the selected direct lookup against the missing-ID behavior.
- **Decision & justification:** Existing choice of `undefined` for missing items. Rationale pending.
- **Concepts explained:** The explicit return type covers both possible results.
- **Skills used:** /state-review
- **TODO:** Clarify the missing-value rationale.

## 2026-12-27 — Total quantity selector input

- **Did:** Selected `state.cart.items` as the input for `selectCartTotalQuantity`.
- **Options considered:** RootState, cart or cart.items. Compared recomputation on unrelated updates using Redux’s Deriving Data with Selectors.
- **Decision & justification:** «state.cart.items, чтобы не пересчитывать общее количество при изменении других частей стора».
- **Concepts explained:** A stable input reference lets createSelector reuse the previous total.
- **TODO:** Verify the total and recomputation count after a catalog update.

## 2026-12-27 — Total quantity review

- **Did:** Verified totals 0, 3 and 6. Catalog loading kept recomputations at 3. Removing one item changed the total to 5 and recomputations to 4.
- **Options considered:** Reviewed the selected cart.items input against the partial update requirement in Feature 3.
- **Decision & justification:** «Чтобы не пересчитывать общее количество при изменении других частей стора».
- **Concepts explained:** recomputations counts executions of the result function.
- **Skills used:** /state-review
- **TODO:** Cover the selector in the permanent test suite.

## 2026-12-27 — Cart line structure

- **Did:** Defined the result of `selectCartItems` as a list of nested product references and quantities.
- **Options considered:** Nested product or flattened product fields. Compared data separation, object copying and component usage.
- **Decision & justification:** «Чтобы не смешивать данные товара с количеством в корзине и не копировать сам объект товара».
- **Concepts explained:** Each line can reference the existing product object in the catalog.
- **TODO:** Decide how to handle cart IDs missing from the catalog after reload.

## 2026-12-27 — Missing catalog entries

- **Did:** Defined how `selectCartItems` handles cart IDs absent from the catalog.
- **Options considered:** Skip missing products or return an undefined product. Compared typing, rendering and total price.
- **Decision & justification:** Skip missing products — «Чтобы не усложнять типизацию и не учитывать отсутствующие товары при расчёте общей стоимости».
- **Concepts explained:** Filtering displayed lines leaves stored quantities unchanged.
- **TODO:** Implement the selector and clarify whether the count includes unavailable items.

## 2026-12-27 — Cart lines review

- **Did:** Verified empty and partial catalog results, product identity and stable array identity during refresh. All 17 tests, TypeScript, lint and formatting passed.
- **Options considered:** Compared stored and visible quantities for the Feature 4 summary.
- **Decision & justification:** Existing decision to omit missing products from lines and price. The test preserves the stored count.
- **Concepts explained:** The stored count can exceed the sum of visible quantities.
- **Skills used:** /state-review
- **TODO:** Clarify which count the summary will display.

## 2026-12-27 — Cart total price input

- **Did:** Chose `selectCartItems` as the input for `selectCartTotalPrice`.
- **Options considered:** Read quantities and product entities directly or compose selectors. Compared repeated calculations and missing-product handling using Redux’s Deriving Data with Selectors.
- **Decision & justification:** «Чтобы переиспользовать selectCartItems и не дублировать логику обработки отсутствующих товаров».
- **Concepts explained:** A derived selector can consume the filtered result of another selector.
- **TODO:** Implement and verify the total for empty and partially available carts.

## 2026-12-27 — Cart total price review

- **Did:** Verified totals for empty, populated and partially available carts. Checked price and quantity updates and memoization during refresh. All 19 tests, TypeScript, lint and formatting passed.
- **Options considered:** Reviewed selector composition against Feature 4 and the existing missing-product rule.
- **Decision & justification:** «Чтобы переиспользовать selectCartItems и не дублировать логику обработки отсутствующих товаров».
- **Concepts explained:** Updating quantities can trigger recomputation even if the resulting price stays the same.
- **Skills used:** /state-review
- **TODO:** Clarify how the summary counts unavailable items.

## 2026-12-27 — Persistence refresher

- **Did:** Compared Redux middleware and store subscriptions using a counter.
- **Options considered:** Middleware, store subscription or React effect. Reading from `docs/state-management.md`, Tooling.
- **Decision & justification:** Unresolved (not student's call) — refresher before choosing.
- **Concepts explained:** Action access and state changes after dispatch.
- **Skills used:** /explain
- **TODO:** Choose the synchronization mechanism.

## 2026-12-27 — Cart persistence middleware

- **Did:** Chose Redux middleware for writing cart changes to localStorage.
- **Options considered:** Middleware, store subscription or React effect. Compared action filtering and React dependency using Tooling in `docs/state-management.md`.
- **Decision & justification:** «Через middleware, чтобы отслеживать только экшены корзины и не зависеть от React».
- **Concepts explained:** A cart action can leave the state unchanged.
- **TODO:** Decide when to write and how to restore the cart at startup.

## 2026-12-27 — Cart write condition

- **Did:** Chose to compare cart references before and after action processing. Verified that rejected fractions and repeated quantities preserve the reference.
- **Options considered:** Action prefix, isAnyOf or cart reference comparison. Compared handling of no-op actions and future reducers using Redux Toolkit Matching Utilities.
- **Decision & justification:** «Вариант 3, чтобы записывать корзину в localStorage только при изменении её состояния».
- **Concepts explained:** With the current Immer reducers, unchanged cart state retains its reference.
- **TODO:** Implement conditional writes and decide how to restore saved data on startup.

## 2026-12-27 — Cart middleware review

- **Did:** Verified middleware registration, conditional writes, removal and storage failure handling. All 21 tests, TypeScript, lint and formatting passed.
- **Options considered:** Reviewed the chosen reference comparison against Feature 7 in `docs/TASK.md`.
- **Decision & justification:** «Чтобы записывать корзину в localStorage только при изменении её состояния».
- **Concepts explained:** Writing the cart and restoring it on startup are separate steps.
- **Skills used:** /state-review
- **TODO:** Choose when to read saved cart data and handle invalid data.

## 2026-12-27 — Cart rehydration

- **Did:** Chose `preloadedState` to initialize the application store with saved cart data.
- **Options considered:** Preloaded state, lazy slice initialization or a restoration action. Compared first render, test isolation and invalid data handling using the Redux Toolkit path in `docs/state-management.md`.
- **Decision & justification:** «Через preloadedState, чтобы корзина восстанавливалась сразу при создании стора и пользователь не видел пустую корзину при загрузке».
- **Concepts explained:** Restored quantities are available before the asynchronous catalog supplies product details.
- **TODO:** Keep test stores isolated, define invalid-data handling and distinguish loading from an empty cart.

## 2026-12-27 — Saved cart validation

- **Did:** Chose try/catch and a handwritten TypeScript type guard for saved cart data.
- **Options considered:** Catch parsing failures only, add a type guard or use a schema library. Compared runtime validation, dependencies and testability for Feature 7.
- **Decision & justification:** «Чтобы проверять структуру данных и не подключать дополнительные библиотеки».
- **Concepts explained:** Successful JSON parsing does not guarantee a valid CartState.
- **TODO:** Decide how to handle a mix of valid and invalid entries.

## 2026-12-27 — Partial cart recovery

- **Did:** Defined recovery behavior for saved carts containing invalid entries.
- **Options considered:** Reject the entire cart or keep valid entries. Compared data loss and validation complexity for Feature 7.
- **Decision & justification:** Keep valid entries — «Чтобы не терять всю корзину из-за одной некорректной позиции».
- **Concepts explained:** A guard can check the container before individual entries are validated and copied into a clean cart.
- **TODO:** Implement and test partial recovery before connecting it to store initialization.
