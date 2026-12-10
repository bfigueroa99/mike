import { describe, expect, it } from "vitest";
import {
    chileLegalToolsEnabled,
    deleteChileLegalConnection,
    loadChileLegalConnection,
    saveChileLegalConnection,
} from "./chileLegalConnections";

type Result = { data?: unknown; error: unknown };

/** A Supabase stand-in that records each builder call and answers `result`. */
function fakeDb(result: Result) {
    const calls: Array<[string, unknown[]]> = [];
    const builder: Record<string, unknown> = {};
    for (const method of ["from", "select", "eq", "filter", "delete"]) {
        builder[method] = (...args: unknown[]) => {
            calls.push([method, args]);
            return builder;
        };
    }
    builder.maybeSingle = async () => result;
    builder.upsert = async (...args: unknown[]) => {
        calls.push(["upsert", args]);
        return result;
    };
    builder.then = (resolve: (value: Result) => unknown) => resolve(result);
    return { db: builder as never, calls };
}

const personal = { userId: "u1", orgId: null };
const firm = { userId: "u1", orgId: "org-1" };

describe("Chilean law connections", () => {
    it("is not installed without a row, and installed with its switch with one", async () => {
        expect(await loadChileLegalConnection(personal, fakeDb({ data: null, error: null }).db)).toEqual({
            installed: false,
            enabled: false,
        });
        expect(await loadChileLegalConnection(personal, fakeDb({ data: { enabled: false }, error: null }).db)).toEqual({
            installed: true,
            enabled: false,
        });
        expect(await chileLegalToolsEnabled(personal, fakeDb({ data: { enabled: true }, error: null }).db)).toBe(true);
        expect(await chileLegalToolsEnabled(personal, fakeDb({ data: { enabled: false }, error: null }).db)).toBe(false);
    });

    it("reads only the person's row for the workspace", async () => {
        const { db, calls } = fakeDb({ data: null, error: null });
        await loadChileLegalConnection(firm, db);
        expect(calls).toContainEqual(["from", ["user_chile_legal_connections"]]);
        expect(calls).toContainEqual(["eq", ["user_id", "u1"]]);
        expect(calls).toContainEqual(["filter", ["org_id", "eq", "org-1"]]);
        const personalRead = fakeDb({ data: null, error: null });
        await loadChileLegalConnection(personal, personalRead.db);
        expect(personalRead.calls).toContainEqual(["filter", ["org_id", "is", null]]);
    });

    it("treats a database without the table as not installed", async () => {
        const { db } = fakeDb({ data: null, error: { code: "PGRST205" } });
        expect(await loadChileLegalConnection(personal, db)).toEqual({ installed: false, enabled: false });
        await expect(deleteChileLegalConnection(personal, db)).resolves.toBeUndefined();
    });

    it("passes on any other database failure", async () => {
        const failure = { code: "57014", message: "canceled" };
        await expect(loadChileLegalConnection(personal, fakeDb({ data: null, error: failure }).db)).rejects.toBe(failure);
        await expect(saveChileLegalConnection(personal, true, fakeDb({ error: failure }).db)).rejects.toBe(failure);
    });

    it("upserts one row per person and workspace", async () => {
        const { db, calls } = fakeDb({ error: null });
        await saveChileLegalConnection(firm, true, db);
        const upsert = calls.find(([method]) => method === "upsert");
        expect(upsert?.[1][0]).toMatchObject({ user_id: "u1", org_id: "org-1", enabled: true });
        expect(upsert?.[1][1]).toEqual({ onConflict: "user_id,org_id" });
    });

    it("deletes only the workspace's row", async () => {
        const { db, calls } = fakeDb({ error: null });
        await deleteChileLegalConnection(firm, db);
        expect(calls.map(([method]) => method)).toEqual(["from", "delete", "eq", "filter"]);
        expect(calls).toContainEqual(["filter", ["org_id", "eq", "org-1"]]);
    });
});
