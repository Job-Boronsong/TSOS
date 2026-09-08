import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SchoolAdminLayout } from "./layout";

const fetchMock = vi.fn();
const invalidateQueries = vi.fn();

vi.stubGlobal("fetch", fetchMock);

vi.mock("@/lib/auth", () => ({
  useAuth: () => ({
    logout: vi.fn(),
    session: {
      user: { role: "school_admin", schoolId: 7, mouAcceptedAt: null },
      school: { name: "Test School", slug: "test-school" },
    },
  }),
}));

vi.mock("@/lib/useIdleTimeout", () => ({ useIdleTimeout: vi.fn() }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("wouter", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useLocation: () => ["/school/test-school/dashboard"],
}));
vi.mock("@/components/ui/sidebar", () => ({
  Sidebar: ({ children }: any) => <aside>{children}</aside>,
  SidebarContent: ({ children }: any) => <div>{children}</div>,
  SidebarFooter: ({ children }: any) => <footer>{children}</footer>,
  SidebarGroup: ({ children }: any) => <div>{children}</div>,
  SidebarGroupContent: ({ children }: any) => <div>{children}</div>,
  SidebarHeader: ({ children }: any) => <header>{children}</header>,
  SidebarInset: ({ children }: any) => <main>{children}</main>,
  SidebarMenu: ({ children }: any) => <nav>{children}</nav>,
  SidebarMenuButton: ({ children }: any) => <div>{children}</div>,
  SidebarMenuItem: ({ children }: any) => <div>{children}</div>,
  SidebarProvider: ({ children }: any) => <div>{children}</div>,
  SidebarTrigger: () => <button>Menu</button>,
}));
vi.mock("./sync-status", () => ({ SyncStatus: () => null }));
vi.mock("./change-password-dialog", () => ({ ChangePasswordDialog: () => null }));
vi.mock("./subscription-expired-gate", () => ({ SubscriptionExpiredGate: () => null }));
vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ open, children }: any) => open ? <div role="dialog">{children}</div> : null,
  DialogContent: ({ children }: any) => <div>{children}</div>,
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <h2>{children}</h2>,
}));
vi.mock("@tanstack/react-query", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-query")>();
  return {
    ...actual,
    useQueryClient: () => ({ invalidateQueries }),
  };
});

describe("pending MOU flow", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    invalidateQueries.mockReset();
  });

  it("lets an admin dismiss, reopen, and accept the agreement", async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient();
    fetchMock.mockResolvedValue({ ok: true });

    render(
      <QueryClientProvider client={queryClient}>
        <SchoolAdminLayout schoolSlug="test-school">
          <div>Dashboard content</div>
        </SchoolAdminLayout>
      </QueryClientProvider>,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Dashboard content")).toBeInTheDocument();
    expect(screen.getByText("Agreement pending")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Review agreement" }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    const documentScroller = screen.getByText("PREAMBLE").parentElement?.parentElement;
    expect(documentScroller).toBeTruthy();
    Object.defineProperties(documentScroller!, {
      scrollHeight: { value: 1000 },
      scrollTop: { value: 900, writable: true },
      clientHeight: { value: 100 },
    });
    fireEvent.scroll(documentScroller!);

    await user.click(screen.getByLabelText(/I confirm that I am authorised/));
    await user.click(screen.getByRole("button", { name: "Accept & Continue" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/accept-mou", {
      method: "POST",
      credentials: "include",
    });
    expect(invalidateQueries).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.queryByText("Agreement pending")).not.toBeInTheDocument();
    expect(screen.getByText("Dashboard content")).toBeInTheDocument();
  });
});