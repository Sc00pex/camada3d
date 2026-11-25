export const STATUSES = {
  ORCAMENTO: { label: 'Orçamento', color: 'slate' },
  APROVADO: { label: 'Aprovado', color: 'blue' },
  EM_PRODUCAO: { label: 'Em impressão', color: 'orange' },
  ACABAMENTO: { label: 'Acabamento', color: 'purple' },
  PRONTO: { label: 'Pronto para retirada', color: 'green' },
  ENTREGUE: { label: 'Entregue', color: 'teal' },
  CANCELADO: { label: 'Cancelado', color: 'red' },
};
export const MATERIALS = ['PLA', 'PETG', 'ABS', 'TPU', 'RESINA'];
export const money = (value) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value || 0));
export const date = (value) =>
  value
    ? new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(
        new Date(`${value}T12:00:00`),
      )
    : '—';
export const fullDate = (value) =>
  value ? new Intl.DateTimeFormat('pt-BR').format(new Date(`${value}T12:00:00`)) : '—';
export const today = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
export const isActive = (order) => !['ENTREGUE', 'CANCELADO'].includes(order.status);
export const isLate = (order) => isActive(order) && order.dueDate < today();
export const orderNumber = (id) => `#${String(id).padStart(4, '0')}`;
export const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
