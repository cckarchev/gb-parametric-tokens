import { type RefObject, useCallback, useState } from "react";

import { downloadBlob } from "@/browser/downloadBlob";
import type {
  ExportFailureItem,
  ExportResponse,
  WorkerRequest,
} from "@/browser/tokenWorker";
import { describeError } from "@/core/describeError";
import type {
  SharedConfig,
  TokenItem,
} from "@/core/token/catalog/token-items/tokenItem";
import type { ExportFormat } from "@/core/token/export/exportFormat";
import { toSafeName } from "@/core/token/export/exportNames";

import type { PendingExport } from "./useWorker";

const FILE_TYPE_BY_FORMAT: Record<
  ExportFormat,
  { extension: string; mimeType: string }
> = {
  threeMf: { extension: "3mf", mimeType: "model/3mf" },
  stlZip: { extension: "zip", mimeType: "application/zip" },
};
// The archive's name while no guild is loaded, which the UI never lets an
// export reach.
const FALLBACK_ARCHIVE_NAME = "tokens";

export const useExport = (
  workerRef: RefObject<Worker | undefined>,
  requestIdRef: RefObject<number>,
  pendingExportRef: RefObject<PendingExport | undefined>,
  tokenItems: TokenItem[],
  guildName: string | undefined,
  sharedConfig: SharedConfig,
) => {
  const [exportingFormat, setExportingFormat] = useState<ExportFormat>();
  const [exportError, setExportError] = useState<string>();
  const [exportFailures, setExportFailures] = useState<ExportFailureItem[]>([]);

  const exportTokens = useCallback(
    async (format: ExportFormat) => {
      if (!workerRef.current || tokenItems.length === 0) {
        return;
      }

      setExportError(undefined);
      setExportFailures([]);
      setExportingFormat(format);

      const requestId = ++requestIdRef.current;

      try {
        const response = await new Promise<ExportResponse>(
          (resolve, reject) => {
            pendingExportRef.current = { requestId, resolve, reject };

            const request: WorkerRequest = {
              kind: "export",
              requestId,
              format,
              items: tokenItems,
              colorGroups: sharedConfig.colorGroups,
              tiltForSupports: sharedConfig.tiltForSupports,
            };

            workerRef.current?.postMessage(request);
          },
        );

        if (response.status === "failed") {
          setExportFailures(response.failures);
          return;
        }

        const { extension, mimeType } = FILE_TYPE_BY_FORMAT[format];
        const archiveName = toSafeName(guildName ?? FALLBACK_ARCHIVE_NAME);

        downloadBlob(response.archive, `${archiveName}.${extension}`, mimeType);
      } catch (error) {
        setExportError(describeError(error));
      } finally {
        setExportingFormat(undefined);
      }
    },
    [
      workerRef,
      requestIdRef,
      pendingExportRef,
      tokenItems,
      guildName,
      sharedConfig,
    ],
  );

  return { exportingFormat, exportError, exportFailures, exportTokens };
};
