<template>
  <div class="wheel-wrapper">
    <h4>Цветовой круг</h4>
    <canvas ref="canvas" width="220" height="220"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { hexToRgb, rgbToHsl } from '../utils/colorUtils';

const props = defineProps({
  colors: { type: Array, required: true }
});

const canvas = ref(null);

const draw = () => {
  if (!canvas.value) return;
  const ctx = canvas.value.getContext('2d');
  const size = 220;
  const center = size / 2;
  const radius = size / 2 - 10;

  ctx.clearRect(0, 0, size, size);

  for (let i = 0; i < 360; i++) {
    const startRad = (i - 2) * Math.PI / 180;
    const endRad = (i) * Math.PI / 180;
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, radius, startRad, endRad);
    ctx.fillStyle = `hsl(${i}, 100%, 50%)`;
    ctx.fill();
  }

  ctx.beginPath();
  ctx.arc(center, center, radius * 0.3, 0, 2 * Math.PI);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  props.colors.forEach(c => {
    const rgb = hexToRgb(c.hex);
    const [h, s] = rgbToHsl(rgb.r, rgb.g, rgb.b);
    
    const angle = h * Math.PI / 180;
    
    const minDist = radius * 0.35;
    const maxDist = radius * 0.9;
    const dist = minDist + (s / 100) * (maxDist - minDist);
    
    const x = center + Math.cos(angle) * dist;
    const y = center + Math.sin(angle) * dist;

    ctx.beginPath();
    ctx.arc(x, y, 6, 0, 2 * Math.PI);
    ctx.fillStyle = c.hex;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
  });
};

watch(() => props.colors, draw, { deep: true });
onMounted(draw);
</script>

<style scoped>
.wheel-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 20px 0;
}
h4 { margin: 0 0 10px 0; color: #666; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 1px; }
canvas { border-radius: 50%; box-shadow: var(--shadow); }
</style>