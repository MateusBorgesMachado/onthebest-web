export type Product = {
  id: string
  name: string
  category: string
  subcategory: string
  costPrice: number
  finalPrice: number
  lastPurchaseDate: string
  stockQuantity: number
}

export type ProductInput = Omit<Product, 'id'>

export type Customer = {
  id: string
  name: string
  status: string
  contactNumber: string
  lastPurchaseDate: string
  totalSpent: number
}

export type CustomerInput = Omit<Customer, 'id'>

export type Representative = {
  id: string
  storeName: string
  repName: string
  address: string
  contactNumber: string
  email: string
}

export type RepresentativeInput = Omit<Representative, 'id'>

export type AppTransaction = {
  id: string
  type: string
  entityName: string
  date: string
  totalValue: number
  itemCount: number
}

export type TransactionInput = Omit<AppTransaction, 'id'>

export type ProductGroup = {
  id: string
  name: string
}

export type ProductSubgroup = {
  id: string
  name: string
  groupId: string
}

export const CUSTOMER_STATUSES = ['Novo', 'Frequente', 'VIP'] as const
