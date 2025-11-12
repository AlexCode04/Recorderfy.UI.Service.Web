"use client";

import React, { useState } from 'react';
import { Heart, Upload, X, ArrowLeft, Save, Image as ImageIcon, Plus, Trash2, Moon, Sun, AlertCircle, CheckCircle, Camera, Eye, ChevronLeft, ChevronRight, Edit, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface FotoBanco {
  id: string;
  imagenUrl: string;
  descripcion: string;
  nombreOriginal: string;
  nombreAsignado?: string;
  fechaCreacion: string;
  pacienteId: string;
  cuidadorId: string;
}

interface NuevaFoto {
  imagen: File | null;
  imagenPreview: string;
  descripcion: string;
}

interface EditarFoto {
  id: string;
  nombreAsignado: string;
  descripcion: string;
}

export default function BancoFotos() {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const [fotosBanco, setFotosBanco] = useState<FotoBanco[]>([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalVerFoto, setModalVerFoto] = useState<FotoBanco | null>(null);
  const [modalEditarFoto, setModalEditarFoto] = useState<EditarFoto | null>(null);
  const [nuevaFoto, setNuevaFoto] = useState<NuevaFoto>({
    imagen: null,
    imagenPreview: '',
    descripcion: ''
  });
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
  
  // Estados para modales de confirmación
  const [modalConfirmarEliminar, setModalConfirmarEliminar] = useState<string | null>(null);
  const [modalConfirmarActualizar, setModalConfirmarActualizar] = useState(false);
  
  // Paginación
  const [paginaActual, setPaginaActual] = useState(1);
  const fotosPorPagina = 12;

  React.useEffect(() => {
    const mode = localStorage.getItem('darkMode');
    setDarkMode(mode === 'true');
    cargarBancoFotos();
  }, []);

  const cargarBancoFotos = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';
      const usuarioId = localStorage.getItem('userId') || '3fa85f64-5717-4562-b3fc-2c963f66afa6';

      // Cargar fotos del backend
      const response = await fetch(`${baseUrl}/fotos/user/${usuarioId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      if (response.ok) {
        const resultado = await response.json();
        
        // Verificar que la respuesta tiene la estructura esperada
        if (resultado.success && Array.isArray(resultado.data)) {
          const fotosMapeadas: FotoBanco[] = resultado.data.map((foto: any) => ({
            id: foto.Id,
            imagenUrl: foto.AccessUrl,
            descripcion: foto.Descripcion,
            nombreOriginal: foto.NombreOriginal,
            nombreAsignado: foto.NombreAsignado,
            fechaCreacion: foto.CreadoEn,
            pacienteId: localStorage.getItem('pacienteId') || '1',
            cuidadorId: localStorage.getItem('cuidadorId') || '1'
          }));
          setFotosBanco(fotosMapeadas);
        } else {
          console.log('Estructura de respuesta no válida');
          setFotosBanco([]);
        }
      } else {
        // Si falla, mostrar datos de ejemplo
        console.log('No se pudieron cargar fotos del backend, usando datos de ejemplo');
        const fotosEjemplo: FotoBanco[] = [
          { id: '1', imagenUrl: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=400', descripcion: 'María y yo en nuestra boda hace 40 años', nombreOriginal: 'boda.jpg', fechaCreacion: '2024-01-15', pacienteId: '1', cuidadorId: '1' },
          { id: '2', imagenUrl: 'https://images.unsplash.com/photo-1542042161784-26ab9e041e89?w=400', descripcion: 'Nuestra casa azul donde vivimos 30 años', nombreOriginal: 'casa.jpg', fechaCreacion: '2024-01-16', pacienteId: '1', cuidadorId: '1' },
          { id: '3', imagenUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400', descripcion: 'Mi hijo Carlos graduándose', nombreOriginal: 'graduacion.jpg', fechaCreacion: '2024-01-17', pacienteId: '1', cuidadorId: '1' },
        ];
        setFotosBanco(fotosEjemplo);
      }
    } catch (error) {
      console.error('Error al cargar fotos:', error);
    }
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', newMode.toString());
  };

  const abrirModal = () => {
    setModalAbierto(true);
    setNuevaFoto({ imagen: null, imagenPreview: '', descripcion: '' });
    setMensaje({ tipo: '', texto: '' });
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setNuevaFoto({ imagen: null, imagenPreview: '', descripcion: '' });
  };

  const solicitarEliminarFoto = (id: string) => {
    setModalConfirmarEliminar(id);
  };

  const cancelarEliminar = () => {
    setModalConfirmarEliminar(null);
  };

  const eliminarFoto = async () => {
    if (!modalConfirmarEliminar) return;
    
    const id = modalConfirmarEliminar;
    setLoading(true);
    
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';
      
      const response = await fetch(`${baseUrl}/fotos/delete/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      if (response.ok) {
        setFotosBanco(fotosBanco.filter(f => f.id !== id));
        setMensaje({ tipo: 'success', texto: 'Foto eliminada del banco' });
        setModalConfirmarEliminar(null);
      } else {
        throw new Error('Error al eliminar');
      }
    } catch (error) {
      console.error('Error:', error);
      setMensaje({ tipo: 'error', texto: 'Error al eliminar la foto' });
    } finally {
      setLoading(false);
    }
    
    setTimeout(() => setMensaje({ tipo: '', texto: '' }), 3000);
  };

  const abrirModalEditar = (foto: FotoBanco) => {
    setModalEditarFoto({
      id: foto.id,
      nombreAsignado: foto.nombreAsignado || foto.nombreOriginal,
      descripcion: foto.descripcion
    });
  };

  const cerrarModalEditar = () => {
    setModalEditarFoto(null);
  };

  const solicitarActualizarFoto = () => {
    if (!modalEditarFoto?.descripcion.trim()) {
      setMensaje({ tipo: 'error', texto: 'La descripción no puede estar vacía' });
      return;
    }
    setModalConfirmarActualizar(true);
  };

  const cancelarActualizar = () => {
    setModalConfirmarActualizar(false);
  };

  const actualizarFoto = async () => {
    if (!modalEditarFoto) return;

    setLoading(true);
    setMensaje({ tipo: '', texto: '' });
    setModalConfirmarActualizar(false);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';
      
      const response = await fetch(`${baseUrl}/fotos/update/${modalEditarFoto.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify({
          nombreAsignado: modalEditarFoto.nombreAsignado,
          descripcion: modalEditarFoto.descripcion
        })
      });

      if (!response.ok) {
        throw new Error('Error al actualizar');
      }

      // Actualizar en la lista local
      setFotosBanco(fotosBanco.map(f => 
        f.id === modalEditarFoto.id 
          ? { ...f, descripcion: modalEditarFoto.descripcion, nombreAsignado: modalEditarFoto.nombreAsignado }
          : f
      ));
      
      setMensaje({ tipo: 'success', texto: '¡Foto actualizada exitosamente!' });
      
      setTimeout(() => {
        cerrarModalEditar();
        setMensaje({ tipo: '', texto: '' });
      }, 1500);
    } catch (error) {
      console.error('Error:', error);
      setMensaje({ tipo: 'error', texto: 'Error al actualizar la foto. Intenta de nuevo.' });
    } finally {
      setLoading(false);
    }
  };

  const handleImagenChange = (file: File | null) => {
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setMensaje({ tipo: 'error', texto: 'La imagen no debe superar 5MB' });
      return;
    }

    if (!file.type.startsWith('image/')) {
      setMensaje({ tipo: 'error', texto: 'Solo se permiten archivos de imagen' });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setNuevaFoto({
        ...nuevaFoto,
        imagen: file,
        imagenPreview: reader.result as string
      });
    };
    reader.readAsDataURL(file);
  };

  const guardarFotoEnBanco = async () => {
    if (!nuevaFoto.imagen) {
      setMensaje({ tipo: 'error', texto: 'Debes seleccionar una imagen' });
      return;
    }

    if (!nuevaFoto.descripcion.trim()) {
      setMensaje({ tipo: 'error', texto: 'Debes agregar una descripción' });
      return;
    }

    setLoading(true);
    setMensaje({ tipo: '', texto: '' });

    try {
      const usuarioId = localStorage.getItem('userId') || '3fa85f64-5717-4562-b3fc-2c963f66afa6';
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/gateway';
      
      // 1. Primero guardamos la imagen en la carpeta public
      const formDataImagen = new FormData();
      formDataImagen.append('file', nuevaFoto.imagen);
      
      const uploadResponse = await fetch('/api/upload-foto', {
        method: 'POST',
        body: formDataImagen
      });

      if (!uploadResponse.ok) {
        throw new Error('Error al subir la imagen');
      }

      const { url: accessUrl } = await uploadResponse.json();
      
      // 2. Luego creamos el registro en el backend
      const timestamp = new Date().toISOString();
      const nombreAsignado = `foto-${Date.now()}-${nuevaFoto.imagen.name}`;
      
      const fotoData = {
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        usuarioId: usuarioId,
        tipoFoto: 'banco',
        accessUrl: accessUrl,
        nombreOriginal: nuevaFoto.imagen.name,
        nombreAsignado: nombreAsignado,
        descripcion: nuevaFoto.descripcion,
        metadata: JSON.stringify({
          size: nuevaFoto.imagen.size,
          type: nuevaFoto.imagen.type,
          uploadedAt: timestamp
        }),
        creadoEn: timestamp,
        actualizadoEn: timestamp
      };

      const response = await fetch(`${baseUrl}/fotos/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(fotoData)
      });

      if (!response.ok) {
        throw new Error('Error al guardar en el backend');
      }

      const fotoCreada = await response.json();

      // 3. Agregamos a la lista local
      const nuevaFotoBanco: FotoBanco = {
        id: fotoCreada.id || fotoData.id,
        imagenUrl: accessUrl,
        descripcion: nuevaFoto.descripcion,
        nombreOriginal: nuevaFoto.imagen.name,
        fechaCreacion: timestamp,
        pacienteId: localStorage.getItem('pacienteId') || '1',
        cuidadorId: localStorage.getItem('cuidadorId') || '1'
      };

      setFotosBanco([nuevaFotoBanco, ...fotosBanco]);
      setMensaje({ tipo: 'success', texto: '¡Foto agregada al banco exitosamente!' });
      
      setTimeout(() => {
        cerrarModal();
        setMensaje({ tipo: '', texto: '' });
      }, 1500);
    } catch (error) {
      console.error('Error:', error);
      setMensaje({ tipo: 'error', texto: 'Error al guardar la foto. Intenta de nuevo.' });
    } finally {
      setLoading(false);
    }
  };

  // Paginación
  const indexUltimaFoto = paginaActual * fotosPorPagina;
  const indexPrimeraFoto = indexUltimaFoto - fotosPorPagina;
  const fotosPaginaActual = fotosBanco.slice(indexPrimeraFoto, indexUltimaFoto);
  const totalPaginas = Math.ceil(fotosBanco.length / fotosPorPagina);

  const cambiarPagina = (numeroPagina: number) => {
    setPaginaActual(numeroPagina);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const bgClass = darkMode
    ? 'bg-gradient-to-br from-gray-900 via-teal-900 to-gray-900'
    : 'bg-gradient-to-br from-teal-50 via-emerald-50 to-green-50';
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
              <button
                onClick={() => router.push('/cuidador/dashboard')}
                className={`p-2 rounded-lg transition-all ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className={`text-xl font-bold ${textClass}`}>Banco de Fotos</h1>
                <p className={`text-xs ${textSecondary}`}>Gestión de fotos para ejercicios</p>
              </div>
            </div>
            <button
              onClick={toggleDarkMode}
              className={`p-2 rounded-lg transition-all ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Mensaje de alerta */}
        {mensaje.texto && (
          <div className={`mb-6 p-4 rounded-xl flex items-center space-x-3 ${
            mensaje.tipo === 'success'
              ? darkMode ? 'bg-green-900/30 border border-green-700' : 'bg-green-50 border border-green-200'
              : darkMode ? 'bg-red-900/30 border border-red-700' : 'bg-red-50 border border-red-200'
          }`}>
            {mensaje.tipo === 'success' ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-500" />
            )}
            <p className={`text-sm ${mensaje.tipo === 'success' ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
              {mensaje.texto}
            </p>
          </div>
        )}

        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h2 className={`text-3xl font-bold ${textClass} mb-2`}>Banco de Fotos</h2>
            <p className={textSecondary}>
              {fotosBanco.length} foto{fotosBanco.length !== 1 ? 's' : ''} en el banco
            </p>
          </div>
          <button
            onClick={abrirModal}
            className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white px-6 py-3 rounded-xl font-semibold transition-all flex items-center space-x-2 shadow-lg hover:shadow-xl"
          >
            <Plus className="w-5 h-5" />
            <span>Agregar Foto</span>
          </button>
        </div>

        {/* Galería de Fotos */}
        {fotosBanco.length === 0 ? (
          <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-xl border ${borderColor} p-12 text-center`}>
            <Camera className={`w-16 h-16 mx-auto mb-4 ${textSecondary}`} />
            <h3 className={`text-xl font-bold ${textClass} mb-2`}>No hay fotos en el banco</h3>
            <p className={`${textSecondary} mb-6`}>
              Comienza agregando fotos familiares significativas
            </p>
            <button
              onClick={abrirModal}
              className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white px-6 py-3 rounded-xl font-semibold transition-all inline-flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Agregar Primera Foto</span>
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {fotosPaginaActual.map((foto) => (
                <div key={foto.id} className={`${cardBg} backdrop-blur-xl rounded-xl shadow-lg border ${borderColor} overflow-hidden group hover:shadow-xl transition-all`}>
                  {/* Imagen */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={foto.imagenUrl}
                      alt={foto.descripcion}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-0 left-0 right-0 p-4 flex justify-between items-center">
                        <div className="flex gap-2">
                          <button
                            onClick={() => setModalVerFoto(foto)}
                            className="p-2 bg-white/90 hover:bg-white rounded-lg transition-all"
                          >
                            <Eye className="w-4 h-4 text-gray-900" />
                          </button>
                          <button
                            onClick={() => abrirModalEditar(foto)}
                            className="p-2 bg-blue-500/90 hover:bg-blue-500 text-white rounded-lg transition-all"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                        <button
                          onClick={() => solicitarEliminarFoto(foto.id)}
                          className="p-2 bg-red-500/90 hover:bg-red-500 text-white rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Info */}
                  <div className="p-4">
                    <p className={`text-sm ${textClass} font-medium mb-2 line-clamp-2`}>
                      {foto.descripcion}
                    </p>
                    <p className={`text-xs ${textSecondary}`}>
                      {new Date(foto.fechaCreacion).toLocaleDateString('es-ES', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Paginación */}
            {totalPaginas > 1 && (
              <div className="flex justify-center items-center space-x-2">
                <button
                  onClick={() => cambiarPagina(paginaActual - 1)}
                  disabled={paginaActual === 1}
                  className={`p-2 rounded-lg ${paginaActual === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-teal-100 dark:hover:bg-teal-900/30'} transition-all`}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                
                {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((numero) => (
                  <button
                    key={numero}
                    onClick={() => cambiarPagina(numero)}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                      paginaActual === numero
                        ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white'
                        : `${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'} ${textClass}`
                    }`}
                  >
                    {numero}
                  </button>
                ))}
                
                <button
                  onClick={() => cambiarPagina(paginaActual + 1)}
                  disabled={paginaActual === totalPaginas}
                  className={`p-2 rounded-lg ${paginaActual === totalPaginas ? 'opacity-50 cursor-not-allowed' : 'hover:bg-teal-100 dark:hover:bg-teal-900/30'} transition-all`}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal Agregar Foto */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-2xl border ${borderColor} max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className={`text-2xl font-bold ${textClass}`}>Agregar Nueva Foto</h3>
                <button
                  onClick={cerrarModal}
                  className={`p-2 rounded-lg transition-all ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Upload */}
              <div className="mb-6">
                <label className={`block text-sm font-medium ${textClass} mb-3`}>
                  Seleccionar Imagen
                </label>
                {!nuevaFoto.imagenPreview ? (
                  <div className={`border-2 border-dashed ${darkMode ? 'border-gray-600 hover:border-teal-500' : 'border-gray-300 hover:border-teal-400'} rounded-xl p-12 text-center transition-all cursor-pointer`}>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImagenChange(e.target.files?.[0] || null)}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <Upload className={`w-16 h-16 mx-auto mb-4 ${textSecondary}`} />
                      <p className={`text-lg ${textClass} mb-2`}>
                        Haz clic para subir una imagen
                      </p>
                      <p className={`text-sm ${textSecondary}`}>
                        PNG, JPG hasta 5MB
                      </p>
                    </label>
                  </div>
                ) : (
                  <div className="relative">
                    <img
                      src={nuevaFoto.imagenPreview}
                      alt="Preview"
                      className="w-full h-64 object-cover rounded-xl"
                    />
                    <button
                      onClick={() => setNuevaFoto({ ...nuevaFoto, imagen: null, imagenPreview: '' })}
                      className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Descripción */}
              <div className="mb-6">
                <label className={`block text-sm font-medium ${textClass} mb-3`}>
                  Descripción de la Foto
                </label>
                <textarea
                  value={nuevaFoto.descripcion}
                  onChange={(e) => setNuevaFoto({ ...nuevaFoto, descripcion: e.target.value })}
                  rows={6}
                  placeholder="Describe quién aparece, dónde fue tomada, en qué ocasión..."
                  className={`w-full px-4 py-3 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none`}
                />
                <p className={`text-xs ${textSecondary} mt-2`}>
                  {nuevaFoto.descripcion.length} caracteres
                </p>
              </div>

              {/* Botones */}
              <div className="flex gap-4">
                <button
                  onClick={cerrarModal}
                  className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} ${textClass} py-3 rounded-xl font-semibold transition-all`}
                >
                  Cancelar
                </button>
                <button
                  onClick={guardarFotoEnBanco}
                  disabled={loading || !nuevaFoto.imagen || !nuevaFoto.descripcion.trim()}
                  className="flex-1 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed text-white py-3 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      <span>Guardar en Banco</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ver Foto */}
      {modalVerFoto && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-2xl border ${borderColor} max-w-4xl w-full max-h-[90vh] overflow-y-auto`}>
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className={`text-xl font-bold ${textClass}`}>Detalles de la Foto</h3>
                <button
                  onClick={() => setModalVerFoto(null)}
                  className={`p-2 rounded-lg transition-all ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <img
                src={modalVerFoto.imagenUrl}
                alt={modalVerFoto.descripcion}
                className="w-full h-96 object-cover rounded-xl mb-4"
              />
              
              <div className={`${darkMode ? 'bg-gray-700/50' : 'bg-gray-100'} rounded-xl p-4`}>
                <p className={`text-sm font-semibold ${textClass} mb-2`}>Descripción:</p>
                <p className={`${textClass} mb-4`}>{modalVerFoto.descripcion}</p>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className={`${textSecondary}`}>Archivo:</p>
                    <p className={textClass}>{modalVerFoto.nombreOriginal}</p>
                  </div>
                  <div>
                    <p className={`${textSecondary}`}>Fecha:</p>
                    <p className={textClass}>
                      {new Date(modalVerFoto.fechaCreacion).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Foto */}
      {modalEditarFoto && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-2xl border ${borderColor} max-w-2xl w-full`}>
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className={`text-2xl font-bold ${textClass}`}>Editar Foto</h3>
                <button
                  onClick={cerrarModalEditar}
                  className={`p-2 rounded-lg transition-all ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Nombre Asignado */}
              <div className="mb-6">
                <label className={`block text-sm font-medium ${textClass} mb-3`}>
                  Nombre del Archivo
                </label>
                <input
                  type="text"
                  value={modalEditarFoto.nombreAsignado}
                  onChange={(e) => setModalEditarFoto({ ...modalEditarFoto, nombreAsignado: e.target.value })}
                  placeholder="Nombre del archivo..."
                  className={`w-full px-4 py-3 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-teal-500`}
                />
              </div>

              {/* Descripción */}
              <div className="mb-6">
                <label className={`block text-sm font-medium ${textClass} mb-3`}>
                  Descripción de la Foto
                </label>
                <textarea
                  value={modalEditarFoto.descripcion}
                  onChange={(e) => setModalEditarFoto({ ...modalEditarFoto, descripcion: e.target.value })}
                  rows={6}
                  placeholder="Describe quién aparece, dónde fue tomada, en qué ocasión..."
                  className={`w-full px-4 py-3 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} border rounded-xl ${textClass} focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none`}
                />
                <p className={`text-xs ${textSecondary} mt-2`}>
                  {modalEditarFoto.descripcion.length} caracteres
                </p>
              </div>

              {/* Botones */}
              <div className="flex gap-4">
                <button
                  onClick={cerrarModalEditar}
                  className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} ${textClass} py-3 rounded-xl font-semibold transition-all`}
                >
                  Cancelar
                </button>
                <button
                  onClick={solicitarActualizarFoto}
                  disabled={loading || !modalEditarFoto.descripcion.trim()}
                  className="flex-1 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed text-white py-3 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      <span>Actualizar</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmar Eliminar */}
      {modalConfirmarEliminar && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-60 flex items-center justify-center p-4">
          <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-2xl border ${borderColor} max-w-md w-full`}>
            <div className="p-6">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
                  <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
                </div>
                
                <h3 className={`text-xl font-bold ${textClass} mb-2`}>
                  ¿Eliminar esta foto?
                </h3>
                <p className={`${textSecondary} mb-6`}>
                  Esta acción no se puede deshacer. La foto será eliminada permanentemente del banco.
                </p>

                <div className="flex gap-3 w-full">
                  <button
                    onClick={cancelarEliminar}
                    disabled={loading}
                    className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} ${textClass} py-3 rounded-xl font-semibold transition-all disabled:opacity-50`}
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={eliminarFoto}
                    disabled={loading}
                    className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white py-3 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Trash2 className="w-5 h-5" />
                        <span>Eliminar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmar Actualizar */}
      {modalConfirmarActualizar && modalEditarFoto && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-60 flex items-center justify-center p-4">
          <div className={`${cardBg} backdrop-blur-xl rounded-2xl shadow-2xl border ${borderColor} max-w-md w-full`}>
            <div className="p-6">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4">
                  <AlertTriangle className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                
                <h3 className={`text-xl font-bold ${textClass} mb-2`}>
                  ¿Actualizar información?
                </h3>
                <p className={`${textSecondary} mb-6`}>
                  Se actualizarán el nombre y la descripción de esta foto.
                </p>

                <div className="flex gap-3 w-full">
                  <button
                    onClick={cancelarActualizar}
                    disabled={loading}
                    className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} ${textClass} py-3 rounded-xl font-semibold transition-all disabled:opacity-50`}
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={actualizarFoto}
                    disabled={loading}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-3 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        <span>Confirmar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
