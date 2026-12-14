import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { AdminEstoqueComponent } from './pages/admin-estoque/admin-estoque.component';
import { AssistenciaTecnicaComponent } from './pages/assistencia-tecnica/assistencia-tecnica.component';
import { CarrinhoComponent } from './pages/carrinho/carrinho.component';
import { CategoriasComponent } from './pages/categorias/categorias.component';
import { FinalizarCompraComponent } from './pages/finalizar-compra/finalizar-compra.component';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { PromocoesComponent } from './pages/promocoes/promocoes.component';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'categorias', component: CategoriasComponent },
  { path: 'promocoes', component: PromocoesComponent },
  { path: 'assistencia', component: AssistenciaTecnicaComponent },
  { path: 'carrinho', component: CarrinhoComponent },
  { path: 'checkout', component: FinalizarCompraComponent },
  { path: 'login', component: LoginComponent },
  { path: 'admin/estoque', component: AdminEstoqueComponent, canActivate: [adminGuard] },
  { path: '**', redirectTo: 'home' }
];
