/**
 * WebView-safe file download helper.
 * Routes through native Capacitor bridge (when registered in Part 4),
 * falls back to Web Share API for files inside WebViews, and uses
 * delayed object URL revocation on standard web browsers.
 */
export async function saveBlobFile(blob: Blob, filename: string): Promise<void> {
  if (typeof window !== 'undefined' && window.__TRIPMATE_NATIVE_SAVE_FILE__) {
    await window.__TRIPMATE_NATIVE_SAVE_FILE__(blob, filename);
    return;
  }

  const isCapacitorNative =
    typeof window !== 'undefined' &&
    Boolean(window.Capacitor?.isNativePlatform?.());

  if (
    isCapacitorNative &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof File !== 'undefined'
  ) {
    try {
      const file = new File([blob], filename, {
        type: blob.type || 'application/octet-stream',
      });
      if (
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({ title: filename, files: [file] });
        return;
      }
    } catch (err) {
      if ((err as { name?: string }).name === 'AbortError') {
        return;
      }
      // Fall through to anchor fallback if share is unavailable
    }
  }

  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
