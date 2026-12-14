import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../components/toast.ts'
import { ConfirmDialog, PageState } from '../components/ui.tsx'
import { deleteTransaction, getTransactions } from '../data/transactions.ts'
import { errorMessage } from '../lib/errors.ts'
import { formatDate, money } from '../lib/format.ts'
import type { AppTransaction } from '../types.ts'

export function TransactionsPage() {
  const show = useToast()
  const [transactions, setTransactions] = useState<AppTransaction[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState<AppTransaction | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    getTransactions()
      .then((value) => {
        if (!active) return
        setTransactions(value)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setTransactions(null)
        setError(`Não foi possível carregar as transações.\n${errorMessage(err)}`)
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
      await deleteTransaction(pending.id)
      show('Transação excluída com sucesso!', 'ok')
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
        <h1>Vendas & Compras</h1>
        <Link className="btn btn-transaction" to="/vendas/nova">
          Nova transação
        </Link>
      </header>
      <PageState
        loading={loading}
        error={error}
        empty={transactions?.length === 0}
        emptyTitle="Nenhuma transação cadastrada"
        onRetry={requestReload}
      >
        <ul className="sheet sheet-sales">
          <li className="sheet-head" aria-hidden="true">
            <span>Nome</span>
            <span>Tipo</span>
            <span>Itens</span>
            <span>Data</span>
            <span>ID</span>
            <span>Valor</span>
            <span>Ação</span>
          </li>
          {transactions?.map((transaction) => {
            const isSale = transaction.type === 'Venda'
            return (
              <li className="sheet-row" key={transaction.id}>
                <div className="cell cell-name">
                  <span className="cell-label">Nome</span>
                  <p className="row-title">{transaction.entityName}</p>
                </div>
                <div className="cell cell-type">
                  <span className="cell-label">Tipo</span>
                  <p className={isSale ? 'sale' : 'buy'}>{transaction.type}</p>
                </div>
                <div className="cell cell-items">
                  <span className="cell-label">Itens</span>
                  <p>{transaction.itemCount}</p>
                </div>
                <div className="cell cell-date">
                  <span className="cell-label">Data</span>
                  <p>{formatDate(transaction.date)}</p>
                </div>
                <div className="cell cell-id">
                  <span className="cell-label">ID</span>
                  <p className="row-meta">{transaction.id}</p>
                </div>
                <div className="cell cell-total">
                  <span className="cell-label">Valor</span>
                  <p className={isSale ? 'sale amount' : 'amount'}>
                    {isSale ? '+' : '-'} {money(transaction.totalValue)}
                  </p>
                </div>
                <div className="cell cell-action">
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Excluir transação de ${transaction.entityName}`}
                    onClick={() => setPending(transaction)}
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
          title="Excluir transação"
          message={`Deseja excluir a transação de ${pending.entityName}?`}
          busy={deleting}
          onCancel={() => setPending(null)}
          onConfirm={() => void confirmDelete()}
        />
      ) : null}
    </section>
  )
}
