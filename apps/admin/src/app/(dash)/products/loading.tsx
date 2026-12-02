import { FilterBarSkeleton, LoadingPage, PageHeaderSkeleton, TableSkeleton } from "@/components/ui";

export default function Loading() {
  return (
    <LoadingPage>
      <PageHeaderSkeleton action />
      <FilterBarSkeleton chips={4} />
      <TableSkeleton cols={6} thumb />
    </LoadingPage>
  );
}
