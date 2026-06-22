/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { CarnetData } from '../types';
import QRCode from 'qrcode';
import { Shield, Sparkles, School, Cpu, Award } from 'lucide-react';

interface CarnetRenderProps {
  data: CarnetData;
  cardId?: string; // id opcional para querySelector de exportación
}

export default function CarnetRender({ data, cardId }: CarnetRenderProps) {
  const [qrUrl, setQrUrl] = useState<string>('');

  const {
    fullName,
    role,
    company,
    employeeId,
    bloodType,
    avatar,
    qrValue,
    issueDate,
    expiryDate,
    phone,
    email,
    themeColor,
    templateId
  } = data;

  // Generar el código QR en tiempo real como un DataURL estable para evitar problemas de canvas
  useEffect(() => {
    const valueToEncode = qrValue || employeeId || fullName || 'ID-DEFAULT';
    QRCode.toDataURL(valueToEncode, {
      width: 200,
      margin: 1,
      color: {
        dark: templateId === 'tech-neon' ? '#0f172a' : '#000000',
        light: '#ffffff'
      }
    })
      .then(url => setQrUrl(url))
      .catch(err => console.error('Error generando QR:', err));
  }, [qrValue, employeeId, fullName, templateId]);

  // Obtener iniciales para el avatar por defecto
  const getInitials = (name: string) => {
    return name
      ? name
          .split(' ')
          .map(n => n[0])
          .slice(0, 2)
          .join('')
          .toUpperCase()
      : 'ID';
  };

  // Convertir color HEX a RGB para opacidades
  const hexToRgb = (hex: string) => {
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    const fullHex = hex.replace(shorthandRegex, (_, r, g, b) => r + r + g + g + b + b);
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16)
        }
      : { r: 30, g: 64, b: 175 }; // fallback azul
  };

  const rgb = hexToRgb(themeColor);

  return (
    <div className="flex items-center justify-center p-3 select-none">
      {/* 
        Contenedor del Carnet con ID único para capturar con html-to-image.
        Forzamos dimensiones estándar exactas (325x510 para vertical, 510x325 para horizontal)
        para asegurar exportaciones consistentes de alta definición.
      */}
      <div
        id={cardId || `carnet-${data.id}`}
        style={{ contentVisibility: 'auto' }}
        className="relative overflow-hidden transition-all duration-300 shadow-xl print:shadow-none bg-white font-sans text-stone-800"
      >
        
        {/* ==================== 1. MODERNO VERTICAL ==================== */}
        {templateId === 'modern-vertical' && (
          <div className="w-[325px] h-[510px] relative flex flex-col justify-between p-6 overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50 border border-slate-200 rounded-2xl">
            {/* Fondo de curvas abstracto */}
            <div
              className="absolute top-0 left-0 right-0 h-[140px] opacity-15"
              style={{
                backgroundImage: `radial-gradient(circle at 50% -20%, ${themeColor} 0%, transparent 80%)`
              }}
            />
            {/* Header decorativo superior de color */}
            <div
              className="absolute top-0 left-0 right-0 h-4"
              style={{ backgroundColor: themeColor }}
            />

            {/* Logo de Compañía y Sello de Seguridad */}
            <div className="flex justify-between items-center mt-3 z-10">
              <span className="text-xs font-black tracking-widest text-slate-700 uppercase max-w-[180px] truncate">
                {company || 'COMPAÑÍA S.A.'}
              </span>
              <div
                className="flex items-center gap-1 text-[10px] py-1 px-2.5 rounded-full font-bold uppercase tracking-wider text-white"
                style={{ backgroundColor: themeColor }}
              >
                <Shield className="w-3 h-3" />
                <span>ACTIVO</span>
              </div>
            </div>

            {/* Foto de Perfil */}
            <div className="flex flex-col items-center mt-4 z-10">
              <div
                className="relative w-32 h-32 rounded-full p-[3px] shadow-lg flex items-center justify-center bg-white"
                style={{ borderColor: themeColor, borderWidth: '3px' }}
              >
                {avatar ? (
                  <img
                    referrerPolicy="no-referrer"
                    src={avatar}
                    alt={fullName}
                    className="w-full h-full object-cover rounded-full bg-slate-100"
                  />
                ) : (
                  <div className="w-full h-full rounded-full flex items-center justify-center text-3xl font-extrabold text-white bg-gradient-to-br"
                       style={{ backgroundImage: `linear-gradient(135deg, ${themeColor}, #1e293b)` }}>
                    {getInitials(fullName)}
                  </div>
                )}
                {/* Chip holográfico en la esquina de la foto */}
                <div className="absolute bottom-1 right-1 bg-gradient-to-r from-amber-400 via-rose-400 to-indigo-500 rounded-full p-1.5 shadow-md border border-white">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </div>
              </div>

              {/* Información de Identificación Principal */}
              <div className="text-center mt-4 max-w-full px-2">
                <h3 className="text-xl font-bold tracking-tight text-slate-800 leading-tight truncate">
                  {fullName || 'Nombre del Empleado'}
                </h3>
                <p className="text-xs font-semibold uppercase tracking-widest mt-1 truncate" style={{ color: themeColor }}>
                  {role || 'Rol de Trabajo'}
                </p>
              </div>
            </div>

            {/* Información Técnica */}
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 py-3 px-4 my-2 border-y border-dashed border-slate-200 text-left z-10 bg-slate-50/50 rounded-xl">
              <div>
                <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">ID Empleado</span>
                <span className="font-mono text-xs font-bold text-slate-700">{employeeId || 'ID-000000'}</span>
              </div>
              <div>
                <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Tipo Sangre</span>
                <span className="font-mono text-xs font-bold text-rose-600">{bloodType || 'O+'}</span>
              </div>
              <div>
                <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Emisión</span>
                <span className="text-xs font-medium text-slate-600">{issueDate || '17/06/2026'}</span>
              </div>
              <div>
                <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Expiración</span>
                <span className="text-xs font-medium text-slate-600">{expiryDate || '17/06/2029'}</span>
              </div>
            </div>

            {/* Sección Inferior de Contacto y QR */}
            <div className="flex items-center justify-between z-10 gap-2">
              <div className="text-left flex-1 min-w-0">
                {email && (
                  <p className="text-[10px] text-slate-500 truncate" title={email}>
                    {email}
                  </p>
                )}
                {phone && (
                  <p className="text-[10px] font-mono text-slate-500 mt-0.5">
                    {phone}
                  </p>
                )}
                <p className="text-[9px] text-slate-400 italic mt-1 leading-tight">
                  Escanea el código QR para validar credencial.
                </p>
              </div>
              
              {/* Código QR */}
              <div
                className="w-18 h-18 p-1.5 bg-white border rounded-xl flex items-center justify-center shrink-0 shadow-sm"
                style={{ borderColor: `${themeColor}33` }}
              >
                {qrUrl ? (
                  <img src={qrUrl} alt="QR Code" className="w-full h-full object-contain" />
                ) : (
                  <div className="w-full h-full bg-slate-100 flex items-center justify-center text-[8px] text-slate-400">QR</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 2. EVENTO HORIZONTAL ==================== */}
        {templateId === 'event-horizontal' && (
          <div className="w-[510px] h-[325px] relative flex overflow-hidden border border-slate-200 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white">
            {/* Cinta para colgar simulada (estética premium) */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0 w-20 h-4 bg-slate-950/80 rounded-b-xl border-x border-b border-slate-700/50 flex justify-center items-center z-20">
              <div className="w-6 h-1.5 bg-black rounded-full" />
            </div>

            {/* Barra lateral de color de estatus */}
            <div
              className="w-4 h-full shrink-0 relative"
              style={{
                background: `linear-gradient(to bottom, ${themeColor}, ${themeColor}aa)`
              }}
            />

            {/* Contenido Principal */}
            <div className="flex-1 flex flex-col justify-between p-6 z-10">
              {/* Header */}
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-xs font-black tracking-widest text-[#facc15] uppercase">
                    ★ PASE VIP / EVENTO
                  </h4>
                  <p className="text-base font-bold tracking-tight uppercase truncate max-w-[280px]">
                    {company || 'CONGRESO GLOBAL 2026'}
                  </p>
                </div>
                <div
                  className="px-3 py-1 rounded-full text-[10px] font-black tracking-wider uppercase"
                  style={{ backgroundColor: `${themeColor}44`, border: `1px solid ${themeColor}` }}
                >
                  STAFF
                </div>
              </div>

              {/* Centro de Información */}
              <div className="flex items-center gap-5 my-3">
                {/* Foto en rectángulo moderno */}
                <div
                  className="relative w-24 h-24 p-1 bg-white border-2 rounded-xl shrink-0"
                  style={{ borderColor: themeColor }}
                >
                  {avatar ? (
                    <img
                      referrerPolicy="no-referrer"
                      src={avatar}
                      alt={fullName}
                      className="w-full h-full object-cover rounded-lg bg-slate-100"
                    />
                  ) : (
                    <div className="w-full h-full rounded-lg flex items-center justify-center text-2xl font-black text-slate-800 bg-gradient-to-r from-amber-200 to-amber-500">
                      {getInitials(fullName)}
                    </div>
                  )}
                </div>

                {/* Datos del poseedor */}
                <div className="text-left flex-1 min-w-0">
                  <h3 className="text-2xl font-black tracking-tight text-white line-clamp-1">
                    {fullName || 'Carlos Soler'}
                  </h3>
                  <p className="text-sm font-semibold tracking-wide text-slate-300 mt-1 uppercase line-clamp-1">
                    {role || 'Conferencista Invitado'}
                  </p>
                  
                  {/* Información secundaria inline */}
                  <div className="flex gap-4 mt-3 text-left">
                    <div>
                      <p className="text-[8px] text-slate-400 uppercase tracking-widest font-bold">CÓDIGO ACCESO</p>
                      <p className="text-[11px] font-bold font-mono text-slate-200">{employeeId || 'PASS-98218'}</p>
                    </div>
                    {bloodType && (
                      <div>
                        <p className="text-[8px] text-slate-400 uppercase tracking-widest font-bold">TIPO SANGRE</p>
                        <p className="text-[11px] font-bold font-mono text-rose-400">{bloodType}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex justify-between items-center border-t border-slate-700/60 pt-3">
                <div className="text-left text-[9px] text-slate-400">
                  <p>Válido hasta: <span className="text-slate-200 font-bold">{expiryDate || '21/11/2026'}</span></p>
                  {email && <p className="truncate max-w-[220px]">{email}</p>}
                </div>
                <div className="text-right text-[8px] text-slate-400 text-slate-500 italic">
                  Escaneo perimetral activo.
                </div>
              </div>
            </div>

            {/* Panel Lateral Derecho para el QR */}
            <div className="w-[145px] shrink-0 bg-slate-950/40 border-l border-slate-700/30 flex flex-col items-center justify-center p-4">
              <div className="w-24 h-24 p-2 bg-white rounded-2xl flex items-center justify-center shadow-lg border border-slate-700">
                {qrUrl ? (
                  <img src={qrUrl} alt="QR Code" className="w-full h-full object-contain" />
                ) : (
                  <div className="w-full h-full bg-slate-100 flex items-center justify-center text-[10px] text-slate-400">QR</div>
                )}
              </div>
              <span className="mt-3 font-mono text-[9px] font-bold tracking-widest text-[#facc15] bg-[#facc15]/10 py-1 px-2.5 rounded-full border border-[#facc15]/20">
                {employeeId || 'CRED-V1'}
              </span>
            </div>
          </div>
        )}

        {/* ==================== 3. ACADÉMICO VERTICAL ==================== */}
        {templateId === 'student-vertical' && (
          <div className="w-[325px] h-[510px] relative flex border-2 border-amber-600/20 shadow-xl overflow-hidden bg-white text-slate-800 rounded-3xl">
            {/* Barra lateral vertical izquierda */}
            <div
              className="w-11 h-full shrink-0 flex flex-col justify-between items-center py-6 text-white"
              style={{
                backgroundColor: themeColor
              }}
            >
              <School className="w-5 h-5 shrink-0 opacity-90" />
              <div className="rotate-270 uppercase tracking-[0.25em] whitespace-nowrap text-[9px] font-black opacity-80 my-20">
                REGISTRO ACADÉMICO
              </div>
              <Award className="w-5 h-5 shrink-0 opacity-90" />
            </div>

            {/* Contenido derecho de la tarjeta */}
            <div className="flex-1 flex flex-col justify-between p-5 text-left">
              {/* Header */}
              <div className="border-b-2 pb-2" style={{ borderColor: `${themeColor}aa` }}>
                <h4 className="text-[10px] font-black tracking-widest text-slate-400 uppercase">
                  {company || 'INSTITUTO SUPERIOR'}
                </h4>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  CREDENCIAL DE ESTUDIANTE
                </p>
              </div>

              {/* Foto de perfil */}
              <div className="flex flex-col items-center mt-3">
                <div
                  className="w-28 h-32 border-4 p-1 bg-white shadow-md flex items-center justify-center rounded-lg"
                  style={{ borderColor: themeColor }}
                >
                  {avatar ? (
                    <img
                      referrerPolicy="no-referrer"
                      src={avatar}
                      alt={fullName}
                      className="w-full h-full object-cover rounded bg-slate-100"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl font-extrabold text-white bg-slate-400 rounded">
                      {getInitials(fullName)}
                    </div>
                  )}
                </div>
              </div>

              {/* Datos de la persona */}
              <div className="mt-3 text-center">
                <h3 className="text-lg font-black text-slate-800 leading-tight">
                  {fullName || 'Ana María Gómez'}
                </h3>
                <p className="text-xs font-bold tracking-wider mt-0.5 uppercase" style={{ color: themeColor }}>
                  {role || 'Estudiante Pregrado'}
                </p>
              </div>

              {/* Fila de campos técnicos */}
              <div className="grid grid-cols-2 gap-y-1 gap-x-2 my-2 py-2 border-t border-b border-double border-slate-300 text-[10px]">
                <div>
                  <span className="block font-black text-[8px] text-slate-400 uppercase">CÓDIGO</span>
                  <span className="font-mono font-bold text-slate-700">{employeeId || 'EST-2026-092'}</span>
                </div>
                <div>
                  <span className="block font-black text-[8px] text-slate-400 uppercase">GRUPO SANGUÍNEO</span>
                  <span className="font-mono font-bold text-red-600">{bloodType || 'A-'}</span>
                </div>
                <div>
                  <span className="block font-black text-[8px] text-slate-400 uppercase">EXPEDICIÓN</span>
                  <span className="text-slate-600 font-semibold">{issueDate || '01/03/2026'}</span>
                </div>
                <div>
                  <span className="block font-black text-[8px] text-slate-400 uppercase">VENCIMIENTO</span>
                  <span className="text-slate-600 font-semibold">{expiryDate || '01/03/2030'}</span>
                </div>
              </div>

              {/* Pie de carnet con QR */}
              <div className="flex justify-between items-center gap-2 mt-1">
                <div className="text-[8px] text-slate-400 flex-1 leading-normal">
                  <p className="font-bold">Validez Universitaria</p>
                  <p>Esta tarjeta es personal e intransferible. Debe portarse en un lugar visible.</p>
                </div>
                {/* QR Code */}
                <div
                  className="w-16 h-16 p-1 border rounded-lg flex items-center justify-center bg-white shrink-0 shadow-inner"
                  style={{ borderColor: `${themeColor}66` }}
                >
                  {qrUrl ? (
                    <img src={qrUrl} alt="QR Code" className="w-full h-full object-contain" />
                  ) : (
                    <div className="w-full h-full bg-slate-100 flex items-center justify-center text-[7px] text-slate-400">QR</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 4. TECNOLÓGICO/NEON DARK ==================== */}
        {templateId === 'tech-neon' && (
          <div className="w-[325px] h-[510px] relative flex flex-col justify-between p-6 overflow-hidden bg-[#0a0f1d] border-2 rounded-2xl text-slate-200"
               style={{ borderColor: themeColor, boxShadow: `0 0 15px ${themeColor}44` }}>
            {/* Elemento de rejilla de fondo futurista */}
            <div className="absolute inset-0 opacity-10 pointer-events-none" 
                 style={{ 
                   backgroundImage: `radial-gradient(${themeColor} 1px, transparent 1px)`, 
                   backgroundSize: '16px 16px' 
                 }} 
            />

            {/* Brillo de neón superior */}
            <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-24 rounded-full blur-2xl opacity-30"
                 style={{ backgroundColor: themeColor }} />

            {/* Header decorativo de red neuronal / tech */}
            <div className="flex justify-between items-start z-10 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-1.5">
                <Cpu className="w-4 h-4" style={{ color: themeColor }} />
                <span className="text-[9px] font-black tracking-[0.2em] uppercase font-mono" style={{ color: themeColor }}>
                  {company || 'NEXUS LABS'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: themeColor }} />
                <span className="font-mono text-[8px] font-bold tracking-widest text-slate-400">ONLINE_ID</span>
              </div>
            </div>

            {/* Foto de perfil cibernética */}
            <div className="flex flex-col items-center mt-3 z-10">
              <div className="relative w-28 h-28 p-1 bg-slate-900 border-2 flex items-center justify-center shadow-lg"
                   style={{ borderColor: themeColor, borderRadius: '24px 4px 24px 4px' }}>
                {avatar ? (
                  <img
                    referrerPolicy="no-referrer"
                    src={avatar}
                    alt={fullName}
                    className="w-full h-full object-cover bg-slate-950"
                    style={{ borderRadius: '20px 2px 20px 2px' }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl font-extrabold text-slate-950 rounded"
                       style={{ 
                         borderRadius: '20px 2px 20px 2px',
                         background: `linear-gradient(135deg, ${themeColor}, #0b1528)`
                       }}>
                    <span className="text-white">{getInitials(fullName)}</span>
                  </div>
                )}
                {/* Indicador de esquina de corte láser */}
                <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2" style={{ borderColor: themeColor }} />
                <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2" style={{ borderColor: themeColor }} />
              </div>

              {/* Detalles principales */}
              <div className="mt-4 text-center w-full px-2">
                <h3 className="text-lg font-black tracking-wider text-white font-mono uppercase truncate">
                  {fullName || 'ALEX MERINO'}
                </h3>
                <p className="text-[10px] font-black tracking-[0.2em] uppercase font-mono mt-1" style={{ color: themeColor }}>
                  {role || 'CORE_DEVELOPER'}
                </p>
              </div>
            </div>

            {/* Bloque de datos técnicos */}
            <div className="grid grid-cols-2 gap-2 p-3 border border-slate-800 bg-slate-950/70 rounded-xl text-left z-10 font-mono text-[10px]">
              <div>
                <span className="block text-[8px] text-slate-500 uppercase tracking-widest">SYS_ID</span>
                <span className="font-bold text-slate-200">{employeeId || 'ID#883-99B'}</span>
              </div>
              <div>
                <span className="block text-[8px] text-slate-500 uppercase tracking-widest">BLOOD_T</span>
                <span className="font-bold text-rose-500">{bloodType || 'O+'}</span>
              </div>
              <div>
                <span className="block text-[8px] text-slate-500 uppercase tracking-widest">REG_DATE</span>
                <span className="text-slate-300">{issueDate || '17.06.26'}</span>
              </div>
              <div>
                <span className="block text-[8px] text-slate-500 uppercase tracking-widest">EXP_DATE</span>
                <span className="text-slate-300">{expiryDate || '17.06.31'}</span>
              </div>
            </div>

            {/* Footer cibernético */}
            <div className="flex justify-between items-center z-10 border-t border-slate-800 pt-3">
              <div className="text-left font-mono text-[8px] text-slate-500 leading-normal flex-1 truncate max-w-[170px]">
                <p className="text-[9px] text-slate-400 truncate">{email || 'alex@nexus.net'}</p>
                <p>{phone || '+34 600 000 000'}</p>
              </div>

              {/* QR enmarcado futurista */}
              <div className="w-16 h-16 p-1.5 bg-white rounded-lg flex items-center justify-center shrink-0 border-2"
                   style={{ borderColor: themeColor, boxShadow: `0 0 10px ${themeColor}33` }}>
                {qrUrl ? (
                  <img src={qrUrl} alt="QR Code" className="w-full h-full object-contain" />
                ) : (
                  <div className="w-full h-full bg-slate-100 flex items-center justify-center text-[8px] text-slate-400">QR</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 5. ELGANCIA MINIMALISTA ==================== */}
        {templateId === 'minimalist' && (
          <div className="w-[325px] h-[510px] relative flex flex-col justify-between p-7 bg-[#fcfcfc] border border-black text-black">
            {/* Header Minimal - Texto chico espaciado */}
            <div className="flex justify-between items-baseline border-b border-black pb-4 text-left">
              <div>
                <h4 className="text-[10px] font-extrabold tracking-[0.25em] uppercase font-sans">
                  {company || 'IDENTITY REGISTRY'}
                </h4>
                <p className="text-[8px] font-medium tracking-[0.05em] text-stone-500">
                  NATIONAL REGISTRATION BADGE
                </p>
              </div>
              <span className="font-mono text-[9px] border border-black px-1.5 py-0.5 rounded-sm">
                N° {employeeId?.toUpperCase() || 'M-229'}
              </span>
            </div>

            {/* Sección Media con Foto en Grayscale y Nombre Asimétrico */}
            <div className="flex flex-col items-start my-auto">
              <div className="w-28 h-36 bg-stone-100 border border-black p-0.5 self-center mb-6 shadow-sm">
                {avatar ? (
                  <img
                    referrerPolicy="no-referrer"
                    src={avatar}
                    alt={fullName}
                    className="w-full h-full object-cover filter grayscale contrast-125 saturate-50 bg-stone-200"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl font-extrabold text-stone-300 bg-stone-200">
                    {getInitials(fullName)}
                  </div>
                )}
              </div>

              <div className="text-left w-full">
                <h3 className="text-2xl font-black tracking-tight leading-none text-black uppercase">
                  {fullName || 'Elena S. Rostova'}
                </h3>
                <p className="text-xs font-semibold uppercase tracking-widest mt-1 text-stone-500 border-l border-black pl-2">
                  {role || 'Principal Investigator'}
                </p>
              </div>
            </div>

            {/* Dos grillas de información técnica súper limpias */}
            <div className="border-t border-black pt-4">
              <div className="grid grid-cols-2 gap-4 text-left font-mono text-[9px]">
                <div>
                  <span className="block text-[7px] text-stone-400 font-bold uppercase">BLOOD TYPE / GS</span>
                  <span className="font-bold">{bloodType || 'AB+'}</span>
                </div>
                <div>
                  <span className="block text-[7px] text-stone-400 font-bold uppercase">CONTACT DEV</span>
                  <span className="truncate block max-w-[100px]">{phone || '000-000-000'}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-left font-mono text-[9px] mt-2">
                <div>
                  <span className="block text-[7px] text-stone-400 font-bold uppercase">VALID ISSUE</span>
                  <span>{issueDate || '17/06/2026'}</span>
                </div>
                <div>
                  <span className="block text-[7px] text-stone-400 font-bold uppercase">VALID EXPIRE</span>
                  <span>{expiryDate || '17/06/2031'}</span>
                </div>
              </div>
            </div>

            {/* Pie de carnet con QR grande a la derecha */}
            <div className="flex justify-between items-end border-t border-black pt-4 mt-1">
              <div className="text-left font-sans text-[8px] text-stone-500 leading-tight max-w-[160px]">
                <p className="font-extrabold text-black uppercase">AUTH TOKEN VERIFICATION</p>
                <p className="mt-1">The QR contains decrypted registration keys. Secure verification requested on site.</p>
              </div>

              <div className="w-16 h-16 p-1 bg-white border border-black flex items-center justify-center">
                {qrUrl ? (
                  <img src={qrUrl} alt="QR Code" className="w-full h-full object-contain filter grayscale" />
                ) : (
                  <div className="w-full h-full bg-slate-100 flex items-center justify-center text-[8px] text-slate-400">QR</div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
