import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';

interface SimpleCaptchaProps {
  onVerify: (isValid: boolean) => void;
  className?: string;
}

export const SimpleCaptcha: React.FC<SimpleCaptchaProps> = ({ onVerify, className = "" }) => {
  const [captchaText, setCaptchaText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [isValid, setIsValid] = useState(false);

  // Générer un captcha simple avec des caractères alphanumériques
  const generateCaptcha = useCallback(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaText(result);
    setUserInput('');
    setIsValid(false);
    onVerify(false);
  }, [onVerify]);

  // Générer le captcha au montage du composant
  useEffect(() => {
    generateCaptcha();
  }, [generateCaptcha]);

  // Vérifier la saisie utilisateur
  useEffect(() => {
    const valid = userInput.toUpperCase() === captchaText;
    setIsValid(valid);
    onVerify(valid);
  }, [userInput, captchaText, onVerify]);

  // Dessiner le captcha sur un canvas
  const drawCaptcha = useCallback((canvas: HTMLCanvasElement) => {
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Nettoyer le canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Fond avec dégradé Matrix
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#000000');
    gradient.addColorStop(0.5, '#001122');
    gradient.addColorStop(1, '#000000');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Lignes de bruit
    ctx.strokeStyle = '#00FFFF20';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }

    // Points de bruit
    ctx.fillStyle = '#00FFFF30';
    for (let i = 0; i < 20; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, 1, 0, 2 * Math.PI);
      ctx.fill();
    }

    // Dessiner le texte du captcha
    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    
    // Ombre du texte
    ctx.fillStyle = '#FF004150';
    ctx.fillText(captchaText, centerX + 2, centerY + 2);
    
    // Texte principal avec effet Matrix
    const textGradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    textGradient.addColorStop(0, '#00FFFF');
    textGradient.addColorStop(0.5, '#FFFFFF');
    textGradient.addColorStop(1, '#00FFFF');
    ctx.fillStyle = textGradient;
    ctx.fillText(captchaText, centerX, centerY);
    
    // Effet de distorsion léger
    for (let i = 0; i < captchaText.length; i++) {
      const char = captchaText[i];
      const x = centerX - (captchaText.length * 12) / 2 + i * 24;
      const y = centerY + (Math.random() - 0.5) * 8;
      const rotation = (Math.random() - 0.5) * 0.3;
      
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.fillStyle = '#00FFFF';
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }
  }, [captchaText]);

  // Référence pour le canvas
  const canvasRef = useCallback((canvas: HTMLCanvasElement | null) => {
    if (canvas) {
      drawCaptcha(canvas);
    }
  }, [drawCaptcha]);

  return (
    <div className={`space-y-3 ${className}`}>
      <label className="block text-cyan-400 font-mono font-bold text-sm tracking-[0.1em]">
        CAPTCHA DE SÉCURITÉ
      </label>
      
      {/* Canvas pour le captcha */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={200}
          height={60}
          className="border border-cyan-400/40 rounded-lg bg-black/60 backdrop-blur-sm"
        />
        
        {/* Bouton refresh */}
        <button
          type="button"
          onClick={generateCaptcha}
          className="absolute top-1 right-1 p-1 text-cyan-400 hover:text-white 
                     bg-black/60 backdrop-blur-sm rounded border border-cyan-400/40
                     hover:border-cyan-400/80 transition-all duration-300 hover:scale-110"
          title="Générer un nouveau captcha"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
      
      {/* Input pour la saisie */}
      <div className="relative">
        <input
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value.toUpperCase())}
          placeholder="Saisissez le code ci-dessus"
          maxLength={6}
          className={`w-full px-4 py-3 bg-black/60 backdrop-blur-sm border rounded-lg
                    font-mono text-white placeholder-cyan-400/40 uppercase tracking-widest
                    transition-all duration-300 focus:outline-none text-center
                    ${isValid && userInput.length === 6
                      ? 'border-green-400/80 focus:border-green-400 focus:shadow-[0_0_20px_rgba(34,197,94,0.3)]'
                      : userInput.length > 0 && !isValid
                      ? 'border-red-400/80 focus:border-red-400 focus:shadow-[0_0_20px_rgba(255,0,65,0.3)]'
                      : 'border-cyan-400/40 focus:border-cyan-400/80 focus:shadow-[0_0_20px_rgba(0,255,255,0.3)]'
                    }`}
          style={{
            textShadow: isValid ? '0 0 10px #22C55E' : '0 0 10px #00FFFF'
          }}
        />
        
        {/* Indicateur de validation */}
        {userInput.length > 0 && (
          <div className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-2 h-2 rounded-full
                          ${isValid ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}
               style={{ 
                 boxShadow: isValid 
                   ? '0 0 10px #22C55E' 
                   : '0 0 10px #FF0041' 
               }} />
        )}
      </div>
      
      {/* Message d'aide */}
      <p className="text-cyan-400/60 font-mono text-xs text-center">
        Saisissez les 6 caractères affichés ci-dessus
      </p>
    </div>
  );
};