import { rowOf, rowsOf, db } from './db.ts'
import { productFromRow, productToRow } from './rows.ts'
import type { Product, ProductInput } from '../types.ts'

const table = 'product'

export async function insertProduct(product: ProductInput) {
  const { error } = await db().from(table).insert(productToRow(product))
  if (error) throw error
}

export async function getProducts() {
  const { data, error } = await db().from(table).select().order('created-at')
  if (error) throw error
  return rowsOf(data).map(productFromRow)
}

export async function getProductById(id: string) {
  const { data, error } = await db().from(table).select().eq('id', id).single()
  if (error) throw error
  return productFromRow(rowOf(data))
}

export async function updateProduct(product: Product) {
  const { error } = await db()
    .from(table)
    .update(productToRow(product))
    .eq('id', product.id)
  if (error) throw error
}

export async function deleteProduct(id: string) {
  const { error } = await db().from(table).delete().eq('id', id)
  if (error) throw error
}
