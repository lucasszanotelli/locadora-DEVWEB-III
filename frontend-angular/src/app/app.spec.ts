import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { routes } from './app.routes';
import { TituloService } from './dados/titulo.service';
import { Home } from './paginas/home/home';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        {
          provide: TituloService,
          useValue: {
            listar: () => of([
              { id: 1, nome: 'O Senhor dos Anéis', nomeOriginal: 'The Lord of the Rings',
                categoria: 'Fantasia', ano: 2001, atores: ['Elijah Wood'] },
            ]),
          },
        },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should search the public catalog and link to management', async () => {
    const harness = await RouterTestingHarness.create();
    const home = await harness.navigateByUrl('/', Home);
    const pagina = harness.routeNativeElement!;

    expect(pagina.querySelectorAll('input').length).toBe(1);
    expect(pagina.querySelector('tbody tr')).toBeTruthy();
    expect(pagina.querySelector('a[href="/inicio"]')?.textContent).toContain('Acessar sistema');

    const linhas = pagina.querySelectorAll('tbody tr');
    expect(linhas.length).toBe(1);
    expect(Array.from(linhas[0].children, celula => celula.textContent?.trim()))
      .toEqual(['O Senhor dos Anéis', 'Fantasia', '2001', 'Elijah Wood']);

    const pesquisas = [
      ['titulo', 'aneis'],
      ['categoria', 'fantasia'],
      ['ator', 'elijah'],
      ['titulo', 'lord of the rings'],
    ] as const;

    for (const [filtro, busca] of pesquisas) {
      home.filtro.set(filtro);
      home.busca.set(busca);
      home.pesquisar();
      harness.detectChanges();
      expect(pagina.querySelector('tbody tr')?.textContent).toContain('O Senhor dos Anéis');
    }

    const opcoes = pagina.querySelector('select')!.options;
    expect(Array.from(opcoes, opcao => opcao.value)).toEqual(['titulo', 'categoria', 'ator']);
    home.busca.set('elijah');
    home.filtro.set('titulo');
    harness.detectChanges();
    expect(pagina.querySelector('tbody tr')).toBeTruthy();

    home.pesquisar();
    harness.detectChanges();
    expect(pagina.querySelector('tbody tr')).toBeNull();

    home.filtro.set('ator');
    harness.detectChanges();
    expect(pagina.querySelector('tbody tr')).toBeNull();

    home.pesquisar();
    harness.detectChanges();
    expect(pagina.querySelector('tbody tr')?.textContent).toContain('O Senhor dos Anéis');

    home.busca.set('');
    home.pesquisar();
    harness.detectChanges();
    expect(pagina.querySelector('tbody tr')).toBeTruthy();

    await harness.navigateByUrl('/inicio');
    expect(harness.routeNativeElement?.querySelector('app-navbar')).toBeTruthy();
  });
});
