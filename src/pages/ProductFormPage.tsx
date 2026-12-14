import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../components/toast.ts'
import { PageState, SelectField, TextField } from '../components/ui.tsx'
import { getGroups, getSubgroups } from '../data/groups.ts'
import { insertProduct } from '../data/products.ts'
import { errorMessage } from '../lib/errors.ts'
import { parseDecimal, parseInteger, todayIsoDate } from '../lib/format.ts'
import {
  clearProductDraft,
  clearProductDraftResume,
  hasProductDraftResume,
  markProductDraftResume,
  readProductDraft,
  saveProductDraft,
} from '../lib/productDraft.ts'
import type { ProductDraft } from '../lib/productDraft.ts'
import type { ProductGroup, ProductSubgroup } from '../types.ts'

const emptyDraft: ProductDraft = {
  name: '',
  groupId: '',
  subgroupId: '',
  cost: '',
  price: '',
  stock: '',
}

function initialDraft() {
  if (!hasProductDraftResume()) return emptyDraft
  return readProductDraft() ?? emptyDraft
}

export function ProductFormPage() {
  const navigate = useNavigate()
  const show = useToast()
  const [groups, setGroups] = useState<ProductGroup[]>([])
  const [subgroups, setSubgroups] = useState<ProductSubgroup[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [catalogVersion, setCatalogVersion] = useState(0)
  const [saving, setSaving] = useState(false)
  const [draft, setDraft] = useState(initialDraft)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { name, groupId, subgroupId, cost, price, stock } = draft

  function updateDraft(patch: Partial<ProductDraft>) {
    setDraft((current) => ({ ...current, ...patch }))
  }

  useEffect(() => {
    clearProductDraftResume()
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([getGroups(), getSubgroups()])
      .then(([nextGroups, nextSubgroups]) => {
        if (!active) return
        setGroups(nextGroups)
        setSubgroups(nextSubgroups)
        setLoadError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setLoadError(`Não foi possível carregar os grupos.\n${errorMessage(err)}`)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [catalogVersion])

  useEffect(() => {
    saveProductDraft(draft)
  }, [draft])

  const filteredSubgroups = subgroups.filter((item) => item.groupId === groupId)

  async function save(event: FormEvent) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    const group = groups.find((item) => item.id === groupId)
    const subgroup = filteredSubgroups.find((item) => item.id === subgroupId)
    const costPrice = parseDecimal(cost)
    const finalPrice = parseDecimal(price)
    const stockQuantity = parseInteger(stock)

    if (!name.trim()) nextErrors.name = 'Informe o nome do produto'
    if (!group) nextErrors.group = 'Selecione o grupo'
    if (!group) nextErrors.subgroup = 'Selecione o grupo primeiro'
    else if (!subgroup) nextErrors.subgroup = 'Selecione o subgrupo'
    if (costPrice === null) nextErrors.cost = 'Informe o custo'
    if (finalPrice === null) nextErrors.price = 'Informe o valor'
    if (stockQuantity === null) nextErrors.stock = 'Informe a quantidade'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0 || !group || !subgroup) return
    if (costPrice === null || finalPrice === null || stockQuantity === null) return

    setSaving(true)
    try {
      await insertProduct({
        name: name.trim(),
        category: group.name,
        subcategory: subgroup.name,
        costPrice,
        finalPrice,
        lastPurchaseDate: todayIsoDate(),
        stockQuantity,
      })
      clearProductDraft()
      show('Produto salvo com sucesso!', 'ok')
      void navigate('/')
    } catch (err) {
      show(`Erro ao salvar produto: ${errorMessage(err)}`, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="page form-page">
      <header className="page-header">
        <div>
          <Link className="back-link" to="/">
            Voltar
          </Link>
          <h1>Novo produto</h1>
        </div>
      </header>
      <PageState
        loading={loading}
        error={loadError}
        onRetry={() => {
          setLoading(true)
          setLoadError(null)
          setCatalogVersion((current) => current + 1)
        }}
      >
        <form className="form" onSubmit={(event) => void save(event)}>
          <TextField
            id="product-name"
            label="Nome do produto"
            value={name}
            error={errors.name}
            onChange={(value) => updateDraft({ name: value })}
          />
          <div className="split">
            <SelectField
              id="product-group"
              label="Grupo"
              value={groupId}
              placeholder="Selecione o grupo"
              error={errors.group}
              options={groups.map((group) => ({ value: group.id, label: group.name }))}
              onChange={(value) => updateDraft({ groupId: value, subgroupId: '' })}
            />
            <SelectField
              id="product-subgroup"
              label="Subgrupo"
              value={subgroupId}
              placeholder="Selecione o subgrupo"
              error={errors.subgroup}
              options={filteredSubgroups.map((item) => ({ value: item.id, label: item.name }))}
              onChange={(value) => updateDraft({ subgroupId: value })}
            />
          </div>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              saveProductDraft(draft)
              markProductDraftResume()
              void navigate('/configuracao/grupos')
            }}
          >
            Cadastrar grupo ou subgrupo
          </button>
          <div className="split">
            <TextField
              id="product-cost"
              label="Custo"
              value={cost}
              inputMode="decimal"
              error={errors.cost}
              onChange={(value) => updateDraft({ cost: value })}
            />
            <TextField
              id="product-price"
              label="Venda"
              value={price}
              inputMode="decimal"
              error={errors.price}
              onChange={(value) => updateDraft({ price: value })}
            />
          </div>
          <TextField
            id="product-stock"
            label="Estoque inicial"
            value={stock}
            inputMode="numeric"
            error={errors.stock}
            onChange={(value) => updateDraft({ stock: value })}
          />
          <button type="submit" className="btn btn-accent btn-block" disabled={saving}>
            Salvar produto
          </button>
        </form>
      </PageState>
    </section>
  )
}
