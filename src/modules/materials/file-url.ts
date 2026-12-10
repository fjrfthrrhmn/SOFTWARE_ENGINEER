export function isBlobUrl(url: string) {
  try {
    const hostname = new URL(url).hostname
    return hostname.endsWith(".blob.vercel-storage.com")
  } catch {
    return false
  }
}

export function materialFileHref(material: { id: number; fileUrl: string }) {
  return isBlobUrl(material.fileUrl)
    ? `/api/materials/${material.id}/file`
    : material.fileUrl
}
