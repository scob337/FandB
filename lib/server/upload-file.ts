import 'server-only'
import { put } from '@vercel/blob'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

export type StoredUpload = {
  url: string
  objectKey: string
}

export async function storeUploadedFile(file: File, uniqueName: string): Promise<StoredUpload> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${uniqueName}`, file, {
      access: 'public',
      addRandomSuffix: false,
      contentType: file.type || undefined,
    })
    return { url: blob.url, objectKey: blob.pathname }
  }

  const folder = path.join(process.cwd(), 'public', 'uploads')
  await mkdir(folder, { recursive: true })
  const filePath = path.join(folder, uniqueName)
  await writeFile(filePath, Buffer.from(await file.arrayBuffer()))
  return { url: `/uploads/${uniqueName}`, objectKey: `local/uploads/${uniqueName}` }
}
