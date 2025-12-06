<template>
  <div class="preview-card">
    <div class="preview-header">
      <h4>UI Превью</h4>
      <button class="toggle-bg" @click="isDark = !isDark">
        {{ isDark ? '🌙' : '☀️' }}
      </button>
    </div>
    
    <div class="mockup" :style="{ backgroundColor: isDark ? '#1a1a1a' : '#ffffff' }">
      <header :style="{ backgroundColor: c(0) }">
        <span class="logo" :style="{ color: contrastColor(c(0)) }">Logo</span>
        <div class="nav-fake">
          <div v-for="i in 3" :key="i" class="line" :style="{ background: contrastColor(c(0)) }"></div>
        </div>
      </header>

      <div class="content">
        <h2 :style="{ color: c(1) }">Заголовок</h2>
        <p :style="{ color: c(2) }">
          Пример текста, чтобы оценить читаемость.
        </p>
        
        <div class="buttons">
          <button :style="{ backgroundColor: c(3), color: contrastColor(c(3)) }">
            Primary
          </button>
          <button :style="{ backgroundColor: c(4), color: contrastColor(c(4)) }">
            Secondary
          </button>
        </div>

        <div class="cards-row">
          <div class="mini-card" :style="{ borderColor: c(2) }"></div>
          <div class="mini-card" :style="{ borderColor: c(2) }"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { getContrastRatio } from '../utils/colorUtils';

const props = defineProps(['colors']);
const isDark = ref(false);

const c = (index) => props.colors[index]?.hex || '#ccc';

const contrastColor = (hex) => {
  return getContrastRatio(hex, '#FFFFFF') >= 4.5 ? '#FFFFFF' : '#000000';
};
</script>

<style scoped>
.preview-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: var(--shadow);
  margin-top: 20px;
}
.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}
.toggle-bg { background: none; font-size: 1.2rem; }
.mockup {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  transition: background 0.3s;
}
header { padding: 15px 20px; display: flex; justify-content: space-between; align-items: center; }
.logo { font-weight: bold; }
.nav-fake .line { width: 20px; height: 2px; margin: 3px 0; opacity: 0.7; }
.content { padding: 20px; }
.buttons { display: flex; gap: 10px; margin: 20px 0; }
.buttons button { padding: 8px 16px; border-radius: 4px; border: none; }
.cards-row { display: flex; gap: 10px; }
.mini-card { width: 50px; height: 50px; border: 2px solid; border-radius: 6px; opacity: 0.5; }
</style>