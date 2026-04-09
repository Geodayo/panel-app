'use server';

import { analyzeImages } from '@/lib/claude';
import { type AnalysisResponse } from '@/lib/schemas';

export async function analyzePanels(formData: FormData): Promise<AnalysisResponse> {
  const files = formData.getAll('images') as File[];

  if (files.length === 0) {
    throw new Error('No images uploaded');
  }

  if (files.some(file => !file.type.startsWith('image/'))) {
    throw new Error('All files must be images');
  }

  try {
    return await analyzeImages(files);
  } catch (error) {
    console.error('Analysis error:', error);
    throw new Error(error instanceof Error ? error.message : 'Analysis failed');
  }
}