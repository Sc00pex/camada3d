import { useState } from 'react';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import { PackageOpen, SearchX } from 'lucide-react';
import { STATUSES } from '../utils';
import { errorMessage } from '../api';
import { useStore } from '../context/StoreContext';

export function StatusBadge({ status }) {
  const item = STATUSES[status] || STATUSES.ORCAMENTO;
  return (
    <span className={`status-badge ${item.color}`}>
      <span />
      {item.label}
    </span>
  );
}
export function Loading({ label = 'Carregando sua loja…' }) {
  return (
    <div className="loading-state" role="status">
      <CircularProgress size={27} />
      <span>{label}</span>
    </div>
  );
}
export function DataGuard({ children }) {
  const { loading, error, reload } = useStore();
  if (loading) return <Loading />;
  if (error)
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" onClick={reload}>
            Tentar novamente
          </Button>
        }
      >
        {error}
      </Alert>
    );
  return children;
}
export function EmptyState({ title, description, action, search = false }) {
  const Icon = search ? SearchX : PackageOpen;
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon size={32} strokeWidth={1.4} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
export function PageHeading({ eyebrow, title, description, children }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      <div className="heading-actions">{children}</div>
    </div>
  );
}
export function ConfirmDialog({
  open,
  title,
  description,
  onClose,
  onConfirm,
  actionLabel = 'Excluir',
  destructive = true,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const close = () => {
    if (!busy) {
      setError('');
      onClose();
    }
  };
  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="xs">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <p className="dialog-description">{description}</p>
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={close} disabled={busy}>
          Cancelar
        </Button>
        <Button
          color={destructive ? 'error' : 'primary'}
          variant="contained"
          onClick={confirm}
          disabled={busy}
        >
          {busy ? 'Aguarde…' : actionLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
