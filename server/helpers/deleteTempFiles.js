import fs from 'node:fs/promises'

export const deleteTempFiles = async (files) => {
  if (!files) return

  const fileList = Object.values(files).flatMap((file) =>
    Array.isArray(file) ? file : [file],
  )

  await Promise.all(
    fileList.map(async (file) => {
      if (!file.tempFilePath) return

      try {
        await fs.unlink(file.tempFilePath)
      } catch (error) {
        console.error(`Erreur suppression temp file`, error)
      }
    }),
  )
}
