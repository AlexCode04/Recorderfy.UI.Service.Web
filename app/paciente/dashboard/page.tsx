"use client";

import React, { useState } from 'react';
import { Heart, LogOut, Moon, Sun, Play, ArrowRight, Trophy, Clock, Image as ImageIcon, UserPlus, Search, X, CheckCircle, AlertCircle, FileText, Activity, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface FotoBanco {
  id: string;
  imagenUrl: string;
  descripcionReal: string;
  pacienteId: string;
  cuidadorId: string;
}

interface PreguntaEjercicio {
  idPicture: string;
  imagenUrl: string;
  descripcionReal: string;
  pacienteRespuesta: string;
}

interface Formulario {
  idPaciente: string;
  idCuidador: string;
  preguntas: PreguntaEjercicio[];
  fechaRealizacion: string;
  puntaje?: number;
}

interface Analisis {
  id: string;
  Id?: string;
  pacienteId: string;
  imagenId?: string;
  descripcionReal: string;
  DescripcionReal?: string;
  descripcionDada: string;
  DescripcionDada?: string;
  DescripcionPaciente?: string;
  scoreGlobal: number;
  ScoreGlobal?: number;
  score_global?: number;
  categoriaDetectada?: string;
  deterioroDetectado: boolean;
  DeterioroDetectado?: boolean;
  deterioro_detectado?: boolean;
  fechaAnalisis: string;
  FechaAnalisis?: string;
  fecha_analisis?: string;
  observaciones?: string;
  Observaciones?: string;
  nivelCambio?: string;
  NivelCambio?: string;
  nivel_cambio?: string;
  diferenciaScore?: number;
  DiferenciaScore?: number;
  diferencia_score?: number;
  esLineaBase?: boolean;
  EsLineaBase?: boolean;
  es_linea_base?: boolean;
  scoreSemantico?: number;
  ScoreSemantico?: number;
  score_semantico?: number;
  scoreObjetos?: number;
  ScoreObjetos?: number;
  score_objetos?: number;
  scoreAcciones?: number;
  ScoreAcciones?: number;
  score_acciones?: number;
  coherenciaLinguistica?: number;
  CoherenciaLinguistica?: number;
  coherencia_linguistica?: number;
  falsosObjetos?: number;
  FalsosObjetos?: number;
  falsos_objetos?: number;
}

interface Evaluacion {
  id: string;
  pacienteId: string;
  fechaEvaluacion: string;
  scoreGlobalPromedio: number;
  categoriasPredominantes?: string[];
  deterioroDetectado: boolean;
  observacionesGenerales?: string;
  analisisIndividuales?: any[];
}

export default function PacienteDashboard() {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const [ejercicioActivo, setEjercicioActivo] = useState(false);
  const [preguntaActual, setPreguntaActual] = useState(0);
  const [formulario, setFormulario] = useState<Formulario | null>(null);
  const [respuestaActual, setRespuestaActual] = useState('');
  const [ejercicioCompletado, setEjercicioCompletado] = useState(false);
  
  // Estado para información del usuario
  const [userInfo, setUserInfo] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    documento: '',
    foto: ''
  });
  
  // Estados para el modal de agregar médico/cuidador
  const [modalAgregarAbierto, setModalAgregarAbierto] = useState(false);
  const [tipoUsuarioBuscar, setTipoUsuarioBuscar] = useState<'medico' | 'cuidador'>('medico');
  const [nroDocumentoBuscar, setNroDocumentoBuscar] = useState('');
  const [usuarioEncontrado, setUsuarioEncontrado] = useState<any>(null);
  const [buscando, setBuscando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensajeBusqueda, setMensajeBusqueda] = useState({ tipo: '', texto: '' });

  // Estados para modales de análisis y evaluaciones
  const [modalMisAnalisis, setModalMisAnalisis] = useState<{
    visible: boolean;
    analisis: Analisis[];
    cargando: boolean;
  }>({ visible: false, analisis: [], cargando: false });

  const [modalMisEvaluaciones, setModalMisEvaluaciones] = useState<{
    visible: boolean;
    evaluaciones: Evaluacion[];
    cargando: boolean;
  }>({ visible: false, evaluaciones: [], cargando: false });

  React.useEffect(() => {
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
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', newMode.toString());
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    router.push('/login');
  };

  const iniciarEjercicio = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';
      const token = localStorage.getItem('token') || '';
      const usuarioId = localStorage.getItem('userId') || '3fa85f64-5717-4562-b3fc-2c963f66afa6';
      
      // Obtener información del paciente para conseguir el idCuidador correcto
      let pacienteId = usuarioId;
      let cuidadorId = localStorage.getItem('cuidadorId') || '';
      
      // Si no tenemos el cuidadorId guardado, intentamos obtenerlo del backend
      if (!cuidadorId) {
        try {
          const responsePaciente = await fetch(`${baseUrl}/pacientes/${usuarioId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          if (responsePaciente.ok) {
            const resultadoPaciente = await responsePaciente.json();
            const pacienteData = resultadoPaciente.data || resultadoPaciente;
            cuidadorId = pacienteData.IdCuidador || pacienteData.idCuidador || '';
            
            // Guardar para uso futuro
            if (cuidadorId) {
              localStorage.setItem('cuidadorId', cuidadorId);
            }
          }
        } catch (err) {
          console.error('Error al obtener datos del paciente:', err);
        }
      }
      
      // Si aún no tenemos cuidadorId, usar el userId como fallback
      if (!cuidadorId) {
        console.warn('No se encontró cuidadorId, usando userId como fallback');
        cuidadorId = usuarioId;
      }
      
      // Cargar fotos del banco desde el backend
      const response = await fetch(`${baseUrl}/fotos/user/${cuidadorId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      let fotosDisponibles: FotoBanco[] = [];

      if (response.ok) {
        const resultado = await response.json();
        
        // Verificar que la respuesta tiene la estructura esperada: { success, data, timestamp }
        if (resultado.success && Array.isArray(resultado.data)) {
          fotosDisponibles = resultado.data.map((foto: any) => ({
            id: foto.Id,
            imagenUrl: foto.AccessUrl,
            descripcionReal: foto.Descripcion,
            pacienteId: pacienteId,
            cuidadorId: cuidadorId
          }));
        } else {
          console.log('Estructura de respuesta no válida');
        }
      } else {
        console.log('No se pudieron cargar fotos del backend, usando datos de ejemplo');
      }

      // Si no hay fotos del backend, usar fotos de ejemplo
      if (fotosDisponibles.length === 0) {
        fotosDisponibles = [
          { id: '1', imagenUrl: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=400', descripcionReal: 'María y yo en nuestra boda hace 40 años en la iglesia del pueblo', pacienteId, cuidadorId },
          { id: '2', imagenUrl: 'https://images.unsplash.com/photo-1542042161784-26ab9e041e89?w=400', descripcionReal: 'Nuestra casa azul donde vivimos 30 años en la calle principal', pacienteId, cuidadorId },
          { id: '3', imagenUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400', descripcionReal: 'Mi hijo Carlos graduándose de la universidad en 1995', pacienteId, cuidadorId },
          { id: '4', imagenUrl: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400', descripcionReal: 'El parque donde solíamos pasear todos los domingos por la tarde', pacienteId, cuidadorId },
          { id: '5', imagenUrl: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400', descripcionReal: 'La fiesta de cumpleaños número 60 de María en el jardín', pacienteId, cuidadorId },
          { id: '6', imagenUrl: 'https://images.unsplash.com/photo-1618826411640-d6df44dd3f7a?w=400', descripcionReal: 'Nuestro perro Max que tuvimos por 12 años', pacienteId, cuidadorId },
          { id: '7', imagenUrl: 'https://images.unsplash.com/photo-1567653218461-4b3e14edb838?w=400', descripcionReal: 'Vacaciones en la playa con toda la familia en verano de 2005', pacienteId, cuidadorId },
          { id: '8', imagenUrl: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=400', descripcionReal: 'Mi padre en su taller de carpintería donde trabajó toda su vida', pacienteId, cuidadorId },
          { id: '9', imagenUrl: 'https://images.unsplash.com/photo-1503235930437-8c6293ba41f5?w=400', descripcionReal: 'El auto rojo que compré cuando me jubilé en 2010', pacienteId, cuidadorId },
          { id: '10', imagenUrl: 'https://images.unsplash.com/photo-1551887373-6edba91ac599?w=400', descripcionReal: 'La primera navidad de nuestra nieta Ana en nuestra casa', pacienteId, cuidadorId },
        ];
      }

      // Mezclar y seleccionar 10 fotos aleatorias
      const fotosAleatorias = fotosDisponibles
        .sort(() => Math.random() - 0.5)
        .slice(0, Math.min(10, fotosDisponibles.length));

      if (fotosAleatorias.length === 0) {
        alert('No hay fotos en el banco. El cuidador debe agregar fotos primero.');
        return;
      }

      const nuevoFormulario: Formulario = {
        idPaciente: pacienteId,
        idCuidador: cuidadorId,
        preguntas: fotosAleatorias.map(foto => ({
          idPicture: foto.id,
          imagenUrl: foto.imagenUrl,
          descripcionReal: foto.descripcionReal,
          pacienteRespuesta: ''
        })),
        fechaRealizacion: new Date().toISOString()
      };

      setFormulario(nuevoFormulario);
      setEjercicioActivo(true);
      setPreguntaActual(0);
      setRespuestaActual('');
      setEjercicioCompletado(false);
    } catch (error) {
      console.error('Error al cargar ejercicio:', error);
      alert('Error al cargar el ejercicio. Intenta de nuevo.');
    }
  };

  const siguientePregunta = () => {
    if (!formulario) return;

    // Guardar respuesta actual
    const nuevasPreguntas = [...formulario.preguntas];
    nuevasPreguntas[preguntaActual].pacienteRespuesta = respuestaActual;

    setFormulario({
      ...formulario,
      preguntas: nuevasPreguntas
    });

    // Si es la última pregunta, finalizar
    if (preguntaActual === formulario.preguntas.length - 1) {
      finalizarEjercicio(nuevasPreguntas);
    } else {
      setPreguntaActual(preguntaActual + 1);
      setRespuestaActual('');
    }
  };

  const finalizarEjercicio = async (preguntas: PreguntaEjercicio[]) => {
    if (!formulario) return;

    // Calcular puntaje básico (en producción, esto se haría en el backend)
    let puntajeTotal = 0;
    preguntas.forEach(pregunta => {
      // Comparación simple: si la respuesta contiene palabras clave de la descripción
      const palabrasClave = pregunta.descripcionReal.toLowerCase().split(' ');
      const respuesta = pregunta.pacienteRespuesta.toLowerCase();
      const coincidencias = palabrasClave.filter(palabra => 
        palabra.length > 3 && respuesta.includes(palabra)
      );
      const porcentaje = (coincidencias.length / palabrasClave.length) * 100;
      puntajeTotal += porcentaje;
    });

    const puntajeFinal = Math.round(puntajeTotal / preguntas.length);

    const formularioCompleto: Formulario = {
      ...formulario,
      preguntas,
      puntaje: puntajeFinal
    };

    // Enviar el formulario al backend para análisis cognitivo
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';
      const token = localStorage.getItem('token') || '';
      
      console.log('Enviando formulario completado al backend:', formularioCompleto);
      
      const response = await fetch(`${baseUrl}/analisis/evaluacion-completa`, {
        method: 'POST',
        headers: {
          'Accept': '*/*',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          idPaciente: formularioCompleto.idPaciente,
          idCuidador: formularioCompleto.idCuidador,
          preguntas: formularioCompleto.preguntas,
          fechaRealizacion: formularioCompleto.fechaRealizacion
        })
      });

      if (response.ok) {
        const resultado = await response.json();
        console.log('Análisis enviado exitosamente:', resultado);
      } else {
        const errorText = await response.text();
        console.error('Error al enviar análisis:', errorText);
        // No bloqueamos la UI, solo logueamos el error
      }
    } catch (error) {
      console.error('Error al conectar con el servidor de análisis:', error);
      // No bloqueamos la UI, el usuario puede ver su puntaje local
    }

    setFormulario(formularioCompleto);
    setEjercicioCompletado(true);
  };

  const volverAlInicio = () => {
    setEjercicioActivo(false);
    setEjercicioCompletado(false);
    setFormulario(null);
    setPreguntaActual(0);
    setRespuestaActual('');
  };

  // Funciones para agregar médico/cuidador
  const abrirModalAgregar = (tipo: 'medico' | 'cuidador') => {
    setTipoUsuarioBuscar(tipo);
    setModalAgregarAbierto(true);
    setNroDocumentoBuscar('');
    setUsuarioEncontrado(null);
    setMensajeBusqueda({ tipo: '', texto: '' });
  };

  const cerrarModalAgregar = () => {
    setModalAgregarAbierto(false);
    setNroDocumentoBuscar('');
    setUsuarioEncontrado(null);
    setMensajeBusqueda({ tipo: '', texto: '' });
  };

  const buscarUsuario = async () => {
    if (!nroDocumentoBuscar.trim()) {
      setMensajeBusqueda({ tipo: 'error', texto: 'Por favor ingresa un número de documento' });
      return;
    }

    setBuscando(true);
    setMensajeBusqueda({ tipo: '', texto: '' });
    setUsuarioEncontrado(null);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';
      // Médico = 1, Cuidador/Familiar = 3
      const idRol = tipoUsuarioBuscar === 'medico' ? 1 : 3;
      
      const response = await fetch(`${baseUrl}/auth/search/${nroDocumentoBuscar}/${idRol}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      if (response.ok) {
        const resultado = await response.json();
        
        // La respuesta tiene estructura: { success, data, timestamp }
        // Las propiedades vienen en PascalCase (IdUsuario, Nombre, etc.)
        if (resultado.success && resultado.data) {
          setUsuarioEncontrado(resultado.data);
          setMensajeBusqueda({ 
            tipo: 'success', 
            texto: `${tipoUsuarioBuscar === 'medico' ? 'Médico' : 'Cuidador'} encontrado` 
          });
        } else {
          setMensajeBusqueda({ 
            tipo: 'error', 
            texto: `No se encontró ningún ${tipoUsuarioBuscar} con ese número de documento` 
          });
        }
      } else {
        setMensajeBusqueda({ 
          tipo: 'error', 
          texto: `No se encontró ningún ${tipoUsuarioBuscar} con ese número de documento` 
        });
      }
    } catch (error) {
      console.error('Error al buscar usuario:', error);
      setMensajeBusqueda({ tipo: 'error', texto: 'Error al buscar. Intenta de nuevo.' });
    } finally {
      setBuscando(false);
    }
  };

  // Funciones para ver mis análisis y evaluaciones
  const verMisAnalisis = async () => {
    setModalMisAnalisis({ visible: true, analisis: [], cargando: true });
    
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';
      const pacienteId = localStorage.getItem('userId');
      
      if (!pacienteId) {
        console.error('No se encontró ID del paciente');
        setModalMisAnalisis({ visible: true, analisis: [], cargando: false });
        return;
      }

      const resp = await fetch(`${baseUrl}/analisis/paciente/${pacienteId}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` }
      });
      
      if (!resp.ok) {
        throw new Error('Error al obtener análisis');
      }

      const data = await resp.json();
      console.log('Mis análisis:', data);
      
      const analisis = data.data || data || [];
      
      setModalMisAnalisis({ 
        visible: true, 
        analisis: Array.isArray(analisis) ? analisis : [], 
        cargando: false 
      });
    } catch (err) {
      console.error('Error al obtener mis análisis:', err);
      setModalMisAnalisis({ visible: true, analisis: [], cargando: false });
    }
  };

  const verMisEvaluaciones = async () => {
    setModalMisEvaluaciones({ visible: true, evaluaciones: [], cargando: true });
    
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';
      const pacienteId = localStorage.getItem('userId');
      
      if (!pacienteId) {
        console.error('No se encontró ID del paciente');
        setModalMisEvaluaciones({ visible: true, evaluaciones: [], cargando: false });
        return;
      }

      const resp = await fetch(`${baseUrl}/analisis/evaluacion-completa/paciente/${pacienteId}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` }
      });
      
      if (!resp.ok) {
        throw new Error('Error al obtener evaluaciones');
      }

      const data = await resp.json();
      console.log('Mis evaluaciones:', data);
      
      const evaluaciones = data.data || data || [];
      
      setModalMisEvaluaciones({ 
        visible: true, 
        evaluaciones: Array.isArray(evaluaciones) ? evaluaciones : [], 
        cargando: false 
      });
    } catch (err) {
      console.error('Error al obtener mis evaluaciones:', err);
      setModalMisEvaluaciones({ visible: true, evaluaciones: [], cargando: false });
    }
  };

  const cerrarModales = () => {
    setModalMisAnalisis({ visible: false, analisis: [], cargando: false });
    setModalMisEvaluaciones({ visible: false, evaluaciones: [], cargando: false });
  };

  const agregarRelacion = async () => {
    if (!usuarioEncontrado) return;

    setGuardando(true);
    setMensajeBusqueda({ tipo: '', texto: '' });

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';
      const pacienteId = localStorage.getItem('userId') || '3fa85f64-5717-4562-b3fc-2c963f66afa6';
      
      // Obtener datos actuales del paciente
      const responsePaciente = await fetch(`${baseUrl}/pacientes/${pacienteId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });
      
      if (!responsePaciente.ok) {
        setMensajeBusqueda({ tipo: 'error', texto: 'No se pudo obtener información del paciente' });
        setGuardando(false);
        return;
      }

      const resultadoPaciente = await responsePaciente.json();
      console.log('Respuesta completa del paciente:', resultadoPaciente);
      
      // La respuesta viene con estructura { success, data, ... }
      const pacienteData = resultadoPaciente.data || resultadoPaciente;
      console.log('Datos del paciente:', pacienteData);

      // Preparar payload manteniendo todos los campos existentes
      // y actualizando solo el idMedico o idCuidador según corresponda
      const payload = {
        nombre: pacienteData.Nombre || pacienteData.nombre,
        apellido: pacienteData.Apellido || pacienteData.apellido,
        nroDocumento: pacienteData.NroDocumento || pacienteData.nroDocumento,
        email: pacienteData.Email || pacienteData.email,
        password: pacienteData.password || localStorage.getItem('userPassword') || 'TempPassword123!',
        idTipoDocumento: pacienteData.TipoDocumento?.IdTipoDocumento || pacienteData.IdTipoDocumento || pacienteData.idTipoDocumento || 1,
        idRol: pacienteData.Rol?.IdRol || pacienteData.IdRol || pacienteData.idRol || 2,
        telefono: pacienteData.Telefono || pacienteData.telefono || '',
        genero: pacienteData.Genero || pacienteData.genero || '',
        fechaNacimiento: pacienteData.FechaNacimiento || pacienteData.fechaNacimiento || '',
        diagnosticoInicial: pacienteData.DiagnosticoInicial || pacienteData.diagnosticoInicial || '',
        fechaIngreso: pacienteData.FechaIngreso || pacienteData.fechaIngreso || new Date().toISOString().split('T')[0],
        observacionesClinicas: pacienteData.ObservacionesClinicas || pacienteData.observacionesClinicas || '',
        fotoReferencia: pacienteData.FotoReferencia || pacienteData.fotoReferencia || '',
        // Mantener el médico existente si estamos agregando cuidador, y viceversa
        idMedico: tipoUsuarioBuscar === 'medico' 
          ? usuarioEncontrado.IdUsuario 
          : (pacienteData.IdMedico || pacienteData.idMedico || null),
        idCuidador: tipoUsuarioBuscar === 'cuidador' 
          ? usuarioEncontrado.IdUsuario 
          : (pacienteData.IdCuidador || pacienteData.idCuidador || null)
      };

      console.log('Payload a enviar:', payload);

      const response = await fetch(`${baseUrl}/pacientes/${pacienteId}`, {
        method: 'PUT',
        headers: {
          'Accept': '*/*',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setMensajeBusqueda({ 
          tipo: 'success', 
          texto: `${tipoUsuarioBuscar === 'medico' ? 'Médico' : 'Cuidador'} agregado exitosamente` 
        });
        
        // Guardar en localStorage para uso futuro
        if (tipoUsuarioBuscar === 'medico') {
          localStorage.setItem('medicoId', usuarioEncontrado.IdUsuario);
        } else {
          localStorage.setItem('cuidadorId', usuarioEncontrado.IdUsuario);
        }

        setTimeout(() => {
          cerrarModalAgregar();
        }, 2000);
      } else {
        const error = await response.text();
        console.error('Error del servidor:', error);
        setMensajeBusqueda({ tipo: 'error', texto: `Error al agregar: ${error}` });
      }
    } catch (error) {
      console.error('Error al agregar relación:', error);
      setMensajeBusqueda({ tipo: 'error', texto: 'Error de conexión con el servidor' });
    } finally {
      setGuardando(false);
    }
  };

  const bgClass = darkMode
    ? 'bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900'
    : 'bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50';
  const textClass = darkMode ? 'text-white' : 'text-gray-900';
  const textSecondary = darkMode ? 'text-gray-400' : 'text-gray-600';
  const cardBg = darkMode ? 'bg-gray-800/90' : 'bg-white/90';
  const borderColor = darkMode ? 'border-gray-700' : 'border-gray-200';

  // Vista de resultado
  if (ejercicioCompletado && formulario) {
    return (
      <div className={`min-h-screen ${bgClass} transition-all duration-500 flex items-center justify-center p-6`}>
        <div className={`${cardBg} backdrop-blur-xl rounded-3xl shadow-2xl border ${borderColor} p-8 max-w-2xl w-full`}>
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
              <Trophy className="w-10 h-10 text-white" />
            </div>
            
            <h2 className={`text-3xl font-bold ${textClass} mb-3`}>
              ¡Gracias por Completar el Ejercicio!
            </h2>
            
            <p className={`text-lg ${textSecondary} mb-6`}>
              Tu esfuerzo es muy valioso para nosotros
            </p>

            <div className={`${darkMode ? 'bg-blue-900/20' : 'bg-blue-50'} rounded-2xl p-6 mb-8`}>
              <p className={`text-base ${textClass} leading-relaxed`}>
                Tu médico revisará tus respuestas y te brindará retroalimentación personalizada en tu próxima consulta. 
                Cada ejercicio que completas nos ayuda a entender mejor tu progreso.
              </p>
            </div>

            <div className={`${darkMode ? 'bg-green-900/20' : 'bg-green-50'} rounded-2xl p-6 mb-8`}>
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Heart className="w-5 h-5 text-green-600" />
                <p className={`text-lg font-semibold ${textClass}`}>¡Excelente trabajo!</p>
              </div>
              <p className={`text-sm ${textSecondary}`}>
                Recuerda que la práctica constante es clave para mantener tu mente activa.
              </p>
            </div>

            <button
              onClick={volverAlInicio}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white py-4 rounded-xl font-semibold transition-all"
            >
              Volver al Inicio
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Vista de ejercicio activo
  if (ejercicioActivo && formulario) {
    const pregunta = formulario.preguntas[preguntaActual];
    const progreso = ((preguntaActual + 1) / formulario.preguntas.length) * 100;

    return (
      <div className={`min-h-screen ${bgClass} transition-all duration-500`}>
        {/* Header con progreso */}
        <div className={`${cardBg} backdrop-blur-xl border-b ${borderColor} sticky top-0 z-50`}>
          <div className="max-w-4xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className={`text-lg font-bold ${textClass}`}>Ejercicio de Memoria</h1>
                  <p className={`text-xs ${textSecondary}`}>Pregunta {preguntaActual + 1} de {formulario.preguntas.length}</p>
                </div>
              </div>
              <button
                onClick={toggleDarkMode}
                className={`p-2 rounded-lg transition-all ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
            
            {/* Barra de progreso */}
            <div className={`w-full h-2 ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full overflow-hidden`}>
              <div 
                className="h-full bg-gradient-to-r from-blue-600 to-cyan-600 transition-all duration-500"
                style={{ width: `${progreso}%` }}
              />
            </div>
          </div>
        </div>

        {/* Pregunta */}
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className={`${cardBg} backdrop-blur-xl rounded-3xl shadow-2xl border ${borderColor} overflow-hidden`}>
            {/* Imagen */}
            <div className="relative h-96">
              <img
                src={pregunta.imagenUrl}
                alt={`Pregunta ${preguntaActual + 1}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 right-4 bg-black/70 text-white px-4 py-2 rounded-lg text-sm font-semibold">
                {preguntaActual + 1} / {formulario.preguntas.length}
              </div>
            </div>

            {/* Formulario de respuesta */}
            <div className="p-8">
              <h3 className={`text-2xl font-bold ${textClass} mb-4`}>
                ¿Qué ves en esta foto?
              </h3>
              <p className={`${textSecondary} mb-6`}>
                Describe con el mayor detalle posible lo que recuerdas sobre esta imagen.
              </p>

              <textarea
                value={respuestaActual}
                onChange={(e) => setRespuestaActual(e.target.value)}
                rows={6}
                placeholder="Escribe aquí lo que recuerdas: quiénes aparecen, dónde fue tomada, cuándo, qué estaban haciendo..."
                className={`w-full px-4 py-3 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none mb-4`}
              />

              <p className={`text-sm ${textSecondary} mb-6`}>
                {respuestaActual.length} caracteres
              </p>

              <button
                onClick={siguientePregunta}
                disabled={!respuestaActual.trim()}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed text-white py-4 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2"
              >
                <span>{preguntaActual === formulario.preguntas.length - 1 ? 'Finalizar Ejercicio' : 'Siguiente Pregunta'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Vista inicial
  return (
    <div className={`min-h-screen ${bgClass} transition-all duration-500`}>
      {/* Header */}
      <div className={`${cardBg} backdrop-blur-xl border-b ${borderColor} sticky top-0 z-50`}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className={`text-2xl font-bold ${textClass}`}>Recorderfy</h1>
                <p className={`text-sm ${textSecondary}`}>Ejercicios de Memoria</p>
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
                onClick={handleLogout}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${darkMode ? 'bg-red-900/30 hover:bg-red-900/50 text-red-400' : 'bg-red-100 hover:bg-red-200 text-red-700'}`}
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm font-medium">Salir</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Información del Usuario */}
        <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-8 mb-8 animate-slide-down`}>
          <div className="flex items-start space-x-6">
            {/* Foto de perfil */}
            <div className="flex-shrink-0">
              {userInfo.foto ? (
                <img 
                  src={userInfo.foto} 
                  alt="Foto de perfil" 
                  className="w-24 h-24 rounded-2xl object-cover shadow-lg border-4 border-blue-500/30"
                />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center shadow-lg">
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
                <span className="px-4 py-1 rounded-full bg-blue-500/20 text-blue-400 text-sm font-semibold">
                  Paciente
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

        <div className="text-center mb-12">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
            <ImageIcon className="w-10 h-10 text-white" />
          </div>
          <h2 className={`text-4xl font-bold ${textClass} mb-4`}>
            Ejercicio de Memoria
          </h2>
          <p className={`text-xl ${textSecondary} max-w-2xl mx-auto`}>
            Presiona el botón para comenzar un ejercicio con 10 fotos aleatorias de tu banco personal
          </p>
        </div>

        {/* Instrucciones */}
        <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6 mb-8`}>
          <h3 className={`text-xl font-bold ${textClass} mb-4 flex items-center`}>
            <Clock className="w-6 h-6 mr-2 text-blue-600" />
            ¿Cómo funciona?
          </h3>
          <ul className={`space-y-3 ${textSecondary}`}>
            <li className="flex items-start">
              <div className="w-2 h-2 mt-2 mr-3 bg-blue-600 rounded-full flex-shrink-0"></div>
              <span>Se seleccionarán 10 fotos aleatorias de tu banco personal</span>
            </li>
            <li className="flex items-start">
              <div className="w-2 h-2 mt-2 mr-3 bg-blue-600 rounded-full flex-shrink-0"></div>
              <span>Para cada foto, describe lo que ves y lo que recuerdas</span>
            </li>
            <li className="flex items-start">
              <div className="w-2 h-2 mt-2 mr-3 bg-blue-600 rounded-full flex-shrink-0"></div>
              <span>Trata de recordar detalles: personas, lugares, fechas, eventos</span>
            </li>
            <li className="flex items-start">
              <div className="w-2 h-2 mt-2 mr-3 bg-blue-600 rounded-full flex-shrink-0"></div>
              <span>Al finalizar verás tu puntuación basada en tus respuestas</span>
            </li>
          </ul>
        </div>

        {/* Botones de acción */}
        <div className="space-y-4 mb-8">
          {/* Botón Ver Mis Análisis */}
          {/* <button
            onClick={verMisAnalisis}
            className={`w-full ${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6 transition-all hover:scale-[1.02] hover:shadow-2xl group`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className={`text-lg font-bold ${textClass}`}>Mis Análisis Cognitivos</h3>
                  <p className={`text-sm ${textSecondary}`}>Ver el historial de tus evaluaciones cognitivas</p>
                </div>
              </div>
              <ArrowRight className={`w-6 h-6 ${textSecondary} group-hover:translate-x-1 transition-transform`} />
            </div>
          </button> */}

          {/* Botón Ver Mis Evaluaciones */}
          <button
            onClick={verMisEvaluaciones}
            className={`w-full ${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6 transition-all hover:scale-[1.02] hover:shadow-2xl group`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className={`text-lg font-bold ${textClass}`}>Mis Evaluaciones Completas</h3>
                  <p className={`text-sm ${textSecondary}`}>Revisa tu progreso y evolución en el tiempo</p>
                </div>
              </div>
              <ArrowRight className={`w-6 h-6 ${textSecondary} group-hover:translate-x-1 transition-transform`} />
            </div>
          </button>

          {/* Botón Agregar Médico/Cuidador */}
          <button
            onClick={() => abrirModalAgregar('medico')}
            className={`w-full ${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6 transition-all hover:scale-[1.02] hover:shadow-2xl group`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <UserPlus className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className={`text-lg font-bold ${textClass}`}>Agregar Médico o Cuidador</h3>
                  <p className={`text-sm ${textSecondary}`}>Asociar profesionales de salud a tu perfil</p>
                </div>
              </div>
              <ArrowRight className={`w-6 h-6 ${textSecondary} group-hover:translate-x-1 transition-transform`} />
            </div>
          </button>
        </div>

        {/* Botón Iniciar */}
        <button
          onClick={iniciarEjercicio}
          className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white py-6 rounded-2xl font-bold text-lg transition-all flex items-center justify-center space-x-3 shadow-xl hover:shadow-2xl"
        >
          <Play className="w-6 h-6" />
          <span>Iniciar Ejercicio de Memoria</span>
        </button>
      </div>

      {/* Modal para agregar médico/cuidador */}
      {modalAgregarAbierto && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className={`${cardBg} backdrop-blur-xl rounded-3xl shadow-2xl border ${borderColor} w-full max-w-md animate-scale-in`}>
            {/* Header del modal */}
            <div className="relative p-6 border-b border-gray-700/50">
              <button
                onClick={cerrarModalAgregar}
                className={`absolute top-4 right-4 p-2 rounded-lg transition-all ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 rounded-xl ${tipoUsuarioBuscar === 'medico' ? 'bg-gradient-to-br from-blue-600 to-cyan-600' : 'bg-gradient-to-br from-teal-600 to-emerald-600'} flex items-center justify-center`}>
                  <UserPlus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className={`text-xl font-bold ${textClass}`}>
                    Agregar {tipoUsuarioBuscar === 'medico' ? 'Médico' : 'Cuidador'}
                  </h3>
                  <p className={`text-sm ${textSecondary}`}>
                    Buscar por número de documento
                  </p>
                </div>
              </div>
            </div>

            {/* Contenido del modal */}
            <div className="p-6 space-y-4">
              {/* Select de tipo de usuario */}
              <div>
                <label className={`block text-sm font-medium ${textClass} mb-2`}>
                  Tipo de usuario
                </label>
                <select
                  value={tipoUsuarioBuscar}
                  onChange={(e) => setTipoUsuarioBuscar(e.target.value as 'medico' | 'cuidador')}
                  className={`w-full px-4 py-3 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  disabled={buscando || guardando}
                >
                  <option value="medico">Médico</option>
                  <option value="cuidador">Cuidador</option>
                </select>
              </div>

              {/* Input de búsqueda */}
              <div>
                <label className={`block text-sm font-medium ${textClass} mb-2`}>
                  Número de documento
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={nroDocumentoBuscar}
                    onChange={(e) => setNroDocumentoBuscar(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && buscarUsuario()}
                    placeholder="Ej: 12345678"
                    className={`flex-1 px-4 py-3 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    disabled={buscando || guardando}
                  />
                  <button
                    onClick={buscarUsuario}
                    disabled={buscando || guardando || !nroDocumentoBuscar.trim()}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed text-white rounded-xl font-semibold transition-all flex items-center space-x-2"
                  >
                    {buscando ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <Search className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Mensajes */}
              {mensajeBusqueda.texto && (
                <div className={`p-4 rounded-xl flex items-center space-x-3 ${
                  mensajeBusqueda.tipo === 'success'
                    ? darkMode ? 'bg-green-900/30 border border-green-700' : 'bg-green-50 border border-green-200'
                    : darkMode ? 'bg-red-900/30 border border-red-700' : 'bg-red-50 border border-red-200'
                }`}>
                  {mensajeBusqueda.tipo === 'success' ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-500" />
                  )}
                  <p className={`text-sm ${mensajeBusqueda.tipo === 'success' ? 'text-green-700' : 'text-red-700'}`}>
                    {mensajeBusqueda.texto}
                  </p>
                </div>
              )}

              {/* Información del usuario encontrado */}
              {usuarioEncontrado && (
                <div className={`${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'} rounded-xl p-4 space-y-2`}>
                  <h4 className={`font-semibold ${textClass}`}>Usuario encontrado:</h4>
                  <div className={`text-sm ${textSecondary} space-y-1`}>
                    <p><span className="font-medium">Nombre:</span> {usuarioEncontrado.Nombre} {usuarioEncontrado.Apellido}</p>
                    <p><span className="font-medium">Documento:</span> {usuarioEncontrado.NroDocumento}</p>
                    <p><span className="font-medium">Email:</span> {usuarioEncontrado.Email}</p>
                    {tipoUsuarioBuscar === 'medico' && usuarioEncontrado.Especialidad && (
                      <p><span className="font-medium">Especialidad:</span> {usuarioEncontrado.Especialidad}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Botones de acción */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={cerrarModalAgregar}
                  disabled={guardando}
                  className={`flex-1 py-3 rounded-xl font-semibold transition-all ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} ${textClass}`}
                >
                  Cancelar
                </button>
                <button
                  onClick={agregarRelacion}
                  disabled={!usuarioEncontrado || guardando}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed text-white py-3 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2"
                >
                  {guardando ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Guardando...</span>
                    </>
                  ) : (
                    <span>Agregar</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Mis Análisis */}
      {modalMisAnalisis.visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={cerrarModales}>
          <div 
            className={`${cardBg} rounded-2xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header del modal */}
            <div className={`flex items-center justify-between p-6 border-b ${borderColor}`}>
              <div>
                <h2 className={`text-2xl font-bold ${textClass}`}>Mis Análisis Cognitivos</h2>
                <p className={`text-sm ${textSecondary} mt-1`}>Historial de evaluaciones de memoria</p>
              </div>
              <button
                onClick={cerrarModales}
                className={`p-2 rounded-lg transition-all ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Contenido del modal */}
            <div className="p-6 overflow-y-auto max-h-[calc(80vh-120px)]">
              {modalMisAnalisis.cargando ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className={textSecondary}>Cargando tus análisis...</p>
                </div>
              ) : modalMisAnalisis.analisis.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className={`w-16 h-16 ${textSecondary} mx-auto mb-4`} />
                  <p className={`text-lg ${textClass} mb-2`}>No hay análisis disponibles</p>
                  <p className={textSecondary}>Aún no tienes análisis cognitivos registrados. Completa algunos ejercicios para ver tus resultados aquí.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {modalMisAnalisis.analisis.map((analisis: any, index: number) => {
                    const id = analisis.id || analisis.Id || index;
                    // Invertir el número para que el más reciente sea el último y la línea base sea #1
                    const numeroAnalisis = modalMisAnalisis.analisis.length - index;
                    const fecha = analisis.fechaAnalisis || analisis.FechaAnalisis || analisis.fecha_analisis || 'N/A';
                    const descripcionReal = analisis.descripcionReal || analisis.DescripcionReal || analisis.descripcion_real || 'N/A';
                    const descripcionDada = analisis.DescripcionPaciente || analisis.DescripcionDada || analisis.descripcion_dada || 'N/A';
                    const scoreGlobal = analisis.scoreGlobal ?? analisis.ScoreGlobal ?? analisis.score_global ?? 0;
                    const deterioro = analisis.deterioroDetectado ?? analisis.DeterioroDetectado ?? analisis.deterioro_detectado ?? false;
                    const observaciones = analisis.observaciones || analisis.Observaciones || '';
                    const nivelCambio = analisis.nivelCambio || analisis.NivelCambio || analisis.nivel_cambio || '';
                    const diferenciaScore = analisis.diferenciaScore ?? analisis.DiferenciaScore ?? analisis.diferencia_score ?? null;
                    const esLineaBase = analisis.esLineaBase ?? analisis.EsLineaBase ?? analisis.es_linea_base ?? false;
                    
                    // Scores específicos
                    const scoreSemantico = analisis.scoreSemantico ?? analisis.ScoreSemantico ?? analisis.score_semantico ?? 0;
                    const scoreObjetos = analisis.scoreObjetos ?? analisis.ScoreObjetos ?? analisis.score_objetos ?? 0;
                    const scoreAcciones = analisis.scoreAcciones ?? analisis.ScoreAcciones ?? analisis.score_acciones ?? 0;
                    const coherenciaLinguistica = analisis.coherenciaLinguistica ?? analisis.CoherenciaLinguistica ?? analisis.coherencia_linguistica ?? 0;
                    const falsosObjetos = analisis.falsosObjetos ?? analisis.FalsosObjetos ?? analisis.falsos_objetos ?? 0;

                    return (
                      <div key={id} className={`${darkMode ? 'bg-gray-700/30' : 'bg-gray-50'} rounded-xl p-6 border ${borderColor}`}>
                        {/* Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2 flex-wrap gap-2">
                              <h4 className={`text-lg font-semibold ${textClass}`}>Análisis #{numeroAnalisis}</h4>
                              
                              {esLineaBase && (
                                <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-semibold rounded-full">
                                  Primera Evaluación
                                </span>
                              )}
                              
                              {!deterioro && nivelCambio === 'estable' && (
                                <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold rounded-full">
                                  Progreso Positivo
                                </span>
                              )}
                              
                              {deterioro && (
                                <span className="px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-xs font-semibold rounded-full">
                                  Consulta a tu médico
                                </span>
                              )}
                            </div>
                            <p className={`text-sm ${textSecondary}`}>
                              <Calendar className="w-4 h-4 inline mr-1" />
                              {new Date(fecha).toLocaleDateString('es-ES', { 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className={`text-3xl font-bold ${scoreGlobal >= 70 ? 'text-green-500' : scoreGlobal >= 40 ? 'text-yellow-500' : 'text-red-500'}`}>
                              {scoreGlobal}%
                            </div>
                            <p className={`text-xs ${textSecondary}`}>Tu puntaje</p>
                            {!esLineaBase && modalMisAnalisis.analisis.length > 0 && (() => {
                              // Buscar tu primera evaluación (línea base)
                              const lineaBase = modalMisAnalisis.analisis.find((a: any) => 
                                a.esLineaBase || a.EsLineaBase || a.es_linea_base
                              );
                              if (lineaBase) {
                                const scoreLineaBase = lineaBase.scoreGlobal ?? lineaBase.ScoreGlobal ?? lineaBase.score_global ?? 0;
                                const diferencia = scoreGlobal - scoreLineaBase;
                                if (diferencia !== 0) {
                                  return (
                                    <p className={`text-xs mt-1 ${diferencia > 0 ? 'text-green-500' : 'text-red-500'}`}>
                                      {diferencia > 0 ? '↑ +' : '↓ '}{Math.abs(diferencia).toFixed(1)}%
                                    </p>
                                  );
                                }
                              }
                              return null;
                            })()}
                          </div>
                        </div>

                        {/* Scores detallados */}
                        <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 p-3 rounded-lg ${darkMode ? 'bg-gray-800/50' : 'bg-white'}`}>
                          <div className="text-center">
                            <p className={`text-lg font-bold ${textClass}`}>{scoreSemantico}%</p>
                            <p className={`text-xs ${textSecondary}`}>Contenido</p>
                          </div>
                          <div className="text-center">
                            <p className={`text-lg font-bold ${textClass}`}>{scoreObjetos}%</p>
                            <p className={`text-xs ${textSecondary}`}>Objetos</p>
                          </div>
                          <div className="text-center">
                            <p className={`text-lg font-bold ${textClass}`}>{scoreAcciones}%</p>
                            <p className={`text-xs ${textSecondary}`}>Acciones</p>
                          </div>
                          <div className="text-center">
                            <p className={`text-lg font-bold ${textClass}`}>{coherenciaLinguistica}%</p>
                            <p className={`text-xs ${textSecondary}`}>Claridad</p>
                          </div>
                        </div>

                        {/* Información de errores */}
                        {falsosObjetos > 0 && (
                          <div className={`p-3 rounded-lg mb-3 ${darkMode ? 'bg-orange-900/20 border border-orange-700/30' : 'bg-orange-50 border border-orange-200'}`}>
                            <p className={`text-xs font-semibold text-orange-700 dark:text-orange-400`}>
                              ⚠️ Se detectaron {falsosObjetos} objeto{falsosObjetos > 1 ? 's' : ''} mencionado{falsosObjetos > 1 ? 's' : ''} que no estaba{falsosObjetos > 1 ? 'n' : ''} en la imagen
                            </p>
                          </div>
                        )}

                        {/* Descripciones */}
                        <div className="space-y-3">
                          <div>
                            <p className={`text-xs font-semibold ${textSecondary} mb-1`}>📝 Descripción Correcta</p>
                            <p className={`${textClass} text-sm`}>{descripcionReal}</p>
                          </div>

                          <div>
                            <p className={`text-xs font-semibold ${textSecondary} mb-1`}>💭 Tu Respuesta</p>
                            <p className={`${textClass} text-sm`}>{descripcionDada}</p>
                          </div>

                          {observaciones && (
                            <div className={`p-3 rounded-lg ${darkMode ? 'bg-blue-900/20 border border-blue-700/30' : 'bg-blue-50 border border-blue-200'}`}>
                              <p className={`text-xs font-semibold ${textSecondary} mb-1`}>💡 Observaciones</p>
                              <p className={`${textClass} text-sm`}>{observaciones}</p>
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

      {/* Modal de Mis Evaluaciones */}
      {modalMisEvaluaciones.visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={cerrarModales}>
          <div 
            className={`${cardBg} rounded-2xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header del modal */}
            <div className={`flex items-center justify-between p-6 border-b ${borderColor}`}>
              <div>
                <h2 className={`text-2xl font-bold ${textClass}`}>Mis Evaluaciones Completas</h2>
                <p className={`text-sm ${textSecondary} mt-1`}>Tu progreso y evolución en el tiempo</p>
              </div>
              <button
                onClick={cerrarModales}
                className={`p-2 rounded-lg transition-all ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Contenido del modal */}
            <div className="p-6 overflow-y-auto max-h-[calc(80vh-120px)]">
              {modalMisEvaluaciones.cargando ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className={textSecondary}>Cargando tus evaluaciones...</p>
                </div>
              ) : modalMisEvaluaciones.evaluaciones.length === 0 ? (
                <div className="text-center py-12">
                  <Activity className={`w-16 h-16 ${textSecondary} mx-auto mb-4`} />
                  <p className={`text-lg ${textClass} mb-2`}>No hay evaluaciones disponibles</p>
                  <p className={textSecondary}>Aún no tienes evaluaciones completas registradas. Completa ejercicios regularmente para ver tu progreso aquí.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {modalMisEvaluaciones.evaluaciones.map((evaluacion: any, index: number) => {
                    const id = evaluacion.id || evaluacion.Id || index;
                    // Invertir el número para que la más reciente sea la última y la primera sea #1
                    const numeroEvaluacion = modalMisEvaluaciones.evaluaciones.length - index;
                    const fecha = evaluacion.fechaEvaluacion || evaluacion.FechaEvaluacion || evaluacion.fecha_evaluacion || 'N/A';
                    const deterioro = evaluacion.deterioroDetectado ?? evaluacion.DeterioroDetectado ?? evaluacion.deterioro_detectado ?? false;
                    const observaciones = evaluacion.observacionesGenerales || evaluacion.ObservacionesGenerales || evaluacion.observaciones_generales || '';
                    const categorias = evaluacion.categoriasPredominantes || evaluacion.CategoriasPredominantes || evaluacion.categorias_predominantes || [];

                    return (
                      <div key={id} className={`${darkMode ? 'bg-gray-700/30' : 'bg-gray-50'} rounded-xl p-6 border ${borderColor}`}>
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h4 className={`text-lg font-semibold ${textClass}`}>Evaluación #{numeroEvaluacion}</h4>
                              {deterioro ? (
                                <span className="px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-xs font-semibold rounded-full">
                                  Consulta a tu médico
                                </span>
                              ) : (
                                <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold rounded-full">
                                  Progreso Positivo
                                </span>
                              )}
                            </div>
                            <p className={`text-sm ${textSecondary}`}>
                              <Calendar className="w-4 h-4 inline mr-1" />
                              {new Date(fecha).toLocaleDateString('es-ES', { 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric' 
                              })}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {Array.isArray(categorias) && categorias.length > 0 && (
                            <div>
                              <p className={`text-xs font-semibold ${textSecondary} mb-2`}>Áreas Evaluadas</p>
                              <div className="flex flex-wrap gap-2">
                                {categorias.map((cat: string, idx: number) => (
                                  <span key={idx} className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-medium rounded-full">
                                    {cat}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {observaciones && (
                            <div>
                              <p className={`text-xs font-semibold ${textSecondary} mb-1`}>Observaciones</p>
                              <p className={`${textClass} text-sm`}>{observaciones}</p>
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
    </div>
  );
}
