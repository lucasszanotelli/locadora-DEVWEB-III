import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AutenticacaoService } from './dados/autenticacao.service';

export const exigirAutenticacao: CanActivateChildFn = () => {
  const autenticacao = inject(AutenticacaoService);
  const router = inject(Router);

  return autenticacao.verificarSessao().pipe(
    map(() => true),
    catchError(() => of(router.createUrlTree(['/login']))),
  );
};
