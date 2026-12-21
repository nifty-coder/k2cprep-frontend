export const MAX_PICTURE_LENGTH = 80000;
const SIZE = 256;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

const loadBitmap = async (file) => {
    if (typeof createImageBitmap === 'function') {
        try {
            return await createImageBitmap(file);
        } catch {
            // fall through to <img>
        }
    }
    const url = URL.createObjectURL(file);
    try {
        return await new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('unreadable'));
            img.src = url;
        });
    } finally {
        URL.revokeObjectURL(url);
    }
};

// Center-crops to 256x256 on white and returns a JPEG data URL under MAX_PICTURE_LENGTH characters.
export const resizeImage = async (file) => {
    if (!file || !ACCEPTED.includes(file.type)) {
        throw new Error('Please choose a JPEG, PNG or WebP image.');
    }
    let source;
    try {
        source = await loadBitmap(file);
    } catch {
        throw new Error('That image could not be read. Try a different file.');
    }
    const w = source.width;
    const h = source.height;
    if (!w || !h) throw new Error('That image could not be read. Try a different file.');

    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, SIZE, SIZE);
    const side = Math.min(w, h);
    ctx.drawImage(source, (w - side) / 2, (h - side) / 2, side, side, 0, 0, SIZE, SIZE);
    if (typeof source.close === 'function') source.close();

    for (let quality = 0.9; quality >= 0.2; quality -= 0.1) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.startsWith('data:image/jpeg') && dataUrl.length < MAX_PICTURE_LENGTH) return dataUrl;
    }
    throw new Error('That image is too detailed to shrink enough. Try a simpler photo.');
};
