import { Suspense } from 'react';
import { OrderSuccessContent } from '@/components/order-success-content';

export default function PedidoSucessoPage() {
  return <main className="container-ollits py-20"><Suspense fallback={<div className="mx-auto max-w-2xl border border-black bg-white p-8 md:p-12"><p className="text-sm text-black/55">Carregando confirmação do pedido...</p></div>}><OrderSuccessContent /></Suspense></main>;
}
