import axios from 'axios'

/**
 * Faz upload de um File diretamente para o Cloudflare R2 via presigned URL.
 *
 * Fluxo:
 *  1. Backend gera presigned URL (upload_url) + file_key
 *  2. Este helper faz PUT direto na URL do R2 com o arquivo
 *  3. Retorna o file_key para ser salvo no registro
 *
 * @param {string} uploadUrl  - URL presignada retornada pelo backend
 * @param {File}   file       - Objeto File do input
 * @param {Function} [onProgress] - Callback (percentual 0-100)
 * @returns {Promise<void>}
 */
export async function uploadToR2(uploadUrl, file, onProgress) {
  // Usa o mesmo content-type normalizado para evitar mismatch com a presigned URL
  const contentType = file.type || (file.name?.endsWith('.xml') ? 'text/xml' : 'application/octet-stream')
  await axios.put(uploadUrl, file, {
    headers: { 'Content-Type': contentType },
    onUploadProgress: (event) => {
      if (onProgress && event.total) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    },
  })
}
