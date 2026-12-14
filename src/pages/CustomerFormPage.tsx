import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../components/toast.ts'
import { SelectField, TextField } from '../components/ui.tsx'
import { insertCustomer } from '../data/customers.ts'
import { errorMessage } from '../lib/errors.ts'
import { todayIsoDate } from '../lib/format.ts'
import { CUSTOMER_STATUSES } from '../types.ts'

export function CustomerFormPage() {
  const navigate = useNavigate()
  const show = useToast()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState<string>(CUSTOMER_STATUSES[0])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  async function save(event: FormEvent) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!name.trim()) nextErrors.name = 'Informe o nome do cliente'
    if (!phone.trim()) nextErrors.phone = 'Informe um número de contato'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      await insertCustomer({
        name: name.trim(),
        status,
        contactNumber: phone.trim(),
        lastPurchaseDate: todayIsoDate(),
        totalSpent: 0,
      })
      show('Cliente salvo com sucesso!', 'ok')
      void navigate('/clientes')
    } catch (err) {
      show(`Erro ao salvar cliente: ${errorMessage(err)}`, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="page form-page">
      <header className="page-header">
        <div>
          <Link className="back-link" to="/clientes">
            Voltar
          </Link>
          <h1>Novo cliente</h1>
        </div>
      </header>
      <form className="form" onSubmit={(event) => void save(event)}>
        <TextField
          id="customer-name"
          label="Nome completo"
          value={name}
          autoComplete="name"
          error={errors.name}
          onChange={setName}
        />
        <div className="split">
          <TextField
            id="customer-phone"
            label="Telefone / WhatsApp"
            value={phone}
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            error={errors.phone}
            onChange={setPhone}
          />
          <SelectField
            id="customer-status"
            label="Status inicial"
            value={status}
            options={CUSTOMER_STATUSES.map((item) => ({ value: item, label: item }))}
            onChange={setStatus}
          />
        </div>
        <button type="submit" className="btn btn-accent btn-block" disabled={saving}>
          Salvar cliente
        </button>
      </form>
    </section>
  )
}
