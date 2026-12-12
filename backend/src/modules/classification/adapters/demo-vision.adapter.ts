import { Injectable } from '@nestjs/common';
import type {
  DemoScenario,
  SupportedLocale,
  VisionClassificationInput,
  VisionClassifierPort,
  VisionProviderMetadata,
  VisionProviderRawResult,
} from '../ports/vision-classifier.port';

@Injectable()
export class DemoVisionAdapter implements VisionClassifierPort {
  getMetadata(): VisionProviderMetadata {
    return {
      mode: 'demo',
      providerName: 'demo',
      modelName: 'ecora-explicit-demo',
      supportsNumericConfidence: false,
    };
  }

  async classifyImage(
    input: VisionClassificationInput,
  ): Promise<VisionProviderRawResult> {
    const scenario: DemoScenario = input.demoScenario ?? 'pet_bottle';
    const isEn = input.locale === 'en';

    const presets: Record<DemoScenario, Record<string, unknown>> = {
      pet_bottle: {
        identifiedObject: isEn
          ? 'Clear beverage bottle (Demo)'
          : 'Botella transparente de bebida (Demo)',
        material: isEn
          ? 'PET plastic (#1 polyethylene terephthalate)'
          : 'Plástico PET (#1 tereftalato de polietileno)',
        category: 'plastic',
        certaintyLevel: 'high',
        recyclable: true,
        requiresSpecialHandling: false,
        disposalInstructions: isEn
          ? [
              'Empty any remaining liquid completely.',
              'Rinse lightly if sugary residue remains.',
              'Flatten the bottle and place it in the plastics recycling container.',
            ]
          : [
              'Vaciar por completo cualquier resto de líquido.',
              'Enjuagar ligeramente si contiene restos azucarados.',
              'Comprimir la botella para reducir su volumen y depositarla en el contenedor de envases plásticos.',
            ],
        reuseSuggestions: isEn
          ? ['Repurpose as a drip-watering reservoir for household plants.']
          : [
              'Reutilizar como depósito de riego por goteo para macetas o semillero doméstico.',
            ],
        environmentalContext: isEn
          ? 'Clean, separated PET maintains mechanical recyclability into new fibers and packaging, reducing plastic dispersion.'
          : 'El PET separado limpio y seco mantiene alta reciclabilidad mecánica para fabricar nuevas fibras o envases.',
        warnings: [
          isEn
            ? 'Demonstration mode active: connect OPENROUTER_API_KEY in backend/.env to perform live visual inference on your image.'
            : 'Modo demostración activo: configura OPENROUTER_API_KEY en backend/.env para analizar visualmente los píxeles reales de tu imagen.',
        ],
      },
      aluminum_can: {
        identifiedObject: isEn
          ? 'Beverage aluminum can (Demo)'
          : 'Lata de bebida de aluminio (Demo)',
        material: isEn ? 'Aluminum' : 'Aluminio',
        category: 'metal',
        certaintyLevel: 'high',
        recyclable: true,
        requiresSpecialHandling: false,
        disposalInstructions: isEn
          ? [
              'Drain all remaining liquid.',
              'Deposit in the metals / lightweight packaging recycling bin.',
            ]
          : [
              'Escurrir por completo cualquier líquido remanente.',
              'Depositar en el contenedor de metales o envases ligeros.',
            ],
        reuseSuggestions: isEn
          ? ['Keep intact if using as a small desk organizer after washing edges safely.']
          : [
              'Optar por envases retornables cuando estén disponibles para minimizar extracción de bauxita.',
            ],
        environmentalContext: isEn
          ? 'Aluminum can be recycled repeatedly without losing structural properties, requiring far less energy than primary smelting.'
          : 'El aluminio puede reciclarse indefinidamente sin perder sus propiedades físicas, demandando mucha menos energía que su fundición primaria.',
        warnings: [
          isEn
            ? 'Demonstration mode active: preset output selected.'
            : 'Modo demostración activo: resultado correspondiente al escenario seleccionado.',
        ],
      },
      alkaline_battery: {
        identifiedObject: isEn
          ? 'Used AA alkaline battery (Demo)'
          : 'Pila alcalina AA usada (Demo)',
        material: isEn
          ? 'Steel casing, zinc, and manganese dioxide'
          : 'Carcasa de acero, zinc y dióxido de manganeso',
        category: 'hazardous',
        certaintyLevel: 'high',
        recyclable: true,
        requiresSpecialHandling: true,
        disposalInstructions: isEn
          ? [
              'Store in a dry, non-conductive container away from heat.',
              'Tape terminals if corrosion or leakage is visible.',
              'Deliver to a dedicated battery drop-off point or municipal hazardous waste facility.',
            ]
          : [
              'Almacenar temporalmente en un recipiente seco y aislado del calor.',
              'Cubrir los polos con cinta aislante si presenta signos de sulfatación o fuga.',
              'Entregar exclusivamente en contenedores específicos de pilas o punto limpio municipal.',
            ],
        reuseSuggestions: [],
        environmentalContext: isEn
          ? 'Isolating spent batteries prevents corrosive electrolytes and heavy metals from leaching into soil and groundwater.'
          : 'Separar las pilas agotadas evita la filtración de electrolitos corrosivos y metales en suelos y aguas subterráneas, permitiendo recuperar zinc y manganeso.',
        warnings: [
          isEn
            ? 'Never discard batteries in general household trash or conventional metal bins.'
            : 'Nunca arrojes pilas a la basura doméstica general ni al contenedor convencional de metales.',
          isEn
            ? 'Demonstration mode active: preset output selected.'
            : 'Modo demostración activo: resultado correspondiente al escenario seleccionado.',
        ],
      },
      greasy_cardboard: {
        identifiedObject: isEn
          ? 'Grease-stained food box (Demo)'
          : 'Caja de cartón impregnada de grasa alimentaria (Demo)',
        material: isEn
          ? 'Corrugated cardboard contaminated with oils'
          : 'Cartón corrugado contaminado con aceites y restos de comida',
        category: 'paper_cardboard',
        certaintyLevel: 'high',
        recyclable: false,
        requiresSpecialHandling: false,
        disposalInstructions: isEn
          ? [
              'Tear off any clean top lid and place only the clean cardboard in the paper bin.',
              'Place the grease-soaked base in organic composting (if uncoated) or general waste.',
            ]
          : [
              'Separar la tapa superior si está completamente limpia y seca para llevarla al contenedor de papel y cartón.',
              'Depositar la base manchada de grasa en el contenedor orgánico (si no tiene barniz plástico) o en fracción resto.',
            ],
        reuseSuggestions: isEn
          ? ['Shred uncoated grease-free cardboard strips as carbon-rich brown material for home compost.']
          : [
              'Trocear el cartón sin tinta brillante como aporte estructurante seco en compostaje doméstico.',
            ],
        environmentalContext: isEn
          ? 'Keeping oil-soaked fibers out of paper recycling prevents oil spots from ruining entire batches of recycled pulp.'
          : 'Separar las partes engrasadas evita que los lípidos inutilicen lotes completos de pulpa celulósica durante el reciclaje de papel.',
        warnings: [
          isEn
            ? 'Cross-contamination alert: oily cardboard cannot be processed in clean paper recycling.'
            : 'Alerta de contaminación cruzada: las fibras impregnadas de aceite no pueden reciclarse como papel limpio.',
          isEn
            ? 'Demonstration mode active: preset output selected.'
            : 'Modo demostración activo: resultado correspondiente al escenario seleccionado.',
        ],
      },
      blurry_uncertain: {
        identifiedObject: isEn
          ? 'Unconfirmed object (blurry/ambiguous demo)'
          : 'Objeto sin confirmar (escenario demo de baja visibilidad)',
        material: isEn
          ? 'Insufficient visual evidence'
          : 'Evidencia visual insuficiente para determinar material',
        category: 'unidentified',
        certaintyLevel: 'low',
        recyclable: null,
        requiresSpecialHandling: false,
        disposalInstructions: isEn
          ? [
              'Take a new photo with direct lighting and a single item in sharp focus.',
              'Check the item for embossed resin or recycling symbols before discarding.',
            ]
          : [
              'Toma una nueva fotografía con iluminación directa enfocando un único objeto sobre fondo despejado.',
              'Revisa si el objeto presenta símbolos grabados de resina o reciclaje antes de desecharlo.',
            ],
        reuseSuggestions: [],
        environmentalContext: null,
        warnings: [
          isEn
            ? 'Ecora abstains from confirming a category when visual evidence is ambiguous to prevent recycling bin contamination.'
            : 'Ecora se abstiene de confirmar una categoría cuando la evidencia visual es ambigua para evitar contaminar contenedores reciclables.',
        ],
      },
    };

    return {
      rawOutput: presets[scenario],
      isDemo: true,
      providerName: 'demo',
      modelName: 'ecora-explicit-demo',
      latencyMs: 35,
      meta: { demoScenario: scenario },
    };
  }
}
