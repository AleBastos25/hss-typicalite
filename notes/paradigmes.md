# Comparação de paradigmas: humanos (N≈10, online, FR) vs. agentes LLM com personas

*Data: 2026-12-06. Continua `pesquisa-inicial.md` (não repete o que já está lá: Maier 2025, Park 2024, Binz, críticas de homogeneidade, ferramentas, DataPipe).*
*Convenção: **[verificado]** = conferido na fonte primária (abstract/texto); **[secundário]** = via citação de outro paper, snippet ou resumo; **[não verificado]** = de memória ou estimativa.*

---

## 0. Três fatos que condicionam todas as opções

1. **Persona só "pode" importar onde a variável da persona explica variância humana.** Hu & Collier (ACL 2024, "Quantifying the Persona Effect in LLM Simulations", arXiv:2402.10811) mostram que, nos datasets subjetivos de NLP, as variáveis de persona explicam <10% da variância das anotações humanas, e que o ganho do persona prompting é proporcional a essa fração [verificado no abstract]. Com 10 estudantes da X (mesma idade, mesmo curso, quase todos francófonos nativos), as variáveis do perfil (idade, área, língua) quase não variam. **Consequência:** o twin individual só pode ser testado com algo que *varie* entre os voluntários. Um TIPI (Big Five em 10 itens) e um item de autoavaliação de risco ajudam. Idade/área sozinhas não.
2. **Twins individuais acertam pouco no nível individual.** O mega-study de Peng, Toubia et al. (arXiv:2509.19088, "Digital Twins as Funhouse Mirrors"; 19 estudos, twins construídos com ~500 respostas por pessoa) relata r ≈ 0,20 entre twin e pessoa em 164 desfechos. Também descreve twins pouco confiáveis para médias e variâncias [secundário: resumo Columbia/Stanford + arXiv HTML]. Com um perfil de 4–5 linhas, a expectativa honesta é **r individual ≈ 0**. O teste certo é um teste de permutação: o twin *i* prevê o humano *i* melhor que os twins *j ≠ i*?
3. **Sem logprobs (Claude via API).** O substituto é **amostragem repetida a temperatura 1** (k = 5–10 respostas por item × persona). Da distribuição de respostas saem média, desvio e entropia, e entropia/desvio servem de proxy de "dificuldade" (à la Hick/Centaur) para correlacionar com o RT humano. Opções extras: pedir uma **distribuição verbalizada** ("répartis 100 points entre 1 et 7") ou fazer SSR (Maier 2025) com um modelo de embedding local multilíngue. Pedir um número uma vez só reproduz o artefato "tudo é 4".

---

## 1. Candidatos

### 1.1 Tipicidade / verificação categorial (Rosch 1975; Rips, Shoben & Smith 1973) — candidato principal

- **Referências:** Rosch (1975), *J. Exp. Psychol.: General* 104(3):192–233, doi:10.1037/0096-3445.104.3.192 [DOI não verificado]. Rips, Shoben & Smith (1973), *J. Verbal Learning & Verbal Behavior* 12:1–20, doi:10.1016/S0022-5371(73)80056-8 [verificado]. Gruenenfelder (2020), *Front. Psychol.* 11:98, doi:10.3389/fpsyg.2020.00098: o efeito de tipicidade é **muito maior quando os foils são coordenados relacionados** ("carotte – fruit") do que quando são não relacionados ("carotte – véhicule") [verificado no abstract]. Implicação de desenho: usar foils relacionados.
- **Efeito humano:** itens típicos são verificados mais rápido e com menos erros. A diferença típica vs. atípica é de ordem ~50–150 ms, e com ~40+ ensaios por condição e por sujeito o efeito within-subject é muito robusto [não verificado: ordem de grandeza da literatura; os valores exatos em ms de Gruenenfelder não puderam ser extraídos]. A frequência lexical e a production frequency estão confundidas com a tipicidade, então é preciso controlar a frequência (Lexique) [secundário].
- **Normas francesas:**
  - **Bueno & Megherbi (2009)**, *BRM* 41(4):1018–1028, doi:10.3758/BRM.41.4.1018. São 70 categorias e 200 participantes de duas universidades francesas, com **tarefa de produção** (a tipicidade é estimada pela production frequency, não por rating). Material suplementar no site da revista. Trata-se de uma tradução das categorias de Van Overschelde et al. (2004) [verificado via abstract + descrição em Gupta et al. 2025].
  - **Léger, Boumlak & Tijus (2008)**: 21 categorias, 3 grupos de 100 jovens adultos (7 categorias cada) [secundário, via Bueno & Megherbi]. A base **BASETY** (HAL halshs-00644522) cobre 21 categorias (animaux, oiseaux, fruits, légumes, meubles, outils, vêtements, véhicules, métiers, sports, instruments de musique…), com um grupo que produz exemplares e outro que julga a pertença e a tipicidade, todos de 18–30 anos [secundário: descrição do HAL; o texto completo foi bloqueado por anti-bot]. Revista e páginas de 2008 **não verificadas**.
  - **Marchal & Nicolas (2003)**: 38 categorias [secundário]. **Dubois (1983)**, *L'Année psychologique*, 22 categorias, 75 participantes [secundário]. **Dubois & Poitou (2002)**: citado (2002a/b), mas título e conteúdo não localizados [não verificado].
  - **Lexique** (New et al.) para frequência e comprimento [verificado no arquivo anterior] e **French Lexicon Project** (Ferrand et al. 2010, *BRM* 42(2):488–496, doi:10.3758/BRM.42.2.488; 38 840 palavras + 38 840 pseudopalavras, 975 participantes) para controlar o RT de decisão lexical das palavras [verificado].
- **LLM sem logprobs:** (a) rating de tipicidade 1–7 amostrado k vezes por persona; (b) verificação "oui/non" + confiança 0–100 (proxy de dificuldade = confiança baixa ou desacordo entre amostras).
- **Evidência LLM–humano:**
  - Heyman & Heyman (2024), *BRM* 56(5):4974–4981 (online 2023): ChatGPT (GPT-3.5) dá ratings de tipicidade com r ≈ 0,64 (inglês, jovens) / 0,60 (idosos) / 0,58 (holandês), e teste-reteste ≈ 0,85, parecido com o humano. Os próprios autores levantam a possibilidade de as normas estarem no corpus de treino [verificado no PMC11289022].
  - **Gupta, Haarer, …, Varma (CogSci 2025)**, "Cross-Language Typicality Effects in a Multilingual LLM": 8 categorias, GPT-4o-mini vs. normas de 5 línguas. **Francês (normas Bueno & Megherbi): ρ = 0,74**, inglês 0,69. Alinhamento fraco ou até negativo para Professions, Vegetables, Vehicles, e forte para Animals [verificado no PDF]. Isso mostra que o efeito existe em francês e dá uma referência numérica para a sua H2.
  - Vemuri, Shah & Varma (arXiv:2405.16128): modelos de *embedding* chegam a ρ ≈ 0,26–0,43 [verificado]. Modelos generativos com prompt são melhores.
- **Contaminação:** média. "Pingouin/oiseau" é o exemplo de manual e o modelo "sabe" que tem que responder atípico. As normas inglesas de Rosch estão certamente no corpus, e as francesas provavelmente pouco (Gupta et al. argumentam que o bom resultado em francês não se explica pelo tamanho do corpus). **Mitigação:** usar sobretudo exemplares não icônicos e comparar o LLM com a tipicidade *dos seus próprios voluntários*, não com a norma publicada.
- **Persona:** fraca na maioria das categorias (a tipicidade é muito consensual), mas plausível em **categorias culturais e de expertise**: plats/aliments, sports, métiers, musique, "matières scientifiques" (um X de física vs. de economia). Não encontrei estudo de persona × tipicidade [não verificado: busca negativa]. Gupta et al. mostram que as categorias culturalmente variáveis têm baixa concordância entre línguas, o que sugere onde procurar.
- **Conclusão provável:** o LLM prevê bem a ordem de tipicidade (ρ ~ 0,6–0,8) e prevê o RT humano item a item quase tão bem quanto a tipicidade humana. Personas mudam pouco. A variância entre personas fica menor que entre humanos (flattening).
- **Dificuldade técnica:** baixa (jsPsych `html-keyboard-response` + `survey-likert`).
- **Risco de interpretação:** confundir "LLM conhece a norma" com "LLM tem estrutura graduada". A frequência explica parte do RT, então é preciso uma regressão com log-freq como controle.

### 1.2 Similaridade / relação semântica com decisão rápida

- **Referências:** Marjieh, Sucholutsky, van Rijn, Jacoby & Griffiths (2024), *Scientific Reports*, "LLMs predict human sensory judgments across six modalities": similaridades pareadas de GPT correlacionam com as humanas e recuperam o círculo das cores e a espiral do pitch [verificado no abstract]. Trott (2024): julgamentos de GPT-4 sobre similaridade de palavras chegam a rivalizar com a concordância entre anotadores humanos [secundário]. Recursos em francês: Multi-SimLex (Vulić et al. 2020, arXiv:2003.04866) inclui francês, com 1 888 pares [secundário]; RG-65 francês (Joubarne & Inkpen 2011) [secundário].
- **Efeito humano:** em julgamento rápido "liés ? oui/non", o RT é maior para pares de relação intermédia (efeito de distância/dificuldade: U invertido em relação à força da associação) [não verificado]. É robusto, mas a hipótese é menos "clássica" que a de tipicidade.
- **Persona:** fraca (a similaridade é consensual). O argumento de Hu & Collier se aplica em cheio.
- **Contaminação:** alta para SimLex/WordSim, que são benchmarks padrão de NLP e certamente estão no treino. Com pares novos, baixa.
- **Comparação:** muito clara item a item, mas é quase uma réplica de Marjieh/Trott. Pouca novidade e quase nenhum papel para persona.
- **Risco:** colisão parcial com "colour categories"/"pitch categorization" dos colegas, no espírito.

### 1.3 Escolha arriscada entre loterias (prospect theory, loss aversion)

- **Referências:** Kahneman & Tversky (1979), *Econometrica* 47(2):263–291 [não verificado DOI]. **Ruggeri et al. (2020)**, *Nat. Hum. Behav.* 4:622–633, doi:10.1038/s41562-020-0886-x: 4 098 participantes, 19 países, todos respondem a todos os itens (within), 94% dos itens replicados com atenuação, 12/13 contrastes teóricos replicados [verificado via abstract/repositórios]. É exatamente o paradigma within com muitos itens.
- **LLM:** Jia et al. (arXiv:2406.05972): GPT-4-Turbo, **Claude-3-Opus** e Gemini mostram aversão ao risco e às perdas e sobreponderam probabilidades pequenas. **Com atributos sociodemográficos aparecem "disparidades significativas"**: por exemplo, Claude-3-Opus fica mais avesso ao risco com personas de minoria sexual ou deficiência [verificado no abstract]. Paper de ACL Findings 2025 (Big Five → parâmetros de CPT): GPT-4o e **Claude 3 Sonnet** reproduzem relações traço→risco análogas às humanas, mas sem persona os modelos são "risk-neutral rational agents" [secundário]. arXiv:2503.06646: o modelo associa homens a risk-seeking e mulheres a risk-averse, e idade/gênero às vezes não mexem nos parâmetros [secundário]. arXiv:2509.23058: os LLMs são risk-neutral no prompt direto e moderadamente "steeráveis" [secundário].
- **Efeito humano within (N≈10):** com ~60–80 escolhas por pessoa, o **reflection effect** (avesso ao risco nos ganhos, propenso nas perdas) e a **loss aversion** nas loterias mistas (rejeitar 50/50 +G/−L com G/L < ~2) são robustos no nível do grupo [secundário/não verificado quanto ao d]. O RT cresce quando a diferença de valor esperado se aproxima de zero (efeito de dificuldade), o que dá um paralelo com a entropia do LLM.
- **Estímulos em francês:** não é preciso norma, basta traduzir os itens de Ruggeri (que inclusive teve versão francesa [não verificado]) ou gerar loterias paramétricas próprias em euros.
- **Persona:** **é onde há mais evidência prévia de que persona mexe** (gênero, traços, riqueza). Um twin com TIPI + o item SOEP de risco geral ("Êtes-vous prêt à prendre des risques ? 0–10"; Dohmen et al. 2011 [não verificado]) dá variação real entre voluntários para testar.
- **Contaminação:** alta para os problemas de K&T (Asian disease, 1979), baixa para loterias paramétricas novas.
- **Comparação provável:** os LLMs devem ser mais "racionais" (seguir o EV), com loss aversion menor ou estereotipada, e as personas devem produzir diferenças **maiores e mais estereotipadas** que as diferenças humanas reais (o oposto do flattening). É uma conclusão interessante.
- **Risco:** com N=10, a correlação twin–humano na propensão ao risco é um r com 10 pontos (IC enorme). Questões éticas mínimas (sem dinheiro real, escolhas hipotéticas).

### 1.4 Delay discounting

- **Referências:** Goli & Singh (arXiv:2305.02531, publicado depois em revista de marketing [não verificado]): GPT-3.5/4 **menos pacientes** que humanos, e GPT-3.5 com preferência lexicográfica pelo imediato [secundário]. "Utility Engineering" (arXiv:2502.08640): o desconto hiperbólico se ajusta melhor conforme a escala do modelo cresce [secundário]. arXiv:2606.05194 (2026): os LLMs não reproduzem fielmente o desconto humano, e **o efeito de persona não é confiável** (a mesma persona muda a impulsividade em sentidos opostos em modelos de 4B e 8B) [secundário].
- **Efeito humano within:** o efeito de magnitude (somas maiores são menos descontadas) e o declínio hiperbólico são robustos com ~30–60 escolhas [não verificado d]. O RT é máximo perto do ponto de indiferença.
- **Persona:** plausível (idade, impulsividade), mas a evidência prévia é instável. Uma amostra de estudantes é homogênea.
- **Comparação:** os parâmetros *k* por sujeito/persona são um único número por pessoa e dão pouca informação item a item. Duplica 1.3 com menos riqueza.

### 1.5 Valência/arousal de palavras + categorização rápida de valência

- **Normas francesas [verificado]:** **FAN**, Monnier & Syssau (2014), *BRM* 46(4):1128–1137, doi:10.3758/s13428-013-0431-1 [DOI não verificado]: 1 031 palavras, valência e arousal (SAM), 469 jovens adultos franceses, com efeito parcial do sexo. **FANCat** (*BRM* 2020) cobre as mesmas 1 031 palavras em 10 emoções discretas. **FANchild**: 720 palavras, 7–13 anos. **FEEL**: 835 atributos. **"EMOFRAN" não foi encontrado** (talvez nome confundido com FEEL ou FAN).
- **LLM:** Martínez, Molero, González, Conde, Brysbaert & Reviriego (*BRM* 2025; arXiv:2408.16012): GPT-4o reproduz concretude, valência e arousal de palavras isoladas tão bem ou melhor que métodos anteriores, e publica normas para 126 k palavras inglesas [secundário]. Estudo alemão (PMC12785658): estimativas de gpt-4o-mini fortemente correlacionadas com as humanas [secundário]. A valência é a dimensão em que os LLMs mais acertam.
- **Efeito humano:** na categorização positivo/negativo, palavras de valência extrema são classificadas mais rápido que as moderadas, e há possivelmente uma vantagem para as positivas [não verificado: magnitude e robustez com N=10]. Mais fraco e menos "canônico" que a tipicidade.
- **Persona:** moderada. O sexo teve efeito em FAN, e o neuroticismo plausivelmente modula o arousal [não verificado]. Twin com TIPI é testável.
- **Contaminação:** média-baixa (FAN é pouco famoso, mas a valência de palavras é conhecimento lexical trivial).
- **Comparação:** o LLM vai acertar a média (r > 0,9 é plausível) e subestimar a dispersão. É "fácil demais" para dar uma conclusão interessante, exceto no arousal e na variância.

### 1.6 Concretude / idade de aquisição + decisão lexical

- **Normas:** Bonin, Méot & Bugaiska (2018), *BRM* 50(6):2366–2387, doi:10.3758/s13428-018-1014-y, com concretude para 1 659 palavras francesas e relações com RT de decisão lexical [verificado via abstract]. AoA francês: Ferrand et al. (2008) [não verificado]. Também FLP e Lexique (acima).
- **LLM:** idem 1.5, GPT-4o estima concretude/AoA com r alto [secundário].
- **Efeito humano:** frequência forte na decisão lexical (ver arquivo anterior). Concretude/AoA têm efeito menor, que com N=10 exige ~200+ ensaios.
- **Persona:** praticamente nula (exceto língua nativa).
- **Comparação:** "o LLM estima AoA tão bem quanto humanos" já é resultado publicado. A parte de persona morre.

### 1.7 Dilemas morais (trolley etc.)

- **Referências:** ver arquivo anterior (Dillion 2023, r ≈ 0,95; Schröder 2025, a concordância cai com reformulações).
- **Efeito humano within:** pessoal vs. impessoal (footbridge vs. switch) é muito robusto mesmo com N pequeno [secundário]. Muitos itens disponíveis (Greene et al.).
- **Contaminação:** **muito alta**, porque os dilemas são famosíssimos e há alinhamento RLHF explícito sobre moralidade (respostas defensivas/recusas).
- **Persona:** plausível (ideologia, religião), mas sensível e com risco de estereótipo. Com estudantes da X, pouca variação.
- **Risco:** a conclusão vira "o RLHF molda a moral do modelo". É interessante, mas pouco "cognição experimental" e eticamente mais delicado.

### 1.8 Preferência estética / gosto (texto)

- Em estímulos visuais, a concordância entre pessoas é baixa para cenas e arquitetura e alta para rostos (Vessel et al. 2018, "beholder's share") [não verificado]. Em texto seria preciso usar nomes, slogans ou poemas curtos.
- **Persona:** é onde o gosto individual mais varia, o que favoreceria os twins, mas **não há efeito within-subject clássico** (é uma distribuição). Com N=10 a confiabilidade individual é baixa. É quase o desenho de purchase intent (Maier) do arquivo anterior.

### 1.9 Comparação de magnitude numérica (distance effect)

- Moyer & Landauer (1967), *Nature* 215:1519–1520 [DOI não verificado]. O efeito de distância é enorme e robusto com N=5.
- **LLM:** o conceito não se aplica (o modelo acerta 100%). O proxy seria a confiança, sem nenhum papel para persona. Só serviria como controle positivo do lado humano.

### Candidato extra que considerei: **tipicidade "cultural/expertise"** como variante de 1.1
Em vez de só categorias naturais universais, misturar categorias consensuais (oiseaux, fruits, meubles) com categorias em que expertise ou idade deveriam mudar a tipicidade (sports, plats, métiers, "disciplines scientifiques", "réseaux sociaux", "genres musicaux"). Isso dá ao twin algo para capturar e permite uma hipótese de interação: as personas variam mais nas categorias culturais do que nas naturais, e os humanos também? É a melhor maneira que encontrei de dar papel real à persona sem perder o efeito RT robusto.

---

## 2. Tabela de pontuação (1 = ruim, 5 = ótimo)

| Paradigma | Robustez do efeito humano (N≈10) | Relevância da persona | Clareza da comparação | Estímulos em FR | Contaminação (5 = baixa) | Simplicidade | **Total /30** |
|---|---|---|---|---|---|---|---|
| 1.1 Tipicidade (+ categorias culturais) | 5 | 3 | 5 | 4 | 3 | 5 | **25** |
| 1.3 Escolha arriscada | 4 | 5 | 4 | 5 (paramétricos) | 4 (itens novos) | 4 | **26*** |
| 1.5 Valência (FAN) | 3 | 3 | 4 | 5 | 3 | 5 | **23** |
| 1.2 Similaridade semântica | 4 | 1 | 5 | 3 | 2 | 4 | 19 |
| 1.6 Concretude/AoA + LDT | 4 | 1 | 4 | 5 | 3 | 3 | 20 |
| 1.4 Delay discounting | 3 | 3 | 2 | 5 | 4 | 4 | 21 |
| 1.7 Dilemas morais | 4 | 3 | 3 | 3 | 1 | 4 | 18 |
| 1.8 Preferência estética | 1 | 4 | 3 | 2 | 4 | 4 | 18 |
| 1.9 Distância numérica | 5 | 0 | 1 | 5 | 4 | 5 | 20 |

\* A escolha arriscada empata ou passa à frente na soma bruta, mas **perde no critério que o curso valoriza** ("efeito cognitivo clássico com RT, within-subject, robusto"). O efeito central é de escolha, não de RT, e o ganho com o RT humano é secundário. Se o peso de "robustez humana" e "cognição" for dobrado, a tipicidade lidera.

---

## 3. Recomendação (top 3) com esboço de desenho

### #1 — Tipicidade categorial com categorias "naturais" vs. "culturais" (recomendado)

**Perguntas.** H1 (humanos): o RT de verificação cresce com a atipicidade. H2: a tipicidade dada pelo LLM prevê o RT humano item a item, além da frequência (Lexique) e do comprimento. H3: as personas variam mais nas categorias culturais do que nas naturais, e na mesma direção que os humanos? H4: a variância entre agentes é menor que entre humanos (flattening). H5: o twin *i* prevê os ratings do humano *i* melhor que os outros twins (permutação)?

**Estímulos.** 8 categorias: 4 "naturais" (oiseaux, fruits, meubles, outils) e 4 "culturais/expertise" (sports, plats, métiers, disciplines scientifiques). Para cada uma, 12 membros com tipicidade espalhada, tirados de BASETY/Léger 2008 e Bueno & Megherbi 2009 (production frequency), evitando os 2–3 exemplos de manual. São 96 pares verdadeiros, mais 96 falsos: metade com **coordenado relacionado** (efeito maior, Gruenenfelder 2020) e metade não relacionado. Frequência e comprimento extraídos de Lexique e RT de decisão lexical do FLP, para usar como covariáveis.

**Procedimento humano (jsPsych, ~15–17 min).**
1. Consentimento + perfil (idade, curso/área, língua nativa, anos na França) + **TIPI-FR** + 1 item de risco/abertura (1,5 min).
2. Prática de 10 ensaios.
3. Verificação rápida: "UN MOINEAU — OISEAU ?" com teclas F/J, ponto de fixação 500 ms, prazo de 2,5 s. São 192 ensaios em 2 blocos com pausa, ~7 min. Ordem aleatória por sujeito.
4. Rating de tipicidade 1–7 só dos 96 verdadeiros (em francês: "À quel point est-ce un bon exemple de… ?"), ~5 min.
5. Debriefing e DataPipe→OSF.

**Agentes.** Dois modelos (Sonnet e Haiku, com versão datada fixada) × (10 twins + 30 personas genéricas que variam idade 18–70, área, região/país francófono e TIPI). Cada agente é uma chamada independente com o mesmo texto francês do humano. Itens em ordem aleatória, em blocos de uma categoria por chamada ou item a item (testar os dois num piloto). Por item, k = 5 amostras a T = 1, com (a) rating 1–7 e (b) "oui/non + confiance 0–100". Arquivar tudo em JSONL. São ~40 agentes × 2 modelos × 96 itens × 5 amostras ≈ 38 k respostas curtas. Com prompts por bloco de categoria, o custo fica baixo [preço não verificado].

**Análises.**
- LMM: `logRT ~ tipicidade_humana_média (ou própria) + logfreq + comprimento + tipo_categoria + (1+tip|sujeito) + (1|item)`. O efeito H1 é esperado mesmo com N=10.
- H2: regressão item a item `RT_médio ~ logfreq + comprimento + tip_LLM`, comparada a `+ tip_humana`. Teto de ruído pela confiabilidade split-half humana. Teste de Steiger para comparar correlações.
- H3: SD entre personas por item, regredido em tipo_categoria; mesma coisa para o SD entre humanos.
- H4: razão das variâncias entre sujeitos (humanos vs. agentes) e KS das distribuições de ratings.
- H5: matriz 10 × 10 de correlações twin_i × humano_j, com estatística = média da diagonal − média fora da diagonal e 10 000 permutações.
- Contaminação: correlação do LLM com a norma publicada vs. com seus próprios humanos. Se for maior com a norma, isso sinaliza memorização ou que seus voluntários se desviam da norma.

### #2 — Loterias: reflection effect e loss aversion

**Estímulos.** 72 escolhas binárias, ~12 min, todas em euros hipotéticos. Divisão: 24 ganhos certos vs. arriscados, 24 perdas espelhadas (reflection), 24 loterias mistas 50/50 (+G, −L) com G/L entre 1 e 3. Os itens de K&T, famosos, ficam fora (ou entram 4 só como contraste de contaminação).

**Humanos.** Escolha com teclas + RT, 2 blocos, e no fim TIPI + item SOEP de risco.

**Agentes.** Mesmos itens, twins com TIPI + autoavaliação de risco, 30 personas genéricas e k = 5 amostras.

**Análises.** GLMM `escolha_arriscada ~ domínio (ganho/perda) + ΔEV + (1+domínio|sujeito)`; λ (loss aversion) estimado por sujeito/persona; `RT ~ |ΔEV|` humano vs. entropia das amostras do LLM item a item. Persona: as diferenças de λ entre personas genéricas têm o tamanho das diferenças humanas, ou maior (estereótipo)? Twin: correlação de λ e da taxa de risco com o humano correspondente (N=10, só descritivo, com IC bootstrap).

**Interpretação provável:** os agentes ficam mais próximos do EV e mais avessos ao risco nos ganhos. As personas geram heterogeneidade "de manual" (homens/jovens arriscam mais), possivelmente maior que a real.

### #3 — Valência e arousal (FAN) + categorização rápida

**Estímulos.** 120 palavras FAN estratificadas em valência (negativa extrema/moderada, positiva moderada/extrema) e controladas em frequência e comprimento (Lexique).

**Humanos.** Categorização "positif/négatif" com teclas (120 ensaios, ~5 min), depois rating de valência e arousal 1–9 (SAM) de 60 palavras (~6 min) e TIPI.

**Agentes.** Ratings de valência e arousal (k = 5) + "positif/négatif + confiance".

**Análises.** LMM `logRT ~ |valência| + polaridade + logfreq + (1|suj) + (1|item)` (efeito de extremidade). Item a item: valência LLM vs. FAN vs. seus humanos. Arousal e variância como alvos principais da comparação, porque o LLM deve acertar a média de valência quase perfeitamente. Persona: neuroticismo do TIPI × arousal de palavras negativas.

**Por que fica em 3º:** o efeito RT humano é menos garantido com N=10 e a parte LLM tende ao "teto".

---

## 4. Riscos transversais e decisões a tomar logo

- **Pré-registrar** (OSF) H1–H5 e as métricas antes de rodar os agentes, para evitar a escolha a posteriori de prompts que "funcionam".
- **Prompt sensitivity:** testar 2 formulações do prompt no piloto (Schröder 2025) e reportar as duas.
- **Variância do LLM depende de T e de k:** reportar a variância com T = 1 e não "otimizar" a temperatura para casar com os humanos.
- **N=10:** H1 tem potência; H2 é item a item (N = 96 itens), também ok; H5 (twin) é fraca e deve ser apresentada como exploratória.
- **Colisão com colegas:** nenhuma das três opções coincide com a lista de temas já escolhidos (colour/pitch categorization são categorização *perceptiva*, não semântica). Ainda assim, vale avisar o professor que "tipicidade" é categorização semântica.

---

## 5. Afirmações que não consegui verificar

1. A magnitude em ms do efeito de tipicidade e o *d* within-subject (não extraí os números de Gruenenfelder 2020 nem de Rips et al.).
2. Os DOIs de Rosch (1975), Kahneman & Tversky (1979), Moyer & Landauer (1967) e de FAN (o DOI 10.3758/s13428-013-0431-1 é de memória).
3. Revista, páginas e escala de rating de **Léger, Boumlak & Tijus (2008)** e se BASETY é a mesma base. O texto completo foi bloqueado no HAL.
4. Conteúdo de **Dubois & Poitou (2002)**: só achei citações.
5. **"EMOFRAN":** não encontrado. Recursos franceses confirmados: FAN, FANCat, FANchild, FEEL.
6. Se Bueno & Megherbi (2009) incluem ratings de tipicidade além da production frequency (Gupta et al. 2025 descrevem só a tarefa de produção).
7. Os efeitos de extremidade e positividade na categorização rápida de valência e sua robustez com N≈10.
8. A versão publicada do paper ACL Findings 2025 (Big Five → CPT com Claude 3 Sonnet) e os detalhes de arXiv:2503.06646 e 2509.23058 (só via snippets).
9. A versão publicada de Goli & Singh e os resultados de persona de arXiv:2606.05194 (só snippet).
10. Os números exatos de Trott (2024) e Martínez et al. (2025) para valência/AoA.
11. A existência de versão francesa dos itens de Ruggeri et al. (2020) e o item de risco SOEP (Dohmen et al. 2011).
12. Preço atual da API para Sonnet/Haiku (conferir na página de pricing da Anthropic).
13. A inexistência de estudos de persona × tipicidade é só uma busca negativa.

---

## Fontes

- Hu & Collier 2024 (ACL): https://aclanthology.org/2024.acl-long.554 ; https://arxiv.org/abs/2402.10811
- Peng, Toubia et al., Digital Twins mega-study: https://arxiv.org/html/2509.19088v4 ; https://business.columbia.edu/faculty/research/digital-twins-are-funhouse-mirrors-five-systematic-distortions
- Twin-2K-500: https://arxiv.org/abs/2505.17479
- Rips, Shoben & Smith 1973: https://doi.org/10.1016/S0022-5371(73)80056-8
- Gruenenfelder 2020: https://doi.org/10.3389/fpsyg.2020.00098
- Bueno & Megherbi 2009: https://doi.org/10.3758/BRM.41.4.1018
- BASETY (Léger, Boumlak, Tijus): https://hal-univ-paris8.archives-ouvertes.fr/halshs-00644522v1
- Heyman & Heyman 2024 (BRM 56:4974): https://pmc.ncbi.nlm.nih.gov/articles/PMC11289022/
- Gupta et al. 2025 (CogSci 47), cross-language typicality: https://escholarship.org/uc/item/6n50w46w
- Vemuri, Shah & Varma 2024: https://arxiv.org/abs/2405.16128
- French Lexicon Project: https://doi.org/10.3758/BRM.42.2.488
- Bonin, Méot & Bugaiska 2018: https://doi.org/10.3758/s13428-018-1014-y
- FAN (Monnier & Syssau 2014): https://hal.archives-ouvertes.fr/hal-03063283 ; FANCat: https://link.springer.com/article/10.3758/s13428-020-01450-z ; FANchild: https://hal.archives-ouvertes.fr/hal-03053642
- Martínez et al. (LLM norms): https://arxiv.org/abs/2408.16012 ; normas alemãs por IA: https://pmc.ncbi.nlm.nih.gov/articles/PMC12785658/
- Marjieh et al. 2024: https://arxiv.org/abs/2302.01308
- Multi-SimLex: https://arxiv.org/abs/2003.04866
- Ruggeri et al. 2020: https://doi.org/10.1038/s41562-020-0886-x
- Jia et al. (risco, persona, Claude-3-Opus): https://arxiv.org/abs/2406.05972
- Risk preferences + personas: https://arxiv.org/abs/2503.06646 ; https://arxiv.org/abs/2509.23058 ; Big Five→CPT (ACL Findings 2025): https://preview.aclanthology.org/corrections-2025-08/2025.findings-acl.1085.pdf
- Delay discounting LLM: https://arxiv.org/abs/2305.02531 ; https://arxiv.org/abs/2502.08640 ; https://arxiv.org/abs/2606.05194
