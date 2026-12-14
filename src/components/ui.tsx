import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { ToastContext } from './toast.ts'

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; kind: 'ok' | 'error' } | null>(
    null,
  )
  const timer = useRef<number | null>(null)

  const show = useCallback((message: string, kind: 'ok' | 'error') => {
    setToast({ message, kind })
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 3600)
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast ? (
        <div className={`toast toast-${toast.kind}`} role="status">
          {toast.message}
        </div>
      ) : null}
    </ToastContext.Provider>
  )
}

export function PageState({
  loading,
  error,
  empty,
  emptyTitle,
  emptyHint,
  onRetry,
  children,
}: {
  loading: boolean
  error: string | null
  empty?: boolean
  emptyTitle?: string
  emptyHint?: string
  onRetry?: () => void
  children: ReactNode
}) {
  if (loading) return <p className="state">Carregando...</p>
  if (error) {
    return (
      <div className="state">
        <p>{error}</p>
        {onRetry ? (
          <button type="button" className="btn btn-accent" onClick={onRetry}>
            Tentar novamente
          </button>
        ) : null}
      </div>
    )
  }
  if (empty) {
    return (
      <div className="state">
        <p>{emptyTitle}</p>
        {emptyHint ? <p className="hint">{emptyHint}</p> : null}
      </div>
    )
  }
  return children
}

export function TextField({
  id,
  label,
  value,
  onChange,
  error,
  inputMode,
  type,
  autoComplete,
  multiline = false,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  inputMode?: 'text' | 'decimal' | 'numeric' | 'tel' | 'email'
  type?: 'text' | 'email' | 'tel'
  autoComplete?: string
  multiline?: boolean
}) {
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      {multiline ? (
        <textarea
          id={id}
          value={value}
          rows={3}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          id={id}
          type={type ?? 'text'}
          value={value}
          inputMode={inputMode}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {error ? <small className="field-error">{error}</small> : null}
    </label>
  )
}

export function SelectField({
  id,
  label,
  value,
  onChange,
  error,
  placeholder = '',
  options,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  placeholder?: string
  options: { value: string; label: string }[]
}) {
  const safeValue = options.some((option) => option.value === value) ? value : ''
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <select
        id={id}
        value={safeValue}
        aria-invalid={Boolean(error)}
        onChange={(event) => onChange(event.target.value)}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? <small className="field-error">{error}</small> : null}
    </label>
  )
}

function useDialogDismiss(onCancel: () => void, busy: boolean) {
  const cancelRef = useRef(onCancel)
  cancelRef.current = onCancel

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && !busy) cancelRef.current()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [busy])
}

export function ConfirmDialog({
  title,
  message,
  busy,
  onCancel,
  onConfirm,
}: {
  title: string
  message: string
  busy: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  useDialogDismiss(onCancel, busy)
  return (
    <div className="modal-backdrop" onClick={busy ? undefined : onCancel}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="confirm-title">{title}</h2>
        <p>{message}</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy} autoFocus>
            Cancelar
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            Excluir
          </button>
        </div>
      </div>
    </div>
  )
}

export function NameDialog({
  title,
  label,
  busy,
  onCancel,
  onSave,
}: {
  title: string
  label: string
  busy: boolean
  onCancel: () => void
  onSave: (name: string) => void
}) {
  useDialogDismiss(onCancel, busy)
  const [nameError, setNameError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    if (!name) {
      setNameError('Informe o nome')
      return
    }
    onSave(name)
  }

  return (
    <div className="modal-backdrop" onClick={busy ? undefined : onCancel}>
      <form
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="name-title"
        onClick={(event) => event.stopPropagation()}
        onSubmit={submit}
      >
        <h2 id="name-title">{title}</h2>
        <label className="field" htmlFor="prompt-name">
          <span>{label}</span>
          <input id="prompt-name" name="name" autoFocus required />
          {nameError ? <small className="field-error">{nameError}</small> : null}
        </label>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-accent" disabled={busy}>
            Salvar
          </button>
        </div>
      </form>
    </div>
  )
}
