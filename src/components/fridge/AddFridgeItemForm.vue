<script setup lang="ts">
import {ref} from 'vue'
import {useFridgeStore} from '@/stores/fridge.store'
import {useAuthStore} from '@/stores/auth.store'
import {useUserPreferences} from '@/composables/useUserPreferences'
import {PRODUCT_CATEGORIES} from '@/lib/productCategories'
import {UNITS} from '@/lib/units'
import {LIMITS, NAME_MAX_LENGTH} from '@/lib/validation'

const fridgeStore = useFridgeStore()
const authStore = useAuthStore()
const {preferences} = useUserPreferences()

const name = ref('')
const category = ref<string>('')
const quantity = ref<number>(1)
const unit = ref('szt')
const expiryDate = ref('')
const note = ref('')
const submitting = ref(false)
const localError = ref<string | null>(null)
const emit = defineEmits<{ (e: 'added'): void }>()

async function handleSubmit() {
  if (!authStore.householdId || !name.value.trim()) return
  submitting.value = true
  localError.value = null
  try {
    await fridgeStore.addItem({
      household_id: authStore.householdId,
      name: name.value.trim(),
      category: category.value || null,
      quantity: quantity.value,
      unit: unit.value,
      expiry_date: expiryDate.value || null,
      note: note.value.trim() || null,
    })
    emit('added');
    if (preferences.value.clearInputAfterAdd) {
      name.value = ''
      category.value = ''
      quantity.value = 1
      unit.value = 'szt'
      expiryDate.value = ''
      note.value = ''
    }
  } catch (e) {
    localError.value = e instanceof Error ? e.message : 'Błąd dodawania'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="add-form" @submit.prevent="handleSubmit">
    <input
      v-model="name"
      type="text"
      placeholder="Nazwa produktu"
      required
      :maxlength="NAME_MAX_LENGTH"
    />
    <select v-model="category" title="Kategoria">
      <option value="">Bez kategorii</option>
      <option v-for="c in PRODUCT_CATEGORIES" :key="c.value" :value="c.value">{{ c.label }}</option>
    </select>
    <input v-model.number="quantity" type="number" min="0.01" step="0.01" placeholder="Ilość"/>
    <select v-model="unit">
      <option v-for="u in UNITS" :key="u" :value="u">{{ u }}</option>
    </select>
    <input v-model="expiryDate" type="date" title="Data ważności (opcjonalnie)"/>
    <input
      v-model="note"
      type="text"
      :maxlength="LIMITS.note"
      placeholder="Notatka (opcjonalnie)"
      class="add-form__note"
    />
    <button type="submit" :disabled="submitting">
      {{ submitting ? 'Dodawanie...' : 'Dodaj do lodówki' }}
    </button>
    <p v-if="localError" class="error">{{ localError }}</p>
  </form>
</template>

<style scoped>
.add-form {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  padding: 1rem;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.add-form__note {
  flex: 1 1 100%;
  min-width: 160px;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 0.9rem;
}

.add-form input, .add-form select {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 0.9rem;
}

.add-form input[type="text"] {
  flex: 1;
  min-width: 160px;
}

.add-form input[type="number"] {
  width: 80px;
}

.add-form button {
  padding: 0.5rem 1rem;
  background: #0a7;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.add-form button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  flex-basis: 100%;
  color: #c00;
  font-size: 0.85rem;
  margin: 0;
}

@media (max-width: 640px) {
  .add-form {
    flex-direction: column;
    align-items: stretch;
  }

  .add-form input[type="text"],
  .add-form input[type="number"],
  .add-form select,
  .add-form button {
    width: 100%;
  }
}
</style>