import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Alert, Button, TextField } from '@mui/material';
import { Save, UserPlus, Box, Layers3, Wallet } from 'lucide-react';
import { api, errorMessage } from '../api';
import { DataGuard, Loading, PageHeading } from '../components/Common';
import ClientDialog from '../components/ClientDialog';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { MATERIALS, money, STATUSES, today } from '../utils';

const initialForm = {
  clientId: '',
  title: '',
  description: '',
  material: 'PLA',
  color: '',
  quantity: '1',
  weightGrams: '',
  estimatedHours: '',
  unitPrice: '',
  paidAmount: '0',
  dueDate: today(),
  status: 'ORCAMENTO',
  modelReference: '',
  notes: '',
};
export default function OrderFormPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const notify = useToast();
  const { clients, reload } = useStore();
  const [form, setForm] = useState(() => ({
    ...initialForm,
    clientId: params.get('clientId') || '',
  }));
  const [fetching, setFetching] = useState(Boolean(id));
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [clientDialog, setClientDialog] = useState(false);
  useEffect(() => {
    if (!id) {
      setForm({ ...initialForm, dueDate: today(), clientId: params.get('clientId') || '' });
      setFetching(false);
      return;
    }
    let active = true;
    setFetching(true);
    setLoadError('');
    api
      .get(`/api/orders/${id}`)
      .then(({ data }) => {
        if (active)
          setForm({
            ...data,
            clientId: String(data.client.id),
            weightGrams: data.weightGrams ?? '',
            estimatedHours: data.estimatedHours ?? '',
          });
      })
      .catch((err) => {
        if (active) setLoadError(errorMessage(err));
      })
      .finally(() => {
        if (active) setFetching(false);
      });
    return () => {
      active = false;
    };
  }, [id, attempt, params]);
  const field = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });
  const numeric = (key, options = {}) => ({
    type: 'number',
    ...field(key),
    slotProps: { htmlInput: { min: 0, step: '0.01', ...options } },
  });
  const total = Number(form.unitPrice || 0) * Number(form.quantity || 0);
  const save = async (event) => {
    event.preventDefault();
    setError('');
    if (Number(form.paidAmount) > total) {
      setError('O valor recebido não pode ser maior que o total da encomenda.');
      return;
    }
    setBusy(true);
    const body = {
      ...Object.fromEntries(Object.keys(initialForm).map((key) => [key, form[key]])),
      clientId: Number(form.clientId),
      quantity: Number(form.quantity),
      unitPrice: Number(form.unitPrice),
      paidAmount: Number(form.paidAmount),
      weightGrams: form.weightGrams === '' ? null : Number(form.weightGrams),
      estimatedHours: form.estimatedHours === '' ? null : Number(form.estimatedHours),
    };
    try {
      const { data } = id
        ? await api.put(`/api/orders/${id}`, body)
        : await api.post('/api/orders', body);
      await reload();
      notify(id ? 'Encomenda atualizada.' : 'Encomenda criada. Hora de dar forma à ideia!');
      navigate(`/encomendas/${data.id}`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Link className="back-link" to={id ? `/encomendas/${id}` : '/encomendas'}>
        Voltar para {id ? 'a encomenda' : 'encomendas'}
      </Link>
      <PageHeading
        eyebrow="CADA DETALHE IMPORTA"
        title={id ? 'Editar encomenda' : 'Nova encomenda'}
        description="Registre a ideia. Acompanhe cada camada até a entrega."
      />
      <DataGuard>
        {fetching ? (
          <Loading label="Carregando encomenda…" />
        ) : loadError ? (
          <Alert
            severity="error"
            action={<Button onClick={() => setAttempt(attempt + 1)}>Tentar novamente</Button>}
          >
            {loadError}
          </Alert>
        ) : (
          <form onSubmit={save} className="order-form-layout">
            <div className="form-main">
              {error && <Alert severity="error">{error}</Alert>}
              <section className="panel form-section">
                <div className="form-section-heading">
                  <span>
                    <Box size={20} />
                  </span>
                  <div>
                    <h2>A encomenda</h2>
                    <p>O que vai ganhar forma na sua impressora?</p>
                  </div>
                </div>
                <div className="form-fields">
                  <div className="client-input-row">
                    <TextField
                      label="Cliente"
                      select
                      fullWidth
                      required
                      {...field('clientId')}
                      slotProps={{ select: { native: true }, inputLabel: { shrink: true } }}
                    >
                      <option value="">Selecione um cliente</option>
                      {clients.map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.name}
                        </option>
                      ))}
                    </TextField>
                    <Button
                      onClick={() => setClientDialog(true)}
                      variant="outlined"
                      color="secondary"
                      startIcon={<UserPlus size={17} />}
                    >
                      Novo cliente
                    </Button>
                  </div>
                  <TextField
                    label="Nome da encomenda"
                    placeholder="Ex.: Vaso espiral de 18 cm"
                    required
                    fullWidth
                    {...field('title')}
                    slotProps={{ htmlInput: { minLength: 2, maxLength: 140 } }}
                  />
                  <TextField
                    label="Descrição da peça"
                    placeholder="Dimensões, acabamento e detalhes combinados com o cliente."
                    fullWidth
                    multiline
                    minRows={3}
                    {...field('description')}
                    slotProps={{ htmlInput: { maxLength: 2000 } }}
                  />
                  <div className="form-grid">
                    <TextField
                      label="Data de entrega"
                      type="date"
                      required
                      {...field('dueDate')}
                      slotProps={{ inputLabel: { shrink: true } }}
                    />
                    <TextField
                      label="Etapa da encomenda"
                      select
                      {...field('status')}
                      slotProps={{ select: { native: true } }}
                    >
                      {Object.entries(STATUSES).map(([key, value]) => (
                        <option value={key} key={key}>
                          {value.label}
                        </option>
                      ))}
                    </TextField>
                  </div>
                </div>
              </section>
              <section className="panel form-section">
                <div className="form-section-heading">
                  <span>
                    <Layers3 size={20} />
                  </span>
                  <div>
                    <h2>Detalhes da impressão</h2>
                    <p>Material, quantidade e planejamento da produção.</p>
                  </div>
                </div>
                <div className="form-fields">
                  <div className="form-grid">
                    <TextField
                      label="Material"
                      select
                      {...field('material')}
                      slotProps={{ select: { native: true } }}
                    >
                      {MATERIALS.map((material) => (
                        <option key={material}>{material}</option>
                      ))}
                    </TextField>
                    <TextField
                      label="Cor"
                      required
                      placeholder="Ex.: Terracota"
                      {...field('color')}
                      slotProps={{ htmlInput: { maxLength: 60 } }}
                    />
                  </div>
                  <div className="form-grid three">
                    <TextField
                      label="Quantidade de peças"
                      required
                      {...numeric('quantity', { min: 1, max: 10000, step: 1 })}
                    />
                    <TextField
                      label="Peso total estimado (g)"
                      {...numeric('weightGrams', { min: 0.01, max: 9999999999.99 })}
                    />
                    <TextField
                      label="Tempo total estimado (h)"
                      {...numeric('estimatedHours', { min: 0.01, max: 9999999999.99 })}
                    />
                  </div>
                  <TextField
                    label="Referência do modelo"
                    placeholder="Ex.: vaso_espiral.stl ou link do modelo"
                    fullWidth
                    {...field('modelReference')}
                    helperText="Informe o nome do arquivo ou um link para localizar o modelo."
                    slotProps={{ htmlInput: { maxLength: 300 } }}
                  />
                  <TextField
                    label="Observações de produção"
                    fullWidth
                    multiline
                    minRows={3}
                    placeholder="Configurações, pedidos especiais ou cuidados com a peça."
                    {...field('notes')}
                    slotProps={{ htmlInput: { maxLength: 2000 } }}
                  />
                </div>
              </section>
            </div>
            <aside className="form-aside">
              <section className="panel form-section">
                <div className="form-section-heading">
                  <span>
                    <Wallet size={20} />
                  </span>
                  <div>
                    <h2>Valores</h2>
                    <p>Orçamento e pagamento.</p>
                  </div>
                </div>
                <div className="form-fields">
                  <TextField
                    label="Valor por peça (R$)"
                    required
                    {...numeric('unitPrice', { max: 999999.99 })}
                  />
                  <TextField
                    label="Valor já recebido (R$)"
                    required
                    {...numeric('paidAmount', { max: 9999999999.99 })}
                  />
                </div>
                <div className="price-summary">
                  <div>
                    <span>Quantidade</span>
                    <strong>
                      {form.quantity || 0} {Number(form.quantity) === 1 ? 'peça' : 'peças'}
                    </strong>
                  </div>
                  <div className="summary-total">
                    <span>Total da encomenda</span>
                    <strong>{money(total)}</strong>
                  </div>
                  <div>
                    <span>Falta receber</span>
                    <strong>{money(Math.max(0, total - Number(form.paidAmount || 0)))}</strong>
                  </div>
                </div>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={busy}
                  startIcon={<Save size={18} />}
                >
                  {busy ? 'Salvando…' : id ? 'Salvar alterações' : 'Criar encomenda'}
                </Button>
                <Button
                  component={Link}
                  to={id ? `/encomendas/${id}` : '/encomendas'}
                  fullWidth
                  disabled={busy}
                  className="cancel-form"
                >
                  Cancelar
                </Button>
              </section>
              <p className="form-footnote">
                Os campos com * são obrigatórios. Os valores estimados ajudam a planejar a produção.
              </p>
            </aside>
          </form>
        )}
      </DataGuard>
      <ClientDialog
        open={clientDialog}
        onClose={() => setClientDialog(false)}
        onSaved={(client) => setForm((current) => ({ ...current, clientId: String(client.id) }))}
      />
    </>
  );
}
