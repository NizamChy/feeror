import { CardSkeleton, LoadingPage, PageHeaderSkeleton } from "@/components/ui";

export default function Loading() {
  return (
    <LoadingPage width="max-w-4xl">
      <PageHeaderSkeleton back />
      <CardSkeleton lines={7} />
    </LoadingPage>
  );
}
