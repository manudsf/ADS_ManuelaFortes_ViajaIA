// Foco visível para quem navega pelo teclado.
export const FOCO = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-turq";

// Botão secundário (contorno turquesa, texto escuro para ter bom contraste). Os ícones dentro dele usam ICONE_BOTAO.
export const BOTAO_CONTORNO = `group inline-flex items-center gap-2 rounded-full border border-turq px-4 py-2 text-sm font-bold text-ink transition hover:bg-turq hover:text-on-accent ${FOCO}`;

// Ícone dentro de um BOTAO_CONTORNO: turquesa, e some o contraste certo quando o botão é preenchido no hover.
export const ICONE_BOTAO = "text-turq group-hover:text-on-accent";
