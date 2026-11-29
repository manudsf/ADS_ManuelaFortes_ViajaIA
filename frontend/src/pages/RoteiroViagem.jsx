import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import CampoData from "../components/CampoData.jsx";
import Icone from "../components/roteiro/Icone.jsx";
import ResumoRoteiro from "../components/roteiro/ResumoRoteiro.jsx";
import SeletorDias from "../components/roteiro/SeletorDias.jsx";
import DiaRoteiro from "../components/roteiro/DiaRoteiro.jsx";
import EstadoVazio from "../components/roteiro/EstadoVazio.jsx";
import EsqueletoRoteiro from "../components/roteiro/EsqueletoRoteiro.jsx";
import { BOTAO_CONTORNO, FOCO, ICONE_BOTAO } from "../components/roteiro/estilos.js";
import { formatarDataBR, paraIso } from "../utils/data.js";
import {
  linkBookingHospedagem,
  linkGoogleFlights,
  linkMapsDoDia,
  linkMapsHospedagem,
  periodoPorExtenso,
} from "../utils/roteiro.js";

const plural = (n, singular, pluralTexto) => `${n} ${n === 1 ? singular : pluralTexto}`;

export default function RoteiroViagem() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const reduzirMovimento = useReducedMotion();
  const [parametros, setParametros] = useSearchParams();
  const painelRef = useRef(null);
  const [viagem, setViagem] = useState(null);
  const [roteiro, setRoteiro] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [gerando, setGerando] = useState(false);
  const [gerandoPdf, setGerandoPdf] = useState(false);
  const [erro, setErro] = useState("");
  const [datas, setDatas] = useState({ dataInicio: "", dataFim: "" });
  const [ajustes, setAjustes] = useState("");
  const [mostrarAjustes, setMostrarAjustes] = useState(false);

  useEffect(() => {
    let ativo = true;

    Promise.all([
      api.buscarViagem(id),
      api.buscarRoteiro(id).catch((err) => {
        if (err.status === 404) return null;
        throw err;
      }),
    ])
      .then(([v, r]) => {
        if (!ativo) return;
        setViagem(v);
        setRoteiro(r);
      })
      .catch((err) => {
        if (ativo) setErro(err.message);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [id]);

  const souAdmin = viagem?.participantes.some((p) => p.usuarioId === usuario?.id && p.papel === "ADMIN");
  const precisaDatas = !viagem?.dataInicio || !viagem?.dataFim;
  const temDestino = Boolean(viagem?.destinoFinalId);

  async function gerar({ comAjustes = false } = {}) {
    setErro("");

    const corpo = {};

    // Datas são opcionais. Se a pessoa preencher uma, precisa preencher as duas.
    if (precisaDatas && (datas.dataInicio || datas.dataFim)) {
      const dataInicio = paraIso(datas.dataInicio);
      const dataFim = paraIso(datas.dataFim);

      if (!dataInicio || !dataFim) {
        setErro("Informe as duas datas no formato dd/mm/aaaa, por exemplo 20/12/2026.");
        return;
      }
      if (dataFim < dataInicio) {
        setErro("A data de volta não pode ser antes da data de ida.");
        return;
      }
      corpo.dataInicio = dataInicio;
      corpo.dataFim = dataFim;
    }

    if (comAjustes && ajustes.trim()) {
      corpo.ajustes = ajustes.trim();
    }

    setGerando(true);
    try {
      const novo = await api.gerarRoteiro(id, corpo);
      setRoteiro(novo);
      setViagem(await api.buscarViagem(id));
      setAjustes("");
      setMostrarAjustes(false);
      setParametros({}, { replace: true });
    } catch (err) {
      setErro(err.message);
    } finally {
      setGerando(false);
    }
  }

  // Dados que vários trechos da tela usam (títulos, links, datas).
  const destinoTexto = roteiro?.destino ?? viagem?.nome ?? "";
  const dataInicioIso = (roteiro?.resumo?.dataInicio ?? viagem?.dataInicio)?.toString().slice(0, 10) ?? null;
  const dataFimIso = (roteiro?.resumo?.dataFim ?? viagem?.dataFim)?.toString().slice(0, 10) ?? null;
  const pessoas = viagem?.participantes.filter((p) => p.statusConvite === "ACEITO").length ?? 0;
  const hospedagem = roteiro?.resumo?.hospedagem;

  async function baixarPdf() {
    if (!roteiro) return;

    setGerandoPdf(true);
    setErro("");

    const destino = roteiro.destino ?? viagem?.nome ?? "viagem";
    const nomeArquivo =
      `roteiro-${destino}`
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/\s+/g, "-")
        .toLowerCase() + ".pdf";

    try {
      // O gerador de PDF é pesado, então só é carregado quando a pessoa pede o arquivo.
      const [{ pdf }, { default: RoteiroPdf }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("../pdf/RoteiroPdf.jsx"),
      ]);

      const blob = await pdf(
        <RoteiroPdf
          destino={destino}
          periodo={
            dataInicioIso && dataFimIso
              ? `${formatarDataBR(dataInicioIso)} até ${formatarDataBR(dataFimIso)}`
              : "Datas a definir"
          }
          pessoas={pessoas}
          resumo={roteiro.resumo}
          dias={roteiro.dias}
          linkMapsHospedagem={hospedagem?.nome ? linkMapsHospedagem(hospedagem, destino) : null}
          linkBooking={
            hospedagem?.nome
              ? linkBookingHospedagem(hospedagem, destino, dataInicioIso, dataFimIso, pessoas)
              : null
          }
          linkDia={(dia) => linkMapsDoDia(dia, destino)}
        />
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = nomeArquivo;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error("Erro ao gerar PDF:", err);
      setErro("Não foi possível gerar o PDF. Tente novamente.");
    } finally {
      setGerandoPdf(false);
    }
  }

  // O dia aberto fica na URL (?dia=2), então recarregar ou compartilhar o link mantém o dia.
  const dias = roteiro?.dias ?? [];
  const indice = Math.max(
    0,
    dias.findIndex((d) => String(d.dia) === parametros.get("dia"))
  );
  const diaAtual = dias[indice];

  function irParaDia(novoIndice, { rolar = false } = {}) {
    const alvo = dias[novoIndice];
    if (!alvo) return;

    setParametros({ dia: String(alvo.dia) }, { replace: true });

    // Ao usar "próximo dia" lá embaixo, volta para o começo do dia novo.
    if (rolar) {
      requestAnimationFrame(() =>
        painelRef.current?.scrollIntoView({ block: "start", behavior: reduzirMovimento ? "auto" : "smooth" })
      );
    }
  }

  const mostrarRoteiro = roteiro && !gerando && !carregando;
  const periodoTexto = periodoPorExtenso(dataInicioIso, dataFimIso) || "Datas a definir";

  return (
    <main className="min-h-screen bg-bg px-6 py-10 [font-variant-numeric:lining-nums] md:px-10 md:py-14">
      <div className="mx-auto max-w-5xl">
        <Link to={`/viagens/${id}`} className={`inline-flex items-center gap-1 text-sm font-bold text-muted transition hover:text-accent ${FOCO}`}>
          <Icone nome="esquerda" className="h-4 w-4" />
          Voltar para a viagem
        </Link>

        <header className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
          <div className="min-w-0">
            <h1 className="font-display text-6xl font-semibold leading-[0.95] text-balance text-ink md:text-8xl">
              {destinoTexto || "Roteiro"}
            </h1>
            <p className="mt-5 text-lg font-medium text-ink">{periodoTexto}</p>
            {roteiro && (
              <p className="text-muted">
                {plural(dias.length, "dia", "dias")} para {plural(pessoas, "pessoa", "pessoas")}
              </p>
            )}
          </div>

          {mostrarRoteiro && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={baixarPdf}
                disabled={gerandoPdf}
                className={`inline-flex items-center gap-2 rounded-full bg-turq px-5 py-2.5 font-bold text-on-accent transition hover:brightness-110 disabled:opacity-60 ${FOCO}`}
              >
                <Icone nome="baixar" className="h-5 w-5" />
                {gerandoPdf ? "Gerando PDF..." : "Baixar em PDF"}
              </button>
              <a
                href={linkGoogleFlights(destinoTexto, dataInicioIso, dataFimIso)}
                target="_blank"
                rel="noopener noreferrer"
                className={`${BOTAO_CONTORNO} py-2.5 text-base`}
              >
                <Icone nome="aviao" className={`h-5 w-5 ${ICONE_BOTAO}`} />
                Buscar voos
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
              {souAdmin && (
                <button
                  type="button"
                  onClick={() => setMostrarAjustes((v) => !v)}
                  aria-expanded={mostrarAjustes}
                  aria-controls="painel-ajustes"
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-bold text-muted transition hover:bg-panel hover:text-ink ${FOCO}`}
                >
                  <Icone nome="refazer" className="h-5 w-5" />
                  Refazer roteiro
                </button>
              )}
            </div>
          )}
        </header>

        {erro && (
          <p role="alert" className="mt-6 font-medium text-accent">
            {erro}
          </p>
        )}

        {mostrarRoteiro && souAdmin && mostrarAjustes && (
          <section id="painel-ajustes" className="mt-8 rounded-3xl bg-panel p-6 md:p-8">
            <h2 className="font-display text-3xl font-semibold text-ink">O que o grupo gostaria de mudar?</h2>
            <p className="mt-2 max-w-[60ch] text-muted">
              Escreva com as suas palavras. Pode incluir datas, como "ir de 10 a 15 de janeiro", menos passeios pagos
              ou mais tempo na praia.
            </p>
            <label htmlFor="ajustes" className="sr-only">
              Ajustes para o roteiro
            </label>
            <textarea
              id="ajustes"
              value={ajustes}
              onChange={(e) => setAjustes(e.target.value)}
              rows={4}
              maxLength={1000}
              placeholder="Ex.: queremos ir de 10 a 15 de janeiro e menos passeios de barco"
              className="mt-4 w-full rounded-2xl border border-line bg-card px-4 py-3 text-ink placeholder:text-muted"
            />
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => gerar({ comAjustes: true })}
                disabled={!ajustes.trim()}
                className={`rounded-full bg-accent px-6 py-2.5 font-bold text-on-accent disabled:opacity-60 ${FOCO}`}
              >
                Refazer com esses ajustes
              </button>
              <button
                type="button"
                onClick={() => gerar()}
                className={`rounded-full border border-line px-6 py-2.5 font-medium text-ink ${FOCO}`}
              >
                Refazer sem ajustes
              </button>
            </div>
          </section>
        )}

        {carregando && <EsqueletoRoteiro titulo="Carregando o roteiro" />}

        {!carregando && gerando && (
          <EsqueletoRoteiro
            titulo={roteiro ? "Refazendo o roteiro" : "Montando o roteiro"}
            detalhe="Costuma levar alguns segundos. Não feche esta página."
          />
        )}

        {!carregando && !gerando && !temDestino && !roteiro && (
          <EstadoVazio
            icone="mapa"
            titulo="Falta escolher o destino"
            texto="O roteiro é montado para o lugar escolhido pelo grupo. Assim que houver um destino definido, dá para gerar o roteiro."
          >
            <Link
              to={`/viagens/${id}/destinos`}
              className={`inline-block rounded-full bg-accent px-6 py-3 font-bold text-on-accent ${FOCO}`}
            >
              Ir para a votação
            </Link>
          </EstadoVazio>
        )}

        {!carregando && !gerando && temDestino && !roteiro && !souAdmin && (
          <EstadoVazio
            icone="mapa"
            titulo="O roteiro ainda não saiu"
            texto="O admin do grupo vai montar o roteiro dia a dia. Você vai ver aqui assim que estiver pronto."
          />
        )}

        {!carregando && !gerando && temDestino && !roteiro && souAdmin && (
          <section className="mt-12 grid gap-10 rounded-3xl bg-panel p-6 md:grid-cols-[1fr_1.1fr] md:p-12">
            <div>
              <h2 className="font-display text-4xl font-semibold leading-tight text-ink">Hora de montar o roteiro</h2>
              <p className="mt-3 max-w-[44ch] leading-relaxed text-muted">
                A IA usa o que cada pessoa contou e o menor orçamento informado para montar cada dia, com hospedagem,
                restaurantes e valores estimados.
              </p>
            </div>

            <div>
              {precisaDatas && (
                <>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <CampoData
                      label="Ida (opcional)"
                      value={datas.dataInicio}
                      onChange={(v) => setDatas((d) => ({ ...d, dataInicio: v }))}
                    />
                    <CampoData
                      label="Volta (opcional)"
                      value={datas.dataFim}
                      onChange={(v) => setDatas((d) => ({ ...d, dataFim: v }))}
                    />
                  </div>
                  <p className="mt-3 text-sm text-muted">
                    Se deixar as datas em branco, a IA escolhe o período pelo que o grupo contou nas conversas.
                  </p>
                </>
              )}

              <button
                type="button"
                onClick={() => gerar()}
                className={`mt-8 rounded-full bg-accent px-7 py-3 font-bold text-on-accent shadow-lg shadow-accent/30 transition hover:brightness-105 ${FOCO}`}
              >
                Montar roteiro com a IA
              </button>
            </div>
          </section>
        )}

        {mostrarRoteiro && roteiro.resumo && (
          <ResumoRoteiro
            resumo={roteiro.resumo}
            linkMaps={hospedagem?.nome ? linkMapsHospedagem(hospedagem, destinoTexto) : null}
            linkBooking={
              hospedagem?.nome
                ? linkBookingHospedagem(hospedagem, destinoTexto, dataInicioIso, dataFimIso, pessoas)
                : null
            }
          />
        )}

        {mostrarRoteiro && dias.length === 0 && (
          <EstadoVazio
            icone="mapa"
            titulo="Este roteiro veio sem dias"
            texto="Algo saiu errado na montagem. Peça ao admin para refazer o roteiro."
          />
        )}

        {mostrarRoteiro && diaAtual && (
          <>
            <div className="sticky top-0 z-20 -mx-6 mt-10 bg-bg/90 px-6 py-3 backdrop-blur md:-mx-10 md:px-10">
              <div className="mx-auto max-w-5xl">
                <SeletorDias dias={dias} selecionado={indice} onSelecionar={(i) => irParaDia(i)} />
              </div>
            </div>

            <div ref={painelRef} className="mt-8 scroll-mt-24">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={diaAtual.dia}
                  id="painel-dia"
                  role="tabpanel"
                  aria-labelledby={`aba-dia-${diaAtual.dia}`}
                  initial={reduzirMovimento ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduzirMovimento ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                >
                  <DiaRoteiro
                    dia={diaAtual}
                    destino={destinoTexto}
                    anterior={dias[indice - 1] ?? null}
                    proximo={dias[indice + 1] ?? null}
                    onIr={(delta) => irParaDia(indice + delta, { rolar: true })}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
