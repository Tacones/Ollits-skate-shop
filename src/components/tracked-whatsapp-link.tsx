'use client';

import type { ReactNode } from 'react';
import { trackWhatsAppClick } from '@/lib/analytics';

type TrackedWhatsAppLinkProps = {
  href: string;
  source: 'product_card' | 'product_page' | 'floating';
  productId?: string;
  productName?: string;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
};

export function TrackedWhatsAppLink({ href, source, productId, productName, className, ariaLabel, children }: TrackedWhatsAppLinkProps) {
  return <a href={href} target="_blank" rel="noreferrer" className={className} aria-label={ariaLabel} onClick={() => trackWhatsAppClick({ source, productId, productName })}>{children}</a>;
}
