<script setup lang="ts">
import {useI18n} from 'vue-i18n'
import MapUploader from './MapUploader.vue'

defineProps<{ mapUrl: string | null }>()
const emit = defineEmits<{
  (e: 'upload', file: File): void
  (e: 'remove'): void
}>()
const {t} = useI18n()
</script>

<template>
  <section class="card">
    <h2>{{ t('stores.detail.mapHeading') }}</h2>
    <MapUploader :map-url="mapUrl" @upload="emit('upload', $event)" @remove="emit('remove')"/>
  </section>
</template>

<style scoped>
.card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 1.25rem 1.5rem;
}

.card h2 {
  margin: 0 0 0.75rem;
  font-size: 1.05rem;
}
</style>