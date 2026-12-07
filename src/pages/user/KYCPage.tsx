import { useEffect, useRef, useState, type ChangeEvent } from "react"
import { useAuth } from "../../contexts/AuthContext"
import { KYCService } from "../../services/kyc"
import { api } from "../../services/api"
import { useNavigate } from "react-router-dom"
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  XCircle,
  IdentificationCard,
  Camera,
  Image,
  UserCircle,
  MagnifyingGlass,
  CircleNotch,
  Check
} from "@phosphor-icons/react"
import Toast from "../../components/ui/Toast"

type VerificationStatus = "LOADING" | "VERIFIED" | "PENDING" | "REJECTED" | string

type UploadCardProps = {
  title: string
  file: File | null
  onChange: (file: File | null) => void
  camera?: boolean
  id: string
}

export default function KYCPage() {
  const navigate = useNavigate()
  const { refreshUser } = useAuth()

  const [status, setStatus] = useState<VerificationStatus>("LOADING")
  const [nif, setNif] = useState("")
  const [fullName, setFullName] = useState("")
  const [nifLoading, setNifLoading] = useState(false)
  const [nifVerified, setNifVerified] = useState(false)
  const [nifError, setNifError] = useState("")

  const [frontFile, setFrontFile] = useState<File | null>(null)
  const [backFile, setBackFile] = useState<File | null>(null)
  const [selfieFile, setSelfieFile] = useState<File | null>(null)

  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "error" as "success" | "error"
  })

  useEffect(() => {
    if (!toast.visible) return
    const timer = window.setTimeout(() => {
      setToast(previous => ({ ...previous, visible: false }))
    }, 3500)
    return () => window.clearTimeout(timer)
  }, [toast.visible, toast.message])

  function notify(message: string, type: "success" | "error" = "error") {
    setToast({ visible: true, message, type })
  }

  async function loadStatus() {
    try {
      const response = await KYCService.status()
      const nextStatus = response.data.status
      setStatus(nextStatus)
      if (nextStatus === "VERIFIED") await refreshUser()
    } catch {
      notify("Não foi possível carregar o estado da verificação.")
      setStatus("NOT_SUBMITTED")
    }
  }

  useEffect(() => {
    void loadStatus()
  }, [])

  async function handleVerifyNif() {
    const normalizedNif = nif.replace(/\s+/g, "").toUpperCase()

    if (!normalizedNif) {
      setNifError("Introduza o número do BI ou NIF.")
      return
    }

    try {
      setNifLoading(true)
      setNifError("")
      setNifVerified(false)
      setFullName("")

      const { data } = await api.post<{
        success: boolean
        data?: {
          nif: string
          name: string
          status: string
        }
      }>("/agt/verify-nif", { nif: normalizedNif })

      if (!data?.success || !data.data?.name?.trim()) {
        throw new Error("NIF_INVALID_RESPONSE")
      }

      if (data.data.status !== "active") {
        throw new Error("NIF_INACTIVE")
      }

      setNif(normalizedNif)
      setFullName(data.data.name.trim())
      setNifVerified(true)
      notify("Identidade confirmada.", "success")
    } catch (error: any) {
      const httpStatus = error?.response?.status
      const code = error?.response?.data?.code
      const message =
        error?.message === "NIF_INACTIVE"
          ? "Este documento não está ativo."
          : httpStatus === 404 || code === "NIF_NOT_FOUND"
            ? "Documento não encontrado."
            : httpStatus === 429
              ? "Limite de consultas atingido. Tente mais tarde."
              : httpStatus >= 500
                ? "Serviço temporariamente indisponível."
                : "Não foi possível confirmar o documento. Verifique o número."

      setNifVerified(false)
      setFullName("")
      setNifError(message)
      notify(message)
    } finally {
      setNifLoading(false)
    }
  }

  function handleNifChange(value: string) {
    setNif(value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase())
    setNifVerified(false)
    setFullName("")
    setNifError("")
  }

  async function submit() {
    if (!nifVerified || !fullName.trim()) {
      notify("Consulte e confirme o BI/NIF antes de continuar.")
      return
    }

    if (!frontFile || !backFile || !selfieFile) {
      notify("Carregue a frente, o verso e a selfie.")
      return
    }

    try {
      setLoading(true)
      const formData = new FormData()
      formData.append("fullName", fullName.trim())
      formData.append("frontImage", frontFile)
      formData.append("backImage", backFile)
      formData.append("selfieImage", selfieFile)

      await KYCService.submit(formData)
      notify("Documentos enviados.", "success")
      await loadStatus()
    } catch (error: any) {
      notify(error?.response?.data?.message || "Não foi possível enviar os documentos.")
    } finally {
      setLoading(false)
    }
  }

  if (status === "LOADING") {
    return (
      <div className="min-h-screen bg-[#0a2533] px-5 py-8 text-[#e0f2fe]">
        <div className="mx-auto max-w-xl animate-pulse space-y-4">
          <div className="h-10 w-40 rounded-lg bg-[#0e364a]" />
          <div className="h-36 rounded-2xl bg-[#0e364a]" />
          <div className="h-36 rounded-2xl bg-[#0e364a]" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a2533] pb-28 font-sans text-[#e0f2fe]">
      <Toast
        message={toast.message}
        visible={toast.visible}
        type={toast.type}
        onClose={() => setToast(previous => ({ ...previous, visible: false }))}
      />

      <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-cyan-500/10 bg-[#0a2533]/95 px-4 py-4 backdrop-blur">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Voltar"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/20 bg-[#0e364a] text-cyan-200 transition hover:bg-[#124158]"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-semibold text-white">Verificação de identidade</h1>
      </header>

      <main className="mx-auto max-w-xl space-y-4 px-4 py-5">
        <StatusPanel status={status} />

        {status !== "VERIFIED" && status !== "PENDING" && (
          <>
            <section className="rounded-2xl border border-cyan-500/20 bg-[#0e364a] p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-2">
                <IdentificationCard size={20} className="text-cyan-300" />
                <h2 className="text-sm font-semibold text-white">Identificação</h2>
              </div>

              <label htmlFor="kyc-nif" className="mb-2 block text-sm font-medium text-cyan-100/80">
                Número do BI ou NIF
              </label>
              <div className="flex gap-2">
                <input
                  id="kyc-nif"
                  type="text"
                  autoComplete="off"
                  maxLength={20}
                  value={nif}
                  disabled={nifLoading || nifVerified}
                  onChange={event => handleNifChange(event.target.value)}
                  onKeyDown={event => {
                    if (event.key === "Enter") {
                      event.preventDefault()
                      void handleVerifyNif()
                    }
                  }}
                  placeholder="Introduza o número"
                  className="h-12 min-w-0 flex-1 rounded-xl border border-cyan-500/20 bg-[#0a2533] px-3 text-sm uppercase text-white outline-none transition placeholder:text-cyan-100/35 focus:border-cyan-400 disabled:opacity-70"
                />
                <button
                  type="button"
                  onClick={() => void handleVerifyNif()}
                  disabled={!nif.trim() || nifLoading || nifVerified}
                  className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-cyan-600 px-3 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {nifLoading ? (
                    <CircleNotch size={17} className="animate-spin" />
                  ) : nifVerified ? (
                    <Check size={17} />
                  ) : (
                    <MagnifyingGlass size={17} />
                  )}
                  {nifLoading ? "A consultar" : nifVerified ? "Confirmado" : "Consultar"}
                </button>
              </div>

              {nifError && <p role="alert" className="mt-2 text-xs text-red-300">{nifError}</p>}

              {nifVerified && (
                <div className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-3">
                  <p className="mb-1 text-xs text-emerald-200/70">Nome associado ao documento</p>
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <UserCircle size={17} className="text-emerald-300" />
                    {fullName}
                  </div>
                </div>
              )}
            </section>

            <UploadCard
              id="kyc-front"
              title="Bilhete de Identidade — Frente"
              file={frontFile}
              onChange={setFrontFile}
              camera
            />

            <UploadCard
              id="kyc-back"
              title="Bilhete de Identidade — Verso"
              file={backFile}
              onChange={setBackFile}
              camera
            />

            <UploadCard
              id="kyc-selfie"
              title="Fotografia do rosto"
              file={selfieFile}
              onChange={setSelfieFile}
              camera
            />

            <button
              type="button"
              onClick={() => void submit()}
              disabled={loading || !nifVerified || !frontFile || !backFile || !selfieFile}
              className="flex h-13 min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-5 py-4 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {loading ? (
                <>
                  <CircleNotch size={19} className="animate-spin" />
                  A enviar...
                </>
              ) : (
                <>
                  Enviar documentos
                  <CheckCircle size={19} />
                </>
              )}
            </button>
          </>
        )}
      </main>
    </div>
  )
}

function StatusPanel({ status }: { status: string }) {
  if (status === "VERIFIED") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-[#0e364a] p-4">
        <CheckCircle size={25} weight="fill" className="shrink-0 text-emerald-400" />
        <div>
          <h2 className="text-sm font-semibold text-white">Identidade verificada</h2>
          <p className="mt-0.5 text-xs text-cyan-100/65">A verificação foi concluída.</p>
        </div>
      </div>
    )
  }

  if (status === "PENDING") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-cyan-400/20 bg-[#0e364a] p-4">
        <Clock size={25} className="shrink-0 text-cyan-300" />
        <div>
          <h2 className="text-sm font-semibold text-white">Verificação em análise</h2>
          <p className="mt-0.5 text-xs text-cyan-100/65">Aguarde a validação dos documentos.</p>
        </div>
      </div>
    )
  }

  if (status === "REJECTED") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-red-400/20 bg-[#0e364a] p-4">
        <XCircle size={25} className="shrink-0 text-red-400" />
        <div>
          <h2 className="text-sm font-semibold text-white">Verificação recusada</h2>
          <p className="mt-0.5 text-xs text-cyan-100/65">Envie novamente imagens legíveis e válidas.</p>
        </div>
      </div>
    )
  }

  return null
}

function UploadCard({ title, file, onChange, id }: UploadCardProps) {
  const [preview, setPreview] = useState<string | null>(null)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [cameraError, setCameraError] = useState("")
  const [cameraLoading, setCameraLoading] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!file) {
      setPreview(null)
      return
    }
    const objectUrl = URL.createObjectURL(file)
    setPreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(track => track.stop())
    }
  }, [])

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.files?.[0] ?? null)
    event.target.value = ""
  }

  async function openCamera() {
    setCameraError("")
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("A câmara não está disponível neste navegador. Utilize HTTPS ou localhost e permita o acesso à câmara.")
      return
    }

    try {
      setCameraLoading(true)
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: id === "kyc-selfie" ? "user" : { ideal: "environment" },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      })
      streamRef.current = stream
      setCameraOpen(true)
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          void videoRef.current.play().catch(() => {
            setCameraError("Não foi possível iniciar a pré-visualização da câmara.")
          })
        }
      })
    } catch (error) {
      const name = (error as DOMException)?.name
      setCameraError(
        name === "NotAllowedError"
          ? "Permita o acesso à câmara nas definições do navegador."
          : name === "NotFoundError"
            ? "Não foi encontrada uma câmara neste dispositivo."
            : "Não foi possível abrir a câmara. Verifique as permissões e tente novamente."
      )
    } finally {
      setCameraLoading(false)
    }
  }

  function closeCamera() {
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    setCameraOpen(false)
  }

  function capturePhoto() {
    const video = videoRef.current
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError("A câmara ainda não está pronta. Aguarde um instante.")
      return
    }

    const canvas = document.createElement("canvas")
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const context = canvas.getContext("2d")
    if (!context) {
      setCameraError("Não foi possível processar a fotografia.")
      return
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(blob => {
      if (!blob) {
        setCameraError("Não foi possível guardar a fotografia. Tente novamente.")
        return
      }
      const photo = new File([blob], `${id}-${Date.now()}.jpg`, { type: "image/jpeg" })
      onChange(photo)
      closeCamera()
    }, "image/jpeg", 0.92)
  }

  return (
    <section className="rounded-2xl border border-cyan-500/20 bg-[#0e364a] p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        {file && <span className="text-xs font-medium text-emerald-300">Carregado</span>}
      </div>

      {preview ? (
        <div className="mb-3 overflow-hidden rounded-xl border border-cyan-500/20 bg-[#0a2533] p-2">
          <img src={preview} alt={title} className="max-h-64 w-full rounded-lg object-contain" />
        </div>
      ) : (
        <div className="mb-3 flex min-h-28 items-center justify-center rounded-xl border border-dashed border-cyan-500/25 bg-[#0a2533] text-cyan-100/45">
          <Image size={34} />
        </div>
      )}

      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => galleryInputRef.current?.click()}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-cyan-500/25 bg-[#0a2533] px-2 text-xs font-medium text-cyan-100 transition hover:bg-[#124158]"
        >
          <Image size={17} />
          Galeria
        </button>

        <button
          type="button"
          onClick={() => void openCamera()}
          disabled={cameraLoading}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-cyan-500/25 bg-[#0a2533] px-2 text-xs font-medium text-cyan-100 transition hover:bg-[#124158] disabled:opacity-50"
        >
          {cameraLoading ? <CircleNotch size={17} className="animate-spin" /> : <Camera size={17} />}
          {cameraLoading ? "A abrir..." : "Abrir câmara"}
        </button>
      </div>

      {cameraError && <p role="alert" className="mt-3 text-xs text-red-300">{cameraError}</p>}

      {file && (
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-cyan-500/10 pt-3">
          <span className="min-w-0 truncate text-xs text-cyan-100/60">{file.name}</span>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="shrink-0 text-xs font-medium text-red-300 hover:text-red-200"
          >
            Remover
          </button>
        </div>
      )}

      {cameraOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true" aria-label={`Câmara: ${title}`}>
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-cyan-500/20 bg-[#0e364a]">
            <div className="flex items-center justify-between border-b border-cyan-500/15 px-4 py-3">
              <h3 className="text-sm font-semibold text-white">{title}</h3>
              <button type="button" onClick={closeCamera} className="rounded-lg px-3 py-1.5 text-sm text-cyan-100 hover:bg-white/10">Fechar</button>
            </div>
            <video ref={videoRef} autoPlay playsInline muted className="max-h-[65vh] w-full bg-black object-contain" />
            {cameraError && <p role="alert" className="px-4 pt-3 text-xs text-red-300">{cameraError}</p>}
            <div className="p-4">
              <button type="button" onClick={capturePhoto} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 text-sm font-semibold text-white transition hover:bg-cyan-500">
                <Camera size={19} /> Capturar fotografia
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
