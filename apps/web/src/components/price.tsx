import { formatPrice } from "@ferror/ui/money";

export function Price({
  amount,
  compareAt,
  className = "",
}: {
  amount: number;
  compareAt?: number | null;
  className?: string;
}) {
  const onSale = !!compareAt && compareAt > amount;
  return (
    <span className={`whitespace-nowrap tabular-nums ${className}`}>
      {onSale && <s className="mr-2 text-stone">{formatPrice(compareAt!)}</s>}
      <span className={onSale ? "text-oxide" : ""}>{formatPrice(amount)}</span>
    </span>
  );
}
