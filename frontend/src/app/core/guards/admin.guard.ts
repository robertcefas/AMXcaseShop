import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { tokenDeAdmin } from '../utils/jwt';

/**
 * Protege as telas do lojista: exige login (como o authGuard) e perfil ADMIN no token.
 * Sem permissão, leva para /login guardando a página pedida.
 */
export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.isAuthenticated() && tokenDeAdmin(auth.getToken())) {
    return true;
  }
  return inject(Router).createUrlTree(['/login'], { queryParams: { voltar: state.url } });
};
