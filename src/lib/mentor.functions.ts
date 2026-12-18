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
    let stage: 'configuration' | 'transport' | 'http' | 'response' = 'configuration';
    let status: number | undefined;
    try {
      const webhook = process.env['MENTOR_WEBHOOK_URL'];
      const secret = process.env['MENTOR_WEBHOOK_SECRET'];
      if (!webhook || !secret || !secret.trim() || /[\r\n]/.test(secret)) throw new Error();
      const url = new URL(webhook);
      if (url.protocol !== 'https:' || url.username || url.password) throw new Error();

      stage = 'transport';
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
        // Workers accept manual mode, which prevents forwarding the secret to a redirect target.
        redirect: 'manual',
      });
      stage = 'http';
      status = response.status;
      if (!response.ok) throw new Error();
      stage = 'response';
      const parsed = mentorResponseSchema.safeParse(await response.json());
      if (!parsed.success) throw new Error();
      return parsed.data;
    } catch {
      console.warn('[mentor] Não foi possível concluir o pedido', { stage, status });
      throw new Error(mentorError);
    }
  });
