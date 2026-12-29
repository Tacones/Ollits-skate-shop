import { Suspense } from 'react';
import { OrderStatusContent } from '@/components/order-status-content';

export default async function PedidoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <main className="container-ollits py-20"><Suspense fallback={<div className="mx-auto max-w-2xl border border-black bg-white p-8"><p className="text-sm text-black/55">Carregando seu pedido...</p></div>}><OrderStatusContent orderId={id} /></Suspense></main>;
}
