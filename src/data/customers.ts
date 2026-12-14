import { rowOf, rowsOf, db } from './db.ts'
import { customerFromRow, customerToRow } from './rows.ts'
import type { Customer, CustomerInput } from '../types.ts'

const table = 'customer'

export async function insertCustomer(customer: CustomerInput) {
  const { error } = await db().from(table).insert(customerToRow(customer))
  if (error) throw error
}

export async function getCustomers() {
  const { data, error } = await db().from(table).select().order('created-at')
  if (error) throw error
  return rowsOf(data).map(customerFromRow)
}

export async function getCustomerById(id: string) {
  const { data, error } = await db().from(table).select().eq('id', id).single()
  if (error) throw error
  return customerFromRow(rowOf(data))
}

export async function updateCustomer(customer: Customer) {
  const { error } = await db()
    .from(table)
    .update(customerToRow(customer))
    .eq('id', customer.id)
  if (error) throw error
}

export async function deleteCustomer(id: string) {
  const { error } = await db().from(table).delete().eq('id', id)
  if (error) throw error
}
