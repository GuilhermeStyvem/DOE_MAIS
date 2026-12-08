import { readLocal, writeLocal } from "./local-storage";

export interface Unit {
  id: string;
  name: string;
  address: string;
  distanceKm: number | null;
  hours: string;
  phone: string;
  tag: string;
  latitude: number | null;
  longitude: number | null;
  updatedAt: string | null;
}

interface CnesFacility {
  codigo_cnes: number | string;
  nome_fantasia?: string | null;
  nome_razao_social?: string | null;
  codigo_tipo_unidade: number | string;
  codigo_uf: number | string;
  codigo_cep_estabelecimento?: string | null;
  endereco_estabelecimento?: string | null;
  numero_estabelecimento?: string | null;
  bairro_estabelecimento?: string | null;
  numero_telefone_estabelecimento?: string | null;
  latitude_estabelecimento_decimo_grau?: number | string | null;
  longitude_estabelecimento_decimo_grau?: number | string | null;
  descricao_turno_atendimento?: string | null;
  data_atualizacao?: string | null;
}

interface CnesResponse {
  estabelecimentos?: CnesFacility[];
}

const CNES_URL = "https://apidadosabertos.saude.gov.br/cnes/estabelecimentos";
const PAGE_SIZE = 20;
const MAX_PAGES = 3;
const CACHE_MS = 10 * 60 * 1000;
const CACHE_KEY = "doe-plus.v1.cnes-units-cache";

const DF_FALLBACK_UNITS: Unit[] = [
  {
    id: "df-fhb-01",
    name: "Fundação Hemocentro de Brasília (FHB)",
    address: "SMHN Quadra 03, Conjunto A, Bloco 3 · Asa Norte · Brasília - DF",
    distanceKm: null,
    hours: "Seg a Sáb · 07h15 às 18h00",
    phone: "(61) 3327-4424",
    tag: "Hemocentro Coordenador · DF",
    latitude: -15.7834,
    longitude: -47.8861,
    updatedAt: "2026-01-01",
  },
  {
    id: "df-hbdf-02",
    name: "Banco de Sangue — Hospital de Base (HBDF)",
    address: "SMHS Área Especial, Quadra 101 · Asa Sul · Brasília - DF",
    distanceKm: null,
    hours: "Seg a Sex · 07h30 às 17h00",
    phone: "(61) 3315-1200",
    tag: "Hemoterapia Hospitalar · DF",
    latitude: -15.8012,
    longitude: -47.8913,
    updatedAt: "2026-01-01",
  },
  {
    id: "df-hub-03",
    name: "Agência Transfusional — Hospital Universitário (HUB)",
    address: "SGAN 605, Av. L2 Norte · Asa Norte · Brasília - DF",
    distanceKm: null,
    hours: "Seg a Sex · 08h00 às 17h00",
    phone: "(61) 2028-5000",
    tag: "Hospital Universitário · DF",
    latitude: -15.7648,
    longitude: -47.8745,
    updatedAt: "2026-01-01",
  },
  {
    id: "df-hrt-04",
    name: "Núcleo de Hemoterapia — Hospital Regional de Taguatinga (HRT)",
    address: "QNC Área Especial 24 · Taguatinga Norte · Brasília - DF",
    distanceKm: null,
    hours: "Seg a Sex · 07h30 às 17h00",
    phone: "(61) 3353-1000",
    tag: "Hemoterapia Regional · DF",
    latitude: -15.8225,
    longitude: -48.0567,
    updatedAt: "2026-01-01",
  },
  {
    id: "df-hrc-05",
    name: "Agência Transfusional — Hospital Regional de Ceilândia (HRC)",
    address: "QNM 27, Área Especial 1 · Ceilândia Sul · Brasília - DF",
    distanceKm: null,
    hours: "Seg a Sex · 08h00 às 17h00",
    phone: "(61) 3471-9000",
    tag: "Hemoterapia Regional · DF",
    latitude: -15.8261,
    longitude: -48.1132,
    updatedAt: "2026-01-01",
  },
  {
    id: "df-hrg-06",
    name: "Núcleo de Hemoterapia — Hospital Regional do Gama (HRG)",
    address: "Área Especial 01, Setor Central · Gama · Brasília - DF",
    distanceKm: null,
    hours: "Seg a Sex · 07h30 às 17h00",
    phone: "(61) 3384-0330",
    tag: "Hemoterapia Regional · DF",
    latitude: -16.0175,
    longitude: -48.0642,
    updatedAt: "2026-01-01",
  },
];

let cachedUnits: Unit[] | null = null;
let cachedAt = 0;
let pendingRequest: Promise<Unit[]> | null = null;

interface StoredUnitCache {
  units: Unit[];
  cachedAt: number;
}

function asCoordinate(value?: number | string | null) {
  if (value === null || value === undefined || value === "") return null;
  const coordinate = Number(value);
  return Number.isFinite(coordinate) ? coordinate : null;
}

function normalizeFacility(facility: CnesFacility): Unit | null {
  const name = facility.nome_fantasia?.trim() || facility.nome_razao_social?.trim();
  if (!name || !facility.codigo_cnes) return null;

  const addressParts = [
    facility.endereco_estabelecimento?.trim(),
    facility.numero_estabelecimento?.trim(),
    facility.bairro_estabelecimento?.trim(),
    facility.codigo_cep_estabelecimento ? `CEP ${facility.codigo_cep_estabelecimento}` : null,
    "Brasília - DF",
  ].filter(Boolean);

  const shift = facility.descricao_turno_atendimento?.trim().toLocaleLowerCase("pt-BR");

  return {
    id: String(facility.codigo_cnes),
    name,
    address: addressParts.join(" · "),
    distanceKm: null,
    hours: shift
      ? `Turno informado no CNES: ${shift.charAt(0).toLocaleUpperCase("pt-BR") + shift.slice(1)}`
      : "Turno não informado no CNES",
    phone: facility.numero_telefone_estabelecimento?.trim() ?? "",
    tag: "Serviço de hemoterapia · CNES",
    latitude: asCoordinate(facility.latitude_estabelecimento_decimo_grau),
    longitude: asCoordinate(facility.longitude_estabelecimento_decimo_grau),
    updatedAt: facility.data_atualizacao ?? null,
  };
}

async function requestUnits(): Promise<Unit[]> {
  const facilities: CnesFacility[] = [];

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const params = new URLSearchParams({
      codigo_tipo_unidade: "69",
      codigo_uf: "53",
      status: "1",
      limit: String(PAGE_SIZE),
      offset: String(page * PAGE_SIZE),
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(`${CNES_URL}?${params.toString()}`, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) break;

      const body = (await response.json()) as CnesResponse;
      const pageFacilities = Array.isArray(body.estabelecimentos) ? body.estabelecimentos : [];
      facilities.push(...pageFacilities);
      if (pageFacilities.length < PAGE_SIZE) break;
    } catch {
      clearTimeout(timeoutId);
      break;
    }
  }

  const cnesUnits = facilities
    .filter(
      (facility) =>
        Number(facility.codigo_tipo_unidade) === 69 && Number(facility.codigo_uf) === 53
    )
    .map(normalizeFacility)
    .filter((unit): unit is Unit => unit !== null);

  const merged = [...DF_FALLBACK_UNITS];
  for (const apiUnit of cnesUnits) {
    const alreadyExists = merged.some(
      (u) => u.name.toLowerCase() === apiUnit.name.toLowerCase()
    );
    if (!alreadyExists) {
      merged.push(apiUnit);
    }
  }

  return merged;
}

export function getUnits(forceRefresh = false): Promise<Unit[]> {
  if (!forceRefresh && cachedUnits && Date.now() - cachedAt < CACHE_MS) {
    return Promise.resolve(cachedUnits);
  }
  if (pendingRequest) return pendingRequest;

  pendingRequest = (async () => {
    if (!forceRefresh) {
      const stored = await readLocal<StoredUnitCache | null>(CACHE_KEY, null);
      if (stored?.units?.length && Date.now() - stored.cachedAt < CACHE_MS) {
        cachedUnits = stored.units;
        cachedAt = stored.cachedAt;
        return cachedUnits;
      }
    }

    try {
      const units = await requestUnits();
      cachedUnits = units;
      cachedAt = Date.now();
      await writeLocal(CACHE_KEY, { units, cachedAt } satisfies StoredUnitCache);
      return units;
    } catch {
      cachedUnits = DF_FALLBACK_UNITS;
      return DF_FALLBACK_UNITS;
    }
  })().finally(() => {
    pendingRequest = null;
  });

  return pendingRequest;
}
