const MESES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];
const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const DIAS_SEMANA = [
  "domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado",
];

const LIMITE_PARADAS_MAPS = 10;

// Lê "2027-08-16" ou "2027-08-16T00:00:00.000Z" pelos números, sem converter fuso, para o dia não mudar.
function lerData(valor) {
  const texto = valor instanceof Date ? valor.toISOString() : String(valor ?? "");
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(texto);
  return m ? { ano: Number(m[1]), mes: Number(m[2]), dia: Number(m[3]) } : null;
}

// "terça-feira"
export function diaDaSemana(valor) {
  const d = lerData(valor);
  return d ? DIAS_SEMANA[new Date(Date.UTC(d.ano, d.mes - 1, d.dia)).getUTCDay()] : "";
}

// "17 de agosto"
export function dataPorExtenso(valor) {
  const d = lerData(valor);
  return d ? `${d.dia} de ${MESES[d.mes - 1]}` : "";
}

// "17 ago"
export function dataCurta(valor) {
  const d = lerData(valor);
  return d ? `${d.dia} ${MESES_CURTOS[d.mes - 1]}` : "";
}

// "16 a 19 de agosto de 2027". Quando o mês ou o ano mudam, repete só o que é necessário.
export function periodoPorExtenso(inicio, fim) {
  const a = lerData(inicio);
  const b = lerData(fim);
  if (!a || !b) return "";

  if (a.ano === b.ano && a.mes === b.mes) {
    return a.dia === b.dia
      ? `${a.dia} de ${MESES[a.mes - 1]} de ${a.ano}`
      : `${a.dia} a ${b.dia} de ${MESES[a.mes - 1]} de ${a.ano}`;
  }
  if (a.ano === b.ano) {
    return `${a.dia} de ${MESES[a.mes - 1]} a ${b.dia} de ${MESES[b.mes - 1]} de ${a.ano}`;
  }
  return `${a.dia} de ${MESES[a.mes - 1]} de ${a.ano} a ${b.dia} de ${MESES[b.mes - 1]} de ${b.ano}`;
}

// R$ 120 ou R$ 120,50. Sem os centavos zerados, para a tela ficar mais limpa.
const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const moedaCurta = (valor) => (typeof valor === "number" ? formatadorMoeda.format(valor) : null);

export const precoCurto = (valor) => (valor === 0 ? "Grátis" : moedaCurta(valor));

// Rota do Google Maps com as paradas do dia, na ordem do roteiro.
export function linkMapsDoDia(dia, destino) {
  const paradas = dia.itens
    .map((item) => `${item.titulo}${destino ? `, ${destino}` : ""}`)
    .slice(0, LIMITE_PARADAS_MAPS);

  return `https://www.google.com/maps/dir/${paradas.map((p) => encodeURIComponent(p)).join("/")}`;
}

// Abre um passeio ou restaurante específico no Google Maps.
export function linkMapsItem(item, destino) {
  const consulta = [item.titulo, destino].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`;
}

// Busca de voos no Google Flights com o destino e as datas do roteiro.
export function linkGoogleFlights(destino, dataInicio, dataFim) {
  const partes = [`Flights to ${destino}`];
  if (dataInicio && dataFim) partes.push(`on ${dataInicio} through ${dataFim}`);

  return `https://www.google.com/travel/flights?q=${encodeURIComponent(partes.join(" "))}`;
}

// Abre a hospedagem sugerida no Google Maps (localização, fotos e avaliações).
export function linkMapsHospedagem(hospedagem, destino) {
  const consulta = [hospedagem.nome, hospedagem.bairro, destino].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`;
}

// Busca a hospedagem sugerida no Booking já com as datas e o número de pessoas do roteiro.
export function linkBookingHospedagem(hospedagem, destino, dataInicio, dataFim, pessoas) {
  const params = new URLSearchParams({
    ss: [hospedagem.nome, destino].filter(Boolean).join(", "),
    group_adults: String(Math.max(pessoas, 1)),
    no_rooms: String(Math.max(Math.ceil(pessoas / 2), 1)),
  });
  if (dataInicio && dataFim) {
    params.set("checkin", dataInicio);
    params.set("checkout", dataFim);
  }

  return `https://www.booking.com/searchresults.html?${params.toString()}`;
}
