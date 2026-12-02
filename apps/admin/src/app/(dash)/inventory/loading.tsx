import { FilterBarSkeleton, LoadingPage, PageHeaderSkeleton, TableSkeleton } from "@/components/ui";

export default function Loading() {
  return (
    <LoadingPage width="max-w-5xl">
      <PageHeaderSkeleton />
      <FilterBarSkeleton chips={2} />
      <TableSkeleton cols={5} />
    </LoadingPage>
  );
}
