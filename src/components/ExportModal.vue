<template>
  <div class="overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3>Экспорт палитры</h3>
        <button class="close-icon" @click="$emit('close')">×</button>
      </div>

      <div class="tabs">
        <button v-for="t in tabs" :key="t" :class="{active: format === t}" @click="format = t">
          {{ t.toUpperCase() }}
        </button>
      </div>

      <div class="code-block">
        <textarea readonly ref="textarea" :value="output"></textarea>
      </div>

      <div class="modal-footer">
        <button class="btn btn-primary" @click="copy">Копировать код</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps(['colors']);
const emit = defineEmits(['close']);
const format = ref('css');
const tabs = ['css', 'scss', 'tailwind', 'json', 'url'];

const output = computed(() => {
  const hexes = props.colors.map(c => c.hex);
  switch(format.value) {
    case 'css':
      return `:root {\n${hexes.map((c, i) => `  --color-${i+1}: ${c};`).join('\n')}\n}`;
    case 'scss':
      return hexes.map((c, i) => `$color-${i+1}: ${c};`).join('\n');
    case 'tailwind':
      return `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n${hexes.map((c, i) => `        'brand-${i+1}': '${c}',`).join('\n')}\n      }\n    }\n  }\n}`;
    case 'json':
      return JSON.stringify(hexes, null, 2);
    case 'url':
      return `${window.location.origin}${window.location.pathname}?palette=${hexes.map(c => c.replace('#','')).join('-')}`;
    default: return '';
  }
});

const copy = async () => {
  await navigator.clipboard.writeText(output.value);
  alert('Скопировано!');
};
</script>

<style scoped>
.overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.6);
  display: flex; align-items: center; justify-content: center; z-index: 1000;
  backdrop-filter: blur(2px);
}

.modal {
  background: white; width: 600px; max-width: 90%;
  border-radius: 16px; overflow: hidden;
  box-shadow: 0 20px 40px rgba(0,0,0,0.2);
  display: flex; flex-direction: column;
}

.modal-header {
  padding: 20px 24px; border-bottom: 1px solid #eee;
  display: flex; justify-content: space-between; align-items: center;
}

.modal-header h3 { margin: 0; font-size: 1.25rem; color: #2c3e50; }

.close-icon { 
  background: none; border: none; font-size: 28px; color: #999; 
  padding: 0; line-height: 1; cursor: pointer; transition: color 0.2s;
}
.close-icon:hover { color: #333; }

.tabs {
  display: flex; padding: 12px 24px; gap: 8px; background: #f8f9fa;
  overflow-x: auto; border-bottom: 1px solid #eee;
}

.tabs button {
  padding: 8px 16px; background: white; border: 1px solid #ddd; border-radius: 6px;
  font-size: 0.9rem; color: #666; font-weight: 500; transition: all 0.2s;
}

.tabs button.active {
  background: var(--primary); color: white; border-color: var(--primary);
  box-shadow: 0 2px 4px rgba(66, 184, 131, 0.2);
}

.code-block { padding: 0; flex-grow: 1; }

textarea {
  width: 100%; height: 300px; padding: 24px; border: none; resize: none;
  font-family: 'Fira Code', 'Consolas', monospace; font-size: 0.95rem; line-height: 1.5;
  background: #282c34; color: #abb2bf; outline: none; display: block;
}

.modal-footer { 
  padding: 20px 24px; border-top: 1px solid #eee; background: white;
  text-align: right;
}

.btn-primary { 
  background: var(--primary); color: white; 
  padding: 12px 24px;
  font-size: 1rem;
  border-radius: 8px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: transform 0.1s, box-shadow 0.2s;
  box-shadow: 0 4px 6px rgba(66, 184, 131, 0.25);
}

.btn-primary:hover {
  background: #3aa876;
  transform: translateY(-1px);
}

.btn-primary:active {
  transform: translateY(0);
}
</style>