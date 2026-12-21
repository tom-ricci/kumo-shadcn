"use client";

// Kumo, packages/kumo/src/code/use-shiki-highlighter.ts from https://github.com/cloudflare/kumo
// (release cloudflare/kumo@2.22.0), copied by the kumo-shadcn registry (https://github.com/tom-ricci/kumo-shadcn).
// Changes from Kumo's file: import paths.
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


import { useContext, useCallback } from "react";
import { ShikiContext } from "./context";
import { normalizeLanguage } from "./provider";
import type { UseShikiHighlighterResult } from "./types";

/**
 * Hook for accessing Shiki highlighting in custom implementations.
 *
 * Must be used within a ShikiProvider.
 *
 * Uses hardcoded themes: `github-light` for light mode, `vesper` for dark mode.
 *
 * @example
 * ```tsx
 * import { useShikiHighlighter } from "@cloudflare/kumo/code";
 *
 * function CustomCodeBlock({ code, lang }) {
 *   const { highlight, isLoading, isReady, error } = useShikiHighlighter();
 *
 *   if (error) {
 *     return <div>Failed to load highlighter</div>;
 *   }
 *
 *   if (isLoading) {
 *     return <pre><code>{code}</code></pre>;
 *   }
 *
 *   const html = highlight(code, lang);
 *
 *   // null means highlighting failed — render plain text
 *   if (html === null) {
 *     return <pre><code>{code}</code></pre>;
 *   }
 *
 *   return <pre dangerouslySetInnerHTML={{ __html: html }} />;
 * }
 * ```
 */
export function useShikiHighlighter(): UseShikiHighlighterResult {
  const context = useContext(ShikiContext);

  if (!context) {
    throw new Error(
      "useShikiHighlighter must be used within a ShikiProvider. " +
        "Wrap your app with <ShikiProvider> from '@cloudflare/kumo/code'.",
    );
  }

  const { highlighter, isLoading, error, languages, labels } = context;

  const highlight = useCallback(
    (code: string, lang: string): string | null => {
      if (!highlighter) {
        return null;
      }

      // Normalize language aliases (e.g., 'js' -> 'javascript')
      const normalizedLang = normalizeLanguage(lang);

      // Check if the language is supported
      if (!normalizedLang || !languages.includes(normalizedLang)) {
        console.warn(
          `[Kumo CodeHighlighted] Language "${lang}" is not in the ShikiProvider's languages list. ` +
            `Add it to the languages array: languages={[...existing, '${normalizedLang || lang}']}. ` +
            `Rendering as plain text.`,
        );
        return null;
      }

      try {
        // Use dual theme for light/dark mode support with hardcoded themes
        const html = highlighter.codeToHtml(code, {
          lang: normalizedLang,
          themes: {
            light: "github-light",
            dark: "vesper",
          },
        });

        return html;
      } catch (err) {
        console.warn(
          `[Kumo CodeHighlighted] Failed to highlight code with language "${lang}":`,
          err,
        );
        return null;
      }
    },
    [highlighter, languages],
  );

  return {
    highlight,
    isLoading,
    isReady: !isLoading && highlighter !== null,
    error,
    labels,
  };
}
