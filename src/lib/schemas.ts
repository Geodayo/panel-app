import { z } from 'zod';

export const cameraPositionSchema = z.object({
  x: z.number(),
  y: z.number(),
  scale: z.number(),
});

export const shotSchema = z.object({
  panel_index: z.number(),
  duration_seconds: z.number(),
  start: cameraPositionSchema,
  end: cameraPositionSchema,
  easing: z.enum(['ease_in', 'ease_out', 'ease_in_out', 'linear', 'punch']),
  ai_rationale: z.string(),
});

export const projectSchema = z.object({
  aspect_ratio: z.string(),
  fps: z.number(),
  total_duration_seconds: z.number(),
});

export const analysisResponseSchema = z.object({
  project: projectSchema,
  shots: z.array(shotSchema),
});

export type CameraPosition = z.infer<typeof cameraPositionSchema>;
export type Shot = z.infer<typeof shotSchema>;
export type Project = z.infer<typeof projectSchema>;
export type AnalysisResponse = z.infer<typeof analysisResponseSchema>;