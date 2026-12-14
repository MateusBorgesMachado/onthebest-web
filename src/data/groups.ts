import { rowsOf, db } from './db.ts'
import { groupFromRow, subgroupFromRow } from './rows.ts'

const groupTable = 'product-group'
const subgroupTable = 'product-subgroup'

export async function insertGroup(name: string) {
  const { error } = await db().from(groupTable).insert({ name })
  if (error) throw error
}

export async function getGroups() {
  const { data, error } = await db().from(groupTable).select().order('name')
  if (error) throw error
  return rowsOf(data).map(groupFromRow)
}

export async function deleteGroup(id: string) {
  const { error } = await db().from(groupTable).delete().eq('id', id)
  if (error) throw error
}

export async function insertSubgroup(name: string, groupId: string) {
  const { error } = await db().from(subgroupTable).insert({
    name,
    'group-id': groupId,
  })
  if (error) throw error
}

export async function getSubgroups() {
  const { data, error } = await db().from(subgroupTable).select().order('name')
  if (error) throw error
  return rowsOf(data).map(subgroupFromRow)
}

export async function getSubgroupsByGroup(groupId: string) {
  const { data, error } = await db()
    .from(subgroupTable)
    .select()
    .eq('group-id', groupId)
    .order('name')
  if (error) throw error
  return rowsOf(data).map(subgroupFromRow)
}

export async function deleteSubgroup(id: string) {
  const { error } = await db().from(subgroupTable).delete().eq('id', id)
  if (error) throw error
}
