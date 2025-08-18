import { createApp } from 'vue'
import { createPinia } from "pinia"
import App from './App.vue'
import router from './router' // Подключаем роутер
import './assets/style.css' // Подключаем глобальные стили

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router) // Используем роутер

app.mount('#app')
