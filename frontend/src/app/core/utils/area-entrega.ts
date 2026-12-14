import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { OpcaoFrete } from '../models/checkout';

/**
 * Área de entrega da AMX Case: Salvador/BA e Região Metropolitana.
 * Fora dela, só a opção "Retirar na loja" fica disponível.
 * Para incluir ou tirar uma cidade, edite apenas esta lista (faixas de CEP dos Correios).
 */
export const AREA_ENTREGA: { cidade: string; de: number; ate: number }[] = [
  { cidade: 'Salvador', de: 40000000, ate: 42599999 },
  { cidade: 'Madre de Deus', de: 42600000, ate: 42609999 },
  { cidade: 'Lauro de Freitas', de: 42700000, ate: 42739999 },
  { cidade: 'Camaçari', de: 42800000, ate: 42849999 },
  { cidade: 'Dias d\'Ávila', de: 42850000, ate: 42859999 },
  { cidade: 'Simões Filho', de: 43700000, ate: 43709999 },
  { cidade: 'Candeias', de: 43800000, ate: 43819999 },
  { cidade: 'São Francisco do Conde', de: 43900000, ate: 43909999 },
  { cidade: 'Itaparica', de: 44460000, ate: 44469999 },
  { cidade: 'Vera Cruz', de: 44470000, ate: 44479999 },
  { cidade: 'Pojuca', de: 48120000, ate: 48129999 },
  { cidade: 'Mata de São João', de: 48280000, ate: 48289999 }
];

export const AVISO_AREA_ENTREGA =
  'Entregamos apenas em Salvador e Região Metropolitana. Para este CEP, você pode retirar na loja.';

const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/['’]/g, '').toLowerCase().trim();

/** Cidade atendida pelo CEP (ou null se estiver fora da área de entrega). */
export function cidadeDoCep(cep: string | null | undefined): string | null {
  const n = Number(String(cep ?? '').replace(/\D/g, ''));
  if (!n || String(cep ?? '').replace(/\D/g, '').length !== 8) return null;
  return AREA_ENTREGA.find((a) => n >= a.de && n <= a.ate)?.cidade ?? null;
}

export function cepAtendido(cep: string | null | undefined): boolean {
  return cidadeDoCep(cep) !== null;
}

/** Fora da área de entrega, sobra apenas a retirada na loja. */
export function opcoesDaArea(opcoes: OpcaoFrete[], cep: string): OpcaoFrete[] {
  return cepAtendido(cep) ? opcoes : opcoes.filter((o) => o.tipo === 'RETIRADA');
}

/** "Cidade/UF" precisa ser uma cidade atendida, na Bahia. */
export const validarCidadeAtendida: ValidatorFn = (c: AbstractControl): ValidationErrors | null => {
  const v = String(c.value ?? '').trim();
  if (!v.includes('/')) return null; // o formato é checado por validarCidadeUf
  const [cidade, uf] = v.split('/');
  const ok = uf?.trim().toUpperCase() === 'BA' && AREA_ENTREGA.some((a) => normalizar(a.cidade) === normalizar(cidade));
  return ok ? null : { foraArea: true };
};
