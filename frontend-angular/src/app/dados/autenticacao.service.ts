import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { tap } from 'rxjs';

interface Usuario {
  login: string;
}

@Injectable({ providedIn: 'root' })
export class AutenticacaoService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/autenticacao';
  private readonly usuarioAtual = signal<Usuario | null>(null);
  readonly usuario = this.usuarioAtual.asReadonly();

  entrar(login: string, senha: string) {
    return this.http.post<Usuario>(this.url + '/login', { login, senha }).pipe(
      tap(usuario => this.usuarioAtual.set(usuario)),
    );
  }

  verificarSessao() {
    return this.http.get<Usuario>(this.url + '/sessao').pipe(
      tap({
        next: usuario => this.usuarioAtual.set(usuario),
        error: () => this.usuarioAtual.set(null),
      }),
    );
  }

  sair() {
    return this.http.post<void>(this.url + '/logout', null).pipe(
      tap(() => this.usuarioAtual.set(null)),
    );
  }
}
