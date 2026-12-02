import { CardSkeleton, LoadingPage, PageHeaderSkeleton } from "@/components/ui";

export default function Loading() {
  return (
    <LoadingPage width="max-w-5xl">
      <PageHeaderSkeleton back action />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <CardSkeleton lines={5} />
          <CardSkeleton lines={4} />
        </div>
        <div className="space-y-6">
          <CardSkeleton lines={4} />
          <CardSkeleton lines={3} />
        </div>
      </div>
    </LoadingPage>
  );
}
