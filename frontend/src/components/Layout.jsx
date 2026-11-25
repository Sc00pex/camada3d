import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { Button, IconButton } from '@mui/material';
import { LayoutDashboard, Package, Users, LogOut, Plus, Menu, X, Printer } from 'lucide-react';
import Brand from './Brand';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { initials, isActive } from '../utils';

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { orders } = useStore();
  const navigate = useNavigate();
  const signOut = () => {
    logout();
    navigate('/login');
  };
  return (
    <div className="app-shell">
      {menuOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Fechar menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <aside className={`sidebar ${menuOpen ? 'is-open' : ''}`}>
        <Link to="/" className="brand-link" aria-label="Camada 3D, início">
          <Brand />
        </Link>
        <IconButton
          className="mobile-close"
          aria-label="Fechar menu"
          onClick={() => setMenuOpen(false)}
        >
          <X />
        </IconButton>
        <span className="nav-caption">SUA LOJA</span>
        <nav aria-label="Navegação principal">
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>
            <LayoutDashboard size={20} />
            Visão geral
          </NavLink>
          <NavLink to="/encomendas" onClick={() => setMenuOpen(false)}>
            <Package size={20} />
            Encomendas<span className="nav-count">{orders.filter(isActive).length}</span>
          </NavLink>
          <NavLink to="/clientes" onClick={() => setMenuOpen(false)}>
            <Users size={20} />
            Clientes
          </NavLink>
        </nav>
        <div className="sidebar-note">
          <Printer size={23} />
          <p>
            Cada camada conta.<span>Sua produção, bem organizada.</span>
          </p>
          <div className="layer-lines">
            <i />
            <i />
            <i />
          </div>
        </div>
        <div className="sidebar-user">
          <span className="avatar">{initials(user?.name)}</span>
          <div>
            <strong>{user?.name}</strong>
            <small>Minha loja</small>
          </div>
          <IconButton aria-label="Sair da conta" onClick={signOut}>
            <LogOut size={18} />
          </IconButton>
        </div>
      </aside>
      <div className="app-body">
        <header className="topbar">
          <div className="topbar-left">
            <IconButton
              className="mobile-menu"
              aria-label="Abrir menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu />
            </IconButton>
            <span className="workspace-label">
              <span className="workspace-dot" />
              Oficina de impressão 3D
            </span>
          </div>
          <div className="topbar-actions">
            <span className="topbar-date">
              {new Intl.DateTimeFormat('pt-BR', {
                day: 'numeric',
                month: 'long',
                timeZone: 'America/Sao_Paulo',
              }).format(new Date())}
            </span>
            <Button
              component={Link}
              to="/encomendas/nova"
              variant="contained"
              startIcon={<Plus size={18} />}
            >
              Nova encomenda
            </Button>
          </div>
        </header>
        <main id="conteudo" className="main-content">
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>camada3D</span> Da ideia à entrega.
        </footer>
      </div>
    </div>
  );
}
