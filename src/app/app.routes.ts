import { Routes } from '@angular/router';
import { Dashboard } from './dashboard/dashboard';
import { AddTransaction } from './dashboard/add-transaction/add-transaction';
import { EditTransaction } from './dashboard/edit-transaction/edit-transaction';
import { Login } from './auth/login/login';
import { authGuard } from './auth/auth.guard';
import { Register } from './auth/register/register';

export const routes: Routes = [
  {
    path: '',
    component: Dashboard,
    canActivate: [authGuard]
  },
  {
    path: 'add',
    component: AddTransaction,
    canActivate: [authGuard]
  },
  {
    path: 'edit/:id',
    component: EditTransaction,
    canActivate: [authGuard]
  },
  {
    path: 'login',
    component: Login
  },
  {
  path: 'register',
  component: Register
}

];


