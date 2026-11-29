import { toast } from 'react-toastify'
import { useEffect, useState } from 'react'
import { X, LogOut, Upload, Eye, EyeOff } from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import { usePopup } from '../../hooks/usePopup'

const EMPTY_PASSWORDS = {
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: '',
}

const inputClass =
  'w-full p-2 rounded border border-border bg-secondary text-foreground'
const actionButtonClass =
  'flex justify-center items-center space-x-3 p-3 rounded-lg glass-card animate-smooth group w-full disabled:opacity-70 disabled:cursor-not-allowed enabled:hover:glow-on-hover'

const Spinner = () => (
  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
)

const ProfilePanel = () => {
  const { isAuthPopupOpen, closeAuthPopup } = usePopup()
  const {
    authUser,
    isUpdatingPassword,
    isUpdatingProfile,
    logout,
    updatePassword,
    updateProfile,
  } = useAuth()

  const [avatar, setAvatar] = useState(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [passwords, setPasswords] = useState(EMPTY_PASSWORDS)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (authUser) {
      setName(authUser.name || '')
      setEmail(authUser.email || '')
    }
  }, [authUser])

  const updatePasswordField = (field) => (e) =>
    setPasswords((prev) => ({ ...prev, [field]: e.target.value }))

  const handleUpdateProfile = async () => {
    const formData = new FormData()
    formData.append('name', name)
    formData.append('email', email)
    if (avatar) formData.append('avatar', avatar)

    try {
      await updateProfile(formData).unwrap()
      setAvatar(null)
    } catch {
      // toast d'erreur déjà affiché par le thunk
    }
  }

  const handleUpdatePassword = async () => {
    if (passwords.newPassword !== passwords.confirmNewPassword) {
      toast.error('Les mots de passe ne correspondent pas')
      return
    }

    const formData = new FormData()
    Object.entries(passwords).forEach(([key, value]) =>
      formData.append(key, value),
    )

    try {
      await updatePassword(formData).unwrap()
      setPasswords(EMPTY_PASSWORDS)
    } catch {
      // toast d'erreur déjà affiché par le thunk
    }
  }

  if (!authUser || !isAuthPopupOpen) return null

  const passwordType = showPassword ? 'text' : 'password'

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        onClick={closeAuthPopup}
      />
      <div className="fixed right-0 top-0 h-full w-96 z-50 glass-panel animate-slide-in-right overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-[hsla(var(--glass-border))]">
          <h2 className="text-xl font-semibold text-primary">Mon Profil</h2>
          <button
            onClick={closeAuthPopup}
            aria-label="Fermer"
            className="p-2 rounded-lg glass-card hover:glow-on-hover animate-smooth"
          >
            <X className="w-5 h-5 text-primary" />
          </button>
        </div>

        <div className="p-6">
          <div className="text-center mb-6">
            <img
              src={authUser.avatar?.url || '/avatar-holder.avif'}
              alt={authUser.name}
              className="w-20 h-20 rounded-full mx-auto mb-4 border-2 border-primary object-cover"
            />
            <h3 className="text-lg font-semibold text-foreground">
              {authUser.name}
            </h3>
            <p className="text-muted-foreground">{authUser.email}</p>
          </div>

          <div className="space-y-4 mb-8">
            <h3 className="text-lg font-semibold text-primary">
              Modifier mon Profil
            </h3>
            <input
              type="text"
              placeholder="Nom Complet"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
            <input
              type="email"
              placeholder="Adresse Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
            <label className="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground">
              <Upload className="w-4 h-4 text-primary" />
              <span>{avatar ? avatar.name : "Changer l'Avatar"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setAvatar(e.target.files[0] || null)}
                className="hidden"
              />
            </label>
            <button
              onClick={handleUpdateProfile}
              disabled={isUpdatingProfile}
              className={actionButtonClass}
            >
              {isUpdatingProfile ? (
                <>
                  <Spinner />
                  <span>Mise à jour...</span>
                </>
              ) : (
                'Enregistrer'
              )}
            </button>
          </div>

          <div className="space-y-4 mb-8">
            <h3 className="text-lg font-semibold text-primary">
              Modifier mon Mot de Passe
            </h3>
            <input
              type={passwordType}
              placeholder="Mot de Passe Actuel"
              value={passwords.currentPassword}
              onChange={updatePasswordField('currentPassword')}
              className={inputClass}
            />
            <input
              type={passwordType}
              placeholder="Nouveau Mot de Passe"
              value={passwords.newPassword}
              onChange={updatePasswordField('newPassword')}
              className={inputClass}
            />
            <input
              type={passwordType}
              placeholder="Confirmer le Nouveau Mot de Passe"
              value={passwords.confirmNewPassword}
              onChange={updatePasswordField('confirmNewPassword')}
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-xs text-muted-foreground flex items-center gap-1"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4 text-primary" />
              ) : (
                <Eye className="w-4 h-4 text-primary" />
              )}
              {showPassword ? 'Masquer' : 'Montrer'} les Mots de Passe
            </button>
            <button
              onClick={handleUpdatePassword}
              disabled={isUpdatingPassword}
              className={actionButtonClass}
            >
              {isUpdatingPassword ? (
                <>
                  <Spinner />
                  <span>Mise à jour...</span>
                </>
              ) : (
                'Enregistrer'
              )}
            </button>
          </div>

          <button
            onClick={() => logout()}
            className="my-6 flex items-center space-x-3 p-3 rounded-lg glass-card hover:glow-on-hover text-destructive hover:text-destructive-foreground group w-full"
          >
            <LogOut className="w-5 h-5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </div>
    </>
  )
}

export default ProfilePanel
