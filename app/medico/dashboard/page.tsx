"use client";

import React, { useState, useEffect } from 'react';
import { Heart, LogOut, Moon, Sun, Users, TrendingUp, Download, FileText, Activity, Calendar, AlertCircle, CheckCircle, Clock, BarChart3, PieChart, ArrowRight, User, Brain, ChevronDown, ChevronUp, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Paciente {
  idUsuario: string;
  nombre: string;
  apellido: string;
  nroDocumento: string;
  email: string;
  telefono: string;
  diagnosticoInicial: string;
  fechaIngreso: string;
  observacionesClinicas: string;
  nombreCuidador?: string;
  ultimoEjercicio?: string;
  progresoPromedio?: number;
  estadoGeneral?: 'excelente' | 'bueno' | 'regular' | 'preocupante';
}

interface Estadistica {
  totalPacientes: number;
  pacientesActivos: number;
  ejerciciosRealizados: number;
  promedioGeneral: number;
}

interface Analisis {
  id: string;
  pacienteId: string;
  imagenId?: string;
  descripcionReal: string;
  descripcionDada: string;
  scoreGlobal: number;
  categoriaDetectada?: string;
  deterioroDetectado: boolean;
  fechaAnalisis: string;
  observaciones?: string;
  [key: string]: any; // Allow dynamic properties from API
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

export default function MedicoDashboard() {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [pacienteExpandido, setPacienteExpandido] = useState<string | null>(null);
  
  // Estado para información del médico
  const [userInfo, setUserInfo] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    documento: '',
    especialidad: '',
    foto: ''
  });

  // Estado para pacientes
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  
  // Estado para estadísticas de cada paciente (calculadas dinámicamente)
  const [estadisticasPacientes, setEstadisticasPacientes] = useState<{
    [pacienteId: string]: {
      totalAnalisis: number;
      precisionPromedio: number;
      cargando: boolean;
    }
  }>({});
  
  // Estado para modales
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

  const [modalLineaBase, setModalLineaBase] = useState<{
    visible: boolean;
    paciente: Paciente | null;
    tieneLineaBase: boolean | null;
    cargando: boolean;
  }>({ visible: false, paciente: null, tieneLineaBase: null, cargando: false });

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';
  
  // Estado para estadísticas
  const [estadisticas, setEstadisticas] = useState<Estadistica>({
    totalPacientes: 0,
    pacientesActivos: 0,
    ejerciciosRealizados: 0,
    promedioGeneral: 0
  });

  useEffect(() => {
    const mode = localStorage.getItem('darkMode');
    setDarkMode(mode === 'true');
    
    cargarInformacionMedico();
    cargarPacientes();
  }, []);

  const cargarInformacionMedico = () => {
    const nombreUsuario = localStorage.getItem('userName') || '';
    const emailUsuario = localStorage.getItem('userEmail') || '';
    const telefonoUsuario = localStorage.getItem('userPhone') || '';
    const documentoUsuario = localStorage.getItem('userDocument') || '';
    const fotoUsuario = localStorage.getItem('userPhoto') || '';
    const especialidadUsuario = localStorage.getItem('userEspecialidad') || 'Neurología';
    
    const [nombre = '', apellido = ''] = nombreUsuario.split(' ');
    
    setUserInfo({
      nombre,
      apellido,
      email: emailUsuario,
      telefono: telefonoUsuario,
      documento: documentoUsuario,
      especialidad: especialidadUsuario,
      foto: fotoUsuario
    });
  };

  const cargarPacientes = async () => {
    setCargando(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';
      const medicoId = localStorage.getItem('userId');

      if (!medicoId) {
        console.log('No hay ID de médico en localStorage');
        setCargando(false);
        return;
      }

      const response = await fetch(`${baseUrl}/pacientes/medico/${medicoId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      if (response.ok) {
        const resultado = await response.json();
        console.log('Respuesta de pacientes:', resultado);
        
        if (resultado.success && Array.isArray(resultado.data)) {
          // Mapear datos con estadísticas simuladas (en producción vendrían del backend)
          const pacientesConEstadisticas = resultado.data.map((p: any) => ({
            idUsuario: p.IdUsuario || p.idUsuario,
            nombre: p.Nombre || p.nombre,
            apellido: p.Apellido || p.apellido,
            nroDocumento: p.NroDocumento || p.nroDocumento,
            email: p.Email || p.email,
            telefono: p.Telefono || p.telefono,
            diagnosticoInicial: p.DiagnosticoInicial || p.diagnosticoInicial || 'Sin diagnóstico',
            fechaIngreso: p.FechaIngreso || p.fechaIngreso,
            observacionesClinicas: p.ObservacionesClinicas || p.observacionesClinicas || '',
            nombreCuidador: p.NombreCuidador || p.nombreCuidador || 'Sin asignar',
            // Datos simulados para demo
            ultimoEjercicio: '2025-11-04',
            progresoPromedio: Math.floor(Math.random() * 30) + 60,
            estadoGeneral: calcularEstadoGeneral(Math.floor(Math.random() * 30) + 60)
          }));

          setPacientes(pacientesConEstadisticas);
          calcularEstadisticas(pacientesConEstadisticas);
        } else {
          setPacientes([]);
        }
      } else {
        console.error('Error al cargar pacientes');
        setPacientes([]);
      }
    } catch (error) {
      console.error('Error al cargar pacientes:', error);
      setPacientes([]);
    } finally {
      setCargando(false);
    }
  };

  const calcularEstadoGeneral = (progreso: number): 'excelente' | 'bueno' | 'regular' | 'preocupante' => {
    if (progreso >= 85) return 'excelente';
    if (progreso >= 70) return 'bueno';
    if (progreso >= 50) return 'regular';
    return 'preocupante';
  };

  const calcularEstadisticas = async (listaPacientes: Paciente[]) => {
    const total = listaPacientes.length;
    
    // Calcular estadísticas reales de todos los pacientes
    let totalAnalisis = 0;
    let totalScoreAcumulado = 0;
    let pacientesConAnalisis = 0;

    try {
      // Cargar análisis de cada paciente en paralelo
      const promesas = listaPacientes.map(async (paciente) => {
        try {
          const resp = await fetch(`${baseUrl}/analisis/paciente/${paciente.idUsuario}`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` }
          });
          
          if (resp.ok) {
            const data = await resp.json();
            const analisis = data.data || data || [];
            
            if (Array.isArray(analisis) && analisis.length > 0) {
              const sumaScores = analisis.reduce((sum: number, a: any) => {
                const score = a.scoreGlobal ?? a.ScoreGlobal ?? a.score_global ?? 0;
                return sum + score;
              }, 0);
              
              return {
                totalAnalisis: analisis.length,
                promedioScore: sumaScores / analisis.length,
                tieneAnalisis: true
              };
            }
          }
          return { totalAnalisis: 0, promedioScore: 0, tieneAnalisis: false };
        } catch (err) {
          console.error(`Error cargando análisis de paciente ${paciente.idUsuario}:`, err);
          return { totalAnalisis: 0, promedioScore: 0, tieneAnalisis: false };
        }
      });

      const resultados = await Promise.all(promesas);
      
      resultados.forEach(resultado => {
        totalAnalisis += resultado.totalAnalisis;
        if (resultado.tieneAnalisis) {
          totalScoreAcumulado += resultado.promedioScore;
          pacientesConAnalisis++;
        }
      });

      const promedioGeneral = pacientesConAnalisis > 0 
        ? Math.round(totalScoreAcumulado / pacientesConAnalisis) 
        : 0;

      setEstadisticas({
        totalPacientes: total,
        pacientesActivos: pacientesConAnalisis, // Pacientes con al menos un análisis
        ejerciciosRealizados: totalAnalisis, // Total de análisis realizados
        promedioGeneral: promedioGeneral
      });
    } catch (err) {
      console.error('Error calculando estadísticas:', err);
      setEstadisticas({
        totalPacientes: total,
        pacientesActivos: 0,
        ejerciciosRealizados: 0,
        promedioGeneral: 0
      });
    }
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', newMode.toString());
  };

  // -------------------- Analysis / Evaluations helpers --------------------
  const cargarEstadisticasPaciente = async (pacienteId: string) => {
    // Si ya están cargando o ya están cargadas, no hacer nada
    if (estadisticasPacientes[pacienteId]?.cargando) return;
    
    setEstadisticasPacientes(prev => ({
      ...prev,
      [pacienteId]: { totalAnalisis: 0, precisionPromedio: 0, cargando: true }
    }));

    try {
      const resp = await fetch(`${baseUrl}/analisis/paciente/${pacienteId}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` }
      });
      
      if (!resp.ok) {
        throw new Error('Error al obtener análisis');
      }

      const data = await resp.json();
      const analisis = data.data || data || [];
      
      if (Array.isArray(analisis) && analisis.length > 0) {
        const totalAnalisis = analisis.length;
        
        // Calcular precisión promedio de los scores globales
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
      
      if (!resp.ok) {
        throw new Error('Error al obtener análisis');
      }

      const data = await resp.json();
      console.log('Respuesta de análisis:', data);
      
      // El backend puede retornar data directamente o envuelto en { success, data }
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
      
      if (!resp.ok) {
        throw new Error('Error al obtener evaluaciones');
      }

      const data = await resp.json();
      console.log('Respuesta de evaluaciones:', data);
      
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

  const abrirModalLineaBase = async (paciente: Paciente) => {
    setModalLineaBase({ visible: true, paciente, tieneLineaBase: null, cargando: true });
    
    try {
      const resp = await fetch(`${baseUrl}/analisis/evaluacion-completa/paciente/${paciente.idUsuario}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` }
      });
      
      if (!resp.ok) {
        throw new Error('Error al verificar línea base');
      }
      
      const data = await resp.json();
      console.log('Respuesta de línea base:', data);
      
      const tiene = data?.data?.tienePrimeraEvaluacion ?? data?.tienePrimeraEvaluacion ?? false;
      
      setModalLineaBase(prev => ({ 
        ...prev, 
        tieneLineaBase: tiene, 
        cargando: false 
      }));
    } catch (err) {
      console.error('Error checking primera evaluacion', err);
      setModalLineaBase(prev => ({ ...prev, tieneLineaBase: false, cargando: false }));
    }
  };

  const cerrarModales = () => {
    setModalAnalisis({ visible: false, paciente: null, analisis: [], cargando: false });
    setModalEvaluaciones({ visible: false, paciente: null, evaluaciones: [], cargando: false });
    setModalLineaBase({ visible: false, paciente: null, tieneLineaBase: null, cargando: false });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    router.push('/login');
  };

  const descargarReporte = async (pacienteId: string, nombrePaciente: string) => {
    try {
      // Obtener análisis del paciente
      const responseAnalisis = await fetch(`${baseUrl}/analisis/paciente/${pacienteId}`, {
        headers: {
          'Accept': '*/*',
          'Content-Type': 'application/json'
        }
      });

      let analisis: Analisis[] = [];
      if (responseAnalisis.ok) {
        const dataAnalisis = await responseAnalisis.json();
        analisis = dataAnalisis.data || [];
      }

      // Obtener evaluaciones del paciente
      const responseEvaluaciones = await fetch(`${baseUrl}/analisis/evaluaciones/${pacienteId}`, {
        headers: {
          'Accept': '*/*',
          'Content-Type': 'application/json'
        }
      });

      let evaluaciones: Evaluacion[] = [];
      if (responseEvaluaciones.ok) {
        const dataEvaluaciones = await responseEvaluaciones.json();
        evaluaciones = dataEvaluaciones.data || [];
      }

      // Verificar línea base
      const responseLineaBase = await fetch(`${baseUrl}/analisis/linea-base/${pacienteId}`, {
        headers: {
          'Accept': '*/*',
          'Content-Type': 'application/json'
        }
      });

      let lineaBase = null;
      if (responseLineaBase.ok) {
        const dataLineaBase = await responseLineaBase.json();
        lineaBase = dataLineaBase.data;
      }

      // Buscar información del paciente
      const paciente = pacientes.find(p => p.idUsuario === pacienteId);

      // Generar PDF
      await generarPDFPaciente(paciente, analisis, evaluaciones, lineaBase);
    } catch (error) {
      console.error('Error al descargar reporte:', error);
      alert('Error al generar el reporte PDF');
    }
  };

  const descargarReporteGeneral = async () => {
    try {
      await generarPDFGeneral(pacientes, estadisticas);
    } catch (error) {
      console.error('Error al descargar reporte general:', error);
      alert('Error al generar el reporte general PDF');
    }
  };

  const generarPDFPaciente = async (paciente: Paciente | undefined, analisis: Analisis[], evaluaciones: Evaluacion[], lineaBase: any) => {
    const { jsPDF } = await import('jspdf');
    await import('jspdf-autotable');
    
    const doc = new jsPDF() as any;
    const fechaActual = new Date().toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    // Colores corporativos
    const colorPrimario = [99, 102, 241]; // Indigo
    const colorSecundario = [59, 130, 246]; // Blue
    const colorTexto = [31, 41, 55]; // Gray-800
    const colorFondo = [249, 250, 251]; // Gray-50

    // Configuración de página
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;

    // ENCABEZADO PRINCIPAL
    doc.setFillColor(...colorPrimario);
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    // Logo/Icono (simulado con texto)
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('Recorderfy', margin, 20);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Sistema de Análisis Cognitivo', margin, 30);

    // Fecha en la esquina
    doc.setFontSize(10);
    doc.text(fechaActual, pageWidth - margin - 40, 25);

    // INFORMACIÓN DEL PACIENTE
    let yPos = 55;
    doc.setTextColor(...colorTexto);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Reporte de Evolución Cognitiva', margin, yPos);

    yPos += 10;
    doc.setDrawColor(...colorPrimario);
    doc.setLineWidth(0.5);
    doc.line(margin, yPos, pageWidth - margin, yPos);

    yPos += 10;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');

    if (paciente) {
      const infoPaciente = [
        ['Paciente:', `${paciente.nombre} ${paciente.apellido}`],
        ['Documento:', paciente.nroDocumento],
        ['Email:', paciente.email],
        ['Teléfono:', paciente.telefono],
        ['Fecha de Ingreso:', new Date(paciente.fechaIngreso).toLocaleDateString('es-ES')]
      ];

      infoPaciente.forEach(([label, value]) => {
        doc.setFont('helvetica', 'bold');
        doc.text(label, margin, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(value, margin + 40, yPos);
        yPos += 7;
      });

      // Diagnóstico Inicial
      if (paciente.diagnosticoInicial) {
        yPos += 3;
        doc.setFont('helvetica', 'bold');
        doc.text('Diagnóstico Inicial:', margin, yPos);
        yPos += 7;
        doc.setFont('helvetica', 'normal');
        const diagnosticoLines = doc.splitTextToSize(paciente.diagnosticoInicial, pageWidth - 2 * margin);
        doc.text(diagnosticoLines, margin, yPos);
        yPos += diagnosticoLines.length * 5 + 5;
      }
    }

    // LÍNEA BASE
    yPos += 5;
    doc.setFillColor(...colorSecundario);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('LINEA BASE COGNITIVA', margin + 5, yPos + 6);

    yPos += 15;
    doc.setTextColor(...colorTexto);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    if (lineaBase) {
      doc.text(`Score Global Inicial: ${lineaBase.scoreGlobalInicial?.toFixed(2) || 'N/A'}`, margin, yPos);
      doc.text(`Establecida: ${new Date(lineaBase.fechaEstablecimiento).toLocaleDateString('es-ES')}`, margin + 80, yPos);
      yPos += 6;
      doc.text(`Evaluaciones: ${lineaBase.cantidadEvaluaciones || 0}`, margin, yPos);
      doc.text(`Estado: ${lineaBase.activa ? 'Activa' : 'Inactiva'}`, margin + 80, yPos);
      yPos += 6;
      if (lineaBase.notas) {
        doc.setFont('helvetica', 'italic');
        const notasLines = doc.splitTextToSize(`Notas: ${lineaBase.notas}`, pageWidth - 2 * margin);
        doc.text(notasLines, margin, yPos);
        yPos += notasLines.length * 5;
      }
    } else {
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(200, 100, 100);
      doc.text('ADVERTENCIA: No se ha establecido linea base para este paciente', margin, yPos);
    }

    // RESUMEN DE ANÁLISIS
    yPos += 10;
    if (yPos > pageHeight - 60) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFillColor(...colorSecundario);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('RESUMEN DE ANALISIS COGNITIVOS', margin + 5, yPos + 6);

    yPos += 15;
    doc.setTextColor(...colorTexto);
    doc.setFontSize(10);

    if (analisis && analisis.length > 0) {
      const totalAnalisis = analisis.length;
      const scorePromedio = analisis.reduce((sum, a) => sum + (a.scoreGlobal || 0), 0) / totalAnalisis;
      const conDeterioro = analisis.filter(a => a.deterioroDetectado).length;

      doc.setFont('helvetica', 'normal');
      doc.text(`Total de análisis realizados: ${totalAnalisis}`, margin, yPos);
      yPos += 6;
      doc.text(`Score promedio: ${scorePromedio.toFixed(2)}%`, margin, yPos);
      yPos += 6;
      doc.text(`Análisis con deterioro detectado: ${conDeterioro} (${((conDeterioro/totalAnalisis)*100).toFixed(1)}%)`, margin, yPos);
      yPos += 10;

      // Tabla de análisis recientes
      const analisisRecientes = analisis.slice(0, 10).map((a, index) => [
        (index + 1).toString(),
        new Date(a.fechaAnalisis).toLocaleDateString('es-ES'),
        `${a.scoreGlobal?.toFixed(1)}%`,
        a.deterioroDetectado ? 'Si' : 'No',
        (a.descripcionDada || '').substring(0, 40) + '...'
      ]);

      doc.autoTable({
        startY: yPos,
        head: [['#', 'Fecha', 'Score', 'Deterioro', 'Descripción']],
        body: analisisRecientes,
        theme: 'striped',
        headStyles: { 
          fillColor: colorPrimario, 
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 9
        },
        bodyStyles: { 
          fontSize: 8,
          textColor: colorTexto
        },
        alternateRowStyles: {
          fillColor: colorFondo
        },
        margin: { left: margin, right: margin }
      });

      yPos = doc.lastAutoTable.finalY + 10;
    } else {
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(150, 150, 150);
      doc.text('No hay análisis registrados para este paciente', margin, yPos);
      yPos += 10;
    }

    // EVALUACIONES COMPLETAS
    if (yPos > pageHeight - 80) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFillColor(...colorSecundario);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('EVALUACIONES COMPLETAS', margin + 5, yPos + 6);

    yPos += 15;
    doc.setTextColor(...colorTexto);
    doc.setFontSize(10);

    if (evaluaciones && evaluaciones.length > 0) {
      const evaluacionesData = evaluaciones.slice(0, 10).map((e, index) => [
        (index + 1).toString(),
        new Date(e.fechaEvaluacion).toLocaleDateString('es-ES'),
        `${e.scoreGlobalPromedio?.toFixed(1)}%`,
        e.deterioroDetectado ? 'Si' : 'No',
        (e.observacionesGenerales || 'Sin observaciones').substring(0, 35) + '...'
      ]);

      doc.autoTable({
        startY: yPos,
        head: [['#', 'Fecha', 'Score Promedio', 'Deterioro', 'Observaciones']],
        body: evaluacionesData,
        theme: 'striped',
        headStyles: { 
          fillColor: colorPrimario,
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 9
        },
        bodyStyles: { 
          fontSize: 8,
          textColor: colorTexto
        },
        alternateRowStyles: {
          fillColor: colorFondo
        },
        margin: { left: margin, right: margin }
      });

      yPos = doc.lastAutoTable.finalY + 10;
    } else {
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(150, 150, 150);
      doc.text('No hay evaluaciones completas registradas', margin, yPos);
      yPos += 10;
    }

    // RECOMENDACIONES
    if (yPos > pageHeight - 60) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFillColor(254, 226, 226);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 8, 'F');
    doc.setTextColor(185, 28, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('RECOMENDACIONES MEDICAS', margin + 5, yPos + 6);

    yPos += 15;
    doc.setTextColor(...colorTexto);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');

    const recomendaciones = [
      '• Continuar con evaluaciones periódicas para monitorear evolución cognitiva',
      '• Mantener estimulación cognitiva mediante ejercicios de memoria',
      '• Promover actividades sociales y recreativas',
      '• Consulta con especialista si se detecta deterioro significativo',
      '• Mantener registro de medicación y seguimiento médico'
    ];

    recomendaciones.forEach(rec => {
      if (yPos > pageHeight - 20) {
        doc.addPage();
        yPos = 20;
      }
      const lines = doc.splitTextToSize(rec, pageWidth - 2 * margin - 5);
      doc.text(lines, margin + 2, yPos);
      yPos += lines.length * 5 + 2;
    });

    // PIE DE PÁGINA
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.setFont('helvetica', 'italic');
      doc.text(
        `Página ${i} de ${totalPages} | Generado por Recorderfy - Sistema de Análisis Cognitivo`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );
      
      doc.text(
        `Dr. ${userInfo.nombre} ${userInfo.apellido} - ${userInfo.especialidad}`,
        pageWidth / 2,
        pageHeight - 5,
        { align: 'center' }
      );
    }

    // Guardar PDF
    const nombreArchivo = `Reporte_${paciente?.nombre}_${paciente?.apellido}_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(nombreArchivo);
  };

  const generarPDFGeneral = async (pacientes: Paciente[], estadisticas: Estadistica) => {
    const { jsPDF } = await import('jspdf');
    await import('jspdf-autotable');
    
    const doc = new jsPDF() as any;
    const fechaActual = new Date().toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    const colorPrimario = [99, 102, 241];
    const colorSecundario = [59, 130, 246];
    const colorTexto = [31, 41, 55];
    const colorFondo = [249, 250, 251];

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;

    // ENCABEZADO
    doc.setFillColor(...colorPrimario);
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('Recorderfy', margin, 20);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Sistema de Análisis Cognitivo', margin, 30);

    doc.setFontSize(10);
    doc.text(fechaActual, pageWidth - margin - 40, 25);

    // TÍTULO
    let yPos = 55;
    doc.setTextColor(...colorTexto);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Reporte General de Pacientes', margin, yPos);

    yPos += 10;
    doc.setDrawColor(...colorPrimario);
    doc.setLineWidth(0.5);
    doc.line(margin, yPos, pageWidth - margin, yPos);

    // INFORMACIÓN DEL MÉDICO
    yPos += 10;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Médico: Dr. ${userInfo.nombre} ${userInfo.apellido}`, margin, yPos);
    yPos += 6;
    doc.text(`Especialidad: ${userInfo.especialidad}`, margin, yPos);
    yPos += 6;
    doc.text(`Email: ${userInfo.email}`, margin, yPos);

    // ESTADÍSTICAS GENERALES
    yPos += 15;
    doc.setFillColor(...colorSecundario);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('ESTADISTICAS GENERALES', margin + 5, yPos + 6);

    yPos += 15;
    doc.setTextColor(...colorTexto);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const estadisticasData = [
      ['Total de Pacientes', estadisticas.totalPacientes.toString()],
      ['Pacientes Activos', estadisticas.pacientesActivos.toString()],
      ['Ejercicios Realizados', estadisticas.ejerciciosRealizados.toString()],
      ['Promedio General', `${estadisticas.promedioGeneral.toFixed(1)}%`]
    ];

    estadisticasData.forEach(([label, value]) => {
      doc.setFont('helvetica', 'bold');
      doc.text(label + ':', margin, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(value, margin + 70, yPos);
      yPos += 7;
    });

    // LISTA DE PACIENTES
    yPos += 10;
    doc.setFillColor(...colorSecundario);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('LISTA DE PACIENTES', margin + 5, yPos + 6);

    yPos += 15;

    if (pacientes && pacientes.length > 0) {
      const pacientesData = pacientes.map((p, index) => [
        (index + 1).toString(),
        `${p.nombre} ${p.apellido}`,
        p.nroDocumento,
        new Date(p.fechaIngreso).toLocaleDateString('es-ES'),
        p.estadoGeneral || 'N/A',
        `${p.progresoPromedio?.toFixed(1) || 0}%`
      ]);

      doc.autoTable({
        startY: yPos,
        head: [['#', 'Paciente', 'Documento', 'Ingreso', 'Estado', 'Progreso']],
        body: pacientesData,
        theme: 'striped',
        headStyles: { 
          fillColor: colorPrimario,
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 9
        },
        bodyStyles: { 
          fontSize: 8,
          textColor: colorTexto
        },
        alternateRowStyles: {
          fillColor: colorFondo
        },
        margin: { left: margin, right: margin }
      });

      yPos = doc.lastAutoTable.finalY + 15;
    }

    // PIE DE PÁGINA
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.setFont('helvetica', 'italic');
      doc.text(
        `Página ${i} de ${totalPages} | Generado por Recorderfy - Sistema de Análisis Cognitivo`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );
      
      doc.text(
        `Dr. ${userInfo.nombre} ${userInfo.apellido} - ${userInfo.especialidad}`,
        pageWidth / 2,
        pageHeight - 5,
        { align: 'center' }
      );
    }

    // Guardar PDF
    const nombreArchivo = `Reporte_General_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(nombreArchivo);
  };

  const getEstadoColor = (estado?: string) => {
    switch (estado) {
      case 'excelente': return darkMode ? 'text-green-400 bg-green-900/30' : 'text-green-700 bg-green-100';
      case 'bueno': return darkMode ? 'text-blue-400 bg-blue-900/30' : 'text-blue-700 bg-blue-100';
      case 'regular': return darkMode ? 'text-yellow-400 bg-yellow-900/30' : 'text-yellow-700 bg-yellow-100';
      case 'preocupante': return darkMode ? 'text-red-400 bg-red-900/30' : 'text-red-700 bg-red-100';
      default: return darkMode ? 'text-gray-400 bg-gray-900/30' : 'text-gray-700 bg-gray-100';
    }
  };

  const getEstadoIcono = (estado?: string) => {
    switch (estado) {
      case 'excelente': return <CheckCircle className="w-5 h-5" />;
      case 'bueno': return <TrendingUp className="w-5 h-5" />;
      case 'regular': return <Clock className="w-5 h-5" />;
      case 'preocupante': return <AlertCircle className="w-5 h-5" />;
      default: return <Activity className="w-5 h-5" />;
    }
  };

  const bgClass = darkMode
    ? 'bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900'
    : 'bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50';
  const textClass = darkMode ? 'text-white' : 'text-gray-900';
  const textSecondary = darkMode ? 'text-gray-400' : 'text-gray-600';
  const cardBg = darkMode ? 'bg-gray-800/90' : 'bg-white/90';
  const borderColor = darkMode ? 'border-gray-700' : 'border-gray-200';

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
                <p className={`text-sm ${textSecondary}`}>Panel Médico</p>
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
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Información del Médico */}
        <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-8 mb-8`}>
          <div className="flex items-start space-x-6">
            {/* Foto de perfil */}
            <div className="shrink-0">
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
                  Dr. {userInfo.nombre} {userInfo.apellido}
                </h1>
                <span className="px-4 py-1 rounded-full bg-blue-500/20 text-blue-400 text-sm font-semibold">
                  Médico
                </span>
              </div>
              
              <div className={`space-y-2 ${textSecondary}`}>
                <div className="flex items-center space-x-2">
                  <Brain className="w-5 h-5" />
                  <span className="font-medium">{userInfo.especialidad}</span>
                </div>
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

        {/* Estadísticas Generales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Pacientes */}
          <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6`}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <span className={`text-3xl font-bold ${textClass}`}>
                {estadisticas.totalPacientes}
              </span>
            </div>
            <h3 className={`text-sm font-semibold ${textSecondary}`}>Total Pacientes</h3>
            <p className={`text-xs ${textSecondary} mt-1`}>Bajo su cuidado</p>
          </div>

          {/* Pacientes Activos */}
          <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6`}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-600 to-emerald-600 flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <span className={`text-3xl font-bold ${textClass}`}>
                {estadisticas.pacientesActivos}
              </span>
            </div>
            <h3 className={`text-sm font-semibold ${textSecondary}`}>Pacientes Activos</h3>
            <p className={`text-xs ${textSecondary} mt-1`}>Con ejercicios recientes</p>
          </div>

          {/* Ejercicios Realizados */}
          <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6`}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <span className={`text-3xl font-bold ${textClass}`}>
                {estadisticas.ejerciciosRealizados}
              </span>
            </div>
            <h3 className={`text-sm font-semibold ${textSecondary}`}>Análisis Totales</h3>
            <p className={`text-xs ${textSecondary} mt-1`}>De todos los pacientes</p>
          </div>

          {/* Promedio General */}
          <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6`}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-600 to-yellow-600 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className={`text-3xl font-bold ${textClass}`}>
                {estadisticas.promedioGeneral}%
              </span>
            </div>
            <h3 className={`text-sm font-semibold ${textSecondary}`}>Promedio General</h3>
            <p className={`text-xs ${textSecondary} mt-1`}>Rendimiento promedio</p>
          </div>
        </div>

        {/* Botón de Reporte General */}
        <div className="mb-8">
          <button
            onClick={descargarReporteGeneral}
            className={`w-full ${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-6 transition-all hover:scale-[1.02] hover:shadow-2xl group`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className={`text-lg font-bold ${textClass}`}>Descargar Reporte General</h3>
                  <p className={`text-sm ${textSecondary}`}>Análisis completo de todos los pacientes</p>
                </div>
              </div>
              <Download className={`w-6 h-6 ${textSecondary} group-hover:translate-y-1 transition-transform`} />
            </div>
          </button>
        </div>

        {/* Lista de Pacientes */}
        <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} overflow-hidden`}>
          <div className="p-6 border-b border-gray-700/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Users className="w-6 h-6 text-blue-500" />
                <h2 className={`text-2xl font-bold ${textClass}`}>Mis Pacientes</h2>
              </div>
              <span className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-blue-900/30' : 'bg-blue-100'} text-blue-500 font-semibold`}>
                {pacientes.length} paciente{pacientes.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {cargando ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className={textSecondary}>Cargando pacientes...</p>
            </div>
          ) : pacientes.length === 0 ? (
            <div className="p-12 text-center">
              <Users className={`w-16 h-16 ${textSecondary} mx-auto mb-4`} />
              <p className={`text-lg ${textClass} mb-2`}>No hay pacientes asignados</p>
              <p className={textSecondary}>Los pacientes aparecerán aquí cuando se asignen a tu cuenta</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-700/50">
              {pacientes.map((paciente) => (
                <div key={paciente.idUsuario} className={`transition-all ${darkMode ? 'hover:bg-gray-700/30' : 'hover:bg-gray-50'}`}>
                  {/* Encabezado del Paciente */}
                  <div 
                    className="p-6 cursor-pointer"
                    onClick={() => {
                      const isExpanding = pacienteExpandido !== paciente.idUsuario;
                      setPacienteExpandido(isExpanding ? paciente.idUsuario : null);
                      if (isExpanding) {
                        cargarEstadisticasPaciente(paciente.idUsuario);
                      }
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 flex-1">
                        {/* Avatar */}
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center shadow-lg shrink-0">
                          <User className="w-6 h-6 text-white" />
                        </div>

                        {/* Info del paciente */}
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-1">
                            <h3 className={`text-lg font-bold ${textClass}`}>
                              {paciente.nombre} {paciente.apellido}
                            </h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center space-x-1 ${getEstadoColor(paciente.estadoGeneral)}`}>
                              {getEstadoIcono(paciente.estadoGeneral)}
                              <span className="capitalize">{paciente.estadoGeneral}</span>
                            </span>
                          </div>
                          <div className={`text-sm ${textSecondary} space-y-1`}>
                            <p>Diagnóstico: {paciente.diagnosticoInicial}</p>
                            <p>Cuidador: {paciente.nombreCuidador}</p>
                          </div>
                        </div>

                        {/* Progreso */}
                        <div className="text-center shrink-0 hidden md:block">
                          <div className={`text-3xl font-bold ${textClass}`}>
                            {paciente.progresoPromedio}%
                          </div>
                          <p className={`text-xs ${textSecondary}`}>Progreso</p>
                        </div>

                        {/* Icono expandir */}
                        <div className="shrink-0">
                          {pacienteExpandido === paciente.idUsuario ? (
                            <ChevronUp className={`w-5 h-5 ${textSecondary}`} />
                          ) : (
                            <ChevronDown className={`w-5 h-5 ${textSecondary}`} />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Detalles expandidos */}
                  {pacienteExpandido === paciente.idUsuario && (
                    <div className={`px-6 pb-6 border-t ${borderColor}`}>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        {/* Columna izquierda */}
                        <div className="space-y-4">
                          <h4 className={`text-sm font-bold ${textClass} mb-3`}>Información del Paciente</h4>
                          
                          <div className={`${darkMode ? 'bg-gray-700/30' : 'bg-gray-50'} rounded-xl p-4 space-y-3`}>
                            <div className="flex items-center space-x-2">
                              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                              <span className={`text-sm ${textSecondary}`}>{paciente.email}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                              </svg>
                              <span className={`text-sm ${textSecondary}`}>{paciente.telefono}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-5 h-5 text-blue-500" />
                              <span className={`text-sm ${textSecondary}`}>Ingreso: {paciente.fechaIngreso}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                              </svg>
                              <span className={`text-sm ${textSecondary}`}>Doc: {paciente.nroDocumento}</span>
                            </div>
                          </div>

                          {paciente.observacionesClinicas && (
                            <div className={`${darkMode ? 'bg-gray-700/30' : 'bg-gray-50'} rounded-xl p-4`}>
                              <h5 className={`text-sm font-semibold ${textClass} mb-2`}>Observaciones Clínicas</h5>
                              <p className={`text-sm ${textSecondary}`}>{paciente.observacionesClinicas}</p>
                            </div>
                          )}
                        </div>

                        {/* Columna derecha */}
                        <div className="space-y-4">
                          <h4 className={`text-sm font-bold ${textClass} mb-3`}>Estadísticas de Progreso</h4>
                          
                          <div className={`${darkMode ? 'bg-gray-700/30' : 'bg-gray-50'} rounded-xl p-4`}>
                            <div className="space-y-4">
                              <div>
                                <div className="flex justify-between items-center mb-2">
                                  <span className={`text-sm ${textSecondary}`}>Progreso General</span>
                                  <span className={`text-sm font-bold ${textClass}`}>{paciente.progresoPromedio}%</span>
                                </div>
                                <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-gradient-to-r from-blue-600 to-cyan-600 transition-all duration-500"
                                    style={{ width: `${paciente.progresoPromedio}%` }}
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-600">
                                <div className="text-center">
                                  {estadisticasPacientes[paciente.idUsuario]?.cargando ? (
                                    <p className={`text-2xl font-bold ${textClass}`}>...</p>
                                  ) : (
                                    <p className={`text-2xl font-bold ${textClass}`}>
                                      {estadisticasPacientes[paciente.idUsuario]?.totalAnalisis ?? 0}
                                    </p>
                                  )}
                                  <p className={`text-xs ${textSecondary}`}>Análisis</p>
                                </div>
                                <div className="text-center">
                                  {estadisticasPacientes[paciente.idUsuario]?.cargando ? (
                                    <p className={`text-2xl font-bold ${textClass}`}>...</p>
                                  ) : (
                                    <p className={`text-2xl font-bold ${textClass}`}>
                                      {estadisticasPacientes[paciente.idUsuario]?.precisionPromedio ?? 0}%
                                    </p>
                                  )}
                                  <p className={`text-xs ${textSecondary}`}>Precisión Promedio</p>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Botón de reporte individual */}
                          <div className="space-y-3">
                            <div className="flex flex-col sm:flex-row gap-3">
                              <button
                                onClick={(e) => { e.stopPropagation(); abrirModalAnalisis(paciente); }}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2"
                              >
                                <FileText className="w-4 h-4" />
                                <span>Ver Análisis</span>
                              </button>

                              <button
                                onClick={(e) => { e.stopPropagation(); abrirModalEvaluaciones(paciente); }}
                                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2"
                              >
                                <Activity className="w-4 h-4" />
                                <span>Ver Evaluaciones</span>
                              </button>

                              <button
                                onClick={(e) => { e.stopPropagation(); abrirModalLineaBase(paciente); }}
                                className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2"
                              >
                                <Calendar className="w-4 h-4" />
                                <span>Línea Base</span>
                              </button>
                            </div>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                descargarReporte(paciente.idUsuario, `${paciente.nombre} ${paciente.apellido}`);
                              }}
                              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white py-3 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2"
                            >
                              <Download className="w-5 h-5" />
                              <span>Descargar Reporte Individual</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal de Análisis */}
      {modalAnalisis.visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={cerrarModales}>
          <div 
            className={`${cardBg} rounded-2xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header del modal */}
            <div className={`flex items-center justify-between p-6 border-b ${borderColor}`}>
              <div>
                <h2 className={`text-2xl font-bold ${textClass}`}>Análisis Cognitivos</h2>
                {modalAnalisis.paciente && (
                  <p className={`text-sm ${textSecondary} mt-1`}>
                    {modalAnalisis.paciente.nombre} {modalAnalisis.paciente.apellido}
                  </p>
                )}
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
              {modalAnalisis.cargando ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className={textSecondary}>Cargando análisis...</p>
                </div>
              ) : modalAnalisis.analisis.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className={`w-16 h-16 ${textSecondary} mx-auto mb-4`} />
                  <p className={`text-lg ${textClass} mb-2`}>No hay análisis disponibles</p>
                  <p className={textSecondary}>Este paciente aún no tiene análisis cognitivos registrados.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {modalAnalisis.analisis.map((analisis: any, index: number) => {
                    const id = analisis.id || analisis.Id || index;
                    // Invertir el número para que el más reciente sea el último y la línea base sea #1
                    const numeroAnalisis = modalAnalisis.analisis.length - index;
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
                    const tiempoRespuesta = analisis.tiempoRespuestaSeg ?? analisis.TiempoRespuestaSeg ?? analisis.tiempo_respuesta_seg ?? 0;

                    return (
                      <div key={id} className={`${darkMode ? 'bg-gray-700/30' : 'bg-gray-50'} rounded-xl p-6 border ${borderColor}`}>
                        {/* Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2 flex-wrap gap-2">
                              <h4 className={`text-lg font-semibold ${textClass}`}>Análisis #{numeroAnalisis}</h4>
                              
                              {esLineaBase && (
                                <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-semibold rounded-full">
                                  Línea Base
                                </span>
                              )}
                              
                              {deterioro && (
                                <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-semibold rounded-full">
                                  Deterioro Detectado
                                </span>
                              )}
                              
                              {nivelCambio && (
                                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                                  nivelCambio === 'estable' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                                  nivelCambio === 'leve' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                                  nivelCambio === 'moderado' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' :
                                  'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                }`}>
                                  {nivelCambio.charAt(0).toUpperCase() + nivelCambio.slice(1)}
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
                            <p className={`text-xs ${textSecondary}`}>Score Global</p>
                            {!esLineaBase && modalAnalisis.analisis.length > 0 && (() => {
                              // Buscar la línea base (primer análisis)
                              const lineaBase = modalAnalisis.analisis.find((a: any) => 
                                a.esLineaBase || a.EsLineaBase || a.es_linea_base
                              );
                              if (lineaBase) {
                                const scoreLineaBase = lineaBase.scoreGlobal ?? lineaBase.ScoreGlobal ?? lineaBase.score_global ?? 0;
                                const diferencia = scoreGlobal - scoreLineaBase;
                                if (diferencia !== 0) {
                                  return (
                                    <p className={`text-xs mt-1 ${diferencia > 0 ? 'text-green-500' : 'text-red-500'}`}>
                                      {diferencia > 0 ? '+' : ''}{diferencia.toFixed(1)}% vs línea base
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
                            <p className={`text-xs ${textSecondary}`}>Semántico</p>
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
                            <p className={`text-xs ${textSecondary}`}>Coherencia</p>
                          </div>
                        </div>

                        {/* Información adicional */}
                        <div className="grid grid-cols-2 gap-3 mb-4">
                          <div className={`p-2 rounded ${darkMode ? 'bg-gray-800/50' : 'bg-white'}`}>
                            <p className={`text-xs ${textSecondary}`}>Falsos Objetos</p>
                            <p className={`text-sm font-bold ${falsosObjetos > 0 ? 'text-red-500' : 'text-green-500'}`}>{falsosObjetos}</p>
                          </div>
                          <div className={`p-2 rounded ${darkMode ? 'bg-gray-800/50' : 'bg-white'}`}>
                            <p className={`text-xs ${textSecondary}`}>Tiempo Respuesta</p>
                            <p className={`text-sm font-bold ${textClass}`}>{tiempoRespuesta}s</p>
                          </div>
                        </div>

                        {/* Descripciones */}
                        <div className="space-y-3">
                          <div>
                            <p className={`text-xs font-semibold ${textSecondary} mb-1`}>Descripción Real</p>
                            <p className={`${textClass} text-sm`}>{descripcionReal}</p>
                          </div>

                          <div>
                            <p className={`text-xs font-semibold ${textSecondary} mb-1`}>Descripción del Paciente</p>
                            <p className={`${textClass} text-sm`}>{descripcionDada}</p>
                          </div>

                          {observaciones && (
                            <div className={`p-3 rounded-lg ${darkMode ? 'bg-blue-900/20 border border-blue-700/30' : 'bg-blue-50 border border-blue-200'}`}>
                              <p className={`text-xs font-semibold ${textSecondary} mb-1`}>Observaciones Clínicas</p>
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

      {/* Modal de Evaluaciones */}
      {modalEvaluaciones.visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={cerrarModales}>
          <div 
            className={`${cardBg} rounded-2xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header del modal */}
            <div className={`flex items-center justify-between p-6 border-b ${borderColor}`}>
              <div>
                <h2 className={`text-2xl font-bold ${textClass}`}>Evaluaciones Completas</h2>
                {modalEvaluaciones.paciente && (
                  <p className={`text-sm ${textSecondary} mt-1`}>
                    {modalEvaluaciones.paciente.nombre} {modalEvaluaciones.paciente.apellido}
                  </p>
                )}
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
              {modalEvaluaciones.cargando ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className={textSecondary}>Cargando evaluaciones...</p>
                </div>
              ) : modalEvaluaciones.evaluaciones.length === 0 ? (
                <div className="text-center py-12">
                  <Activity className={`w-16 h-16 ${textSecondary} mx-auto mb-4`} />
                  <p className={`text-lg ${textClass} mb-2`}>No hay evaluaciones disponibles</p>
                  <p className={textSecondary}>Este paciente aún no tiene evaluaciones completas registradas.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {modalEvaluaciones.evaluaciones.map((evaluacion: any, index: number) => {
                    const id = evaluacion.id || evaluacion.Id || index;
                    // Invertir el número para que la más reciente sea la última y la primera sea #1
                    const numeroEvaluacion = modalEvaluaciones.evaluaciones.length - index;
                    const fecha = evaluacion.fechaEvaluacion || evaluacion.FechaEvaluacion || evaluacion.fecha_evaluacion || 'N/A';
                    const scorePromedio = evaluacion.scoreGlobalPromedio ?? evaluacion.ScoreGlobalPromedio ?? evaluacion.score_global_promedio ?? 0;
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
                                <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-semibold rounded-full">
                                  Deterioro Detectado
                                </span>
                              ) : (
                                <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold rounded-full">
                                  Estable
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
                          <div className="text-right">
                            <div className={`text-3xl font-bold ${scorePromedio >= 70 ? 'text-green-500' : scorePromedio >= 40 ? 'text-yellow-500' : 'text-red-500'}`}>
                              {scorePromedio}%
                            </div>
                            <p className={`text-xs ${textSecondary}`}>Score Promedio</p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {Array.isArray(categorias) && categorias.length > 0 && (
                            <div>
                              <p className={`text-xs font-semibold ${textSecondary} mb-2`}>Categorías Predominantes</p>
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
                              <p className={`text-xs font-semibold ${textSecondary} mb-1`}>Observaciones Generales</p>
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

      {/* Modal de Línea Base */}
      {modalLineaBase.visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={cerrarModales}>
          <div 
            className={`${cardBg} rounded-2xl shadow-2xl max-w-md w-full`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header del modal */}
            <div className={`flex items-center justify-between p-6 border-b ${borderColor}`}>
              <div>
                <h2 className={`text-2xl font-bold ${textClass}`}>Línea Base</h2>
                {modalLineaBase.paciente && (
                  <p className={`text-sm ${textSecondary} mt-1`}>
                    {modalLineaBase.paciente.nombre} {modalLineaBase.paciente.apellido}
                  </p>
                )}
              </div>
              <button
                onClick={cerrarModales}
                className={`p-2 rounded-lg transition-all ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Contenido del modal */}
            <div className="p-6">
              {modalLineaBase.cargando ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className={textSecondary}>Verificando línea base...</p>
                </div>
              ) : (
                <div className="text-center py-8">
                  {modalLineaBase.tieneLineaBase ? (
                    <>
                      <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
                      </div>
                      <h3 className={`text-xl font-bold ${textClass} mb-2`}>Línea Base Establecida</h3>
                      <p className={textSecondary}>
                        Este paciente tiene su primera evaluación (línea base) registrada.
                        Se pueden realizar comparaciones con evaluaciones futuras.
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="w-20 h-20 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="w-12 h-12 text-orange-600 dark:text-orange-400" />
                      </div>
                      <h3 className={`text-xl font-bold ${textClass} mb-2`}>Sin Línea Base</h3>
                      <p className={textSecondary}>
                        Este paciente aún no tiene su primera evaluación (línea base) establecida.
                        Se recomienda realizar una evaluación inicial para establecer un punto de referencia.
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
