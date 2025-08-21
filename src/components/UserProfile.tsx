import React, { useState } from 'react';
import { User, LogOut, Settings, Shield, Clock, Mail } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

interface UserProfileProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ isOpen, onClose }) => {
  const { user, profile, signOut, loading } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      onClose();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      setIsSigningOut(false);
    }
  };

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/90 backdrop-blur-sm"
        onClick={onClose}
      >
        {/* Particules Matrix animées */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(15)].map((_, i) => (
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
              {['0', '1', 'X', '#', 'USER', 'PROFILE', '█', '▓'][Math.floor(Math.random() * 8)]}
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
              <User className="w-5 h-5 text-cyan-400" />
            </div>
            <h2 className="text-xl font-bold font-mono text-cyan-400 tracking-[0.1em]"
                style={{ 
                  textShadow: '0 0 15px #00FFFF',
                  fontFamily: "'Audiowide', 'Share Tech Mono', 'Orbitron', monospace"
                }}>
              PROFIL UTILISATEUR
            </h2>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 text-cyan-400 hover:text-white hover:bg-cyan-400/20 rounded-lg
                       transition-all duration-300 hover:scale-110"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        {/* Contenu du profil */}
        <div className="p-6 space-y-6">
          {/* Informations utilisateur */}
          <div className="space-y-4">
            <div className="bg-black/40 rounded-lg p-4 border border-cyan-400/20">
              <div className="flex items-center gap-3 mb-3">
                <User className="w-5 h-5 text-cyan-400" />
                <span className="text-cyan-400 font-mono font-bold text-sm tracking-[0.1em]">
                  NOM D'UTILISATEUR
                </span>
              </div>
              <p className="text-white font-mono text-lg font-bold pl-8"
                 style={{ textShadow: '0 0 10px #00FFFF' }}>
                {profile?.username || 'Utilisateur'}
              </p>
            </div>

            <div className="bg-black/40 rounded-lg p-4 border border-cyan-400/20">
              <div className="flex items-center gap-3 mb-3">
                <Mail className="w-5 h-5 text-cyan-400" />
                <span className="text-cyan-400 font-mono font-bold text-sm tracking-[0.1em]">
                  EMAIL
                </span>
              </div>
              <p className="text-white font-mono text-base pl-8 break-all"
                 style={{ textShadow: '0 0 10px #00FFFF' }}>
                {user.email}
              </p>
            </div>

            <div className="bg-black/40 rounded-lg p-4 border border-cyan-400/20">
              <div className="flex items-center gap-3 mb-3">
                <Clock className="w-5 h-5 text-cyan-400" />
                <span className="text-cyan-400 font-mono font-bold text-sm tracking-[0.1em]">
                  MEMBRE DEPUIS
                </span>
              </div>
              <p className="text-white font-mono text-base pl-8"
                 style={{ textShadow: '0 0 10px #00FFFF' }}>
                {profile?.created_at 
                  ? new Date(profile.created_at).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })
                  : 'Inconnu'
                }
              </p>
            </div>
          </div>

          {/* Statut de sécurité */}
          <div className="bg-green-400/10 border border-green-400/30 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-green-400" />
              <div>
                <p className="text-green-400 font-mono font-bold text-sm">
                  COMPTE SÉCURISÉ
                </p>
                <p className="text-green-400/80 font-mono text-xs">
                  Authentification active et protégée
                </p>
              </div>
            </div>
          </div>

          {/* Bouton de déconnexion */}
          <button
            onClick={handleSignOut}
            disabled={isSigningOut || loading}
            className="w-full py-4 px-6 rounded-lg font-mono font-bold text-lg tracking-[0.1em]
                      transition-all duration-300 transform relative overflow-hidden group
                      bg-gradient-to-r from-red-400/20 to-red-400/30 border-2 border-red-400 text-red-400 
                      hover:from-red-400/30 hover:to-red-400/40 hover:scale-[1.02] 
                      hover:shadow-[0_0_40px_rgba(255,0,65,0.5)]
                      disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ 
              textShadow: '0 0 15px #FF0041',
              boxShadow: '0 0 30px rgba(255,0,65,0.3)'
            }}
          >
            {/* Effet de brillance au hover */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent 
                           -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            
            <div className="relative z-10">
              {isSigningOut ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-5 h-5 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                  <span>DÉCONNEXION...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-3">
                  <LogOut className="w-6 h-6" />
                  <span>SE DÉCONNECTER</span>
                </div>
              )}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};