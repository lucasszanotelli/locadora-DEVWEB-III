import { Atores } from './paginas/atores/atores';
import { Diretores } from './paginas/diretores/diretores';
import { Routes } from '@angular/router';
import { Inicio } from './paginas/inicio/inicio';
import { Classes } from './paginas/classes/classes';
import { Titulos } from './paginas/titulos/titulos';
import { Itens } from './paginas/itens/itens';
import { Clientes } from './paginas/clientes/clientes';
import { Locacoes } from './paginas/locacoes/locacoes';
import { Devolucoes } from './paginas/devolucoes/devolucoes';
import { Catalogo } from './paginas/catalogo/catalogo';

import { Home } from './paginas/home/home';
import { Login } from './paginas/login/login';
import { Gestao } from './gestao';
import { exigirAutenticacao } from './autenticacao.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: Home },
  { path: 'login', component: Login },
  {
    path: '',
    component: Gestao,
    canActivateChild: [exigirAutenticacao],
    children: [
      {path:'inicio',component:Inicio},
      {path:'titulos',component:Titulos},
      {path:'itens',component:Itens},
      {path:'atores',component:Atores},
      {path:'diretores',component:Diretores},
      {path:'classes',component:Classes},
      {path:'clientes',component:Clientes},
      {path:'locacoes',component:Locacoes},
      {path:'devolucoes',component:Devolucoes},
      {path:'catalogo',component:Catalogo},
    ],
  },
  { path: '**', redirectTo: '' },
];
