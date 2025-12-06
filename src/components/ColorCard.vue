<template>
  <div 
    class="color-card" 
    :style="{ backgroundColor: color.hex }"
    @click="copyToClipboard"
  >
    <div class="color-content" :class="{ 'light-text': isDark }">
      <span class="color-value" :class="{ 'small-text': format === 'rgb' }">
      {{ format === 'hex' ? color.hex : rgbString }}
      </span>
      
      <div class="badges">
        <span class="badge" title="Контрастность с белым">
           WCAG: {{ contrastLevel }}
        </span>
      </div>

      <button 
        class="lock-btn" 
        @click.stop="$emit('toggle-lock')"
        :title="color.isLocked ? 'Разблокировать' : 'Закрепить'"
      >
        <span v-if="color.isLocked">🔒</span>
        <span v-else class="unlock-icon">🔓</span>
      </button>
    </div>
    
    <div v-if="showCopied" class="copied-toast">Скопировано!</div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { hexToRgb, getContrastRatio, getAccessibilityLevel } from '../utils/colorUtils';

const props = defineProps({
  color: { type: Object, required: true },
  format: { type: String, default: 'hex' }
});

defineEmits(['toggle-lock']);
const showCopied = ref(false);

const rgb = computed(() => hexToRgb(props.color.hex));
const rgbString = computed(() => `rgb(${rgb.value.r}, ${rgb.value.g}, ${rgb.value.b})`);

const isDark = computed(() => {
  return getContrastRatio(props.color.hex, '#FFFFFF') >= 4.5;
});

const contrastLevel = computed(() => {
  const ratio = getContrastRatio(props.color.hex, isDark.value ? '#FFFFFF' : '#000000');
  return getAccessibilityLevel(ratio);
});

const copyToClipboard = () => {
  const text = props.format === 'hex' ? props.color.hex : rgbString.value;
  navigator.clipboard.writeText(text);
  showCopied.value = true;
  setTimeout(() => showCopied.value = false, 1500);
};
</script>

<style scoped>
.color-card {
  height: 100%;
  min-height: 300px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  position: relative;
  cursor: pointer;
  box-shadow: var(--shadow);
  transition: transform 0.2s, z-index 0.2s;
  padding: 10px;
  text-align: center;
}

.color-card:hover {
  transform: scale(1.05);
  z-index: 10;
  box-shadow: 0 10px 15px -3px rgba(0,0,0,0.2);
}

.color-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: #000;
  width: 100%;
}

.color-content.light-text {
  color: #fff;
}

.color-value {
  font-size: 1.5rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 1px;
  word-break: break-word; 
  max-width: 100%;
  line-height: 1.2;
}

.color-value.small-text {
  font-size: 1.1rem;
}

.badges {
  display: flex;
  gap: 5px;
}

.badge {
  font-size: 0.75rem;
  padding: 4px 8px;
  border-radius: 12px;
  background: rgba(255,255,255,0.25);
  backdrop-filter: blur(4px);
  font-weight: 600;
}

.lock-btn {
  background: transparent;
  font-size: 1.8rem;
  padding: 10px;
  margin-top: 10px;
  opacity: 0.6;
  transition: opacity 0.2s;
}

.color-card:hover .lock-btn,
.lock-btn:hover {
  opacity: 1;
}

.unlock-icon {
  opacity: 0; 
}

.color-card:hover .unlock-icon {
  opacity: 0.5;
}

.copied-toast {
  position: absolute;
  bottom: 30px;
  background: rgba(0,0,0,0.8);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
  animation: fadeUp 0.3s ease;
  pointer-events: none;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>