import { CardSkeleton, LoadingPage, PageHeaderSkeleton } from "@/components/ui";

export default function Loading() {
  return (
    <LoadingPage width="max-w-3xl">
      <PageHeaderSkeleton />
      <CardSkeleton lines={3} />
    </LoadingPage>
  );
}
