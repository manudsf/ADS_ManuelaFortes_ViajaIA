import Icone from "./Icone.jsx";
import { BOTAO_CONTORNO, FOCO, ICONE_BOTAO } from "./estilos.js";
import {
  diaDaSemana,
  dataPorExtenso,
  linkMapsDoDia,
  linkMapsItem,
  moedaCurta,
  precoCurto,
} from "../../utils/roteiro.js";

const PERIODOS = [
  { chave: "MANHA", rotulo: "Manhã", icone: "manha" },
  { chave: "TARDE", rotulo: "Tarde", icone: "tarde" },
  { chave: "NOITE", rotulo: "Noite", icone: "noite" },
];

// O tipo é dito pelo ícone, pelo texto e pela cor, nunca só pela cor.
const TIPOS = {
  HOSPEDAGEM: { rotulo: "Hospedagem", icone: "cama", fundo: "bg-ink/10" },
  PONTO_TURISTICO: { rotulo: "Ponto turístico", icone: "templo", fundo: "bg-turq/20" },
  ATIVIDADE: { rotulo: "Atividade", icone: "bussola", fundo: "bg-gold/25" },
  RESTAURANTE: { rotulo: "Restaurante", icone: "talher", fundo: "bg-accent/20" },
};

function Item({ item, destino }) {
  const tipo = TIPOS[item.tipo] ?? TIPOS.ATIVIDADE;
  const valor = precoCurto(item.valor);

  return (
    <li className="relative">
      <span
        className={`absolute -left-14 top-0 grid h-10 w-10 place-items-center rounded-full text-ink ring-4 ring-bg ${tipo.fundo}`}
      >
        <Icone nome={tipo.icone} className="h-5 w-5" />
      </span>

      <p className="text-sm text-muted">{tipo.rotulo}</p>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h4 className="font-display text-2xl font-semibold leading-tight text-ink">{item.titulo}</h4>
        {valor && (
          <span
            className={`rounded-full px-2.5 py-0.5 text-sm font-bold tabular-nums text-ink ${
              item.valor === 0 ? "bg-turq/20" : "bg-ink/10"
            }`}
          >
            {valor}
          </span>
        )}
      </div>

      {item.descricao && (
        <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-muted">{item.descricao}</p>
      )}

      <a
        href={linkMapsItem(item, destino)}
        target="_blank"
        rel="noopener noreferrer"
        className={`mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-ink underline-offset-4 hover:underline ${FOCO}`}
      >
        <Icone nome="pin" className="h-4 w-4 text-turq" />
        Ver no mapa
        <span className="sr-only">
          : {item.titulo} (abre em nova aba)
        </span>
      </a>
    </li>
  );
}

function Linha({ children }) {
  return <ul className="ml-5 space-y-8 border-l border-line pl-9">{children}</ul>;
}

function BotaoDia({ dia, sentido, onClick }) {
  const anterior = sentido === "anterior";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex items-center gap-3 rounded-2xl px-3 py-2 transition hover:bg-panel ${FOCO} ${
        anterior ? "" : "flex-row-reverse text-right"
      }`}
    >
      <Icone nome={anterior ? "esquerda" : "direita"} className="h-5 w-5 text-turq" />
      <span>
        <span className="block text-xs text-muted">{anterior ? "Dia anterior" : "Próximo dia"}</span>
        <span className="block font-bold text-ink">Dia {dia.dia}</span>
      </span>
    </button>
  );
}

export default function DiaRoteiro({ dia, destino, anterior, proximo, onIr }) {
  const temPeriodo = dia.itens.some((i) => i.periodo);
  const semana = diaDaSemana(dia.data);

  return (
    <article>
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h2 className="font-display text-5xl font-semibold leading-none text-ink md:text-6xl">Dia {dia.dia}</h2>
          {dia.data && (
            <p className="mt-3 text-lg text-muted">
              {semana ? `${semana[0].toUpperCase()}${semana.slice(1)}, ` : ""}
              {dataPorExtenso(dia.data)}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          {dia.totalDia > 0 && (
            <p className="text-sm text-muted">
              <span className="text-base font-bold tabular-nums text-ink">{moedaCurta(dia.totalDia)}</span> estimados
              no dia
            </p>
          )}
          {dia.itens.length > 0 && (
            <a href={linkMapsDoDia(dia, destino)} target="_blank" rel="noopener noreferrer" className={BOTAO_CONTORNO}>
              <Icone nome="mapa" className={`h-4 w-4 ${ICONE_BOTAO}`} />
              Abrir o dia no Google Maps
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          )}
        </div>
      </header>

      <div className="mt-10">
        {temPeriodo ? (
          <div className="space-y-10">
            {PERIODOS.map((p) => {
              const itens = dia.itens.filter((i) => i.periodo === p.chave);

              return (
                <section key={p.chave} className="grid gap-5 md:grid-cols-[8.5rem_1fr] md:gap-8">
                  <h3 className="flex items-center gap-2 self-start font-display text-2xl font-semibold text-ink md:sticky md:top-28">
                    <Icone nome={p.icone} className="h-6 w-6 text-turq" />
                    {p.rotulo}
                  </h3>

                  {itens.length === 0 ? (
                    <p className="ml-5 border-l border-dashed border-line pl-9 text-muted">Período livre.</p>
                  ) : (
                    <Linha>
                      {itens.map((item) => (
                        <Item key={item.id} item={item} destino={destino} />
                      ))}
                    </Linha>
                  )}
                </section>
              );
            })}
          </div>
        ) : dia.itens.length > 0 ? (
          <Linha>
            {dia.itens.map((item) => (
              <Item key={item.id} item={item} destino={destino} />
            ))}
          </Linha>
        ) : (
          <p className="text-muted">Dia livre, sem nada planejado.</p>
        )}
      </div>

      {(anterior || proximo) && (
        <nav
          aria-label="Navegar entre os dias"
          className="mt-14 flex items-center justify-between gap-4 border-t border-line pt-6"
        >
          {anterior ? <BotaoDia dia={anterior} sentido="anterior" onClick={() => onIr(-1)} /> : <span />}
          {proximo ? <BotaoDia dia={proximo} sentido="proximo" onClick={() => onIr(1)} /> : <span />}
        </nav>
      )}
    </article>
  );
}
