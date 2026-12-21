/**
 * Shiki-powered syntax highlighting for Kumo.
 *
 * This module is intentionally separate from the main `@cloudflare/kumo` export
 * to avoid bundling Shiki (~65-250KB) for consumers who don't need it.
 *
 * Uses hardcoded themes: `github-light` for light mode, `vesper` for dark mode.
 *
 * @example
 * ```tsx
 * import { ShikiProvider, CodeHighlighted } from "@cloudflare/kumo/code";
 *
 * function App() {
 *   return (
 *     <ShikiProvider
 *       engine="javascript"
 *       languages={['tsx', 'bash', 'json']}
 *     >
 *       <CodeHighlighted code="const x = 1;" lang="tsx" />
 *     </ShikiProvider>
 *   );
 * }
 * ```
 *
 * @packageDocumentation
 */

// Components
export { ShikiProvider, normalizeLanguage } from "./provider";

// Kumo, packages/kumo/src/code/index.ts from https://github.com/cloudflare/kumo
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

export { CodeHighlighted } from "./code-highlighted";

// Hook
export { useShikiHighlighter } from "./use-shiki-highlighter";

// Constants
export { LANGUAGE_ALIASES } from "./types";

// Types
export type {
  ShikiProviderProps,
  CodeHighlightedProps,
  CodeHighlightedVariant,
  UseShikiHighlighterResult,
  ShikiEngine,
  BundledLanguage,
  LanguageAlias,
  LanguageInput,
} from "./types";
