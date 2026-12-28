import { AppNav } from "@/components/AppNav";

type HeaderProps = {
  todayLabel: string;
  onRefresh: () => void;
};

export function Header({ todayLabel, onRefresh }: HeaderProps) {
  return (
    <header className="flex flex-col gap-4">
      <AppNav current="pendientes" />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-stone-500">
            Inbox unificado
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-stone-900">
            Pendientes
          </h1>
          <p className="mt-1 text-base text-stone-600">{todayLabel}</p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex h-11 items-center justify-center rounded-lg bg-stone-900 px-4 text-sm font-medium text-white transition hover:bg-stone-700"
        >
          Actualizar
        </button>
      </div>
    </header>
  );
}
