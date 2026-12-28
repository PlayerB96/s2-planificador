import {
  formatFullWhen,
  priorityLabel,
  sourceLabel,
  typeLabel,
} from "@/lib/pending";
import type { PendingItem } from "@/types/pending";

type DetailPanelProps = {
  item: PendingItem | null;
  onClose: () => void;
};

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

export function DetailPanel({ item, onClose }: DetailPanelProps) {
  if (!item) {
    return (
      <aside className="hidden rounded-xl border border-stone-200 bg-white p-5 text-sm text-stone-600 lg:block">
        Pulsa un pendiente para ver el detalle.
      </aside>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-label="Cerrar detalle"
        className="fixed inset-0 z-40 bg-stone-900/40 lg:hidden"
        onClick={onClose}
      />
      <aside className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-2xl border border-stone-200 bg-white p-5 shadow-xl lg:static lg:z-auto lg:max-h-none lg:rounded-xl lg:shadow-none">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
              {typeLabel(item.type)}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-stone-900">{item.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-700 lg:hidden"
          >
            Cerrar
          </button>
        </div>

        <div className="grid gap-4">
          <DetailRow label="Descripción" value={item.description} />
          <DetailRow label="Fuente" value={sourceLabel(item.source)} />
          <DetailRow label="Estado" value={item.status} />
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
              <DetailRow label="Prioridad del ticket" value={priorityLabel(item.priority)} />
              <DetailRow label="Estado del ticket" value={item.status} />
              <DetailRow
                label="Fecha del ticket"
                value={item.dueDate ? formatFullWhen({ ...item, time: null, date: item.dueDate }) : "Sin fecha"}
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
                    item.linkedMeetingId ? `Reunión ${item.linkedMeetingId}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "Sin vínculo a ticket o reunión"
                }
              />
            </>
          ) : null}

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
              Enlace de ejemplo
            </p>
            <p className="mt-1 break-all text-sm text-stone-800">{item.originalUrl}</p>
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
      </aside>
    </>
  );
}
