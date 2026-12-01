import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { finalize } from 'rxjs';
import { AutenticacaoService } from '../../dados/autenticacao.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  private readonly autenticacao = inject(AutenticacaoService);
  private readonly router = inject(Router);

  readonly usuario = this.autenticacao.usuario;
  readonly menuOpen = signal(false);
  readonly saindo = signal(false);
  readonly erro = signal('');

  sair() {
    if (this.saindo()) return;

    this.saindo.set(true);
    this.erro.set('');
    this.autenticacao.sair().pipe(
      finalize(() => this.saindo.set(false)),
    ).subscribe({
      next: () => this.router.navigateByUrl('/', { replaceUrl: true }),
      error: () => this.erro.set('Não foi possível sair. Tente novamente.'),
    });
  }
}
