import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../components/toast.ts'
import { ConfirmDialog, PageState } from '../components/ui.tsx'
import { deleteCustomer, getCustomers } from '../data/customers.ts'
import { errorMessage } from '../lib/errors.ts'
import { formatDate, money } from '../lib/format.ts'
import type { Customer } from '../types.ts'

export function CustomersPage() {
  const show = useToast()
  const [customers, setCustomers] = useState<Customer[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState<Customer | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    getCustomers()
      .then((value) => {
        if (!active) return
        setCustomers(value)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setCustomers(null)
        setError(`Não foi possível carregar os clientes.\n${errorMessage(err)}`)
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
      await deleteCustomer(pending.id)
      show('Cliente excluído com sucesso!', 'ok')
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
        <h1>Clientes</h1>
        <Link className="btn btn-accent" to="/clientes/novo">
          Adicionar cliente
        </Link>
      </header>
      <PageState
        loading={loading}
        error={error}
        empty={customers?.length === 0}
        emptyTitle="Nenhum cliente cadastrado"
        onRetry={requestReload}
      >
        <ul className="sheet sheet-customers">
          <li className="sheet-head" aria-hidden="true">
            <span>Cliente</span>
            <span>Status</span>
            <span>Contato</span>
            <span>Última compra</span>
            <span>Total</span>
            <span>Ação</span>
          </li>
          {customers?.map((customer) => {
            const isVip = customer.status === 'VIP'
            return (
              <li className="sheet-row" key={customer.id}>
                <div className="cell cell-name">
                  <span className="cell-label">Cliente</span>
                  <Link className="row-title" to={`/clientes/${customer.id}`}>
                    {customer.name}
                  </Link>
                </div>
                <div className="cell cell-status">
                  <span className="cell-label">Status</span>
                  <span className={isVip ? 'badge badge-vip' : 'badge'}>{customer.status}</span>
                </div>
                <div className="cell cell-contact">
                  <span className="cell-label">Contato</span>
                  <p>{customer.contactNumber}</p>
                </div>
                <div className="cell cell-date">
                  <span className="cell-label">Última compra</span>
                  <p>{formatDate(customer.lastPurchaseDate)}</p>
                </div>
                <div className="cell cell-total">
                  <span className="cell-label">Total</span>
                  <p className={isVip ? 'vip amount' : 'amount'}>{money(customer.totalSpent)}</p>
                </div>
                <div className="cell cell-action">
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Excluir ${customer.name}`}
                    onClick={() => setPending(customer)}
                  >
                    Excluir
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </PageState>
      {pending ? (
        <ConfirmDialog
          title="Excluir cliente"
          message={`Deseja excluir ${pending.name}?`}
          busy={deleting}
          onCancel={() => setPending(null)}
          onConfirm={() => void confirmDelete()}
        />
      ) : null}
    </section>
  )
}
