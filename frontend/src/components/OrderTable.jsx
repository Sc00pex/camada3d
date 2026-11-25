import { Link } from 'react-router-dom';
import { IconButton, Tooltip } from '@mui/material';
import { Box, Pencil, Eye } from 'lucide-react';
import { StatusBadge } from './Common';
import { date, isLate, money, orderNumber } from '../utils';

export function ObjectThumb({ material, color = '' }) {
  const normalized = color.toLocaleLowerCase('pt-BR');
  const shade = normalized.includes('azul')
    ? 'blue'
    : normalized.includes('verde')
      ? 'green'
      : normalized.includes('preto') || normalized.includes('cinza')
        ? 'gray'
        : normalized.includes('branco')
          ? 'neutral'
          : 'orange';
  return (
    <span className={`object-thumb ${shade}`}>
      <Box size={25} strokeWidth={1.4} />
      <small>{material}</small>
    </span>
  );
}
export default function OrderTable({ orders, compact = false }) {
  return (
    <div className="table-scroll">
      <table className="data-table order-table">
        <thead>
          <tr>
            <th>Encomenda</th>
            <th>Cliente</th>
            <th>Etapa</th>
            <th>Entrega</th>
            {!compact && <th>Valor total</th>}
            <th>
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>
                <div className="order-name-cell">
                  <ObjectThumb material={order.material} color={order.color} />
                  <div>
                    <Link to={`/encomendas/${order.id}`} className="strong-link">
                      {order.title}
                    </Link>
                    <small>
                      {orderNumber(order.id)} <span>·</span> {order.quantity}{' '}
                      {order.quantity === 1 ? 'peça' : 'peças'} <span>·</span> {order.color}
                    </small>
                  </div>
                </div>
              </td>
              <td>
                <span className="client-cell">{order.client.name}</span>
              </td>
              <td>
                <StatusBadge status={order.status} />
              </td>
              <td>
                <span className={isLate(order) ? 'late-date' : 'due-date'}>
                  {date(order.dueDate)}
                  {isLate(order) && <small>Atrasada</small>}
                </span>
              </td>
              {!compact && <td className="money-cell">{money(order.total)}</td>}
              <td>
                <div className="table-actions">
                  {!compact && (
                    <Tooltip title="Editar encomenda">
                      <IconButton
                        component={Link}
                        to={`/encomendas/${order.id}/editar`}
                        aria-label={`Editar ${order.title}`}
                        size="small"
                      >
                        <Pencil size={17} />
                      </IconButton>
                    </Tooltip>
                  )}
                  <Tooltip title="Ver detalhes">
                    <IconButton
                      component={Link}
                      to={`/encomendas/${order.id}`}
                      aria-label={`Ver ${order.title}`}
                      size="small"
                    >
                      <Eye size={19} />
                    </IconButton>
                  </Tooltip>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
