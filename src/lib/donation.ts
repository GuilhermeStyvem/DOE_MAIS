// Regras de domínio e dados de exemplo do Doe+.
// Substitua os blocos de dados por chamadas à API quando o backend estiver pronto.

// -----------------------------------------------------------------------------
// Tipos sanguíneos e compatibilidade
// -----------------------------------------------------------------------------
export const BLOOD_TYPES = ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"] as const;
export type BloodType = (typeof BLOOD_TYPES)[number];

/** Aceita "A+", "a-", "AB−" etc. e devolve o tipo normalizado ou null. */
export function normalizeBloodType(raw?: string | null): BloodType | null {
  if (!raw) return null;
  const value = raw.trim().toUpperCase().replace("-", "−");
  return (BLOOD_TYPES as readonly string[]).includes(value) ? (value as BloodType) : null;
}

export interface Compatibility {
  giveTo: BloodType[];
  receiveFrom: BloodType[];
  badge?: string;
}

export const COMPATIBILITY: Record<BloodType, Compatibility> = {
  "O−": {
    giveTo: ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"],
    receiveFrom: ["O−"],
    badge: "Doador universal",
  },
  "O+": { giveTo: ["O+", "A+", "B+", "AB+"], receiveFrom: ["O−", "O+"] },
  "A−": { giveTo: ["A−", "A+", "AB−", "AB+"], receiveFrom: ["O−", "A−"] },
  "A+": { giveTo: ["A+", "AB+"], receiveFrom: ["O−", "O+", "A−", "A+"] },
  "B−": { giveTo: ["B−", "B+", "AB−", "AB+"], receiveFrom: ["O−", "B−"] },
  "B+": { giveTo: ["B+", "AB+"], receiveFrom: ["O−", "O+", "B−", "B+"] },
  "AB−": { giveTo: ["AB−", "AB+"], receiveFrom: ["O−", "A−", "B−", "AB−"] },
  "AB+": {
    giveTo: ["AB+"],
    receiveFrom: ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"],
    badge: "Receptor universal",
  },
};

export const TIPS: Record<BloodType, string[]> = {
  "O−": [
    "Seu sangue pode ser transfundido na maioria dos pacientes, por isso ele é prioridade em emergências.",
    "Hidrate-se bem nas 24 horas antes e depois da doação.",
    "Evite esforço físico intenso nas 12 horas seguintes.",
  ],
  "O+": [
    "O+ é o tipo mais comum no Brasil e atende pacientes O+, A+, B+ e AB+.",
    "Faça uma refeição leve antes de doar e evite jejum prolongado.",
    "Beber água nas 24 horas anteriores ajuda na coleta.",
  ],
  "A−": [
    "Tipo menos comum: estoques de A− costumam ficar baixos.",
    "Doadores A− atendem pacientes A− e AB−.",
    "Leve um documento com foto no dia da doação.",
  ],
  "A+": [
    "A+ atende pacientes A+ e AB+, e é um dos tipos mais pedidos em cirurgias.",
    "Descanse bem na noite anterior à doação.",
    "Evite gorduras em excesso nas horas antes da coleta.",
  ],
  "B−": [
    "Tipo raro: sua doação tem alta prioridade para pacientes B− e AB−.",
    "Mantenha a hidratação antes e depois da doação.",
    "Retorne ao hemocentro somente após o intervalo mínimo indicado.",
  ],
  "B+": [
    "B+ atende pacientes B+ e AB+.",
    "Doe com o estômago leve e evite bebidas alcoólicas nas 12 horas antes.",
    "Confira sua saúde com a equipe antes da coleta.",
  ],
  "AB−": [
    "Tipo raro, com grande demanda para pacientes AB−.",
    "Doadores AB− atendem pacientes AB− e são importantes para o estoque de plasma.",
    "Hidrate-se bem e evite esforço físico intenso após a doação.",
  ],
  "AB+": [
    "Receptor universal: pode receber de todos os tipos, mas doa apenas para AB+.",
    "O plasma AB é útil para qualquer tipo sanguíneo. Pergunte ao hemocentro sobre doação de plasma.",
    "Mantenha uma alimentação equilibrada nos dias antes da coleta.",
  ],
};

// -----------------------------------------------------------------------------
// Datas e calendário
// -----------------------------------------------------------------------------
export const MONTHS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];
export const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];

/** Intervalo mínimo entre doações de sangue total (dias). */
export const DONATION_INTERVAL_DAYS = 60;
/** Janela de agendamento a partir de hoje (dias). */
export const BOOKING_WINDOW_DAYS = 60;

export function startOfDay(date: Date = new Date()): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatShortDate(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)} ${date.getFullYear()}`;
}

export function formatLongDate(date: Date): string {
  return `${date.getDate()} de ${MONTHS[date.getMonth()]} de ${date.getFullYear()}`;
}

/** Dia aberto para agendamento: a partir de hoje, dentro da janela e sem domingos. */
export function isBookableDay(date: Date): boolean {
  const today = startOfDay();
  return date >= today && date <= addDays(today, BOOKING_WINDOW_DAYS) && date.getDay() !== 0;
}

/** Monta as semanas de um mês; células vazias são null (preenchimento inicial/final). */
export function buildMonthGrid(year: number, month: number): (Date | null)[] {
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array(firstWeekday).fill(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(year, month, day));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

// -----------------------------------------------------------------------------
// Horários
// -----------------------------------------------------------------------------
export const TIME_SLOTS = [
  "08:00", "08:45", "09:30", "10:15", "11:00",
  "13:30", "14:15", "15:00", "15:45", "16:30",
];

/** Simula disponibilidade: alguns horários já estão ocupados em cada dia/unidade. */
export function getAvailableSlots(date: Date, unitId: string): string[] {
  const seed = date.getDate() * 3 + date.getMonth() + unitId.length;
  return TIME_SLOTS.filter((_, i) => (seed + i * 7) % 4 !== 0);
}

// -----------------------------------------------------------------------------
// Unidades parceiras
// -----------------------------------------------------------------------------
export interface Unit {
  id: string;
  name: string;
  address: string;
  distanceKm: number;
  hours: string;
  phone: string;
  tag: string;
  latitude: number;
  longitude: number;
}

export const UNITS: Unit[] = [
  {
    id: "central",
    name: "Hemocentro Central",
    address: "Av. Brasil, 1200 · Centro",
    distanceKm: 1.8,
    hours: "Seg a sáb, 7h às 17h",
    phone: "(61) 3000-1200",
    tag: "Coleta completa",
    latitude: -15.7942,
    longitude: -47.8822,
  },
  {
    id: "univ",
    name: "Hemonúcleo Universitário",
    address: "Campus Darcy Ribeiro, bloco A",
    distanceKm: 6.1,
    hours: "Seg a qui, 9h às 15h",
    phone: "(61) 3107-2600",
    tag: "Doação de plasma",
    latitude: -15.7636,
    longitude: -47.8705,
  },
  {
    id: "norte",
    name: "Unidade Asa Norte",
    address: "SQN 205, bloco C",
    distanceKm: 4.3,
    hours: "Seg a sex, 8h às 16h",
    phone: "(61) 3000-1355",
    tag: "Coleta rápida",
    latitude: -15.7745,
    longitude: -47.886,
  },
  {
    id: "sul",
    name: "Posto Águas Claras",
    address: "Av. Castanheiras, 500",
    distanceKm: 19.7,
    hours: "Ter a sáb, 8h às 14h",
    phone: "(61) 3000-1480",
    tag: "Coleta completa",
    latitude: -15.839,
    longitude: -48.026,
  },
];

// -----------------------------------------------------------------------------
// Histórico de doações do usuário (mais recente primeiro)
// -----------------------------------------------------------------------------
export interface Donation {
  id: string;
  date: Date;
  unitName: string;
}

export const DONATIONS: Donation[] = [
  { id: "d3", date: new Date(2026, 7, 14), unitName: "Hemocentro Central" },
  { id: "d2", date: new Date(2026, 4, 2), unitName: "Hemonúcleo Universitário" },
  { id: "d1", date: new Date(2026, 0, 20), unitName: "Unidade Asa Norte" },
];

/** Data a partir da qual a pessoa pode doar novamente. */
export function nextEligibleDate(lastDonation: Donation): Date {
  return addDays(lastDonation.date, DONATION_INTERVAL_DAYS);
}
