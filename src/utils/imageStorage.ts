/**
 * Client-side image compression helper so user-uploaded replacement photos
 * stay comfortably within browser localStorage limits.
 */
export async function readImageAsDataUrl(file: File, maxDimension = 900): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, or WebP).');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to load the selected image.'));
    reader.readAsDataURL(file);
  });

  // Resize gently on an offscreen canvas to preserve localStorage space
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image dimensions.'));
      el.src = rawDataUrl;
    });

    const largest = Math.max(img.width, img.height);
    const scale = largest > maxDimension ? maxDimension / largest : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawDataUrl;

    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', 0.78);
  } catch {
    return rawDataUrl;
  }
}
