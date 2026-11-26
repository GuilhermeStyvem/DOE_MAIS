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
  codigo_tipo_unidade: number;
  codigo_uf: number;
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
const MAX_PAGES = 5;
const CACHE_MS = 10 * 60 * 1000;
const CACHE_KEY = "doe-plus.v1.cnes-units-cache";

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

async function requestUnits() {
  const facilities: CnesFacility[] = [];

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const params = new URLSearchParams({
      codigo_tipo_unidade: "69",
      codigo_uf: "53",
      status: "1",
      limit: String(PAGE_SIZE),
      offset: String(page * PAGE_SIZE),
    });
    const response = await fetch(`${CNES_URL}?${params.toString()}`);
    if (!response.ok) throw new Error("Não foi possível carregar as unidades do CNES.");

    const body = (await response.json()) as CnesResponse;
    const pageFacilities = Array.isArray(body.estabelecimentos) ? body.estabelecimentos : [];
    facilities.push(...pageFacilities);
    if (pageFacilities.length < PAGE_SIZE) break;
  }

  return facilities
    .filter((facility) => facility.codigo_tipo_unidade === 69 && facility.codigo_uf === 53)
    .map(normalizeFacility)
    .filter((unit): unit is Unit => unit !== null);
}

export function getUnits(forceRefresh = false): Promise<Unit[]> {
  if (!forceRefresh && cachedUnits && Date.now() - cachedAt < CACHE_MS) return Promise.resolve(cachedUnits);
  if (pendingRequest) return pendingRequest;

  pendingRequest = (async () => {
    const stored = await readLocal<StoredUnitCache | null>(CACHE_KEY, null);
    if (stored?.units?.length) {
      cachedUnits = stored.units;
      cachedAt = stored.cachedAt;
      if (!forceRefresh && Date.now() - cachedAt < CACHE_MS) return cachedUnits;
    }
    try {
      const units = await requestUnits();
      cachedUnits = units;
      cachedAt = Date.now();
      await writeLocal(CACHE_KEY, { units, cachedAt } satisfies StoredUnitCache);
      return units;
    } catch (error) {
      if (cachedUnits?.length) return cachedUnits;
      throw error;
    }
  })().finally(() => { pendingRequest = null; });

  return pendingRequest;
}

