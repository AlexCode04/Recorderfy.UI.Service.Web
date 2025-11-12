"use client";

import React, { useState, useEffect } from 'react';
import { Moon, Sun, User, Lock, Mail, Phone, Calendar, MapPin, Heart, Stethoscope, UserPlus, LogIn, ArrowLeft, ArrowRight, Eye, EyeOff, AlertCircle, CheckCircle, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AlzheimerAuthSystem() {
    const router = useRouter();
    const [darkMode, setDarkMode] = useState(false);
    const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
    const [userType, setUserType] = useState('medico'); // 'medico', 'cuidador', 'paciente'
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [registrationStep, setRegistrationStep] = useState(0); // 0: selección rol, 1: datos básicos, 2: datos específicos

    // Estados del formulario
    const [formData, setFormData] = useState({
        nombre: '',
        apellido: '',
        idTipoDocumento: 1,
        nroDocumento: '',
        email: '',
        idRol: 1,
        telefono: '',
        password: '',
        genero: 'M',
        fechaNacimiento: '',
        fotoPerfil: '',
        // Campos específicos por tipo
        especialidad: '',
        centroMedico: '',
        relacionConPaciente: '',
        direccion: '',
        diagnosticoInicial: '',
        idCuidador: '',
        idMedico: '',
        observacionesClinicas: '',
        fotoReferencia: '',
        notificacionesActivadas: true
    });

    useEffect(() => {
        const mode = localStorage.getItem('darkMode');
        setDarkMode(mode === 'true');
    }, []);

    const toggleDarkMode = () => {
        const newMode = !darkMode;
        setDarkMode(newMode);
        localStorage.setItem('darkMode', newMode.toString());
    };

    // Estilos dinámicos
    const bgClass = darkMode
    ? 'bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900'
    : 'bg-gradient-to-br from-blue-50 via-cyan-50 to-sky-50';
    const textClass = darkMode ? 'text-white' : 'text-gray-900';
    const textSecondary = darkMode ? 'text-gray-400' : 'text-gray-600';
    const cardBg = darkMode ? 'bg-gray-800/90' : 'bg-white/90';
    const inputBg = darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300';
    const borderColor = darkMode ? 'border-gray-700' : 'border-gray-200';

    interface FormData {
        nombre: string;
        apellido: string;
        idTipoDocumento: number;
        nroDocumento: string;
        email: string;
        idRol: number;
        telefono: string;
        password: string;
        genero: string;
        fechaNacimiento: string;
        fotoPerfil: string;
        especialidad: string;
        centroMedico: string;
        relacionConPaciente: string;
        direccion: string;
        diagnosticoInicial: string;
        idCuidador: string;
        idMedico: string;
        observacionesClinicas: string;
        fotoReferencia: string;
        notificacionesActivadas: boolean;
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        setFormData((prev: FormData) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const getRolId = () => {
        switch (userType) {
            case 'medico': return 1;
            case 'paciente': return 2;
            case 'cuidador': return 3;
            default: return 1;
        }
    };

    const getEndpoint = () => {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';
        switch (userType) {
            case 'medico': return `${baseUrl}/medicos`;
            case 'paciente': return `${baseUrl}/pacientes`;
            case 'cuidador': return `${baseUrl}/cuidadores`;
            default: return `${baseUrl}/medicos`;
        }
    };

    interface RegisterEvent extends React.FormEvent<HTMLFormElement> { }

    interface PayloadData extends Partial<FormData> {
        idRol: number;
        idTipoDocumento: number;
        idCuidador?: string;
        idMedico?: string;
    }

    const handleRegister = async (e: RegisterEvent): Promise<void> => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const payload: PayloadData = {
                ...formData,
                idRol: getRolId(),
                idTipoDocumento: parseInt(formData.idTipoDocumento.toString(), 10)
            };

            delete payload.idCuidador;
            delete payload.idMedico;

            // Limpiar campos no necesarios según el tipo de usuario
            if (userType === 'medico') {
                delete payload.relacionConPaciente;
                delete payload.direccion;
                delete payload.diagnosticoInicial;
                delete payload.idCuidador;
                delete payload.idMedico;
                delete payload.observacionesClinicas;
                delete payload.fotoReferencia;
            } else if (userType === 'cuidador') {
                delete payload.especialidad;
                delete payload.centroMedico;
                delete payload.diagnosticoInicial;
                delete payload.idCuidador;
                delete payload.idMedico;
                delete payload.observacionesClinicas;
                delete payload.fotoReferencia;
            } else if (userType === 'paciente') {
                delete payload.especialidad;
                delete payload.centroMedico;
                delete payload.relacionConPaciente;
                delete payload.direccion;
            }

            const response: Response = await fetch(getEndpoint(), {
                method: 'POST',
                headers: {
                    'Accept': '*/*',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                setMessage({
                    type: 'success',
                    text: `${userType === 'medico' ? 'Médico' : userType === 'cuidador' ? 'Cuidador' : 'Paciente'} registrado exitosamente`
                });
                // Resetear formulario después de 2 segundos
                setTimeout(() => {
                    resetRegistration();
                    setAuthMode('login');
                }, 2000);
            } else {
                const error: string = await response.text();
                setMessage({ type: 'error', text: `Error al registrar: ${error}` });
            }
        } catch (error: unknown) {
            setMessage({ type: 'error', text: 'Error de conexión con el servidor' });
        } finally {
            setLoading(false);
        }
    };

    interface LoginEvent extends React.FormEvent<HTMLFormElement> { }

    const handleLogin = async (e: LoginEvent): Promise<void> => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';
            
            const response = await fetch(`${baseUrl}/auth/login`, {
                method: 'POST',
                headers: {
                    'Accept': '*/*',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password
                })
            });

            if (response.ok) {
                const resultado = await response.json();
                
                if (resultado.success && resultado.data) {
                    const userData = resultado.data;
                    
                    // Mapear los roles del backend a los roles del frontend
                    let rolBackend = userData.Rol?.NombreRol?.toLowerCase() || 'medico';
                    let rol = rolBackend;
                    
                    // Mapeo: "familiar" del backend = "cuidador" en el frontend
                    if (rolBackend === 'familiar') {
                        rol = 'cuidador';
                    }
                    
                    // Guardar datos en localStorage
                    localStorage.setItem('userId', userData.IdUsuario);
                    localStorage.setItem('userType', rol);
                    localStorage.setItem('userName', `${userData.Nombre} ${userData.Apellido}`);
                    localStorage.setItem('userEmail', userData.Email);
                    localStorage.setItem('userPhone', userData.Telefono || '');
                    localStorage.setItem('userPhoto', userData.FotoPerfil || '');
                    localStorage.setItem('userDocument', userData.NroDocumento);
                    localStorage.setItem('userData', JSON.stringify(userData));
                    
                    setMessage({ type: 'success', text: 'Inicio de sesión exitoso' });
                    
                    // Redirigir según el rol del usuario
                    setTimeout(() => {
                        if (rol === 'paciente') {
                            router.push('/paciente/dashboard');
                        } else if (rol === 'cuidador') {
                            router.push('/cuidador/dashboard');
                        } else {
                            router.push('/medico/dashboard');
                        }
                    }, 1000);
                } else {
                    // Mostrar mensaje del backend si existe
                    const errorMsg = resultado.message || 'Credenciales incorrectas';
                    setMessage({ type: 'error', text: errorMsg });
                }
            } else {
                // Intentar obtener el mensaje de error del backend
                try {
                    const errorData = await response.json();
                    const errorMsg = errorData.message || errorData.error || errorData.Message || 'Email o contraseña incorrectos';
                    setMessage({ type: 'error', text: errorMsg });
                } catch {
                    // Si no se puede parsear el JSON, mostrar el texto plano
                    const errorText = await response.text();
                    setMessage({ 
                        type: 'error', 
                        text: errorText || `Error ${response.status}: ${response.statusText}` 
                    });
                }
            }
        } catch (error) {
            console.error('Error de login:', error);
            setMessage({ 
                type: 'error', 
                text: error instanceof Error ? error.message : 'Error de conexión con el servidor' 
            });
        } finally {
            setLoading(false);
        }
    };

    const userTypes = [
        { id: 'medico', label: 'Médico', icon: Stethoscope, color: 'from-blue-600 to-cyan-600' },
        { id: 'paciente', label: 'Paciente', icon: Heart, color: 'from-purple-600 to-pink-600' },
        { id: 'cuidador', label: 'Cuidador', icon: User, color: 'from-teal-600 to-emerald-600' }
    ];

    // Funciones para el carrusel de registro
    const nextStep = () => {
        if (registrationStep < 2) {
            setRegistrationStep(registrationStep + 1);
        }
    };

    const prevStep = () => {
        if (registrationStep > 0) {
            setRegistrationStep(registrationStep - 1);
        }
    };

    const selectUserType = (type: string) => {
        setUserType(type);
        nextStep();
    };

    const resetRegistration = () => {
        setRegistrationStep(0);
        setFormData({
            nombre: '', apellido: '', idTipoDocumento: 1, nroDocumento: '', email: '',
            idRol: 1, telefono: '', password: '', genero: 'M', fechaNacimiento: '',
            fotoPerfil: '', especialidad: '', centroMedico: '', relacionConPaciente: '',
            direccion: '', diagnosticoInicial: '', idCuidador: '', idMedico: '',
            observacionesClinicas: '', fotoReferencia: '', notificacionesActivadas: true
        });
    };

    return (
        <div className={`min-h-screen ${bgClass} ${textClass} transition-all duration-500 flex items-center justify-center p-4 relative overflow-hidden`}>
            {/* Animated background elements with glassmorphism */}
            <div className="fixed top-20 left-20 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse-slow"></div>
            <div className="fixed bottom-20 right-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
            <div className="fixed top-1/2 left-1/2 w-80 h-80 bg-pink-500/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
            <div className="fixed top-40 right-40 w-72 h-72 bg-cyan-500/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1.5s' }}></div>

            {/* Main Card with glassmorphism */}
            <div className={`${cardBg} backdrop-blur-2xl rounded-3xl shadow-2xl border ${borderColor} w-full max-w-5xl relative z-10 overflow-hidden transition-all duration-500 hover:shadow-3xl`}>

                {/* Header */}
                <div className="relative p-8 border-b border-gray-700/50">
                    <div className="absolute top-4 right-4">
                        <button
                            onClick={toggleDarkMode}
                            className={`p-3 rounded-xl transition-all hover:scale-110 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                                }`}
                        >
                            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </button>
                    </div>

                    <div className="flex items-center space-x-4 mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-lg">
                            <Heart className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold">Recorderfy</h1>
                        </div>
                    </div>

                    {/* Auth Mode Toggle */}
                    <div className="flex space-x-4">
                        <button
                            onClick={() => setAuthMode('login')}
                            className={`flex-1 py-3 rounded-xl font-semibold transition-all ${authMode === 'login'
                                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg scale-105'
                                    : `${darkMode ? 'bg-gray-700' : 'bg-gray-100'} ${textSecondary}`
                                }`}
                        >
                            <LogIn className="w-5 h-5 inline mr-2" />
                            Iniciar Sesión
                        </button>
                        <button
                            onClick={() => setAuthMode('register')}
                            className={`flex-1 py-3 rounded-xl font-semibold transition-all ${authMode === 'register'
                                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg scale-105'
                                    : `${darkMode ? 'bg-gray-700' : 'bg-gray-100'} ${textSecondary}`
                                }`}
                        >
                            <UserPlus className="w-5 h-5 inline mr-2" />
                            Registrarse
                        </button>
                    </div>
                </div>

                <div className="p-8">
                    {/* Message Alert */}
                    {message.text && (
                        <div className={`mb-6 p-4 rounded-xl flex items-center space-x-3 animate-fade-in ${message.type === 'success'
                                ? darkMode ? 'bg-green-900/30 border border-green-700' : 'bg-green-50 border border-green-200'
                                : darkMode ? 'bg-red-900/30 border border-red-700' : 'bg-red-50 border border-red-200'
                            }`}>
                            {message.type === 'success' ? (
                                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                            ) : (
                                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                            )}
                            <p className={`text-sm ${message.type === 'success' ? 'text-green-700' : 'text-red-700'}`}>
                                {message.text}
                            </p>
                        </div>
                    )}

                    {authMode === 'register' && (
                        <div className="animate-fade-in">
                            {/* Indicador de progreso del carrusel */}
                            <div className="mb-8">
                                <div className="flex items-center justify-center space-x-4">
                                    {['Rol', 'Datos Básicos', 'Datos Específicos'].map((step, index) => (
                                        <div key={index} className="flex items-center">
                                            <div className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                                                index < registrationStep 
                                                    ? 'bg-green-500 text-white' 
                                                    : index === registrationStep 
                                                        ? 'bg-gradient-to-br from-purple-600 to-pink-600 text-white scale-110 shadow-lg' 
                                                        : `${darkMode ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-500'}`
                                            }`}>
                                                {index < registrationStep ? <Check className="w-5 h-5" /> : index + 1}
                                            </div>
                                            <span className={`ml-2 text-sm font-medium ${
                                                index === registrationStep ? textClass : textSecondary
                                            }`}>{step}</span>
                                            {index < 2 && (
                                                <div className={`w-12 h-1 mx-3 rounded-full transition-all duration-300 ${
                                                    index < registrationStep ? 'bg-green-500' : darkMode ? 'bg-gray-700' : 'bg-gray-200'
                                                }`}></div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Step 0: Selección de Rol con Carrusel */}
                            {registrationStep === 0 && (
                                <div className="animate-slide-up">
                                    <h3 className={`text-2xl font-bold text-center ${textClass} mb-8`}>
                                        ¿Cuál es tu rol?
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                                        {userTypes.map((type, index) => (
                                            <button
                                                key={type.id}
                                                onClick={() => selectUserType(type.id)}
                                                type="button"
                                                style={{ animationDelay: `${index * 100}ms` }}
                                                className={`group p-8 rounded-3xl transition-all duration-500 animate-scale-in relative overflow-hidden
                                                    ${darkMode ? 'bg-gray-700/50 hover:bg-gray-700/80' : 'bg-white/50 hover:bg-white/80'} 
                                                    backdrop-blur-xl hover:scale-105 border-2 
                                                    ${darkMode ? 'border-gray-600/50 hover:border-purple-500/50' : 'border-gray-200/50 hover:border-purple-500/50'}
                                                    shadow-lg hover:shadow-2xl`}
                                            >
                                                {/* Efecto de brillo glassmorphism */}
                                                <div className={`absolute inset-0 bg-gradient-to-br ${type.color} opacity-0 group-hover:opacity-20 transition-opacity duration-500`}></div>
                                                
                                                <div className="relative z-10">
                                                    <div className={`w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${type.color} flex items-center justify-center transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg`}>
                                                        <type.icon className="w-10 h-10 text-white" />
                                                    </div>
                                                    <h4 className={`text-xl font-bold ${textClass} mb-2`}>{type.label}</h4>
                                                    <p className={`text-sm ${textSecondary}`}>
                                                        {type.id === 'medico' && 'Profesional de la salud especializado'}
                                                        {type.id === 'paciente' && 'Persona diagnosticada con Alzheimer'}
                                                        {type.id === 'cuidador' && 'Familiar o cuidador profesional'}
                                                    </p>
                                                    <div className={`mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full ${darkMode ? 'bg-gray-600/50' : 'bg-gray-100/50'} group-hover:bg-purple-500/20 transition-colors`}>
                                                        <span className="text-sm font-medium">Seleccionar</span>
                                                        <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                                                    </div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Step 1: Datos Básicos */}
                            {registrationStep === 1 && (
                                <form onSubmit={(e) => { e.preventDefault(); nextStep(); }} className="space-y-6 animate-slide-up max-w-2xl mx-auto">
                                    <div className="backdrop-blur-sm bg-gradient-to-r from-purple-500/5 to-pink-500/5 p-6 rounded-2xl border border-purple-500/10">
                                        <h3 className={`text-xl font-bold ${textClass} mb-6 flex items-center gap-2`}>
                                            <User className="w-6 h-6" />
                                            Información Personal
                                        </h3>
                                        
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div className="animate-slide-up" style={{ animationDelay: '50ms' }}>
                                                <label className={`block text-sm font-medium ${textClass} mb-2`}>Nombre</label>
                                                <input
                                                    type="text"
                                                    name="nombre"
                                                    value={formData.nombre}
                                                    onChange={handleInputChange}
                                                    required
                                                    className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300 hover:scale-105 focus:scale-105`}
                                                    placeholder="Juan"
                                                />
                                            </div>
                                            <div className="animate-slide-up" style={{ animationDelay: '100ms' }}>
                                                <label className={`block text-sm font-medium ${textClass} mb-2`}>Apellido</label>
                                                <input
                                                    type="text"
                                                    name="apellido"
                                                    value={formData.apellido}
                                                    onChange={handleInputChange}
                                                    required
                                                    className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300 hover:scale-105 focus:scale-105`}
                                                    placeholder="Pérez"
                                                />
                                            </div>

                                            <div className="animate-slide-up" style={{ animationDelay: '150ms' }}>
                                                <label className={`block text-sm font-medium ${textClass} mb-2`}>Tipo de Documento</label>
                                                <select
                                                    name="idTipoDocumento"
                                                    value={formData.idTipoDocumento}
                                                    onChange={handleInputChange}
                                                    className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300`}
                                                >
                                                    <option value="1">Cédula</option>
                                                    <option value="2">Tarjeta de Identidad</option>
                                                    <option value="3">Cédula de Extranjería</option>
                                                    <option value="4">Pasaporte</option>
                                                </select>
                                            </div>
                                            <div className="animate-slide-up" style={{ animationDelay: '200ms' }}>
                                                <label className={`block text-sm font-medium ${textClass} mb-2`}>Número de Documento</label>
                                                <input
                                                    type="text"
                                                    name="nroDocumento"
                                                    value={formData.nroDocumento}
                                                    onChange={handleInputChange}
                                                    required
                                                    className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300 hover:scale-105 focus:scale-105`}
                                                    placeholder="12345678"
                                                />
                                            </div>

                                            <div className="animate-slide-up" style={{ animationDelay: '250ms' }}>
                                                <label className={`block text-sm font-medium ${textClass} mb-2`}>
                                                    <Mail className="w-4 h-4 inline mr-2" />
                                                    Email
                                                </label>
                                                <input
                                                    type="email"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleInputChange}
                                                    required
                                                    className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300 hover:scale-105 focus:scale-105`}
                                                    placeholder="correo@ejemplo.com"
                                                />
                                            </div>
                                            <div className="animate-slide-up" style={{ animationDelay: '300ms' }}>
                                                <label className={`block text-sm font-medium ${textClass} mb-2`}>
                                                    <Phone className="w-4 h-4 inline mr-2" />
                                                    Teléfono
                                                </label>
                                                <input
                                                    type="tel"
                                                    name="telefono"
                                                    value={formData.telefono}
                                                    onChange={handleInputChange}
                                                    required
                                                    className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300 hover:scale-105 focus:scale-105`}
                                                    placeholder="+57 300 1234567"
                                                />
                                            </div>

                                            <div className="animate-slide-up" style={{ animationDelay: '350ms' }}>
                                                <label className={`block text-sm font-medium ${textClass} mb-2`}>Género</label>
                                                <select
                                                    name="genero"
                                                    value={formData.genero}
                                                    onChange={handleInputChange}
                                                    className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300`}
                                                >
                                                    <option value="M">Masculino</option>
                                                    <option value="F">Femenino</option>
                                                    <option value="O">Otro</option>
                                                </select>
                                            </div>
                                            <div className="animate-slide-up" style={{ animationDelay: '400ms' }}>
                                                <label className={`block text-sm font-medium ${textClass} mb-2`}>
                                                    <Calendar className="w-4 h-4 inline mr-2" />
                                                    Fecha de Nacimiento
                                                </label>
                                                <input
                                                    type="date"
                                                    name="fechaNacimiento"
                                                    value={formData.fechaNacimiento}
                                                    onChange={handleInputChange}
                                                    required
                                                    className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300`}
                                                />
                                            </div>

                                            <div className="md:col-span-2 animate-slide-up" style={{ animationDelay: '450ms' }}>
                                                <label className={`block text-sm font-medium ${textClass} mb-2`}>
                                                    <Lock className="w-4 h-4 inline mr-2" />
                                                    Contraseña
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showPassword ? 'text' : 'password'}
                                                        name="password"
                                                        value={formData.password}
                                                        onChange={handleInputChange}
                                                        required
                                                        className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300`}
                                                        placeholder="••••••••"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-purple-500"
                                                    >
                                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Botones de navegación */}
                                    <div className="flex gap-4">
                                        <button
                                            type="button"
                                            onClick={prevStep}
                                            className={`flex-1 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} ${textClass}`}
                                        >
                                            <ArrowLeft className="w-5 h-5 inline mr-2" />
                                            Anterior
                                        </button>
                                        <button
                                            type="submit"
                                            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 shadow-lg relative overflow-hidden group"
                                        >
                                            <span className="relative z-10">
                                                Siguiente
                                                <ArrowRight className="w-5 h-5 inline ml-2" />
                                            </span>
                                            <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                        </button>
                                    </div>
                                </form>
                            )}

                            {/* Step 2: Datos Específicos por Rol */}
                            {registrationStep === 2 && (
                                <form onSubmit={handleRegister} className="space-y-6 animate-slide-up max-w-2xl mx-auto">
                                    {/* Campos específicos por tipo de usuario */}
                                    {userType === 'medico' && (
                                        <div className="backdrop-blur-sm bg-gradient-to-r from-blue-500/5 to-cyan-500/5 p-6 rounded-2xl border border-blue-500/10">
                                            <h3 className={`text-xl font-bold ${textClass} mb-6 flex items-center gap-2`}>
                                                <Stethoscope className="w-6 h-6" />
                                                Información Profesional
                                            </h3>
                                            <div className="grid md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className={`block text-sm font-medium ${textClass} mb-2`}>Especialidad</label>
                                                    <input
                                                        type="text"
                                                        name="especialidad"
                                                        value={formData.especialidad}
                                                        onChange={handleInputChange}
                                                        className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 hover:scale-105 focus:scale-105`}
                                                        placeholder="Neurología, Geriatría, etc."
                                                    />
                                                </div>
                                                <div>
                                                    <label className={`block text-sm font-medium ${textClass} mb-2`}>Centro Médico</label>
                                                    <input
                                                        type="text"
                                                        name="centroMedico"
                                                        value={formData.centroMedico}
                                                        onChange={handleInputChange}
                                                        className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 hover:scale-105 focus:scale-105`}
                                                        placeholder="Hospital o clínica"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {userType === 'cuidador' && (
                                        <div className="backdrop-blur-sm bg-gradient-to-r from-teal-500/5 to-emerald-500/5 p-6 rounded-2xl border border-teal-500/10">
                                            <h3 className={`text-xl font-bold ${textClass} mb-6 flex items-center gap-2`}>
                                                <User className="w-6 h-6" />
                                                Información del Cuidador
                                            </h3>
                                            <div className="grid md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className={`block text-sm font-medium ${textClass} mb-2`}>Relación con el Paciente</label>
                                                    <input
                                                        type="text"
                                                        name="relacionConPaciente"
                                                        value={formData.relacionConPaciente}
                                                        onChange={handleInputChange}
                                                        className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all duration-300 hover:scale-105 focus:scale-105`}
                                                        placeholder="Familiar, profesional, etc."
                                                    />
                                                </div>
                                                <div>
                                                    <label className={`block text-sm font-medium ${textClass} mb-2`}>
                                                        <MapPin className="w-4 h-4 inline mr-2" />
                                                        Dirección
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="direccion"
                                                        value={formData.direccion}
                                                        onChange={handleInputChange}
                                                        className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all duration-300 hover:scale-105 focus:scale-105`}
                                                        placeholder="Dirección completa"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {userType === 'paciente' && (
                                        <div className="backdrop-blur-sm bg-gradient-to-r from-purple-500/5 to-pink-500/5 p-6 rounded-2xl border border-purple-500/10">
                                            <h3 className={`text-xl font-bold ${textClass} mb-6 flex items-center gap-2`}>
                                                <Heart className="w-6 h-6" />
                                                Información Médica
                                            </h3>
                                            <div className="space-y-4">
                                                <div>
                                                    <label className={`block text-sm font-medium ${textClass} mb-2`}>Diagnóstico Inicial</label>
                                                    <textarea
                                                        name="diagnosticoInicial"
                                                        value={formData.diagnosticoInicial}
                                                        onChange={handleInputChange}
                                                        rows={3}
                                                        className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300`}
                                                        placeholder="Descripción del diagnóstico"
                                                    />
                                                </div>
                                                <div>
                                                    <label className={`block text-sm font-medium ${textClass} mb-2`}>Observaciones Clínicas</label>
                                                    <textarea
                                                        name="observacionesClinicas"
                                                        value={formData.observacionesClinicas}
                                                        onChange={handleInputChange}
                                                        rows={3}
                                                        className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300`}
                                                        placeholder="Notas adicionales sobre el paciente"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Botones de navegación */}
                                    <div className="flex gap-4">
                                        <button
                                            type="button"
                                            onClick={prevStep}
                                            className={`flex-1 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} ${textClass}`}
                                        >
                                            <ArrowLeft className="w-5 h-5 inline mr-2" />
                                            Anterior
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed text-white py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 shadow-lg relative overflow-hidden group"
                                        >
                                            <span className="relative z-10">{loading ? 'Registrando...' : 'Crear Cuenta'}</span>
                                            <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    )}

                    {authMode === 'login' && (
                        <div className="animate-fade-in max-w-md mx-auto">
                        <form onSubmit={handleLogin} className="space-y-6 animate-slide-up">
                            <div className="backdrop-blur-sm bg-gradient-to-r from-blue-500/5 to-purple-500/5 p-6 rounded-2xl border border-blue-500/10">
                            <div className="animate-slide-up" style={{ animationDelay: '100ms' }}>
                                <label className={`block text-sm font-medium ${textClass} mb-2`}>
                                    <Mail className="w-4 h-4 inline mr-2" />
                                    Email
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    required
                                    className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300 hover:scale-105 focus:scale-105`}
                                    placeholder="correo@ejemplo.com"
                                />
                            </div>

                            <div className="animate-slide-up" style={{ animationDelay: '150ms' }}>
                                <label className={`block text-sm font-medium ${textClass} mb-2`}>
                                    <Lock className="w-4 h-4 inline mr-2" />
                                    Contraseña
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        required
                                        className={`w-full px-4 py-3 ${inputBg} backdrop-blur-sm border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300 hover:scale-105 focus:scale-105`}
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-purple-500 transition-colors duration-300"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center justify-between animate-slide-up" style={{ animationDelay: '200ms' }}>
                                <label className="flex items-center space-x-2 cursor-pointer group">
                                    <input type="checkbox" className="rounded transition-all group-hover:scale-110" />
                                    <span className={`text-sm ${textSecondary} group-hover:text-purple-500 transition-colors`}>Recordarme</span>
                                </label>
                                <a href="#" className="text-sm text-purple-500 hover:text-purple-600 transition-all hover:scale-105">
                                    ¿Olvidaste tu contraseña?
                                </a>
                            </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed text-white py-4 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-2xl shadow-lg relative overflow-hidden group animate-slide-up"
                                style={{ animationDelay: '250ms' }}>
                                <span className="relative z-10">{loading ? 'Iniciando...' : 'Iniciar Sesión'}</span>
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            </button>
                        </form>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        @keyframes fade-in {
          from { 
            opacity: 0;
            transform: translateY(10px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-up {
          from { 
            opacity: 0;
            transform: translateY(20px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-down {
          from { 
            opacity: 0;
            transform: translateY(-10px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes scale-in {
          from { 
            opacity: 0;
            transform: scale(0.9);
          }
          to { 
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        @keyframes ping-slow {
          0% { transform: scale(1); opacity: 0.2; }
          50% { transform: scale(1.05); opacity: 0.1; }
          100% { transform: scale(1.1); opacity: 0; }
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 0.2; transform: scale(1); }
          50% { opacity: 0.3; transform: scale(1.05); }
        }
        
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-fade-in { animation: fade-in 0.6s ease-out forwards; }
        .animate-slide-up { animation: slide-up 0.5s ease-out forwards; }
        .animate-slide-down { animation: slide-down 0.5s ease-out forwards; }
        .animate-scale-in { animation: scale-in 0.4s ease-out forwards; }
        .animate-bounce-subtle { animation: bounce-subtle 2s ease-in-out infinite; }
        .animate-ping-slow { animation: ping-slow 3s ease-in-out infinite; }
        .animate-pulse-slow { animation: pulse-slow 4s ease-in-out infinite; }
        .animation-delay-1000 { animation-delay: 1000ms; }
        .animation-delay-2000 { animation-delay: 2000ms; }
      `}</style>
        </div>
    );
}