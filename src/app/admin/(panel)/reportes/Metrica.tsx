export function Metrica({ label, valor, delta, principal }: {
  label: string; valor: string | number; delta?: number | null; principal?: boolean;
}) {
  return (
    <div className={`min-w-0 p-4 sm:p-6 ${principal ? "bg-[#103639] text-white" : "bg-white text-ink"}`}>
      <p className="text-sm font-medium">{label}</p>
      <p className="mt-2 text-[clamp(1.1rem,1.9vw,1.8rem)] font-bold tracking-tight [overflow-wrap:anywhere]">{valor}</p>
      {delta != null && <p className={`mt-1 text-xs font-semibold ${principal ? "text-[#9ee5e7]" : "text-[#25656b]"}`}>
        {delta > 0 ? "+" : ""}{delta.toLocaleString("es-CO")} %
      </p>}
    </div>
  );
}
