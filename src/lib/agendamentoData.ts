export const FONTE_FHB = "Fonte: páginas oficiais da Fundação Hemocentro de Brasília (FHB), conferidas em 25/10/2026";

export const CANAIS = [
  { id: "agenda", titulo: "Portal Agenda DF", detalhe: "agenda.df.gov.br", icone: "globe", url: "https://agenda.df.gov.br" },
  { id: "telefone", titulo: "Telefone 160, opção 2", detalhe: "De fora do DF: 0800 644 0160", icone: "phone", url: "tel:160" },
  { id: "whatsapp", titulo: "WhatsApp da Captação de Doadores", detalhe: "(61) 99136-2495", icone: "message-circle", url: "https://wa.me/5561991362495" },
] as const;

export const VERIFICAR_EM_CASA_URL = "https://www.fhb.df.gov.br/novas-regras";

export const PASSOS_AGENDAMENTO = [
  "Escolha um canal oficial acima: portal, telefone ou WhatsApp.",
  "Informe seus dados e escolha dia e horário disponíveis.",
  "Leve documento oficial com foto no dia marcado.",
  "A liberação para doar é decidida na triagem presencial.",
];

export const OUTRAS_FORMAS = [
  ["Doação em grupo", "Grupos de 10 a 19 doadores têm transporte gratuito a partir de qualquer ponto do DF."],
  ["Unidade Móvel", "Vai a empresas e órgãos públicos. A instituição precisa pedir com ao menos 30 dias de antecedência."],
  ["Menores de 18 anos", "A partir de 16 anos, com formulário de autorização assinado pelo responsável legal."],
] as const;
