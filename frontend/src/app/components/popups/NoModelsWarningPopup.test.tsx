import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NoModelsWarningPopup } from "./NoModelsWarningPopup";

const mocks = vi.hoisted(() => ({
    push: vi.fn(),
    activeOrganization: null as {
        id: string;
        name: string;
        role: "owner" | "admin" | "member";
    } | null,
}));

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push: mocks.push }),
}));
vi.mock("@/app/contexts/WorkspaceContext", () => ({
    useWorkspace: () => ({ activeOrganization: mocks.activeOrganization }),
}));

beforeEach(() => {
    vi.clearAllMocks();
    mocks.activeOrganization = null;
});

describe("NoModelsWarningPopup", () => {
    it("asks to turn a provider back on when every saved key is switched off", () => {
        render(
            <NoModelsWarningPopup
                reason="providers-disabled"
                onClose={vi.fn()}
            />,
        );

        expect(
            screen.getByText(
                "Todas tus claves de API guardadas están desactivadas. Activa un proveedor en Claves de API para elegir un modelo.",
            ),
        ).toBeInTheDocument();
        expect(
            screen.queryByText(/Agrega una clave/),
        ).not.toBeInTheDocument();
    });

    it("sends the caller to their own keys for a personal cause", async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        render(<NoModelsWarningPopup reason="api-keys" onClose={onClose} />);

        await user.click(
            screen.getByRole("button", { name: "Abrir Claves de API" }),
        );

        expect(onClose).toHaveBeenCalledTimes(1);
        expect(mocks.push).toHaveBeenCalledExactlyOnceWith("/settings/byok");
    });

    describe("in an organization workspace", () => {
        beforeEach(() => {
            mocks.activeOrganization = {
                id: "org-1",
                name: "Acme LLP",
                role: "admin",
            };
        });

        it.each([
            [
                "org-router-models",
                "Tu organización aún no agrega modelos de su proveedor. Pide a un administrador que los agregue en Organización.",
            ],
            [
                "org-providers-disabled",
                "Tu organización desactivó sus proveedores de modelos. Pide a un administrador que active uno en Organización.",
            ],
            [
                "org-api-keys",
                "Tu organización aún no configura un proveedor de modelos. Pide a un administrador que agregue uno en Organización.",
            ],
        ] as const)(
            "says who can fix %s and takes an admin to the organization's settings",
            async (reason, message) => {
                const user = userEvent.setup();
                const onClose = vi.fn();
                render(<NoModelsWarningPopup reason={reason} onClose={onClose} />);

                expect(screen.getByText(message)).toBeInTheDocument();
                // Not a trip to personal settings, where a member cannot fix it.
                expect(
                    screen.queryByRole("button", {
                        name: "Abrir Claves de API",
                    }),
                ).not.toBeInTheDocument();

                await user.click(
                    screen.getByRole("button", {
                        name: "Abrir los ajustes de la organización",
                    }),
                );

                expect(onClose).toHaveBeenCalledTimes(1);
                expect(mocks.push).toHaveBeenCalledExactlyOnceWith(
                    "/organizations/org-1/settings/providers",
                );
            },
        );

        it("gives a member the message and no button to a page they cannot open", () => {
            mocks.activeOrganization = {
                id: "org-1",
                name: "Acme LLP",
                role: "member",
            };
            render(
                <NoModelsWarningPopup
                    reason="org-router-models"
                    onClose={vi.fn()}
                />,
            );

            expect(
                screen.getByText(/Pide a un administrador que los agregue/),
            ).toBeInTheDocument();
            expect(
                screen.queryByRole("button", {
                    name: "Abrir los ajustes de la organización",
                }),
            ).not.toBeInTheDocument();
            expect(
                screen.queryByRole("button", {
                    name: "Abrir Claves de API",
                }),
            ).not.toBeInTheDocument();
        });

        it("takes an owner to the organization's settings too", () => {
            mocks.activeOrganization = {
                id: "org-1",
                name: "Acme LLP",
                role: "owner",
            };
            render(
                <NoModelsWarningPopup reason="org-api-keys" onClose={vi.fn()} />,
            );
            expect(
                screen.getByRole("button", {
                    name: "Abrir los ajustes de la organización",
                }),
            ).toBeInTheDocument();
        });

        it("still sends a personal cause to the caller's own keys", () => {
            render(
                <NoModelsWarningPopup reason="router-models" onClose={vi.fn()} />,
            );
            expect(
                screen.getByRole("button", { name: "Abrir Claves de API" }),
            ).toBeInTheDocument();
        });
    });
});
