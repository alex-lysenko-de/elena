import { createRouter, createWebHistory } from 'vue-router';
import CalculatorPage from '../views/CalculatorPage.vue';
import ReceiptPage from '../views/ReceiptPage.vue';

const routes = [
  {path: '/', name: 'Calculator', component: CalculatorPage},
  {path: '/receipt', name: 'Receipt', component: ReceiptPage},
];

const router = createRouter({
  // Используем createWebHistory для чистого URL, но для GitHub Pages
  // может потребоваться createWebHashHistory, если возникнут проблемы с перезагрузкой страниц.
  // В vite.config.js base уже настроен, поэтому history должен работать корректно.
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;