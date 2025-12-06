<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <header>
    <div class="container navbar">
      <RouterLink to="/" class="logo">
        <span class="logo-icon">🎨</span> PaletteGen
      </RouterLink>
      
      <nav>
        <RouterLink to="/">Генератор</RouterLink>
        <RouterLink to="/library">Моя библиотека</RouterLink>
      </nav>
    </div>
  </header>

  <RouterView />
</template>

<style scoped>
header {
  background: white;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  position: sticky; top: 0; z-index: 100;
}

.navbar {
  display: flex; justify-content: space-between; align-items: center;
  height: 70px;
}

.logo {
  font-size: 1.5rem; font-weight: 800; color: var(--text-main); text-decoration: none;
  display: flex; align-items: center; gap: 10px;
}

nav a {
  text-decoration: none; color: var(--text-main); font-weight: 500; margin-left: 30px;
  position: relative; transition: color 0.2s;
}

nav a:hover, nav a.router-link-active {
  color: var(--primary);
}

nav a.router-link-active::after {
  content: ''; position: absolute; bottom: -24px; left: 0; right: 0; height: 3px; background: var(--primary);
}
</style>