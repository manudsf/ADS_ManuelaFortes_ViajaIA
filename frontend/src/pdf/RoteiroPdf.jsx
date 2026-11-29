import { Document, Font, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { formatarDataBR } from "../utils/data.js";

// A hifenização padrão do react-pdf é feita para inglês e quebraria palavras em português.
Font.registerHyphenationCallback((palavra) => [palavra]);

const COR = {
  ink: "#13324a",
  muted: "#3d5a6c",
  turq: "#1b8a8c",
  accent: "#e4735a",
  line: "#e6d6ad",
  card: "#fdf8ea",
};

const PERIODOS = [
  { chave: "MANHA", rotulo: "Manhã" },
  { chave: "TARDE", rotulo: "Tarde" },
  { chave: "NOITE", rotulo: "Noite" },
];

const ROTULO_TIPO = {
  HOSPEDAGEM: "Hospedagem",
  PONTO_TURISTICO: "Ponto turístico",
  ATIVIDADE: "Atividade",
  RESTAURANTE: "Restaurante",
};

const moeda = (valor) =>
  typeof valor === "number" ? valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : null;

const preco = (valor) => (valor === 0 ? "Grátis" : moeda(valor));

// A fonte padrão do PDF (Helvetica) só tem caracteres latinos. Remove emojis e símbolos
// que ela não tem, para não saírem quebrados no papel.
function limpar(texto) {
  return String(texto ?? "")
    .replace(/[^\u0020-\u007E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u20AC\n]/g, "")
    .replace(/ {2,}/g, " ")
    .trim();
}

const s = StyleSheet.create({
  pagina: {
    paddingTop: 44,
    paddingHorizontal: 40,
    paddingBottom: 64,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: COR.ink,
  },

  sobretitulo: { fontSize: 9, fontFamily: "Helvetica-Bold", letterSpacing: 2, color: COR.turq, textTransform: "uppercase" },
  titulo: { marginTop: 6, fontSize: 34, fontFamily: "Helvetica-Bold", color: COR.ink },
  subtitulo: { marginTop: 6, fontSize: 12, color: COR.muted },
  linhaCapa: { marginTop: 18, height: 3, width: 56, backgroundColor: COR.accent },

  grade: { marginTop: 26, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  bloco: {
    width: "48.5%",
    marginBottom: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COR.line,
    borderRadius: 10,
    backgroundColor: COR.card,
  },
  blocoRotulo: { fontSize: 8, fontFamily: "Helvetica-Bold", letterSpacing: 1.4, color: COR.muted, textTransform: "uppercase" },
  blocoValor: { marginTop: 6, fontSize: 15, fontFamily: "Helvetica-Bold", color: COR.ink },
  blocoDetalhe: { marginTop: 3, fontSize: 9, color: COR.muted },

  destaque: {
    marginTop: 6,
    padding: 18,
    borderWidth: 1,
    borderColor: COR.turq,
    borderRadius: 10,
  },
  destaqueValor: { marginTop: 6, fontSize: 28, fontFamily: "Helvetica-Bold", color: COR.ink },
  texto: { marginTop: 10, fontSize: 10, lineHeight: 1.45, color: COR.muted },
  aviso: { marginTop: 12, fontSize: 8.5, color: COR.muted },

  links: { marginTop: 14, flexDirection: "row", flexWrap: "wrap" },
  link: { marginRight: 16, fontSize: 9.5, fontFamily: "Helvetica-Bold", color: COR.turq, textDecoration: "none" },

  diaTopo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COR.line,
  },
  diaTitulo: { flexDirection: "row", alignItems: "flex-end" },
  diaNumero: { marginRight: 14, fontSize: 44, lineHeight: 1, fontFamily: "Helvetica-Bold", color: COR.accent },
  diaRotulo: { fontSize: 9, fontFamily: "Helvetica-Bold", letterSpacing: 1.6, color: COR.turq, textTransform: "uppercase" },
  diaData: { marginTop: 3, fontSize: 18, fontFamily: "Helvetica-Bold", color: COR.ink },
  diaLado: { alignItems: "flex-end" },
  diaEstimativa: { fontSize: 9.5, color: COR.muted },
  diaEstimativaValor: { fontFamily: "Helvetica-Bold", color: COR.ink },
  diaLink: { marginTop: 5, fontSize: 9, fontFamily: "Helvetica-Bold", color: COR.turq, textDecoration: "none" },

  periodo: { marginTop: 22, marginBottom: 8, fontSize: 15, fontFamily: "Helvetica-Bold", color: COR.ink },
  diaLivre: { fontSize: 9.5, color: COR.muted },
  item: {
    marginBottom: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: COR.line,
    borderRadius: 8,
    backgroundColor: COR.card,
  },
  itemTopo: { flexDirection: "row", justifyContent: "space-between" },
  itemTipo: { fontSize: 7.5, fontFamily: "Helvetica-Bold", letterSpacing: 1.3, color: COR.muted, textTransform: "uppercase" },
  itemValor: { fontSize: 9.5, fontFamily: "Helvetica-Bold", color: COR.turq },
  itemTitulo: { marginTop: 4, fontSize: 13, fontFamily: "Helvetica-Bold", color: COR.ink },
  itemDescricao: { marginTop: 4, fontSize: 9.5, lineHeight: 1.45, color: COR.muted },

  rodape: {
    position: "absolute",
    left: 40,
    right: 40,
    bottom: 26,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COR.line,
    fontSize: 8,
    color: COR.muted,
  },
});

function Bloco({ rotulo, valor, detalhe }) {
  return (
    <View style={s.bloco} wrap={false}>
      <Text style={s.blocoRotulo}>{rotulo}</Text>
      <Text style={s.blocoValor}>{limpar(valor)}</Text>
      {detalhe ? <Text style={s.blocoDetalhe}>{limpar(detalhe)}</Text> : null}
    </View>
  );
}

function Item({ item }) {
  const valor = preco(item.valor);

  return (
    <View style={s.item} wrap={false}>
      <View style={s.itemTopo}>
        <Text style={s.itemTipo}>{ROTULO_TIPO[item.tipo] ?? ""}</Text>
        {valor ? <Text style={s.itemValor}>{valor}</Text> : null}
      </View>
      <Text style={s.itemTitulo}>{limpar(item.titulo)}</Text>
      {item.descricao ? <Text style={s.itemDescricao}>{limpar(item.descricao)}</Text> : null}
    </View>
  );
}

function Rodape({ destino, dia }) {
  return (
    <View style={s.rodape} fixed>
      <Text>
        {limpar(destino)}
        {dia ? ` · Dia ${dia}` : ""}
      </Text>
      <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
    </View>
  );
}

function PaginaDia({ dia, destino, linkDia }) {
  const temPeriodo = dia.itens.some((i) => i.periodo);

  return (
    <Page size="A4" style={s.pagina}>
      <View style={s.diaTopo}>
        <View style={s.diaTitulo}>
          <Text style={s.diaNumero}>{String(dia.dia).padStart(2, "0")}</Text>
          <View>
            <Text style={s.diaRotulo}>Dia {dia.dia}</Text>
            {dia.data ? <Text style={s.diaData}>{formatarDataBR(dia.data)}</Text> : null}
          </View>
        </View>

        <View style={s.diaLado}>
          {dia.totalDia > 0 ? (
            <Text style={s.diaEstimativa}>
              Estimativa do dia: <Text style={s.diaEstimativaValor}>{moeda(dia.totalDia)}</Text>
            </Text>
          ) : null}
          {dia.itens.length > 0 ? (
            <Link src={linkDia(dia)} style={s.diaLink}>
              Abrir o dia no Google Maps
            </Link>
          ) : null}
        </View>
      </View>

      {temPeriodo ? (
        PERIODOS.map((p) => {
          const [primeiro, ...resto] = dia.itens.filter((i) => i.periodo === p.chave);

          return (
            <View key={p.chave}>
              {/* O título fica sempre junto do primeiro item, para nunca ficar sozinho no fim da página. */}
              <View wrap={false}>
                <Text style={s.periodo}>{p.rotulo}</Text>
                {primeiro ? <Item item={primeiro} /> : <Text style={s.diaLivre}>Dia livre.</Text>}
              </View>
              {resto.map((item) => (
                <Item key={item.id} item={item} />
              ))}
            </View>
          );
        })
      ) : (
        <View style={{ marginTop: 22 }}>
          {dia.itens.map((item) => (
            <Item key={item.id} item={item} />
          ))}
        </View>
      )}

      <Rodape destino={destino} dia={dia.dia} />
    </Page>
  );
}

// Modelo de PDF do roteiro: uma capa com o resumo e uma página por dia.
// Quando um dia tem itens demais, ele continua na página seguinte sem cortar nenhum item.
export default function RoteiroPdf({ destino, periodo, pessoas, resumo, dias, linkMapsHospedagem, linkBooking, linkDia }) {
  const hospedagem = resumo?.hospedagem;

  return (
    <Document title={`Roteiro - ${limpar(destino)}`} author="ViajaIA" subject="Roteiro de viagem">
      <Page size="A4" style={s.pagina}>
        <Text style={s.sobretitulo}>Roteiro de viagem</Text>
        <Text style={s.titulo}>{limpar(destino)}</Text>
        <Text style={s.subtitulo}>
          {periodo} · {pessoas} pessoa(s)
        </Text>
        <View style={s.linhaCapa} />

        {resumo ? (
          <>
            <View style={s.grade}>
              <Bloco
                rotulo="Hospedagem"
                valor={hospedagem?.nome ?? "A definir"}
                detalhe={[hospedagem?.bairro, hospedagem?.tipo].filter(Boolean).join(" · ")}
              />
              <Bloco rotulo="Diária" valor={moeda(hospedagem?.precoDiaria) ?? "—"} detalhe="Por noite, para o grupo" />
              <Bloco rotulo="Orçamento" valor={moeda(resumo.orcamentoPorPessoa) ?? "Não informado"} detalhe="Por pessoa" />
              <Bloco
                rotulo="Datas"
                valor={resumo.dataInicio ? formatarDataBR(resumo.dataInicio) : "—"}
                detalhe={resumo.dataFim ? `até ${formatarDataBR(resumo.dataFim)}` : null}
              />
            </View>

            <View style={s.destaque} wrap={false}>
              <Text style={s.blocoRotulo}>Custo estimado por pessoa</Text>
              <Text style={s.destaqueValor}>{moeda(resumo.custoEstimadoPorPessoa) ?? "—"}</Text>
              {hospedagem?.motivo ? <Text style={s.texto}>{limpar(hospedagem.motivo)}</Text> : null}
              {resumo.observacoes ? <Text style={s.texto}>{limpar(resumo.observacoes)}</Text> : null}
              <Text style={s.aviso}>Valores aproximados, estimados pela IA. Confirme antes de reservar.</Text>
            </View>

            {hospedagem?.nome ? (
              <View style={s.links}>
                <Link src={linkMapsHospedagem} style={s.link}>
                  Ver hospedagem no Google Maps
                </Link>
                <Link src={linkBooking} style={s.link}>
                  Buscar hospedagem no Booking
                </Link>
              </View>
            ) : null}
          </>
        ) : null}

        <Rodape destino={destino} />
      </Page>

      {dias.map((dia) => (
        <PaginaDia key={dia.dia} dia={dia} destino={destino} linkDia={linkDia} />
      ))}
    </Document>
  );
}
