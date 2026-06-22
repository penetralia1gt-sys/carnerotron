/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  User, Briefcase, Building, CreditCard, Calendar, Mail, 
  Phone, Upload, Heart, Camera, Download, Printer, 
  Trash2, Edit3, PlusCircle, Sparkles, Layers, Search, 
  FileSpreadsheet, Undo2, ChevronRight, Eye, RefreshCw
} from 'lucide-react';
import CarnetRender from './components/CarnetRender';
import WebcamModal from './components/WebcamModal';
import BulkImportModal from './components/BulkImportModal';
import { CarnetData, TemplateId, TEMPLATES, PRESET_COLORS } from './types';
import { toPng } from 'html-to-image';

// Perfil por defecto inicial
const DEFAULT_CARD: CarnetData = {
  id: 'default-card-id',
  fullName: 'Laura Martínez',
  role: 'Directora de Ciberseguridad',
  company: 'NEXUS TECHNOLOGY',
  employeeId: 'EMP-2026-X8',
  bloodType: 'O+',
  avatar: '', // El renderizador generará un avatar por defecto usando iniciales
  qrValue: 'CONF-L-MARTINEZ-NEXUS-2026',
  issueDate: '17/06/2026',
  expiryDate: '17/06/2029',
  phone: '+34 622 189 028',
  email: 'l.martinez@nexustech.io',
  themeColor: '#1e40af', // azul ejecutivo por defecto
  templateId: 'modern-vertical'
};

// Mocks rápidos para rellenar
const PRESET_DEMOS: Record<string, Partial<CarnetData>> = {
  corporativo: {
    fullName: 'Laura Martínez',
    role: 'Directora de Ciberseguridad',
    company: 'NEXUS TECHNOLOGY',
    employeeId: 'EMP-26-X8',
    bloodType: 'O+',
    avatar: '',
    qrValue: 'CONF-L-MARTINEZ-NEXUS-2026',
    issueDate: '17/06/2026',
    expiryDate: '17/06/2029',
    phone: '+34 622 189 028',
    email: 'l.martinez@nexustech.io',
    themeColor: '#1e40af',
    templateId: 'modern-vertical'
  },
  vip: {
    fullName: 'David Hassel',
    role: 'Conferencista Magistral',
    company: 'METAVERSO SUMMIT',
    employeeId: 'PASS-VIP-991',
    bloodType: 'A-',
    avatar: '',
    qrValue: 'https://metaversosummit.com/vip/david-hassel',
    issueDate: '11/09/2026',
    expiryDate: '13/09/2026',
    phone: '+1 (555) 0192-33',
    email: 'dhassel@metaevent.org',
    themeColor: '#6b21a8',
    templateId: 'event-horizontal'
  },
  academico: {
    fullName: 'Sofía Isabel Ruiz',
    role: 'Estudiante Ingeniería',
    company: 'POLYTECHNIC UNIVERSITY',
    employeeId: 'ALUM-2026-884',
    bloodType: 'B+',
    avatar: '',
    qrValue: 'STUDENT::SOFIA-ISABEL-RUIZ::2026',
    issueDate: '01/02/2026',
    expiryDate: '01/02/2031',
    phone: '+34 611 992 381',
    email: 's.ruiz@student.poly.edu',
    themeColor: '#065f46',
    templateId: 'student-vertical'
  },
  tech: {
    fullName: 'Neo Hackman',
    role: 'Core Systems Architect',
    company: 'CYBERPUNK LABS',
    employeeId: 'CORE-808-V6',
    bloodType: 'AB+',
    avatar: '',
    qrValue: 'DECRYPT-TOKEN-SHIELD6-X',
    issueDate: '17/06/2026',
    expiryDate: '17/06/2031',
    phone: '+0 10101 0101',
    email: 'neo@cyberlabs.net',
    themeColor: '#06b6d4', // Cian Neón
    templateId: 'tech-neon'
  }
};

export default function App() {
  // Estado para el carnet activo en el editor
  const [activeCard, setActiveCard] = useState<CarnetData>(() => {
    const saved = localStorage.getItem('activeCard');
    return saved ? JSON.parse(saved) : DEFAULT_CARD;
  });

  // Estado para la lista completa de carnets guardados
  const [savedCards, setSavedCards] = useState<CarnetData[]>(() => {
    const saved = localStorage.getItem('savedCards');
    return saved ? JSON.parse(saved) : [DEFAULT_CARD];
  });

  // Modales
  const [isWebcamOpen, setIsWebcamOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);

  // Filtros y búsquedas en la lista
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTemplate, setFilterTemplate] = useState<string>('all');

  // Estado del cargador de imágenes y del exportador
  const [imageLoading, setImageLoading] = useState(false);
  const [isExporting, setIsExporting] = useState<string | null>(null);

  // Modo de impresión masiva (full screen printable sheet)
  const [bulkPrintMode, setBulkPrintMode] = useState(false);

  // Sincronizar cambios del carnet activo con localStorage
  useEffect(() => {
    localStorage.setItem('activeCard', JSON.stringify(activeCard));
  }, [activeCard]);

  // Sincronizar lista de carnets guardados con localStorage
  useEffect(() => {
    localStorage.setItem('savedCards', JSON.stringify(savedCards));
  }, [savedCards]);

  // Manejar el cambio de campo de texto en el formulario
  const handleInputChange = (field: keyof CarnetData, value: string) => {
    setActiveCard(prev => {
      const updated = { ...prev, [field]: value };
      
      // Si actualizamos Nombre o ID de Empleado, sugerimos un QR Code correlativo por practicidad
      if (field === 'fullName' && !prev.qrValue.startsWith('http')) {
        updated.qrValue = `${value} | ID: ${prev.employeeId}`;
      } else if (field === 'employeeId' && !prev.qrValue.startsWith('http')) {
        updated.qrValue = `${prev.fullName} | ID: ${value}`;
      }
      
      return updated;
    });
  };

  // Cargar un demo rápido para prellenar
  const loadPreset = (presetName: string) => {
    const preset = PRESET_DEMOS[presetName];
    if (preset) {
      setActiveCard({
        ...activeCard,
        ...preset,
        id: 'default-card-id' // Mantener id del preview flotante
      });
    }
  };

  // Guardar el carnet editado actual en el registro general
  const handleSaveCard = () => {
    // Si es el id por defecto 'default-card-id', forzamos la creación de una nueva credencial con un nuevo ID único
    const cardIdToSave = activeCard.id === 'default-card-id' 
      ? `carnet-${Date.now()}` 
      : activeCard.id;

    const cardToSave: CarnetData = {
      ...activeCard,
      id: cardIdToSave
    };

    setSavedCards(prev => {
      const index = prev.findIndex(c => c.id === cardIdToSave);
      if (index >= 0) {
        // Modificación de carnet ya existente
        const updated = [...prev];
        updated[index] = cardToSave;
        return updated;
      } else {
        // Nuevo carnet
        return [cardToSave, ...prev];
      }
    });

    // Resetear el editor para poder crear otro carnet nuevo, o bien dejar el editado con su nuevo ID guardado
    setActiveCard({
      ...cardToSave
    });
  };

  // Cargar carnet guardado al editor para editarlo
  const handleEditCard = (card: CarnetData) => {
    setActiveCard({ ...card });
    // Scroll fluido al formulario en móviles
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Eliminar carnet del registro
  const handleDeleteCard = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Evitar gatillar la edición al hacer clic en borrar
    if (confirm('¿Estás seguro de que deseas eliminar este carnet de tu registro?')) {
      setSavedCards(prev => prev.filter(c => c.id !== id));
      
      // Si el carnet activo es el eliminado, resetearlo al default
      if (activeCard.id === id) {
        setActiveCard({
          ...DEFAULT_CARD,
          id: 'default-card-id'
        });
      }
    }
  };

  // Crear una credencial en blanco nueva
  const handleNewCard = () => {
    const today = new Date();
    const expiry = new Date();
    expiry.setFullYear(today.getFullYear() + 3);

    const issueStr = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
    const expiryStr = `${String(expiry.getDate()).padStart(2, '0')}/${String(expiry.getMonth() + 1).padStart(2, '0')}/${expiry.getFullYear()}`;

    setActiveCard({
      id: 'default-card-id',
      fullName: '',
      role: '',
      company: '',
      employeeId: '',
      bloodType: 'O+',
      avatar: '',
      qrValue: '',
      issueDate: issueStr,
      expiryDate: expiryStr,
      phone: '',
      email: '',
      themeColor: '#1e40af',
      templateId: 'modern-vertical'
    });
  };

  // Subir imagen desde disco local (convertir a base64 para permanencia fácil)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageLoading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        handleInputChange('avatar', reader.result as string);
        setImageLoading(false);
      };
      reader.onerror = () => {
        alert('Error cargando la foto.');
        setImageLoading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  // Cámara web: recibir foto tomada
  const handleWebcamCapture = (base64Img: string) => {
    handleInputChange('avatar', base64Img);
  };

  // Importar lote masivo procesado por BulkImportModal
  const handleBulkImport = (newRows: Omit<CarnetData, 'id' | 'avatar'>[]) => {
    const formattedRows: CarnetData[] = newRows.map((row, i) => ({
      ...row,
      id: `carnet-bulk-${Date.now()}-${i}`,
      avatar: '' // Sin avatar inicial
    }));

    setSavedCards(prev => [...formattedRows, ...prev]);
    
    // Cargar la primera credencial importada al editor por conveniencia
    if (formattedRows.length > 0) {
      setActiveCard(formattedRows[0]);
    }
  };

  // Descargar Carnet Individual en PNG transparente (alta definición)
  const downloadPng = async (idElemento: string, nombreArchivo: string) => {
    setIsExporting(idElemento);
    // Agregamos una pausa para garantizar que los elementos de imagen y fuentes se procesen
    await new Promise(resolve => setTimeout(resolve, 400));
    
    const node = document.getElementById(idElemento);
    if (!node) {
      alert('Error: No se encontró el carnet para exportación.');
      setIsExporting(null);
      return;
    }

    try {
      const dataUrl = await toPng(node, {
        quality: 0.98,
        pixelRatio: 2.8, // multiplicador para calidad súper nítida y listo para impresión
        cacheBust: true,
      });

      const fileNameClean = nombreArchivo
        ? nombreArchivo.toLowerCase().trim().replace(/[^a-z0-9]+/g, '_')
        : 'identificacion';

      const link = document.createElement('a');
      link.download = `${fileNameClean}_badge.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Error generando PNG:', error);
      alert('Ocurrió un error al convertir el carnet a imagen. Inténtelo de nuevo.');
    } finally {
      setIsExporting(null);
    }
  };

  // Iniciar impresión masiva para todo el lote actual filtrado
  const handleTriggerBulkPrint = () => {
    setBulkPrintMode(true);
    // Ejecutar llamada a imprimir después de un retardo para permitir que el grid de impresión termine de renderizarse
    setTimeout(() => {
      window.print();
    }, 1200);
  };

  // Limpiar todo el listado de carnets
  const handleClearRegistry = () => {
    if (confirm('¿Estás completamente seguro de borrar TODO tu registro de carnets? Esta acción no se puede deshacer.')) {
      setSavedCards([]);
      setActiveCard({
        ...DEFAULT_CARD,
        id: 'default-card-id'
      });
    }
  };

  // Filtrar carnets de la lista
  const filteredCards = savedCards.filter(card => {
    const matchesSearch = 
      card.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      card.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      card.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      card.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesTemplate = filterTemplate === 'all' || card.templateId === filterTemplate;
    
    return matchesSearch && matchesTemplate;
  });

  // SI estamos en MODO IMPRESIÓN, devolvemos una vista súper minimalista optimizada puramente para CSS de página impresa
  if (bulkPrintMode) {
    return (
      <div className="min-h-screen bg-white p-8 text-black flex flex-col justify-between">
        {/* Banner no imprimible para salir de este modo */}
        <div className="p-4 mb-8 bg-slate-900 text-white rounded-xl flex justify-between items-center print:hidden border border-slate-700 shadow-lg">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-emerald-400" />
            <div>
              <span className="font-bold">Vista de Impresión Masiva Activa</span>
              <p className="text-xs text-slate-300">Si el panel de impresión no apareció, haz clic en Imprimir abajo. El fondo de color se habilita marcando 'Gráficos de fondo' en las opciones de impresión de tu navegador.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 font-bold rounded-lg text-xs transition-all"
            >
              Imprimir Lote (Ctrl + P)
            </button>
            <button
              onClick={() => setBulkPrintMode(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 font-bold rounded-lg text-xs border border-slate-600 transition-all flex items-center gap-1"
            >
              <Undo2 className="w-3.5 h-3.5" /> Salir de Modo Impresión
            </button>
          </div>
        </div>

        {/* Rejilla de carnets para imprimir */}
        {filteredCards.length === 0 ? (
          <div className="text-center p-12 py-32 border-2 border-dashed border-stone-200 rounded-3xl text-stone-400">
            No hay carnets en el registro actual para imprimir. Agrega algunos o remueve filtros de búsqueda.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-12 gap-x-6 justify-items-center items-center">
            {filteredCards.map((card, i) => (
              <div 
                key={card.id} 
                className="print:break-inside-avoid print:my-4 flex flex-col items-center gap-2 border border-stone-100 p-2 rounded-2xl bg-stone-50/10"
              >
                {/* ID de carnet para renderizar */}
                <CarnetRender data={card} cardId={`print-render-${card.id}`} />
                <span className="text-[10px] font-mono text-stone-400 font-bold shrink-0 uppercase tracking-widest print:hidden">
                  Mina {i + 1} - {card.fullName || 'Sin Nombre'} ({card.employeeId || 'Sin ID'})
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 text-center text-xs font-mono text-stone-300 print:hidden">
          Fin del Lote de Impresión. Generado por Creador de Carnets QR automáticos.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-600 selection:text-white relative overflow-hidden flex flex-col">
      {/* Animated-style mesh background mesh */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/25 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-cyan-500/15 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-fuchsia-600/15 rounded-full blur-[100px] pointer-events-none"></div>
      
      {/* HEADER DE MARCA */}
      <header className="relative z-40 px-6 py-5 border-b border-white/10 backdrop-blur-md bg-white/5 sticky top-0 flex justify-between items-center">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-cyan-400 rounded-xl flex items-center justify-center p-2 shadow-lg shadow-indigo-500/20">
              <PlusCircle className="w-full h-full text-white" />
            </div>
            <div className="text-left">
              <span className="text-[10px] font-black tracking-[0.25em] text-cyan-400 uppercase font-mono">WORKSPACE TOOL</span>
              <h1 className="text-lg font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 leading-none mt-0.5">Identix Pro</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsBulkOpen(true)}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded-xl font-bold text-xs transition-all duration-200 flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-cyan-400" /> Importación Masiva (Lote)
            </button>
            <button
              onClick={handleNewCard}
              className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl font-bold text-xs transition-all duration-200 flex items-center gap-2 shadow-xl shadow-indigo-600/30 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" /> Crear Nuevo Vacío
            </button>
          </div>
        </div>
      </header>

      {/* DASHBOARD GRID */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* SECCIÓN SUPERIOR: CREADOR Y PREVISUALIZADOR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* COLUMNA EDITORA (7 DE 12 COL) */}
          <div className="lg:col-span-7 bg-white/10 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 space-y-6 shadow-2xl relative z-20">
            
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <div className="flex items-center gap-2 text-left">
                <span className="w-1.5 h-6 bg-indigo-500 rounded-full"></span>
                <h2 className="text-base font-bold text-white">Detalles del Carnet</h2>
              </div>
              
              {/* Presets de Prueba de datos */}
              <div className="flex items-center gap-1 w-full max-w-[340px] shrink-0 justify-end">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mr-1">Rellenar plantilla:</span>
                <button 
                  onClick={() => loadPreset('corporativo')}
                  className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-[9px] font-bold text-slate-200 border border-white/10 transition cursor-pointer"
                >Corporativo</button>
                <button 
                  onClick={() => loadPreset('vip')}
                  className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-[9px] font-bold text-slate-200 border border-white/10 transition cursor-pointer"
                >Evento VIP</button>
                <button 
                  onClick={() => loadPreset('academico')}
                  className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-[9px] font-bold text-slate-200 border border-white/10 transition cursor-pointer"
                >Académico</button>
                <button 
                  onClick={() => loadPreset('tech')}
                  className="px-2 py-1 bg-white/10 hover:bg-indigo-500/30 rounded text-[9px] font-bold text-cyan-400 border border-cyan-500/20 transition cursor-pointer"
                >NeoDark</button>
              </div>
            </div>

            {/* SECCIÓN FOTO DE PERFIL */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest text-left block">
                Foto de Perfil del Carnet
              </label>
              
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                {/* Miniatura actual */}
                <div className="w-20 h-20 rounded-full overflow-hidden bg-slate-900/60 border border-white/15 flex items-center justify-center shrink-0">
                  {activeCard.avatar ? (
                    <img referrerPolicy="no-referrer" src={activeCard.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-xs font-bold font-mono text-slate-400">ID FOTO</div>
                  )}
                </div>

                {/* Acciones de foto */}
                <div className="flex-1 space-y-2 text-left w-full">
                  <div className="flex flex-wrap gap-2">
                    {/* Botón de subir archivo */}
                    <label className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-xs cursor-pointer transition flex items-center gap-1.5 border border-white/10">
                      <Upload className="w-3.5 h-3.5" />
                      Subir archivo de imagen
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>

                    {/* Botón de Cámara Web Viva */}
                    <button
                      onClick={() => setIsWebcamOpen(true)}
                      className="px-4 py-2 bg-indigo-500/20 hover:bg-indigo-500 text-indigo-200 hover:text-white border border-indigo-500/30 rounded-xl font-bold text-xs transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Tomar foto de cámara
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-405">
                    Se recomienda un encuadre de rostro cuadrado. Los formatos PNG o JPG son totalmente compatibles.
                  </p>
                </div>
              </div>
            </div>

            {/* FORMULARIO DE DETALLES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              
              {/* Nombre Completo */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <User className="w-3.5 h-3.5" /> Nombre Completo
                </label>
                <input
                  type="text"
                  value={activeCard.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  placeholder="Ej: Laura Martínez"
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none rounded-xl text-xs text-white placeholder-slate-400"
                />
              </div>

              {/* Cargo o Rol */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5" /> Cargo o Puesto
                </label>
                <input
                  type="text"
                  value={activeCard.role}
                  onChange={(e) => handleInputChange('role', e.target.value)}
                  placeholder="Ej: Directora de Ciberseguridad"
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none rounded-xl text-xs text-white placeholder-slate-400"
                />
              </div>

              {/* Nombre de la Compañía */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Building className="w-3.5 h-3.5" /> Empresa / Compañía / Institución
                </label>
                <input
                  type="text"
                  value={activeCard.company}
                  onChange={(e) => handleInputChange('company', e.target.value)}
                  placeholder="Ej: NEXUS Corp"
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none rounded-xl text-xs text-white placeholder-slate-400"
                />
              </div>

              {/* Número de Identificación */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5" /> ID de Empleado / Código Alumno
                </label>
                <input
                  type="text"
                  value={activeCard.employeeId}
                  onChange={(e) => handleInputChange('employeeId', e.target.value)}
                  placeholder="Ej: EMP-24A-981"
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none rounded-xl text-xs text-white font-mono placeholder-slate-400"
                />
              </div>

              {/* Fecha de Emisión */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Fecha de Emisión
                </label>
                <input
                  type="text"
                  value={activeCard.issueDate}
                  onChange={(e) => handleInputChange('issueDate', e.target.value)}
                  placeholder="DD/MM/AAAA"
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none rounded-xl text-xs text-white placeholder-slate-400"
                />
              </div>

              {/* Fecha de Expiración */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Fecha de Expiración
                </label>
                <input
                  type="text"
                  value={activeCard.expiryDate}
                  onChange={(e) => handleInputChange('expiryDate', e.target.value)}
                  placeholder="DD/MM/AAAA"
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none rounded-xl text-xs text-white placeholder-slate-400"
                />
              </div>

              {/* Correo Electrónico */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> Correo Electrónico
                </label>
                <input
                  type="email"
                  value={activeCard.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="Ej: l.martinez@nexus.com"
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none rounded-xl text-xs text-white placeholder-slate-400"
                />
              </div>

              {/* Teléfono */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> Teléfono de Contacto
                </label>
                <input
                  type="text"
                  value={activeCard.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="Ej: +34 600 000 000"
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none rounded-xl text-xs text-white placeholder-slate-400"
                />
              </div>

              {/* Tipo de Sangre */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5" /> Grupo Sanguíneo (Especial Emergencias)
                </label>
                <select
                  value={activeCard.bloodType}
                  onChange={(e) => handleInputChange('bloodType', e.target.value)}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none rounded-xl text-xs text-white cursor-pointer"
                >
                  <option className="bg-slate-950 text-white" value="O+">O Positivo (O+)</option>
                  <option className="bg-slate-950 text-white" value="O-">O Negativo (O-)</option>
                  <option className="bg-slate-950 text-white" value="A+">A Positivo (A+)</option>
                  <option className="bg-slate-950 text-white" value="A-">A Negativo (A-)</option>
                  <option className="bg-slate-950 text-white" value="B+">B Positivo (B+)</option>
                  <option className="bg-slate-950 text-white" value="B-">B Negativo (B-)</option>
                  <option className="bg-slate-950 text-white" value="AB+">AB Positivo (AB+)</option>
                  <option className="bg-slate-950 text-white" value="AB-">AB Negativo (AB-)</option>
                </select>
              </div>

              {/* Contenido Dinámico del QR Code */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" /> Contenido Codificado en QR
                </label>
                <input
                  type="text"
                  value={activeCard.qrValue}
                  onChange={(e) => handleInputChange('qrValue', e.target.value)}
                  placeholder="Ej: URL del perfil, vCard de contacto, id único"
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none rounded-xl text-xs text-white placeholder-slate-400"
                />
              </div>

            </div>

            {/* SECCIÓN DISEÑO Y ESTILIZACIÓN */}
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 space-y-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest text-left block">
                Plantilla de Diseño y Gamut de Color
              </span>

              {/* Selectores de plantilla */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {TEMPLATES.map(temp => (
                  <button
                    key={temp.id}
                    onClick={() => handleInputChange('templateId', temp.id)}
                    className={`p-3 rounded-xl border text-left transition text-xs relative cursor-pointer ${
                      activeCard.templateId === temp.id
                        ? 'bg-indigo-500/15 border-indigo-500/80 hover:border-indigo-400'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                    }`}
                  >
                    <span className="block font-bold text-white leading-tight">{temp.name}</span>
                    <span className="block text-[8px] text-slate-400 mt-1 capitalize">{temp.style === 'vertical' ? 'Vertical' : 'Horizontal'}</span>
                    {activeCard.templateId === temp.id && (
                      <div className="absolute right-2 top-2 w-1.5 h-1.5 rounded-full bg-indigo-400" />
                    )}
                  </button>
                ))}
              </div>

              {/* Selector de color */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 text-left">
                <span className="text-[11px] text-slate-400 font-medium">Color de Tema:</span>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_COLORS.map(color => (
                    <button
                      key={color.value}
                      onClick={() => handleInputChange('themeColor', color.value)}
                      title={color.name}
                      className={`w-6 h-6 rounded-full border transition-all cursor-pointer ${
                        activeCard.themeColor === color.value 
                          ? 'border-white scale-110 shadow-md transform' 
                          : 'border-transparent opacity-60 hover:opacity-100 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.value }}
                    />
                  ))}
                  
                  {/* Selector nativo libre */}
                  <div className="flex items-center gap-1 border border-white/10 px-2 py-0.5 rounded-full bg-slate-950/60">
                    <input
                      type="color"
                      value={activeCard.themeColor}
                      onChange={(e) => handleInputChange('themeColor', e.target.value)}
                      className="w-4 h-4 bg-transparent border-0 cursor-pointer p-0 shrink-0"
                    />
                    <span className="font-mono text-[9px] text-slate-400 font-bold">{activeCard.themeColor.toUpperCase()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* BARRA DE ACCIÓN PRINCIPAL DE CARNET */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-white/10">
              <button
                onClick={handleSaveCard}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/35 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                {activeCard.id === 'default-card-id' ? 'Guardar en el Registro' : 'Actualizar Credencial'}
              </button>

              {activeCard.id !== 'default-card-id' && (
                <button
                  onClick={handleNewCard}
                  className="py-3 px-4 bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10 rounded-xl font-bold text-xs transition cursor-pointer"
                >
                  Terminar Edición
                </button>
              )}
            </div>

          </div>

          {/* COLUMNA DE PREVISUALIZACIÓN VIVA Y EXPORTACIÓN (5 DE 12 COL) */}
          <div className="lg:col-span-5 flex flex-col items-center sticky top-24 self-start space-y-6">
            
            {/* Título flotante */}
            <div className="text-left py-1.5 px-3 bg-indigo-500/10 border border-indigo-500/20 rounded-full flex items-center gap-1.5 shadow-sm">
              <Eye className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-[10px] font-black tracking-widest text-indigo-300 uppercase font-mono">
                Previsualización en tiempo real
              </span>
            </div>

            {/* MARCO ESPECIAL DE CARNET PREVIEW */}
            <div className="relative p-2 bg-white/10 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-950/20 via-slate-900/40 to-cyan-950/20 pointer-events-none" />
              
              {/* Render de Carnet real */}
              <CarnetRender data={activeCard} cardId="active-carnet-preview" />

              {/* Botón rápido flotante para descargar PNG */}
              <div className="absolute top-4 right-4 z-15">
                <span className="bg-slate-950/80 border border-white/10 text-[9px] font-bold text-slate-400 px-2 py-1 rounded-md mb-2 shadow-md">
                  {TEMPLATES.find(t => t.id === activeCard.templateId)?.style.toUpperCase()}
                </span>
              </div>
            </div>

            {/* ACCIONES SOBRE EL ACTIVO */}
            <div className="w-full flex gap-3 max-w-[325px]">
              <button
                disabled={isExporting !== null}
                onClick={() => downloadPng('active-carnet-preview', activeCard.fullName || 'identificacion')}
                className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl border border-white/10 font-bold text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-650/25 disabled:opacity-50 cursor-pointer"
              >
                {isExporting === 'active-carnet-preview' ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 text-cyan-200" />
                    Descargar PNG
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  // Guardar primero si no está guardado
                  handleSaveCard();
                  // Forzar impresión del activo de inmediato
                  setSavedCards(prev => {
                    const exists = prev.some(c => c.id === activeCard.id);
                    if (!exists) {
                      return [activeCard, ...prev];
                    }
                    return prev;
                  });
                  setFilterTemplate(activeCard.templateId);
                  setSearchTerm(activeCard.fullName);
                  setTimeout(() => handleTriggerBulkPrint(), 500);
                }}
                className="py-3 px-4 bg-white/10 hover:bg-white/20 text-slate-200 rounded-xl border border-white/10 font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer"
                title="Imprimir credencial actual"
              >
                <Printer className="w-4 h-4 text-indigo-300" />
                Imprimir
              </button>
            </div>

          </div>

        </div>

        {/* REGISTRO DE CARNETS Y CONTROL DE IMPRESIÓN COMPLETA */}
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative z-20">
          
          {/* BARRA DE HERRAMIENTAS DEL REGISTRO */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-white/10 pb-5">
            <div className="text-left">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Layers className="w-5.5 h-5.5 text-indigo-400" />
                Credenciales Generadas ({filteredCards.length} de {savedCards.length})
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Colección almacenada de carnets. Puedes editarlos, borrarlos, descargarlos e imprimirlos en lote.
              </p>
            </div>

            {/* BOTONES DE LOTE */}
            {savedCards.length > 0 && (
              <div className="flex flex-wrap gap-2 w-full lg:w-auto">
                <button
                  onClick={handleTriggerBulkPrint}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white border border-white/10 rounded-xl font-bold text-xs transition-all duration-200 flex items-center gap-1.5 shadow-sm cursor-pointer"
                  title="Abre el asistente de impresión A4 para todo el lote"
                >
                  <Printer className="w-4 h-4 text-cyan-200" /> Imprimir Hoja Completa ({filteredCards.length})
                </button>
                <button
                  onClick={handleClearRegistry}
                  className="px-4 py-2 bg-red-500/15 hover:bg-red-650 text-red-200 hover:text-white border border-red-500/25 rounded-xl font-bold text-xs transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" /> Limpiar Registro
                </button>
              </div>
            )}
          </div>

          {/* BUSCADOR Y FILTROS */}
          <div className="flex flex-col sm:flex-row gap-3 items-center">
            {/* Buscador de texto */}
            <div className="relative w-full sm:flex-1 text-slate-400">
              <Search className="w-4.5 h-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300" />
              <input
                type="text"
                placeholder="Buscar por nombre, cargo, empresa o código ID..."
                className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none rounded-xl text-xs text-sh-200 placeholder-slate-400"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Filtrar por Plantilla */}
            <select
              value={filterTemplate}
              onChange={(e) => setFilterTemplate(e.target.value)}
              className="w-full sm:w-56 px-4 py-2.5 bg-white/5 border border-white/10 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none rounded-xl text-xs text-white cursor-pointer"
            >
              <option className="bg-slate-950 text-white" value="all">Todas las Plantillas</option>
              {TEMPLATES.map(t => (
                <option className="bg-slate-950 text-white" key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          {/* LISTA DE GRIDS DE CARNET EN EL REGISTRO */}
          {filteredCards.length === 0 ? (
            <div className="border-2 border-dashed border-slate-900 rounded-2xl p-12 py-18 text-center text-slate-500 flex flex-col items-center justify-center space-y-3">
              <div className="p-3 bg-slate-950 text-slate-700 rounded-2xl">
                <Layers className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-300">No se encontraron carnets</p>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  {savedCards.length === 0 
                    ? 'No hay registros guardados en tu sistema local. Comienza editando arriba y guárdalo, o importa un listado.' 
                    : 'Ajusta tus filtros o términos de búsqueda para encontrar lo que buscas.'}
                </p>
              </div>
              
              {savedCards.length === 0 && (
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => handleBulkImport([{
                      fullName: 'Carlos Soler',
                      role: 'Conferencista Invitado',
                      company: 'METAVERSO SUMMIT',
                      employeeId: 'PASS-VIP-991',
                      bloodType: 'A-',
                      qrValue: 'https://metaversosummit.com/vip/carlos-soler',
                      issueDate: '11/09/2026',
                      expiryDate: '13/09/2026',
                      phone: '+1 (555) 0122',
                      email: 'csoler@meta.org',
                      themeColor: '#6b21a8',
                      templateId: 'event-horizontal'
                    }])}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-xs text-white transition flex items-center gap-1 shadow-md shadow-blue-900/20"
                  >
                    Cargar 1 Demo
                  </button>
                  <button
                    onClick={() => setIsBulkOpen(true)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl font-semibold text-xs text-slate-300 transition flex items-center gap-1 border border-slate-700"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                    Carga Masiva Automática
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              {filteredCards.map((card, idx) => (
                <div
                  key={card.id || idx}
                  className={`group relative overflow-hidden bg-white/5 border rounded-2xl p-4 flex gap-4 items-center transition-all hover:bg-white/10 hover:border-white/20 shadow-md ${
                    activeCard.id === card.id ? 'border-indigo-500/85 ring-1 ring-indigo-500/40 shadow-indigo-950/20' : 'border-white/10'
                  }`}
                >
                  {/* Foto miniatura o iniciales */}
                  <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 border border-white/10 bg-slate-900/40 flex items-center justify-center">
                    {card.avatar ? (
                      <img referrerPolicy="no-referrer" src={card.avatar} alt="Avatar Mini" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-sm font-bold text-white bg-slate-800">
                        {card.fullName ? card.fullName.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase() : 'ID'}
                      </div>
                    )}
                  </div>

                  {/* Metadatos simples */}
                  <div className="text-left flex-1 min-w-0">
                    <h3 className="text-xs font-bold text-white truncate">{card.fullName || 'Sin Nombre'}</h3>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{card.role || 'Sin Cargo'}</p>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span className="font-mono text-[9px] bg-indigo-500/10 text-indigo-300 py-0.5 px-1.5 rounded font-bold border border-indigo-500/20">
                        {card.employeeId || 'ID#'}
                      </span>
                      <span className="text-[8px] bg-white/10 text-slate-350 font-bold px-1 rounded uppercase truncate max-w-[80px]">
                        {card.templateId === 'modern-vertical' ? 'Corp' : card.templateId === 'event-horizontal' ? 'VIP' : card.templateId === 'student-vertical' ? 'Acad' : card.templateId === 'tech-neon' ? 'Neon' : 'Min'}
                      </span>
                    </div>
                  </div>

                  {/* Acciones de celda flotante */}
                  <div className="flex flex-col gap-1 shrink-0 ml-auto scale-90 group-hover:scale-100 transition-all">
                    {/* Editar */}
                    <button
                      onClick={() => handleEditCard(card)}
                      className="p-1.5 text-slate-200 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition cursor-pointer"
                      title="Editar credencial en formulario"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    
                    {/* Descargar PNG */}
                    <button
                      disabled={isExporting !== null}
                      onClick={() => {
                        // Creamos un wrapper temporal de render para gatillar la descarga del elemento sin alterar vistas
                        downloadPng(`saved-render-${card.id}`, card.fullName || 'carnet');
                      }}
                      className="p-1.5 text-indigo-300 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition disabled:opacity-50 cursor-pointer"
                      title="Descargar este carnet de forma independiente en alta definición PNG"
                    >
                      {isExporting === `saved-render-${card.id}` ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {/* Borrar */}
                    <button
                      onClick={(e) => handleDeleteCard(card.id, e)}
                      className="p-1.5 text-rose-400 hover:text-white bg-white/10 hover:bg-red-500/20 rounded-lg border border-white/10 transition cursor-pointer"
                      title="Eliminar credencial de lote"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Renderizador oculto absoluto de respaldo que se usa sólo para exportación PNG de la celda de lote */}
                  <div className="absolute opacity-0 pointer-events-none -left-full -top-full">
                    <CarnetRender data={card} cardId={`saved-render-${card.id}`} />
                  </div>

                </div>
              ))}

            </div>
          )}

        </div>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-white/5 py-8 text-center text-slate-400 text-xs backdrop-blur-md relative z-20">
        <p>© 2026 Generador de Carnets Dinámicos con Código QR Automáticos.</p>
        <p className="mt-1 font-mono text-[10px] text-slate-500">Optimizado para Chrome, Edge y navegadores web modernos de escritorio.</p>
      </footer>

      {/* MODAL CÁMARA */}
      <WebcamModal
        isOpen={isWebcamOpen}
        onClose={() => setIsWebcamOpen(false)}
        onCapture={handleWebcamCapture}
      />

      {/* MODAL CARGA MASIVA */}
      <BulkImportModal
        isOpen={isBulkOpen}
        onClose={() => setIsBulkOpen(false)}
        onImport={handleBulkImport}
        defaultTemplate={activeCard.templateId}
        defaultColor={activeCard.themeColor}
      />

    </div>
  );
}

