import { createContext, type ComponentType } from "react";

// Kumo, packages/kumo/src/blocks/artifacts/artifacts-code.tsx from https://github.com/cloudflare/kumo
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

import { CodeHighlighted } from "@/components/ui/code-highlighted/code-highlighted";
import { normalizeLanguage, ShikiProvider } from "@/components/ui/code-highlighted/provider";
import { cn } from "@/lib/utils";
import type { ArtifactsRenderCodeInput } from "./artifacts-types";

/** The viewer initially shows this many lines and highlights at most that many. */
export const MAX_LINES = 5000;

/** The fallback for unknown formats and the full view of very long files. */
export function ArtifactsPlainCode({
  lines,
  className,
}: {
  lines: string[];
  className?: string;
}) {
  return (
    <table
      className={cn(
        "min-w-full border-collapse font-mono text-(length:--kumo-font-size-xs)/[var(--tw-leading,var(--kumo-line-height-xs))] leading-5",
        className,
      )}
    >
      <tbody>
        {lines.map((line, index) => (
          <tr key={index}>
            <td className="w-px py-0 pr-4 pl-4 text-right align-top text-kumo-subtle select-none">
              {index + 1}
            </td>
            <td
              className="py-0 pr-4 align-top whitespace-pre text-kumo-default"
              // Inline too: Kumo's standalone CSS has no `whitespace-pre`.
              style={{ whiteSpace: "pre" }}
            >
              {line}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Kumo knows canonical language names and common aliases like ts, js and py.
const formats = new Map([
  ["svg", "html"],
  ["htm", "html"],
  ["geojson", "json"],
  ["webmanifest", "json"],
  ["tf", "hcl"],
  ["tfvars", "hcl"],
  ["patch", "diff"],
]);

/** The bundled Shiki language for a path's extension, or `null`. */
export function codeLanguage(path: string) {
  const extension = /\.([^./]+)$/.exec(path)?.[1]?.toLowerCase() ?? "";
  return normalizeLanguage(formats.get(extension) ?? extension);
}

function ArtifactsCode({ path, contents, lines }: ArtifactsRenderCodeInput) {
  const lang = codeLanguage(path);
  if (typeof lang !== "string" || lines.length > MAX_LINES) {
    return <ArtifactsPlainCode lines={lines} />;
  }

  // Only initialize a grammar for a visible code view. Match the file menu's
  // line count by ignoring the final newline when numbering the source.
  return (
    <ShikiProvider key={lang} engine="javascript" languages={[lang]}>
      <CodeHighlighted
        variant="plain"
        lang={lang}
        code={contents.replace(/\r?\n$/, "")}
        showLineNumbers
        className="pl-1 [&_.kumo-line-numbers]:text-(length:--kumo-font-size-xs)/[var(--tw-leading,var(--kumo-line-height-xs))] [&_.kumo-line-numbers]:text-kumo-subtle [&_.kumo-line-numbers]:opacity-100 [&_.kumo-line-numbers>div]:leading-5 [&_pre]:text-(length:--kumo-font-size-xs)/[var(--tw-leading,var(--kumo-line-height-xs))]! [&_pre]:leading-5!"
      />
    </ShikiProvider>
  );
}

/** Override the renderer locally, including opting into plain text for all files. */
export const CodeView =
  createContext<ComponentType<ArtifactsRenderCodeInput>>(ArtifactsCode);
