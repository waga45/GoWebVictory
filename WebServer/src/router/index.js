import Vue from 'vue';
import Router from 'vue-router';

import Login from '../views/Login.vue';
import AdminLayout from '../layouts/AdminLayout.vue';
import Home from '../views/Home.vue';
import Wallet from '../views/Wallet.vue';
import Contracts from '../views/Contracts.vue';
import Airdrops from '../views/Airdrop.vue';
import AirdropRecords from '../views/AirdropRecords.vue';

Vue.use(Router);

const router = new Router({
  mode: 'hash',
  routes: [
    { path: '/login', name: 'Login', component: Login },
    {
      path: '/',
      component: AdminLayout,
      meta: { requiresAuth: true },
      children: [
        { path: '', redirect: '/home' },
        { path: 'home', name: 'Home', component: Home },
        { path: 'wallets', name: 'Wallets', component: Wallet },
        { path: 'contracts', name: 'Contracts', component: Contracts },
        { path: 'airdrops', name: 'Airdrops', component: Airdrops },
        { path: 'airdrop-records', name: 'AirdropRecords', component: AirdropRecords }
      ]
    }
  ]
});

router.beforeEach((to, from, next) => {
  const requiresAuth = to.matched.some(record => record.meta && record.meta.requiresAuth);
  const token = localStorage.getItem('token');

  if (requiresAuth && !token) {
    if (to.path !== '/login') return next('/login');
  }

  // 已登录访问登录页时跳首页
  if (to.path === '/login' && token) {
    return next('/home');
  }

  next();
});

export default router;