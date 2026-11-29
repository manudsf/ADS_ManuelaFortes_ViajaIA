// Mostra o formato do que vem aí enquanto o roteiro carrega ou é montado pela IA.
export default function EsqueletoRoteiro({ titulo, detalhe }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="mt-12">
      <p className="font-display text-3xl font-semibold text-ink">{titulo}</p>
      {detalhe && <p className="mt-1 text-muted">{detalhe}</p>}

      <div aria-hidden="true" className="mt-8 animate-pulse space-y-8 motion-reduce:animate-none">
        <div className="h-48 rounded-3xl bg-panel" />
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-16 w-24 shrink-0 rounded-2xl bg-panel" />
          ))}
        </div>
        <div className="ml-5 space-y-8 border-l border-line pl-9">
          {[1, 2, 3].map((n) => (
            <div key={n} className="space-y-3">
              <div className="h-5 w-1/3 rounded-full bg-panel" />
              <div className="h-4 w-4/5 rounded-full bg-panel" />
              <div className="h-4 w-3/5 rounded-full bg-panel" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
