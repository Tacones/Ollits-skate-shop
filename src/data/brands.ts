export function brandSlug(brand: string) {
  return brand
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function brandInitial(brand: string) {
  return brand.trim().charAt(0).toUpperCase() || '•';
}
