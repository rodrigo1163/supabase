
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { AvatarUploader } from "./avatar-uploader";
import { ImageEditorModal } from "./image-editor-modal";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useAuthContext } from "@/contexts/auth-provider";
import { Button } from "./ui/button";
import { Edit } from "lucide-react";


export default function SettingsProfile() {
  const [avatar, setAvatar] = useState<string | File | null>(null)
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const { uploadAvatar, editAvatar } = useAuth()
  const { user } = useAuthContext()

  async function handleAvatarUpload(file: File) {
    await uploadAvatar({ file, userId: user?.id })
    setAvatar(`https://rtrptiadcemvhphcyeeo.supabase.co/storage/v1/object/public/avatars/public/${user?.user_metadata?.avatars}`)
  }

  async function handleAvatarEdit(file: File) {
    await editAvatar({
      file,
      userId: user?.id,
      originalFileName: user?.user_metadata?.avatars
    })
    setAvatar(`https://rtrptiadcemvhphcyeeo.supabase.co/storage/v1/object/public/avatars/public/${user?.user_metadata?.avatars}`)
  }

  function handleOpenEditor() {
    if (avatar) {
      setIsEditorOpen(true)
    }
  }

  useEffect(() => {
    if (user?.user_metadata?.avatars) {
      setAvatar(`https://rtrptiadcemvhphcyeeo.supabase.co/storage/v1/object/public/avatars/public/${user?.user_metadata?.avatars}`)
    }
  }, [user?.user_metadata?.avatars])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuração de conta</CardTitle>
        <CardDescription>Configure suas informações de conta</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <AvatarUploader
          avatarUrl={
            typeof avatar === 'string'
              ? avatar
              : avatar
                ? URL.createObjectURL(avatar)
                : ''
          }
          onAvatarChange={handleAvatarUpload}
          onAvatarRemove={() => setAvatar(null)}
          size="sm"
        />

        {/* {avatar && (
          <div className="flex justify-center">
            <Button
              variant="outline"
              onClick={handleOpenEditor}
              className="flex items-center gap-2"
            >
              <Edit size={16} />
              Editar Imagem
            </Button>
          </div>
        )} */}

        <ImageEditorModal
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          image={typeof avatar === 'string' ? avatar : ''}
          onSave={handleAvatarEdit}
        />
      </CardContent>
    </Card >
  )
}
