import {ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {useToastStore} from '@/stores/toast.store'
import {AppError} from '@/lib/errors'

interface ActionOptions<T> {
  success?: string | ((result: T) => string)
}

export function useAsyncAction() {
  const toast = useToastStore()
  const {t} = useI18n()
  const pending = ref(false)

  function formatError(e: unknown): string {
    if (e instanceof AppError) {
      const params: Record<string, unknown> = {...e.params}
      const labelKey = params.labelKey
      if (typeof labelKey === 'string') {
        params.label = t(labelKey)
        delete params.labelKey
      }
      return t(`errors.${e.code}`, params)
    }
    if (e instanceof Error) return e.message
    return t('errors.ERR_UNKNOWN')
  }

  async function run<T>(
    fn: () => Promise<T>,
    opts: ActionOptions<T> = {},
  ): Promise<T | undefined> {
    pending.value = true
    try {
      const result = await fn()
      if (opts.success) {
        const message = typeof opts.success === 'function' ? opts.success(result) : opts.success
        toast.show(message, 'success')
      }
      return result
    } catch (e) {
      toast.show(formatError(e), 'error')
      return undefined
    } finally {
      pending.value = false
    }
  }

  return {run, pending, formatError}
}