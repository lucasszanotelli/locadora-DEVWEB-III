import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, HttpInterceptorFn, HttpResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { App } from './app';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { routes } from './app.routes';
import { TituloService } from './dados/titulo.service';
import { Home } from './paginas/home/home';
import { Login } from './paginas/login/login';

describe('App', () => {
  beforeEach(async () => {
    let autenticado = false;
    const autenticacao: HttpInterceptorFn = (requisicao, next) => {
      const caminho = requisicao.url.replace('/api/autenticacao/', '');
      if (caminho === 'login') {
        const credenciais = requisicao.body as { login: string; senha: string };
        autenticado = credenciais.login === 'admin' && credenciais.senha === 'admin';
      } else if (caminho === 'logout') {
        autenticado = false;
        return of(new HttpResponse({ status: 204 }));
      } else if (caminho !== 'sessao') {
        return next(requisicao);
      }

      return autenticado
        ? of(new HttpResponse({ body: { login: 'admin' } }))
        : throwError(() => new HttpErrorResponse({ status: 401 }));
    };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([autenticacao])),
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

    await harness.navigateByUrl('/inicio', Login);
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Acessar sistema');
  });

  it('should require login, display the signed-in user and block access after logout', async () => {
    const harness = await RouterTestingHarness.create();
    const login = await harness.navigateByUrl('/clientes', Login);
    expect(harness.routeNativeElement?.querySelector('app-navbar')).toBeNull();

    login.login = 'admin';
    login.senha = 'errada';
    login.entrar();
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[role="alert"]')?.textContent)
      .toContain('Login ou senha inválidos.');

    login.senha = 'admin';
    login.entrar();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('.employee strong')?.textContent).toBe('admin');

    const sair = harness.routeNativeElement!.querySelector<HTMLButtonElement>('.employee button')!;
    expect(sair.textContent).toContain('Sair');
    sair.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('a[href="/inicio"]')?.textContent)
      .toContain('Acessar sistema');
    await harness.navigateByUrl('/inicio', Login);
  });
});
