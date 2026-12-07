import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Vestuário',
  description: 'Camisetas, bermudas, calças, moletons, bonés e outras peças de vestuário para a sua sessão.',
};

export default function VestuarioPage() {
  redirect('/loja?categoria=Vestuário');
}
