import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@mui/material';
import { Package, Printer, CircleCheck, Wallet, Plus, Sparkles, Clock3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { api } from '../api';
import { ConfirmDialog, DataGuard, EmptyState, PageHeading } from '../components/Common';
import PrinterIllustration from '../components/PrinterIllustration';
import OrderTable from '../components/OrderTable';
import { isActive, isLate, money, STATUSES } from '../utils';

export default function Dashboard() {
  const { user } = useAuth();
  const { orders, clients, reload } = useStore();
  const [demoOpen, setDemoOpen] = useState(false);
  const notify = useToast();
  const active = orders.filter(isActive);
  const lateCount = active.filter(isLate).length;
  const upcoming = [...active].sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5);
  const balance = orders
    .filter((o) => o.status !== 'CANCELADO')
    .reduce((sum, o) => sum + Number(o.remainingAmount), 0);
  const stats = [
    {
      label: 'Encomendas ativas',
      value: active.length,
      icon: Package,
      color: 'blue',
      note: 'Do orçamento à entrega',
    },
    {
      label: 'Em impressão',
      value: orders.filter((o) => o.status === 'EM_PRODUCAO').length,
      icon: Printer,
      color: 'orange',
      note: 'Ganhando forma agora',
    },
    {
      label: 'Prontas para retirada',
      value: orders.filter((o) => o.status === 'PRONTO').length,
      icon: CircleCheck,
      color: 'green',
      note: 'Só falta chegar ao cliente',
    },
    {
      label: 'A receber',
      value: money(balance),
      icon: Wallet,
      color: 'purple',
      note: 'Saldo das encomendas',
    },
  ];
  const loadDemo = async () => {
    await api.post('/api/demo');
    await reload();
    notify('Exemplos carregados. Conheça sua oficina!');
  };
  return (
    <>
      <PageHeading
        eyebrow="VISÃO GERAL"
        title={`Olá, ${user?.name?.split(' ')[0] || 'por aqui'}!`}
        description="Vamos dar forma às próximas ideias?"
      />
      <DataGuard>
        <section className="dashboard-hero">
          <div className="hero-copy">
            <span className="hero-label">
              <span />
              SUA PRODUÇÃO EM MOVIMENTO
            </span>
            <h2>
              Da primeira camada
              <br />à última entrega.
            </h2>
            <p>
              {active.length
                ? `Você tem ${active.length} ${active.length === 1 ? 'encomenda para acompanhar' : 'encomendas para acompanhar'}. Cada detalhe faz a diferença.`
                : 'Um lugar para organizar pedidos, cuidar dos detalhes e acompanhar cada criação.'}
            </p>
            <Button component={Link} to="/encomendas" variant="contained" color="secondary">
              Acompanhar encomendas
            </Button>
          </div>
          <div className="hero-printer">
            <div className="hero-grid" />
            <PrinterIllustration />
            <span className="printer-label">
              <span />
              CRIAÇÃO EM CADA CAMADA
            </span>
          </div>
        </section>
        <div className="stats-grid">
          {stats.map(({ label, value, icon: Icon, color, note }) => (
            <article key={label} className="stat-card">
              <div className="stat-card-top">
                <span>{label}</span>
                <span className={`stat-icon ${color}`}>
                  <Icon size={20} />
                </span>
              </div>
              <strong>{value}</strong>
              <p>{note}</p>
            </article>
          ))}
        </div>
        <section className="panel upcoming-panel">
          <div className="panel-heading">
            <div>
              <h2>Próximas entregas</h2>
              <p>
                {lateCount
                  ? `${lateCount} ${lateCount === 1 ? 'encomenda precisa' : 'encomendas precisam'} de atenção ao prazo.`
                  : 'Os próximos passos da sua produção.'}
              </p>
            </div>
            <Button component={Link} to="/encomendas" size="small">
              Ver todas
            </Button>
          </div>
          {upcoming.length ? (
            <OrderTable orders={upcoming} compact />
          ) : (
            <EmptyState
              title={
                orders.length ? 'Tudo em dia por aqui.' : 'Sua primeira encomenda começa aqui.'
              }
              description={
                orders.length
                  ? 'Não há encomendas aguardando entrega.'
                  : 'Cadastre um cliente e registre a primeira ideia que vai sair da impressora.'
              }
              action={
                <Button
                  component={Link}
                  to="/encomendas/nova"
                  variant="outlined"
                  startIcon={<Plus size={17} />}
                >
                  Nova encomenda
                </Button>
              }
            />
          )}
        </section>
        <section className="panel production-panel">
          <div className="panel-heading">
            <div>
              <h2>Ritmo da oficina</h2>
              <p>Uma visão das etapas, do começo ao fim.</p>
            </div>
            <Clock3 size={21} className="muted" />
          </div>
          <div className="production-stages">
            {Object.entries(STATUSES)
              .filter(([key]) => key !== 'CANCELADO')
              .map(([key, value]) => (
                <Link
                  key={key}
                  to={`/encomendas?status=${key}`}
                  className={`production-stage ${value.color}`}
                >
                  <span className="stage-line" />
                  <strong>{orders.filter((o) => o.status === key).length}</strong>
                  <span>{value.label}</span>
                </Link>
              ))}
          </div>
        </section>
        {!orders.length && !clients.length && (
          <div className="demo-callout">
            <Sparkles size={22} />
            <div>
              <strong>Quer conhecer o painel antes de começar?</strong>
              <p>Carregue clientes e encomendas fictícios para explorar a loja.</p>
            </div>
            <Button onClick={() => setDemoOpen(true)}>Carregar exemplos</Button>
          </div>
        )}
      </DataGuard>
      <ConfirmDialog
        open={demoOpen}
        title="Conhecer a loja com exemplos?"
        description="Vamos criar 4 clientes e 6 encomendas fictícias na sua conta. Você poderá editar ou excluir cada registro depois."
        actionLabel="Carregar exemplos"
        destructive={false}
        onClose={() => setDemoOpen(false)}
        onConfirm={loadDemo}
      />
    </>
  );
}
