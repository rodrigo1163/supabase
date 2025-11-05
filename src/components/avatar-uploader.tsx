import { useRef, useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ImageCropModal } from './image-crop-modal'
import { cn } from '@/lib/utils'
import { useImageCrop } from '@/hooks/use-image-crop'
import { getFirstAndLastLetter } from './navbar-components/user-menu'
import { useAuthContext } from '@/contexts/auth-provider'

interface AvatarUploaderProps {
  avatarUrl?: string
  onAvatarChange: (file: File) => void
  onAvatarRemove: () => void
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

const sizeClasses = {
  sm: 'h-20 w-20',
  md: 'h-24 w-24',
  lg: 'h-32 w-32',
}

export function AvatarUploader({
  avatarUrl,
  onAvatarChange,
  onAvatarRemove,
  className,
  size = 'md',
}: AvatarUploaderProps) {
  const { user } = useAuthContext()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const {
    isModalOpen,
    selectedImage,
    handleFileSelect,
    handleCropComplete,
    handleCloseModal,
  } = useImageCrop({
    onCropComplete: async croppedImage => {
      setLoading(true)
      try {
        const response = await fetch(croppedImage)
        const blob = await response.blob()
        const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' })
        onAvatarChange(file)
      } finally {
        setLoading(false)
      }
    },
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  // Prioridade: avatarUrl prop > avatar do usuário autenticado > vazio
  const resolvedAvatarUrl =
    avatarUrl || (user?.user_metadata?.avatar_url as string | undefined) || ''
  const fallbackInitials = getFirstAndLastLetter(
    (user?.user_metadata?.name as string | undefined) || user?.email || ''
  )

  return (
    <div className={cn('flex items-center gap-6', className)}>
      {/* Avatar à esquerda */}
      <div className="flex-shrink-0 relative">
        <Avatar
          className={cn(
            'border border-muted bg-white',
            sizeClasses[size],
            loading && 'opacity-60 pointer-events-none'
          )}
        >
          <AvatarImage src={resolvedAvatarUrl} alt="Avatar" />
          <AvatarFallback>
            {resolvedAvatarUrl ? '' : fallbackInitials}
          </AvatarFallback>
        </Avatar>
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60 rounded-full">
            <span className="text-xs text-muted-foreground">Salvando...</span>
          </div>
        )}
      </div>
      {/* Informações e ações à direita */}
      <div className="flex flex-col gap-2 min-w-[220px]">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-base">Carregar avatar</span>
        </div>
        <span className="text-xs text-muted-foreground mb-1">
          Max 5MB - PNG, JPEG ou WEBP.
        </span>
        <div className="flex gap-2 mt-1">
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={onAvatarRemove}
            disabled={loading || !resolvedAvatarUrl}
            aria-label="Remover avatar"
          >
            Remover
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={handleClick}
            disabled={loading}
            aria-label={
              resolvedAvatarUrl ? 'Alterar avatar' : 'Carregar avatar'
            }
          >
            {resolvedAvatarUrl ? 'Alterar' : 'Carregar'}
          </Button>
        </div>
      </div>
      {/* Input de arquivo invisível */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Selecionar imagem de avatar"
      />
      {/* Modal de crop */}
      {selectedImage && (
        <ImageCropModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          image={selectedImage}
          onCropComplete={handleCropComplete}
        />
      )}
    </div>
  )
}
