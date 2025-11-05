import { useCallback, useState } from 'react'
import { RotateCcw, RotateCw, FlipHorizontal, FlipVertical, Sun, Contrast, Palette, Crop, Save } from 'lucide-react'
import Cropper from 'react-easy-crop'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useImageEditor } from '@/hooks/use-image-editor'

interface ImageEditorModalProps {
    isOpen: boolean
    onClose: () => void
    image: string
    onSave: (file: File) => void
}

export function ImageEditorModal({
    isOpen,
    onClose,
    image,
    onSave,
}: ImageEditorModalProps) {
    const [activeTab, setActiveTab] = useState('crop')

    const [isProcessing, setIsProcessing] = useState(false)

    const {
        originalImage,
        editedImage,
        crop,
        zoom,
        rotation,
        brightness,
        contrast,
        saturation,
        blur,
        flip,
        isLoading,
        openEditor,
        closeEditor,
        updateCrop,
        updateZoom,
        updateRotation,
        updateBrightness,
        updateContrast,
        updateSaturation,
        updateBlur,
        updateFlip,
        resetEdits,
        saveEdits,
    } = useImageEditor()

    // Inicializa o editor quando o modal abre
    useState(() => {
        if (isOpen && image) {
            openEditor(image)
        }
    })

    const handleClose = useCallback(() => {
        closeEditor()
        onClose()
    }, [closeEditor, onClose])

    const onCropChange = useCallback((crop: { x: number; y: number }) => {
        updateCrop(crop)
    }, [updateCrop])

    const onZoomChange = useCallback((zoom: number) => {
        updateZoom(zoom)
    }, [updateZoom])



    const handleRotateLeft = useCallback(() => {
        updateRotation(rotation - 90)
    }, [rotation, updateRotation])

    const handleRotateRight = useCallback(() => {
        updateRotation(rotation + 90)
    }, [rotation, updateRotation])

    const handleFlipHorizontal = useCallback(() => {
        updateFlip({ ...flip, horizontal: !flip.horizontal })
    }, [flip, updateFlip])

    const handleFlipVertical = useCallback(() => {
        updateFlip({ ...flip, vertical: !flip.vertical })
    }, [flip, updateFlip])

    const handleSave = useCallback(async () => {
        setIsProcessing(true)
        try {
            const file = await saveEdits()
            onSave(file)
            handleClose()
        } catch (error) {
            console.error('Erro ao salvar imagem:', error)
        } finally {
            setIsProcessing(false)
        }
    }, [saveEdits, onSave, handleClose])

    const handleReset = useCallback(() => {
        resetEdits()
    }, [resetEdits])

    const displayImage = editedImage || originalImage || image

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-hidden">
                <DialogHeader>
                    <DialogTitle>Editor de Imagem</DialogTitle>
                    <DialogDescription>
                        Edite sua imagem com ferramentas de crop, ajustes e filtros
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col h-full gap-4">
                    {/* Área de visualização da imagem */}
                    <div className="relative h-[400px] w-full bg-black/5 rounded-lg overflow-hidden">
                        {activeTab === 'crop' ? (
                            <Cropper
                                image={displayImage}
                                crop={crop}
                                zoom={zoom}
                                aspect={1}
                                onCropChange={onCropChange}
                                onZoomChange={onZoomChange}
                                cropShape="round"
                                showGrid={false}
                                objectFit="contain"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <img
                                    src={displayImage}
                                    alt="Preview"
                                    className="max-w-full max-h-full object-contain"
                                    style={{
                                        transform: `
                      rotate(${rotation}deg) 
                      scaleX(${flip.horizontal ? -1 : 1}) 
                      scaleY(${flip.vertical ? -1 : 1})
                    `,
                                        filter: `
                      brightness(${brightness}%) 
                      contrast(${contrast}%) 
                      saturate(${saturation}%) 
                      blur(${blur}px)
                    `
                                    }}
                                />
                            </div>
                        )}
                    </div>

                    {/* Controles de edição */}
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="crop" className="flex items-center gap-2">
                                <Crop size={16} />
                                Crop
                            </TabsTrigger>
                            <TabsTrigger value="adjust" className="flex items-center gap-2">
                                <Sun size={16} />
                                Ajustes
                            </TabsTrigger>
                            <TabsTrigger value="filters" className="flex items-center gap-2">
                                <Palette size={16} />
                                Filtros
                            </TabsTrigger>
                            <TabsTrigger value="transform" className="flex items-center gap-2">
                                <RotateCw size={16} />
                                Transformar
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="crop" className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Zoom</label>
                                <input
                                    type="range"
                                    min={1}
                                    max={3}
                                    step={0.1}
                                    value={zoom}
                                    onChange={e => updateZoom(Number(e.target.value))}
                                    className="flex-1 w-full"
                                    aria-label="Zoom"
                                />
                            </div>
                        </TabsContent>

                        <TabsContent value="adjust" className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Sun size={16} />
                                    Brilho
                                </label>
                                <input
                                    type="range"
                                    min={0}
                                    max={200}
                                    step={1}
                                    value={brightness}
                                    onChange={e => updateBrightness(Number(e.target.value))}
                                    className="flex-1 w-full"
                                    aria-label="Brilho"
                                />
                                <span className="text-xs text-muted-foreground">{brightness}%</span>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Contrast size={16} />
                                    Contraste
                                </label>
                                <input
                                    type="range"
                                    min={0}
                                    max={200}
                                    step={1}
                                    value={contrast}
                                    onChange={e => updateContrast(Number(e.target.value))}
                                    className="flex-1 w-full"
                                    aria-label="Contraste"
                                />
                                <span className="text-xs text-muted-foreground">{contrast}%</span>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Palette size={16} />
                                    Saturação
                                </label>
                                <input
                                    type="range"
                                    min={0}
                                    max={200}
                                    step={1}
                                    value={saturation}
                                    onChange={e => updateSaturation(Number(e.target.value))}
                                    className="flex-1 w-full"
                                    aria-label="Saturação"
                                />
                                <span className="text-xs text-muted-foreground">{saturation}%</span>
                            </div>
                        </TabsContent>

                        <TabsContent value="filters" className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    Desfoque
                                </label>
                                <input
                                    type="range"
                                    min={0}
                                    max={10}
                                    step={0.5}
                                    value={blur}
                                    onChange={e => updateBlur(Number(e.target.value))}
                                    className="flex-1 w-full"
                                    aria-label="Desfoque"
                                />
                                <span className="text-xs text-muted-foreground">{blur}px</span>
                            </div>
                        </TabsContent>

                        <TabsContent value="transform" className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <Button
                                    variant="outline"
                                    onClick={handleRotateLeft}
                                    className="flex items-center gap-2"
                                >
                                    <RotateCcw size={16} />
                                    Girar Esquerda
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={handleRotateRight}
                                    className="flex items-center gap-2"
                                >
                                    <RotateCw size={16} />
                                    Girar Direita
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={handleFlipHorizontal}
                                    className={`flex items-center gap-2 ${flip.horizontal ? 'bg-primary text-primary-foreground' : ''}`}
                                >
                                    <FlipHorizontal size={16} />
                                    Espelhar H
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={handleFlipVertical}
                                    className={`flex items-center gap-2 ${flip.vertical ? 'bg-primary text-primary-foreground' : ''}`}
                                >
                                    <FlipVertical size={16} />
                                    Espelhar V
                                </Button>
                            </div>
                        </TabsContent>
                    </Tabs>

                    {/* Botões de ação */}
                    <div className="flex justify-between items-center pt-4 border-t">
                        <Button
                            variant="outline"
                            onClick={handleReset}
                            disabled={isLoading}
                        >
                            Resetar
                        </Button>

                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={handleClose}
                                disabled={isLoading || isProcessing}
                            >
                                Cancelar
                            </Button>
                            <Button
                                onClick={handleSave}
                                disabled={isLoading || isProcessing}
                                className="flex items-center gap-2"
                            >
                                {isProcessing ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                        Salvando...
                                    </>
                                ) : (
                                    <>
                                        <Save size={16} />
                                        Salvar
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
} 