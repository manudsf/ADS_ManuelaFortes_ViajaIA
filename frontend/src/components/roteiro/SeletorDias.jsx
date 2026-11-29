import { useEffect, useRef } from "react";
import { FOCO } from "./estilos.js";
import { dataCurta, dataPorExtenso, moedaCurta } from "../../utils/roteiro.js";

// Faixa com todos os dias da viagem. Cada dia mostra uma barrinha com o custo dele
// em relação ao dia mais caro, então dá para ver onde o dinheiro vai sem abrir nada.
export default function SeletorDias({ dias, selecionado, onSelecionar }) {
  const abas = useRef([]);
  const maior = Math.max(0, ...dias.map((d) => d.totalDia || 0));

  // Mantém o dia escolhido à vista quando a faixa rola na horizontal (celular).
  useEffect(() => {
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    abas.current[selecionado]?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: reduzir ? "auto" : "smooth",
    });
  }, [selecionado]);

  function aoTeclar(e, indice) {
    let novo = null;
    if (e.key === "ArrowRight") novo = (indice + 1) % dias.length;
    else if (e.key === "ArrowLeft") novo = (indice - 1 + dias.length) % dias.length;
    else if (e.key === "Home") novo = 0;
    else if (e.key === "End") novo = dias.length - 1;

    if (novo === null) return;
    e.preventDefault();
    onSelecionar(novo);
    abas.current[novo]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label="Dias da viagem"
      className="flex snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {dias.map((dia, i) => {
        const ativo = i === selecionado;
        const largura = maior > 0 && dia.totalDia > 0 ? Math.max(10, Math.round((dia.totalDia / maior) * 100)) : 0;
        const descricao = [
          `Dia ${dia.dia}`,
          dia.data ? dataPorExtenso(dia.data) : null,
          dia.totalDia > 0 ? `${moedaCurta(dia.totalDia)} estimados` : null,
        ]
          .filter(Boolean)
          .join(", ");

        return (
          <button
            key={dia.dia}
            ref={(el) => {
              abas.current[i] = el;
            }}
            id={`aba-dia-${dia.dia}`}
            role="tab"
            type="button"
            aria-selected={ativo}
            aria-controls="painel-dia"
            aria-label={descricao}
            tabIndex={ativo ? 0 : -1}
            onClick={() => onSelecionar(i)}
            onKeyDown={(e) => aoTeclar(e, i)}
            className={`min-w-[5.75rem] shrink-0 snap-start rounded-2xl px-4 py-3 text-left transition-colors ${FOCO} ${
              ativo ? "bg-ink text-bg" : "bg-card/70 text-ink hover:bg-card"
            }`}
          >
            <span className="block text-sm font-bold">Dia {dia.dia}</span>
            <span className={`block text-xs ${ativo ? "text-bg/70" : "text-muted"}`}>
              {dia.data ? dataCurta(dia.data) : " "}
            </span>
            <span aria-hidden="true" className={`mt-2 block h-1 w-full rounded-full ${ativo ? "bg-bg/20" : "bg-line"}`}>
              <span
                className={`block h-full rounded-full ${ativo ? "bg-gold" : "bg-turq"}`}
                style={{ width: `${largura}%` }}
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}
