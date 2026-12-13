import { useRef, useState } from 'react'
import { Upload, FileCheck, X } from 'lucide-react'
import clsx from 'clsx'
import { uploadToR2 } from '@/api/uploadToR2'

/**
 * Componente de upload de arquivo com barra de progresso.
 * Faz upload direto no R2 via presigned URL.
 *
 * Props:
 *   label        — rótulo do campo
 *   accept       — tipos aceitos (ex: ".pdf,.xml")
 *   onPresign    — async (filename, type) => { upload_url, file_key }
 *   onComplete   — (file_key) => void  chamado após upload bem-sucedido
 *   disabled     — boolean
 */
export default function FileUpload({ label, accept, onPresign, onComplete, disabled }) {
  const inputRef              = useRef()
  const [file, setFile]       = useState(null)
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [done, setDone]       = useState(false)
  const [error, setError]     = useState(null)

  const handleChange = async (e) => {
    const selected = e.target.files?.[0]
    if (!selected) return

    setFile(selected)
    setDone(false)
    setError(null)
    setProgress(0)
    setUploading(true)

    try {
      // Normaliza o content-type — browsers podem reportar text/xml, application/xml ou vazio
      const contentType = selected.type || (selected.name.endsWith('.xml') ? 'text/xml' : 'application/octet-stream')
      const { upload_url, file_key } = await onPresign(selected.name, contentType)
      await uploadToR2(upload_url, selected, setProgress)
      setDone(true)
      onComplete?.(file_key)
    } catch (err) {
      setError('Falha no upload. Tente novamente.')
    } finally {
      setUploading(false)
    }
  }

  const clear = () => {
    setFile(null)
    setDone(false)
    setError(null)
    setProgress(0)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}

      <div
        onClick={() => !uploading && !disabled && inputRef.current?.click()}
        className={clsx(
          'relative flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed px-4 py-3 transition-colors',
          done
            ? 'border-emerald-400 bg-emerald-50'
            : error
            ? 'border-red-400 bg-red-50'
            : 'border-gray-300 bg-gray-50 hover:border-brand-400 hover:bg-brand-50',
          (uploading || disabled) && 'pointer-events-none opacity-60'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleChange}
          className="sr-only"
        />

        {done ? (
          <FileCheck className="h-5 w-5 shrink-0 text-emerald-600" />
        ) : (
          <Upload className="h-5 w-5 shrink-0 text-gray-400" />
        )}

        <div className="flex-1 min-w-0">
          {file ? (
            <p className="truncate text-sm text-gray-700">{file.name}</p>
          ) : (
            <p className="text-sm text-gray-400">Clique para selecionar o arquivo</p>
          )}

          {uploading && (
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-brand-600 transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {error && <p className="mt-0.5 text-xs text-red-600">{error}</p>}
          {done && <p className="mt-0.5 text-xs text-emerald-600">Upload concluído</p>}
        </div>

        {file && !uploading && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); clear() }}
            className="shrink-0 rounded p-0.5 text-gray-400 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )
}
