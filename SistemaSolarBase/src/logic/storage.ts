export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    // localStorage puede estar bloqueado o no disponible: fallo silencioso.
    return null
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // localStorage puede estar bloqueado o lleno: fallo silencioso.
  }
}
