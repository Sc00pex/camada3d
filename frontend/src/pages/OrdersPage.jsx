import { Link } from 'react-router-dom';
import { Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { DataGuard, EmptyState, PageHeading } from '../components/Common';
import OrderTable from '../components/OrderTable';
import { useStore } from '../context/StoreContext';

export default function OrdersPage() {
  const { orders } = useStore();
  return (
    <>
      <PageHeading
        eyebrow="DA IDEIA À ENTREGA"
        title="Encomendas"
        description="Cada pedido com seus detalhes, prazo e próximo passo."
      />
      <DataGuard>
        <section className="panel">
          <p className="results-caption">
            {orders.length}{' '}
            {orders.length === 1 ? 'encomenda cadastrada' : 'encomendas cadastradas'}
          </p>
          {orders.length ? (
            <OrderTable orders={orders} />
          ) : (
            <EmptyState
              title="Toda criação começa com uma ideia."
              description="Registre a primeira encomenda e acompanhe todas as etapas por aqui."
              action={
                <Button
                  component={Link}
                  to="/encomendas/nova"
                  variant="contained"
                  startIcon={<Plus size={17} />}
                >
                  Nova encomenda
                </Button>
              }
            />
          )}
        </section>
      </DataGuard>
    </>
  );
}
