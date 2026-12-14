import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../components/toast.ts'
import { ConfirmDialog, PageState } from '../components/ui.tsx'
import { deleteRepresentative, getRepresentatives } from '../data/representatives.ts'
import { errorMessage } from '../lib/errors.ts'
import type { Representative } from '../types.ts'

export function RepresentativesPage() {
  const show = useToast()
  const [representatives, setRepresentatives] = useState<Representative[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState<Representative | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    getRepresentatives()
      .then((value) => {
        if (!active) return
        setRepresentatives(value)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setRepresentatives(null)
        setError(`Não foi possível carregar os representantes.\n${errorMessage(err)}`)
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
      await deleteRepresentative(pending.id)
      show('Representante excluído com sucesso!', 'ok')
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
        <h1>Representantes</h1>
        <Link className="btn btn-accent" to="/representantes/novo">
          Adicionar representante
        </Link>
      </header>
      <PageState
        loading={loading}
        error={error}
        empty={representatives?.length === 0}
        emptyTitle="Nenhum representante cadastrado"
        onRetry={requestReload}
      >
        <ul className="people">
          {representatives?.map((representative) => (
            <li className="person" key={representative.id}>
              <div className="person-main">
                <p className="row-title">{representative.storeName}</p>
                <p className="row-meta">Rep: {representative.repName}</p>
                <p className="row-meta">{representative.address}</p>
                <p className="row-meta">{representative.contactNumber}</p>
                <p className="row-meta">{representative.email}</p>
              </div>
              <div className="row-side">
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Excluir ${representative.storeName}`}
                  onClick={() => setPending(representative)}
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
          title="Excluir representante"
          message={`Deseja excluir ${pending.storeName}?`}
          busy={deleting}
          onCancel={() => setPending(null)}
          onConfirm={() => void confirmDelete()}
        />
      ) : null}
    </section>
  )
}
