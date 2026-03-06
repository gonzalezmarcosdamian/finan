export type ExchangeRates = {
  oficial: number;
  ccl: number;
};

export async function getExchangeRates(): Promise<ExchangeRates> {
  try {
    const res = await fetch("https://dolarapi.com/v1/dolares", {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error("API error");
    const data: Array<{ nombre: string; venta: number | null }> = await res.json();
    const oficial = data.find((d) => d.nombre === "Oficial")?.venta ?? null;
    const ccl = data.find((d) => d.nombre === "Contado con liquidación")?.venta ?? null;
    return { oficial: oficial ?? 1200, ccl: ccl ?? 1400 };
  } catch {
    return { oficial: 1200, ccl: 1400 };
  }
}
