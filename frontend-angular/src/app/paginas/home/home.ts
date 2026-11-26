import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TituloApi, TituloService } from '../../dados/titulo.service';

type Filtro = 'titulo' | 'categoria' | 'ator';

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

@Component({
  selector: 'app-home',
  imports: [FormsModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly api = inject(TituloService);
  private readonly titulos = signal<TituloApi[]>([]);
  readonly filtro = signal<Filtro>('titulo');
  readonly busca = signal('');
  readonly estado = signal<'carregando' | 'pronto' | 'erro'>('carregando');
  private readonly pesquisa = signal<{ termo: string; filtro: Filtro }>({ termo: '', filtro: 'titulo' });
  readonly resultados = computed(() => {
    const { termo, filtro } = this.pesquisa();
    if (!termo) return this.titulos();

    const corresponde = (campo: string) => normalizar(campo).includes(termo);

    return this.titulos().filter(titulo => {
      switch (filtro) {
        case 'titulo':
          return [titulo.nome, titulo.nomeOriginal].some(corresponde);
        case 'categoria':
          return corresponde(titulo.categoria);
        case 'ator':
          return titulo.atores.some(corresponde);
      }
    });
  });

  pesquisar() {
    this.pesquisa.set({ termo: normalizar(this.busca()), filtro: this.filtro() });
  }

  constructor() {
    this.api.listar().subscribe({
      next: titulos => {
        this.titulos.set(titulos);
        this.estado.set('pronto');
      },
      error: () => this.estado.set('erro'),
    });
  }
}
