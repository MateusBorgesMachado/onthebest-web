import type { ReactNode } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { publicAsset } from '../lib/paths.ts'
import { IconBadge, IconInventory, IconPeople, IconSales, IconSettings } from './icons.tsx'

const links: { to: string; label: ReactNode; end: boolean; icon: ReactNode }[] = [
  { to: '/', label: 'Estoque', end: true, icon: <IconInventory /> },
  { to: '/vendas', label: <>Vendas/<wbr />Compras</>, end: false, icon: <IconSales /> },
  { to: '/representantes', label: 'Representantes', end: false, icon: <IconBadge /> },
  { to: '/clientes', label: 'Clientes', end: false, icon: <IconPeople /> },
  { to: '/configuracao', label: 'Configuração', end: false, icon: <IconSettings /> },
]

function NavItems({ className }: { className: string }) {
  return (
    <nav className={className} aria-label="Seções">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          {link.icon}
          <span>{link.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export function Layout() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>
      <aside className="side-nav">
        <img className="brand" src={publicAsset('logo_on.png')} alt="On The Best" />
        <NavItems className="side-links" />
      </aside>
      <main id="conteudo" className="content" tabIndex={-1}>
        <Outlet />
      </main>
      <NavItems className="bottom-nav" />
    </div>
  )
}
