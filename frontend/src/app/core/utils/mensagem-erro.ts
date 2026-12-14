import { HttpErrorResponse } from '@angular/common/http';

/**
 * Extrai uma mensagem amigável de um erro da API.
 * O GlobalExceptionHandler do backend devolve { status, error }.
 */
export function mensagemErro(err: unknown, padrao = 'Não foi possível concluir agora. Tente novamente.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'Sem conexão com a API. Verifique se o backend está no ar.';
    if (err.status === 401 || err.status === 403) return 'Sua sessão expirou. Entre novamente.';
    const corpo = err.error as { error?: string } | null;
    if (corpo && typeof corpo.error === 'string' && corpo.error.trim()) return corpo.error;
    return padrao;
  }
  if (err instanceof Error && err.message) return err.message;
  return padrao;
}

export function sessaoInvalida(err: unknown): boolean {
  return err instanceof HttpErrorResponse && (err.status === 401 || err.status === 403);
}
