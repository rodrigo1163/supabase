import { useState, useCallback } from "react";

export interface ImageEditOptions {
  brightness?: number;
  contrast?: number;
  saturation?: number;
  blur?: number;
  rotate?: number;
  flip?: {
    horizontal: boolean;
    vertical: boolean;
  };
}

export interface ImageEditState {
  originalImage: string | null;
  editedImage: string | null;
  crop: { x: number; y: number };
  zoom: number;
  rotation: number;
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
  flip: { horizontal: boolean; vertical: boolean };
  isModalOpen: boolean;
  isLoading: boolean;
}

const DEFAULT_EDIT_STATE: Omit<
  ImageEditState,
  "originalImage" | "editedImage" | "isModalOpen" | "isLoading"
> = {
  crop: { x: 0, y: 0 },
  zoom: 1,
  rotation: 0,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  flip: { horizontal: false, vertical: false },
};

export function useImageEditor() {
  const [state, setState] = useState<ImageEditState>({
    ...DEFAULT_EDIT_STATE,
    originalImage: null,
    editedImage: null,
    isModalOpen: false,
    isLoading: false,
  });

  const openEditor = useCallback((imageUrl: string) => {
    setState((prev) => ({
      ...prev,
      originalImage: imageUrl,
      editedImage: imageUrl,
      isModalOpen: true,
      ...DEFAULT_EDIT_STATE,
    }));
  }, []);

  const closeEditor = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isModalOpen: false,
      originalImage: null,
      editedImage: null,
    }));
  }, []);

  const updateCrop = useCallback((crop: { x: number; y: number }) => {
    setState((prev) => ({ ...prev, crop }));
  }, []);

  const updateZoom = useCallback((zoom: number) => {
    setState((prev) => ({ ...prev, zoom }));
  }, []);

  const updateRotation = useCallback((rotation: number) => {
    setState((prev) => ({ ...prev, rotation }));
  }, []);

  const updateBrightness = useCallback((brightness: number) => {
    setState((prev) => ({ ...prev, brightness }));
  }, []);

  const updateContrast = useCallback((contrast: number) => {
    setState((prev) => ({ ...prev, contrast }));
  }, []);

  const updateSaturation = useCallback((saturation: number) => {
    setState((prev) => ({ ...prev, saturation }));
  }, []);

  const updateBlur = useCallback((blur: number) => {
    setState((prev) => ({ ...prev, blur }));
  }, []);

  const updateFlip = useCallback(
    (flip: { horizontal: boolean; vertical: boolean }) => {
      setState((prev) => ({ ...prev, flip }));
    },
    []
  );

  const resetEdits = useCallback(() => {
    setState((prev) => ({
      ...prev,
      ...DEFAULT_EDIT_STATE,
      editedImage: prev.originalImage,
    }));
  }, []);

  const applyEdits = useCallback(async (): Promise<string> => {
    if (!state.originalImage) throw new Error("Nenhuma imagem selecionada");

    setState((prev) => ({ ...prev, isLoading: true }));

    try {
      const editedImage = await applyImageFilters(state.originalImage, {
        brightness: state.brightness,
        contrast: state.contrast,
        saturation: state.saturation,
        blur: state.blur,
        rotate: state.rotation,
        flip: state.flip,
      });

      setState((prev) => ({ ...prev, editedImage, isLoading: false }));
      return editedImage;
    } catch (error) {
      setState((prev) => ({ ...prev, isLoading: false }));
      throw error;
    }
  }, [
    state.originalImage,
    state.brightness,
    state.contrast,
    state.saturation,
    state.blur,
    state.rotation,
    state.flip,
  ]);

  const saveEdits = useCallback(async (): Promise<File> => {
    const editedImageUrl = await applyEdits();
    const response = await fetch(editedImageUrl);
    const blob = await response.blob();
    return new File([blob], "edited-image.jpg", { type: "image/jpeg" });
  }, [applyEdits]);

  return {
    ...state,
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
    applyEdits,
    saveEdits,
  };
}

// Função auxiliar para aplicar filtros na imagem
async function applyImageFilters(
  imageUrl: string,
  options: ImageEditOptions
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        reject(new Error("Não foi possível obter o contexto 2D"));
        return;
      }

      // Aplica rotação
      if (options.rotate) {
        const centerX = img.width / 2;
        const centerY = img.height / 2;
        ctx.translate(centerX, centerY);
        ctx.rotate((options.rotate * Math.PI) / 180);
        ctx.translate(-centerX, -centerY);
      }

      // Aplica flip
      if (options.flip?.horizontal) {
        ctx.scale(-1, 1);
        ctx.translate(-img.width, 0);
      }
      if (options.flip?.vertical) {
        ctx.scale(1, -1);
        ctx.translate(0, -img.height);
      }

      // Desenha a imagem
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      // Aplica filtros CSS
      const filters = [];
      if (options.brightness !== undefined) {
        filters.push(`brightness(${options.brightness}%)`);
      }
      if (options.contrast !== undefined) {
        filters.push(`contrast(${options.contrast}%)`);
      }
      if (options.saturation !== undefined) {
        filters.push(`saturate(${options.saturation}%)`);
      }
      if (options.blur !== undefined) {
        filters.push(`blur(${options.blur}px)`);
      }

      if (filters.length > 0) {
        // Para filtros CSS, precisamos criar um elemento temporário
        const tempCanvas = document.createElement("canvas");
        const tempCtx = tempCanvas.getContext("2d");

        if (!tempCtx) {
          reject(new Error("Não foi possível obter o contexto 2D temporário"));
          return;
        }

        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;

        // Aplica os filtros usando CSS
        tempCanvas.style.filter = filters.join(" ");

        // Desenha o canvas original no temporário
        tempCtx.drawImage(canvas, 0, 0);

        resolve(tempCanvas.toDataURL("image/jpeg", 0.95));
      } else {
        resolve(canvas.toDataURL("image/jpeg", 0.95));
      }
    };

    img.onerror = () => {
      reject(new Error("Erro ao carregar a imagem"));
    };

    img.src = imageUrl;
  });
}
