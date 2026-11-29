import Icone from "./Icone.jsx";
import { BOTAO_CONTORNO, ICONE_BOTAO } from "./estilos.js";
import { moedaCurta } from "../../utils/roteiro.js";

// O que o grupo mais quer saber logo de cara: cabe no orçamento? E onde vamos ficar?
export default function ResumoRoteiro({ resumo, linkMaps, linkBooking }) {
  const hospedagem = resumo.hospedagem;
  const custo = resumo.custoEstimadoPorPessoa;
  const orcamento = resumo.orcamentoPorPessoa;

  const temComparacao = typeof custo === "number" && typeof orcamento === "number" && orcamento > 0;
  const folga = temComparacao ? orcamento - custo : null;
  const estourou = folga !== null && folga < 0;
  const porcentagem = temComparacao ? Math.min(100, Math.round((custo / orcamento) * 100)) : 0;

  let veredito = "Custo estimado por pessoa";
  if (temComparacao) {
    veredito = estourou
      ? `Passa ${moedaCurta(-folga)} do orçamento por pessoa`
      : `Cabe no orçamento, com ${moedaCurta(folga)} de folga por pessoa`;
  }

  return (
    <section className="mt-10 grid gap-x-10 gap-y-8 rounded-3xl bg-panel p-6 md:grid-cols-[1fr_1.15fr] md:p-10">
      <div className="flex flex-col justify-between gap-8">
        <h2 className="font-display text-3xl font-semibold leading-tight text-balance text-ink md:text-4xl">
          {veredito}
        </h2>

        {temComparacao ? (
          <div>
            <div
              role="img"
              aria-label={`O custo estimado equivale a ${porcentagem}% do orçamento do grupo`}
              className="h-3 overflow-hidden rounded-full bg-ink/10"
            >
              <div
                className={`h-full rounded-full ${estourou ? "bg-accent" : "bg-turq"}`}
                style={{ width: `${porcentagem}%` }}
              />
            </div>
            <dl className="mt-3 flex justify-between gap-4 text-sm">
              <div>
                <dt className="text-muted">Estimado</dt>
                <dd className="text-lg font-bold tabular-nums text-ink">{moedaCurta(custo)}</dd>
              </div>
              <div className="text-right">
                <dt className="text-muted">Orçamento do grupo</dt>
                <dd className="text-lg font-bold tabular-nums text-ink">{moedaCurta(orcamento)}</dd>
              </div>
            </dl>
          </div>
        ) : (
          <p className="font-display text-5xl font-semibold text-ink [font-variant-numeric:lining-nums]">
            {moedaCurta(custo) ?? "Sem estimativa"}
          </p>
        )}
      </div>

      <div className="md:border-l md:border-ink/10 md:pl-10">
        <h2 className="flex items-center gap-2 text-base font-bold text-ink">
          <Icone nome="cama" className="h-5 w-5 text-turq" />
          Onde ficar
        </h2>

        {hospedagem?.nome ? (
          <>
            <p className="mt-3 font-display text-3xl font-semibold leading-tight text-ink">{hospedagem.nome}</p>
            <p className="mt-1 text-muted">{[hospedagem.bairro, hospedagem.tipo].filter(Boolean).join(", ")}</p>

            {typeof hospedagem.precoDiaria === "number" && (
              <p className="mt-3 text-ink">
                <span className="font-bold tabular-nums">{moedaCurta(hospedagem.precoDiaria)}</span>{" "}
                <span className="text-muted">por noite para o grupo</span>
              </p>
            )}

            {hospedagem.motivo && (
              <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-muted">{hospedagem.motivo}</p>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <a href={linkMaps} target="_blank" rel="noopener noreferrer" className={BOTAO_CONTORNO}>
                <Icone nome="pin" className={`h-4 w-4 ${ICONE_BOTAO}`} />
                Ver no Google Maps
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
              <a href={linkBooking} target="_blank" rel="noopener noreferrer" className={BOTAO_CONTORNO}>
                Buscar no Booking
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            </div>
          </>
        ) : (
          <p className="mt-3 text-muted">A IA ainda não sugeriu uma hospedagem para este roteiro.</p>
        )}
      </div>

      <div className="space-y-2 border-t border-ink/10 pt-5 text-sm md:col-span-2">
        {resumo.datasDefinidasPelaIA && (
          <p className="text-muted">
            As datas foram sugeridas pela IA com base nas conversas.
            {resumo.pedidoAjuste ? ` Último ajuste pedido: "${resumo.pedidoAjuste}".` : ""}
          </p>
        )}
        {resumo.observacoes && <p className="max-w-[80ch] leading-relaxed text-ink/80">{resumo.observacoes}</p>}
        <p className="flex items-start gap-2 text-muted">
          <Icone nome="info" className="mt-0.5 h-4 w-4 shrink-0" />
          Valores aproximados, estimados pela IA. Confirme antes de reservar.
        </p>
      </div>
    </section>
  );
}
