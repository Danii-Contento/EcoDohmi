export function makeFoodIllustration(
  kind: "bowl" | "cup" | "bag" | "bread" | "pie",
  title: string
): string {
  const iconPaths: Record<string, string> = {
    bowl: `<path d="M164 116h72a36 36 0 0 1-72 0Z" fill="#1E4D2B"/><path d="M158 116h84" stroke="#1E4D2B" stroke-width="6" stroke-linecap="round"/><path d="M184 96c0-7 6-9 6-16M200 94c0-7 6-9 6-16M216 96c0-7 6-9 6-16" stroke="#D96B27" stroke-width="4" stroke-linecap="round"/>`,
    cup: `<path d="M172 96h50v32a25 25 0 0 1-50 0V96Z" fill="#1E4D2B"/><path d="M222 104h10a10 10 0 0 1 0 20h-10" stroke="#1E4D2B" stroke-width="5" fill="none"/><path d="M188 86c0-6 5-8 5-14M204 86c0-6 5-8 5-14" stroke="#D96B27" stroke-width="4" stroke-linecap="round"/>`,
    bag: `<rect x="168" y="96" width="64" height="58" rx="10" fill="#1E4D2B"/><path d="M184 96v-6a16 16 0 0 1 32 0v6" stroke="#D96B27" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M188 126h24" stroke="#FAF7F2" stroke-width="4" stroke-linecap="round"/>`,
    bread: `<path d="M156 128c0-20 20-34 44-34s44 14 44 34c0 11-10 18-24 18h-40c-14 0-24-7-24-18Z" fill="#D96B27"/><path d="M184 102l-6 14M200 100l-6 16M216 102l-6 14" stroke="#FAF7F2" stroke-width="4" stroke-linecap="round"/>`,
    pie: `<path d="M158 134c4-24 22-38 42-38s38 14 42 38Z" fill="#D96B27"/><path d="M154 134h92" stroke="#1E4D2B" stroke-width="6" stroke-linecap="round"/><path d="M182 118c10-6 26-6 36 0" stroke="#FAF7F2" stroke-width="4" stroke-linecap="round"/>`,
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none"><rect width="400" height="300" fill="#FAF7F2"/><path d="M110 218h30a60 60 0 1 1 120 0h30" stroke="#1E4D2B" stroke-opacity="0.09" stroke-width="2" stroke-linecap="round"/><circle cx="200" cy="122" r="56" fill="#FFFFFF" stroke="#E6DFD3" stroke-width="2"/>${iconPaths[kind]}<text x="200" y="238" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="20" fill="#1F2421">${title}</text><text x="200" y="264" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="600" font-size="13" fill="#1E4D2B">0% COMISION · EL ALTO</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
