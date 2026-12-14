const DRAFT_KEY = 'onthebest.productDraft'
const RESUME_KEY = 'onthebest.resumeProduct'

export type ProductDraft = {
  name: string
  groupId: string
  subgroupId: string
  cost: string
  price: string
  stock: string
}

export function clearProductDraft() {
  sessionStorage.removeItem(DRAFT_KEY)
  sessionStorage.removeItem(RESUME_KEY)
}

export function readProductDraft(): ProductDraft | null {
  const raw = sessionStorage.getItem(DRAFT_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<ProductDraft>
    return {
      name: parsed.name ?? '',
      groupId: parsed.groupId ?? '',
      subgroupId: parsed.subgroupId ?? '',
      cost: parsed.cost ?? '',
      price: parsed.price ?? '',
      stock: parsed.stock ?? '',
    }
  } catch {
    return null
  }
}

export function saveProductDraft(draft: ProductDraft) {
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
}

export function markProductDraftResume() {
  sessionStorage.setItem(RESUME_KEY, '1')
}

export function hasProductDraftResume() {
  return sessionStorage.getItem(RESUME_KEY) === '1'
}

export function clearProductDraftResume() {
  sessionStorage.removeItem(RESUME_KEY)
}
