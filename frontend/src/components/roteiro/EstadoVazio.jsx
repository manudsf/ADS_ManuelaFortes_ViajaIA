import Icone from "./Icone.jsx";

// Tela de "ainda não dá": explica o que falta e, quando existe, oferece o próximo passo.
export default function EstadoVazio({ icone, titulo, texto, children }) {
  return (
    <section className="mt-12 rounded-3xl bg-panel px-6 py-12 md:px-12 md:py-16">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-card text-turq">
        <Icone nome={icone} className="h-6 w-6" />
      </div>
      <h2 className="mt-6 font-display text-4xl font-semibold leading-tight text-ink">{titulo}</h2>
      <p className="mt-3 max-w-[52ch] leading-relaxed text-muted">{texto}</p>
      {children && <div className="mt-8">{children}</div>}
    </section>
  );
}
