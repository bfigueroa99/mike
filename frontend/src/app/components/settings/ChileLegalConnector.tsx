"use client";

import { useCallback, useEffect, useState } from "react";
import { Landmark } from "lucide-react";
import { Modal } from "@/app/components/modals/Modal";
import {
  type ChileLegalConnectorStatus,
  getChileLegalConnector,
  removeChileLegalConnector,
  setChileLegalConnectorEnabled,
} from "@/app/lib/mikeApi";

export const CHILE_LEGAL_NAME = "Chilean law";

export function ChileLegalIcon() {
  return <Landmark className="h-5 w-5 text-gray-700" aria-hidden="true" />;
}

/**
 * The Chilean law connector in one workspace ("personal" or an organization
 * id; undefined is read as Personal). Its sources are public, so there is no
 * token: adding it turns it on, its switch toggles it, and removing it sends
 * it back to Discover.
 *
 * Every action throws on failure, so the caller can route errors as it does
 * for the other connectors.
 */
export function useChileLegalConnector(workspace?: string) {
  const [status, setStatus] = useState<ChileLegalConnectorStatus | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [optimisticEnabled, setOptimisticEnabled] = useState<boolean | null>(
    null,
  );

  useEffect(() => {
    let mounted = true;
    getChileLegalConnector(workspace)
      .then((next) => {
        if (!mounted) return;
        setStatus(next);
        setLoadFailed(false);
      })
      .catch(() => {
        if (mounted) setLoadFailed(true);
      });
    return () => {
      mounted = false;
    };
  }, [workspace]);

  const setEnabled = useCallback(
    async (next: boolean) => {
      setOptimisticEnabled(next);
      setBusy(true);
      try {
        setStatus(await setChileLegalConnectorEnabled(next, workspace));
      } finally {
        // On failure, dropping the optimistic value puts the switch back.
        setBusy(false);
        setOptimisticEnabled(null);
      }
    },
    [workspace],
  );

  const remove = useCallback(async () => {
    setBusy(true);
    try {
      setStatus(await removeChileLegalConnector(workspace));
    } finally {
      setBusy(false);
    }
  }, [workspace]);

  return {
    status,
    loading: !status && !loadFailed,
    loadFailed,
    installed: status?.installed === true,
    enabled: optimisticEnabled ?? status?.enabled ?? false,
    busy,
    setEnabled,
    remove,
  };
}

export type ChileLegalConnector = ReturnType<typeof useChileLegalConnector>;

/**
 * What the connector reads and what it does not, with Remove. The page
 * passes `onRemove` so a failure is reported like any other connector change.
 */
export function ChileLegalConnectorModal({
  open,
  onClose,
  connector,
  onRemove,
}: {
  open: boolean;
  onClose: () => void;
  connector: ChileLegalConnector;
  onRemove: () => void;
}) {
  if (!open) return null;
  return (
    <Modal
      open
      onClose={onClose}
      breadcrumbs={["Connectors", CHILE_LEGAL_NAME]}
      size="sm"
      className="h-auto max-h-[calc(100vh-2rem)]"
      primaryAction={{ label: "Done", onClick: onClose, variant: "blue" }}
      secondaryAction={{
        label: "Remove",
        variant: "danger",
        onClick: onRemove,
        disabled: connector.busy,
      }}
    >
      <div
        data-modal-scroll="vertical"
        className="min-h-0 min-w-0 space-y-3 overflow-y-auto pb-4 text-sm break-words text-gray-600"
      >
        <p>
          The assistant can search and read Chilean legislation from the
          Biblioteca del Congreso Nacional (Ley Chile) and decisions of the
          Tribunal Constitucional, the Tribunales Tributarios y Aduaneros and
          the Tribunales Ambientales, and cite them like attached documents.
        </p>
        <p>
          Decisions of the Corte Suprema and the Cortes de Apelaciones are not
          included, nor their rulings on appeals from those courts: the Poder
          Judicial does not allow automated access. Add a connector you trust
          for them.
        </p>
        <p>
          Ley Chile may refuse connections from outside Chile. When it does,
          the assistant says so instead of quoting from memory.
        </p>
      </div>
    </Modal>
  );
}
