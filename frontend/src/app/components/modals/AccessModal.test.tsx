import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
    getOrg,
    listOrgMembers,
    lookupUserByEmail,
    MikeApiError,
} from "@/app/lib/mikeApi";
import { AccessModal } from "./AccessModal";
import { OrganizationAccessEditor } from "./AccessEditor";

// `importOriginal` keeps the real `MikeApiError` class: `userFacingApiError`
// decides with `instanceof`, so a stand-in class would make every 4xx look
// like an unexpected failure and the tests below would pass vacuously.
vi.mock("@/app/lib/mikeApi", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/app/lib/mikeApi")>()),
    getOrg: vi.fn(),
    listOrgMembers: vi.fn(),
    lookupUserByEmail: vi.fn().mockResolvedValue({
        exists: true,
        email: "known@firm.example",
        display_name: "Known",
    }),
}));

const PROJECT = {
    id: "p1",
    owner_email: "creator@firm.example",
    owner_display_name: "Creator",
};

function accessResponse() {
    return Promise.resolve({
        owner: {
            user_id: "u1",
            email: "creator@firm.example",
            display_name: "Creator",
            profile_photo: "data:image/png;base64,iVBORw0KGgo=",
            role: "owner" as const,
        },
        members: [
            {
                email: "counsel@outside.example",
                display_name: null,
                role: "viewer" as const,
            },
        ],
    });
}

function renderRoleAware(overrides?: {
    canManage?: boolean;
    orgId?: string | null;
    onGrant?: (email: string, role: string) => Promise<void>;
    onRevoke?: (email: string) => Promise<void>;
}) {
    const onGrant = overrides?.onGrant ?? vi.fn().mockResolvedValue(undefined);
    const onRevoke =
        overrides?.onRevoke ?? vi.fn().mockResolvedValue(undefined);
    render(
        <AccessModal
            open
            onClose={vi.fn()}
            resource={PROJECT}
            fetchAccess={accessResponse}
            currentUserEmail="me@firm.example"
            breadcrumb={["Projects", "Matter", "Access"]}
            access={{
                grants: [
                    { email: "counsel@outside.example", role: "viewer" },
                ],
                orgId: overrides?.orgId ?? null,
                canManage: overrides?.canManage ?? true,
                onGrant: onGrant as never,
                onRevoke,
            }}
        />,
    );
    return { onGrant, onRevoke };
}

describe("AccessModal — per-recipient roles", () => {
    beforeEach(() => {
        vi.mocked(getOrg).mockResolvedValue({
            id: "org-1",
            name: "Elite Law LLP",
            created_by: "u1",
            role: "admin",
        });
        vi.mocked(listOrgMembers).mockResolvedValue([
            {
                id: "m-boss",
                user_id: "boss",
                role: "owner",
                email: "boss@firm.example",
                display_name: "Org Owner",
            },
            {
                id: "m-jane",
                user_id: "jane",
                role: "member",
                email: "jane@firm.example",
                display_name: "Jane Lee",
            },
        ]);
        vi.mocked(lookupUserByEmail).mockImplementation(async (email) => ({
            exists: true,
            email,
            display_name: "Known",
        }));
    });

    it("presents the roster as Name, Email and Role columns", async () => {
        renderRoleAware();

        expect(screen.getByRole("dialog", { name: "Acceso" })).toBeVisible();
        expect(screen.getByText("Compartir el acceso")).toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: "Acerca de los roles de acceso" }),
        ).toBeInTheDocument();
        const roleTooltip = screen.getByRole("tooltip", { hidden: true });
        expect(roleTooltip).toHaveClass(
            "peer-hover:visible",
            "peer-focus-visible:visible",
        );
        expect(
            within(roleTooltip).getByText("Roles y permisos"),
        ).toBeInTheDocument();
        expect(within(roleTooltip).getByText("Propietario")).toBeInTheDocument();
        expect(within(roleTooltip).getByText("Editor")).toBeInTheDocument();
        expect(within(roleTooltip).getByText("Lector")).toBeInTheDocument();
        expect(within(roleTooltip).getByText("Solo lectura.")).toBeInTheDocument();
        expect(
            screen.getByRole("button", {
                name: /Rol de la persona que agregas/,
            }),
        ).not.toHaveAttribute("title");
        expect(await screen.findByText("Nombre")).toBeInTheDocument();
        expect(screen.getByText("Correo")).toHaveClass(
            "justify-self-start",
            "text-left",
        );
        expect(screen.getByText("Rol")).toHaveClass(
            "justify-self-start",
            "text-left",
        );
        expect(screen.queryByText("People with Access")).not.toBeInTheDocument();

        const creatorRow = (await screen.findByText("Creator"))
            .closest<HTMLElement>('[role="listitem"]');
        expect(creatorRow).not.toBeNull();
        expect(creatorRow?.querySelector("img")).toHaveAttribute("src", "data:image/png;base64,iVBORw0KGgo=");
        expect(creatorRow?.tagName).toBe("DIV");
        expect(creatorRow?.parentElement?.tagName).toBe("DIV");
        expect(creatorRow).toHaveClass(
            "sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_6rem_1.5rem]",
        );
        expect(creatorRow).not.toHaveClass(
            "grid-cols-[minmax(0,1fr)_minmax(10rem,16rem)_6rem_1.5rem]",
        );
        expect(
            within(creatorRow!).getByText("creator@firm.example"),
        ).toHaveClass("justify-self-start", "text-left");
        const ownerPill = within(creatorRow!).getByText("Propietario");
        expect(ownerPill).toHaveClass(
            "h-6",
            "bg-blue-100",
            "text-blue-700",
        );
        expect(ownerPill).not.toHaveClass("min-w-20");
        expect(ownerPill.className).not.toMatch(/(?:^|\s)(?:min-|max-)?w-/);
        expect(ownerPill).toHaveClass("justify-self-start", "text-left");
        expect(ownerPill.parentElement).not.toHaveClass("justify-self-end");

        expect(screen.getAllByText("Solo lectura.")).toHaveLength(1);
    });

    it("groups the email, role picker and Add action in that order", async () => {
        const user = userEvent.setup();
        renderRoleAware();

        const roleToggle = await screen.findByRole("button", {
            name: /Rol de la persona que agregas/,
        });
        const emailInput = screen.getByPlaceholderText("Agregar por correo...");
        const inputGroup = emailInput.closest(
            '[data-slot="add-user-input-group"]',
        );
        const addButton = screen.getByRole("button", { name: "Agregar" });

        expect(inputGroup).toContainElement(roleToggle);
        expect(inputGroup).toContainElement(addButton);
        expect(
            emailInput.compareDocumentPosition(roleToggle) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(
            roleToggle.compareDocumentPosition(addButton) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(roleToggle).toHaveAttribute("aria-haspopup", "menu");
        expect(roleToggle).not.toHaveClass("border-l");
        expect(roleToggle).toHaveClass("bg-transparent", "text-violet-700");
        expect(roleToggle).not.toHaveClass("bg-violet-100");
        expect(roleToggle.querySelector("svg")).toHaveClass("text-gray-300");
        expect(addButton).toHaveClass(
            "self-stretch",
            "pr-4",
        );
        expect(addButton).not.toHaveClass("border-l");
        expect(addButton).toBeDisabled();
        const roleInfo = screen.getByRole("button", {
            name: "Acerca de los roles de acceso",
        });
        expect(roleInfo).toHaveAttribute(
            "aria-describedby",
            "access-role-rights",
        );
        expect(
            screen.getByText(/Editar el contenido, subir documentos/).closest(
                '[role="tooltip"]',
            ),
        ).toHaveClass("invisible");

        await user.click(roleToggle);
        expect(screen.getByRole("menu")).toHaveClass(
            "z-[250]",
            "w-32",
            "gap-1",
        );
        expect(screen.getByRole("menu")).not.toHaveClass("w-36");
        const editorOption = screen.getByRole("menuitem", { name: "Editor" });
        expect(editorOption).toHaveAttribute("data-selected", "true");
        expect(editorOption).toHaveClass(
            "text-violet-700",
            "hover:!bg-violet-500/15",
            "data-[selected=true]:!bg-violet-500/15",
        );
    });

    it("matches the new-recipient role toggle color to its selected role", async () => {
        const user = userEvent.setup();
        renderRoleAware();

        const roleToggle = await screen.findByRole("button", {
            name: /Rol de la persona que agregas/,
        });
        expect(roleToggle).toHaveClass("bg-transparent", "text-violet-700");
        expect(roleToggle).not.toHaveClass("bg-violet-100");

        await user.click(roleToggle);
        await user.click(screen.getByRole("menuitem", { name: "Propietario" }));
        expect(roleToggle).toHaveClass("bg-transparent", "text-blue-700");
        expect(roleToggle).not.toHaveClass("bg-blue-100");

        await user.click(roleToggle);
        await user.click(screen.getByRole("menuitem", { name: "Lector" }));
        expect(roleToggle).toHaveClass("bg-transparent", "text-gray-600");
        expect(roleToggle).not.toHaveClass("bg-gray-100");
    });

    it("offers Owner, Editor and Viewer for each direct recipient", async () => {
        const user = userEvent.setup();
        renderRoleAware();
        const rolePill = await screen.findByRole("button", {
            name: "Rol de counsel@outside.example",
        });
        expect(rolePill).toHaveClass(
            "h-6",
            "bg-gray-100",
            "text-gray-600",
        );
        expect(rolePill).not.toHaveClass("min-w-20");
        expect(rolePill.className).not.toMatch(/(?:^|\s)(?:min-|max-)?w-/);
        expect(rolePill).toHaveClass("justify-self-start", "text-left");

        await user.click(rolePill);
        expect(screen.getByRole("menu")).toHaveClass(
            "z-[250]",
            "w-32",
            "gap-1",
        );
        const viewerOption = screen.getByRole("menuitem", { name: "Lector" });
        expect(viewerOption).toHaveAttribute("data-selected", "true");
        expect(viewerOption).toHaveClass(
            "text-gray-600",
            "hover:!bg-gray-500/10",
            "data-[selected=true]:!bg-gray-500/10",
        );
        expect(screen.getByRole("menuitem", { name: "Propietario" })).toHaveClass(
            "text-blue-700",
            "hover:!bg-blue-500/15",
        );
        expect(
            screen.getAllByRole("menuitem").map((item) => item.textContent),
        ).toEqual(["Propietario", "Editor", "Lector"]);
    });

    it("re-roles a recipient through the grants API", async () => {
        const user = userEvent.setup();
        const { onGrant } = renderRoleAware();
        await user.click(
            await screen.findByRole("button", {
                name: "Rol de counsel@outside.example",
            }),
        );
        await user.click(screen.getByRole("menuitem", { name: "Propietario" }));
        await waitFor(() =>
            expect(onGrant).toHaveBeenCalledWith(
                "counsel@outside.example",
                "owner",
            ),
        );
    });

    it("refuses an address that does not belong to an existing user", async () => {
        const user = userEvent.setup();
        const { onGrant } = renderRoleAware();
        vi.mocked(lookupUserByEmail).mockResolvedValueOnce({
            exists: false,
            email: "newcounsel@outside.example",
            display_name: null,
        });
        await user.click(
            await screen.findByRole("button", {
                name: /Rol de la persona que agregas/,
            }),
        );
        await user.click(screen.getByRole("menuitem", { name: "Lector" }));
        await user.click(
            screen.getByPlaceholderText("Agregar por correo..."),
        );
        // paste, not per-key typing: one input event cannot be cut off
        // mid-word by a slow re-render on a loaded machine.
        await user.paste("newcounsel@outside.example");
        await user.click(screen.getByRole("button", { name: "Agregar" }));
        expect(
            await screen.findByText(
                "newcounsel@outside.example no es de una persona que use Mike.",
            ),
        ).toBeInTheDocument();
        expect(onGrant).not.toHaveBeenCalled();
        expect(lookupUserByEmail).toHaveBeenCalledWith(
            "newcounsel@outside.example",
        );
    });

    it("shows the server's own refusal instead of a fixed retry line", async () => {
        // The grants endpoint writes its 400s to be read by a person — "The
        // project creator already has owner access", "role must be owner,
        // editor or viewer". `handleAdd` caught them and threw
        // `new Error("No fue posible agregar the member. Try again.")`, so by the time
        // AddUserInput's own `userFacingApiError` saw it there was no status
        // left to read, and the user was advised to repeat something that
        // would fail identically.
        const user = userEvent.setup();
        renderRoleAware({
            onGrant: () =>
                Promise.reject(
                    new MikeApiError({
                        status: 400,
                        message:
                            "The project creator already has owner access",
                    }),
                ),
        });
        await screen.findByRole("button", {
            name: /Rol de la persona que agregas/,
        });
        await user.click(
            screen.getByPlaceholderText("Agregar por correo..."),
        );
        // paste, not per-key typing: one input event cannot be cut off
        // mid-word by a slow re-render on a loaded machine.
        await user.paste("creator@firm.example2");
        await user.click(screen.getByRole("button", { name: "Agregar" }));

        expect(
            await screen.findByText(
                "Quien creó el proyecto ya es propietario",
            ),
        ).toBeInTheDocument();
    });

    it("keeps the generic fallback for errors that are not intentional 4xx", async () => {
        // A 500, or a thrown DB message, must not reach the dialog.
        const user = userEvent.setup();
        renderRoleAware({
            onGrant: () =>
                Promise.reject(
                    new MikeApiError({
                        status: 500,
                        message:
                            'duplicate key value violates unique constraint "grants_pkey"',
                    }),
                ),
        });
        await screen.findByRole("button", {
            name: /Rol de la persona que agregas/,
        });
        await user.click(
            screen.getByPlaceholderText("Agregar por correo..."),
        );
        // paste, not per-key typing: one input event cannot be cut off
        // mid-word by a slow re-render on a loaded machine.
        await user.paste("someone@firm.example");
        await user.click(screen.getByRole("button", { name: "Agregar" }));

        expect(
            await screen.findByText("No se pudo agregar a esta persona. Inténtalo de nuevo."),
        ).toBeInTheDocument();
        expect(screen.queryByText(/grants_pkey/)).not.toBeInTheDocument();
    });

    it("surfaces the server's message when a re-role is refused", async () => {
        const user = userEvent.setup();
        renderRoleAware({
            onGrant: () =>
                Promise.reject(
                    new MikeApiError({
                        status: 403,
                        message:
                            "Only a project owner can change who has access.",
                    }),
                ),
        });
        await user.click(
            await screen.findByRole("button", {
                name: "Rol de counsel@outside.example",
            }),
        );
        await user.click(screen.getByRole("menuitem", { name: "Propietario" }));
        expect(
            await screen.findByText(
                "Solo un propietario del proyecto puede cambiar quién tiene acceso.",
            ),
        ).toBeInTheDocument();
    });

    it("revokes a grant", async () => {
        const user = userEvent.setup();
        const { onRevoke } = renderRoleAware();
        await screen.findByLabelText("Rol de counsel@outside.example");
        const actionsButton = screen.getByRole("button", {
            name: "Acciones de counsel@outside.example",
        });
        expect(actionsButton).toHaveClass("h-6", "w-6");
        expect(actionsButton).not.toHaveClass("w-0", "opacity-0");
        expect(
            actionsButton.closest<HTMLElement>('[role="listitem"]')?.className,
        ).toContain("_1.5rem");
        await user.click(actionsButton);
        await user.click(
            screen.getByRole("menuitem", { name: "Quitar" }),
        );
        await waitFor(() =>
            expect(onRevoke).toHaveBeenCalledWith("counsel@outside.example"),
        );
    });

    it("shows roles read-only to somebody who cannot manage access", async () => {
        renderRoleAware({ canManage: false });
        expect(await screen.findByText("Lector")).toBeInTheDocument();
        expect(
            screen.queryByLabelText("Rol de counsel@outside.example"),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByPlaceholderText("Agregar por correo..."),
        ).not.toBeInTheDocument();
    });

    it("shows an organization's private item, shared only with its members", async () => {
        const user = userEvent.setup();
        renderRoleAware({ orgId: "org-1" });
        expect(
            screen.getByRole("dialog", { name: "Personas" }),
        ).toBeVisible();

        // Public or private is set with the item's details, not here.
        const peoplePicker = await screen.findByRole("searchbox", {
            name: "Personas",
        });
        expect(screen.queryByRole("switch")).not.toBeInTheDocument();
        const peopleDescription = screen.getByText(
            "Comparte este proyecto con miembros de Elite Law LLP. Entran como editores; cambia el rol de cada persona en la lista de abajo. No se puede compartir fuera de la organización.",
        );
        expect(
            screen.getByRole("button", { name: "Acerca de «Personas»" }),
        ).toHaveAttribute(
            "aria-describedby",
            "organization-people-picker-description",
        );
        expect(peopleDescription.closest('[role="tooltip"]')).toHaveClass(
            "peer-hover:visible",
            "peer-focus-visible:visible",
        );
        expect(
            peopleDescription.compareDocumentPosition(peoplePicker) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();

        // Only the organization's members are offered — its owner among
        // them: a private item is not theirs unless it is shared with them.
        await user.click(peoplePicker);
        await user.type(peoplePicker, "firm.example");
        const matches = await screen.findByRole("listbox", {
            name: "Coincidencias de «Personas»",
        });
        expect(within(matches).getByText("Jane Lee")).toBeInTheDocument();
        expect(within(matches).getByText("Org Owner")).toBeInTheDocument();

        // No wall to build on an item nobody was let into.
        expect(
            screen.queryByRole("button", { name: /^Personas bloqueadas/ }),
        ).not.toBeInTheDocument();

        const people = screen.getByRole("list", { name: "Personas con acceso" });
        expect(within(people).getByText("Creator")).toBeInTheDocument();
        expect(
            within(people).queryByRole("button", {
                name: "Acciones de creator@firm.example",
            }),
        ).not.toBeInTheDocument();
    });

    it("offers an organization's public item more owners and the deny list", async () => {
        const user = userEvent.setup();
        render(
            <AccessModal
                open
                onClose={vi.fn()}
                resource={PROJECT}
                fetchAccess={accessResponse}
                currentUserEmail="me@firm.example"
                breadcrumb={["Projects", "Matter", "Access"]}
                access={{
                    grants: [],
                    orgId: "org-1",
                    canManage: true,
                    visibility: "organization",
                    onGrant: vi.fn() as never,
                    onRevoke: vi.fn(),
                }}
            />,
        );

        // Everybody can already open and edit it, so what is offered is
        // adding owners — not a general people picker.
        const owners = await screen.findByRole("searchbox", {
            name: "Propietarios del proyecto",
        });
        expect(
            screen.queryByRole("searchbox", { name: "Personas" }),
        ).not.toBeInTheDocument();
        expect(
            await screen.findByText(
                "Agrega como propietarios a miembros de Elite Law LLP: podrán administrar el acceso y los ajustes, y eliminar este proyecto. Todas las personas de Elite Law LLP ya lo pueden abrir y editar.",
            ),
        ).toBeInTheDocument();
        await user.type(owners, "jane");
        expect(
            within(
                await screen.findByRole("listbox", {
                    name: "Coincidencias de «Propietarios del proyecto»",
                }),
            ).getByText("Jane Lee"),
        ).toBeInTheDocument();
        await user.clear(owners);

        const denyToggle = screen.getByRole("button", { name: "Personas bloqueadas" });
        expect(denyToggle).toHaveAttribute("aria-expanded", "false");
        expect(denyToggle.closest("section")).toHaveClass("mt-auto");
        await user.click(denyToggle);
        expect(
            screen.getByRole("searchbox", { name: "Personas bloqueadas" }),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                "Impide que ciertos miembros de Elite Law LLP entren a este proyecto, aunque el resto sí puede.",
            ),
        ).toBeInTheDocument();
    });

    it("labels the creator Owner", async () => {
        renderRoleAware();
        const creatorRow = (
            await screen.findByText("Creator")
        ).closest<HTMLElement>('[role="listitem"]');
        expect(creatorRow).not.toBeNull();
        expect(within(creatorRow!).getByText("Propietario")).toBeInTheDocument();
    });

    it("gives the signed-in manager no way to remove or re-role themselves", async () => {
        // The viewer's own grant row offered a Remove action — one click,
        // no confirmation, instant self-lockout — and a role picker whose
        // every option the server refuses.
        render(
            <AccessModal
                open
                onClose={vi.fn()}
                resource={PROJECT}
                fetchAccess={() =>
                    Promise.resolve({
                        owner: {
                            user_id: "u1",
                            email: "creator@firm.example",
                            display_name: "Creator",
                            role: "owner" as const,
                        },
                        members: [
                            {
                                email: "me@firm.example",
                                display_name: "Me",
                                role: "owner" as const,
                            },
                            {
                                email: "counsel@outside.example",
                                display_name: null,
                                role: "viewer" as const,
                            },
                        ],
                    })
                }
                currentUserEmail="me@firm.example"
                breadcrumb={["Projects", "Matter", "Access"]}
                access={{
                    grants: [
                        { email: "me@firm.example", role: "owner" },
                        { email: "counsel@outside.example", role: "viewer" },
                    ],
                    orgId: null,
                    canManage: true,
                    onGrant: vi.fn() as never,
                    onRevoke: vi.fn(),
                }}
            />,
        );

        const ownRow = (await screen.findByText("Tú")).closest<HTMLElement>(
            '[role="listitem"]',
        );
        expect(ownRow).not.toBeNull();
        expect(
            within(ownRow!).queryByRole("button", {
                name: "Acciones de me@firm.example",
            }),
        ).not.toBeInTheDocument();
        expect(
            within(ownRow!).queryByRole("button", {
                name: "Rol de me@firm.example",
            }),
        ).not.toBeInTheDocument();
        expect(within(ownRow!).getByText("Propietario")).toBeInTheDocument();

        expect(
            screen.getByRole("button", {
                name: "Acciones de counsel@outside.example",
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole("button", {
                name: "Rol de counsel@outside.example",
            }),
        ).toBeInTheDocument();
    });
});

describe("OrganizationAccessEditor — row actions", () => {
    it("uses a Remove action menu for Owner and Deny rows", async () => {
        const user = userEvent.setup();
        const onRemove = vi.fn();

        render(
            <OrganizationAccessEditor
                members={[]}
                assignments={[
                    {
                        key: "owner",
                        user_id: "owner-id",
                        email: "owner@firm.example",
                        display_name: "Owner Member",
                        role: "owner",
                    },
                    {
                        key: "denied",
                        user_id: "denied-id",
                        email: "denied@firm.example",
                        display_name: "Denied Member",
                        role: "deny",
                    },
                ]}
                onAssign={vi.fn()}
                onRemove={onRemove}
            />,
        );

        const ownerList = screen.getByRole("list", {
            name: "Personas con acceso",
        });
        await user.click(
            within(ownerList).getByRole("button", {
                name: "Acciones de owner@firm.example",
            }),
        );
        await user.click(screen.getByRole("menuitem", { name: "Quitar" }));
        expect(onRemove).toHaveBeenCalledWith(
            expect.objectContaining({ email: "owner@firm.example" }),
        );

        // The deny list opens itself because it has an entry, and says so.
        expect(
            screen.getByRole("button", { name: "Personas bloqueadas (1)" }),
        ).toHaveAttribute("aria-expanded", "true");
        const denyList = screen.getByRole("list", {
            name: "Lista de personas bloqueadas",
        });
        await user.click(
            within(denyList).getByRole("button", {
                name: "Acciones de denied@firm.example",
            }),
        );
        await user.click(screen.getByRole("menuitem", { name: "Quitar" }));
        expect(onRemove).toHaveBeenCalledWith(
            expect.objectContaining({ email: "denied@firm.example" }),
        );
    });
});

describe("AccessModal — canonical roster", () => {
    it("shows the /people roster to a member who cannot manage access", async () => {
        // Below access.manage the grant list is never fetched — GET /access
        // is admin-only — so the roster must come from /people, which every
        // viewer of the project may read and which carries each person's
        // effective role. The old behavior rendered only the creator.
        render(
            <AccessModal
                open
                onClose={vi.fn()}
                resource={PROJECT}
                fetchAccess={accessResponse}
                currentUserEmail="me@firm.example"
                breadcrumb={["Projects", "Matter", "Access"]}
                access={{
                    grants: [],
                    orgId: null,
                    canManage: false,
                    onGrant: vi.fn() as never,
                    onRevoke: vi.fn(),
                }}
            />,
        );
        expect(
            await screen.findByText(/counsel@outside\.example/),
        ).toBeInTheDocument();
        expect(screen.getByText("Lector")).toBeInTheDocument();
        expect(
            screen.queryByLabelText("Rol de counsel@outside.example"),
        ).not.toBeInTheDocument();
    });
});
