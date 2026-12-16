import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useMutation } from '@tanstack/react-query';
import { Sparkles, Send, ShieldCheck, Check, AlertTriangle, UserRound } from 'lucide-react';
import { Workspace, PageHeading } from './workspace';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { mentorAnswer, tracks } from '@/lib/portfolio';
import { usePortfolio } from './portfolio-provider';
import { generateMentorCase } from '@/lib/mentor.functions';
import { mentorError, mentorInputSchema } from '@/lib/mentor';

function MentorCaseForm() {
  const { user, ready } = usePortfolio();
  if (!ready) return <section className="panel" role="status">Verificando sua sessão…</section>;
  if (!user) return <section className="panel"><h2>Gerar um case com IA</h2><p>Entre na sua conta para gerar uma proposta com IA. O chat de demonstração continua disponível abaixo.</p><Button asChild className="mt-4"><Link to="/auth">Entrar para gerar um case</Link></Button></section>;
  return <AuthenticatedMentorForm key={user.id}/>;
}

function AuthenticatedMentorForm() {
  const [area, setArea] = useState<string>(tracks[0]);
  const [problem, setProblem] = useState('');
  const [objective, setObjective] = useState('');
  const [confirmedSynthetic, setConfirmedSynthetic] = useState(false);
  const [validationError, setValidationError] = useState(false);
  const generate = useServerFn(generateMentorCase);
  const mutation = useMutation({ mutationFn: generate });

  return <section className="panel">
    <h2>Gerar um case com IA</h2>
    <p>Ao gerar, a área, o problema e o objetivo serão enviados para n8n/Gemini e registrados no histórico do Google Sheets. Use somente dados fictícios: não inclua dados pessoais, de candidatos ou informações sensíveis.</p>
    <p className="field-help">Em recrutamento, apenas apoio administrativo — nunca ranking ou seleção de candidatos. Revise a resposta da IA; métricas propostas são esperadas, não resultados comprovados.</p>
    <form onSubmit={e => {
      e.preventDefault();
      if (mutation.isPending) return;
      const parsed = mentorInputSchema.safeParse({ area, problem, objective, confirmedSynthetic });
      setValidationError(!parsed.success);
      if (parsed.success) mutation.mutate({ data: parsed.data });
    }}>
      <fieldset disabled={mutation.isPending} className="min-w-0">
        <label>Área<select value={area} onChange={e => setArea(e.target.value)}>{tracks.map(track => <option key={track} value={track}>{track}</option>)}</select></label>
        <label>Problema<Textarea required minLength={10} maxLength={500} rows={3} value={problem} onChange={e => setProblem(e.target.value)}/><span className="field-help">10 a 500 caracteres.</span></label>
        <label>Objetivo<Textarea required minLength={10} maxLength={300} rows={3} value={objective} onChange={e => setObjective(e.target.value)}/><span className="field-help">10 a 300 caracteres.</span></label>
        <label className="check-label"><input type="checkbox" required checked={confirmedSynthetic} onChange={e => setConfirmedSynthetic(e.target.checked)}/><span>Confirmo que os dados são fictícios e não contêm dados pessoais ou sensíveis.</span></label>
        <Button className="mt-4" type="submit" disabled={mutation.isPending || !confirmedSynthetic}><Sparkles size={16}/>{mutation.isPending ? 'Gerando case…' : 'Gerar case'}</Button>
      </fieldset>
    </form>
    {mutation.isPending && <p role="status" className="field-help">Gerando sua proposta. Aguarde…</p>}
    {validationError && <p role="alert" className="error-message">Confira a área, os limites dos campos e a confirmação de dados fictícios.</p>}
    {mutation.isError && <p role="alert" className="error-message">{mentorError}</p>}
    {mutation.isSuccess && <div aria-live="polite" className="mt-6">
      {([['proposta', 'Proposta de case'], ['metrica', 'Métrica de sucesso'], ['experimento', 'Primeiro experimento']] as const).map(([key, title]) => <section key={key} className="mt-4"><h3>{title}</h3><p className="whitespace-pre-wrap wrap-anywhere">{mutation.data[key]}</p></section>)}
    </div>}
  </section>;
}
const suggestions=['Como transformar uma rotina de RH em um case?','Quais métricas posso usar em People Analytics?','Como documentar uma automação de onboarding?'];
export function MentorPage(){const [prompt,setPrompt]=useState('');const [messages,setMessages]=useState<{role:'user'|'mentor';text:string}[]>([]);function send(text:string){if(!text.trim())return;setMessages(prev=>[...prev,{role:'user',text:text.trim()},{role:'mentor',text:mentorAnswer(text)}]);setPrompt('');}return <Workspace><PageHeading eyebrow="NOVAS PERSPECTIVAS PARA SUAS IDEIAS" title="Mentor AI" description="Um ponto de partida para conectar desafios de RH a projetos de tecnologia."/><MentorCaseForm/><div className="info-banner"><Sparkles size={18}/><span><strong>Modo demonstração.</strong> Respostas pré-definidas, sem chamada a LLM. Nenhuma mensagem é enviada a um provedor de IA ou armazenada.</span></div><div className="mentor-chat"><div className="chat-intro"><span className="mentor-orb"><Sparkles size={30}/></span><h2>Vamos dar forma à sua próxima ideia?</h2><p>Você conhece o RH. Vamos organizar esse conhecimento em um case claro e relevante.</p><div className="suggestion-grid">{suggestions.map(s=><button key={s} onClick={()=>send(s)}>{s}<Sparkles size={15}/></button>)}</div></div><div className="messages" aria-live="polite">{messages.map((m,i)=><div className={'message '+m.role} key={i}><span>{m.role==='mentor'?<Sparkles size={17}/>:<UserRound size={17}/>}</span><div><strong>{m.role==='mentor'?'Mentor · demonstração':'Você'}</strong><p>{m.text}</p></div></div>)}</div><form onSubmit={e=>{e.preventDefault();send(prompt);}} className="chat-input"><Textarea aria-label="Sua pergunta ao mentor" value={prompt} maxLength={1500} rows={2} onChange={e=>setPrompt(e.target.value)} placeholder="Conte qual desafio de RH você quer transformar..."/><Button type="submit" disabled={!prompt.trim()} aria-label="Enviar pergunta"><Send size={18}/></Button></form><p className="chat-footnote"><ShieldCheck size={13}/>Não envie dados pessoais, informações de candidatos ou dados sensíveis.</p></div></Workspace>;}
const checklist=['Usar dados sintéticos nos exemplos e identificar sua origem.','Rotular metas como esperadas e resultados demonstrativos como simulados.','Remover CPF, documentos, dados de saúde, currículos e informações de terceiros.','Revisar todos os campos e o nome do autor antes de publicar.','Em recrutamento, limitar o uso ao apoio administrativo, nunca ranking ou seleção.','Confirmar isolamento entre duas contas e testar acessos públicos antes do lançamento.','Revisar acessibilidade, retenção de dados e requisitos legais aplicáveis.'];
export function SecurityPage(){const [checked,setChecked]=useState<string[]>([]);return <Workspace><PageHeading eyebrow="TECNOLOGIA COM RESPONSABILIDADE" title="Privacidade e segurança" description="Um checklist para criar cases responsáveis — não um selo de auditoria ou conformidade."/><div className="info-banner"><AlertTriangle size={18}/>O MVP não passou por auditoria independente de segurança, LGPD ou acessibilidade.</div><div className="project-grid two-columns"><section className="panel"><ShieldCheck size={28}/><h2>Antes de compartilhar</h2><p>Marque os itens que você revisou. As marcações valem apenas nesta sessão.</p><div className="security-checks">{checklist.map(s=><label key={s}><input type="checkbox" checked={checked.includes(s)} onChange={e=>setChecked(prev=>e.target.checked?[...prev,s]:prev.filter(x=>x!==s))}/><span>{s}</span></label>)}</div></section><section className="panel"><h2>Como este MVP trata seus dados</h2><h3>Privado por padrão</h3><p>Perfis são privados. Cases só ficam visíveis na internet após confirmação explícita de publicação. Você pode torná-los privados novamente.</p><h3>Demonstração separada</h3><p>Sem uma conta, alterações ficam apenas na memória desta sessão. Não são publicadas nem armazenadas permanentemente.</p><h3>AI Mentor: demonstração e geração real</h3><p>O chat de demonstração usa respostas locais e não envia mensagens. No formulário autenticado “Gerar um case com IA”, a área, o problema e o objetivo são enviados para n8n/Gemini e registrados no histórico do Google Sheets, após confirmação de dados fictícios. Não enviamos seu e-mail, perfil, token de login ou outros cases. Revise as respostas antes de usá-las; a retenção e os controles dos serviços externos precisam ser verificados pelo responsável pela automação.</p><h3>Controles e limitações</h3><p>As regras de acesso estão no Lovable Cloud. Isso não substitui revisão de segurança, teste entre contas e avaliação jurídica. Links públicos podem ser copiados por terceiros; retirar a publicação não apaga cópias já feitas.</p></section></div></Workspace>;}
