import { FilterBarSkeleton, LoadingPage, PageHeaderSkeleton, TableSkeleton } from "@/components/ui";

export default function Loading() {
  return (
    <LoadingPage>
      <PageHeaderSkeleton />
      <FilterBarSkeleton chips={6} />
      <TableSkeleton cols={7} />
    </LoadingPage>
  );
}
