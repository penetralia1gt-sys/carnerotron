/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { FileSpreadsheet, X, AlertCircle, CheckCircle, HelpCircle } from 'lucide-react';
import { CarnetData, TemplateId } from '../types';

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (newData: Omit<CarnetData, 'id' | 'avatar'>[]) => void;
  defaultTemplate: TemplateId;
  defaultColor: string;
}

export default function BulkImportModal({
  isOpen,
  onClose,
  onImport,
  defaultTemplate,
  defaultColor
}: BulkImportModalProps) {
  const [rawText, setRawText] = useState<string>('');
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const DEMO_CSV = `Carlos Fuentes,Ingeniero de Software,Acme Corp,EMP-102,O+,carlos@acme.com,+34 600 111 222
Beatriz Solís,Diseñadora UX,Creative Studio,EMP-209,A-,beatriz@creative.com,+34 600 333 444
Andrés Mendoza,Gerente de Operaciones,Global Logistics,EMP-883,O-,andres@global.com,+34 600 555 666
Sofía Valenzuela,Científica de Datos,DataMind S.A.,EMP-401,AB+,sofia@datamind.com,+ Spain`;

  const loadExample = () => {
    setRawText(DEMO_CSV);
    handleParse(DEMO_CSV);
  };

  const handleParse = (textToParse: string) => {
    setErrorMsg(null);
    if (!textToParse.trim()) {
      setParsedRows([]);
      return;
    }

    try {
      // Separar líneas, eliminando vacías
      const lines = textToParse
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);

      const rows = lines.map((line, index) => {
        // Detectar separador por comas o tabuladores usuales de Excel
        const separator = line.includes('\t') ? '\t' : (line.includes(';') ? ';' : ',');
        const parts = line.split(separator).map(p => p.trim());

        // Mapear campos en orden:
        // 0: Nombre completo, 1: Cargo/Rol, 2: Compañía, 3: ID de empleado, 4: Tipo de sangre, 5: Email, 6: Teléfono
        return {
          fullName: parts[0] || `Fila ${index + 1}`,
          role: parts[1] || 'Empleado',
          company: parts[2] || 'Empresa Generada',
          employeeId: parts[3] || `EMP-${100 + index}`,
          bloodType: parts[4] || 'O+',
          email: parts[5] || '',
          phone: parts[6] || '',
          isValid: parts[0] ? true : false
        };
      });

      setParsedRows(rows);
    } catch (e) {
      console.error(e);
      setErrorMsg('No se pudo procesar la información. Verifica el formato e inténtalo de nuevo.');
    }
  };

  const executeImport = () => {
    if (parsedRows.length === 0) return;

    // Convertir filas procesadas a formato CarnetData (sin 'id' ni 'avatar' todavía)
    const formattedData = parsedRows.map(row => {
      const today = new Date();
      const expiry = new Date();
      expiry.setFullYear(today.getFullYear() + 3);

      const issueStr = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
      const expiryStr = `${String(expiry.getDate()).padStart(2, '0')}/${String(expiry.getMonth() + 1).padStart(2, '0')}/${expiry.getFullYear()}`;

      return {
        fullName: row.fullName,
        role: row.role,
        company: row.company,
        employeeId: row.employeeId,
        bloodType: row.bloodType,
        qrValue: `${row.fullName} | ID: ${row.employeeId}`,
        issueDate: issueStr,
        expiryDate: expiryStr,
        phone: row.phone,
        email: row.email,
        themeColor: defaultColor,
        templateId: defaultTemplate
      };
    });

    onImport(formattedData);
    setRawText('');
    setParsedRows([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
      <div className="relative w-full max-w-2xl overflow-hidden bg-white/5 backdrop-blur-3xl border border-white/10 rounded-3xl shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Encabezado */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-500/20 text-indigo-300 rounded-lg">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h3 className="text-base font-bold text-white leading-tight">Generar Carnets Automáticos</h3>
              <p className="text-[11px] text-slate-400">Importación masiva por lotes (CSV / Excel)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6 max-h-[80vh] overflow-y-auto space-y-4">
          {/* Instrucciones Rápidas */}
          <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex gap-3 text-left">
            <HelpCircle className="w-5 h-5 text-indigo-300 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300 space-y-1.5 leading-relaxed">
              <p className="font-bold text-white">¿Cómo funciona la importación masiva?</p>
              <p>Puedes copiar y pegar filas directamente desde Microsoft Excel, Google Sheets, o redactar líneas separadas por comas (,).</p>
              <p className="text-slate-400"><strong>Orden de columnas esperado:</strong></p>
              <p className="bg-slate-950/60 px-2 py-1.5 rounded font-mono text-[9px] text-cyan-400 border border-white/10">
                Nombre completo, Puesto/Rol, Empresa, ID Empleado, Tipo Sanguíneo, Correo Electrónico, Teléfono
              </p>
            </div>
          </div>

          {/* Caja de Texto para pegar */}
          <div className="space-y-1.5 text-left">
            <div className="flex justify-between items-baseline">
              <label className="text-xs font-bold text-slate-300">Datos a Importar</label>
              <button
                onClick={loadExample}
                className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
              >
                Cargar ejemplo de prueba
              </button>
            </div>
            <textarea
              className="w-full h-36 p-3 bg-white/5 border border-white/10 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none rounded-xl font-mono text-xs text-slate-200 placeholder-slate-500 resize-none"
              placeholder="Pega las filas aquí... Ej:&#10;Juan Pérez,Director de Arte,Estudio Creativo,EM-992,O+,juan@estudio.com,+34 601"
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                handleParse(e.target.value);
              }}
            />
          </div>

          {/* Alertas */}
          {errorMsg && (
            <div className="p-3 bg-red-950/40 border border-red-900/50 text-red-200 rounded-xl flex gap-2 text-xs text-left">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Tabla de previsualización */}
          {parsedRows.length > 0 && (
            <div className="space-y-2 text-left">
              <span className="text-xs font-bold text-slate-300">
                Previsualización de Lote ({parsedRows.length} Carnets Detectados)
              </span>
              <div className="overflow-x-auto rounded-xl border border-white/10 bg-slate-950/60 max-h-48 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/10 text-slate-300 font-bold sticky top-0 backdrop-blur-md">
                    <tr>
                      <th className="p-2.5">Nombre</th>
                      <th className="p-2.5">Cargo</th>
                      <th className="p-2.5">Compañía</th>
                      <th className="p-2.5">ID</th>
                      <th className="p-2.5 font-mono">GS</th>
                      <th className="p-2.5">Email</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-200">
                    {parsedRows.map((row, i) => (
                      <tr key={i} className="hover:bg-white/5">
                        <td className="p-2.5 truncate max-w-[120px] font-medium text-white">{row.fullName}</td>
                        <td className="p-2.5 truncate max-w-[110px]">{row.role}</td>
                        <td className="p-2.5 truncate max-w-[100px]">{row.company}</td>
                        <td className="p-2.5 font-mono text-cyan-400 text-[11px]">{row.employeeId}</td>
                        <td className="p-2.5 text-rose-400 font-bold">{row.bloodType}</td>
                        <td className="p-2.5 truncate max-w-[120px] text-[11px] text-slate-400">{row.email || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Acciones */}
        <div className="p-5 border-t border-white/10 bg-white/5 flex justify-between gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all cursor-pointer"
          >
            Cancelar
          </button>
          
          <button
            disabled={parsedRows.length === 0}
            onClick={executeImport}
            className="flex-1 py-2.5 text-xs text-white bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-550 hover:to-emerald-450 disabled:bg-white/5 disabled:text-slate-600 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/20 font-bold cursor-pointer"
          >
            <CheckCircle className="w-4 h-4 text-white" /> Generar Todos Automáticamente
          </button>
        </div>

      </div>
    </div>
  );
}
