import { rowOf, rowsOf, db } from './db.ts'
import { representativeFromRow, representativeToRow } from './rows.ts'
import type { Representative, RepresentativeInput } from '../types.ts'

const table = 'representative'

export async function insertRepresentative(representative: RepresentativeInput) {
  const { error } = await db().from(table).insert(representativeToRow(representative))
  if (error) throw error
}

export async function getRepresentatives() {
  const { data, error } = await db().from(table).select().order('created-at')
  if (error) throw error
  return rowsOf(data).map(representativeFromRow)
}

export async function getRepresentativeById(id: string) {
  const { data, error } = await db().from(table).select().eq('id', id).single()
  if (error) throw error
  return representativeFromRow(rowOf(data))
}

export async function updateRepresentative(representative: Representative) {
  const { error } = await db()
    .from(table)
    .update(representativeToRow(representative))
    .eq('id', representative.id)
  if (error) throw error
}

export async function deleteRepresentative(id: string) {
  const { error } = await db().from(table).delete().eq('id', id)
  if (error) throw error
}
