/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TemplateId =  'modern-vertical' | 'event-horizontal' | 'student-vertical' | 'tech-neon' | 'minimalist';

export interface CarnetData {
  id: string; // Identificador único local para la lista
  fullName: string;
  role: string;
  company: string;
  employeeId: string;
  bloodType: string;
  avatar: string; // Base64 o URL de imagen de perfil
  qrValue: string; // Contenido codificado en el código QR
  issueDate: string;
  expiryDate: string;
  phone: string;
  email: string;
  themeColor: string; // Color personalizado del carnet
  templateId: TemplateId;
}

export interface TemplateConfig {
  id: TemplateId;
  name: string;
  style: 'vertical' | 'horizontal';
  description: string;
}

export const TEMPLATES: TemplateConfig[] = [
  {
    id: 'modern-vertical',
    name: 'Corporativo Vertical',
    style: 'vertical',
    description: 'Diseño limpio y profesional, ideal para corporaciones y oficinas.'
  },
  {
    id: 'event-horizontal',
    name: 'Pase de Evento / VIP',
    style: 'horizontal',
    description: 'Orientación horizontal elegante, excelente para conferencias, credenciales de prensa y VIP.'
  },
  {
    id: 'student-vertical',
    name: 'Identificación Académica',
    style: 'vertical',
    description: 'Formato clásico con barra lateral estructurada, ideal para escuelas y universidades.'
  },
  {
    id: 'tech-neon',
    name: 'Tecnológico / Neon Dark',
    style: 'vertical',
    description: 'Estilo cyber futurista oscuro con contornos de neón, ideal para startups, hackatones o eventos de tecnología.'
  },
  {
    id: 'minimalist',
    name: 'Elegancia Minimal',
    style: 'vertical',
    description: 'Diseño ultra-simple en blanco y negro con tipografía espaciada premium y estética suiza.'
  }
];

export const PRESET_COLORS = [
  { name: 'Azul Ejecutivo', value: '#1e40af' }, // slate - blue 800
  { name: 'Verde Esmeralda', value: '#065f46' }, // emerald 800
  { name: 'Rojo Carmesí', value: '#991b1b' }, // red 800
  { name: 'Naranja Fuego', value: '#c2410c' }, // orange 700
  { name: 'Púrpura VIP', value: '#6b21a8' }, // purple 800
  { name: 'Gris Grafito', value: '#374151' }, // gray 700
];
