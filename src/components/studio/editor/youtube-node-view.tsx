"use client";

import { type NodeViewProps, NodeViewWrapper } from "@tiptap/react";
import { EllipsisIcon, PlayIcon, ReplaceIcon, Trash2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { YoutubeThumbnail } from "@/components/content/youtube-thumbnail";
import { Button } from "@/components/studio/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/studio/ui/dropdown-menu";
import { youtubeWatchUrl } from "@/lib/content/youtube";
import { cn } from "@/lib/utils";
import { useNodeViewContext } from "./node-view-context";
import { YoutubeDialog } from "./youtube-dialog";

// A YouTube video, as the editor shows it: its thumbnail, in the 16:9 frame
// the site's player fills, with the "⋯" menu to change it or remove it. Not
// YouTube's player: the editor never loads it.
export function YoutubeNodeView({
  node,
  selected,
  updateAttributes,
  deleteNode,
  editor,
}: NodeViewProps) {
  const t = useTranslations("Studio.posts.editor.video");
  const { readOnly } = useNodeViewContext();
  const [dialogOpen, setDialogOpen] = useState(false);

  // Tiptap types attributes loosely: the schema (youtube-node.ts) sets them.
  const videoId = node.attrs.videoId as string;

  function change(nextId: string) {
    setDialogOpen(false);
    updateAttributes({ videoId: nextId });
  }

  function remove() {
    deleteNode();
    editor.commands.focus();
  }

  return (
    <NodeViewWrapper
      role="figure"
      aria-label={t("label")}
      className={cn(
        "relative my-10 aspect-video overflow-hidden rounded-sm bg-muted md:my-12",
        selected && "ring-3 ring-ring ring-offset-2 ring-offset-background",
      )}
    >
      <YoutubeThumbnail videoId={videoId} sizes="(min-width: 1024px) 640px, 100vw" />
      {/* The site's play button, here only a sign that this is a video. */}
      <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-ivory">
          <PlayIcon className="ml-0.5 size-5 fill-espresso text-espresso" />
        </span>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={readOnly}
          render={
            <Button
              variant="secondary"
              size="icon-sm"
              aria-label={t("menu")}
              className="absolute top-2 right-2 font-sans"
            />
          }
        >
          <EllipsisIcon aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => setDialogOpen(true)}>
            <ReplaceIcon aria-hidden="true" />
            {t("change")}
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={remove}>
            <Trash2Icon aria-hidden="true" />
            {t("remove")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <YoutubeDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={change}
        title={t("changeTitle")}
        confirmLabel={t("change")}
        initialUrl={youtubeWatchUrl(videoId)}
      />
    </NodeViewWrapper>
  );
}
