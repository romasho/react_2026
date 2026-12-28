import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { QuantityControl } from './QuantityControl';

function setup(quantity = 3) {
  const user = userEvent.setup();
  const onChange = vi.fn<(quantity: number) => void>();
  const { rerender } = render(<QuantityControl quantity={quantity} onChange={onChange} />);
  const input = screen.getByRole('textbox', { name: 'Quantity' });
  return { user, onChange, input, rerender };
}

it('does not emit a change when Enter confirms the original quantity', async () => {
  const { user, input, onChange } = setup(3);
  await user.clear(input);
  await user.type(input, '3');
  await user.keyboard('{Enter}');
  expect(onChange).not.toHaveBeenCalled();
  expect(input).toHaveValue('3');
});

it('steps from the supplied quantity and disables increment at the limit', async () => {
  const { user, onChange, rerender } = setup();
  const increase = screen.getByRole('button', { name: 'Increase quantity' });
  await user.click(increase);
  await user.click(screen.getByRole('button', { name: 'Decrease quantity' }));
  expect(onChange.mock.calls).toEqual([[4], [2]]);
  rerender(<QuantityControl quantity={999} onChange={onChange} />);
  expect(increase).toBeDisabled();
});

it('keeps edits local and commits only once on Enter followed by blur', async () => {
  const { user, onChange, input } = setup();
  await user.clear(input);
  await user.type(input, '12');
  expect(input).toHaveValue('12');
  expect(onChange).not.toHaveBeenCalled();
  await user.keyboard('{Enter}');
  expect(onChange).toHaveBeenCalledWith(12);
  await user.tab();
  expect(onChange).toHaveBeenCalledTimes(1);
});

function Parent() {
  const [quantity, setQuantity] = useState(3);
  return <QuantityControl quantity={quantity} onChange={setQuantity} />;
}

it('increments the edited quantity when clicking plus without pressing Enter', async () => {
  const user = userEvent.setup();
  render(<Parent />);
  const input = screen.getByRole('textbox', { name: 'Quantity' });
  expect(input).toHaveValue('3');
  await user.clear(input);
  await user.type(input, '12');
  await user.click(screen.getByRole('button', { name: 'Increase quantity' }));
  expect(input).toHaveValue('13');
});

it.each([
  ['-2', 0],
  ['0', 0],
  ['1500', 999],
] as const)('commits %s on blur', async (value, expected) => {
  const { user, onChange, input } = setup();
  await user.clear(input);
  await user.type(input, value);
  await user.tab();
  expect(onChange).toHaveBeenCalledWith(expected);
});

it.each(['', '1.5', '1000.5', '-1.5'])('discards invalid draft "%s"', async (value) => {
  const { user, onChange, input } = setup();
  await user.clear(input);
  if (value) await user.type(input, value);
  await user.tab();
  expect(onChange).not.toHaveBeenCalled();
  expect(input).toHaveValue('3');
});

it('discards stale edits when quantity changes externally', async () => {
  const { user, onChange, input, rerender } = setup();
  await user.type(input, '5');
  rerender(<QuantityControl quantity={8} onChange={onChange} />);
  expect(input).toHaveValue('8');
  await user.tab();
  expect(onChange).not.toHaveBeenCalled();
});
