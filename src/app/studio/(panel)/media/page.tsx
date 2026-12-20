import { Suspense } from "react";
import { ComingSoon } from "@/components/studio/coming-soon";
import { UploadImageButton } from "@/components/studio/media/upload-image-button";
import { requireRole } from "@/lib/auth/session";

// The image library. Editors and admins. For now, only the upload: the grid
// of images comes in step 3.9.
// See ../layout.tsx for why the page has its own <Suspense>.
export default function MediaPage() {
  return (
    <Suspense fallback={null}>
      <Media />
    </Suspense>
  );
}

async function Media() {
  await requireRole("editor", "/studio/media");

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex justify-end">
        <UploadImageButton />
      </div>
      <ComingSoon />
    </div>
  );
}
