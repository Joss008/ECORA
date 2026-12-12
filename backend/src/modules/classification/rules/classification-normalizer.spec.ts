import { normalizeVisionClassification } from './classification-normalizer';

describe('normalizeVisionClassification', () => {
  it('parses fenced JSON and suppresses uncalibrated numeric confidence when provider does not support it', () => {
    const raw = '```json\n' + JSON.stringify({
      identifiedObject: 'Botella de agua',
      material: 'Plástico PET',
      category: 'plastic',
      certaintyLevel: 'high',
      confidence: 0.96,
      recyclable: true,
      requiresSpecialHandling: false,
      disposalInstructions: ['Vaciar y comprimir'],
      reuseSuggestions: ['Semillero'],
      environmentalContext: 'Reciclable mecánicamente.',
      warnings: [],
    }) + '\n```';

    const result = normalizeVisionClassification({
      rawOutput: raw,
      isDemo: false,
      supportsNumericConfidence: false,
      locale: 'es',
    });

    expect(result.analysisStatus).toBe('completed');
    expect(result.confidence).toBeNull();
    expect(result.recyclable).toBe(true);
    expect(result.category).toBe('plastic');
  });

  it('preserves numeric confidence when provider natively supports calibrated scores', () => {
    const result = normalizeVisionClassification({
      rawOutput: {
        identifiedObject: 'Lata de refresco',
        material: 'Aluminio',
        category: 'metal',
        certaintyLevel: 'high',
        confidence: 0.91234,
        recyclable: true,
        disposalInstructions: ['Escurrir y depositar'],
      },
      isDemo: false,
      supportsNumericConfidence: true,
      locale: 'es',
    });

    expect(result.confidence).toBe(0.9123);
    expect(result.analysisStatus).toBe('completed');
  });

  it('enforces honest abstention (low_confidence & recyclable=null) on uncertain images', () => {
    const result = normalizeVisionClassification({
      rawOutput: {
        identifiedObject: 'Envase borroso',
        material: 'Posible polímero',
        category: 'plastic',
        certaintyLevel: 'low',
        recyclable: true, // Model tried to guess true, normalizer must override to null!
        disposalInstructions: [],
        warnings: [],
      },
      isDemo: false,
      supportsNumericConfidence: false,
      locale: 'es',
    });

    expect(result.analysisStatus).toBe('low_confidence');
    expect(result.recyclable).toBeNull();
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it('enforces mandatory special handling and removes domestic reuse on hazardous waste', () => {
    const result = normalizeVisionClassification({
      rawOutput: {
        identifiedObject: 'Pila de botón agotada',
        material: 'Litio y acero',
        category: 'hazardous',
        certaintyLevel: 'high',
        recyclable: true,
        requiresSpecialHandling: false,
        disposalInstructions: ['Llevar a punto limpio'],
        reuseSuggestions: ['Usar como ficha'], // Unsafe reuse must be stripped
        warnings: [],
      },
      isDemo: false,
      supportsNumericConfidence: false,
      locale: 'es',
    });

    expect(result.requiresSpecialHandling).toBe(true);
    expect(result.reuseSuggestions).toEqual([]);
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it('marks clear demo classifications with analysisStatus = demo_mode', () => {
    const result = normalizeVisionClassification({
      rawOutput: {
        identifiedObject: 'Botella PET (Demo)',
        material: 'PET',
        category: 'plastic',
        certaintyLevel: 'high',
        recyclable: true,
        disposalInstructions: ['Depositar en amarillo'],
      },
      isDemo: true,
      supportsNumericConfidence: false,
      locale: 'es',
    });

    expect(result.analysisStatus).toBe('demo_mode');
  });
});
