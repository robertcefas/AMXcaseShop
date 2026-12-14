/** Lê o payload de um JWT (sem validar a assinatura — quem valida é o backend). */
export function lerPayloadJwt(token: string | null): { sub?: string; role?: string; exp?: number } | null {
  if (!token) return null;
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/** true quando o token é de um ADMIN e ainda não expirou. */
export function tokenDeAdmin(token: string | null): boolean {
  const p = lerPayloadJwt(token);
  return !!p && p.role === 'ADMIN' && (!p.exp || p.exp * 1000 > Date.now());
}
