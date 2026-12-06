const AMOUNT_PATTERN = /^(\d+)(?:\.(\d{1,2}))?$/;

export function parseAmount(text: string): number | undefined {
  const cleaned = text.replace(/[\s,£]/g, "");
  const match = AMOUNT_PATTERN.exec(cleaned);
  if (!match) return undefined;

  const [, pounds = "0", pence = ""] = match;
  const total = Number(pounds) * 100 + Number(pence.padEnd(2, "0"));
  return Number.isSafeInteger(total) ? total : undefined;
}
