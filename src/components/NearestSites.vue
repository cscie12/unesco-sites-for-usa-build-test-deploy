<script setup>
import { ref, computed } from 'vue';
import { findNearest } from '../lib/nearest.js';
import { getLocation, CITIES } from '../lib/location.js';

const props = defineProps({
  sites: { type: Array, required: true },
});

const here = ref(null); // { lat, lon } once we know it
const status = ref('idle'); // 'idle' | 'locating' | 'error'
const message = ref('');
const selectedCity = ref('');

const nearest = computed(() => (here.value ? findNearest(props.sites, here.value, 5) : []));

async function useMyLocation() {
  status.value = 'locating';
  message.value = 'Finding you…';
  try {
    here.value = await getLocation();
    selectedCity.value = '';
    status.value = 'idle';
    message.value = 'Using your location.';
  } catch (err) {
    status.value = 'error';
    message.value = 'Could not get your location. Pick a city instead.';
  }
}

function useCity() {
  const city = CITIES.find((c) => c.name === selectedCity.value);
  if (!city) return;
  here.value = { lat: city.lat, lon: city.lon };
  status.value = 'idle';
  message.value = `Using ${city.name}.`;
}
</script>

<template>
  <section class="nearest">
    <h2>Closest to you</h2>

    <div class="controls">
      <button type="button" data-cy="use-location" @click="useMyLocation"
              :disabled="status === 'locating'">
        Use my location
      </button>

      <label>
        or pick a city:
        <select data-cy="city-select" v-model="selectedCity" @change="useCity">
          <option value="" disabled>Choose…</option>
          <option v-for="city in CITIES" :key="city.name" :value="city.name">
            {{ city.name }}
          </option>
        </select>
      </label>
    </div>

    <p v-if="message" data-cy="status" :class="{ error: status === 'error' }">{{ message }}</p>

    <ol v-if="nearest.length" data-cy="results">
      <li v-for="site in nearest" :key="site.name">
        <strong>{{ site.name }}</strong> ({{ site.state }}) —
        {{ Math.round(site.miles).toLocaleString() }} miles
      </li>
    </ol>
  </section>
</template>

<style scoped>
.nearest {
  border: 2px solid #1a5f7a;
  border-radius: 8px;
  padding: 1rem 1.25rem;
  margin: 1.5rem 0;
  background: #f3f9fb;
}
.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
}
button {
  padding: 0.5rem 1rem;
  font: inherit;
  cursor: pointer;
}
.error {
  color: #b00020;
}
</style>
