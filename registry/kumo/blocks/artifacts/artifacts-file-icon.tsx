import { FileIcon } from "@/lib/kumo/icons";

// Kumo, packages/kumo/src/blocks/artifacts/artifacts-file-icon.tsx from https://github.com/cloudflare/kumo
// (release cloudflare/kumo@2.22.0), copied by the kumo-shadcn registry (https://github.com/tom-ricci/kumo-shadcn).
// Changes from Kumo's file: import paths.
// Also changed: cn comes from your shadcn utils (@/lib/utils).
// Unofficial; not affiliated with or endorsed by Cloudflare.
//
// MIT License Copyright (c) 2026 Cloudflare, Inc.
//
// Permission is hereby granted, free of
// charge, to any person obtaining a copy of this software and associated
// documentation files (the "Software"), to deal in the Software without
// restriction, including without limitation the rights to use, copy, modify, merge,
// publish, distribute, sublicense, and/or sell copies of the Software, and to
// permit persons to whom the Software is furnished to do so, subject to the
// following conditions:
//
// The above copyright notice and this permission notice
// (including the next paragraph) shall be included in all copies or substantial
// portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF
// ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
// MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
// EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR
// OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
// FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
// THE SOFTWARE.

import { createContext, useContext, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { fileExtensions, fileGlyphs, fileNames } from "./artifacts-file-glyphs";
import { findPreviewIcon, usePreviews } from "./artifacts-previews";
import { baseName } from "./artifacts-utils";

/** Override file icons locally across the block without threading a prop. */
export const FileIconView = createContext<
  ((path: string) => ReactNode) | undefined
>(undefined);

function hasIcon(icon: ReactNode): boolean {
  return icon !== null && icon !== undefined && icon !== false;
}

// A named file (vite.config.ts) wins over a compound suffix (test.ts),
// which in turn wins over a single extension (ts).
export function fileKind(path: string) {
  const name = baseName(path).toLowerCase();
  const exact = fileNames.get(name);
  if (exact) return exact;
  for (
    let dot = name.indexOf(".");
    dot >= 0;
    dot = name.indexOf(".", dot + 1)
  ) {
    const kind = fileExtensions.get(name.slice(dot + 1));
    if (kind) return kind;
  }
  return undefined;
}

export function ArtifactsFileIcon({
  path,
  className,
}: {
  path: string;
  className?: string;
}) {
  const renderFileIcon = useContext(FileIconView);
  const previews = usePreviews();
  const override = renderFileIcon?.(path);
  const custom = hasIcon(override) ? override : findPreviewIcon(previews, path);
  if (hasIcon(custom)) {
    return (
      <span
        aria-hidden="true"
        data-artifacts-file-icon="custom"
        className={cn(
          "inline-flex size-4 shrink-0 items-center justify-center text-kumo-subtle [&>svg]:size-full",
          className,
        )}
      >
        {custom}
      </span>
    );
  }
  const kind = fileKind(path);
  if (!kind) {
    return (
      <FileIcon
        aria-hidden
        className={cn("shrink-0 text-kumo-subtle", className)}
      />
    );
  }
  const glyph = fileGlyphs[kind];
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-artifacts-file-icon={kind}
      viewBox={glyph.viewBox}
      width="16"
      height="16"
      className={cn("shrink-0 text-kumo-subtle", className)}
    >
      {glyph.paths}
    </svg>
  );
}
