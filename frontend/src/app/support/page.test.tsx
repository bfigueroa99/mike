import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SupportPage from "./page";

const { authenticatedFetch, router, auth } = vi.hoisted(() => ({
    authenticatedFetch: vi.fn(),
    router: { push: vi.fn() },
    auth: {
        user: { id: "user-1", email: "alex@example.com" },
        isAuthenticated: true,
        authLoading: false,
    },
}));

vi.mock("next/navigation", () => ({ useRouter: () => router }));

vi.mock("@/app/contexts/AuthContext", () => ({ useAuth: () => auth }));

vi.mock("@/app/lib/authEvents", () => ({ authenticatedFetch }));

async function submitFeedback() {
    const user = userEvent.setup();
    render(<SupportPage />);
    await user.type(screen.getByLabelText(/Asunto/), "Cannot upload");
    await user.type(screen.getByLabelText(/Mensaje/), "It fails every time.");
    await user.click(screen.getByRole("button", { name: "Enviar" }));
    return user;
}

describe("SupportPage", () => {
    beforeEach(() => {
        authenticatedFetch.mockReset();
        router.push.mockReset();
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    it("says the message did not send, and Submit sends it again", async () => {
        authenticatedFetch
            .mockResolvedValueOnce(
                new Response(JSON.stringify({ detail: "no" }), { status: 503 }),
            )
            .mockResolvedValueOnce(new Response(null, { status: 204 }));

        const user = await submitFeedback();

        const alert = await screen.findByRole("alert");
        expect(alert).toHaveTextContent(
            "Mike no está disponible por ahora. Inténtalo de nuevo en un momento.",
        );
        expect(
            screen.getByRole("link", { name: "Escribir a soporte por correo" }),
        ).toHaveAttribute("href", expect.stringContaining("support@mikeoss.com"));

        // The form keeps what was typed, so Submit is the retry.
        await user.click(screen.getByRole("button", { name: "Enviar" }));

        expect(authenticatedFetch).toHaveBeenCalledTimes(2);
        // The kind of message goes as the server names it, not as it reads.
        const body: unknown = authenticatedFetch.mock.calls[1]?.[1]?.body;
        expect(JSON.parse(String(body))).toMatchObject({
            type: expect.stringMatching(/^(bug|feature|question|other)$/),
            subject: "Cannot upload",
        });
        expect(
            await screen.findByText("Gracias por ayudarnos a mejorar."),
        ).toBeInTheDocument();
    });

    it("blames the connection when the request never lands", async () => {
        authenticatedFetch.mockRejectedValue(new TypeError("Failed to fetch"));

        await submitFeedback();

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Mike no pudo comunicarse con el servidor. Revisa tu conexión e inténtalo de nuevo.",
        );
    });
});
