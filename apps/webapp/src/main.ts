import { createApp } from 'vue';
import { createPinia } from 'pinia';
import VueKonva from 'vue-konva';
import App from './App.vue';
import { router } from './router';
import { useThemeStore } from './stores/theme';
import './assets/styles/base.css';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);
app.use(VueKonva);

// Applique le thème mémorisé avant le premier rendu pour éviter un flash de couleurs.
useThemeStore(pinia).init();

app.mount('#app');
