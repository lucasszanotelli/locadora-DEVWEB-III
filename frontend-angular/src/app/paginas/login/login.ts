import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Botao } from '../../componentes-genericos/botao/botao';
import { AutenticacaoService } from '../../dados/autenticacao.service';

@Component({
  selector: 'app-login',
  imports: [Botao, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly autenticacao = inject(AutenticacaoService);
  private readonly router = inject(Router);

  login = '';
  senha = '';
  readonly entrando = signal(false);
  readonly erro = signal('');

  entrar() {
    if (!this.login || !this.senha || this.entrando()) return;

    this.entrando.set(true);
    this.erro.set('');
    this.autenticacao.entrar(this.login, this.senha).pipe(
      finalize(() => this.entrando.set(false)),
    ).subscribe({
      next: () => this.router.navigateByUrl('/inicio', { replaceUrl: true }),
      error: (erro: HttpErrorResponse) => {
        this.erro.set(erro.status === 401
          ? 'Login ou senha inválidos.'
          : 'Não foi possível entrar. Tente novamente.');
      },
    });
  }
}
