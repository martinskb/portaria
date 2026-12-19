// Reduz para no máximo 1280 px no maior lado, JPEG 0,7.
export function jpeg(src: CanvasImageSource, w: number, h: number, max = 1280, qualidade = 0.7): Promise<Blob> {
  const k = Math.min(1, max / Math.max(w, h))
  const c = document.createElement('canvas')
  c.width = Math.round(w * k)
  c.height = Math.round(h * k)
  c.getContext('2d')!.drawImage(src, 0, 0, c.width, c.height)
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('Falha ao comprimir a foto'))), 'image/jpeg', qualidade))
}

export async function comprimir(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const b = await jpeg(bmp, bmp.width, bmp.height)
  bmp.close()
  return b
}
