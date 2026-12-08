import {supabase} from '@/lib/supabaseClient'
import type {ShoppingListItem} from '@/types/database.types'
import {normalizeName} from '@/lib/validation'
import {validateShoppingItemInput} from '@/lib/validators/shopping.validator'
import {AppError, classifyDbError} from '@/lib/errors'

export const shoppingService = {
  async getItems(householdId: string): Promise<ShoppingListItem[]> {
    const {data, error} = await supabase.from('shopping_list_items').select('*')
      .eq('household_id', householdId).order('is_bought', {ascending: true}).order('created_at', {ascending: false})
    if (error) throw new AppError(classifyDbError(error.code))
    return data ?? []
  },

  async addItem(item: {
    household_id: string;
    name: string;
    quantity: number;
    unit: string;
    note?: string | null
  }): Promise<ShoppingListItem> {
    const validated = validateShoppingItemInput({
      name: item.name, quantity: item.quantity, unit: item.unit, note: item.note ?? null,
    })
    const {data: existing} = await supabase.from('shopping_list_items').select('id, name')
      .eq('household_id', item.household_id)
      .eq('name_normalized', normalizeName(validated.name))
      .eq('is_bought', false).maybeSingle()
    if (existing) throw new AppError('ERR_DUPLICATE_SHOPPING', {name: existing.name})

    const {data, error} = await supabase.from('shopping_list_items').insert({
      household_id: item.household_id,
      name: validated.name, quantity: validated.quantity, unit: validated.unit, note: validated.note,
    }).select().single()

    if (error) {
      if (error.code === '23505') throw new AppError('ERR_DUPLICATE_SHOPPING', {name: validated.name})
      throw new AppError(classifyDbError(error.code))
    }
    return data
  },

  async toggleBought(id: string, isBought: boolean): Promise<ShoppingListItem> {
    const {
      data,
      error
    } = await supabase.from('shopping_list_items').update({is_bought: isBought}).eq('id', id).select().single()
    if (error) throw new AppError(classifyDbError(error.code))
    return data
  },

  async updateItem(id: string, updates: Partial<Pick<ShoppingListItem, 'name' | 'quantity' | 'unit' | 'note'>>): Promise<ShoppingListItem> {
    const payload: Partial<ShoppingListItem> = {...updates}
    if (payload.name !== undefined) payload.name = validateShoppingItemInput({
      name: payload.name,
      quantity: 1,
      unit: 'szt',
      note: null
    }).name
    if (payload.quantity !== undefined && (!Number.isFinite(payload.quantity) || payload.quantity <= 0)) throw new AppError('ERR_QTY_POSITIVE')
    if (payload.unit !== undefined && (!payload.unit.trim() || payload.unit.length > 20)) throw new AppError('ERR_UNIT_REQUIRED')

    if (payload.name !== undefined) {
      const {data: current} = await supabase.from('shopping_list_items').select('household_id, is_bought').eq('id', id).single()
      if (current && !current.is_bought) {
        const {data: existing} = await supabase.from('shopping_list_items').select('id, name')
          .eq('household_id', current.household_id)
          .eq('name_normalized', normalizeName(payload.name))
          .eq('is_bought', false).neq('id', id).maybeSingle()
        if (existing) throw new AppError('ERR_DUPLICATE_SHOPPING', {name: existing.name})
      }
    }

    const {data, error} = await supabase.from('shopping_list_items').update(payload).eq('id', id).select().single()
    if (error) {
      if (error.code === '23505') throw new AppError('ERR_DUPLICATE_SHOPPING', {name: payload.name ?? ''})
      throw new AppError(classifyDbError(error.code))
    }
    return data
  },

  async deleteItem(id: string): Promise<void> {
    const {error} = await supabase.from('shopping_list_items').delete().eq('id', id)
    if (error) throw new AppError(classifyDbError(error.code))
  },

  async restoreItem(item: ShoppingListItem): Promise<ShoppingListItem> {
    const {data, error} = await supabase.from('shopping_list_items').insert({
      id: item.id, household_id: item.household_id, name: item.name,
      quantity: item.quantity, unit: item.unit, is_bought: item.is_bought, created_at: item.created_at,
    }).select().single()
    if (error) {
      if (error.code === '23505') throw new AppError('ERR_DUPLICATE_SHOPPING', {name: item.name})
      throw new AppError(classifyDbError(error.code))
    }
    return data
  },

  async clearBought(householdId: string): Promise<void> {
    const {error} = await supabase.from('shopping_list_items').delete().eq('household_id', householdId).eq('is_bought', true)
    if (error) throw new AppError(classifyDbError(error.code))
  },

  async moveToFridge(itemId: string): Promise<void> {
    const {error} = await supabase.rpc('move_shopping_item_to_fridge', {item_id: itemId})
    if (error) throw new AppError(classifyDbError(error.code))
  },

  async moveAllBoughtToFridge(householdId: string): Promise<number> {
    const {data, error} = await supabase.rpc('move_bought_shopping_items_to_fridge', {p_household_id: householdId})
    if (error) throw new AppError(classifyDbError(error.code))
    return data as number
  },
}