import type { ReactNode } from "react";

// Kumo, packages/kumo/src/blocks/artifacts/artifacts.tsx from https://github.com/cloudflare/kumo
// (release cloudflare/kumo@2.22.0), copied by the kumo-shadcn registry (https://github.com/tom-ricci/kumo-shadcn).
// Changes from Kumo's file: import paths.
// Also changed: Kumo's type scale classes (text-xs, text-sm, text-base, text-lg) read --kumo-font-size-* and --kumo-line-height-*, not your theme's --text-*.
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

import { cn } from "@/lib/utils";
import { ArtifactsProvider, useArtifactsView } from "./artifacts-context";
import { DiffView } from "./artifacts-diff";
import { FileIconView } from "./artifacts-file-icon";
import { ArtifactsRepoBrowser } from "./artifacts-repo-browser";
import { ArtifactsRepoList } from "./artifacts-repo-list";
import type { ArtifactsProps } from "./artifacts-types";

/** Browse repositories with a set of async loaders. Supply action callbacks to enable writes. */
export function Artifacts(props: ArtifactsProps) {
  let block = (
    <ArtifactsProvider props={props}>
      <ArtifactsLayout />
    </ArtifactsProvider>
  );
  // Without `renderDiff`, an outer `DiffView` provider still applies.
  if (props.renderDiff) {
    block = (
      <DiffView.Provider value={props.renderDiff}>{block}</DiffView.Provider>
    );
  }
  // Without `renderFileIcon`, an outer `FileIconView` provider still applies.
  if (props.renderFileIcon) {
    block = (
      <FileIconView.Provider value={props.renderFileIcon}>
        {block}
      </FileIconView.Provider>
    );
  }
  return block;
}

/** Edit the repository layout here without losing the list and create routes. */
export function ArtifactsLayout({ repository }: { repository?: ReactNode }) {
  const { props, location, creating, namespace, hasFileSidebar } =
    useArtifactsView();
  return (
    <div
      data-artifacts-root=""
      data-view={location ? "repo" : creating ? "create" : "list"}
      data-tab={location?.tab}
      className={cn(
        "@container/artifacts flex w-full min-w-0 flex-col text-(length:--kumo-font-size-sm)/[var(--tw-leading,var(--kumo-line-height-sm))] text-kumo-default",
        !repository && hasFileSidebar && "h-full",
        props.className,
      )}
    >
      {location ? (
        (repository ?? <ArtifactsRepoBrowser />)
      ) : (
        <ArtifactsRepoList key={namespace} />
      )}
    </div>
  );
}

export type * from "./artifacts-types";
export { formatLocation, parseLocation } from "./artifacts-utils";
export {
  ArtifactsCompare,
  type ArtifactsCompareProps,
} from "./artifacts-compare";
export {
  ArtifactsDiff,
  ArtifactsDiffBrowser,
  ArtifactsDiffList,
  DiffView,
  type ArtifactsDiffListHandle,
  type ArtifactsDiffListProps,
  type ArtifactsDiffProps,
} from "./artifacts-diff";
export { FileIconView } from "./artifacts-file-icon";
