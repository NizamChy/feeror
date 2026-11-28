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
      <span className={onSale ? "text-oxide" : ""}>{formatPrice(amount)}</span>
      {onSale && (
        <s className="ml-2 text-[0.85em] font-normal text-stone">{formatPrice(compareAt!)}</s>
      )}
    </span>
  );
}
