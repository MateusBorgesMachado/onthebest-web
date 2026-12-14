import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../components/toast.ts'
import { ConfirmDialog, NameDialog, PageState } from '../components/ui.tsx'
import {
  deleteGroup,
  deleteSubgroup,
  getGroups,
  getSubgroups,
  insertGroup,
  insertSubgroup,
} from '../data/groups.ts'
import { errorMessage, isUniqueViolation } from '../lib/errors.ts'
import type { ProductGroup, ProductSubgroup } from '../types.ts'

type Prompt =
  | { kind: 'group' }
  | { kind: 'subgroup'; group: ProductGroup }

type PendingDelete =
  | { kind: 'group'; group: ProductGroup }
  | { kind: 'subgroup'; subgroup: ProductSubgroup }

export function GroupsPage() {
  const show = useToast()
  const [groups, setGroups] = useState<ProductGroup[]>([])
  const [subgroups, setSubgroups] = useState<ProductSubgroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const [prompt, setPrompt] = useState<Prompt | null>(null)
  const [pending, setPending] = useState<PendingDelete | null>(null)
  const [busy, setBusy] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    Promise.all([getGroups(), getSubgroups()])
      .then(([nextGroups, nextSubgroups]) => {
        if (!active) return
        setGroups(nextGroups)
        setSubgroups(nextSubgroups)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(`Não foi possível carregar os grupos.\n${errorMessage(err)}`)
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

  async function saveName(name: string) {
    if (!prompt) return
    setBusy(true)
    try {
      if (prompt.kind === 'group') await insertGroup(name)
      else await insertSubgroup(name, prompt.group.id)
      show('Cadastro salvo com sucesso!', 'ok')
      setPrompt(null)
      requestReload()
    } catch (err) {
      const message = isUniqueViolation(err)
        ? 'Já existe um cadastro com esse nome.'
        : `Erro ao salvar: ${errorMessage(err)}`
      show(message, 'error')
    } finally {
      setBusy(false)
    }
  }

  async function confirmDelete() {
    if (!pending) return
    setBusy(true)
    try {
      if (pending.kind === 'group') await deleteGroup(pending.group.id)
      else await deleteSubgroup(pending.subgroup.id)
      show('Cadastro excluído com sucesso!', 'ok')
      setPending(null)
      requestReload()
    } catch (err) {
      show(`Erro ao excluir: ${errorMessage(err)}`, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <Link className="back-link" to="/configuracao">
            Voltar
          </Link>
          <h1>Grupos e subgrupos</h1>
        </div>
        <button type="button" className="btn btn-accent" onClick={() => setPrompt({ kind: 'group' })}>
          Novo grupo
        </button>
      </header>
      <PageState
        loading={loading}
        error={error}
        empty={!loading && !error && groups.length === 0}
        emptyTitle="Nenhum grupo cadastrado"
        emptyHint="Cadastre um grupo antes de criar produtos."
        onRetry={requestReload}
      >
        <ul className="list groups">
          {groups.map((group) => {
            const children = subgroups.filter((item) => item.groupId === group.id)
            const isOpen = open[group.id] ?? false
            return (
              <li className="group-block" key={group.id}>
                <div className="group-head">
                  <button
                    type="button"
                    className="group-toggle"
                    aria-expanded={isOpen}
                    onClick={() => setOpen((current) => ({ ...current, [group.id]: !isOpen }))}
                  >
                    <span>
                      <strong>{group.name}</strong>
                      <small>
                        {children.length} subgrupo(s)
                      </small>
                    </span>
                    <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                  </button>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Excluir ${group.name}`}
                    onClick={() => setPending({ kind: 'group', group })}
                  >
                    Excluir
                  </button>
                </div>
                {isOpen ? (
                  <ul className="subgroups">
                    {children.map((subgroup) => (
                      <li key={subgroup.id}>
                        <span>{subgroup.name}</span>
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Excluir ${subgroup.name}`}
                          onClick={() => setPending({ kind: 'subgroup', subgroup })}
                        >
                          Excluir
                        </button>
                      </li>
                    ))}
                    <li>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => setPrompt({ kind: 'subgroup', group })}
                      >
                        Adicionar subgrupo
                      </button>
                    </li>
                  </ul>
                ) : null}
              </li>
            )
          })}
        </ul>
      </PageState>
      {prompt ? (
        <NameDialog
          title={prompt.kind === 'group' ? 'Novo grupo' : 'Novo subgrupo'}
          label={
            prompt.kind === 'group'
              ? 'Nome do grupo'
              : `Nome do subgrupo em ${prompt.group.name}`
          }
          busy={busy}
          onCancel={() => setPrompt(null)}
          onSave={(name) => void saveName(name)}
        />
      ) : null}
      {pending ? (
        <ConfirmDialog
          title={pending.kind === 'group' ? 'Excluir grupo' : 'Excluir subgrupo'}
          message={
            pending.kind === 'group'
              ? `Deseja excluir ${pending.group.name}? Os subgrupos desse grupo também serão removidos.`
              : `Deseja excluir ${pending.subgroup.name}?`
          }
          busy={busy}
          onCancel={() => setPending(null)}
          onConfirm={() => void confirmDelete()}
        />
      ) : null}
    </section>
  )
}
