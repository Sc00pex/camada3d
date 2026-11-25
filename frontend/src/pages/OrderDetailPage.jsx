import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, TextField } from '@mui/material';
import {
  Pencil,
  Trash2,
  CalendarDays,
  Box,
  Clock3,
  Weight,
  UserRound,
  FileBox,
  Check,
} from 'lucide-react';
import { api, errorMessage } from '../api';
import { ConfirmDialog, Loading, PageHeading, StatusBadge } from '../components/Common';
import { ObjectThumb } from '../components/OrderTable';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { fullDate, isLate, money, orderNumber, STATUSES } from '../utils';

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const { reload } = useStore();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get(`/api/orders/${id}`)
      .then(({ data }) => {
        if (active) {
          setOrder(data);
          setStatus(data.status);
        }
      })
      .catch((err) => {
        if (active) setError(errorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, attempt]);
  const updateStatus = async () => {
    setSaving(true);
    setError('');
    try {
      const { data } = await api.patch(`/api/orders/${id}/status`, { status });
      setOrder(data);
      await reload();
      notify('Etapa atualizada.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };
  const remove = async () => {
    await api.delete(`/api/orders/${id}`);
    await reload();
    notify('Encomenda excluída.');
    navigate('/encomendas');
  };
  const stages = Object.keys(STATUSES).filter((key) => key !== 'CANCELADO');
  return (
    <>
      <Link className="back-link" to="/encomendas">
        Voltar para encomendas
      </Link>
      {loading ? (
        <Loading label="Carregando os detalhes…" />
      ) : !order ? (
        <Alert
          severity="error"
          action={<Button onClick={() => setAttempt(attempt + 1)}>Tentar novamente</Button>}
        >
          {error || 'Encomenda não encontrada.'}
        </Alert>
      ) : (
        <>
          <PageHeading
            eyebrow={`ENCOMENDA ${orderNumber(order.id)}`}
            title={order.title}
            description={`Criada em ${new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo' }).format(new Date(order.createdAt))}`}
          >
            <Button
              component={Link}
              to={`/encomendas/${id}/editar`}
              variant="outlined"
              color="secondary"
              startIcon={<Pencil size={17} />}
            >
              Editar encomenda
            </Button>
            <Button
              color="error"
              onClick={() => setDeleting(true)}
              startIcon={<Trash2 size={17} />}
            >
              Excluir
            </Button>
          </PageHeading>
          {error && (
            <Alert severity="error" className="page-alert">
              {error}
            </Alert>
          )}
          {isLate(order) && (
            <Alert severity="warning" className="page-alert">
              Esta encomenda passou do prazo de entrega. Confira o andamento da produção.
            </Alert>
          )}
          <section className="panel order-progress">
            <div className="panel-heading">
              <div>
                <h2>Cada camada, um passo.</h2>
                <p>Acompanhe o caminho da criação até o cliente.</p>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <div className={`progress-track ${order.status === 'CANCELADO' ? 'cancelled' : ''}`}>
              {stages.map((key, index) => (
                <div
                  key={key}
                  className={`progress-step ${stages.indexOf(order.status) >= index && order.status !== 'CANCELADO' ? 'reached' : ''}`}
                >
                  <span className="progress-circle">
                    {stages.indexOf(order.status) > index ? <Check size={16} /> : <span />}
                  </span>
                  <span>{STATUSES[key].label}</span>
                </div>
              ))}
            </div>
          </section>
          <div className="detail-layout">
            <div className="detail-main">
              <section className="panel detail-card">
                <div className="detail-product-header">
                  <ObjectThumb material={order.material} color={order.color} />
                  <div>
                    <h2>Sobre a impressão</h2>
                    <p>{order.description || 'Nenhuma descrição adicional informada.'}</p>
                  </div>
                </div>
                <dl className="detail-specs">
                  <div>
                    <dt>
                      <Box size={17} />
                      Material
                    </dt>
                    <dd>{order.material}</dd>
                  </div>
                  <div>
                    <dt>Cor</dt>
                    <dd>{order.color}</dd>
                  </div>
                  <div>
                    <dt>Quantidade</dt>
                    <dd>
                      {order.quantity} {order.quantity === 1 ? 'peça' : 'peças'}
                    </dd>
                  </div>
                  <div>
                    <dt>
                      <Weight size={17} />
                      Peso estimado
                    </dt>
                    <dd>{order.weightGrams ? `${order.weightGrams} g` : 'Não informado'}</dd>
                  </div>
                  <div>
                    <dt>
                      <Clock3 size={17} />
                      Tempo estimado
                    </dt>
                    <dd>{order.estimatedHours ? `${order.estimatedHours} h` : 'Não informado'}</dd>
                  </div>
                  <div>
                    <dt>
                      <CalendarDays size={17} />
                      Entrega prevista
                    </dt>
                    <dd>{fullDate(order.dueDate)}</dd>
                  </div>
                </dl>
                {order.modelReference && (
                  <div className="model-reference">
                    <FileBox size={20} />
                    <div>
                      <span>Referência do modelo</span>
                      <strong>{order.modelReference}</strong>
                    </div>
                  </div>
                )}
                {order.notes && (
                  <div className="production-notes">
                    <h3>Observações de produção</h3>
                    <p>{order.notes}</p>
                  </div>
                )}
              </section>
              <section className="panel detail-card">
                <div className="section-title">
                  <UserRound size={21} />
                  <h2>Cliente</h2>
                </div>
                <h3 className="detail-client-name">{order.client.name}</h3>
                <div className="detail-client-contacts">
                  <span>{order.client.email || 'E-mail não informado'}</span>
                  <span>{order.client.phone || 'Telefone não informado'}</span>
                </div>
                {order.client.notes && <p className="client-notes">{order.client.notes}</p>}
              </section>
            </div>
            <aside className="detail-aside">
              <section className="panel detail-card">
                <h2>Atualizar etapa</h2>
                <p className="section-subtitle">Deixe a produção sempre em dia.</p>
                <TextField
                  label="Etapa atual"
                  select
                  fullWidth
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  slotProps={{ select: { native: true } }}
                >
                  {Object.entries(STATUSES).map(([key, value]) => (
                    <option key={key} value={key}>
                      {value.label}
                    </option>
                  ))}
                </TextField>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={updateStatus}
                  disabled={saving || status === order.status}
                >
                  {saving ? 'Atualizando…' : 'Salvar etapa'}
                </Button>
              </section>
              <section className="panel detail-card">
                <h2>Resumo financeiro</h2>
                <div className="price-summary">
                  <div>
                    <span>Valor por peça</span>
                    <strong>{money(order.unitPrice)}</strong>
                  </div>
                  <div>
                    <span>Quantidade</span>
                    <strong>{order.quantity}</strong>
                  </div>
                  <div className="summary-total">
                    <span>Total</span>
                    <strong>{money(order.total)}</strong>
                  </div>
                  <div>
                    <span>Já recebido</span>
                    <strong>{money(order.paidAmount)}</strong>
                  </div>
                  <div className="remaining-value">
                    <span>Falta receber</span>
                    <strong>{money(order.remainingAmount)}</strong>
                  </div>
                </div>
                {Number(order.remainingAmount) === 0 && (
                  <div className="paid-label">
                    <Check size={15} />
                    Pagamento completo
                  </div>
                )}
              </section>
            </aside>
          </div>
        </>
      )}
      <ConfirmDialog
        open={deleting}
        title="Excluir encomenda?"
        description={`A encomenda “${order?.title || ''}” e seus dados serão removidos permanentemente.`}
        onClose={() => setDeleting(false)}
        onConfirm={remove}
      />
    </>
  );
}
