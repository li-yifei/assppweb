import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import Modal from '../../src/components/common/Modal';

// jsdom has the dialog element but no native top layer.
beforeEach(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value(this: HTMLDialogElement) { this.open = true; } },
    close: { configurable: true, value(this: HTMLDialogElement) { this.open = false; } },
  });
});

afterEach(() => {
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
});

it('names the dialog, keeps child clicks inside and forwards cancel and backdrop clicks', () => {
  const onClose = vi.fn();
  const { getByRole } = render(<button>Open export</button>);
  const trigger = getByRole('button');
  trigger.focus();
  const modal = (open: boolean) => (
    <Modal title="Export" open={open} onClose={onClose}>
      <button>Save</button>
    </Modal>
  );
  const { rerender } = render(modal(false));
  expect(screen.queryByRole('dialog')).toBeNull();

  rerender(modal(true));
  const dialog = screen.getByRole('dialog', { name: 'Export' });
  expect(dialog).toHaveAttribute('open');
  const save = screen.getByRole('button', { name: 'Save' });
  save.focus();
  fireEvent.click(save);
  expect(onClose).not.toHaveBeenCalled();

  fireEvent(dialog, new Event('cancel', { cancelable: true }));
  expect(onClose).toHaveBeenCalledTimes(1);
  fireEvent.click(dialog);
  expect(onClose).toHaveBeenCalledTimes(2);

  rerender(modal(false));
  expect(trigger).toHaveFocus();
  expect(dialog).not.toHaveAttribute('open');
  expect(screen.queryByRole('dialog')).toBeNull();
});
