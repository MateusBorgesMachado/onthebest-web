import { supabase } from '../lib/supabase.ts'
import type { Row } from './rows.ts'

export function db() {
  if (!supabase) throw new Error('Supabase não configurado.')
  return supabase
}

export function rowsOf(data: unknown) {
  return (data ?? []) as Row[]
}

export function rowOf(data: unknown) {
  return data as Row
}
