import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

import { createQueryClient } from "@/api/queryClient";
import { App } from "@/app/App";
import { serveScreen } from "@/test/mockServer";

interface RenderAppOptions {
  url?: string;
}

interface RenderedApp {
  user: UserEvent;
  openScreen: (name: string) => Promise<void>;
}

export function renderApp({ url = "/" }: RenderAppOptions = {}): RenderedApp {
  const user = userEvent.setup();
  const queryClient = createQueryClient({ retryDelay: 0 });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[url]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );

  async function openScreen(name: string): Promise<void> {
    const navigation = await screen.findByRole("navigation");
    await user.click(await within(navigation).findByRole("link", { name }));
  }

  return { user, openScreen };
}

export async function renderScreenWith(
  blocks: unknown[],
): Promise<RenderedApp> {
  serveScreen({ id: "test-screen", title: "Test Screen" }, { blocks });
  const app = renderApp();
  await app.openScreen("Test Screen");
  return app;
}
