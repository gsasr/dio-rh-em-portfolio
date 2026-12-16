import { z } from 'zod';
import { tracks } from './portfolio';

export const mentorInputSchema = z.object({
  area: z.enum(tracks),
  problem: z.string().trim().min(10).max(500),
  objective: z.string().trim().min(10).max(300),
  confirmedSynthetic: z.literal(true),
}).strict();

export const mentorResponseSchema = z.object({
  proposta: z.string().trim().min(1).max(800),
  metrica: z.string().trim().min(1).max(500),
  experimento: z.string().trim().min(1).max(800),
});

export type MentorResponse = z.infer<typeof mentorResponseSchema>;
export const mentorError = 'Não foi possível gerar o case. Tente novamente em instantes.';