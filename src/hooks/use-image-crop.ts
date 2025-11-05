import { useState } from 'react'

interface UseImageCropOptions {
  onCropComplete: (croppedImage: string) => void
}

export function useImageCrop({ onCropComplete }: UseImageCropOptions) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const handleFileSelect = (file: File) => {
    const reader = new FileReader()
    reader.onload = e => {
      setSelectedImage(e.target?.result as string)
      setIsModalOpen(true)
    }
    reader.readAsDataURL(file)
  }

  const handleCropComplete = (croppedImage: string) => {
    onCropComplete(croppedImage)
    setIsModalOpen(false)
    setSelectedImage(null)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedImage(null)
  }

  return {
    isModalOpen,
    selectedImage,
    handleFileSelect,
    handleCropComplete,
    handleCloseModal,
  }
}
