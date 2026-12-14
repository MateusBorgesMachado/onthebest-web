import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../components/toast.ts'
import { ConfirmDialog, PageState } from '../components/ui.tsx'
import { deleteProduct, getProducts } from '../data/products.ts'
import { errorMessage } from '../lib/errors.ts'
import { formatDate, money } from '../lib/format.ts'
import { clearProductDraft } from '../lib/productDraft.ts'
import type { Product } from '../types.ts'

export function InventoryPage() {
  const navigate = useNavigate()
  const show = useToast()
  const [products, setProducts] = useState<Product[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    getProducts()
      .then((value) => {
        if (!active) return
        setProducts(value)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setProducts(null)
        setError(`Não foi possível carregar o estoque.\n${errorMessage(err)}`)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [version])

  function requestReload() {
    setLoading(true)
    setError(null)
    setVersion((current) => current + 1)
  }

  async function confirmDelete() {
    if (!pending) return
    setDeleting(true)
    try {
      await deleteProduct(pending.id)
      show('Produto excluído com sucesso!', 'ok')
      setPending(null)
      requestReload()
    } catch (err) {
      show(`Erro ao excluir: ${errorMessage(err)}`, 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="page">
      <header className="page-header">
        <h1>Estoque</h1>
        <button
          type="button"
          className="btn btn-accent"
          onClick={() => {
            clearProductDraft()
            void navigate('/estoque/novo')
          }}
        >
          Adicionar produto
        </button>
      </header>
      <PageState
        loading={loading}
        error={error}
        empty={products?.length === 0}
        emptyTitle="Nenhum produto cadastrado"
        onRetry={requestReload}
      >
        <ul className="sheet sheet-products">
          <li className="sheet-head" aria-hidden="true">
            <span>Produto</span>
            <span>Categoria</span>
            <span>Custo</span>
            <span>Final</span>
            <span>Última compra</span>
            <span>Estoque</span>
            <span>Ação</span>
          </li>
          {products?.map((product) => (
            <li className="sheet-row" key={product.id}>
              <div className="cell cell-name">
                <span className="cell-label">Produto</span>
                <p className="row-title">{product.name}</p>
              </div>
              <div className="cell cell-category">
                <span className="cell-label">Categoria</span>
                <p className="row-meta">
                  {product.category} &gt; {product.subcategory}
                </p>
              </div>
              <div className="cell cell-cost">
                <span className="cell-label">Custo</span>
                <p>{money(product.costPrice)}</p>
              </div>
              <div className="cell cell-price">
                <span className="cell-label">Final</span>
                <p>{money(product.finalPrice)}</p>
              </div>
              <div className="cell cell-date">
                <span className="cell-label">Última compra</span>
                <p>{formatDate(product.lastPurchaseDate)}</p>
              </div>
              <div className="cell cell-stock">
                <span className="cell-label">Estoque</span>
                <p className="stock">{product.stockQuantity}</p>
                <p className="hint">unid</p>
              </div>
              <div className="cell cell-action">
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Excluir ${product.name}`}
                  onClick={() => setPending(product)}
                >
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ul>
      </PageState>
      {pending ? (
        <ConfirmDialog
          title="Excluir produto"
          message={`Deseja excluir ${pending.name}?`}
          busy={deleting}
          onCancel={() => setPending(null)}
          onConfirm={() => void confirmDelete()}
        />
      ) : null}
    </section>
  )
}
