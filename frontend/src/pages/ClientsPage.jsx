import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, IconButton, InputAdornment, TextField, Tooltip } from '@mui/material';
import { Plus, Search, Pencil, Trash2, Mail, Phone, Package } from 'lucide-react';
import { ConfirmDialog, DataGuard, EmptyState, PageHeading } from '../components/Common';
import ClientDialog from '../components/ClientDialog';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { api } from '../api';
import { initials } from '../utils';

export default function ClientsPage() {
  const { clients, orders, reload } = useStore();
  const notify = useToast();
  const [query, setQuery] = useState('');
  const [dialog, setDialog] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const filtered = clients.filter((c) =>
    `${c.name} ${c.email} ${c.phone}`
      .toLocaleLowerCase('pt-BR')
      .includes(query.toLocaleLowerCase('pt-BR')),
  );
  const remove = async () => {
    await api.delete(`/api/clients/${deleting.id}`);
    await reload();
    notify('Cliente excluído.');
  };
  return (
    <>
      <PageHeading
        eyebrow="QUEM CONFIA NO SEU TRABALHO"
        title="Clientes"
        description="Contatos e detalhes para cuidar de cada encomenda."
      >
        <Button variant="contained" startIcon={<Plus size={18} />} onClick={() => setDialog({})}>
          Novo cliente
        </Button>
      </PageHeading>
      <DataGuard>
        <div className="clients-toolbar">
          <TextField
            placeholder="Buscar nome, e-mail ou telefone…"
            className="search-field"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            slotProps={{
              htmlInput: { 'aria-label': 'Buscar clientes' },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={18} />
                  </InputAdornment>
                ),
              },
            }}
          />
          <span>
            {filtered.length} {filtered.length === 1 ? 'cliente' : 'clientes'}
          </span>
        </div>
        {filtered.length ? (
          <div className="clients-grid">
            {filtered.map((client, index) => {
              const count = orders.filter((o) => o.client.id === client.id).length;
              return (
                <article className="client-card" key={client.id}>
                  <div className="client-card-top">
                    <span className={`client-avatar shade-${index % 4}`}>
                      {initials(client.name)}
                    </span>
                    <div className="table-actions">
                      <Tooltip title="Editar cliente">
                        <IconButton
                          aria-label={`Editar ${client.name}`}
                          onClick={() => setDialog(client)}
                        >
                          <Pencil size={17} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Excluir cliente">
                        <IconButton
                          aria-label={`Excluir ${client.name}`}
                          onClick={() => setDeleting(client)}
                        >
                          <Trash2 size={17} />
                        </IconButton>
                      </Tooltip>
                    </div>
                  </div>
                  <h2>{client.name}</h2>
                  <div className="contact-line">
                    <Mail size={16} />
                    {client.email ? (
                      <a href={`mailto:${client.email}`}>{client.email}</a>
                    ) : (
                      <span>E-mail não informado</span>
                    )}
                  </div>
                  <div className="contact-line">
                    <Phone size={16} />
                    {client.phone || 'Telefone não informado'}
                  </div>
                  {client.notes && <p className="client-notes">{client.notes}</p>}
                  <div className="client-card-bottom">
                    <Package size={16} />
                    <span>
                      {count} {count === 1 ? 'encomenda' : 'encomendas'}
                    </span>
                    <Button
                      component={Link}
                      to={`/encomendas/nova?clientId=${client.id}`}
                      size="small"
                    >
                      Criar encomenda
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <section className="panel">
            <EmptyState
              search={Boolean(clients.length)}
              title={
                clients.length
                  ? 'Nenhum cliente encontrado.'
                  : 'Conheça quem está do outro lado da criação.'
              }
              description={
                clients.length
                  ? 'Tente buscar por outro nome ou contato.'
                  : 'Cadastre os contatos de quem encomenda suas peças.'
              }
              action={
                !clients.length && (
                  <Button variant="outlined" onClick={() => setDialog({})}>
                    Cadastrar primeiro cliente
                  </Button>
                )
              }
            />
          </section>
        )}
      </DataGuard>
      <ClientDialog
        open={dialog !== null}
        client={dialog?.id ? dialog : null}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Excluir cliente?"
        description={`Os dados de ${deleting?.name || 'este cliente'} serão removidos. Clientes com encomendas vinculadas precisam ter essas encomendas excluídas primeiro.`}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
      />
    </>
  );
}
