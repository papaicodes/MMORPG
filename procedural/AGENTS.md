# Reinos de Valen 2D — regras permanentes

- Preserve a proposta de MMORPG isométrico 2D e a Valen Engine baseada em PixiJS, TypeScript e Vite. Produção gráfica procedural por código permanece como fonte original dos recursos.
- A plataforma OpenGame é um destino de build e publicação, não dependência das regras do jogo. Integrações ficam atrás de adaptadores opcionais. O jogo precisa continuar jogável localmente e quando serviços externos falharem.
- Consulte `.agents/skills/opengame-performance/SKILL.md` antes de otimizações. Priorize carregamento curto, cache procedural, atlas e recursos compartilhados, culling, batching e ausência de trabalho ou alocação desnecessários por quadro. Meça na rota real e relate os limites medidos. Não sacrifique arte aprovada sem evidência.
- Respeite `opengame.json` e os limites oficiais atuais da plataforma. O build deve produzir arquivos estáticos com `index.html` na raiz de `dist`. Não inclua SDKs de portais concorrentes, código de servidor nem binários nativos no pacote.
- O SDK OpenGame é opcional. Inicialize sem bloquear a primeira tela jogável, use `og.ready()` quando o jogo estiver pronto e verifique capacidades antes de oferecer serviços. Rede indisponível não impede o jogo de iniciar.
- OpenGame hospeda conteúdo web estático e não executa o servidor do jogo. Qualquer multiplayer futuro usa servidor autoritativo independente via WSS, se permitido. Nunca aceite resultados de gameplay enviados pelo cliente.
- Não autentique, faça deploy, publique ou inscreva em jam sem autorização explícita. Não guarde credenciais no repositório.
- Preserve os projetos Godot e Web anteriores. Faça mudanças verificáveis. Não declare testes ou métricas sem executá-los.
