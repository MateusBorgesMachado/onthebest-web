import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../components/toast.ts'
import { PageState, SelectField, TextField } from '../components/ui.tsx'
import { getCustomers } from '../data/customers.ts'
import { getGroups, getSubgroups } from '../data/groups.ts'
import { getProducts } from '../data/products.ts'
import { getRepresentatives } from '../data/representatives.ts'
import { insertTransaction } from '../data/transactions.ts'
import { errorMessage } from '../lib/errors.ts'
import { money, parseDecimal, parseInteger, todayIsoDate } from '../lib/format.ts'
import type { Customer, Product, ProductGroup, ProductSubgroup, Representative } from '../types.ts'

type LineItem = {
  name: string
  group: string
  quantity: number
  value: number
}

export function TransactionFormPage() {
  const navigate = useNavigate()
  const show = useToast()
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [isSale, setIsSale] = useState(true)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [representatives, setRepresentatives] = useState<Representative[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [groups, setGroups] = useState<ProductGroup[]>([])
  const [subgroups, setSubgroups] = useState<ProductSubgroup[]>([])
  const [entity, setEntity] = useState('')
  const [groupName, setGroupName] = useState('')
  const [subgroupName, setSubgroupName] = useState('')
  const [productName, setProductName] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [total, setTotal] = useState('')
  const [items, setItems] = useState<LineItem[]>([])
  const [entityError, setEntityError] = useState('')
  const [itemError, setItemError] = useState('')
  const [catalogVersion, setCatalogVersion] = useState(0)

  useEffect(() => {
    let active = true
    Promise.all([
      getCustomers(),
      getRepresentatives(),
      getProducts(),
      getGroups(),
      getSubgroups(),
    ])
      .then(([nextCustomers, nextRepresentatives, nextProducts, nextGroups, nextSubgroups]) => {
        if (!active) return
        setCustomers(nextCustomers)
        setRepresentatives(nextRepresentatives)
        setProducts(nextProducts)
        setGroups(nextGroups)
        setSubgroups(nextSubgroups)
        setLoadError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setLoadError(`Não foi possível carregar os dados.\n${errorMessage(err)}`)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [catalogVersion])

  const selectedGroup = groups.find((group) => group.name === groupName)
  const subgroupOptions = subgroups.filter((item) => item.groupId === selectedGroup?.id)
  const filteredProducts = products.filter((product) => {
    const matchesGroup = !groupName || product.category === groupName
    const matchesSubgroup = !subgroupName || product.subcategory === subgroupName
    return matchesGroup && matchesSubgroup
  })

  const entityOptions = useMemo(
    () =>
      isSale
        ? customers.map((customer) => ({ value: customer.name, label: customer.name }))
        : representatives.map((rep) => ({ value: rep.storeName, label: rep.storeName })),
    [isSale, customers, representatives],
  )

  function addItem() {
    if (!productName) {
      setItemError('Selecione o produto')
      return
    }
    const parsedQuantity = parseInteger(quantity)
    if (parsedQuantity === null || parsedQuantity < 1) {
      setItemError('Informe a quantidade')
      return
    }
    const product =
      products.find((item) => item.name === productName) ?? filteredProducts[0]
    if (!product) {
      setItemError('Selecione o produto')
      return
    }
    const nextItems = [
      ...items,
      {
        name: product.name,
        group: `${product.category} > ${product.subcategory}`,
        quantity: parsedQuantity,
        value: product.finalPrice,
      },
    ]
    setItems(nextItems)
    setProductName('')
    setQuantity('1')
    setItemError('')
    const nextTotal = nextItems.reduce((sum, item) => sum + item.value * item.quantity, 0)
    if (nextTotal > 0) setTotal(nextTotal.toFixed(2).replace('.', ','))
  }

  async function save() {
    if (!entity) {
      setEntityError('Selecione o cliente ou fornecedor')
      return
    }
    setEntityError('')
    const totalValue = parseDecimal(total) ?? 0
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
    setSaving(true)
    try {
      await insertTransaction({
        type: isSale ? 'Venda' : 'Compra',
        entityName: entity,
        date: todayIsoDate(),
        totalValue,
        itemCount: itemCount === 0 ? 1 : itemCount,
      })
      show(`${isSale ? 'Venda' : 'Compra'} salva com sucesso!`, 'ok')
      void navigate('/vendas')
    } catch (err) {
      show(`Erro ao salvar transação: ${errorMessage(err)}`, 'error')
    } finally {
      setSaving(false)
    }
  }

  const activeClass = isSale ? 'btn-sale' : 'btn-buy'

  return (
    <section className="page form-page form-wide">
      <header className="page-header">
        <div>
          <Link className="back-link" to="/vendas">
            Voltar
          </Link>
          <h1>Nova transação</h1>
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
        <div className="form transaction-form">
          <div className="panel">
          <div className="toggle" role="group" aria-label="Tipo da transação">
            <button
              type="button"
              className={isSale ? 'toggle-btn active sale' : 'toggle-btn'}
              onClick={() => {
                setIsSale(true)
                setEntity('')
              }}
            >
              Venda
            </button>
            <button
              type="button"
              className={!isSale ? 'toggle-btn active buy' : 'toggle-btn'}
              onClick={() => {
                setIsSale(false)
                setEntity('')
              }}
            >
              Compra
            </button>
          </div>

          <h2>Dados principais</h2>
          <SelectField
            id="transaction-entity"
            label={isSale ? 'Selecionar cliente' : 'Selecionar fornecedor'}
            value={entity}
            placeholder={isSale ? 'Selecione o cliente' : 'Selecione o fornecedor'}
            error={entityError}
            options={entityOptions}
            onChange={setEntity}
          />
          {entityOptions.length === 0 ? (
            <p className="hint">
              {isSale ? 'Nenhum cliente cadastrado.' : 'Nenhum representante cadastrado.'}
            </p>
          ) : null}
          <TextField
            id="transaction-total"
            label="Valor total"
            value={total}
            inputMode="decimal"
            onChange={setTotal}
          />

          </div>
          <div className="panel">
          <h2>Adicionar item</h2>
          <div className="split">
            <SelectField
              id="transaction-group"
              label="Grupo"
              value={groupName}
              placeholder="Grupo"
              options={groups.map((group) => ({ value: group.name, label: group.name }))}
              onChange={(value) => {
                setGroupName(value)
                setSubgroupName('')
                setProductName('')
              }}
            />
            <SelectField
              id="transaction-subgroup"
              label="Subgrupo"
              value={subgroupName}
              placeholder="Subgrupo"
              options={subgroupOptions.map((item) => ({ value: item.name, label: item.name }))}
              onChange={(value) => {
                setSubgroupName(value)
                setProductName('')
              }}
            />
          </div>
          <SelectField
            id="transaction-product"
            label="Produto"
            value={productName}
            placeholder="Produto"
            options={filteredProducts.map((product) => ({
              value: product.name,
              label: product.name,
            }))}
            onChange={setProductName}
          />
          <div className="split align-end">
            <TextField
              id="transaction-quantity"
              label="Qtd"
              value={quantity}
              inputMode="numeric"
              onChange={setQuantity}
            />
            <button type="button" className={`btn btn-ghost ${activeClass}`} onClick={addItem}>
              Adicionar
            </button>
          </div>
          {itemError ? <p className="field-error">{itemError}</p> : null}

          {items.length > 0 ? (
            <>
              <h2>Itens na transação</h2>
              <ul className="list">
                {items.map((item, index) => (
                  <li className="row" key={`${item.name}-${index}`}>
                    <div className="row-main">
                      <p className="row-title">{item.name}</p>
                      <p className="row-meta">{item.group}</p>
                    </div>
                    <div className="row-side">
                      <p className="amount">{money(item.value)}</p>
                      <p className="hint">Qtd: {item.quantity}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <button
            type="button"
            className={`btn btn-block ${activeClass}`}
            disabled={saving}
            onClick={() => void save()}
          >
            Salvar {isSale ? 'venda' : 'compra'}
          </button>
          </div>
        </div>
      </PageState>
    </section>
  )
}
