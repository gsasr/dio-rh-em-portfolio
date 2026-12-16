import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { mentorError, mentorInputSchema, mentorResponseSchema } from './mentor';

export const generateMentorCase = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => {
    const parsed = mentorInputSchema.safeParse(input);
    if (!parsed.success) throw new Error(mentorError);
    return parsed.data;
  })
  .handler(async ({ data }) => {
    try {
      const webhook = process.env['MENTOR_WEBHOOK_URL'];
      const secret = process.env['MENTOR_WEBHOOK_SECRET'];
      if (!webhook || !secret || !secret.trim() || /[\r\n]/.test(secret)) throw new Error();
      const url = new URL(webhook);
      if (url.protocol !== 'https:' || url.username || url.password) throw new Error();

      const response = await fetch(url.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Mentor-Secret': secret },
        body: JSON.stringify({
          requestId: crypto.randomUUID(),
          area: data.area,
          problem: data.problem,
          objective: data.objective,
        }),
        signal: AbortSignal.timeout(20_000),
        redirect: 'error',
      });
      if (!response.ok) throw new Error();
      const parsed = mentorResponseSchema.safeParse(await response.json());
      if (!parsed.success) throw new Error();
      return parsed.data;
    } catch {
      throw new Error(mentorError);
    }
  });