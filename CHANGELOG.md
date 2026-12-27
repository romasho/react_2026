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
