import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageState } from '../components/ui.tsx'
import { getCustomerById } from '../data/customers.ts'
import { getTransactionsByEntity } from '../data/transactions.ts'
import { errorMessage } from '../lib/errors.ts'
import { formatDate, money } from '../lib/format.ts'
import type { AppTransaction, Customer } from '../types.ts'

export function CustomerDetailPage() {
  const { id = '' } = useParams()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [transactions, setTransactions] = useState<AppTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [historyError, setHistoryError] = useState<string | null>(null)

  const [requestId, setRequestId] = useState(id)
  if (id !== requestId) {
    setRequestId(id)
    setLoading(true)
    setCustomer(null)
    setTransactions([])
    setError(null)
    setHistoryError(null)
  }

  useEffect(() => {
    let active = true
    getCustomerById(requestId)
      .then((nextCustomer) => {
        if (!active) return
        setCustomer(nextCustomer)
        getTransactionsByEntity(nextCustomer.name)
          .then((history) => {
            if (!active) return
            setTransactions(history)
          })
          .catch((err: unknown) => {
            if (!active) return
            setHistoryError(errorMessage(err))
          })
          .finally(() => {
            if (active) setLoading(false)
          })
      })
      .catch((err: unknown) => {
        if (!active) return
        setCustomer(null)
        setError(`Não foi possível carregar o cliente.\n${errorMessage(err)}`)
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [requestId])

  const isVip = customer?.status === 'VIP'

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <Link className="back-link" to="/clientes">
            Voltar
          </Link>
          <h1>Perfil do cliente</h1>
        </div>
      </header>
      <PageState loading={loading} error={error}>
        {customer ? (
          <>
            <div className="detail">
              <div className="profile">
                <h2>{customer.name}</h2>
                <span className={isVip ? 'badge badge-vip' : 'badge'}>
                  {customer.status.toUpperCase()}
                </span>
                <p className="row-meta">{customer.contactNumber}</p>
              </div>
              <div>
                <div className="metric-grid">
                  <article className="metric">
                    <p className="hint">Total gasto</p>
                    <p className={isVip ? 'vip amount' : 'amount'}>{money(customer.totalSpent)}</p>
                  </article>
                  <article className="metric">
                    <p className="hint">Última compra</p>
                    <p className="amount">{formatDate(customer.lastPurchaseDate)}</p>
                  </article>
                </div>
                <h2>Histórico de compras</h2>
                {historyError ? (
                  <p className="hint">Não foi possível carregar o histórico.</p>
                ) : transactions.length === 0 ? (
                  <p className="hint">Nenhuma compra encontrada para este cliente.</p>
                ) : (
                  <ul className="sheet sheet-history">
                    <li className="sheet-head" aria-hidden="true">
                      <span>Pedido</span>
                      <span>Itens</span>
                      <span>Data</span>
                      <span>Valor</span>
                    </li>
                    {transactions.map((transaction) => (
                      <li className="sheet-row" key={transaction.id}>
                        <div className="cell cell-name">
                          <span className="cell-label">Pedido</span>
                          <p className="row-title">Pedido {transaction.id}</p>
                        </div>
                        <div className="cell cell-items">
                          <span className="cell-label">Itens</span>
                          <p>{transaction.itemCount}</p>
                        </div>
                        <div className="cell cell-date">
                          <span className="cell-label">Data</span>
                          <p>{formatDate(transaction.date)}</p>
                        </div>
                        <div className="cell cell-total">
                          <span className="cell-label">Valor</span>
                          <p className="amount">{money(transaction.totalValue)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </>
        ) : null}
      </PageState>
    </section>
  )
}
