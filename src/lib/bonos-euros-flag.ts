/** Los euros al público solo se activan con BONOS_EUROS_ENABLED=true. */
export function bonosEurosEnabled(): boolean {
  const valor = String(process.env.BONOS_EUROS_ENABLED ?? "")
    .trim()
    .toLowerCase();
  return valor === "true" || valor === "1";
}
