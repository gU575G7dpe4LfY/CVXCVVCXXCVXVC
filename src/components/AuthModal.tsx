import React, { useState, useEffect } from 'react';
import { X, User, Lock, Mail, Eye, EyeOff, UserPlus, LogIn, Shield } from 'lucide-react';
import { SimpleCaptcha } from './SimpleCaptcha';
import { useAuth } from '../hooks/useAuth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    username: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [captchaValid, setCaptchaValid] = useState(false);
  const [authError, setAuthError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  
  const { signUp, signIn, loading: authLoading } = useAuth();

  // Reset form when modal opens/closes or mode changes
  useEffect(() => {
    if (isOpen) {
      setFormData({ email: '', password: '', confirmPassword: '', username: '' });
      setErrors({});
      setShowPassword(false);
      setShowConfirmPassword(false);
      setCaptchaValid(false);
      setAuthError('');
      setSuccessMessage('');
    }
  }, [isOpen, isLogin]);

  // Prevent scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email requis';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Format email invalide';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Mot de passe requis';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Minimum 6 caractères';
    }

    if (!isLogin) {
      if (!formData.username.trim()) {
        newErrors.username = 'Nom d\'utilisateur requis';
      } else if (formData.username.length < 3) {
        newErrors.username = 'Minimum 3 caractères';
      }

      if (!formData.confirmPassword.trim()) {
        newErrors.confirmPassword = 'Confirmation requise';
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Mots de passe différents';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    // Vérifier le captcha pour l'inscription
    if (!isLogin && !captchaValid) {
      setAuthError('Veuillez valider le captcha de sécurité');
      return;
    }

    setIsLoading(true);
    setAuthError('');
    setSuccessMessage('');
    
    try {
      if (isLogin) {
        // Connexion
        const { data, error } = await signIn(formData.email, formData.password);
        
        if (error) {
          throw error;
        }
        
        if (data.user) {
          setSuccessMessage('Connexion réussie ! Bienvenue.');
          setTimeout(() => {
            onClose();
          }, 1500);
        }
      } else {
        // Inscription
        const { data, error } = await signUp(formData.email, formData.password, formData.username);
        
        if (error) {
          throw error;
        }
        
        if (data.user) {
          setSuccessMessage('Compte créé avec succès ! Vous êtes maintenant connecté.');
          setTimeout(() => {
            onClose();
          }, 2000);
        }
      }
    } catch (error: any) {
      console.error('Erreur d\'authentification:', error);
      
      // Gestion des erreurs spécifiques
      if (error.message?.includes('Invalid login credentials')) {
        setAuthError('Email ou mot de passe incorrect');
      } else if (error.message?.includes('User already registered')) {
        setAuthError('Un compte existe déjà avec cet email');
      } else if (error.message?.includes('Password should be at least')) {
        setAuthError('Le mot de passe doit contenir au moins 6 caractères');
      } else if (error.message?.includes('Unable to validate email address')) {
        setAuthError('Format d\'email invalide');
      } else if (error.message?.includes('signup is disabled')) {
        setAuthError('Les inscriptions sont temporairement désactivées');
      } else {
        setAuthError(error.message || 'Une erreur est survenue lors de l\'authentification');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setErrors({});
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop avec effet Matrix */}
      <div 
        className="absolute inset-0 bg-black/90 backdrop-blur-sm"
        onClick={onClose}
      >
        {/* Particules Matrix animées */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute text-cyan-400/30 font-mono text-xs animate-matrix-rain"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${4 + Math.random() * 2}s`,
                textShadow: '0 0 8px #00FFFF'
              }}
            >
              {['0', '1', 'X', '#', 'AUTH', 'LOGIN', '█', '▓'][Math.floor(Math.random() * 8)]}
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      <div className="relative w-full max-w-md bg-black/95 backdrop-blur-xl border border-cyan-400/40 rounded-xl 
                      shadow-[0_0_50px_rgba(0,255,255,0.3)] animate-float-gentle">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-cyan-400/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-400/20 rounded-lg">
              {isLogin ? (
                <LogIn className="w-5 h-5 text-cyan-400" />
              ) : (
                <UserPlus className="w-5 h-5 text-cyan-400" />
              )}
            </div>
            <h2 className="text-xl font-bold font-mono text-cyan-400 tracking-[0.1em]"
                style={{ 
                  textShadow: '0 0 15px #00FFFF',
                  fontFamily: "'Audiowide', 'Share Tech Mono', 'Orbitron', monospace"
                }}>
              {isLogin ? 'CONNEXION' : 'INSCRIPTION'}
            </h2>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 text-cyan-400 hover:text-white hover:bg-cyan-400/20 rounded-lg
                       transition-all duration-300 hover:scale-110"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Username (inscription seulement) */}
          {!isLogin && (
            <div>
              <label className="block text-cyan-400 font-mono font-bold text-sm mb-2 tracking-[0.1em]">
                NOM D'UTILISATEUR
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cyan-400/60" />
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  placeholder="Votre nom d'utilisateur"
                  className={`w-full pl-12 pr-4 py-3 bg-black/60 backdrop-blur-sm border rounded-lg
                            font-mono text-white placeholder-cyan-400/40
                            transition-all duration-300 focus:outline-none
                            ${errors.username 
                              ? 'border-red-400/60 focus:border-red-400/80 focus:shadow-[0_0_20px_rgba(255,0,65,0.3)]'
                              : 'border-cyan-400/40 focus:border-cyan-400/80 focus:shadow-[0_0_20px_rgba(0,255,255,0.3)]'
                            }`}
                  style={{
                    textShadow: '0 0 10px #00FFFF'
                  }}
                />
              </div>
              {errors.username && (
                <p className="mt-2 text-red-400 font-mono text-xs font-bold"
                   style={{ textShadow: '0 0 10px #FF0041' }}>
                  {errors.username}
                </p>
              )}
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-cyan-400 font-mono font-bold text-sm mb-2 tracking-[0.1em]">
              EMAIL
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cyan-400/60" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="votre@email.com"
                className={`w-full pl-12 pr-4 py-3 bg-black/60 backdrop-blur-sm border rounded-lg
                          font-mono text-white placeholder-cyan-400/40
                          transition-all duration-300 focus:outline-none
                          ${errors.email 
                            ? 'border-red-400/60 focus:border-red-400/80 focus:shadow-[0_0_20px_rgba(255,0,65,0.3)]'
                            : 'border-cyan-400/40 focus:border-cyan-400/80 focus:shadow-[0_0_20px_rgba(0,255,255,0.3)]'
                          }`}
                style={{
                  textShadow: '0 0 10px #00FFFF'
                }}
              />
            </div>
            {errors.email && (
              <p className="mt-2 text-red-400 font-mono text-xs font-bold"
                 style={{ textShadow: '0 0 10px #FF0041' }}>
                {errors.email}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-cyan-400 font-mono font-bold text-sm mb-2 tracking-[0.1em]">
              MOT DE PASSE
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cyan-400/60" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                placeholder="••••••••"
                className={`w-full pl-12 pr-12 py-3 bg-black/60 backdrop-blur-sm border rounded-lg
                          font-mono text-white placeholder-cyan-400/40
                          transition-all duration-300 focus:outline-none
                          ${errors.password 
                            ? 'border-red-400/60 focus:border-red-400/80 focus:shadow-[0_0_20px_rgba(255,0,65,0.3)]'
                            : 'border-cyan-400/40 focus:border-cyan-400/80 focus:shadow-[0_0_20px_rgba(0,255,255,0.3)]'
                          }`}
                style={{
                  textShadow: '0 0 10px #00FFFF'
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-cyan-400/60 
                           hover:text-cyan-400 transition-all duration-300"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-2 text-red-400 font-mono text-xs font-bold"
                 style={{ textShadow: '0 0 10px #FF0041' }}>
                {errors.password}
              </p>
            )}
          </div>

          {/* Confirm Password (inscription seulement) */}
          {!isLogin && (
            <div>
              <label className="block text-cyan-400 font-mono font-bold text-sm mb-2 tracking-[0.1em]">
                CONFIRMER MOT DE PASSE
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cyan-400/60" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  placeholder="••••••••"
                  className={`w-full pl-12 pr-12 py-3 bg-black/60 backdrop-blur-sm border rounded-lg
                            font-mono text-white placeholder-cyan-400/40
                            transition-all duration-300 focus:outline-none
                            ${errors.confirmPassword 
                              ? 'border-red-400/60 focus:border-red-400/80 focus:shadow-[0_0_20px_rgba(255,0,65,0.3)]'
                              : 'border-cyan-400/40 focus:border-cyan-400/80 focus:shadow-[0_0_20px_rgba(0,255,255,0.3)]'
                            }`}
                  style={{
                    textShadow: '0 0 10px #00FFFF'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-cyan-400/60 
                             hover:text-cyan-400 transition-all duration-300"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-2 text-red-400 font-mono text-xs font-bold"
                   style={{ textShadow: '0 0 10px #FF0041' }}>
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          )}

          {/* Captcha pour l'inscription */}
          {!isLogin && (
            <SimpleCaptcha
              onVerify={setCaptchaValid}
              className="mb-4"
            />
          )}

          {/* Messages d'erreur et de succès */}
          {authError && (
            <div className="mb-4 p-3 bg-red-400/10 border border-red-400/30 rounded-lg">
              <p className="text-red-400 font-mono text-sm font-bold text-center"
                 style={{ textShadow: '0 0 10px #FF0041' }}>
                {authError}
              </p>
            </div>
          )}
          
          {successMessage && (
            <div className="mb-4 p-3 bg-green-400/10 border border-green-400/30 rounded-lg">
              <p className="text-green-400 font-mono text-sm font-bold text-center"
                 style={{ textShadow: '0 0 10px #22C55E' }}>
                {successMessage}
              </p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || authLoading || (!isLogin && !captchaValid)}
            className={`w-full py-4 px-6 rounded-lg font-mono font-bold text-lg tracking-[0.1em]
                      transition-all duration-300 transform relative overflow-hidden group
                      ${isLoading || authLoading || (!isLogin && !captchaValid)
                        ? 'bg-gray-600/20 border-2 border-gray-600/40 text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-cyan-400/20 to-cyan-400/30 border-2 border-cyan-400 text-cyan-400 hover:from-cyan-400/30 hover:to-cyan-400/40 hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(0,255,255,0.5)]'
                      }`}
            style={!isLoading && !authLoading && (isLogin || captchaValid) ? { 
              textShadow: '0 0 15px #00FFFF',
              boxShadow: '0 0 30px rgba(0,255,255,0.3)'
            } : {}}
          >
            {/* Effet de brillance au hover */}
            {!isLoading && !authLoading && (isLogin || captchaValid) && (
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent 
                             -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            )}
            
            <div className="relative z-10">
              {isLoading || authLoading ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-5 h-5 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
                  <span>{isLogin ? 'CONNEXION...' : 'CRÉATION...'}</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-3">
                  {isLogin ? (
                    <LogIn className="w-6 h-6" />
                  ) : (
                    <UserPlus className="w-6 h-6" />
                  )}
                  <span>{isLogin ? 'SE CONNECTER' : 'S\'INSCRIRE'}</span>
                </div>
              )}
            </div>
          </button>
          
          {/* Message d'aide pour le captcha */}
          {!isLogin && !captchaValid && (
            <p className="text-center text-cyan-400/60 font-mono text-xs mt-2">
              Veuillez valider le captcha pour continuer
            </p>
          )}

          {/* Switch Mode */}
          <div className="text-center pt-4 border-t border-cyan-400/20">
            <p className="text-cyan-400/60 font-mono text-sm mb-3">
              {isLogin ? 'Pas encore de compte ?' : 'Déjà un compte ?'}
            </p>
            <button
              type="button"
              onClick={switchMode}
              className="text-cyan-400 hover:text-white font-mono font-bold text-sm tracking-[0.1em]
                         hover:scale-105 transition-all duration-300"
              style={{ textShadow: '0 0 10px #00FFFF' }}
            >
              {isLogin ? 'CRÉER UN COMPTE' : 'SE CONNECTER'}
            </button>
          </div>

          {/* Security Notice */}
          <div className="flex items-center gap-2 bg-black/40 rounded-lg p-3 border border-cyan-400/20 mt-4">
            <Shield className="w-4 h-4 text-green-400 flex-shrink-0" />
            <p className="text-green-400/80 font-mono text-xs">
              Connexion sécurisée SSL - Vos données sont protégées
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};