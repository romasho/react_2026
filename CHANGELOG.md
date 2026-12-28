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

## 2026-12-27 — Cart recovery review

- **Did:** Checked partial recovery, preloadedState and store isolation. All 35 tests, lint, formatting and build passed. Reproduced a dropped quantity of 2^53 using in-memory storage.
- **Options considered:** Compared reducer and loader validation against Feature 7.
- **Decision & justification:** Existing partial recovery choice — «Чтобы не терять всю корзину из-за одной некорректной позиции».
- **Concepts explained:** Number.isInteger accepts some values rejected by Number.isSafeInteger.
- **Skills used:** /state-review
- **TODO:** Align quantity limits for editing, incrementing and restoring.

## 2026-12-27 — Maximum quantity per product

- **Did:** Set the planned limit at 999 units per product.
- **Options considered:** Safe integers only, a fixed limit of 99 or 999, or the existing behavior. Compared consistency on reload and expected purchase sizes.
- **Decision & justification:** «Я думаю, в реальном магазине можно ограничиться 999».
- **Concepts explained:** A maximum quantity and the response to exceeding it are separate decisions.
- **TODO:** Decide how to handle values above 999 during editing and restoration.

## 2026-12-27 — Manual input above the limit

- **Did:** Defined the expected result when a user enters more than 999 whole units.
- **Options considered:** Keep the previous quantity or cap the input at 999. Compared entering 1500 when the cart holds 5.
- **Decision & justification:** Option 2 — cap manual input at 999. Rationale pending.
- **Concepts explained:** Capping 1500 changes the quantity from 5 to 999.
- **TODO:** Confirm the reason and the rule for quantities restored from localStorage.

## 2026-12-27 — Consistent cart quantity limit

- **Did:** Defined the same 999-unit cap for additions, manual edits and restoration from localStorage.
- **Options considered:** Ignore excessive input or cap it at 999. Compared the resulting quantity during editing and after reload.
- **Decision & justification:** «При восстановлении из localStorage тоже ограничиваем до 999, чтобы правила были одинаковыми и пользователь мог добавить максимально допустимое количество товара».
- **Concepts explained:** Validate fractional inputs before applying the upper limit.
- **TODO:** Apply the shared limit and test all three paths, including fractional input above 999.

## 2026-12-27 — Shared cart constant

- **Did:** Chose `src/constants/cart.ts` for `MAX_QUANTITY` (999).
- **Options considered:** `cartSlice.ts`, `store/cartConstants.ts` or `constants/cart.ts`. Compared dependencies and reuse across store and components.
- **Decision & justification:** «Чтобы можно было переиспользовать константу и в сторе, и в компонентах».
- **Concepts explained:** A shared constant can be imported without loading the slice.
- **TODO:** Define the constant and apply it in addItem, changeQuantity and loadCart.

## 2026-12-27 — Quantity cap review

- **Did:** Verified all six planned scenarios. All 41 tests, lint, formatting and build passed. A pre-existing quantity of 2^53 was discarded on load while manual entry capped it at 999.
- **Options considered:** Compared manual and restored quantities against the shared limit and Feature 7.
- **Decision & justification:** Existing 999 cap — «Чтобы правила были одинаковыми».
- **Concepts explained:** Safe-integer validation runs before the storage cap.
- **Skills used:** /state-review
- **TODO:** Clarify handling of unsafe integers in old saved carts.

## 2026-12-28 — Cart drawer

- **Did:** Planned a slide-out cart panel on the catalog page.
- **Options considered:** Drawer, separate page, permanent sidebar or modal. Compared navigation, usability and responsive layout against Feature 4 in `docs/TASK.md`.
- **Decision & justification:** «Чтобы пользователь мог посмотреть корзину и изменить количество товаров, не уходя со страницы каталога».
- **Concepts explained:** Opening the drawer and retaining cart contents across navigation are distinct behaviors.
- **TODO:** Plan component boundaries, drawer visibility state and a navigation scenario.

## 2026-12-28 — Component structure

- **Did:** Planned Header (ThemeToggle, CartButton), ProductList (ProductCard) and CartDrawer (CartItem with QuantityControl, CartSummary) under App.
- **Options considered:** Three large components or smaller components split by responsibility. Compared reuse, testing and Redux subscriptions for Features 3 and 4.
- **Decision & justification:** «Чтобы у каждого компонента была своя зона ответственности, их было проще тестировать и переиспользовать».
- **Concepts explained:** Component responsibilities and ownership of shared UI state.
- **TODO:** Decide where to keep drawer visibility and how the controls will update it.

## 2026-12-28 — Cart drawer visibility

- **Did:** Chose local `useState` in App for `isCartOpen`.
- **Options considered:** App state, a dedicated Context provider or a Redux UI slice. Compared consumers, prop passing, rendering and persistence using `docs/context-api.md`.
- **Decision & justification:** «useState в App, так как это локальное состояние интерфейса и его не нужно сохранять после перезагрузки».
- **Concepts explained:** Drawer visibility has a separate lifetime from saved cart contents.
- **TODO:** Connect the open and close controls and verify the drawer starts closed.

## 2026-12-28 — Conditional drawer rendering

- **Did:** Planned to mount CartDrawer only while it is open.
- **Options considered:** Conditional mounting or a permanently mounted drawer hidden via CSS. Compared component lifetime, animation and keyboard accessibility.
- **Decision & justification:** Option 1 — conditional rendering. Rationale pending.
- **Concepts explained:** Unmounting resets local drawer state while the Redux cart remains available.
- **TODO:** Record the reason for the choice and verify opening and closing.

## 2026-12-28 — Cart drawer review

- **Did:** Verified opening, unmounting and reopening with preserved contents in jsdom. All 41 tests, lint, formatting and build passed.
- **Options considered:** Reviewed conditional rendering and stored versus visible quantities against Feature 4.
- **Decision & justification:** Existing conditional rendering choice. Rationale pending.
- **Concepts explained:** Missing products can produce conflicting cart indicators. Prototype replacements persist across tests in the same environment.
- **Skills used:** /review
- **TODO:** Reconcile the count and empty state, review imperative dialog calls and isolate test doubles.

## 2026-12-28 — Unavailable cart lines

- **Did:** Planned separate rows with an unavailable message for saved items missing from the catalog.
- **Options considered:** Count all saved units, count available units only or show unavailable lines separately. Compared drawer contents and the Feature 4 count.
- **Decision & justification:** Option 3 — display unavailable lines separately. Rationale pending.
- **Concepts explained:** A missing product during loading or a failed request does not establish unavailability.
- **TODO:** Clarify the rationale and identify unavailable items after successful loading.

## 2026-12-28 — Separate unavailable-item selector

- **Did:** Planned `selectUnavailableCartItems` and removable unavailable rows in the drawer.
- **Options considered:** A separate selector or mixed line types in `selectCartItems`. Compared effects on pricing, tests and loading behavior.
- **Decision & justification:** «Чтобы не менять существующую логику расчёта стоимости. Недоступные товары показываем, чтобы пользователь видел их в корзине и мог удалить».
- **Concepts explained:** The drawer can contain unavailable lines even when the priced list is empty.
- **TODO:** Verify removal, unchanged totals and the empty state after successful catalog loading.

## 2026-12-28 — Unavailable item visibility

- **Did:** Assigned loading and error checks for unavailable rows to `CartDrawer`.
- **Options considered:** Check request state in the selector or in the drawer. Compared data selection and rendering responsibilities for Feature 4.
- **Decision & justification:** «Чтобы селектор отвечал только за данные, а CartDrawer за их отображение в зависимости от состояния загрузки».
- **Concepts explained:** With only unavailable rows, the priced list is empty but the cart is not.
- **TODO:** Implement the selector and drawer behavior, then verify loading, errors, unavailable-only carts and removal.

## 2026-12-28 — Unavailable cart rows review

- **Did:** Verified mixed and unavailable-only carts, loading, failure and removal of the final item in jsdom. All 45 tests, lint, formatting and build passed.
- **Options considered:** Reviewed selector and drawer responsibilities against Feature 4.
- **Decision & justification:** Existing choice to show unavailable items for removal without changing pricing.
- **Concepts explained:** A custom hook still calls native DOM methods. Test prototype changes persist within the suite.
- **Skills used:** /review
- **TODO:** Address imperative dialog control and test mock cleanup.

## 2026-12-28 — Drawer follow-up review

- **Did:** Confirmed removal of direct dialog method calls and test prototype overrides. All 46 tests, lint, formatting and build passed.
- **Options considered:** Reviewed declarative dialog commands and fallback behavior against the two previous findings.
- **Decision & justification:** Existing conditional mounting choice. No new design decision requested.
- **Concepts explained:** Installed jsdom lacks commandForElement, so the interaction tests cover the fallback.
- **Skills used:** /review
- **TODO:** Verify native opening, closing and Escape in a supporting browser.

## 2026-12-28 — Catalog subscriptions

- **Did:** Planned an ID subscription in ProductList and individual product subscriptions in ProductCard.
- **Options considered:** Pass product objects or pass IDs and select by ID. Compared rendering, reuse and testing using Selective subscriptions in `docs/state-management.md`.
- **Decision & justification:** «Чтобы при изменении одного товара перерисовывалась только его карточка, а не весь список».
- **Concepts explained:** Reloading freshly parsed JSON with setAll replaced the ID array and all six product references despite only one price change.
- **TODO:** Expose the ID selector and verify rendering separately for cart edits and catalog reloads.

## 2026-12-28 — ProductList subscriptions

- **Did:** Planned separate subscriptions to isLoading, error and ids.
- **Options considered:** Select the entire products slice or subscribe to three values. Compared rerenders using Selective subscriptions in `docs/state-management.md`.
- **Decision & justification:** «Отдельные подписки на isLoading, error и ids, чтобы ProductList не перерисовывался при изменении других данных в products».
- **Concepts explained:** A change to entities alone does not trigger these subscriptions when the selected values retain their identities.
- **Skills used:** /review
- **TODO:** Verify render behavior when opening the cart. Reviewed selectProductIds, all four catalog states and per-ID cards. All 49 tests, lint, formatting and build passed.

## 2026-12-28 — Memoizing ProductList

- **Did:** Checked that App renders ProductList without props.
- **Options considered:** Keep default rendering or memoize ProductList. Compared parent renders with selective subscriptions in `docs/state-management.md`.
- **Decision & justification:** «Перерендерится App, а вместе с ним и все дочерние компоненты. Чтобы этого избежать, можно обернуть ProductList в React.memo».
- **Concepts explained:** memo can skip parent-driven renders while Redux subscriptions remain active.
- **Skills used:** /review
- **TODO:** Check cart toggles in React DevTools Profiler. Reviewed the memo wrapper and named export. All 49 tests, lint, formatting and build passed.

## 2026-12-28 — Catalog quantity controls

- **Did:** Planned to replace Add to cart with quantity controls once the product is in the cart.
- **Options considered:** Show a count beside the button, replace it with controls, or show the count inside the button. Compared editing, reuse, limits and subscriptions using `docs/state-management.md`.
- **Decision & justification:** «Вариант 2, чтобы пользователь мог менять количество прямо из каталога, а компонент управления количеством можно было переиспользовать в корзине».
- **Concepts explained:** Removing the last unit makes selectProductQuantity return undefined again.
- **TODO:** Decide where to subscribe to quantity and dispatch changes.

## 2026-12-28 — Controlled QuantityControl

- **Did:** Defined the quantity and onChange props. The parent handles Redux subscriptions and actions.
- **Options considered:** Redux-connected control, controlled component or container and view. Compared subscriptions, reuse and testing using Theory in `docs/state-management.md`.
- **Decision & justification:** «Вариант 2, чтобы QuantityControl не зависел от Redux, его было проще тестировать и переиспользовать».
- **Concepts explained:** An empty input during editing is distinct from a confirmed quantity of zero.
- **TODO:** Choose when to commit manual edits.

## 2026-12-28 — Manual quantity edits

- **Did:** Planned a local string draft confirmed on blur or Enter.
- **Options considered:** Publish each valid number, confirm a local draft, or read an uncontrolled input on confirmation. Compared total recalculation, empty input and external updates.
- **Decision & justification:** «Вариант 2, чтобы не пересчитывать итоговую стоимость при вводе каждой цифры, а если пользователь оставил поле пустым, возвращаем предыдущее значение».
- **Concepts explained:** Clearing the field cancels the edit on confirmation. Entering zero explicitly requests removal.
- **Skills used:** /review
- **TODO:** Reconcile negative input with cart rules and check stepping during editing. Reviewed QuantityControl and confirmed Enter followed by blur commits once. All 58 tests, lint, formatting and build passed.

## 2026-12-28 — Negative quantities and stepping during edits

- **Did:** Defined expected behavior for negative integers and clicking + while editing.
- **Options considered:** Restore the previous quantity or normalize to zero. Compared results of 4, 12 and 13 based on event order and parent updates.
- **Decision & justification:** «Нормализуем до нуля, как договорились ранее». «Ожидаю 13, так как сначала при onBlur подтвердится введённое значение 12, а затем при onClick увеличится на 1».
- **Concepts explained:** A mock callback records calls but does not update the quantity prop.
- **Skills used:** /review
- **TODO:** Integrate QuantityControl into ProductCard. Verified negative input handling and the 3 → 12 → 13 interaction with a stateful parent. All 60 tests, lint, formatting and build passed.

## 2026-12-28 — Removing the last unit

- **Did:** Verified how changeQuantity and selectProductQuantity handle zero.
- **Options considered:** Dispatch changeQuantity alone or also dispatch removeItem. Checked the reducer's existing behavior.
- **Decision & justification:** «Достаточно changeQuantity, так как при quantity <= 0 редьюсер уже удаляет товар из корзины».
- **Concepts explained:** After deletion the quantity selector returns undefined, so the card can display Add to cart again.
- **Skills used:** /review
- **TODO:** ProductCard now uses QuantityControl and the last-unit removal test passes. All 61 tests, lint, formatting and build passed. Feature 4 still needs a visible total and verification across navigation.

## 2026-12-28 — Cart drawer components

- **Did:** Planned separate CartItem, UnavailableCartItem and CartSummary components inside CartContents.
- **Options considered:** Keep rendering in CartContents or extract components. Compared responsibilities, testing and selective subscriptions in `docs/state-management.md`.
- **Decision & justification:** «Вариант 2, чтобы у каждого компонента была своя зона ответственности, их было проще тестировать и можно было подписываться только на необходимые данные из Redux».
- **Concepts explained:** selectCartItems creates fresh row objects whenever the cart quantities change.
- **TODO:** Implement CartSummary and define row subscriptions.

## 2026-12-28 — Header and summary counts

- **Did:** Checked that CartButton already counts all units through selectCartTotalQuantity.
- **Options considered:** Include unavailable units, exclude them or report them separately in the summary. Compared all units versus available units in the header.
- **Decision & justification:** «В шапке показываем все товары, чтобы пользователь видел, что они остались в корзине, а в итогах только те, которые можно купить».
- **Concepts explained:** selectCartItems excludes missing products while selectCartTotalQuantity counts all units.
- **TODO:** Add a separate available quantity selector for CartSummary.

## 2026-12-28 — Available quantity selector

- **Did:** Chose the input for selectAvailableCartQuantity.
- **Options considered:** Compare the contents of selectCartItems and selectCartQuantities when products are unavailable.
- **Decision & justification:** «selectCartItems, так как он уже возвращает только доступные товары».
- **Concepts explained:** Both summary selectors can derive totals from the same filtered list.
- **Skills used:** /review
- **TODO:** Connect both selectors to CartSummary. Verified all four quantity scenarios. All 65 tests, lint, formatting and build passed.

## 2026-12-28 — Cart summary visibility

- **Did:** Defined when to display totals after the catalog loads.
- **Options considered:** Hide totals without available products, always show totals, or hide only for an empty cart. Compared empty and unavailable-only carts.
- **Decision & justification:** «Вариант 3, чтобы при пустой корзине не показывать лишнюю информацию, а при наличии недоступных товаров пользователь видел, что их стоимость не учитывается».
- **Concepts explained:** Both cases have zero available units. CartContents distinguishes them using both item lists.
- **Skills used:** /review
- **TODO:** Define CartItem props. Verified totals for available, mixed and unavailable-only carts, and that removing the last unavailable item hides the summary. All 67 tests, lint, formatting and build passed.

## 2026-12-28 — CartItem subscriptions

- **Did:** Planned a memoized CartItem receiving productId and selecting its product and quantity independently. Drawer decomposition precedes navigation.
- **Options considered:** Pass product and quantity or pass an ID and subscribe per row. Compared rerenders when selectCartItems rebuilds its array.
- **Decision & justification:** «Вариант 2 и обернём CartItem в React.memo, чтобы при изменении количества одного товара не перерисовывались остальные позиции корзины».
- **Concepts explained:** Stable ID props allow memo to skip parent-driven renders while a changed selector result still updates the row.
- **Skills used:** /review
- **TODO:** Completed. CartItem now handles quantity changes and removal. The drawer test checks the line price, summary and empty state after removal. All 68 tests passed.

**2026-12-28 — Note:** The cross-tool coaching file was already missing from the working tree at the start of this step. The local deletion was left unchanged.

## 2026-12-28 — UnavailableCartItem props

- **Did:** Planned to pass productId and quantity from CartContents.
- **Options considered:** Pass both values or pass only productId and subscribe to quantity. Compared the need for a subscription when only removal is available.
- **Decision & justification:** «Вариант 1, так как количество недоступного товара менять нельзя и нет смысла делать дополнительную подписку на Redux».
- **Concepts explained:** useAppDispatch gives access to dispatch without subscribing to store updates.
- **Skills used:** /review
- **TODO:** Completed. Extracted the row and verified last-item removal with the unchanged integration test. All 68 tests passed.

## 2026-12-28 — Navigation library

- **Did:** Checked package.json. React Router is not yet a dependency.
- **Options considered:** React Router, TanStack Router or switching views without a router. Compared navigation persistence, E2E coverage, setup and familiarity using docs/router.md.
- **Decision & justification:** «React Router выбрал, потому что хочу закрепить знания из прошлого задания».
- **Concepts explained:** Feature 4 requires retaining the cart across navigation.
- **TODO:** Install React Router.

## 2026-12-28 — Catalog and product details

- **Did:** Planned / for the catalog and /products/:id for product details.
- **Options considered:** Product details, cart or favorites as the second page. Compared existing drawer behavior and navigation coverage for Feature 4.
- **Decision & justification:** «Корзина у нас уже реализована через CartDrawer, а страница товара позволит проверить сохранение корзины при навигации».
- **Concepts explained:** The cart count and total can be checked on both pages and after returning to the catalog.
- **TODO:** Verified cart quantity and total across routes using test-only links in MemoryRouter. Product page content and navigation links remain open.

## 2026-12-28 — Route placement

- **Did:** Checked the existing Provider and App layout and planned Routes inside main.
- **Options considered:** Route the full layout or only the page content. Considered component lifetimes during navigation using docs/router.md.
- **Decision & justification:** «Routes разместим внутри main в App, чтобы менялись только ProductList и ProductDetails, а Provider, Header и CartDrawer оставались вне Routes».
- **Concepts explained:** CartDrawer remains conditional on isCartOpen. The same Redux store holds cart data across routes.
- **Skills used:** /review
- **TODO:** Connected BrowserRouter and both routes, added a placeholder heading and wrapped App tests in MemoryRouter. All 69 tests passed. Replace test-only links with navigation through the app once available.

## 2026-12-28 — Product details data source

- **Did:** Verified that main.tsx dispatches fetchProducts on startup and Product uses a numeric ID.
- **Options considered:** Redux lookup, a separate request or navigation state. Compared direct links, reloads, loading and missing products using docs/router.md.
- **Decision & justification:** «Товары уже загружаются в Redux при запуске приложения, нет смысла делать дополнительный запрос, и при переходе по прямой ссылке мы сможем получить товар по id».
- **Concepts explained:** A missing selector result during loading does not establish that the product is absent.
- **Skills used:** /review
- **TODO:** ProductDetails handles loading, errors and missing products. The cart persistence test uses real links. All 77 tests passed. Check catalog navigation from the error state.

## 2026-12-28 — Theme Context and cart store rationale (Features 5 and 6)

- **Did:** Chose one React Context exposing theme and toggleTheme for the theme switch, with Redux Toolkit for the cart.
- **Options considered:** One context with a toggle, separate state and action contexts, or one context with an explicit setter. Compared update frequency, consumer rerenders and controls using docs/context-api.md.
- **Decision & justification:** «Тема меняется редко и нам достаточно toggleTheme. Корзина меняется чаще, а Redux позволяет подписываться только на нужные данные и избегать лишних перерисовок».
- **Concepts explained:** A changed context value updates all consumers of that context. Redux selectors let each cart row subscribe to its own data.
- **TODO:** Define ThemeContext, implement the provider and add the switch to the header.

## 2026-12-28 — ThemeContext default value

- **Did:** Chose null as the default and useTheme as the place to check for a missing provider.
- **Options considered:** A fallback object, null or undefined. Compared missing-provider behavior and consumer types using the React createContext reference.
- **Decision & justification:** «Чтобы в useTheme проверять контекст на null и выбрасывать ошибку, если компонент используется вне ThemeProvider».
- **Concepts explained:** Throwing in the null branch narrows the returned value to ThemeContextValue.
- **Skills used:** /review
- **TODO:** Completed. Tests verify the missing-provider error and the supplied context value. ThemeProvider is the next step.

## 2026-12-29 — Theme initialization and persistence

- **Did:** Defined startup priority as saved user choice, system preference, then light.
- **Options considered:** Fixed light, system preference, saved choice with light fallback, or a combination. Compared first visits, reloads and testability.
- **Decision & justification:** «Чтобы при первом посещении учитывать системные настройки, а после переключения темы сохранять выбор пользователя в localStorage».
- **Concepts explained:** Saving the initial system preference on mount would give it the same priority as an explicit user choice on later visits.
- **Skills used:** /review
- **TODO:** Persist explicit toggles in ThemeProvider. Verified getInitialTheme and its seven tests. All 86 tests, lint, formatting and build passed.

## 2026-12-29 — Persisting manual theme changes

- **Did:** Chose to save the next theme in the toggleTheme event handler.
- **Options considered:** Save in the handler, guard an effect with a flag, or track system and user preferences separately. Compared state complexity, updater purity and StrictMode behavior.
- **Decision & justification:** «Чтобы не создавать дополнительное состояние и сохранять тему в localStorage только при явном переключении пользователем».
- **Concepts explained:** Storage writes belong outside the state updater, which React may call twice in development.
- **Skills used:** /review
- **TODO:** Apply the theme to the app. Verified lazy initialization, no writes on mount, one write per toggle in StrictMode and continued switching after failed writes. All 89 tests, lint, formatting and build passed.

## 2026-12-29 — Document theme attribute

- **Did:** Planned to synchronize data-theme on html from ThemeProvider.
- **Options considered:** A document attribute, a wrapper attribute or a wrapper class. Compared scope, dialog styling and DOM access.
- **Decision & justification:** «Чтобы тема применялась ко всему документу, включая body и модальную корзину, а синхронизацию с DOM будем выполнять через useEffect в ThemeProvider».
- **Concepts explained:** The effect applies the initial theme and subsequent changes. Persistence remains in the explicit toggle handler.
- **Skills used:** /review
- **TODO:** Add the header switch. Verified initial and updated attributes, test isolation and provider placement. All 89 tests, lint, formatting and build passed.

## 2026-12-29 — Theme effect lifetime

- **Did:** Reviewed the effect without a cleanup function and the separate afterEach reset in tests.
- **Options considered:** Leave the document theme in place or restore the previous attribute on unmount.
- **Decision & justification:** «Думаю нет, клинап используется для отмены подписок и т.д.»
- **Concepts explained:** Cleanup can also restore global DOM state. The root provider stays mounted across navigations and repeatedly setting the same attribute is idempotent.
- **TODO:** Revisit cleanup if the provider becomes temporary.

## 2026-12-29 — Theme switch in the header

- **Did:** Planned a Light/Dark switch beside the cart control.
- **Options considered:** Text button, icon button or switch. Compared visible state, keyboard access, screen reader semantics and role-based testing.
- **Decision & justification:** «Вариант 3, чтобы пользователь сразу видел, какая тема сейчас активна, и мог переключать её с клавиатуры».
- **Concepts explained:** A stable accessible name identifies the switch while its checked state communicates whether dark mode is active.
- **TODO:** Implement ThemeToggle, wrap App tests in ThemeProvider and test keyboard interaction.

## 2026-12-29 — Native checkbox with switch semantics

- **Did:** Chose input type="checkbox" with role="switch" for ThemeToggle.
- **Options considered:** Plain checkbox, button with switch semantics or checkbox with switch semantics. Compared native keyboard behavior, focus, accessible state and role-based testing using the W3C Switch Pattern.
- **Decision & justification:** «Чтобы сохранить нативное управление с клавиатуры и при этом скринридер воспринимал элемент как переключатель».
- **Concepts explained:** The native checked property conveys the switch state. Tab moves focus and Space toggles it.
- **Skills used:** /review
- **TODO:** Remove redundant aria-checked and recheck tests. Verified click, Tab and Space in RTL. All 91 tests, lint, formatting and build passed before the change.

## 2026-12-29 — Semantic theme colors

- **Did:** Identified theme-dependent colors in App.css for both palettes.
- **Options considered:** Color names, semantic names or a palette plus semantic aliases. Compared readability, theme changes and variable count.
- **Decision & justification:** «Чтобы по названию переменной было понятно её назначение и при переключении темы достаточно было менять только значения переменных».
- **Concepts explained:** One light-theme color may serve different roles that need different values in dark mode.
- **Skills used:** /review
- **TODO:** Verify both palettes visually in a browser. Reviewed semantic colors and native switch state. All 91 tests, lint, formatting and build passed.

## 2026-12-29 — Feature 8 coverage audit

- **Did:** Ran pnpm coverage. All 91 tests passed. V8 reported 205/207 statements, 113/118 branches, 72/72 functions and 178/179 lines.
- **Options considered:** Exercise observable behavior in Vitest and RTL, check native dialog behavior in Playwright or isolate defensive paths.
- **Decision & justification:** Selected scenarios 1, 5 and 6. «Нет смысла стремиться к 100% покрытия любой ценой, важнее проверять реальное поведение приложения».
- **Concepts explained:** Statement and branch coverage count different execution paths. A missing route parameter is distinct from an invalid ID.
- **Skills used:** /test-ideas, /review
- **TODO:** Plan Playwright journeys. Reviewed the three selected scenarios. All 94 tests passed with 206/207 statements, 115/118 branches, 72/72 functions and 179/179 lines covered. Lint, formatting and build passed.

## 2026-12-29 — Playwright locator scope and isolation

- **Did:** Checked ProductCard markup and the parallel Chromium configuration.
- **Options considered:** Positional selection or scope by product title. Compared fixed delays and retrying assertions, manual storage resets and isolated contexts.
- **Decision & justification:** «Найти карточку по названию товара и внутри неё кнопку через getByRole». No manual reset because «у каждого теста свой контекст».
- **Concepts explained:** The title names the nested link. Its containing list item scopes the button lookup.
- **TODO:** Choose E2E journey boundaries, locator organization and network handling.

## 2026-12-29 — Independent Playwright journeys

- **Did:** Planned six tests across cart.spec.ts (add, change, remove), persistence.spec.ts (navigation, reload) and theme.spec.ts (toggle and reload).
- **Options considered:** Separate scenarios, grouped flows or one complete journey. Compared isolation, parallelism, failure diagnosis, repeated setup and CI time using Playwright Best Practices.
- **Decision & justification:** «Вариант 1, чтобы каждый тест был независимым, их можно было запускать параллельно и было проще определить причину падения».
- **Concepts explained:** With fullyParallel enabled, each test must establish its own starting state.
- **TODO:** Decide where to keep shared locators and how to handle the catalog request.

## 2026-12-29 — Shared Playwright helpers

- **Did:** Planned catalog and cart helpers for repeated actions in the six independent tests.
- **Options considered:** Inline locators, helper functions or page objects. Compared repetition, readability, maintenance and project size using the Playwright Page Object Models guide.
- **Decision & justification:** «Вариант 2, чтобы вынести повторяющиеся действия в хелперы и не усложнять структуру тестов для такого небольшого приложения».
- **Concepts explained:** Shared functions can reuse actions while each test supplies its own page.
- **TODO:** Decide how Playwright should handle the local products.json request.

## 2026-12-29 — Playwright network handling

- **Did:** Planned real catalog requests for the six core journeys and targeted interception for exceptional cases.
- **Options considered:** Real requests, stubbing all responses or selective interception. Compared CI reliability, fixture maintenance and integration coverage using Playwright Mock APIs.
- **Decision & justification:** «Вариант 3, чтобы основные сценарии проверять с реальным products.json, а для тестирования ошибок загрузки и других нестандартных ситуаций использовать page.route()».
- **Concepts explained:** Register a route before navigation to intercept the startup request.
- **Skills used:** /e2e-review
- **TODO:** Completed. Reviewed four specs and both helpers. All seven journeys passed three times on a fresh production build in headless Chromium with four workers and retries disabled (21/21). Only the HTTP 500 scenario intercepted the catalog request.

## 2026-12-29 — Component structure review

- **Did:** Checked TSX files for component boundaries and size. CartDrawer.tsx contains CartDrawer and CartContents. QuantityControl is the longest component at 49 lines.
- **Options considered:** Reviewed file boundaries and whether components combine unrelated responsibilities.
- **Decision & justification:** Requested one component per file and a check for oversized components.
- **Concepts explained:** File length includes imports and types. Component length alone does not determine responsibility.
- **Skills used:** /composition-review
- **TODO:** Completed. CartContents now has its own file. All 14 application components are in separate files. The student left QuantityControl and the products subscription unchanged («остальное пойдет, не критично»). All 94 Vitest tests and 7 Playwright tests passed, along with lint, formatting and build.
