import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ImageEditorModal } from './image-editor-modal'
import { Edit, Upload } from 'lucide-react'

export function ImageEditorExample() {
    const [selectedImage, setSelectedImage] = useState<string | null>(null)
    const [isEditorOpen, setIsEditorOpen] = useState(false)

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            const imageUrl = URL.createObjectURL(file)
            setSelectedImage(imageUrl)
        }
    }

    const handleSaveEditedImage = (file: File) => {
        // Aqui você pode fazer o que quiser com a imagem editada
        console.log('Imagem editada salva:', file)

        // Exemplo: criar uma nova URL para visualização
        const newImageUrl = URL.createObjectURL(file)
        setSelectedImage(newImageUrl)
    }

    return (
        <Card className="max-w-md mx-auto">
            <CardHeader>
                <CardTitle>Editor de Imagem</CardTitle>
                <CardDescription>
                    Exemplo de uso do editor de imagem com crop, filtros e ajustes
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Upload de imagem */}
                <div className="space-y-2">
                    <label className="text-sm font-medium">Selecionar imagem</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="w-full"
                    />
                </div>

                {/* Preview da imagem */}
                {selectedImage && (
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Preview</label>
                        <div className="relative">
                            <img
                                src={selectedImage}
                                alt="Preview"
                                className="w-full h-48 object-cover rounded-lg border"
                            />
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setIsEditorOpen(true)}
                                className="absolute top-2 right-2 flex items-center gap-2"
                            >
                                <Edit size={16} />
                                Editar
                            </Button>
                        </div>
                    </div>
                )}

                {/* Botão para abrir editor */}
                {selectedImage && (
                    <Button
                        onClick={() => setIsEditorOpen(true)}
                        className="w-full flex items-center gap-2"
                    >
                        <Edit size={16} />
                        Abrir Editor de Imagem
                    </Button>
                )}

                {/* Modal do editor */}
                <ImageEditorModal
                    isOpen={isEditorOpen}
                    onClose={() => setIsEditorOpen(false)}
                    image={selectedImage || ''}
                    onSave={handleSaveEditedImage}
                />
            </CardContent>
        </Card>
    )
} 