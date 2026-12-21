/**
 * Shared SVG filter: maps a painting's light values onto carbon -> Klein -> gesso.
 * Rendered once in the root layout, referenced from CSS as url(#duotone-klein).
 */
export function DuotoneDefs() {
  return (
    <svg width="0" height="0" aria-hidden focusable="false" style={{ position: "absolute" }}>
      <filter id="duotone-klein" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.047 0.122 0.933" />
          <feFuncG type="table" tableValues="0.047 0.169 0.906" />
          <feFuncB type="table" tableValues="0.051 1 0.843" />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}
