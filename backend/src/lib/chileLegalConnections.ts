// The Chilean law connector's switch, per person and workspace
// (user_chile_legal_connections, 20261206_01). Its sources are public, so
// there is no secret: a row means the person added the connector to the
// workspace, and `enabled` is its on/off switch.

import { workspaceFilter, type ConnectorOwner } from "./connectorOwner";
import type { Db } from "./supabase";

export type ChileLegalConnection = {
    /** The person added the connector to this workspace. */
    installed: boolean;
    /** Its switch; off whenever it is not installed. */
    enabled: boolean;
};

const NOT_INSTALLED: ChileLegalConnection = { installed: false, enabled: false };

const TABLE = "user_chile_legal_connections";

/** Before 20261206_01 the table is absent: the connector is simply not added. */
function isMissingTable(error: unknown): boolean {
    const code = (error as { code?: unknown } | null)?.code;
    return code === "42P01" || code === "PGRST205";
}

export async function loadChileLegalConnection(
    owner: ConnectorOwner,
    db: Db,
): Promise<ChileLegalConnection> {
    const { data, error } = await db
        .from(TABLE)
        .select("enabled")
        .eq("user_id", owner.userId)
        .filter(...workspaceFilter(owner))
        .maybeSingle();
    if (error) {
        if (isMissingTable(error)) return NOT_INSTALLED;
        throw error;
    }
    const row = data as { enabled: boolean | null } | null;
    return row ? { installed: true, enabled: row.enabled !== false } : NOT_INSTALLED;
}

/** Whether the workspace's chats get the Chilean law tools. */
export async function chileLegalToolsEnabled(
    owner: ConnectorOwner,
    db: Db,
): Promise<boolean> {
    const connection = await loadChileLegalConnection(owner, db);
    return connection.installed && connection.enabled;
}

/** Adds the connector to the workspace on first use, then sets its switch. */
export async function saveChileLegalConnection(
    owner: ConnectorOwner,
    enabled: boolean,
    db: Db,
): Promise<void> {
    const { error } = await db.from(TABLE).upsert(
        {
            user_id: owner.userId,
            org_id: owner.orgId,
            enabled,
            updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,org_id" },
    );
    if (error) throw error;
}

/** Removes the connector from the workspace: it goes back to Discover. */
export async function deleteChileLegalConnection(
    owner: ConnectorOwner,
    db: Db,
): Promise<void> {
    const { error } = await db
        .from(TABLE)
        .delete()
        .eq("user_id", owner.userId)
        .filter(...workspaceFilter(owner));
    if (error && !isMissingTable(error)) throw error;
}
