import {ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {recipeService, type RecipeSuggestion} from '@/services/recipe.service'
import {useFridgeStore} from '@/stores/fridge.store'

export function useRecipeSuggestions() {
  const {t} = useI18n()
  const fridgeStore = useFridgeStore()
  const recipes = ref<RecipeSuggestion[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function search() {
    const ingredients = Array.from(new Set(fridgeStore.items.map(i => i.name.toLowerCase())))
    if (ingredients.length === 0) {
      error.value = t('recipes.spoonacular.noFridge')
      return
    }

    loading.value = true
    error.value = null
    try {
      recipes.value = await recipeService.findByIngredients(ingredients)
    } catch (e) {
      error.value = e instanceof Error ? e.message : t('errors.generic')
    } finally {
      loading.value = false
    }
  }

  return {recipes, loading, error, search}
}