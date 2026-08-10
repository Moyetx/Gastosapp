import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Share2, 
  Download, 
  Copy, 
  Check, 
  CreditCard, 
  Building2, 
  User, 
  Hash, 
  Sparkles, 
  QrCode,
  Image as ImageIcon
} from 'lucide-react';
import { BankAccountDetails } from '../types';
import { saveBankDetails } from '../utils/storage';

interface BankShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  bankDetails: BankAccountDetails;
  onUpdateBankDetails: (details: BankAccountDetails) => void;
}

export const BankShareModal: React.FC<BankShareModalProps> = ({
  isOpen,
  onClose,
  bankDetails,
  onUpdateBankDetails,
}) => {
  const [formDetails, setFormDetails] = useState<BankAccountDetails>(bankDetails);
  const [copiedClabe, setCopiedClabe] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setFormDetails(bankDetails);
  }, [bankDetails]);

  if (!isOpen) return null;

  const handleChange = (field: keyof BankAccountDetails, value: string) => {
    const updated = { ...formDetails, [field]: value };
    setFormDetails(updated);
    onUpdateBankDetails(updated);
    saveBankDetails(updated);
  };

  // Format CLABE for readability (4 4 4 4 2)
  const formatClabe = (clabe: string) => {
    const clean = clabe.replace(/\D/g, '');
    return clean.replace(/(\d{4})(\d{4})(\d{4})(\d{4})(\d{2})/, '$1 $2 $3 $4 $5') || clean;
  };

  // Copy raw CLABE to clipboard
  const handleCopyClabe = async () => {
    try {
      await navigator.clipboard.writeText(formDetails.clabe.replace(/\s+/g, ''));
      setCopiedClabe(true);
      setTimeout(() => setCopiedClabe(false), 2500);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  // Copy complete formatted text
  const handleCopyFullText = async () => {
    const text = `🏦 DATOS DE TRANSFERENCIA BANCARIA / SPEI\n\n` +
      `👤 Titular: ${formDetails.holderName}\n` +
      `🏛️ Banco: ${formDetails.bankName}\n` +
      `🔢 CLABE Interbancaria: ${formDetails.clabe}\n` +
      `💳 No. de Cuenta: ${formDetails.accountNumber}\n` +
      (formDetails.concept ? `📝 Concepto recomendado: ${formDetails.concept}\n` : '') +
      `\nGenerado con App de Gastos Offline`;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
    } catch (err) {
      console.error('Copy text failed:', err);
    }
  };

  // Draw card on HTML5 Canvas
  const drawCardCanvas = (): string => {
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 700;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Background Gradient based on Theme
    const grad = ctx.createLinearGradient(0, 0, 1200, 700);
    if (formDetails.cardTheme === 'indigo') {
      grad.addColorStop(0, '#1e1b4b');
      grad.addColorStop(0.5, '#312e81');
      grad.addColorStop(1, '#0f172a');
    } else if (formDetails.cardTheme === 'amber') {
      grad.addColorStop(0, '#451a03');
      grad.addColorStop(0.5, '#78350f');
      grad.addColorStop(1, '#0f172a');
    } else if (formDetails.cardTheme === 'slate') {
      grad.addColorStop(0, '#1e293b');
      grad.addColorStop(0.5, '#0f172a');
      grad.addColorStop(1, '#020617');
    } else {
      // Emerald default
      grad.addColorStop(0, '#022c22');
      grad.addColorStop(0.5, '#064e3b');
      grad.addColorStop(1, '#020617');
    }

    // Fill canvas background
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 700);

    // Decorative geometric waves / rings
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 40;
    ctx.beginPath();
    ctx.arc(1100, 100, 450, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(16, 185, 129, 0.1)';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.arc(100, 600, 350, 0, Math.PI * 2);
    ctx.stroke();

    // Border Frame
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, 1140, 640);

    // Header Logo / Bank
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('FICHA DE DEPÓSITO / TRANSFERENCIA SPEI', 80, 100);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(formDetails.bankName.toUpperCase() || 'MI BANCO', 80, 170);

    // Simulated Chip Icon
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(1020, 90, 100, 75, 12);
    ctx.fill();

    // Divider Line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, 210);
    ctx.lineTo(1120, 210);
    ctx.stroke();

    // CLABE Section
    ctx.fillStyle = 'rgba(226, 232, 240, 0.7)';
    ctx.font = '500 24px sans-serif';
    ctx.fillText('CLABE INTERBANCARIA (18 DÍGITOS)', 80, 270);

    ctx.fillStyle = '#38bdf8'; // Light blue highlight for CLABE
    ctx.font = 'bold 54px monospace';
    const formattedClabe = formatClabe(formDetails.clabe);
    ctx.fillText(formattedClabe || '0000 0000 0000 0000 00', 80, 335);

    // Grid: Titular & Numero de cuenta
    ctx.fillStyle = 'rgba(226, 232, 240, 0.7)';
    ctx.font = '500 22px sans-serif';
    ctx.fillText('TITULAR DE LA CUENTA', 80, 430);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(formDetails.holderName.toUpperCase() || 'NOMBRE DEL TITULAR', 80, 480);

    ctx.fillStyle = 'rgba(226, 232, 240, 0.7)';
    ctx.font = '500 22px sans-serif';
    ctx.fillText('NÚMERO DE CUENTA', 650, 430);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px monospace';
    ctx.fillText(formDetails.accountNumber || 'N/A', 650, 480);

    // Concept / Footer
    if (formDetails.concept) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.7)';
      ctx.font = '500 22px sans-serif';
      ctx.fillText(`CONCEPTO: ${formDetails.concept}`, 80, 560);
    }

    ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';
    ctx.font = '18px sans-serif';
    ctx.fillText('⚡ Transferencia inmediata por SPEI sin comisión • App de Gastos Offline', 80, 630);

    return canvas.toDataURL('image/png');
  };

  // Download image
  const handleDownloadImage = () => {
    setIsGeneratingImage(true);
    setTimeout(() => {
      const dataUrl = drawCardCanvas();
      const link = document.createElement('a');
      link.download = `Cuenta_CLABE_${formDetails.bankName.replace(/\s+/g, '_')}_${Date.now()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setIsGeneratingImage(false);
    }, 150);
  };

  // Share image via Web Share API or download
  const handleShareImage = async () => {
    setIsGeneratingImage(true);
    const dataUrl = drawCardCanvas();
    
    try {
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `CLABE_${formDetails.bankName}.png`, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Datos de Cuenta SPEI - ${formDetails.holderName}`,
          text: `Te comparto mis datos para transferencia bancaria (CLABE: ${formDetails.clabe})`,
          files: [file],
        });
      } else {
        // Fallback: copy full text or download
        handleDownloadImage();
      }
    } catch (err) {
      console.log('Share prompt closed or unsupported:', err);
      handleDownloadImage();
    } finally {
      setIsGeneratingImage(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-6 my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="p-2.5 bg-emerald-500/15 text-emerald-400 rounded-xl border border-emerald-500/20">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Compartir Datos de Cuenta y CLABE</h3>
              <p className="text-xs text-slate-400">Genera una ficha visual o imagen para enviar por WhatsApp o guardar</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl hover:bg-slate-750 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Inputs for Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1 flex items-center space-x-1">
              <User className="w-3.5 h-3.5 text-emerald-400" />
              <span>Nombre del Titular:</span>
            </label>
            <input
              type="text"
              value={formDetails.holderName}
              onChange={(e) => handleChange('holderName', e.target.value)}
              placeholder="Ej. Juan Pérez López"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1 flex items-center space-x-1">
              <Building2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Banco / Entidad:</span>
            </label>
            <input
              type="text"
              value={formDetails.bankName}
              onChange={(e) => handleChange('bankName', e.target.value)}
              placeholder="Ej. BBVA, Mercado Pago, Nu, STP"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1 flex items-center space-x-1">
              <Hash className="w-3.5 h-3.5 text-emerald-400" />
              <span>CLABE Interbancaria (18 dígitos):</span>
            </label>
            <input
              type="text"
              maxLength={18}
              value={formDetails.clabe}
              onChange={(e) => handleChange('clabe', e.target.value.replace(/\D/g, ''))}
              placeholder="012180015489201823"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1 flex items-center space-x-1">
              <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
              <span>Número de Cuenta:</span>
            </label>
            <input
              type="text"
              value={formDetails.accountNumber}
              onChange={(e) => handleChange('accountNumber', e.target.value)}
              placeholder="Ej. 1548920182"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Visual Card Preview */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 flex items-center space-x-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Vista Previa de la Ficha Digital</span>
            </span>
            <span className="text-[10px] text-slate-500">Se descargará con este diseño</span>
          </div>

          {/* Digital Card Box */}
          <div className={`p-6 rounded-2xl border text-white space-y-4 shadow-xl transition-all ${
            formDetails.cardTheme === 'indigo'
              ? 'bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 border-indigo-500/30'
              : formDetails.cardTheme === 'amber'
              ? 'bg-gradient-to-br from-amber-950 via-slate-900 to-amber-900 border-amber-500/30'
              : formDetails.cardTheme === 'slate'
              ? 'bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border-slate-700'
              : 'bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 border-emerald-500/30'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold tracking-wider text-emerald-400 uppercase">Transferencia SPEI</span>
                <h4 className="text-xl font-extrabold tracking-tight">{formDetails.bankName || 'BANCO DE MÉXICO'}</h4>
              </div>
              <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg border border-amber-500/30">
                <QrCode className="w-6 h-6" />
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-widest text-slate-400 block font-medium">CLABE Interbancaria</span>
              <p className="font-mono text-lg sm:text-xl font-bold tracking-wider text-sky-300">
                {formatClabe(formDetails.clabe) || '0000 0000 0000 0000 00'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/10 text-xs">
              <div>
                <span className="text-[10px] uppercase text-slate-400 block font-medium">Titular de la Cuenta</span>
                <span className="font-bold text-slate-100 block truncate">{formDetails.holderName || 'Nombre del Titular'}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-400 block font-medium">No. de Cuenta</span>
                <span className="font-mono font-bold text-slate-100 block">{formDetails.accountNumber || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Hidden Canvas element for generation */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          
          <button
            onClick={handleDownloadImage}
            disabled={isGeneratingImage}
            className="flex items-center justify-center space-x-2 py-3 px-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs transition cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isGeneratingImage ? 'Generando Imagen...' : 'Descargar Imagen PNG'}</span>
          </button>

          <button
            onClick={handleShareImage}
            className="flex items-center justify-center space-x-2 py-3 px-4 bg-slate-800 hover:bg-slate-750 text-slate-100 font-bold border border-slate-700 rounded-xl text-xs transition cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-emerald-400" />
            <span>Enviar por WhatsApp / Compartir</span>
          </button>

          <button
            onClick={handleCopyClabe}
            className="flex items-center justify-center space-x-2 py-2.5 px-4 bg-slate-950 hover:bg-slate-850 text-slate-300 border border-slate-800 rounded-xl text-xs transition cursor-pointer"
          >
            {copiedClabe ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-sky-400" />}
            <span>{copiedClabe ? '¡CLABE Copiada!' : 'Copiar Solo CLABE (18 dígitos)'}</span>
          </button>

          <button
            onClick={handleCopyFullText}
            className="flex items-center justify-center space-x-2 py-2.5 px-4 bg-slate-950 hover:bg-slate-850 text-slate-300 border border-slate-800 rounded-xl text-xs transition cursor-pointer"
          >
            {copiedText ? <Check className="w-4 h-4 text-emerald-400" /> : <ImageIcon className="w-4 h-4 text-purple-400" />}
            <span>{copiedText ? '¡Texto Copiado!' : 'Copiar Todos los Datos (Texto)'}</span>
          </button>

        </div>

      </div>
    </div>
  );
};
