import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, IconButton, InputAdornment, TextField, Tooltip } from '@mui/material';
import { Search, List, Columns3, Plus, CalendarDays } from 'lucide-react';
import { DataGuard, EmptyState, PageHeading, StatusBadge } from '../components/Common';
import OrderTable, { ObjectThumb } from '../components/OrderTable';
import { useStore } from '../context/StoreContext';
import { date, isLate, money, orderNumber, STATUSES } from '../utils';

export default function OrdersPage() {
  const { orders } = useStore();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState('list');
  const query = params.get('q') || '';
  const status = STATUSES[params.get('status')] ? params.get('status') : '';
  const onlyLate = params.get('late') === '1';
  const change = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const filtered = orders.filter(
    (o) =>
      (!status || o.status === status) &&
      (!onlyLate || isLate(o)) &&
      `${o.title} ${o.client.name} ${o.id}`
        .toLocaleLowerCase('pt-BR')
        .includes(query.toLocaleLowerCase('pt-BR')),
  );
  const stages = status ? [status] : Object.keys(STATUSES);
  return (
    <>
      <PageHeading
        eyebrow="DA IDEIA À ENTREGA"
        title="Encomendas"
        description="Cada pedido com seus detalhes, prazo e próximo passo."
      />
      <DataGuard>
        <section className="panel">
          <div className="orders-toolbar">
            <TextField
              placeholder="Buscar encomenda ou cliente…"
              value={query}
              onChange={(e) => change('q', e.target.value)}
              className="search-field"
              slotProps={{
                htmlInput: { 'aria-label': 'Buscar encomendas' },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search size={18} />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <div className="orders-filter-actions">
              <TextField
                select
                label="Etapa"
                value={status}
                onChange={(e) => change('status', e.target.value)}
                slotProps={{ select: { native: true }, inputLabel: { shrink: true } }}
                className="status-select"
              >
                <option value="">Todas as etapas</option>
                {Object.entries(STATUSES).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value.label}
                  </option>
                ))}
              </TextField>
              <Button
                variant={onlyLate ? 'contained' : 'outlined'}
                color="secondary"
                onClick={() => change('late', onlyLate ? '' : '1')}
                startIcon={<CalendarDays size={16} />}
                aria-pressed={onlyLate}
              >
                Atrasadas
              </Button>
              <div className="view-switch" aria-label="Visualização">
                <Tooltip title="Lista">
                  <IconButton
                    onClick={() => setView('list')}
                    aria-label="Visualizar em lista"
                    aria-pressed={view === 'list'}
                    className={view === 'list' ? 'selected' : ''}
                  >
                    <List size={20} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Quadro de produção">
                  <IconButton
                    onClick={() => setView('board')}
                    aria-label="Visualizar em quadro"
                    aria-pressed={view === 'board'}
                    className={view === 'board' ? 'selected' : ''}
                  >
                    <Columns3 size={19} />
                  </IconButton>
                </Tooltip>
              </div>
            </div>
          </div>
          <div className="results-caption">
            {filtered.length}{' '}
            {filtered.length === 1 ? 'encomenda encontrada' : 'encomendas encontradas'}
            {(query || status || onlyLate) && (
              <button onClick={() => setParams({})}>Limpar filtros</button>
            )}
          </div>
          {!filtered.length ? (
            <EmptyState
              search={Boolean(orders.length)}
              title={
                orders.length
                  ? 'Nenhuma encomenda com esses filtros.'
                  : 'Toda criação começa com uma ideia.'
              }
              description={
                orders.length
                  ? 'Tente outro nome, etapa ou prazo.'
                  : 'Registre a primeira encomenda e acompanhe todas as etapas por aqui.'
              }
              action={
                !orders.length && (
                  <Button
                    component={Link}
                    to="/encomendas/nova"
                    variant="contained"
                    startIcon={<Plus size={17} />}
                  >
                    Nova encomenda
                  </Button>
                )
              }
            />
          ) : view === 'list' ? (
            <OrderTable orders={filtered} />
          ) : (
            <div className="kanban-board">
              {stages.map((key) => (
                <section className="kanban-column" key={key}>
                  <div className="kanban-heading">
                    <StatusBadge status={key} />
                    <span>{filtered.filter((o) => o.status === key).length}</span>
                  </div>
                  <div className="kanban-cards">
                    {filtered
                      .filter((o) => o.status === key)
                      .map((order) => (
                        <Link to={`/encomendas/${order.id}`} className="kanban-card" key={order.id}>
                          <div className="kanban-card-top">
                            <ObjectThumb material={order.material} color={order.color} />
                            <span>{orderNumber(order.id)}</span>
                          </div>
                          <h3>{order.title}</h3>
                          <p>{order.client.name}</p>
                          <div className="kanban-card-bottom">
                            <span className={isLate(order) ? 'late-date' : ''}>
                              {date(order.dueDate)}
                            </span>
                            <strong>{money(order.total)}</strong>
                          </div>
                        </Link>
                      ))}
                    {!filtered.some((o) => o.status === key) && (
                      <span className="kanban-empty">Nenhuma encomenda nesta etapa</span>
                    )}
                  </div>
                </section>
              ))}
            </div>
          )}
        </section>
      </DataGuard>
    </>
  );
}
