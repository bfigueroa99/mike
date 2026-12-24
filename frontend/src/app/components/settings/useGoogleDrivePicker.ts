"use client";

import { useCallback, useState } from "react";
import { createGoogleDrivePickerSession } from "@/app/lib/mikeApi";
import { openGoogleDrivePicker } from "@/app/lib/googlePicker";
import { userFacingApiError } from "@/app/lib/userFacingError";
import { t } from "@/app/lib/i18n";

/**
 * "Add files from Google Drive": fetch a short-lived token, open Google's
 * Picker, and describe the outcome in one plain sentence. Picking is itself
 * the grant, so there is nothing to save afterwards.
 *
 * `workspace` is the workspace whose Drive connection is used ("personal"
 * or an organization id): the one the files are being added for.
 *
 * A failure becomes the status message.
 */
export function useGoogleDrivePicker(workspace?: string) {
  const [message, setMessage] = useState<string | null>(null);

  const addFiles = useCallback(async () => {
    setMessage(null);
    try {
      const picked = await openGoogleDrivePicker(
        await createGoogleDrivePickerSession(workspace),
      );
      setMessage(
        picked.length
          ? t.plural(picked.length, {
              one: "Added {count} file. Mike can now search and read it.",
              other: "Added {count} files. Mike can now search and read them.",
            })
          : t("No files added."),
      );
    } catch (error) {
      setMessage(
        userFacingApiError(
          error,
          t("Google Drive could not be opened. Try again."),
        ),
      );
    }
  }, [workspace]);

  return { addFiles, message };
}
