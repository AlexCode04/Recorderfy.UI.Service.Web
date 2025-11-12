"use client";

import React, { useState, useEffect } from 'react';
import { Heart, User, Users, Calendar, Brain, Activity, FileText, Plus, LogOut, Moon, Sun, ArrowRight, CheckCircle, Clock, X, ChevronDown, ChevronUp, TrendingUp } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Paciente {
    idUsuario: string;
    nombre: string;
    apellido: string;
    nroDocumento?: string;
    email?: string;
}

interface Analisis {
    id: string;
    pacienteId: string;
    scoreGlobal: number;
    deterioroDetectado: boolean;
    fechaAnalisis: string;
    [key: string]: any;
}

interface Evaluacion {
    id: string;
    pacienteId: string;
    scoreGlobalPromedio: number;
    deterioroDetectado: boolean;
    fechaEvaluacion: string;
    [key: string]: any;
}

export default function CuidadorDashboard() {
    const router = useRouter();
    const [darkMode, setDarkMode] = useState(false);
    
    // Estado para información del usuario cuidador desde localStorage
    const [userInfo, setUserInfo] = useState({
        nombre: '',
        apellido: '',
        email: '',
        telefono: '',
        documento: '',
        foto: ''
    });

    // Estado para pacientes asignados al cuidador
    const [pacientes, setPacientes] = useState<Paciente[]>([]);
    const [cargandoPacientes, setCargandoPacientes] = useState(false);
    const [pacienteExpandido, setPacienteExpandido] = useState<string | null>(null);
    
    // Estados para modales
    const [modalAnalisis, setModalAnalisis] = useState<{
        visible: boolean;
        paciente: Paciente | null;
        analisis: Analisis[];
        cargando: boolean;
    }>({ visible: false, paciente: null, analisis: [], cargando: false });

    const [modalEvaluaciones, setModalEvaluaciones] = useState<{
        visible: boolean;
        paciente: Paciente | null;
        evaluaciones: Evaluacion[];
        cargando: boolean;
    }>({ visible: false, paciente: null, evaluaciones: [], cargando: false });

    // Estado para estadísticas de pacientes
    const [estadisticasPacientes, setEstadisticasPacientes] = useState<{
        [pacienteId: string]: {
            totalAnalisis: number;
            precisionPromedio: number;
            cargando: boolean;
        }
    }>({});

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';

    useEffect(() => {
        const mode = localStorage.getItem('darkMode');
        setDarkMode(mode === 'true');
        
        // Cargar información del usuario desde localStorage
        const nombreUsuario = localStorage.getItem('userName') || '';
        const emailUsuario = localStorage.getItem('userEmail') || '';
        const telefonoUsuario = localStorage.getItem('userPhone') || '';
        const documentoUsuario = localStorage.getItem('userDocument') || '';
        const fotoUsuario = localStorage.getItem('userPhoto') || '';
        
        // Separar nombre y apellido
        const [nombre = '', apellido = ''] = nombreUsuario.split(' ');
        
        setUserInfo({
            nombre,
            apellido,
            email: emailUsuario,
            telefono: telefonoUsuario,
            documento: documentoUsuario,
            foto: fotoUsuario
        });

        // cargar pacientes asignados al cuidador
        cargarPacientes();
    }, []);

    const toggleDarkMode = () => {
        const newMode = !darkMode;
        setDarkMode(newMode);
        localStorage.setItem('darkMode', newMode.toString());
    };

    const cerrarSesion = () => {
        var memoryDarkMode = localStorage.getItem('darkMode');
        localStorage.clear();
        
        if (memoryDarkMode) {
            localStorage.setItem('darkMode', memoryDarkMode);
        }
        router.push('/login');
    };

    const irABancoFotos = () => {
        router.push('/cuidador/banco-fotos');
    };

    const cargarPacientes = async () => {
        setCargandoPacientes(true);
        try {
            const cuidadorId = localStorage.getItem('userId');
            if (!cuidadorId) { 
                setPacientes([]); 
                setCargandoPacientes(false); 
                return; 
            }
            const resp = await fetch(`${baseUrl}/pacientes/cuidador/${cuidadorId}`, { 
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` } 
            });
            if (!resp.ok) { 
                setPacientes([]); 
                setCargandoPacientes(false); 
                return; 
            }
            const data = await resp.json();
            const lista = Array.isArray(data.data) ? data.data.map((p: any) => ({ 
                idUsuario: p.IdUsuario || p.idUsuario, 
                nombre: p.Nombre || p.nombre, 
                apellido: p.Apellido || p.apellido,
                nroDocumento: p.NroDocumento || p.nroDocumento,
                email: p.Email || p.email
            })) : [];
            setPacientes(lista);
            
            // Cargar estadísticas de todos los pacientes automáticamente
            if (lista.length > 0) {
                cargarTodasLasEstadisticas(lista);
            }
        } catch (err) {
            console.error(err);
            setPacientes([]);
        } finally { 
            setCargandoPacientes(false); 
        }
    };

    const cargarTodasLasEstadisticas = async (listaPacientes: Paciente[]) => {
        // Cargar estadísticas de todos los pacientes en paralelo
        const promesas = listaPacientes.map(paciente => cargarEstadisticasPaciente(paciente.idUsuario));
        await Promise.all(promesas);
    };

    const cargarEstadisticasPaciente = async (pacienteId: string) => {
        if (estadisticasPacientes[pacienteId]?.cargando) return;
        
        setEstadisticasPacientes(prev => ({
            ...prev,
            [pacienteId]: { totalAnalisis: 0, precisionPromedio: 0, cargando: true }
        }));

        try {
            const resp = await fetch(`${baseUrl}/analisis/paciente/${pacienteId}`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` }
            });
            
            if (!resp.ok) throw new Error('Error al obtener análisis');

            const data = await resp.json();
            const analisis = data.data || data || [];
            
            if (Array.isArray(analisis) && analisis.length > 0) {
                const totalAnalisis = analisis.length;
                const sumaScores = analisis.reduce((sum, a) => {
                    const score = a.scoreGlobal ?? a.ScoreGlobal ?? a.score_global ?? 0;
                    return sum + score;
                }, 0);
                const precisionPromedio = Math.round(sumaScores / totalAnalisis);
                
                setEstadisticasPacientes(prev => ({
                    ...prev,
                    [pacienteId]: { totalAnalisis, precisionPromedio, cargando: false }
                }));
            } else {
                setEstadisticasPacientes(prev => ({
                    ...prev,
                    [pacienteId]: { totalAnalisis: 0, precisionPromedio: 0, cargando: false }
                }));
            }
        } catch (err) {
            console.error('Error cargando estadísticas del paciente', err);
            setEstadisticasPacientes(prev => ({
                ...prev,
                [pacienteId]: { totalAnalisis: 0, precisionPromedio: 0, cargando: false }
            }));
        }
    };

    const abrirModalAnalisis = async (paciente: Paciente) => {
        setModalAnalisis({ visible: true, paciente, analisis: [], cargando: true });
        
        try {
            const resp = await fetch(`${baseUrl}/analisis/paciente/${paciente.idUsuario}`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` }
            });
            
            if (!resp.ok) throw new Error('Error al obtener análisis');

            const data = await resp.json();
            const analisis = data.data || data || [];
            
            setModalAnalisis(prev => ({ 
                ...prev, 
                analisis: Array.isArray(analisis) ? analisis : [], 
                cargando: false 
            }));
        } catch (err) {
            console.error('Error fetching analisis', err);
            setModalAnalisis(prev => ({ ...prev, analisis: [], cargando: false }));
        }
    };

    const abrirModalEvaluaciones = async (paciente: Paciente) => {
        setModalEvaluaciones({ visible: true, paciente, evaluaciones: [], cargando: true });
        
        try {
            const resp = await fetch(`${baseUrl}/analisis/evaluacion-completa/paciente/${paciente.idUsuario}`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` }
            });
            
            if (!resp.ok) throw new Error('Error al obtener evaluaciones');

            const data = await resp.json();
            const evaluaciones = data.data || data || [];
            
            setModalEvaluaciones(prev => ({ 
                ...prev, 
                evaluaciones: Array.isArray(evaluaciones) ? evaluaciones : [], 
                cargando: false 
            }));
        } catch (err) {
            console.error('Error fetching evaluaciones', err);
            setModalEvaluaciones(prev => ({ ...prev, evaluaciones: [], cargando: false }));
        }
    };

    const cerrarModalAnalisis = () => {
        setModalAnalisis({ visible: false, paciente: null, analisis: [], cargando: false });
    };

    const cerrarModalEvaluaciones = () => {
        setModalEvaluaciones({ visible: false, paciente: null, evaluaciones: [], cargando: false });
    };

    const bgClass = darkMode
        ? 'bg-gradient-to-br from-gray-900 via-teal-900 to-gray-900'
        : 'bg-gradient-to-br from-teal-50 via-emerald-50 to-green-50';
    const textClass = darkMode ? 'text-white' : 'text-gray-900';
    const textSecondary = darkMode ? 'text-gray-400' : 'text-gray-600';
    const cardBg = darkMode ? 'bg-gray-800/90' : 'bg-white/90';
    const borderColor = darkMode ? 'border-gray-700' : 'border-gray-200';

    // Calcular estadísticas agregadas
    const totalAnalisis = Object.values(estadisticasPacientes).reduce((sum, stats) => sum + stats.totalAnalisis, 0);
    const pacientesConAnalisis = Object.values(estadisticasPacientes).filter(stats => stats.totalAnalisis > 0).length;
    const promedioGeneralPrecision = pacientesConAnalisis > 0
        ? Math.round(Object.values(estadisticasPacientes).reduce((sum, stats) => sum + stats.precisionPromedio, 0) / pacientesConAnalisis)
        : 0;

    return (
        <div className={`min-h-screen ${bgClass} transition-all duration-500`}>
            {/* Header */}
            <div className={`${cardBg} backdrop-blur-xl border-b ${borderColor} sticky top-0 z-50`}>
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 flex items-center justify-center">
                                <Heart className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className={`text-xl font-bold ${textClass}`}>Recorderfy</h1>
                                <p className={`text-xs ${textSecondary}`}>Panel del Cuidador</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <button
                                onClick={toggleDarkMode}
                                className={`p-2 rounded-lg transition-all ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
                            >
                                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                            </button>
                            <button
                                onClick={cerrarSesion}
                                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
                            >
                                <LogOut className="w-4 h-4" />
                                <span className="text-sm font-medium">Salir</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Información del Usuario */}
                <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-8 mb-8 animate-slide-down`}>
                    <div className="flex items-start space-x-6">
                        {/* Foto de perfil */}
                        <div className="flex-shrink-0">
                            {userInfo.foto ? (
                                <img 
                                    src={userInfo.foto} 
                                    alt="Foto de perfil" 
                                    className="w-24 h-24 rounded-2xl object-cover shadow-lg border-4 border-teal-500/30"
                                />
                            ) : (
                                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-600 flex items-center justify-center shadow-lg">
                                    <span className="text-3xl text-white font-bold">
                                        {userInfo.nombre.charAt(0)}{userInfo.apellido.charAt(0)}
                                    </span>
                                </div>
                            )}
                        </div>
                        
                        {/* Información */}
                        <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                                <h1 className={`text-3xl font-bold ${textClass}`}>
                                    {userInfo.nombre} {userInfo.apellido}
                                </h1>
                                <span className="px-4 py-1 rounded-full bg-teal-500/20 text-teal-400 text-sm font-semibold">
                                    Cuidador
                                </span>
                            </div>
                            
                            <div className={`space-y-2 ${textSecondary}`}>
                                <div className="flex items-center space-x-2">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                    <span>{userInfo.email}</span>
                                </div>
                                
                                {userInfo.telefono && (
                                    <div className="flex items-center space-x-2">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                        </svg>
                                        <span>{userInfo.telefono}</span>
                                    </div>
                                )}
                                
                                {userInfo.documento && (
                                    <div className="flex items-center space-x-2">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                                        </svg>
                                        <span>Documento: {userInfo.documento}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Welcome Section */}
                <div className="mb-8">
                    <h2 className={`text-3xl font-bold ${textClass} mb-2`}>
                        Bienvenid@, {userInfo.nombre} 👋
                    </h2>
                    <p className={textSecondary}>
                        Aquí puedes gestionar los ejercicios de memoria de tus pacientes
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6`}>
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
                                <Users className="w-6 h-6 text-teal-600" />
                            </div>
                        </div>
                        <p className={`text-3xl font-bold ${textClass} mb-1`}>{pacientes.length}</p>
                        <p className={`text-sm ${textSecondary}`}>Pacientes Asignados</p>
                    </div>

                    <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6`}>
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                <CheckCircle className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                        <p className={`text-3xl font-bold ${textClass} mb-1`}>{pacientesConAnalisis}</p>
                        <p className={`text-sm ${textSecondary}`}>Pacientes Activos</p>
                    </div>

                    <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6`}>
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                <Activity className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                        <p className={`text-3xl font-bold ${textClass} mb-1`}>{totalAnalisis}</p>
                        <p className={`text-sm ${textSecondary}`}>Análisis Totales</p>
                    </div>

                    <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6`}>
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                                <TrendingUp className="w-6 h-6 text-orange-600" />
                            </div>
                        </div>
                        <p className={`text-3xl font-bold ${textClass} mb-1`}>{promedioGeneralPrecision}%</p>
                        <p className={`text-sm ${textSecondary}`}>Precisión Promedio</p>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Pacientes asignados */}
                        <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6`}>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className={`text-xl font-bold ${textClass} flex items-center`}>
                                    <Users className="w-5 h-5 mr-2 text-teal-600" />
                                    Mis Pacientes
                                </h3>
                            </div>

                            {cargandoPacientes ? (
                                <div className="flex justify-center py-8">
                                    <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            ) : pacientes.length === 0 ? (
                                <div className="text-center py-8">
                                    <User className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                                    <p className={`text-sm ${textSecondary}`}>No hay pacientes asignados</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {pacientes.map(paciente => (
                                        <div key={paciente.idUsuario} className={`${darkMode ? 'bg-gray-700/30' : 'bg-gray-50'} rounded-xl border ${borderColor} overflow-hidden`}>
                                            {/* Encabezado del Paciente */}
                                            <div 
                                                className="p-4 cursor-pointer hover:bg-gray-700/50 dark:hover:bg-gray-700/50 transition-all"
                                                onClick={() => {
                                                    setPacienteExpandido(pacienteExpandido === paciente.idUsuario ? null : paciente.idUsuario);
                                                }}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 flex items-center justify-center">
                                                            <User className="w-5 h-5 text-white" />
                                                        </div>
                                                        <div>
                                                            <h4 className={`font-semibold ${textClass}`}>{paciente.nombre} {paciente.apellido}</h4>
                                                            {paciente.email && (
                                                                <p className={`text-xs ${textSecondary}`}>{paciente.email}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {pacienteExpandido === paciente.idUsuario ? (
                                                        <ChevronUp className="w-5 h-5 text-gray-400" />
                                                    ) : (
                                                        <ChevronDown className="w-5 h-5 text-gray-400" />
                                                    )}
                                                </div>
                                            </div>

                                            {/* Contenido Expandido */}
                                            {pacienteExpandido === paciente.idUsuario && (
                                                <div className={`p-4 border-t ${borderColor} space-y-4`}>
                                                    {/* Estadísticas */}
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className={`${darkMode ? 'bg-gray-700/50' : 'bg-white'} p-3 rounded-lg border ${borderColor}`}>
                                                            <p className={`text-xs ${textSecondary} mb-1`}>Análisis</p>
                                                            {estadisticasPacientes[paciente.idUsuario]?.cargando ? (
                                                                <p className={`text-xl font-bold ${textClass}`}>...</p>
                                                            ) : (
                                                                <p className={`text-xl font-bold ${textClass}`}>
                                                                    {estadisticasPacientes[paciente.idUsuario]?.totalAnalisis ?? 0}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div className={`${darkMode ? 'bg-gray-700/50' : 'bg-white'} p-3 rounded-lg border ${borderColor}`}>
                                                            <p className={`text-xs ${textSecondary} mb-1`}>Precisión Promedio</p>
                                                            {estadisticasPacientes[paciente.idUsuario]?.cargando ? (
                                                                <p className={`text-xl font-bold ${textClass}`}>...</p>
                                                            ) : (
                                                                <p className={`text-xl font-bold ${textClass}`}>
                                                                    {estadisticasPacientes[paciente.idUsuario]?.precisionPromedio ?? 0}%
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Botones de Acción */}
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); abrirModalAnalisis(paciente); }}
                                                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg font-semibold transition-all flex items-center justify-center space-x-2 text-sm"
                                                        >
                                                            <Activity className="w-4 h-4" />
                                                            <span>Ver Análisis</span>
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); abrirModalEvaluaciones(paciente); }}
                                                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-3 rounded-lg font-semibold transition-all flex items-center justify-center space-x-2 text-sm"
                                                        >
                                                            <FileText className="w-4 h-4" />
                                                            <span>Ver Evaluaciones</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column - Quick Actions */}
                    <div className="space-y-6">
                        <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6`}>
                            <h3 className={`text-xl font-bold ${textClass} mb-4`}>Acciones Rápidas</h3>

                            <button
                                onClick={irABancoFotos}
                                className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white py-4 rounded-xl font-semibold transition-all flex items-center justify-center space-x-3 shadow-lg hover:shadow-xl mb-4"
                            >
                                <Plus className="w-5 h-5" />
                                <span>Agregar Fotos al Banco</span>
                                <ArrowRight className="w-5 h-5" />
                            </button>

                            <div className={`${darkMode ? 'bg-teal-900/20 border-teal-700' : 'bg-teal-50 border-teal-200'} border rounded-xl p-4`}>
                                <h4 className={`font-semibold ${textClass} mb-2`}>💡 Consejos</h4>
                                <ul className={`text-sm ${textSecondary} space-y-2`}>
                                    <li>• Usa fotos familiares significativas</li>
                                    <li>• Agrega mínimo 20 fotos al banco</li>
                                    <li>• Sé específico en las descripciones</li>
                                    <li>• Revisa el progreso regularmente</li>
                                </ul>
                            </div>
                        </div>

                        {/* Progreso General */}
                        <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6`}>
                            <h3 className={`text-xl font-bold ${textClass} mb-4`}>Resumen General</h3>

                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className={`text-sm ${textSecondary}`}>Pacientes Activos</span>
                                        <span className={`text-sm font-semibold ${textClass}`}>
                                            {pacientesConAnalisis}/{pacientes.length}
                                        </span>
                                    </div>
                                    <div className="w-full h-2 bg-gray-300 dark:bg-gray-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-teal-600 to-emerald-600 transition-all"
                                            style={{ width: `${pacientes.length > 0 ? (pacientesConAnalisis / pacientes.length) * 100 : 0}%` }}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className={`text-sm ${textSecondary}`}>Precisión Promedio</span>
                                        <span className={`text-sm font-semibold ${textClass}`}>{promedioGeneralPrecision}%</span>
                                    </div>
                                    <div className="w-full h-2 bg-gray-300 dark:bg-gray-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-blue-600 to-cyan-600 transition-all"
                                            style={{ width: `${promedioGeneralPrecision}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal de Análisis */}
            {modalAnalisis.visible && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={cerrarModalAnalisis}>
                    <div className={`${cardBg} rounded-2xl shadow-2xl border ${borderColor} w-full max-w-4xl max-h-[90vh] overflow-hidden`} onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-6 border-b border-gray-700">
                            <h3 className={`text-2xl font-bold ${textClass}`}>
                                Análisis - {modalAnalisis.paciente?.nombre} {modalAnalisis.paciente?.apellido}
                            </h3>
                            <button onClick={cerrarModalAnalisis} className="p-2 hover:bg-gray-700 rounded-lg transition-all">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        
                        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                            {modalAnalisis.cargando ? (
                                <div className="flex flex-col items-center justify-center py-12">
                                    <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                                    <p className={textSecondary}>Cargando análisis...</p>
                                </div>
                            ) : modalAnalisis.analisis.length === 0 ? (
                                <div className="text-center py-12">
                                    <Activity className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                                    <p className={`text-lg ${textSecondary}`}>No hay análisis disponibles para este paciente</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {modalAnalisis.analisis.map((analisis: any, index: number) => {
                                        const numeroAnalisis = modalAnalisis.analisis.length - index;
                                        const scoreGlobal = analisis.scoreGlobal ?? analisis.ScoreGlobal ?? analisis.score_global ?? 0;
                                        const deterioro = analisis.deterioroDetectado ?? analisis.DeterioroDetectado ?? analisis.deterioro_detectado ?? false;
                                        const fecha = analisis.fechaAnalisis || analisis.FechaAnalisis || analisis.fecha_analisis || 'N/A';
                                        const descripcionReal = analisis.descripcionReal || analisis.DescripcionReal || analisis.descripcion_real || '';
                                        const descripcionDada = analisis.descripcionDada || analisis.DescripcionDada || analisis.descripcion_dada || '';

                                        return (
                                            <div key={analisis.id || analisis.Id || index} className={`${darkMode ? 'bg-gray-700/30' : 'bg-gray-50'} rounded-xl p-6 border ${borderColor}`}>
                                                <div className="flex items-start justify-between mb-4">
                                                    <div className="flex-1">
                                                        <div className="flex items-center space-x-3 mb-2">
                                                            <h4 className={`text-lg font-semibold ${textClass}`}>Análisis #{numeroAnalisis}</h4>
                                                            {deterioro && (
                                                                <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-semibold rounded-full">
                                                                    Deterioro Detectado
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className={`text-sm ${textSecondary}`}>
                                                            <Calendar className="w-4 h-4 inline mr-1" />
                                                            {new Date(fecha).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className={`text-3xl font-bold ${scoreGlobal >= 70 ? 'text-green-500' : scoreGlobal >= 40 ? 'text-yellow-500' : 'text-red-500'}`}>
                                                            {scoreGlobal}%
                                                        </div>
                                                        <p className={`text-xs ${textSecondary}`}>Score Global</p>
                                                    </div>
                                                </div>

                                                <div className="space-y-3">
                                                    {descripcionReal && (
                                                        <div>
                                                            <p className={`text-xs font-semibold ${textSecondary} mb-1`}>Descripción Real</p>
                                                            <p className={`${textClass} text-sm`}>{descripcionReal}</p>
                                                        </div>
                                                    )}
                                                    {descripcionDada && (
                                                        <div>
                                                            <p className={`text-xs font-semibold ${textSecondary} mb-1`}>Descripción del Paciente</p>
                                                            <p className={`${textClass} text-sm`}>{descripcionDada}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Evaluaciones */}
            {modalEvaluaciones.visible && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={cerrarModalEvaluaciones}>
                    <div className={`${cardBg} rounded-2xl shadow-2xl border ${borderColor} w-full max-w-4xl max-h-[90vh] overflow-hidden`} onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-6 border-b border-gray-700">
                            <h3 className={`text-2xl font-bold ${textClass}`}>
                                Evaluaciones - {modalEvaluaciones.paciente?.nombre} {modalEvaluaciones.paciente?.apellido}
                            </h3>
                            <button onClick={cerrarModalEvaluaciones} className="p-2 hover:bg-gray-700 rounded-lg transition-all">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        
                        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                            {modalEvaluaciones.cargando ? (
                                <div className="flex flex-col items-center justify-center py-12">
                                    <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                                    <p className={textSecondary}>Cargando evaluaciones...</p>
                                </div>
                            ) : modalEvaluaciones.evaluaciones.length === 0 ? (
                                <div className="text-center py-12">
                                    <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                                    <p className={`text-lg ${textSecondary}`}>No hay evaluaciones disponibles para este paciente</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {modalEvaluaciones.evaluaciones.map((evaluacion: any, index: number) => {
                                        const numeroEvaluacion = modalEvaluaciones.evaluaciones.length - index;
                                        const scorePromedio = evaluacion.scoreGlobalPromedio ?? evaluacion.ScoreGlobalPromedio ?? evaluacion.score_global_promedio ?? 0;
                                        const deterioro = evaluacion.deterioroDetectado ?? evaluacion.DeterioroDetectado ?? evaluacion.deterioro_detectado ?? false;
                                        const fecha = evaluacion.fechaEvaluacion || evaluacion.FechaEvaluacion || evaluacion.fecha_evaluacion || 'N/A';
                                        const observaciones = evaluacion.observacionesGenerales || evaluacion.ObservacionesGenerales || evaluacion.observaciones_generales || '';

                                        return (
                                            <div key={evaluacion.id || evaluacion.Id || index} className={`${darkMode ? 'bg-gray-700/30' : 'bg-gray-50'} rounded-xl p-6 border ${borderColor}`}>
                                                <div className="flex items-start justify-between mb-4">
                                                    <div className="flex-1">
                                                        <div className="flex items-center space-x-3 mb-2">
                                                            <h4 className={`text-lg font-semibold ${textClass}`}>Evaluación #{numeroEvaluacion}</h4>
                                                            {deterioro && (
                                                                <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-semibold rounded-full">
                                                                    Deterioro Detectado
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className={`text-sm ${textSecondary}`}>
                                                            <Calendar className="w-4 h-4 inline mr-1" />
                                                            {new Date(fecha).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className={`text-3xl font-bold ${scorePromedio >= 70 ? 'text-green-500' : scorePromedio >= 40 ? 'text-yellow-500' : 'text-red-500'}`}>
                                                            {scorePromedio}%
                                                        </div>
                                                        <p className={`text-xs ${textSecondary}`}>Promedio</p>
                                                    </div>
                                                </div>

                                                {observaciones && (
                                                    <div>
                                                        <p className={`text-xs font-semibold ${textSecondary} mb-1`}>Observaciones</p>
                                                        <p className={`${textClass} text-sm`}>{observaciones}</p>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
