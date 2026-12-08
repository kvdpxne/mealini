import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import {useFridgeStore} from '@/stores/fridge.store'
import {useShoppingStore} from '@/stores/shopping.store'
import {useFormatters} from '@/lib/formatters'

export function useAiPrompt() {
  const {t} = useI18n()
  const {formatQuantity} = useFormatters()
  const fridgeStore = useFridgeStore()
  const shoppingStore = useShoppingStore()

  const prompt = computed(() => {
    const fridge = fridgeStore.items.map(i => `- ${i.name}: ${formatQuantity(i.quantity, i.unit)}`).join('\n')
    const shopping = shoppingStore.toBuy.map(i => `- ${i.name} (${formatQuantity(i.quantity, i.unit)})`).join('\n')
    return t('ai.promptTemplate', {
      fridge: fridge || t('ai.promptEmptyFridge'),
      shopping: shopping || t('ai.promptEmptyShopping'),
    })
  })

  return {prompt}
}