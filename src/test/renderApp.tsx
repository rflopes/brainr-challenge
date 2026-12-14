import { render, screen, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { App } from '@/app/App';

interface RenderedApp {
  user: UserEvent;
  openScreen: (name: string) => Promise<void>;
}

export function renderApp(): RenderedApp {
  const user = userEvent.setup();
  render(<App />);

  async function openScreen(name: string): Promise<void> {
    const navigation = await screen.findByRole('navigation');
    await user.click(await within(navigation).findByText(name));
  }

  return { user, openScreen };
}
