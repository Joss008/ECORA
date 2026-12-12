import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/common/utils/password.util';

const prisma = new PrismaClient();

function makeDemoSvgDataUri(label: string, accentHex: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240"><rect width="320" height="240" fill="#F4F6F4"/><rect x="24" y="24" width="272" height="192" rx="12" fill="#FFFFFF" stroke="${accentHex}" stroke-width="2"/><text x="160" y="112" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="600" fill="#173D32">${label}</text><text x="160" y="138" text-anchor="middle" font-family="monospace" font-size="11" fill="#57635D">REGISTRO DEMO (isDemo=true)</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function main() {
  console.log('Seeding explicitly labeled demonstration records (isDemo = true)...');

  const passwordHash = await hashPassword('EcoraDemo2026!');
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@ecora.local' },
    update: {},
    create: {
      email: 'demo@ecora.local',
      passwordHash,
      displayName: 'Cuenta Demo (Arbiter Hacks V1)',
      isGuest: false,
      preferredLocale: 'es',
    },
  });

  // Remove previous seeded demo entries for idempotency without touching real records
  await prisma.classification.deleteMany({
    where: {
      userId: demoUser.id,
      isDemo: true,
      providerName: 'demo-seed',
    },
  });

  await prisma.classification.createMany({
    data: [
      {
        userId: demoUser.id,
        imageUrl: makeDemoSvgDataUri('Botella PET #1', '#27845B'),
        imageSha256: 'd000000000000000000000000000000000000000000000000000000000000001',
        imageMimeType: 'image/png',
        imageSizeBytes: 42000,
        identifiedObject: 'Botella de agua mineral (Dato Demo)',
        material: 'Plástico PET (#1)',
        category: 'plastic',
        analysisStatus: 'demo_mode',
        certaintyLevel: 'high',
        confidence: null,
        recyclable: true,
        requiresSpecialHandling: false,
        disposalInstructions: [
          'Vaciar por completo cualquier resto de líquido.',
          'Comprimir longitudinalmente y depositar en el contenedor de envases plásticos.',
        ],
        reuseSuggestions: [
          'Reutilizar como semillero doméstico o dosificador de riego.',
        ],
        warnings: [
          'Registro de demostración cargado mediante seed (excluido por defecto de métricas reales).',
        ],
        environmentalContext:
          'El PET limpio mantiene alta reciclabilidad mecánica para nuevas fibras y envases.',
        providerName: 'demo-seed',
        modelName: 'ecora-seed-v1',
        latencyMs: 0,
        isDemo: true,
      },
      {
        userId: demoUser.id,
        imageUrl: makeDemoSvgDataUri('Lata de Aluminio', '#4B5A64'),
        imageSha256: 'd000000000000000000000000000000000000000000000000000000000000002',
        imageMimeType: 'image/png',
        imageSizeBytes: 38500,
        identifiedObject: 'Lata de refresco (Dato Demo)',
        material: 'Aluminio',
        category: 'metal',
        analysisStatus: 'demo_mode',
        certaintyLevel: 'high',
        confidence: null,
        recyclable: true,
        requiresSpecialHandling: false,
        disposalInstructions: [
          'Escurrir completamente cualquier resto líquido.',
          'Depositar en el contenedor de metales o envases ligeros.',
        ],
        reuseSuggestions: [],
        warnings: [
          'Registro de demostración cargado mediante seed (excluido por defecto de métricas reales).',
        ],
        environmentalContext:
          'El aluminio se recicla sin pérdida de propiedades estructurales con menor demanda energética.',
        providerName: 'demo-seed',
        modelName: 'ecora-seed-v1',
        latencyMs: 0,
        isDemo: true,
      },
      {
        userId: demoUser.id,
        imageUrl: makeDemoSvgDataUri('Pila Alcalina Usada', '#B92B2B'),
        imageSha256: 'd000000000000000000000000000000000000000000000000000000000000003',
        imageMimeType: 'image/png',
        imageSizeBytes: 31200,
        identifiedObject: 'Pila alcalina AA agotada (Dato Demo)',
        material: 'Acero, zinc y dióxido de manganeso',
        category: 'hazardous',
        analysisStatus: 'demo_mode',
        certaintyLevel: 'high',
        confidence: null,
        recyclable: true,
        requiresSpecialHandling: true,
        disposalInstructions: [
          'No desechar nunca en basura doméstica ni contenedor convencional.',
          'Entregar en punto limpio municipal o contenedor específico de pilas.',
        ],
        reuseSuggestions: [],
        warnings: [
          'Residuo peligroso: riesgo de lixiviación de electrolitos y metales pesados.',
          'Registro de demostración cargado mediante seed (excluido por defecto de métricas reales).',
        ],
        environmentalContext:
          'El aislamiento de pilas usadas protege suelos y acuíferos y permite recuperar metales.',
        providerName: 'demo-seed',
        modelName: 'ecora-seed-v1',
        latencyMs: 0,
        isDemo: true,
      },
      {
        userId: demoUser.id,
        imageUrl: makeDemoSvgDataUri('Imagen Desenfocada', '#B4690E'),
        imageSha256: 'd000000000000000000000000000000000000000000000000000000000000004',
        imageMimeType: 'image/png',
        imageSizeBytes: 29400,
        identifiedObject: 'Objeto borroso no confirmado (Dato Demo)',
        material: 'Evidencia visual insuficiente',
        category: 'unidentified',
        analysisStatus: 'unidentified',
        certaintyLevel: 'unidentified',
        confidence: null,
        recyclable: null,
        requiresSpecialHandling: false,
        disposalInstructions: [
          'Retomar fotografía enfocando un único residuo con buena iluminación.',
        ],
        reuseSuggestions: [],
        warnings: [
          'Abstención responsable: Ecora no confirma clasificaciones cuando la imagen es ambigua.',
          'Registro de demostración cargado mediante seed (excluido por defecto de métricas reales).',
        ],
        environmentalContext: null,
        providerName: 'demo-seed',
        modelName: 'ecora-seed-v1',
        latencyMs: 0,
        isDemo: true,
      },
    ],
  });

  console.log(
    'Seed completed: 4 demo records created for demo@ecora.local (password: EcoraDemo2026!).',
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
