// The Chilean law connector, per workspace: a switch with no token, kept in
// user_chile_legal_connections (see lib/chileLegalConnections.ts).

import type { ChileLegalConnectorStatus } from "@mike/contracts";
import {
    deleteChileLegalConnection,
    loadChileLegalConnection,
    saveChileLegalConnection,
} from "../../lib/chileLegalConnections";
import type { ConnectorOwner } from "../../lib/connectorOwner";
import type { Db } from "./user.shared";

export async function chileLegalConnectorStatus(
    db: Db,
    owner: ConnectorOwner,
): Promise<ChileLegalConnectorStatus> {
    return loadChileLegalConnection(owner, db);
}

/** Adding the connector is turning it on; the switch then toggles it. */
export async function setChileLegalEnabled(
    db: Db,
    owner: ConnectorOwner,
    enabled: boolean,
): Promise<ChileLegalConnectorStatus> {
    await saveChileLegalConnection(owner, enabled, db);
    return chileLegalConnectorStatus(db, owner);
}

/** Removes it from the workspace, back to Discover. */
export async function removeChileLegalConnector(
    db: Db,
    owner: ConnectorOwner,
): Promise<ChileLegalConnectorStatus> {
    await deleteChileLegalConnection(owner, db);
    return chileLegalConnectorStatus(db, owner);
}
