import { rowOf, rowsOf, db } from './db.ts'
import { transactionFromRow, transactionToRow } from './rows.ts'
import type { AppTransaction, TransactionInput } from '../types.ts'

const table = 'app-transaction'

export async function insertTransaction(transaction: TransactionInput) {
  const { error } = await db().from(table).insert(transactionToRow(transaction))
  if (error) throw error
}

export async function getTransactions() {
  const { data, error } = await db().from(table).select().order('created-at')
  if (error) throw error
  return rowsOf(data).map(transactionFromRow)
}

export async function getTransactionsByEntity(entityName: string) {
  const { data, error } = await db()
    .from(table)
    .select()
    .eq('entity-name', entityName)
    .order('created-at')
  if (error) throw error
  return rowsOf(data).map(transactionFromRow)
}

export async function getTransactionById(id: string) {
  const { data, error } = await db().from(table).select().eq('id', id).single()
  if (error) throw error
  return transactionFromRow(rowOf(data))
}

export async function deleteTransaction(id: string) {
  const { error } = await db().from(table).delete().eq('id', id)
  if (error) throw error
}

export async function updateTransaction(transaction: AppTransaction) {
  const { error } = await db()
    .from(table)
    .update(transactionToRow(transaction))
    .eq('id', transaction.id)
  if (error) throw error
}
