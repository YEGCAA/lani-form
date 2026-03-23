/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, Check, Send } from 'lucide-react';

type FormData = {
  nome: string;
  telefone: string;
  email: string;
  investimento: string;
  financiamento: string;
};

const STEPS = [
  { id: 'nome', question: 'Qual o seu nome?', type: 'text', placeholder: 'Digite seu nome completo' },
  { id: 'telefone', question: 'Qual o seu telefone?', type: 'tel', placeholder: '(00) 00000-0000' },
  { id: 'email', question: 'Qual o seu melhor e-mail?', type: 'email', placeholder: 'exemplo@email.com' },
  { 
    id: 'investimento', 
    question: 'Qual o investimento disponível?', 
    type: 'select', 
    options: [
      'R$ 100.000 a R$ 200.000',
      'R$ 200.000 a R$ 300.000',
      'R$ 300.000 a R$ 400.000',
      'R$ 400.000 a R$ 500.000',
      'Acima de R$ 500.000'
    ] 
  },
  { 
    id: 'financiamento', 
    question: 'Você precisa de financiamento bancário?', 
    type: 'select', 
    options: ['Sim', 'Não'] 
  },
];

export default function App() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    nome: '',
    telefone: '',
    email: '',
    investimento: '',
    financiamento: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [direction, setDirection] = useState(1);

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setDirection(1);
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    console.log('Form submitted:', formData);
    
    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        console.error('Server error:', result);
        throw new Error(result.message || 'Failed to submit form');
      }
      
      console.log('Submission successful:', result);
      setIsSubmitted(true);
    } catch (error) {
      console.error('Error submitting form:', error);
      alert(`Erro ao enviar: ${error instanceof Error ? error.message : 'Erro desconhecido'}. Verifique se a URL do Webhook está correta nas configurações.`);
      // Opcional: Ainda mostrar sucesso para o usuário se for apenas erro de webhook
      // setIsSubmitted(true); 
    }
  };

  const updateField = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const currentStepData = STEPS[currentStep];
  const isLastStep = currentStep === STEPS.length - 1;
  const canGoNext = formData[currentStepData.id as keyof FormData].trim() !== '';

  const variants = {
    enter: (direction: number) => ({
      y: direction > 0 ? 100 : -100,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      y: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      y: direction < 0 ? 100 : -100,
      opacity: 0
    })
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-[#b1a99b] flex flex-col items-center justify-center p-6 text-[#1a1a1a]">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center space-y-4"
        >
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-serif italic">Obrigado!</h2>
          <p className="text-lg opacity-80">Recebemos suas informações e entraremos em contato em breve.</p>
          <button 
            onClick={() => {
              setIsSubmitted(false);
              setCurrentStep(0);
              setFormData({ nome: '', telefone: '', email: '', investimento: '', financiamento: '' });
            }}
            className="mt-8 px-8 py-3 bg-[#1a1a1a] text-white rounded-full font-medium hover:bg-black transition-colors"
          >
            Voltar ao início
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#b1a99b] flex flex-col p-6 font-sans text-white">
      {/* Header with Logo */}
      <header className="flex justify-center py-8">
        <img 
          src="https://i.ibb.co/tPMP675C/Design-sem-nome-2.png" 
          alt="Lani Logo" 
          className="h-16 object-contain"
          referrerPolicy="no-referrer"
        />
      </header>

      {/* Progress Bar */}
      <div className="max-w-md mx-auto w-full mb-12">
        <div className="h-1 w-full bg-white/20 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-white"
            initial={{ width: 0 }}
            animate={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
          />
        </div>
        <div className="mt-2 text-xs font-mono uppercase tracking-widest opacity-60 flex justify-between">
          <span>Etapa {currentStep + 1} de {STEPS.length}</span>
          <span>{Math.round(((currentStep + 1) / STEPS.length) * 100)}%</span>
        </div>
      </div>

      {/* Form Content */}
      <main className="flex-1 flex items-center justify-center max-w-md mx-auto w-full relative overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentStep}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              y: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.2 }
            }}
            className="w-full space-y-8"
          >
            <div className="space-y-2">
              <span className="text-sm font-mono opacity-60">{currentStep + 1} →</span>
              <h1 className="text-2xl md:text-3xl font-serif italic leading-tight">
                {currentStepData.question}
              </h1>
            </div>

            {currentStepData.type === 'select' ? (
              <div className="space-y-3">
                {currentStepData.options?.map((option, idx) => (
                  <button
                    key={option}
                    onClick={() => {
                      updateField(currentStepData.id as keyof FormData, option);
                      setTimeout(handleNext, 300);
                    }}
                    className={`w-full p-4 text-left rounded-xl border transition-all flex items-center justify-between group ${
                      formData[currentStepData.id as keyof FormData] === option
                        ? 'bg-white text-[#b1a99b] border-transparent'
                        : 'bg-white/10 border-white/20 hover:bg-white/20'
                    }`}
                  >
                    <span className="flex items-center gap-3 font-serif italic text-lg">
                      <span className="w-6 h-6 rounded border border-current flex items-center justify-center text-[10px] font-mono not-italic">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      {option}
                    </span>
                    {formData[currentStepData.id as keyof FormData] === option && (
                      <Check className="w-5 h-5" />
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <input
                  type={currentStepData.type}
                  placeholder={currentStepData.placeholder}
                  value={formData[currentStepData.id as keyof FormData]}
                  onChange={(e) => updateField(currentStepData.id as keyof FormData, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && canGoNext) handleNext();
                  }}
                  autoFocus
                  className="w-full bg-transparent border-b-2 border-white/30 py-4 text-2xl md:text-3xl font-serif italic focus:outline-none focus:border-white transition-colors placeholder:text-white/30 placeholder:not-italic"
                />
                <p className="text-xs opacity-60 font-mono">Pressione ENTER para continuar</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Controls */}
      <footer className="max-w-md mx-auto w-full py-8 flex items-center justify-between">
        <button
          onClick={handleBack}
          disabled={currentStep === 0}
          className={`p-3 rounded-full border border-white/10 transition-all ${
            currentStep === 0 ? 'opacity-0 pointer-events-none' : 'hover:bg-white/20'
          }`}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          onClick={handleNext}
          disabled={!canGoNext}
          className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${
            canGoNext 
              ? 'bg-white text-[#b1a99b] hover:bg-opacity-90 shadow-lg shadow-black/5' 
              : 'bg-white/10 text-white/30 cursor-not-allowed'
          }`}
        >
          {isLastStep ? (
            <>Enviar <Send className="w-4 h-4" /></>
          ) : (
            <>Próximo <ChevronRight className="w-4 h-4" /></>
          )}
        </button>
      </footer>
    </div>
  );
}
