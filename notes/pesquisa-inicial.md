# Pesquisa inicial: experimento cognitivo com humanos + "participantes sintéticos" (LLM personas)

*Curso "Approches expérimentales de la cognition" (HSS, X, C. Pallier). Data: 2026-12-06.*
*Convenção: **[verificado]** = conferido na fonte primária (abstract/HTML do paper); **[secundário]** = só via resumo, imprensa ou snippet; **[não verificado]** = de memória ou estimativa, conferir antes de citar.*

---

## 1. O "artigo recente" sobre synthetic consumers / personas para market research

**Candidato mais provável: Maier et al. (2025), PyMC Labs + Colgate-Palmolive.** Bate com "AI agents com diferentes personalidades para market research". Teve muita cobertura de imprensa em out/2025 (VentureBeat, Decrypt).

### 1a. Maier, Aslak, Fiaschi, Rismal, Fletcher, Luhmann, Dow, Pappas, Wiecki (2025). *LLMs Reproduce Human Purchase Intent via Semantic Similarity Elicitation of Likert Ratings*. arXiv:2510.08338 (v1 9 out. 2025, v3 27 out. 2025) [verificado]
- **Dados:** 57 surveys de conceitos de produtos de higiene pessoal (Colgate), 9 300 respostas humanas de purchase intent numa escala Likert de 5 pontos.
- **Método:** cada respondente sintético recebe uma persona demográfica (idade, renda, gênero, região...) e o conceito do produto. Três modos de elicitação:
  - **DLR** (direct Likert rating, "responda 1–5"): o ranking dos produtos sai razoável (~80% de *correlation attainment*), mas a distribuição é irrealista: o modelo responde quase sempre "3" e quase nunca 1 ou 5 (KS-similarity 0,26 com GPT-4o).
  - **FLR:** o modelo responde em texto livre e outro LLM converte o texto em nota.
  - **SSR** (semantic similarity rating): o texto livre é convertido em embedding (`text-embedding-3-small`) e comparado por similaridade de cosseno a frases-âncora de referência, uma por ponto da escala, o que dá uma *distribuição* sobre 1–5. Resultado: KS ≈ 0,88 (GPT-4o) / 0,80 (Gemini-2.0-flash) e ~90% da fiabilidade teste-reteste humana.
- **Personas importam:** GPT-4o reproduziu o padrão côncavo da idade (jovens e idosos com intenção de compra mais baixa) e o efeito da renda baixa. Gênero, região e etnia foram mal reproduzidos. **Sem persona**, a distribuição continua realista (K = 0,91), mas a correlação com o ranking humano cai de ~92% para ~50%: o modelo fica "positivo demais" e menos discriminante.
- **Limitações declaradas pelos autores:** as frases-âncora foram otimizadas manualmente para estes 57 surveys; o método depende do embedding usado; não cria preferências válidas onde o modelo conhece pouco do domínio; só testou purchase intent e um setor; o objetivo é recuperar distribuições agregadas e rankings, não prever escolhas individuais. Não encontrei replicação independente.
- **Para o projeto:** a lição metodológica (pedir um número diretamente a um LLM dá respostas centradas e sem variância; elicitar por texto ou por log-probs é melhor) vale para *qualquer* escala Likert que você queira comparar entre humanos e LLMs.

### 1b. Brand, Israeli & Ngwe (2023–). *Using LLMs for Market Research* (HBS Working Paper 23-062; SSRN 4395751) [secundário]
- Usaram GPT-3.5-turbo como consumidor sintético em escolhas e conjoint. Exemplo: disposição a pagar (WTP) por flúor na pasta de dente, entre outros bens de consumo.
- O modelo reproduz curvas de demanda decrescentes e preferências plausíveis para atributos *familiares*. Para atributos novos, as estimativas de WTP são muitas vezes erradas, às vezes até com o sinal trocado. Fazer fine-tuning com dados de surveys anteriores ajuda.
- **Conclusão dos autores:** o LLM serve como complemento para triagem em fase inicial, não como substituto dos humanos.

### 1c. Park et al. (2024). *Generative Agent Simulations of 1,000 People*. arXiv:2411.10109 [verificado no abstract]
- 1 052 pessoas reais (amostra estratificada dos EUA) deram uma entrevista qualitativa de 2 h. Cada agente LLM é condicionado no transcript da entrevista da pessoa correspondente.
- Os agentes reproduzem as respostas ao General Social Survey (GSS) com **85% da acurácia teste-reteste da própria pessoa** duas semanas depois. Atenção: 85% é uma razão em relação ao teste-reteste, não 85% de acerto bruto.
- Também prevêem traços de personalidade e resultados de experimentos, e mostram menos viés entre grupos raciais e ideológicos do que agentes condicionados só em demografia.
- **Implicação:** uma persona demográfica curta ("mulher, 35 anos, de esquerda") é muito mais fraca do que uma persona rica em dados individuais.

### 1d. Mais recente (2026)
- **Kaiser et al. (abr. 2026)**, *Leaving Insight to Digital Twins?*, NIM Marketing Intelligence Review 18(1) [secundário]. Digital twins construídos com GPT-4o captam as tendências gerais e acertam acima do acaso, mas **superestimam a escolha de marcas conhecidas** e têm **variância significativamente menor** que os humanos.
- **Kinzinger & Hartmann (jun. 2026)**, arXiv:2606.04592 [verificado no abstract]. Twins individuais construídos a partir do painel socioeconômico alemão (SOEP), 500 pessoas, 2,1 M respostas, LLMs open-weight. Melhor configuração: 78,8% de acurácia, r = 0,59. Os ganhos saturam quando se acrescenta mais informação.

---

## 2. LLMs como participantes em psicologia cognitiva

| Trabalho | O que mostra |
|---|---|
| **Binz & Schulz (2023), PNAS 120(6)** "Using cognitive psychology to understand GPT-3" [verificado] | Em 12 vinhetas clássicas (heurísticas e vieses), GPT-3 acerta ou erra *como humanos*. Pequenas perturbações das vinhetas mudam a resposta (versões adversariais), o que sugere contaminação. Em tarefas de bandit decide bem, mas não mostra exploração dirigida e falha em raciocínio causal. |
| **Argyle et al. (2023), Political Analysis 31(3)** "Out of One, Many" [verificado] | Introduz "silicon samples": GPT-3 condicionado em backstories sociodemográficas de respondentes reais (ANES) reproduz distribuições de subgrupos. Define **algorithmic fidelity** com 4 critérios. |
| **Aher, Arriaga & Kalai (2023), ICML** "Turing Experiments" [verificado] | Replicam Ultimatum Game, garden-path sentences e Milgram. No Wisdom of Crowds aparece uma **hyper-accuracy distortion**: os participantes simulados dão respostas perfeitas a perguntas obscuras, e o problema piora nos modelos maiores e alinhados (ChatGPT, GPT-4). |
| **Dillion, Tandon, Gu & Gray (2023), Trends Cogn. Sci.** [secundário] | Julgamentos morais de GPT-3.5 correlacionam r ≈ 0,95 com médias humanas em 464 cenários. |
| **Hagendorff, Fabi & Kosinski (2023), Nature Comput. Sci. 3** [verificado] | No CRT e em ilusões semânticas, a progressão GPT-1 → GPT-3 mostra *mais* erros intuitivos "humanos" (N humanos = 455). Com ChatGPT o padrão se inverte: GPT-4 acerta 96%. Ou seja, os modelos atuais são "racionais demais". |
| **Binz et al. (2025), Nature 644:1002–1009, "Centaur" / Psych-101** [verificado no arXiv v3] | Llama-3.1-70B ajustado (fine-tuning) em Psych-101: 160 experimentos, >60 000 participantes, >10 M escolhas, todos transcritos em linguagem natural. Prevê participantes não vistos melhor que modelos cognitivos clássicos. **RT:** usando a *entropia da resposta* do modelo (lei de Hick) num modelo misto, sobre ~4 M RTs, Centaur explica R² condicional = 0,58, contra 0,40 do Llama base e 0,38 dos modelos cognitivos. Limitações reconhecidas pelos autores: viés WEIRD, foco em aprendizagem e decisão, só tarefas expressáveis em texto. |

**Críticas principais**
- **Homogeneidade / falta de variância:** as respostas se concentram no ponto médio da escala (Maier: quase tudo "3") e a variância é menor que a humana (Kaiser 2026). A hyper-accuracy (Aher) é outra face do mesmo problema.
- **Flattening de grupos identitários:** Wang, Morgenstern & Dickerson, arXiv:2402.01908 [verificado no arXiv; versão em Nature Machine Intelligence *não verificada*]. Com 4 LLMs, 3 200 respostas e 16 identidades, os modelos *misportray* (tendem a reproduzir o que outgroups pensam do grupo) e *flatten* (variância intragrupo baixa). Prompts de identidade também essencializam os grupos.
- **Viés WEIRD:** Atari, Xue, Park, Blasi & Henrich (2023), "Which Humans?" (PsyArXiv) [secundário]. As respostas do GPT se parecem com as de populações WEIRD, e a similaridade cai com a distância cultural aos EUA (r ≈ −0,70). Relevante porque a sua amostra vai ser de estudantes franceses.
- **Contaminação:** Linda, Asian disease, CRT ("bat and ball") e a própria Psych-101 estão no corpus de treino. Binz & Schulz já mostravam que mudar a formulação altera a resposta. Sobre Centaur, Bowers et al. (Bristol, 2025–26) relatam memória de curto prazo e RTs nada humanos, e outros autores apontam overfitting e memorização [secundário: imprensa e release de Bristol; paper primário não localizado]. Ver também *Not Yet AlphaFold for the Mind*, arXiv:2508.07887 [secundário]: boa capacidade preditiva, mas o comportamento *gerado* diverge do humano.
- **Sensibilidade à formulação:** Schröder et al. (2025), arXiv:2508.06950 [verificado no abstract]. Reformular levemente 30 cenários morais derruba a concordância humano–LLM que era alta em Dillion et al. A recomendação dos autores é validar a similaridade em cada experimento específico.
- **Vieses "ao contrário":** no estudo Wharton 2024 (GPT-3.5/4, 40 000 ensaios), o GPT-4 mostrou anchoring *na direção oposta* à humana em algumas condições [secundário]. Em arXiv:2410.02820, GPT-4o quase não comete conjunction fallacy, mas é suscetível a framing [secundário].

**O que replica bem e o que replica mal**
- **Bem:** julgamentos agregados sobre itens familiares (moralidade média, tipicidade, ranking de produtos), efeitos de linguagem (garden-path, plausibilidade) e médias de grupo.
- **Mal:** variância e caudas da distribuição, diferenças individuais, subgrupos minoritários, estímulos novos ou reformulados, e erros intuitivos (os modelos modernos "acertam demais").

**Dá para comparar RT?** Não diretamente: o LLM não tem RT. Há três proxies defensáveis:
1. **Surprisal / log-prob** (−log p) de uma palavra ou resposta. Está bem estabelecido como preditor de tempos de *leitura*. Para *lexical decision* especificamente não achei comparação direta LLM-log-prob × RT controlando frequência [não verificado]. Há evidência de que frequências derivadas de texto gerado por LLM explicam variância em RTs de LDT (estudo alemão, PMC12571048) [secundário].
2. **Entropia da distribuição de escolha** (lei de Hick), como em Centaur.
3. **Número de tokens de raciocínio** num modelo "reasoning" [não verificado; especulativo].

O desenho honesto: comparar a *ordem de dificuldade dos itens* (correlação item a item entre o RT humano médio e o proxy do LLM), não milissegundos.

---

## 3. Paradigmas candidatos (humanos N≈10 within-subject + LLM personas)

Tamanhos de efeito = ordem de grandeza da literatura clássica **[não verificado: conferir os números exatos antes do relatório]**.

| # | Paradigma (ref.) | Efeito humano | Força com N≈10 within | Como o LLM faria | Contaminação | O que a comparação mostra |
|---|---|---|---|---|---|---|
| 1 | **Lexical decision**: frequência × comprimento (Lexique 3, New et al.) | Frequência: ~50–100 ms de diferença alta vs baixa, muito robusto. Comprimento em LDT é fraco e não linear. | **Forte** para frequência; fraco para comprimento | Log-prob/surprisal da palavra (modelo local com logits); classificação palavra/não-palavra (fácil demais, ~100%) | Baixa (os itens são seus) | Se o surprisal do LLM prevê o RT humano item a item melhor que a frequência Lexique. Personas não fazem sentido aqui. |
| 2 | **Rotação mental 2D** (Shepard & Metzler 1971; dados do curso) | RT cresce ~linear com o ângulo; enorme | **Muito forte** | Só com modelo multimodal (imagem); LLMs de texto não fazem. Acurácia e entropia × ângulo | Média | Se um VLM mostra "custo de ângulo" (provavelmente não). Arriscado e caro. |
| 3 | **Word superiority** (Reicher 1969) | ~5–10 pts de acurácia, exige exibição mascarada de ~30–60 ms | Moderada; timing no browser é crítico | Não há análogo perceptual (o LLM vê o texto inteiro) | Alta | Pouco informativa para LLM. Melhor só para humanos. |
| 4 | **Stroop** (palavra-cor) | ~70–120 ms de interferência, d > 1 | **Muito forte** | Não há análogo em texto (no máximo um VLM com imagem colorida) | Alta | Fraca do lado LLM. |
| 5 | **Tipicidade / verificação de categoria** ("um pardal é um pássaro?" vs "um pinguim...") (Rosch 1975) | RT e erros maiores para itens atípicos; robusto | **Forte** (muitos itens por sujeito) | Rating de tipicidade 1–7 (via log-probs ou SSR) + log-prob de "sim" | Média (normas de tipicidade estão online) | Correlação item a item: tipicidade LLM × RT humano. Personas (idade, país) mudam a tipicidade? (comida, animais regionais) |
| 6 | **Framing** (Asian disease; Tversky & Kahneman 1981) | Clássico *between*, grande. Within com vários problemas em pares é mais fraco e o participante percebe. | **Fraca/moderada** com N=10 | Ambos os frames × N personas, com log-probs da escolha | **Muito alta** | LLM pode ter efeito maior ou nulo; comparar a direção. Interessante, mas o lado humano fica subpotente. |
| 7 | **Anchoring** (Jacowitz & Kahneman 1995; Many Labs 1) | Grande, mas desenho *between* (âncora alta vs baixa) | Within só com muitos itens e âncoras contrabalançadas; viável com ~20 quantidades | Fácil; Wharton achou anchoring às vezes invertido no GPT-4 | Média (quantidades novas reduzem) | Bom contraste: o efeito existe nas duas populações? Mesma direção? |
| 8 | **Conjunction fallacy / base-rate / CRT** | Linda: ~80% de erro nos estudos originais; CRT: humanos ~1–1,5/3 | 1 item por sujeito → só descritivo com N=10. Usar 8–10 itens *novos* do tipo Linda | Modelos modernos acertam (Hagendorff: GPT-4 96% no CRT) | **Muito alta** para os itens clássicos | Mostra "LLM racional demais": hyper-accuracy. Exige itens novos para controlar contaminação. |
| 9 | **Purchase intent Likert** (Maier 2025) | Não é um "efeito", é uma distribuição e um ranking de produtos | OK: 10 humanos × 20 conceitos dá para ranking, mas não para subgrupos | Personas + SSR ou DLR | Baixa (conceitos inventados) | Replica diretamente o artigo de market research: DLR vs SSR, variância, ranking. |

**Leitura honesta:** com N≈10, só têm efeito within-subject garantido as tarefas de **RT com muitos ensaios** (lexical decision por frequência, rotação mental, Stroop, tipicidade). Os vieses de julgamento são clássicos em desenho *between* e com um item por pessoa: com 10 pessoas ficam descritivos, a menos que se usem muitos itens por sujeito. Ao mesmo tempo, o lado LLM é mais interessante justamente nos julgamentos. **O meio-termo é a tipicidade/categorização** (ou lexical decision + surprisal): efeito humano forte, comparação item a item com o LLM bem definida e personas plausíveis.

---

## 4. Ferramentas

**Frameworks de experimento**
- **jsPsych** (JS, roda no browser): ideal para GitHub Pages. Os RTs medidos no browser saem ~10–40 ms mais longos que em laboratório, com atraso quase constante e variância parecida (docs jsPsych; de Leeuw & Motz 2016, BRM). Como o atraso é constante, as diferenças *within-subject* sobrevivem. Para exibições muito curtas (word superiority, ~30 ms) a precisão depende do monitor (60 Hz = passos de 16,7 ms) e do browser (Bridges et al. 2020, PeerJ 9414).
- **PsychoPy / PsychoJS + Pavlovia:** Builder gráfico, exporta para o browser. Pavlovia cobra por sessão (~£0,24 + IVA por sessão, segundo blog e discourse) ou licença institucional (~£1 800/ano) [secundário, conferir em psychopy.org/pricing]. Para 10–30 sessões o custo é pequeno.
- **goxpyriment** (Pallier, Bonnaire & Fourcade, arXiv:2604.15245, abr. 2026; github.com/chrplr/goxpyriment): Go + SDL3, compila para um binário único sem dependências, e o GC pode ser desligado para dar bom timing. Está em beta. Serve para laboratório ou para o laptop de cada voluntário, não para web. Como é a ferramenta do professor, conta pontos e ele pode ajudar.
- **Expyriment** (Python, laboratório) e **lab.js** (builder web, exporta para JATOS/Pavlovia/etc.) são alternativas.

**Coleta de dados com jsPsych no GitHub Pages**

| Opção | Custo | Notas |
|---|---|---|
| **DataPipe → OSF** (pipe.jspsych.org) | Grátis, open-source | Plugin `@jspsych-contrib/plugin-pipe`; os dados vão para um componente OSF (pode ser público = "born-open"). Opção recomendada. Há repositório de exemplo `jspsych/example-datapipe-experiment`. |
| **CSV local** (`jsPsych.data.get().localSave('csv', ...)`) | Grátis | Cada voluntário baixa e te envia o arquivo. Frágil, mas serve como backup. |
| **Cognition.run** | Plano básico grátis [limites não verificados] | Hospedagem específica para jsPsych, mantida por uma pessoa (risco de continuidade). |
| **JATOS** | Grátis, mas é preciso hospedar o servidor | Overkill para 10 pessoas. Servidores gratuitos tipo MindProbe [não verificado]. |
| **Pavlovia** | Por sessão | Faz sentido se usar PsychoPy. |

**Rodar LLM personas barato**
- **Local via Ollama** (Llama 3.x 8B, Qwen, Mistral, Gemma): custo zero, versão fixável por hash do modelo, e roda num laptop com GPU ou num CPU decente (lento). Para **log-probs/surprisal**, usar Hugging Face `transformers` diretamente (acesso aos logits) é mais simples e transparente que o Ollama.
- **APIs** (OpenAI, Anthropic, Google): para ~20 personas × ~100 itens com prompts curtos, a ordem de grandeza é de alguns dólares nos modelos pequenos [preços não verificados aqui: conferir as páginas de pricing]. Nem todas as APIs expõem log-probs.
- **Centaur:** pesos públicos no Hugging Face (70B; existe versão menor?) [não verificado]. Pesado demais para um laptop.
- **Reprodutibilidade:** temperature 0 + seed fixa *não* garante determinismo (não-associatividade de float e batching; ver arXiv:2408.04667). Por isso: (i) fixar modelo e versão exatos (snapshot datado ou hash no Ollama), (ii) arquivar no repositório todos os prompts e respostas brutas (JSONL), (iii) para *simular uma população*, usar temperature ~1 e várias amostras por persona, porque temperature 0 colapsa a variância e reproduz o artefato de homogeneidade, (iv) preferir log-probs a respostas amostradas quando possível, porque são determinísticos o bastante e informativos, (v) aleatorizar e contrabalançar ordem e formulação dos itens também para o LLM.

---

## 5. Ideias (ordenadas)

### Ideia 1 (recomendada): Tipicidade categorial, humanos vs. LLM-personas
- **Pergunta:** a estrutura graduada das categorias (pardal > pinguim) de um LLM prevê a dificuldade humana? Personas de diferentes idades e países mudam a tipicidade do LLM como mudariam a de humanos?
- **Hipótese:** H1, RT humano maior para membros atípicos (within-subject, forte). H2, a tipicidade do LLM correlaciona com o RT humano item a item (r > 0,5). H3, as personas do LLM têm variância *menor* que a variância entre sujeitos humanos (flattening).
- **Tarefa humana:** jsPsych, verificação "X é um Y?" com ~120 ensaios (6 categorias × 10 membros de tipicidade variada + foils), seguida de um bloco curto de rating de tipicidade 1–7. Cerca de 15 min, em francês.
- **Tarefa LLM:** (a) log-prob de "oui" dado "Un pingouin est-il un oiseau ?", (b) rating 1–7 via log-probs sobre os tokens 1–7 ou via SSR, para ~20 personas × várias amostras.
- **Análise:** modelo misto `RT ~ typicality + (1|subj) + (1|item)`; correlação item a item humano–LLM; comparação das variâncias entre sujeitos humanos e entre personas.
- **Riscos:** normas de tipicidade estão no corpus (há contaminação, mas não é um "teste famoso"); escolha dos itens; N=10 pequeno para H3.

### Ideia 2: Decisão lexical em francês (frequência) + surprisal do LLM
- **Pergunta:** a surprisal de um LLM é um preditor melhor do RT de decisão lexical do que a frequência de Lexique?
- **Hipótese:** efeito de frequência robusto (within). O surprisal explica variância além do log-frequência.
- **Tarefa humana:** paradigma do curso (palavras de Lexique, frequência × comprimento + pseudo-palavras), ~200 ensaios.
- **Tarefa LLM:** surprisal de cada palavra (modelo local francês ou multilingue via `transformers`). Opcionalmente, decisão lexical por prompt (vai dar teto).
- **Análise:** modelo misto com log-freq vs surprisal; comparação de AIC/R².
- **Riscos:** tokenização em subpalavras complica o surprisal de uma palavra isolada; personas não entram (o twist "market research" se perde); tarefa LLM pouco "agente".

### Ideia 3: Purchase intent / preferência com personas (replicação mínima de Maier 2025) + um viés de julgamento
- **Pergunta:** LLM-personas reproduzem a distribuição e o ranking de intenção de compra de estudantes reais? DLR vs SSR? Há anchoring de preço nas duas populações?
- **Tarefa humana:** ~20 conceitos de produtos fictícios (Likert 1–5) + ~16 estimativas de preço com âncora alta ou baixa contrabalançada *within* (cada sujeito vê metade com cada âncora).
- **Tarefa LLM:** personas construídas a partir do mini-questionário demográfico dos próprios voluntários (digital twins leves, à la Park), mais personas genéricas; DLR vs SSR.
- **Análise:** KS entre distribuições, correlação de ranking, efeito de âncora (modelo misto), variância humana vs sintética.
- **Riscos:** o lado humano não tem um efeito cognitivo "clássico" forte (só o anchoring); N=10 não permite subgrupos; menos alinhado com "cognição" e mais com marketing, então o professor pode achar fora de escopo.

---

## Fontes

- Maier et al. 2025, arXiv:2510.08338: https://arxiv.org/abs/2510.08338 (HTML v2: https://arxiv.org/html/2510.08338v2)
- Brand, Israeli & Ngwe, *Using LLMs for Market Research*, SSRN 4395751: https://papers.ssrn.com/abstract=4395751 ; HBS: https://aiinstitute.hbs.edu/using-gpt-for-market-research/
- Park et al. 2024, arXiv:2411.10109: https://arxiv.org/abs/2411.10109
- Kaiser et al. 2026, NIM MIR 18(1): https://www.nim.org/en/publications/detail/leaving-insight-to-digital-twins
- Kinzinger & Hartmann 2026, arXiv:2606.04592: https://arxiv.org/abs/2606.04592
- Binz & Schulz 2023, PNAS: https://pmc.ncbi.nlm.nih.gov/articles/9963545/ (arXiv:2206.14576)
- Binz et al. 2025, Centaur, Nature 644:1002: https://pubmed.ncbi.nlm.nih.gov/40604288/ ; arXiv:2410.20268 https://arxiv.org/html/2410.20268v3
- Críticas a Centaur: https://www.bristol.ac.uk/psychology-neuroscience/news/2025/121---ai-model-of-human-mind.html ; https://arxiv.org/abs/2508.07887
- Argyle et al. 2023, arXiv:2209.06899: https://arxiv.org/abs/2209.06899
- Aher, Arriaga & Kalai 2023, ICML: https://proceedings.mlr.press/v202/aher23a.html
- Dillion et al. 2023 (TiCS), via cobertura: https://www.axios.com/2023/06/24/social-scientists-look-to-ai-models-to-study-human-behavior
- Schröder et al. 2025, arXiv:2508.06950: https://arxiv.org/abs/2508.06950
- Hagendorff, Fabi & Kosinski 2023, Nat. Comput. Sci.: https://www.nature.com/articles/s43588-023-00527-x
- Wang, Morgenstern & Dickerson, arXiv:2402.01908: https://arxiv.org/abs/2402.01908
- Atari et al. 2023, "Which Humans?": https://www.hks.harvard.edu/centers/cid/publications/which-humans
- Vieses cognitivos em LLMs: https://arxiv.org/abs/2410.02820 ; https://ai.wharton.upenn.edu/wp-content/uploads/2024/04/AI_biases_work.pdf
- Many Labs 1 (Klein et al. 2014): https://osf.io/wx7ck/wiki
- Frequência via LLM e RTs de LDT: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12571048/
- jsPsych timing: de Leeuw & Motz 2016 https://link.springer.com/10.3758/s13428-016-0776-3 ; Bridges et al. 2020 https://peerj.com/articles/9414.pdf
- DataPipe: https://github.com/jspsych/datapipe ; https://pipe.jspsych.org
- Pavlovia/PsychoPy pricing: https://psychopy.org/pricing.html ; https://docs.psychopy.org/consultancy.html
- goxpyriment: https://arxiv.org/abs/2604.15245 ; https://github.com/chrplr/goxpyriment
- Não-determinismo de LLMs: https://arxiv.org/abs/2408.04667
