<template>
  <div class="generator-layout">
    <aside class="sidebar">
      <div class="panel">
        <h3>Настройки</h3>
        
        <div class="control-group">
          <label>Количество цветов: <strong>{{ colorCount }}</strong></label>
          <input type="range" v-model.number="colorCount" min="3" max="7" step="1">
        </div>

        <div class="control-group">
          <label>Режим гармонии:</label>
          <select v-model="harmonyMode">
            <option value="random">🎲 Случайный</option>
            <option disabled>--- Алгоритмы ---</option>
            <option value="analogous">🌈 Аналогичные</option>
            <option value="monochromatic">🎨 Монохром</option>
            <option value="triadic">📐 Триада</option>
            <option value="complementary">🌗 Комплементарный</option>
            <option disabled>--- Настроение ---</option>
            <option value="calm">🍃 Спокойное</option>
            <option value="energetic">🔥 Энергичное</option>
            <option value="professional">👔 Строгое</option>
          </select>
        </div>

        <div class="control-group">
          <label>Формат:</label>
          <div class="toggle-group">
            <button :class="{active: format==='hex'}" @click="format='hex'">HEX</button>
            <button :class="{active: format==='rgb'}" @click="format='rgb'">RGB</button>
          </div>
        </div>
      </div>

      <div class="panel">
        <ColorWheel :colors="colors" />
      </div>

      <div class="actions">
        <button class="btn btn-save" @click="savePalette">
          <span>💾</span> Сохранить в библиотеку
        </button>
        <button class="btn btn-export" @click="showExport = true">
          <span>📤</span> Экспорт кода
        </button>
      </div>
    </aside>

    <main class="workspace">
      <div class="palette-container" :style="{ gridTemplateColumns: `repeat(${colorCount}, 1fr)` }">
        <ColorCard 
          v-for="(color, index) in colors" 
          :key="index"
          :color="color"
          :format="format"
          @toggle-lock="toggleLock(index)"
        />
      </div>
      
      <button class="gen-trigger" @click="generatePalette">
        Нажмите <strong>Пробел</strong> для генерации
      </button>

      <PreviewSection :colors="colors" />
    </main>

    <ExportModal v-if="showExport" :colors="colors" @close="showExport = false" />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import ColorCard from '../components/ColorCard.vue';
import ColorWheel from '../components/ColorWheel.vue';
import PreviewSection from '../components/PreviewSection.vue';
import ExportModal from '../components/ExportModal.vue';
import { generateHarmony, generateRandomHex } from '../utils/colorUtils';

const route = useRoute();

const colors = ref([]);
const colorCount = ref(5);
const harmonyMode = ref('random');
const format = ref('hex');
const showExport = ref(false);

const generatePalette = () => {
  let baseColor = generateRandomHex();
  const lockedColor = colors.value.find(c => c.isLocked);
  
  if (lockedColor) {
    baseColor = lockedColor.hex;
  }

  const harmonyColors = generateHarmony(baseColor, harmonyMode.value, colorCount.value + 5);
  
  const result = [];
  let harmonyIndex = 0;

  for (let i = 0; i < colorCount.value; i++) {
    if (colors.value[i] && colors.value[i].isLocked) {
      result.push(colors.value[i]);
    } else {
      let nextColor = harmonyColors[harmonyIndex];
      
      while (colors.value.some(c => c.isLocked && c.hex === nextColor) && harmonyIndex < harmonyColors.length - 1) {
        harmonyIndex++;
        nextColor = harmonyColors[harmonyIndex];
      }

      result.push({ 
        hex: nextColor || generateRandomHex(),
        isLocked: false 
      });
      harmonyIndex++;
    }
  }
  
  colors.value = result;
};

const toggleLock = (index) => {
  if (colors.value[index]) {
    colors.value[index].isLocked = !colors.value[index].isLocked;
  }
};

const savePalette = () => {
  const name = prompt('Название палитры:', `Палитра ${new Date().toLocaleDateString()}`);
  if (!name) return;

  const saved = JSON.parse(localStorage.getItem('palettes') || '[]');
  saved.unshift({
    id: Date.now(),
    name,
    colors: colors.value.map(c => c.hex),
    tags: [harmonyMode.value],
    favorite: false,
    date: new Date().toLocaleDateString()
  });
  localStorage.setItem('palettes', JSON.stringify(saved));
  alert('Палитра сохранена в библиотеку!');
};

const handleKey = (e) => {
  if (e.code === 'Space' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
    e.preventDefault();
    generatePalette();
  }
};

onMounted(() => {
  if (route.query.palette) {
    const hexes = route.query.palette.split('-');
    colorCount.value = hexes.length;
    colors.value = hexes.map(h => ({ hex: '#' + h, isLocked: true }));
  } else {
    generatePalette();
  }
  window.addEventListener('keydown', handleKey);
});

onUnmounted(() => window.removeEventListener('keydown', handleKey));

watch(colorCount, generatePalette);
</script>

<style scoped>
.generator-layout {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 20px;
  padding-bottom: 40px; 
}

@media (max-width: 900px) {
  .generator-layout { grid-template-columns: 1fr; }
}

.sidebar {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: var(--shadow);
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: fit-content;
}

.panel h3 { margin-top: 0; font-size: 1.1rem; color: var(--accent); border-bottom: 2px solid #eee; padding-bottom: 10px; }

.control-group { margin-bottom: 15px; }
.control-group label { display: block; margin-bottom: 8px; font-weight: 500; font-size: 0.9rem; }
.control-group select, .control-group input { width: 100%; padding: 8px; border-radius: 6px; border: 1px solid #ddd; }

.toggle-group { display: flex; background: #eee; padding: 4px; border-radius: 6px; }
.toggle-group button { flex: 1; padding: 6px; font-size: 0.8rem; background: transparent; }
.toggle-group button.active { background: white; shadow: 0 1px 2px rgba(0,0,0,0.1); border-radius: 4px; }

.actions { display: flex; flex-direction: column; gap: 12px; margin-top: 10px; }

.btn { 
  width: 100%; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  gap: 10px; 
  padding: 14px;
  font-size: 1rem;
  border-radius: 8px;
  font-weight: 600;
  transition: transform 0.1s, opacity 0.2s;
}

.btn:active { transform: scale(0.98); }

.btn-save { 
  background: var(--accent); 
  color: white; 
  box-shadow: 0 4px 6px rgba(53, 73, 94, 0.2); 
}

.btn-export { 
  background: white; 
  border: 2px solid var(--accent); 
  color: var(--accent); 
}
.btn-export:hover { background: #f8f9fa; }

.workspace {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.palette-container {
  display: grid;
  height: 50vh;
  min-height: 300px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: var(--shadow);
}

.gen-trigger {
  background: white;
  border: 2px dashed #cbd5e0;
  color: #718096;
  padding: 15px;
  border-radius: 8px;
  font-size: 0.9rem;
  transition: all 0.2s;
  width: 100%;
  cursor: pointer;
}
.gen-trigger:hover { border-color: var(--primary); color: var(--primary); background: #f0fff4; }
</style>