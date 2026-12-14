import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const so = (v: unknown) => String(v ?? '').replace(/\D/g, '');

/** CPF com 11 dígitos e dígitos verificadores corretos. */
export function cpfValido(cpf: string): boolean {
  const d = so(cpf);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const dv = (base: string, peso: number) => {
    const soma = [...base].reduce((s, n, i) => s + Number(n) * (peso - i), 0);
    const r = (soma * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dv(d.slice(0, 9), 10) === Number(d[9]) && dv(d.slice(0, 10), 11) === Number(d[10]);
}

export const validarCpf: ValidatorFn = (c: AbstractControl): ValidationErrors | null =>
  !c.value || cpfValido(c.value) ? null : { cpf: true };

/** Telefone brasileiro: DDD válido + 8 dígitos (fixo) ou 9 dígitos começando com 9 (celular). */
export const validarTelefone: ValidatorFn = (c: AbstractControl): ValidationErrors | null => {
  if (!c.value) return null;
  const d = so(c.value);
  const ddd = Number(d.slice(0, 2));
  const ok = ddd >= 11 && ddd <= 99 && (d.length === 10 ? /^[2-5]/.test(d.slice(2)) : d.length === 11 && d[2] === '9');
  return ok ? null : { telefone: true };
};

export const validarCep: ValidatorFn = (c: AbstractControl): ValidationErrors | null =>
  !c.value || so(c.value).length === 8 ? null : { cep: true };

/** E-mail com usuário, domínio e extensão (ex.: nome@dominio.com). */
export const validarEmail: ValidatorFn = (c: AbstractControl): ValidationErrors | null =>
  !c.value || /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(String(c.value).trim()) ? null : { email: true };

/** "Salvador/BA": cidade com 2+ letras e UF com 2 letras. */
export const validarCidadeUf: ValidatorFn = (c: AbstractControl): ValidationErrors | null =>
  !c.value || /^[^/]{2,}\/[A-Z]{2}$/.test(String(c.value).trim()) ? null : { cidadeUf: true };

const MENSAGENS: Record<string, string> = {
  cpf: 'CPF inválido',
  telefone: 'Telefone inválido — use DDD + número',
  cep: 'CEP deve ter 8 dígitos',
  email: 'E-mail inválido',
  cidadeUf: 'Use o formato Cidade/UF (ex.: Salvador/BA)',
  foraArea: 'Entregamos só em Salvador e Região Metropolitana',
  minlength: 'Muito curto',
  required: 'Campo obrigatório'
};

/** Mensagem do primeiro erro de um campo (para exibir abaixo dele). */
export function mensagemCampo(c: AbstractControl | null): string {
  if (!c || !c.errors || !c.touched) return '';
  const chave = Object.keys(c.errors)[0];
  if (chave === 'minlength') return `Mínimo de ${c.errors['minlength'].requiredLength} caracteres`;
  return MENSAGENS[chave] ?? 'Valor inválido';
}
