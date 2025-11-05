import { ZoomIn, ZoomOut } from 'lucide-react'
import { useCallback, useState } from 'react'
import Cropper, { type Area } from 'react-easy-crop'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface ImageCropModalProps {
  isOpen: boolean
  onClose: () => void
  image: string
  onCropComplete: (croppedImage: string) => void
}

export function ImageCropModal({
  isOpen,
  onClose,
  image,
  onCropComplete,
}: ImageCropModalProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)
  const [loading, setLoading] = useState(false)

  const onCropChange = useCallback((crop: { x: number; y: number }) => {
    setCrop(crop)
  }, [])

  const onZoomChange = useCallback((zoom: number) => {
    setZoom(zoom)
  }, [])

  const onCropAreaChange = useCallback((_: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }, [])

  const handleCropComplete = useCallback(async () => {
    if (!croppedAreaPixels) return
    setLoading(true)
    try {
      const croppedImage = await getCroppedImg(image, croppedAreaPixels)
      onCropComplete(croppedImage)
      onClose()
    } catch (error) {
      console.error('Erro ao recortar imagem:', error)
    } finally {
      setLoading(false)
    }
  }, [croppedAreaPixels, image, onCropComplete, onClose])

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Ajustar avatar</DialogTitle>
          <DialogDescription>
            Ajuste sua foto de perfil que será exibida na aplicação
          </DialogDescription>
        </DialogHeader>
        <div className="relative h-[300px] w-full bg-black/5 rounded-lg overflow-hidden">
          <Cropper
            image={image}
            crop={crop}
            zoom={zoom}
            aspect={1}
            onCropChange={onCropChange}
            onZoomChange={onZoomChange}
            onCropAreaChange={onCropAreaChange}
            cropShape="round"
            showGrid={false}
            objectFit="contain"
          />
        </div>
        <div className="flex items-center gap-4 px-2 mt-2">
          <ZoomOut
            className="h-4 w-4 text-muted-foreground"
            aria-label="Diminuir zoom"
          />
          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            onChange={e => setZoom(Number(e.target.value))}
            className="flex-1"
            aria-label="Zoom"
          />
          <ZoomIn
            className="h-4 w-4 text-muted-foreground"
            aria-label="Aumentar zoom"
          />
        </div>
        <div className="flex justify-end gap-3 mt-4">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
            aria-label="Cancelar recorte"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleCropComplete}
            disabled={loading}
            aria-label="Confirmar recorte"
          >
            {loading ? 'Processando...' : 'Confirmar'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Função auxiliar para recortar a imagem usando canvas
// eslint-disable-next-line react-refresh/only-export-components
export async function getCroppedImg(
  src: string,
  pixelCrop: { x: number; y: number; width: number; height: number }
): Promise<string> {
  const image = new window.Image()
  image.src = src
  return new Promise(resolve => {
    image.onload = () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('No 2d context')
      canvas.width = pixelCrop.width
      canvas.height = pixelCrop.height
      ctx.beginPath()
      ctx.arc(
        canvas.width / 2,
        canvas.height / 2,
        canvas.width / 2,
        0,
        Math.PI * 2
      )
      ctx.closePath()
      ctx.clip()
      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
      )
      resolve(canvas.toDataURL('image/jpeg', 0.95))
    }
  })
}
