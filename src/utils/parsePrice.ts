/**
 * Converte o preço digitado pelo operador em número.
 * Aceita vírgula ou ponto como separador decimal.
 * Retorna `null` para valores vazios, não numéricos ou negativos.
 */
export function parsePrice(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!/^\d+(?:[.,]\d+)?$/.test(trimmed)) return null;

  const parsed = Number(trimmed.replace(",", "."));
  if (!Number.isFinite(parsed) || parsed < 0) return null;

  return parsed;
}

/** Formata um número para exibição em campo de formulário, com vírgula. */
export function formatPriceForInput(value: number): string {
  return value.toFixed(2).replace(".", ",");
}
