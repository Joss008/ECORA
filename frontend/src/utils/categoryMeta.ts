import {
  Leaf,
  FileText,
  Package,
  Wine,
  Wrench,
  Cpu,
  AlertTriangle,
  Archive,
  HelpCircle,
  type LucideIcon,
} from 'lucide-react';
import type { WasteCategory } from '../types/ecora';

export interface CategoryVisualMeta {
  icon: LucideIcon;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  barColor: string;
  containerTargetEs: string;
  examplesEs: string[];
  preparationRulesEs: string[];
  commonMistakesEs: string[];
}

export const CATEGORY_META: Record<WasteCategory, CategoryVisualMeta> = {
  organic: {
    icon: Leaf,
    badgeBg: 'bg-[#DCFCE7] dark:bg-[#143322]',
    badgeText: 'text-[#14532D] dark:text-[#86EFAC]',
    badgeBorder: 'border-[#86EFAC] dark:border-[#255C3D]',
    barColor: 'bg-[#16A34A]',
    containerTargetEs: 'Contenedor orgánico o compostera',
    examplesEs: [
      'Restos de frutas, verduras y cáscaras',
      'Posos de café e infusiones sin grapas',
      'Hojas secas y poda menor',
    ],
    preparationRulesEs: [
      'Escurrir exceso de líquidos',
      'Usar bolsas compostables si se requieren',
      'Retirar etiquetas adhesivas plásticas',
    ],
    commonMistakesEs: [
      'Incluir bolsas plásticas convencionales',
      'Mezclar aceite usado o colillas',
    ],
  },
  paper_cardboard: {
    icon: FileText,
    badgeBg: 'bg-[#DBEAFE] dark:bg-[#162744]',
    badgeText: 'text-[#1E3A8A] dark:text-[#93C5FD]',
    badgeBorder: 'border-[#93C5FD] dark:border-[#274478]',
    barColor: 'bg-[#2563EB]',
    containerTargetEs: 'Contenedor de papel y cartón (seco)',
    examplesEs: [
      'Cajas de embalaje y cartulina limpia',
      'Hojas impresas, revistas y periódicos',
      'Bolsas de papel sin recubrimiento plástico',
    ],
    preparationRulesEs: [
      'Plegar cajas para reducir volumen',
      'Retirar cintas adhesivas y grapas grandes',
      'Comprobar que esté seco y sin grasa',
    ],
    commonMistakesEs: [
      'Tirar cajas de pizza con grasa (van a resto u orgánico)',
      'Mezclar envases multicapa o vasos encerados',
    ],
  },
  plastic: {
    icon: Package,
    badgeBg: 'bg-[#D1FAE5] dark:bg-[#11352A]',
    badgeText: 'text-[#064E3B] dark:text-[#6EE7B7]',
    badgeBorder: 'border-[#6EE7B7] dark:border-[#226650]',
    barColor: 'bg-[#059669]',
    containerTargetEs: 'Contenedor de envases plásticos',
    examplesEs: [
      'Botellas de bebidas (PET #1)',
      'Envases rígidos de limpieza y lácteos (HDPE #2, PP #5)',
      'Tapas y bandejas limpias',
    ],
    preparationRulesEs: [
      'Vaciar completamente el líquido',
      'Enjuagar ligeramente si hay restos orgánicos',
      'Comprimir botellas antes de depositar',
    ],
    commonMistakesEs: [
      'Depositar envases con químicos tóxicos o aceite de motor',
      'Mezclar juguetes con electrónica interna',
    ],
  },
  glass: {
    icon: Wine,
    badgeBg: 'bg-[#CCFBF1] dark:bg-[#103634]',
    badgeText: 'text-[#134E4A] dark:text-[#5EEAD4]',
    badgeBorder: 'border-[#5EEAD4] dark:border-[#1E635E]',
    barColor: 'bg-[#0D9488]',
    containerTargetEs: 'Contenedor exclusivo de vidrio',
    examplesEs: [
      'Botellas de vidrio de bebidas y aceite',
      'Frascos y tarros de conservas',
    ],
    preparationRulesEs: [
      'Retirar tapas metálicas o plásticas',
      'Vaciar restos sin necesidad de quitar etiquetas',
    ],
    commonMistakesEs: [
      'Arrojar vasos de cristal, cerámica, espejos o bombillas',
      'Mezclar vidrio plano de ventanas',
    ],
  },
  metal: {
    icon: Wrench,
    badgeBg: 'bg-[#E2E8F0] dark:bg-[#1E293B]',
    badgeText: 'text-[#1E293B] dark:text-[#CBD5E1]',
    badgeBorder: 'border-[#94A3B8] dark:border-[#475569]',
    barColor: 'bg-[#475569]',
    containerTargetEs: 'Contenedor de metales / envases',
    examplesEs: [
      'Latas de aluminio de bebidas',
      'Latas de conservas en acero/hojalata',
      'Tapas metálicas limpias',
    ],
    preparationRulesEs: [
      'Escurrir salsas o salmueras',
      'Doblar hacia adentro bordes cortantes',
    ],
    commonMistakesEs: [
      'Desechar aerosoles presurizados inflamables',
      'Incluir latas de pintura tóxica',
    ],
  },
  electronic: {
    icon: Cpu,
    badgeBg: 'bg-[#FEF3C7] dark:bg-[#3B260A]',
    badgeText: 'text-[#78350F] dark:text-[#FCD34D]',
    badgeBorder: 'border-[#FCD34D] dark:border-[#784F14]',
    barColor: 'bg-[#D97706]',
    containerTargetEs: 'Punto limpio RAEE o tienda autorizada',
    examplesEs: [
      'Teléfonos, cargadores y cables USB',
      'Pequeños electrodomésticos y periféricos',
      'Equipos con baterías de litio integradas',
    ],
    preparationRulesEs: [
      'No perforar ni desmontar baterías internas',
      'Borrar datos personales antes de entregar',
      'Llevar a puntos de acopio RAEE',
    ],
    commonMistakesEs: [
      'Tirar cables o aparatos a la basura común',
      'Compactar baterías de litio en contenedores',
    ],
  },
  hazardous: {
    icon: AlertTriangle,
    badgeBg: 'bg-[#FEE2E2] dark:bg-[#3E1616]',
    badgeText: 'text-[#7F1D1D] dark:text-[#FCA5A5]',
    badgeBorder: 'border-[#FCA5A5] dark:border-[#7A2A2A]',
    barColor: 'bg-[#DC2626]',
    containerTargetEs: 'Punto limpio o gestor de residuos peligrosos',
    examplesEs: [
      'Pilas alcalinas, botón y baterías sueltas',
      'Medicamentos caducados y termómetros',
      'Aceites usados, pinturas y disolventes',
    ],
    preparationRulesEs: [
      'Mantener en su envase original cerrado',
      'Aislar polos de baterías con cinta',
      'Nunca verter químicos por el desagüe',
    ],
    commonMistakesEs: [
      'Mezclar líquidos químicos distintos',
      'Tirar pilas o fármacos a la basura doméstica',
    ],
  },
  other: {
    icon: Archive,
    badgeBg: 'bg-[#F1F5F9] dark:bg-[#1E2421]',
    badgeText: 'text-[#334155] dark:text-[#CBD5E1]',
    badgeBorder: 'border-[#CBD5E1] dark:border-[#3A4741]',
    barColor: 'bg-[#64748B]',
    containerTargetEs: 'Contenedor de fracción resto',
    examplesEs: [
      'Materiales compuestos inseparables',
      'Cerámica rota e higiénicos absorbentes',
    ],
    preparationRulesEs: [
      'Separar partes reciclables si es posible',
      'Priorizar alternativas reutilizables',
    ],
    commonMistakesEs: [
      'Tirar residuos dudosos al reciclaje ("wishcycling")',
    ],
  },
  unidentified: {
    icon: HelpCircle,
    badgeBg: 'bg-[#F3F4F6] dark:bg-[#1E2421]',
    badgeText: 'text-[#374151] dark:text-[#D1D5DB]',
    badgeBorder: 'border-[#D1D5DB] dark:border-[#3A4741]',
    barColor: 'bg-[#9CA3AF]',
    containerTargetEs: 'Requiere nueva foto o verificación manual',
    examplesEs: [],
    preparationRulesEs: [],
    commonMistakesEs: [],
  },
};
