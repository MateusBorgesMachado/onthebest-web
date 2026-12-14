function text(value: unknown) {
  return value == null ? '' : String(value)
}

function decimal(value: unknown) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function integer(value: unknown) {
  return Math.trunc(decimal(value))
}

export type Row = Record<string, unknown>

export function productFromRow(row: Row) {
  return {
    id: text(row.id),
    name: text(row.name),
    category: text(row.category),
    subcategory: text(row['sub-category']),
    costPrice: decimal(row['cost-price']),
    finalPrice: decimal(row['final-price']),
    lastPurchaseDate: text(row['last-purchase-date']),
    stockQuantity: integer(row['stock-quantity']),
  }
}

export function productToRow(product: {
  name: string
  category: string
  subcategory: string
  costPrice: number
  finalPrice: number
  lastPurchaseDate: string
  stockQuantity: number
}) {
  return {
    name: product.name,
    category: product.category,
    'sub-category': product.subcategory,
    'cost-price': product.costPrice,
    'final-price': product.finalPrice,
    'last-purchase-date': product.lastPurchaseDate,
    'stock-quantity': product.stockQuantity,
  }
}

export function customerFromRow(row: Row) {
  return {
    id: text(row.id),
    name: text(row.name),
    status: text(row.status),
    contactNumber: text(row['contact-number']),
    lastPurchaseDate: text(row['last-purchase-date']),
    totalSpent: decimal(row['total-spent']),
  }
}

export function customerToRow(customer: {
  name: string
  status: string
  contactNumber: string
  lastPurchaseDate: string
  totalSpent: number
}) {
  return {
    name: customer.name,
    status: customer.status,
    'contact-number': customer.contactNumber,
    'last-purchase-date': customer.lastPurchaseDate,
    'total-spent': customer.totalSpent,
  }
}

export function representativeFromRow(row: Row) {
  return {
    id: text(row.id),
    storeName: text(row['store-name']),
    repName: text(row['rep-name']),
    address: text(row.address),
    contactNumber: text(row['contact-number']),
    email: text(row.email),
  }
}

export function representativeToRow(representative: {
  storeName: string
  repName: string
  address: string
  contactNumber: string
  email: string
}) {
  return {
    'store-name': representative.storeName,
    'rep-name': representative.repName,
    address: representative.address,
    'contact-number': representative.contactNumber,
    email: representative.email,
  }
}

export function transactionFromRow(row: Row) {
  return {
    id: text(row.id),
    type: text(row.type),
    entityName: text(row['entity-name']),
    date: text(row.date),
    totalValue: decimal(row['total-value']),
    itemCount: integer(row['item-count']),
  }
}

export function transactionToRow(transaction: {
  type: string
  entityName: string
  date: string
  totalValue: number
  itemCount: number
}) {
  return {
    'entity-name': transaction.entityName,
    type: transaction.type,
    'item-count': transaction.itemCount,
    'total-value': transaction.totalValue,
    date: transaction.date,
  }
}

export function groupFromRow(row: Row) {
  return {
    id: text(row.id),
    name: text(row.name),
  }
}

export function subgroupFromRow(row: Row) {
  return {
    id: text(row.id),
    name: text(row.name),
    groupId: text(row['group-id']),
  }
}
