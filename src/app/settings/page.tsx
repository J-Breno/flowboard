'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { 
  LogOut, 
  User, 
  Settings, 
  Save,
  ArrowLeft,
  Mail,
  User as UserIcon,
  Shield,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
  Loader2
} from 'lucide-react'
import { toast } from 'sonner'
import AuthGuard from '@/components/AuthGuard'

interface UserSettings {
  name: string
  email: string
  notifications: boolean
  language: string
}

interface PasswordSettings {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

interface FieldBase {
  label: string
  value: any
  onChange: (value: any) => void
}

interface TextField extends FieldBase {
  type: 'text' | 'email' | 'password'
  icon: JSX.Element
  placeholder: string
  showToggle?: boolean
  validation?: {
    isValid: boolean
    message: string
    touched?: boolean 
  }
}

interface CheckboxField extends FieldBase {
  type: 'checkbox'
  options: string[]
}

interface SelectField extends FieldBase {
  type: 'select'
  options: { value: string; label: string }[]
}

type Field = TextField | CheckboxField | SelectField

interface SettingsSection {
  title: string
  icon: JSX.Element
  fields: Field[]
}

const PasswordStrengthIndicator = ({ password }: { password: string }) => {
  const getStrength = (pass: string) => {
    if (pass.length === 0) return { strength: 0, label: '', color: 'bg-gray-200' }
    if (pass.length < 6) return { strength: 1, label: 'Muito fraca', color: 'bg-red-500' }
    
    const hasUpperCase = /[A-Z]/.test(pass)
    const hasLowerCase = /[a-z]/.test(pass)
    const hasNumbers = /\d/.test(pass)
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(pass)
    
    let strength = 0
    if (hasUpperCase) strength++
    if (hasLowerCase) strength++
    if (hasNumbers) strength++
    if (hasSpecialChar) strength++
    if (pass.length >= 8) strength++
    
    const strengthMap = [
      { label: 'Muito fraca', color: 'bg-red-500' },
      { label: 'Fraca', color: 'bg-orange-500' },
      { label: 'Moderada', color: 'bg-yellow-500' },
      { label: 'Forte', color: 'bg-green-500' },
      { label: 'Muito forte', color: 'bg-green-600' },
      { label: 'Excelente', color: 'bg-green-700' }
    ]
    
    return { strength, ...strengthMap[Math.min(strength, 5)] }
  }
  
  const { strength, label, color } = getStrength(password)
  
  return (
    <div className="mt-2">
      <div className="flex items-center justify-between mb-1">
        <div className="flex space-x-1">
          {[1, 2, 3, 4, 5].map(i => (
            <div 
              key={i} 
              className={`h-1 w-1/5 rounded-full ${i <= strength ? color : 'bg-gray-200'}`}
            />
          ))}
        </div>
        {password.length > 0 && (
          <span className={`text-xs font-medium ${color.replace('bg-', 'text-')}`}>
            {label}
          </span>
        )}
      </div>
    </div>
  )
}

const InputField = ({ field, onBlur }: { field: TextField; onBlur?: () => void }) => {
  const [showPassword, setShowPassword] = useState(false)
  
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">
        {field.label}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          {field.icon}
        </div>
        <input
          type={showPassword && field.showToggle ? 'text' : field.type}
          value={field.value}
          onChange={(e) => field.onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={field.placeholder}
          className={`w-full pl-10 pr-10 py-3 border rounded-xl focus:ring-2 focus:border-transparent text-gray-900 placeholder-gray-500 ${
            field.validation && field.validation.touched ? (
              field.validation.isValid ? 
                'border-green-300 focus:ring-green-200' : 
                'border-red-300 focus:ring-red-200'
            ) : 'border-gray-300 focus:ring-blue-500 focus:border-transparent'
          }`}
        />
        {field.showToggle && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            {showPassword ? (
              <EyeOff size={18} className="text-gray-400" />
            ) : (
              <Eye size={18} className="text-gray-400" />
            )}
          </button>
        )}
      </div>
      {field.validation && field.validation.touched && (
        <div className={`flex items-center text-sm mt-1 ${field.validation.isValid ? 'text-green-600' : 'text-red-600'}`}>
          {field.validation.isValid ? (
            <CheckCircle size={14} className="mr-1" />
          ) : (
            <XCircle size={14} className="mr-1" />
          )}
          {field.validation.message}
        </div>
      )}
    </div>
  )
}

export default function SettingsPage() {
  const { user, logout, updateUser } = useAuth()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [settings, setSettings] = useState<UserSettings>({
    name: '',
    email: '',
    notifications: true,
    language: 'pt-BR'
  })
  
  const [passwordSettings, setPasswordSettings] = useState<PasswordSettings>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [fieldValidations, setFieldValidations] = useState({
    email: { isValid: true, message: '', touched: false },
    newPassword: { isValid: true, message: '', touched: false },
    confirmPassword: { isValid: true, message: '', touched: false }
  })

  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set())

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email) return { isValid: false, message: 'Email é obrigatório' }
    if (!emailRegex.test(email)) return { isValid: false, message: 'Email inválido' }
    return { isValid: true, message: 'Email válido' }
  }

  const validatePassword = (password: string) => {
    if (!password) return { isValid: false, message: 'Senha é obrigatória' }
    if (password.length < 6) return { isValid: false, message: 'Senha deve ter pelo menos 6 caracteres' }
    return { isValid: true, message: 'Senha válida' }
  }

  const validateConfirmPassword = (password: string, confirmPassword: string) => {
    if (!confirmPassword) return { isValid: false, message: 'Confirme sua senha' }
    if (password !== confirmPassword) return { isValid: false, message: 'Senhas não coincidem' }
    return { isValid: true, message: 'Senhas coincidem' }
  }

  useEffect(() => {
    if (user) {
      setSettings(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        notifications: localStorage.getItem('notifications') !== 'false',
        language: localStorage.getItem('language') || 'pt-BR'
      }))
    }
  }, [user])

  const markFieldAsTouched = (fieldName: string) => {
    setTouchedFields(prev => new Set(prev).add(fieldName))
    setFieldValidations(prev => ({
      ...prev,
      [fieldName]: {
        ...prev[fieldName as keyof typeof prev],
        touched: true
      }
    }))
  }

  const validateField = (fieldName: string, value: string) => {
    switch (fieldName) {
      case 'email':
        return validateEmail(value)
      case 'newPassword':
        return validatePassword(value)
      case 'confirmPassword':
        return validateConfirmPassword(passwordSettings.newPassword, value)
      default:
        return { isValid: true, message: '' }
    }
  }

  const handleInputChange = (field: keyof UserSettings, value: string | boolean) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }))

    if (field === 'email' && touchedFields.has('email')) {
      const validation = validateEmail(value as string)
      setFieldValidations(prev => ({
        ...prev,
        email: { ...validation, touched: true }
      }))
    }
  }

  const handlePasswordChange = (field: keyof PasswordSettings, value: string) => {
    setPasswordSettings(prev => ({
      ...prev,
      [field]: value
    }))

    if (touchedFields.has(field)) {
      let validation
      if (field === 'newPassword') {
        validation = validatePassword(value)
      } else if (field === 'confirmPassword') {
        validation = validateConfirmPassword(passwordSettings.newPassword, value)
      } else {
        validation = { isValid: true, message: '' }
      }

      setFieldValidations(prev => ({
        ...prev,
        [field]: { ...validation, touched: true }
      }))

      if (field === 'newPassword' && touchedFields.has('confirmPassword')) {
        const confirmValidation = validateConfirmPassword(value, passwordSettings.confirmPassword)
        setFieldValidations(prev => ({
          ...prev,
          confirmPassword: { ...confirmValidation, touched: true }
        }))
      }
    }
  }

  const handleSaveSettings = async () => {
    setIsLoading(true)
    setIsSaving(true)

    const allFields = ['email', 'newPassword', 'confirmPassword'] as const
    allFields.forEach(field => markFieldAsTouched(field))

    const emailValidation = validateEmail(settings.email)
    const passwordValidation = passwordSettings.newPassword ? 
      validatePassword(passwordSettings.newPassword) : 
      { isValid: true, message: '' }
    const confirmValidation = passwordSettings.newPassword ? 
      validateConfirmPassword(passwordSettings.newPassword, passwordSettings.confirmPassword) : 
      { isValid: true, message: '' }

    setFieldValidations({
      email: { ...emailValidation, touched: true },
      newPassword: { ...passwordValidation, touched: true },
      confirmPassword: { ...confirmValidation, touched: true }
    })

    if (!emailValidation.isValid || 
        (passwordSettings.newPassword && (!passwordValidation.isValid || !confirmValidation.isValid))) {
      toast.error('Por favor, corrija os erros antes de salvar')
      setIsLoading(false)
      setIsSaving(false)
      return
    }

    try {
      if (user) {
        const updateData: any = {
          name: settings.name,
          email: settings.email
        }

        if (passwordSettings.newPassword) {
          if (!passwordSettings.currentPassword) {
            toast.error('Por favor, informe sua senha atual para alterar a senha')
            setIsLoading(false)
            setIsSaving(false)
            return
          }
          
          updateData.password = passwordSettings.newPassword
        }

        await updateUser(updateData)

        localStorage.setItem('notifications', settings.notifications.toString())
        localStorage.setItem('language', settings.language)

        toast.success('Configurações salvas com sucesso!')
        
        setPasswordSettings({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        })

        setFieldValidations({
          email: { isValid: true, message: '', touched: false },
          newPassword: { isValid: true, message: '', touched: false },
          confirmPassword: { isValid: true, message: '', touched: false }
        })
        setTouchedFields(new Set())
      }
    } catch (error) {
      toast.error('Erro ao salvar configurações')
    } finally {
      setIsLoading(false)
      setTimeout(() => setIsSaving(false), 500) 
    }
  }

  const handleLogout = () => {
    logout()
    toast.success('Logout realizado com sucesso')
  }

  const settingsSections: SettingsSection[] = [
    {
      title: 'Perfil',
      icon: <UserIcon size={20} className="text-blue-600" />,
      fields: [
        {
          label: 'Nome',
          type: 'text',
          value: settings.name,
          onChange: (value: string) => handleInputChange('name', value),
          icon: <User size={18} className="text-gray-400" />,
          placeholder: 'Seu nome completo'
        },
        {
          label: 'Email',
          type: 'email',
          value: settings.email,
          onChange: (value: string) => handleInputChange('email', value),
          icon: <Mail size={18} className="text-gray-400" />,
          placeholder: 'seu@email.com',
          validation: { ...fieldValidations.email, touched: touchedFields.has('email') }
        }
      ]
    },
    {
      title: 'Segurança',
      icon: <Shield size={20} className="text-green-600" />,
      fields: [
        {
          label: 'Senha Atual',
          type: 'password',
          value: passwordSettings.currentPassword,
          onChange: (value: string) => handlePasswordChange('currentPassword', value),
          icon: <Lock size={18} className="text-gray-400" />,
          placeholder: '••••••••',
          showToggle: true
        },
        {
          label: 'Nova Senha',
          type: 'password',
          value: passwordSettings.newPassword,
          onChange: (value: string) => handlePasswordChange('newPassword', value),
          icon: <Lock size={18} className="text-gray-400" />,
          placeholder: '••••••••',
          showToggle: true,
          validation: { ...fieldValidations.newPassword, touched: touchedFields.has('newPassword') }
        },
        {
          label: 'Confirmar Senha',
          type: 'password',
          value: passwordSettings.confirmPassword,
          onChange: (value: string) => handlePasswordChange('confirmPassword', value),
          icon: <Lock size={18} className="text-gray-400" />,
          placeholder: '••••••••',
          showToggle: true,
          validation: { ...fieldValidations.confirmPassword, touched: touchedFields.has('confirmPassword') }
        }
      ]
    }
  ]

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50 p-6">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft size={20} className="text-gray-600" />
              </button>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Settings className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-gray-800">Configurações</h1>
              </div>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSaveSettings}
              disabled={isLoading}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden"
            >
              {isSaving ? (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  className="absolute inset-0 bg-blue-600"
                  transition={{ duration: 0.5 }}
                />
              ) : null}
              
              <span className="relative z-10 flex items-center">
                {isLoading ? (
                  <Loader2 size={18} className="animate-spin mr-2" />
                ) : (
                  <Save size={18} className="mr-2" />
                )}
                {isLoading ? 'Salvando...' : 'Salvar'}
              </span>
            </motion.button>
          </div>
        </header>

        <main className="max-w-4xl mx-auto p-6">
          <div className="space-y-8">
            {settingsSections.map((section, sectionIndex) => (
              <motion.section
                key={section.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: sectionIndex * 0.1 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-200/50 p-6"
              >
                <div className="flex items-center space-x-3 mb-6">
                  {section.icon}
                  <h2 className="text-xl font-semibold text-gray-800">{section.title}</h2>
                </div>

                <div className="space-y-6">
                  {section.fields.map((field, fieldIndex) => (
                    <div key={field.label} className="space-y-2">
                      {field.type === 'checkbox' ? (
                        <label className="flex items-center space-x-3 cursor-pointer">
                          <div className="relative">
                            <input
                              type="checkbox"
                              checked={field.value as boolean}
                              onChange={(e) => field.onChange(e.target.checked)}
                              className="sr-only"
                            />
                            <div className={`w-12 h-6 rounded-full transition-colors ${
                              field.value ? 'bg-blue-500' : 'bg-gray-300'
                            }`} />
                            <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                              field.value ? 'transform translate-x-6' : ''
                            }`} />
                          </div>
                          <span className="text-gray-600">{(field as CheckboxField).options[0]}</span>
                        </label>
                      ) : field.type === 'select' ? (
                        <>
                          <label className="text-sm font-medium text-gray-700">
                            {field.label}
                          </label>
                          <select
                            value={field.value as string}
                            onChange={(e) => field.onChange(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                          >
                            {(field as SelectField).options.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </>
                      ) : (
                        <InputField 
                          field={field as TextField} 
                          onBlur={() => {
                            const fieldName = field.label === 'Email' ? 'email' : 
                                            field.label === 'Nova Senha' ? 'newPassword' :
                                            field.label === 'Confirmar Senha' ? 'confirmPassword' : ''
                            if (fieldName) {
                              markFieldAsTouched(fieldName)
                            }
                          }}
                        />
                      )}
                      
                      {field.label === 'Nova Senha' && passwordSettings.newPassword && (
                        <PasswordStrengthIndicator password={passwordSettings.newPassword} />
                      )}
                    </div>
                  ))}
                </div>
              </motion.section>
            ))}

            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-200/50 p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Sair da conta</h3>
                  <p className="text-gray-600 text-sm">
                    Você será desconectado do sistema
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-6 py-3 text-red-600 hover:bg-red-50 rounded-xl border border-red-200 transition-colors"
                >
                  <LogOut size={18} />
                  <span className="font-semibold">Sair</span>
                </motion.button>
              </div>
            </motion.section>
          </div>
        </main>
      </div>
    </AuthGuard>
  )
}