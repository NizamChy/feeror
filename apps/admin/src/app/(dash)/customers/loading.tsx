import { LoadingPage, PageHeaderSkeleton, TableSkeleton } from "@/components/ui";

export default function Loading() {
  return (
    <LoadingPage width="max-w-5xl">
      <PageHeaderSkeleton action />
      <TableSkeleton cols={5} />
    </LoadingPage>
  );
}
