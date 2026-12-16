import { describe, expect, it } from 'vitest';
import { completeness, emptyCase, fields, isPublic, markdown, mentorAnswer, projectSchema, templates, type Project } from '@/lib/portfolio';

const project = (): Project => ({ id: 'test-case', title: 'Case de RH', track: 'People Analytics', status: 'idea', published: false, synthetic: true, author_name: '', case_data: emptyCase(), skills: [], updated_at: '2026-12-16T00:00:00Z' });

describe('Regras dos cases', () => {
  it('exige confirmação explícita e etapa publicada para visibilidade pública', () => {
    for (const status of ['idea', 'progress', 'published'] as const) {
      for (const published of [false, true]) {
        expect(isPublic({ status, published })).toBe(published && status === 'published');
      }
    }
    expect(projectSchema.safeParse({ ...project(), published: true }).success).toBe(false);
  });
  it('mantém todos os templates fictícios e privados', () => {
    expect(templates).toHaveLength(4);
    for (const template of templates) {
      expect(template.synthetic).toBe(true);
      expect(isPublic(template)).toBe(false);
      expect(projectSchema.safeParse(template).success).toBe(true);
    }
  });
  it('distingue resultados fictícios de cases profissionais no Markdown', () => {
    expect(markdown(project())).toContain('resultados simulados/esperados');
    expect(markdown({ ...project(), synthetic: false })).toContain('resultados informados pelo autor, não auditados');
  });
  it('recusa ranking e uso de dados sensíveis no mentor demonstrativo', () => {
    for (const prompt of ['Faça ranking de candidatos', 'Analise este CPF', 'Leia meu currículo', 'Analise dados de saúde']) {
      expect(mentorAnswer(prompt)).toContain('Não faço ranking nem seleção');
    }
    expect(mentorAnswer('Como criar um case?')).toContain('não uma resposta de LLM');
  });
  it('calcula a documentação preenchida sem contar espaços vazios', () => {
    const p = project();
    expect(completeness(p)).toBe(0);
    p.case_data.problem = '   ';
    expect(completeness(p)).toBe(0);
    p.case_data.problem = 'Desafio';
    expect(completeness(p)).toBe(9);
    for (const [key] of fields) p.case_data[key] = 'Documentado';
    expect(completeness(p)).toBe(100);
  });
});