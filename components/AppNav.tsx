import Link from "next/link";

type AppNavProps = {
  current: "pendientes" | "cuentas";
};

export function AppNav({ current }: AppNavProps) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Secciones">
      <Link
        href="/"
        className={`rounded-full px-3 py-2 text-sm font-medium transition ${
          current === "pendientes"
            ? "bg-stone-900 text-white"
            : "border border-stone-200 bg-white text-stone-700 hover:border-stone-400"
        }`}
      >
        Pendientes
      </Link>
      <Link
        href="/cuentas"
        className={`rounded-full px-3 py-2 text-sm font-medium transition ${
          current === "cuentas"
            ? "bg-stone-900 text-white"
            : "border border-stone-200 bg-white text-stone-700 hover:border-stone-400"
        }`}
      >
        Cuentas
      </Link>
    </nav>
  );
}
