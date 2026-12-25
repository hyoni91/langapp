// APNG のアニメーションを失わないよう、最初の画像データより前のチャンクを確認する。
async function isStaticPng(file: File) {
  const header = new DataView(await file.slice(0, 65536).arrayBuffer());
  for (let offset = 8; offset + 8 <= header.byteLength; ) {
    const type = header.getUint32(offset + 4);
    if (type === 0x6163544c) return false; // acTL
    if (type === 0x49444154) return true; // IDAT
    offset += 12 + header.getUint32(offset);
  }
  return false;
}

export async function prepareWordImage(file: File): Promise<File> {
  if (file.type !== "image/jpeg" && file.type !== "image/png") return file;

  let bitmap: ImageBitmap | undefined;
  try {
    if (file.type === "image/png" && !(await isStaticPng(file))) return file;
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= 100 * 1024) return file;

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(resolve =>
      canvas.toBlob(resolve, "image/webp", 0.82)
    );
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    return new File([blob], "word.webp", { type: blob.type });
  } catch {
    // 非対応ブラウザでも従来のアップロード方法を維持する。
    return file;
  } finally {
    bitmap?.close();
  }
}
