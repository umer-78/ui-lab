import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('UI Lab', () => {
  it('shows all twelve patterns', () => {
    render(<App />);
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(12);
  });

  it('tunes the spring everywhere, and writes it into the code you copy', async () => {
    const user = userEvent.setup();
    render(<App />);
    const tuner = screen.getByRole('complementary', { name: 'Your spring' });
    await user.click(within(tuner).getByRole('button', { name: 'Heavy' }));
    expect(within(tuner).getByText("{ type: 'spring', stiffness: 200, damping: 30, mass: 3 }")).toBeInTheDocument();
    const pattern = screen.getByRole('region', { name: 'Put it in order' });
    await user.click(within(pattern).getByRole('button', { name: 'Show code' }));
    const code = await within(pattern).findByLabelText('Source of ReorderList.tsx');
    expect(code).toHaveTextContent("const spring = { type: 'spring', stiffness: 200, damping: 30, mass: 3 } as const;");
    expect(code.textContent).not.toContain('useLabSpring');
    await user.click(within(pattern).getByRole('button', { name: 'Copy with your spring' }));
    expect(await navigator.clipboard.readText()).toContain('stiffness: 200');
  });

  it('shapes the spring from the curve with the arrow keys', async () => {
    const user = userEvent.setup();
    render(<App />);
    const grip = screen.getByRole('slider', { name: /Shape of the spring/ }), before = Number(grip.getAttribute('aria-valuenow'));
    grip.focus();
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(Number(grip.getAttribute('aria-valuenow'))).toBeGreaterThan(before);
  });

  it('moves a row with the arrow keys and says where it went', async () => {
    const user = userEvent.setup();
    render(<App />);
    screen.getByRole('listitem', { name: /^Sketch, 1 of 4/ }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByText('Sketch is now 2 of 4')).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: /^Sketch, 2 of 4/ })).toHaveFocus();
  });

  it('turns the button into the form, moves focus in, and gives it back on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Leave a note' }));
    expect(await screen.findByRole('dialog', { name: 'Leave a note' })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText('Your note')).toHaveFocus());
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Leave a note' })).toHaveFocus());
  });

  it('goes through the pile of cards with buttons', async () => {
    const user = userEvent.setup();
    render(<App />);
    const pile = screen.getByRole('list', { name: 'Questions to ask of a screen' });
    const top = () => within(pile).getAllByRole('listitem').map((li) => li.textContent);
    expect(top()).toEqual(['Is the first tap obvious?']);
    await user.click(screen.getByRole('button', { name: 'Throw right' }));
    await waitFor(() => expect(top()).toEqual(['Does it work with one thumb?']));
  });

  it('moves between tabs with the arrow keys, focus and all', async () => {
    const user = userEvent.setup();
    render(<App />);
    const first = screen.getByRole('tab', { name: 'Layout' });
    first.focus();
    await user.keyboard('{ArrowRight}');
    const second = screen.getByRole('tab', { name: 'Springs' });
    expect(second).toHaveAttribute('aria-selected', 'true');
    expect(second).toHaveFocus();
    expect(await screen.findByText(/stiffness and damping/)).toBeInTheDocument();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Presence' })).toHaveAttribute('aria-selected', 'true');
  });

  it('adds an item and removes it again', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('New item'), 'Ship it{Enter}');
    const list = screen.getByRole('list', { name: 'Items' });
    expect(within(list).getByText('Ship it')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove Ship it' }));
    await waitFor(() => expect(within(list).queryByText('Ship it')).not.toBeInTheDocument());
  });

  it('tells screen readers the settled number, not every frame', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: '+1,000' }));
    expect(screen.getByText('13,480', { selector: '[aria-live]' })).toBeInTheDocument();
  });

  it('opens and closes a row, keeping aria-expanded in step', async () => {
    const user = userEvent.setup();
    render(<App />);
    const row = screen.getByRole('button', { name: /Why does the list below shift/ });
    expect(row).toHaveAttribute('aria-expanded', 'false');
    await user.click(row);
    expect(row).toHaveAttribute('aria-expanded', 'true');
    expect(await screen.findByText(/animate to their new positions/)).toBeInTheDocument();
    await user.click(row);
    expect(row).toHaveAttribute('aria-expanded', 'false');
  });

  it('gives the draggable card a keyboard route', () => {
    render(<App />);
    const card = screen.getByRole('button', { name: /Spring card/ });
    expect(card).toHaveAttribute('tabindex', '0');
    expect(card.getAttribute('aria-label')).toMatch(/arrow keys/);
  });
});
