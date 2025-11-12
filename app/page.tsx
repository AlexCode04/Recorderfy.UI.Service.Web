"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Brain, 
  Heart, 
  Users, 
  Clock, 
  Shield, 
  TrendingUp, 
  CheckCircle, 
  ArrowRight, 
  Moon, 
  Sun,
  Camera,
  Activity,
  Award,
  MessageCircle,
  BarChart3,
  Sparkles,
  Zap,
  Target,
  FileText
} from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const mode = localStorage.getItem('darkMode');
    setDarkMode(mode === 'true');
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', newMode.toString());
  };

  const bgClass = darkMode
    ? 'bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900'
    : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50';
  const textClass = darkMode ? 'text-white' : 'text-gray-900';
  const textSecondary = darkMode ? 'text-gray-400' : 'text-gray-600';
  const cardBg = darkMode ? 'bg-gray-800/90' : 'bg-white/90';
  const borderColor = darkMode ? 'border-gray-700' : 'border-gray-200';

  return (
    <div className={`min-h-screen ${bgClass} transition-all duration-500`}>
      {/* Header/Navigation */}
      <nav className={`${cardBg} backdrop-blur-xl border-b ${borderColor} sticky top-0 z-50`}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className={`text-2xl font-bold ${textClass}`}>Recorderfy</h1>
                <p className={`text-xs ${textSecondary}`}>Memoria que perdura</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleDarkMode}
                className={`p-2 rounded-lg transition-all ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              
              <button
                onClick={() => router.push('/login')}
                className={`px-4 py-2 rounded-lg ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} ${textClass} transition-all`}
              >
                Iniciar Sesión
              </button>
              
              <button
                onClick={() => router.push('/register')}
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl"
              >
                Registrarse
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-block mb-4">
              <span className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-sm font-semibold">
                🧠 Cuida lo que más importa
              </span>
            </div>
            
            <h1 className={`text-5xl md:text-6xl font-bold ${textClass} mb-6 leading-tight`}>
              Preserva los recuerdos,
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"> fortalece la memoria</span>
            </h1>
            
            <p className={`text-xl ${textSecondary} mb-8 leading-relaxed`}>
              Recorderfy es una plataforma innovadora que ayuda a detectar, prevenir y monitorear 
              el Alzheimer mediante ejercicios de memoria basados en fotos familiares significativas.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => router.push('/register')}
                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-bold text-lg transition-all shadow-xl hover:shadow-2xl flex items-center justify-center space-x-2"
              >
                <span>Comenzar Gratis</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              
              <button
                onClick={() => {
                  document.getElementById('como-funciona')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`px-8 py-4 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-white hover:bg-gray-50'} ${textClass} rounded-xl font-bold text-lg transition-all shadow-lg border ${borderColor}`}
              >
                Conocer más
              </button>
            </div>
            
            <div className="mt-8 flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className={textSecondary}>Sin costo inicial</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className={textSecondary}>Fácil de usar</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className={textSecondary}>Resultados medibles</span>
              </div>
            </div>
          </div>
          
          <div className="relative">
            <div className={`${cardBg} backdrop-blur-xl rounded-3xl shadow-2xl border ${borderColor} p-8`}>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl p-6 text-white">
                  <Brain className="w-8 h-8 mb-3" />
                  <h3 className="font-bold text-2xl mb-1">95%</h3>
                  <p className="text-sm opacity-90">Precisión en detección</p>
                </div>
                <div className="bg-gradient-to-br from-green-500 to-teal-500 rounded-2xl p-6 text-white">
                  <Users className="w-8 h-8 mb-3" />
                  <h3 className="font-bold text-2xl mb-1">1000+</h3>
                  <p className="text-sm opacity-90">Familias ayudadas</p>
                </div>
                <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl p-6 text-white">
                  <Activity className="w-8 h-8 mb-3" />
                  <h3 className="font-bold text-2xl mb-1">50K+</h3>
                  <p className="text-sm opacity-90">Ejercicios realizados</p>
                </div>
                <div className="bg-gradient-to-br from-pink-500 to-rose-500 rounded-2xl p-6 text-white">
                  <Award className="w-8 h-8 mb-3" />
                  <h3 className="font-bold text-2xl mb-1">4.9★</h3>
                  <p className="text-sm opacity-90">Valoración usuarios</p>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-xl">
                <p className={`text-sm ${textClass} font-medium`}>
                  💡 &quot;Recorderfy nos ayudó a detectar tempranamente y mantener activa la memoria de mamá.&quot;
                </p>
                <p className={`text-xs ${textSecondary} mt-2`}>- María G., Familiar de paciente</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Importancia del Alzheimer Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className={`text-4xl md:text-5xl font-bold ${textClass} mb-4`}>
            ¿Por qué es importante medir el Alzheimer?
          </h2>
          <p className={`text-xl ${textSecondary} max-w-3xl mx-auto`}>
            La detección temprana puede marcar la diferencia en la calidad de vida
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-8 hover:shadow-2xl transition-all`}>
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center mb-6">
              <TrendingUp className="w-7 h-7 text-white" />
            </div>
            <h3 className={`text-2xl font-bold ${textClass} mb-4`}>
              50 millones de casos
            </h3>
            <p className={`${textSecondary} leading-relaxed`}>
              A nivel mundial, el Alzheimer afecta a más de 50 millones de personas. 
              Se estima que esta cifra se triplicará para 2050 si no se toman medidas preventivas.
            </p>
          </div>
          
          <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-8 hover:shadow-2xl transition-all`}>
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center mb-6">
              <Clock className="w-7 h-7 text-white" />
            </div>
            <h3 className={`text-2xl font-bold ${textClass} mb-4`}>
              Detección temprana
            </h3>
            <p className={`${textSecondary} leading-relaxed`}>
              La detección temprana permite iniciar tratamientos que pueden retrasar 
              la progresión de la enfermedad hasta 5 años, mejorando significativamente la calidad de vida.
            </p>
          </div>
          
          <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-8 hover:shadow-2xl transition-all`}>
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center mb-6">
              <Heart className="w-7 h-7 text-white" />
            </div>
            <h3 className={`text-2xl font-bold ${textClass} mb-4`}>
              Calidad de vida
            </h3>
            <p className={`${textSecondary} leading-relaxed`}>
              El monitoreo constante y ejercicios de memoria ayudan a mantener las funciones 
              cognitivas activas, preservando la autonomía y bienestar del paciente por más tiempo.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Final Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className={`${cardBg} backdrop-blur-xl rounded-3xl shadow-2xl border ${borderColor} p-12 text-center`}>
          <div className="max-w-3xl mx-auto">
            <h2 className={`text-4xl md:text-5xl font-bold ${textClass} mb-6`}>
              Comienza a cuidar la memoria hoy mismo
            </h2>
            <p className={`text-xl ${textSecondary} mb-8`}>
              Únete a miles de familias que confían en Recorderfy para preservar 
              los recuerdos más importantes de sus seres queridos.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <button
                onClick={() => router.push('/login')}
                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-bold text-lg transition-all shadow-xl hover:shadow-2xl flex items-center justify-center space-x-2"
              >
                <span>Crear cuenta gratis</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className={textSecondary}>Sin tarjeta de crédito</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className={textSecondary}>Configuración en 2 minutos</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className={textSecondary}>Cancela cuando quieras</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`${cardBg} backdrop-blur-xl border-t ${borderColor} py-12`}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <span className={`text-lg font-bold ${textClass}`}>Recorderfy</span>
              </div>
              <p className={`text-sm ${textSecondary}`}>
                Preservando recuerdos, fortaleciendo memorias.
              </p>
            </div>
            
            <div>
              <h4 className={`font-bold ${textClass} mb-4`}>Producto</h4>
              <ul className={`space-y-2 text-sm ${textSecondary}`}>
                <li><a href="#" className="hover:text-blue-500 transition-colors">Características</a></li>
                <li><a href="#" className="hover:text-blue-500 transition-colors">Precios</a></li>
                <li><a href="#" className="hover:text-blue-500 transition-colors">Casos de uso</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className={`font-bold ${textClass} mb-4`}>Recursos</h4>
              <ul className={`space-y-2 text-sm ${textSecondary}`}>
                <li><a href="#" className="hover:text-blue-500 transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-blue-500 transition-colors">Guías</a></li>
                <li><a href="#" className="hover:text-blue-500 transition-colors">Soporte</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className={`font-bold ${textClass} mb-4`}>Legal</h4>
              <ul className={`space-y-2 text-sm ${textSecondary}`}>
                <li><a href="#" className="hover:text-blue-500 transition-colors">Privacidad</a></li>
                <li><a href="#" className="hover:text-blue-500 transition-colors">Términos</a></li>
                <li><a href="#" className="hover:text-blue-500 transition-colors">Cookies</a></li>
              </ul>
            </div>
          </div>
          
          <div className={`border-t ${borderColor} pt-8 flex flex-col md:flex-row justify-between items-center`}>
            <p className={`text-sm ${textSecondary}`}>
              © 2025 Recorderfy. Todos los derechos reservados.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className={`${textSecondary} hover:text-blue-500 transition-colors`}>Twitter</a>
              <a href="#" className={`${textSecondary} hover:text-blue-500 transition-colors`}>Facebook</a>
              <a href="#" className={`${textSecondary} hover:text-blue-500 transition-colors`}>LinkedIn</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
