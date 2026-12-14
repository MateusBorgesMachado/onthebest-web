import { Link } from 'react-router-dom'

export function SettingsPage() {
  return (
    <section className="page">
      <header className="page-header">
        <h1>Configuração</h1>
      </header>
      <Link className="settings-link" to="/configuracao/grupos">
        <span>
          <strong>Grupos e subgrupos</strong>
          <small>Cadastre as categorias usadas nos produtos</small>
        </span>
        <span className="chevron" aria-hidden="true">›</span>
      </Link>
    </section>
  )
}
