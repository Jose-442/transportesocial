/**
 * Límite simple en memoria del servidor.
 * En Vercel cada instancia tiene el suyo: frena abusos burdos, no es un candado perfecto.
 */
type Cubo = { marcas: number[] };

const cubos = new Map<string, Cubo>();

export function superaRateLimit(opts: {
  clave: string;
  max: number;
  ventanaMs: number;
}): boolean {
  const ahora = Date.now();
  const desde = ahora - opts.ventanaMs;
  const cubo = cubos.get(opts.clave) ?? { marcas: [] };
  cubo.marcas = cubo.marcas.filter((t) => t > desde);
  if (cubo.marcas.length >= opts.max) {
    cubos.set(opts.clave, cubo);
    return true;
  }
  cubo.marcas.push(ahora);
  cubos.set(opts.clave, cubo);
  return false;
}
