import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';
import { api, errorMessage } from '../api';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';

const EMPTY = { name: '', email: '', phone: '', notes: '' };
export default function ClientDialog({ open, client, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { reload } = useStore();
  const notify = useToast();
  useEffect(() => {
    if (open) {
      setForm(client ? { ...client } : EMPTY);
      setError('');
    }
  }, [open, client]);
  const field = (name) => ({
    value: form[name] || '',
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });
  const close = () => {
    if (!busy) onClose();
  };
  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = client
        ? await api.put(`/api/clients/${client.id}`, form)
        : await api.post('/api/clients', form);
      await reload();
      notify(client ? 'Cliente atualizado.' : 'Cliente cadastrado.');
      onSaved?.(data);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="sm">
      <form onSubmit={save}>
        <DialogTitle>{client ? 'Editar cliente' : 'Novo cliente'}</DialogTitle>
        <DialogContent>
          <div className="dialog-fields">
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              label="Nome do cliente"
              required
              autoFocus
              fullWidth
              {...field('name')}
              slotProps={{ htmlInput: { minLength: 2, maxLength: 120 } }}
            />
            <TextField
              label="E-mail"
              type="email"
              fullWidth
              {...field('email')}
              slotProps={{ htmlInput: { maxLength: 180 } }}
            />
            <TextField
              label="Telefone / WhatsApp"
              type="tel"
              fullWidth
              {...field('phone')}
              slotProps={{ htmlInput: { maxLength: 30 } }}
            />
            <TextField
              label="Observações do cliente"
              fullWidth
              multiline
              minRows={3}
              {...field('notes')}
              slotProps={{ htmlInput: { maxLength: 1000 } }}
            />
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={close} disabled={busy}>
            Cancelar
          </Button>
          <Button variant="contained" type="submit" disabled={busy}>
            {busy ? 'Salvando…' : 'Salvar cliente'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
