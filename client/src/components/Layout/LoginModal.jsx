import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { X, Mail, Lock, User } from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import { usePopup } from '../../hooks/usePopup'

const RESET_PATH = /^\/mot-de-passe\/nouveau\/([^/]+)/

const MODES = {
  signin: {
    title: 'Bienvenue',
    submit: 'Se Connecter',
    loading: 'Connexion...',
  },
  signup: {
    title: 'Créer un Compte',
    submit: 'Créer un Compte',
    loading: 'Création du Compte...',
  },
  forgot: {
    title: 'Mot de Passe Oublié',
    submit: "Demande d'Email",
    loading: 'Envoi du Mail...',
  },
  reset: {
    title: 'Réinitialiser le Mot de Passe',
    submit: 'Réinitialiser',
    loading: 'Réinitialisation...',
  },
}

const EMPTY_FORM = { name: '', email: '', password: '', confirmPassword: '' }

const Field = ({ icon: Icon, ...inputProps }) => (
  <div className="relative">
    <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
    <input
      {...inputProps}
      required
      className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-lg focus:outline-none"
    />
  </div>
)

const LoginModal = () => {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { isAuthPopupOpen, openAuthPopup, closeAuthPopup } = usePopup()
  const {
    authUser,
    isLoggingIn,
    isSigningUp,
    isRequestingForToken,
    isResettingPassword,
    forgotPassword,
    login,
    register,
    resetPassword,
  } = useAuth()

  const [mode, setMode] = useState('signin')
  const [formData, setFormData] = useState(EMPTY_FORM)

  useEffect(() => {
    if (RESET_PATH.test(pathname)) {
      setMode('reset')
      openAuthPopup()
    }
  }, [pathname, openAuthPopup])

  const updateField = (field) => (e) =>
    setFormData((prev) => ({ ...prev, [field]: e.target.value }))

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setFormData(EMPTY_FORM)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      if (mode === 'forgot') {
        await forgotPassword({ email: formData.email }).unwrap()
        closeAuthPopup()
        switchMode('signin')
        return
      }

      if (mode === 'reset') {
        if (formData.password !== formData.confirmPassword) {
          toast.error('Les mots de passe ne correspondent pas')
          return
        }
        const token = pathname.match(RESET_PATH)?.[1]
        await resetPassword({
          token,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        }).unwrap()
        // Le popup est fermé par le thunk ; on quitte l'URL de reset
        navigate('/', { replace: true })
        switchMode('signin')
        return
      }

      const data = new FormData()
      data.append('email', formData.email)
      data.append('password', formData.password)
      if (mode === 'signup') data.append('name', formData.name)

      await (mode === 'signup' ? register(data) : login(data)).unwrap()
      setFormData(EMPTY_FORM)
    } catch {
      // Le toast d'erreur est déjà affiché par le thunk
    }
  }

  if (!isAuthPopupOpen || authUser) return null

  const isLoading =
    isSigningUp || isLoggingIn || isRequestingForToken || isResettingPassword
  const labels = MODES[mode]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 backdrop-blur-md bg-[hsla(var(--glass-bg))]" />
      <div className="relative z-10 glass-panel w-full max-w-md mx-4 animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-primary">{labels.title}</h2>
          <button
            type="button"
            onClick={closeAuthPopup}
            aria-label="Fermer"
            className="p-2 rounded-lg glass-card hover:glow-on-hover animate-smooth"
          >
            <X className="w-5 h-5 text-primary" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <Field
              icon={User}
              type="text"
              placeholder="Nom Complet"
              value={formData.name}
              onChange={updateField('name')}
            />
          )}
          {mode !== 'reset' && (
            <Field
              icon={Mail}
              type="email"
              placeholder="Adresse Email"
              value={formData.email}
              onChange={updateField('email')}
            />
          )}
          {mode !== 'forgot' && (
            <Field
              icon={Lock}
              type="password"
              placeholder="Mot de Passe"
              value={formData.password}
              onChange={updateField('password')}
            />
          )}
          {mode === 'reset' && (
            <Field
              icon={Lock}
              type="password"
              placeholder="Confirmer le Mot de Passe"
              value={formData.confirmPassword}
              onChange={updateField('confirmPassword')}
            />
          )}

          {mode === 'signin' && (
            <div className="text-right text-sm">
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                className="text-primary hover:text-accent animate-smooth"
              >
                Mot de passe oublié?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 gradient-primary flex justify-center items-center gap-2 text-primary-foreground rounded-lg font-semibold animate-smooth ${
              isLoading
                ? 'opacity-70 cursor-not-allowed'
                : 'hover:glow-on-hover'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{labels.loading}</span>
              </>
            ) : (
              labels.submit
            )}
          </button>
        </form>

        {(mode === 'signin' || mode === 'signup') && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() =>
                switchMode(mode === 'signup' ? 'signin' : 'signup')
              }
              className="text-primary hover:text-accent animate-smooth"
            >
              {mode === 'signup'
                ? 'Déjà inscrit? Se Connecter'
                : "Pas encore de compte? S'inscrire"}
            </button>
          </div>
        )}

        {mode === 'forgot' && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="text-primary hover:text-accent animate-smooth"
            >
              Retour à la connexion
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default LoginModal
