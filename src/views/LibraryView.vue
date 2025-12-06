<template>
  <div class="library container">
    <div class="library-header">
      <h1>Библиотека палитр</h1>
      <div class="filters">
        <input v-model="search" placeholder="🔍 Поиск..." class="search-input" />
        <select v-model="filterTag">
          <option value="">Все типы</option>
          <option value="random">Случайный</option>
          <option value="analogous">Аналогичные</option>
          <option value="monochromatic">Монохром</option>
          <option value="triadic">Триада</option>
          <option value="complementary">Комплементарный</option>
          <option value="calm">Спокойное</option>
          <option value="energetic">Энергичное</option>
          <option value="professional">Строгое</option>
        </select>
        <button @click="showFavorites = !showFavorites" :class="{active: showFavorites}" class="fav-filter">
          ⭐ Избранное
        </button>
      </div>
    </div>

    <div v-if="filteredPalettes.length === 0" class="empty-state">
      <h3>Тут пока пусто 🕵️‍♂️</h3>
      <p>Создайте и сохраните палитру в Генераторе.</p>
    </div>

    <div class="grid">
      <div v-for="p in filteredPalettes" :key="p.id" class="palette-card">
        <div class="card-header">
          <span class="palette-name">{{ p.name }}</span>
          <button class="star-btn" @click="toggleFav(p.id)" :class="{active: p.favorite}">
            {{ p.favorite ? '★' : '☆' }}
          </button>
        </div>
        
        <div class="mini-palette" @click="openPalette(p)">
          <div v-for="c in p.colors" :key="c" :style="{background: c}" class="strip"></div>
        </div>

        <div class="card-footer">
          <span class="tag">{{ getTagName(p.tags[0]) }}</span>
          <span class="date">{{ p.date }}</span>
          <button class="del-btn" @click="remove(p.id)">Удалить</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const palettes = ref([]);
const search = ref('');
const filterTag = ref('');
const showFavorites = ref(false);

const getTagName = (tag) => {
  const map = {
    'random': 'Случайный',
    'analogous': 'Аналогичные',
    'monochromatic': 'Монохром',
    'triadic': 'Триада',
    'complementary': 'Комплементарный',
    'calm': 'Спокойное',
    'energetic': 'Энергичное',
    'professional': 'Строгое'
  };
  return map[tag] || tag;
};

const load = () => {
  palettes.value = JSON.parse(localStorage.getItem('palettes') || '[]');
};

const filteredPalettes = computed(() => {
  return palettes.value.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.value.toLowerCase());
    const matchTag = filterTag.value ? p.tags.includes(filterTag.value) : true;
    const matchFav = showFavorites.value ? p.favorite : true;
    return matchSearch && matchTag && matchFav;
  });
});

const toggleFav = (id) => {
  const p = palettes.value.find(x => x.id === id);
  if(p) p.favorite = !p.favorite;
  save();
};

const remove = (id) => {
  if(confirm('Удалить эту палитру?')) {
    palettes.value = palettes.value.filter(x => x.id !== id);
    save();
  }
};

const save = () => localStorage.setItem('palettes', JSON.stringify(palettes.value));

const openPalette = (p) => {
  const str = p.colors.map(c => c.replace('#','')).join('-');
  router.push(`/?palette=${str}`);
};

onMounted(load);
</script>

<style scoped>
.library-header { 
  display: flex; justify-content: space-between; align-items: center; margin: 40px 0; flex-wrap: wrap; gap: 20px;
}
.filters { display: flex; gap: 10px; align-items: center; }

.search-input, select { 
  padding: 10px 14px; border: 1px solid #ddd; border-radius: 8px; font-size: 0.95rem;
  outline-color: var(--primary);
}

.fav-filter { 
  background: white; border: 1px solid #ddd; color: #555; 
  padding: 10px 16px; border-radius: 8px; font-weight: 500; font-size: 0.95rem;
}
.fav-filter.active { 
  background: #f1c40f; color: white; border-color: #f1c40f; 
  box-shadow: 0 2px 5px rgba(241, 196, 15, 0.3);
}

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 25px; }

.palette-card {
  background: white; padding: 20px; border-radius: 12px;
  box-shadow: var(--shadow); transition: transform 0.2s, box-shadow 0.2s;
  display: flex; flex-direction: column;
}
.palette-card:hover { transform: translateY(-4px); box-shadow: 0 10px 20px rgba(0,0,0,0.08); }

.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
.palette-name { font-weight: 700; font-size: 1.1rem; color: #2c3e50; }
.star-btn { font-size: 1.5rem; background: none; color: #e0e0e0; padding: 0; transition: color 0.2s; }
.star-btn.active { color: #f1c40f; }
.star-btn:hover { transform: scale(1.1); }

.mini-palette {
  height: 100px; display: flex; border-radius: 8px; overflow: hidden; cursor: pointer;
  box-shadow: inset 0 0 0 1px rgba(0,0,0,0.05); margin-bottom: 15px;
}
.strip { flex: 1; transition: flex 0.2s; }
.mini-palette:hover .strip { flex: 1.5; }

.card-footer {
  display: flex; justify-content: space-between; align-items: center; margin-top: auto;
  font-size: 0.85rem; color: #888;
}
.tag { background: #f0f2f5; padding: 4px 10px; border-radius: 20px; font-weight: 500; color: #666; }

.del-btn { 
  color: #e74c3c; background: rgba(231, 76, 60, 0.1); 
  font-size: 0.85rem; padding: 6px 12px; border-radius: 6px; font-weight: 600;
  transition: background 0.2s;
}
.del-btn:hover { background: rgba(231, 76, 60, 0.2); }

.empty-state { text-align: center; margin-top: 100px; color: #999; }
.empty-state h3 { color: #2c3e50; margin-bottom: 10px; font-size: 1.5rem; }
</style>