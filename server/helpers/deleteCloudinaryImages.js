import { v2 as cloudinary } from 'cloudinary'

export const deleteCloudinaryImages = async (images = []) => {
  for (const { public_id } of images) {
    if (!public_id) continue

    try {
      await cloudinary.uploader.destroy(public_id)
    } catch (error) {
      console.error(
        `Erreur lors de la suppression Cloudinary ${public_id}:`,
        error,
      )
    }
  }
}
