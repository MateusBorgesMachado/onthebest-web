import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../components/toast.ts'
import { TextField } from '../components/ui.tsx'
import { insertRepresentative } from '../data/representatives.ts'
import { errorMessage } from '../lib/errors.ts'

export function RepresentativeFormPage() {
  const navigate = useNavigate()
  const show = useToast()
  const [storeName, setStoreName] = useState('')
  const [repName, setRepName] = useState('')
  const [contact, setContact] = useState('')
  const [address, setAddress] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  async function save(event: FormEvent) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!storeName.trim()) nextErrors.storeName = 'Informe o nome da loja'
    if (!repName.trim()) nextErrors.repName = 'Informe o nome do representante'
    if (!contact.trim()) nextErrors.contact = 'Informe um número de contato'
    if (!address.trim()) nextErrors.address = 'Informe o endereço'
    if (!email.trim()) nextErrors.email = 'Informe um e-mail válido'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      await insertRepresentative({
        storeName: storeName.trim(),
        repName: repName.trim(),
        contactNumber: contact.trim(),
        address: address.trim(),
        email: email.trim(),
      })
      show('Representante salvo com sucesso!', 'ok')
      void navigate('/representantes')
    } catch (err) {
      show(`Erro ao salvar representante: ${errorMessage(err)}`, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="page form-page">
      <header className="page-header">
        <div>
          <Link className="back-link" to="/representantes">
            Voltar
          </Link>
          <h1>Novo representante</h1>
        </div>
      </header>
      <form className="form" onSubmit={(event) => void save(event)}>
        <div className="split">
          <TextField
            id="rep-store"
            label="Nome da loja ou distribuidora"
            value={storeName}
            autoComplete="organization"
            error={errors.storeName}
            onChange={setStoreName}
          />
          <TextField
            id="rep-name"
            label="Nome do representante"
            value={repName}
            autoComplete="name"
            error={errors.repName}
            onChange={setRepName}
          />
        </div>
        <div className="split">
          <TextField
            id="rep-phone"
            label="Telefone / WhatsApp"
            value={contact}
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            error={errors.contact}
            onChange={setContact}
          />
          <TextField
            id="rep-email"
            label="E-mail"
            value={email}
            type="email"
            autoComplete="email"
            inputMode="email"
            error={errors.email}
            onChange={setEmail}
          />
        </div>
        <TextField
          id="rep-address"
          label="Endereço completo"
          value={address}
          autoComplete="street-address"
          error={errors.address}
          multiline
          onChange={setAddress}
        />
        <button type="submit" className="btn btn-accent btn-block" disabled={saving}>
          Salvar representante
        </button>
      </form>
    </section>
  )
}
