import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App } from '@/app/App';

interface RenderAppOptions {
  url?: string;
}

interface RenderedApp {
  user: UserEvent;
  openScreen: (name: string) => Promise<void>;
}

export function renderApp({ url = '/' }: RenderAppOptions = {}): RenderedApp {
  const user = userEvent.setup();
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[url]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );

  async function openScreen(name: string): Promise<void> {
    const navigation = await screen.findByRole('navigation');
    await user.click(await within(navigation).findByText(name));
  }

  return { user, openScreen };
}
