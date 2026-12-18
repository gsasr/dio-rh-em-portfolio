import { afterEach, describe, expect, it, vi } from 'vitest';
import { mentorError, mentorInputSchema, mentorResponseSchema } from '@/lib/mentor';

const captured = vi.hoisted(() => ({
  middleware: vi.fn(),
  validate: undefined as undefined | ((input: unknown) => unknown),
}));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: captured.middleware }));
vi.mock('@tanstack/react-start', () => ({
  createServerFn: (options: unknown) => {
    expect(options).toEqual({ method: 'POST' });
    return {
      middleware: (middlewares: unknown[]) => {
        expect(middlewares).toEqual([captured.middleware]);
        return {
          inputValidator: (validator: (input: unknown) => unknown) => {
            captured.validate = validator;
            return { handler: (handler: unknown) => handler };
          },
        };
      },
    };
  },
}));
import { generateMentorCase } from '@/lib/mentor.functions';

const input = { area: 'People Analytics', problem: 'Indicadores fictícios dispersos.', objective: 'Criar um painel com dados sintéticos.', confirmedSynthetic: true } as const;
const output = { proposta: 'Painel de indicadores sintéticos.', metrica: 'Meta esperada de reduzir o tempo de relatório.', experimento: 'Testar o painel com uma base fictícia.' };
// The mock captures the handler without performing network I/O or authentication.
const handler = generateMentorCase as unknown as (args: { data: typeof input }) => Promise<typeof output>;

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe('Contrato do Mentor real', () => {
  it('valida limites, área existente, confirmação e rejeita campos extras', () => {
    expect(mentorInputSchema.safeParse(input).success).toBe(true);
    for (const changes of [
      { area: 'Outra área' }, { confirmedSynthetic: false },
      { problem: ' '.repeat(10) }, { problem: 'x'.repeat(9) }, { problem: 'x'.repeat(501) },
      { objective: 'x'.repeat(9) }, { objective: 'x'.repeat(301) }, { email: 'private@example.test' },
    ]) expect(mentorInputSchema.safeParse({ ...input, ...changes }).success).toBe(false);
    expect(mentorInputSchema.safeParse({ ...input, problem: 'x'.repeat(500), objective: 'x'.repeat(300) }).success).toBe(true);
    expect(() => captured.validate?.({ ...input, confirmedSynthetic: false })).toThrow(mentorError);
  });

  it('aceita só textos válidos com os limites definidos e remove campos extras', () => {
    expect(mentorResponseSchema.parse({ ...output, internal: 'omitir' })).toEqual(output);
    for (const [key, limit] of [['proposta', 800], ['metrica', 500], ['experimento', 800]] as const) {
      expect(mentorResponseSchema.safeParse({ ...output, [key]: ' ' }).success).toBe(false);
      expect(mentorResponseSchema.safeParse({ ...output, [key]: 'x'.repeat(limit) }).success).toBe(true);
      expect(mentorResponseSchema.safeParse({ ...output, [key]: 'x'.repeat(limit + 1) }).success).toBe(false);
    }
  });

  it('envia apenas os campos permitidos, bloqueia redirecionamento e usa timeout de 20 segundos', async () => {
    // Fixtures are test-only and unrelated to any configured secret.
    vi.stubEnv('MENTOR_WEBHOOK_URL', 'https://mentor.example.test/webhook');
    vi.stubEnv('MENTOR_WEBHOOK_SECRET', 'test-only-credential');
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(new AbortController().signal);
    const fetchMock = vi.fn(async (_url: unknown, init?: RequestInit) => {
      expect(init?.method).toBe('POST');
      expect(init?.redirect).toBe('manual');
      const body = JSON.parse(init?.body as string);
      expect(Object.keys(body).sort()).toEqual(['area', 'objective', 'problem', 'requestId']);
      expect(body).toMatchObject({ area: input.area, problem: input.problem, objective: input.objective });
      expect(body.requestId).toMatch(/^[0-9a-f-]{36}$/);
      const headers = new Headers(init?.headers);
      expect(headers.has('X-Mentor-Secret')).toBe(true);
      expect(headers.get('Content-Type')).toBe('application/json');
      expect(headers.has('Authorization')).toBe(false);
      return new Response(JSON.stringify({ ...output, internal: 'omitir' }));
    });
    vi.stubGlobal('fetch', fetchMock);
    expect(await handler({ data: input })).toEqual(output);
    expect(timeout).toHaveBeenCalledWith(20_000);
    timeout.mockRestore();
  });

  it('não chama o serviço com configuração ausente ou URL insegura', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('MENTOR_WEBHOOK_SECRET', 'test-only-credential');
    for (const url of ['', 'invalid', 'http://mentor.example.test', 'https://user:pass@mentor.example.test']) {
      vi.stubEnv('MENTOR_WEBHOOK_URL', url);
      await expect(handler({ data: input })).rejects.toThrow(mentorError);
    }
    vi.stubEnv('MENTOR_WEBHOOK_URL', 'https://mentor.example.test');
    vi.stubEnv('MENTOR_WEBHOOK_SECRET', '');
    await expect(handler({ data: input })).rejects.toThrow(mentorError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('retorna erro genérico para falha, timeout, JSON inválido e resposta fora do contrato', async () => {
    vi.stubEnv('MENTOR_WEBHOOK_URL', 'https://mentor.example.test');
    vi.stubEnv('MENTOR_WEBHOOK_SECRET', 'test-only-credential');
    for (const response of [new Response('', { status: 307, headers: { Location: 'https://other.example.test' } }), new Response('', { status: 500 }), new Response('not-json'), new Response(JSON.stringify({ proposta: 'texto' }))]) {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
      await expect(handler({ data: input })).rejects.toThrow(mentorError);
    }
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new DOMException('Timeout', 'TimeoutError')));
    await expect(handler({ data: input })).rejects.toThrow(mentorError);
  });
});