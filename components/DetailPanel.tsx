"use client";

import { useEffect, useState } from "react";
import { SourceIcon } from "@/components/SourceIcon";
import {
  formatFullWhen,
  priorityLabel,
  sourceLabel,
  typeLabel,
} from "@/lib/pending";
import type { PendingItem } from "@/types/pending";

type DetailPanelProps = {
  item: PendingItem | null;
  open: boolean;
  onClose: () => void;
  onComplete: (item: PendingItem) => Promise<void>;
};

function CompleteButton({
  item,
  onComplete,
}: {
  item: PendingItem;
  onComplete: (item: PendingItem) => Promise<void>;
}) {
  const [completing, setCompleting] = useState(false);
  const [completeError, setCompleteError] = useState<string | null>(null);

  return (
    <div className="grid gap-2">
      <button
        type="button"
        disabled={completing}
        onClick={() => {
          setCompleting(true);
          setCompleteError(null);
          void onComplete(item)
            .catch((error: unknown) => {
              setCompleteError(
                error instanceof Error
                  ? error.message
                  : "No se pudo marcar como completada.",
              );
            })
            .finally(() => {
              setCompleting(false);
            });
        }}
        className="inline-flex h-11 items-center justify-center rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white transition hover:bg-emerald-600 disabled:opacity-60"
      >
        {completing ? "Completando..." : "Marcar como completada"}
      </button>
      {completeError ? (
        <p className="text-sm text-rose-700">{completeError}</p>
      ) : null}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
        {label}
      </p>
      <p className="mt-1 text-sm text-stone-800">{value}</p>
    </div>
  );
}

export function DetailPanel({
  item,
  open,
  onClose,
  onComplete,
}: DetailPanelProps) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <>
      <button
        type="button"
        aria-label="Cerrar detalle"
        className={`fixed inset-0 z-40 bg-stone-900/40 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        aria-labelledby="detalle-actividad"
        inert={!open}
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-stone-200 bg-white shadow-2xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "pointer-events-none translate-x-full"
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-stone-200 px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
              {item ? typeLabel(item.type) : "Detalle"}
            </p>
            <h2
              id="detalle-actividad"
              className="mt-1 text-xl font-semibold text-stone-900"
            >
              {item?.title ?? "Actividad"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-200 text-xl leading-none text-stone-700 transition hover:border-stone-400 hover:bg-stone-50"
          >
            ×
          </button>
        </div>

        {item ? (
          <div className="grid gap-4 overflow-y-auto px-5 py-5">
            <DetailRow label="Descripción" value={item.description} />
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                Fuente
              </p>
              <p className="mt-1 inline-flex items-center gap-2 text-sm text-stone-800">
                <SourceIcon source={item.source} size={18} />
                {sourceLabel(item.source)}
              </p>
            </div>
            <DetailRow label="Estado" value={item.status} />
            <CompleteButton
              key={item.id}
              item={item}
              onComplete={onComplete}
            />
            <DetailRow label="Fecha y hora" value={formatFullWhen(item)} />
            <DetailRow label="Prioridad" value={priorityLabel(item.priority)} />

            {item.type === "reunion" ? (
              <>
                <DetailRow
                  label="Asistentes"
                  value={item.attendees.join(", ") || "Sin asistentes"}
                />
                <DetailRow
                  label="Nota en Notion"
                  value={item.hasNotionNote ? "Sí, tiene nota" : "No tiene nota"}
                />
              </>
            ) : null}

            {item.type === "ticket" ? (
              <>
                <DetailRow
                  label="Prioridad del ticket"
                  value={priorityLabel(item.priority)}
                />
                <DetailRow label="Estado del ticket" value={item.status} />
                <DetailRow
                  label="Fecha del ticket"
                  value={
                    item.dueDate
                      ? formatFullWhen({ ...item, time: null, date: item.dueDate })
                      : "Sin fecha"
                  }
                />
              </>
            ) : null}

            {item.type === "nota" ? (
              <>
                <DetailRow label="Página de origen" value={item.originPage} />
                <DetailRow
                  label="Vínculos"
                  value={
                    [
                      item.linkedTicketId ? `Ticket ${item.linkedTicketId}` : null,
                      item.linkedMeetingId
                        ? `Reunión ${item.linkedMeetingId}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Sin vínculo a ticket o reunión"
                  }
                />
              </>
            ) : null}

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                Enlace original
              </p>
              <p className="mt-1 break-all text-sm text-stone-800">
                {item.originalUrl}
              </p>
              <a
                href={item.originalUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex h-11 items-center justify-center rounded-lg bg-stone-900 px-4 text-sm font-medium text-white hover:bg-stone-700"
              >
                Abrir original
              </a>
            </div>
          </div>
        ) : null}
      </aside>
    </>
  );
}
