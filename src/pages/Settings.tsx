import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserService } from '../services/user.service'
import {
  ArrowLeft,
  DeviceMobile,
  MapPin,
  Envelope,
  IdentificationCard,
  PaperPlaneTilt,
  CircleNotch,
  PencilSimple,
  FloppyDisk,
  X
} from '@phosphor-icons/react'
import { toast } from 'sonner'

type ProfileForm = {
  fullName: string
  email: string
  phone: string
  address: string
  country: string
  province: string
  neighborhood: string
  bio: string
  otp: string
}

const emptyForm: ProfileForm = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  country: 'Angola',
  province: '',
  neighborhood: '',
  bio: '',
  otp: ''
}

export default function Settings() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [sendingOtp, setSendingOtp] = useState(false)
  const [editing, setEditing] = useState(false)
  const [showOtpField, setShowOtpField] = useState(false)
  const [originalEmail, setOriginalEmail] = useState('')
  const [form, setForm] = useState<ProfileForm>(emptyForm)
  const [savedForm, setSavedForm] = useState<ProfileForm>(emptyForm)

  useEffect(() => {
    async function load() {
      try {
        const user = await UserService.me()

        const profile: ProfileForm = {
          fullName: user.fullName || '',
          email: user.email || '',
          phone: user.phone || '',
          address: user.address || '',
          country: user.country || 'Angola',
          province: user.province || '',
          neighborhood: user.neighborhood || '',
          bio: user.bio || '',
          otp: ''
        }

        setForm(profile)
        setSavedForm(profile)
        setOriginalEmail(user.email || '')
      } catch {
        toast.error('Não foi possível carregar o perfil.')
      } finally {
        setLoading(false)
      }
    }

    void load()
  }, [])

  function updateField<K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) {
    setForm(current => ({ ...current, [key]: value }))
  }

  function handleCancel() {
    setForm(savedForm)
    setShowOtpField(false)
    setEditing(false)
  }

  async function handleRequestOTP() {
    if (!form.email.trim()) {
      toast.error('Introduza um email válido.')
      return
    }

    try {
      setSendingOtp(true)
      await UserService.sendOtp('WITHDRAW', form.email.trim())
      toast.success('Código enviado para o email.')
      setShowOtpField(true)
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Não foi possível enviar o código.')
    } finally {
      setSendingOtp(false)
    }
  }

  async function handleSave() {
    const emailChanged = form.email.trim() !== originalEmail

    if (!form.fullName.trim()) {
      toast.error('O nome é obrigatório.')
      return
    }

    if (!form.email.trim()) {
      toast.error('O email é obrigatório.')
      return
    }

    if (emailChanged && !form.otp.trim()) {
      toast.error('Solicite e introduza o código de confirmação.')
      setShowOtpField(true)
      return
    }

    try {
      setSaving(true)
      const payload = { ...form, email: form.email.trim(), fullName: form.fullName.trim() }
      await UserService.updateProfile(payload)

      const updatedForm = { ...payload, otp: '' }
      setForm(updatedForm)
      setSavedForm(updatedForm)
      setOriginalEmail(updatedForm.email)
      setShowOtpField(false)
      setEditing(false)

      toast.success('Perfil atualizado com sucesso.')

      if (emailChanged) {
        toast.info('Os levantamentos ficam bloqueados durante 24 horas.')
      }

      navigate('/profile')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Não foi possível guardar as alterações.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a2533] px-4 py-8 text-white">
        <div className="mx-auto max-w-3xl animate-pulse space-y-5">
          <div className="h-8 w-40 rounded-lg bg-white/10" />
          <div className="rounded-2xl border border-cyan-500/20 bg-[#0e364a] p-6">
            <div className="mb-5 h-5 w-36 rounded bg-white/10" />
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-14 rounded-xl bg-white/5" />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a2533] px-4 py-6 text-[#e0f2fe] sm:px-6 sm:py-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="flex items-center justify-between gap-3 border-b border-cyan-500/20 pb-5">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Voltar"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/20 bg-[#0e364a] text-slate-200 transition hover:bg-[#124158] hover:text-white"
            >
              <ArrowLeft size={19} />
            </button>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                Perfil
              </h1>
              <p className="mt-0.5 text-xs text-cyan-100/60">
                Dados pessoais e contactos
              </p>
            </div>
          </div>

          {!editing ? (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-cyan-600 px-4 text-sm font-semibold text-white transition hover:bg-cyan-500"
            >
              <PencilSimple size={17} />
              Editar
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-cyan-500/20 bg-[#0e364a] px-3 text-sm font-medium text-slate-200 transition hover:bg-[#124158] disabled:opacity-50"
              >
                <X size={17} />
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-cyan-600 px-4 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? <CircleNotch size={17} className="animate-spin" /> : <FloppyDisk size={17} />}
                Guardar
              </button>
            </div>
          )}
        </header>

        {editing && form.email.trim() !== originalEmail && (
          <div className="flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-amber-200">
              A alteração do email bloqueia os levantamentos durante 24 horas.
            </p>
            <button
              type="button"
              onClick={handleRequestOTP}
              disabled={sendingOtp}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-amber-400/20 px-3 py-2 text-sm font-medium text-amber-200 transition hover:bg-amber-400/10 disabled:opacity-50"
            >
              {sendingOtp ? <CircleNotch size={16} className="animate-spin" /> : <PaperPlaneTilt size={16} />}
              Enviar código
            </button>
          </div>
        )}

        {editing && showOtpField && (
          <section className="rounded-2xl border border-cyan-500/20 bg-[#0e364a] p-5">
            <label htmlFor="profile-otp" className="mb-2 block text-sm font-medium text-slate-200">
              Código de confirmação
            </label>
            <input
              id="profile-otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="Introduza o código recebido"
              maxLength={6}
              value={form.otp}
              onChange={event => updateField('otp', event.target.value.replace(/\D/g, ''))}
              className="h-11 w-full rounded-xl border border-cyan-500/20 bg-[#0a2533] px-3 text-sm text-white outline-none transition placeholder:text-cyan-100/35 focus:border-cyan-400 sm:max-w-xs"
            />
          </section>
        )}

        <section className="overflow-hidden rounded-2xl border border-cyan-500/20 bg-[#0e364a]">
          <div className="border-b border-cyan-500/20 px-5 py-4">
            <h2 className="text-sm font-semibold text-white">Informações pessoais</h2>
          </div>
          <div className="grid gap-x-5 gap-y-4 p-5 sm:grid-cols-2">
            <SettingsInput
              label="Nome completo"
              icon={<IdentificationCard size={17} />}
              value={form.fullName}
              disabled={!editing}
              onChange={value => updateField('fullName', value)}
            />
            <SettingsInput
              label="Email"
              icon={<Envelope size={17} />}
              type="email"
              value={form.email}
              disabled={!editing}
              onChange={value => updateField('email', value)}
            />
            <SettingsInput
              label="Telefone"
              icon={<DeviceMobile size={17} />}
              value={form.phone}
              disabled={!editing}
              onChange={value => updateField('phone', value)}
            />
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-cyan-500/20 bg-[#0e364a]">
          <div className="border-b border-cyan-500/20 px-5 py-4">
            <h2 className="text-sm font-semibold text-white">Localização</h2>
          </div>
          <div className="grid gap-x-5 gap-y-4 p-5 sm:grid-cols-2">
            <SettingsInput
              label="País"
              value={form.country}
              disabled={!editing}
              onChange={value => updateField('country', value)}
            />
            <SettingsInput
              label="Província"
              value={form.province}
              disabled={!editing}
              onChange={value => updateField('province', value)}
            />
            <SettingsInput
              label="Bairro"
              value={form.neighborhood}
              disabled={!editing}
              onChange={value => updateField('neighborhood', value)}
            />
            <SettingsInput
              label="Morada"
              icon={<MapPin size={17} />}
              value={form.address}
              disabled={!editing}
              onChange={value => updateField('address', value)}
            />
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-cyan-500/20 bg-[#0e364a]">
          <div className="border-b border-cyan-500/20 px-5 py-4">
            <h2 className="text-sm font-semibold text-white">Sobre</h2>
          </div>
          <div className="p-5">
            <label htmlFor="profile-bio" className="mb-2 block text-xs font-medium text-cyan-100/70">
              Biografia
            </label>
            <textarea
              id="profile-bio"
              value={form.bio}
              disabled={!editing}
              onChange={event => updateField('bio', event.target.value)}
              placeholder={editing ? 'Escreva uma breve apresentação (opcional)' : 'Não definida'}
              rows={3}
              className="w-full resize-y rounded-xl border border-cyan-500/20 bg-[#0a2533] px-3 py-3 text-sm text-white outline-none transition placeholder:text-cyan-100/35 focus:border-cyan-400 disabled:cursor-default disabled:bg-[#0e364a] disabled:text-slate-200"
            />
          </div>
        </section>

        {editing && (
          <div className="flex justify-end gap-2 pb-6">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="h-11 rounded-xl border border-cyan-500/20 bg-[#0e364a] px-4 text-sm font-medium text-slate-200 transition hover:bg-[#124158] disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-cyan-600 px-5 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? <CircleNotch size={17} className="animate-spin" /> : <FloppyDisk size={17} />}
              Guardar alterações
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function SettingsInput({
  label,
  value,
  onChange,
  icon,
  disabled = false,
  type = 'text'
}: {
  label: string
  value: string
  onChange: (value: string) => void
  icon?: React.ReactNode
  disabled?: boolean
  type?: string
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label className="flex items-center gap-1.5 text-xs font-medium text-cyan-100/70">
        {icon}
        {label}
      </label>
      <input
        type={type}
        value={value}
        disabled={disabled}
        onChange={event => onChange(event.target.value)}
        className="h-11 w-full rounded-xl border border-cyan-500/20 bg-[#0a2533] px-3 text-sm text-white outline-none transition placeholder:text-cyan-100/35 focus:border-cyan-400 disabled:cursor-default disabled:bg-[#0e364a] disabled:text-slate-200"
      />
    </div>
  )
}
