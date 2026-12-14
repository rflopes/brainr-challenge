export function screenPath(screenId: string): string {
  return `/screens/${encodeURIComponent(screenId)}`;
}
