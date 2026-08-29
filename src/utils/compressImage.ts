const MAX_IMAGE_DIMENSION = 1600;
const MAX_OUTPUT_BYTES = 900 * 1024;

const canvasToDataUrl = (canvas: HTMLCanvasElement, quality: number) =>
  canvas.toDataURL('image/jpeg', quality);

export const compressImage = (file: File): Promise<string> => new Promise((resolve, reject) => {
  const reader = new FileReader();

  reader.onerror = () => reject(new Error('Unable to read image'));
  reader.onload = () => {
    const image = new Image();
    image.onerror = () => reject(new Error('Unable to decode image'));
    image.onload = () => {
      const scale = Math.min(
        MAX_IMAGE_DIMENSION / image.width,
        MAX_IMAGE_DIMENSION / image.height,
        1
      );
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));

      const context = canvas.getContext('2d');
      if (!context) {
        reject(new Error('Unable to process image'));
        return;
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      let quality = 0.86;
      let result = canvasToDataUrl(canvas, quality);

      while (result.length * 0.75 > MAX_OUTPUT_BYTES && quality > 0.45) {
        quality -= 0.08;
        result = canvasToDataUrl(canvas, quality);
      }

      resolve(result);
    };
    image.src = reader.result as string;
  };

  reader.readAsDataURL(file);
});