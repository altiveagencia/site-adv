# -*- coding: utf-8 -*-
"""Conteúdo das páginas de áreas de atuação.

Regras: só factos do escritório já confirmados (equipe, canais, cidades) e
regras legais gerais e verificáveis. Nada de resultados, prazos de resposta,
honorários ou credenciais que o escritório ainda não confirmou.
"""

WA_INSS = '5582988315792'
WA_ADM = '5582988479139'

MARA = ('Dra. Mara Salgado', 'Sócia administradora', 'mara-salgado')
DELCIO = ('Dr. Délcio Salgado', 'Advogado previdenciarista', 'delcio-salgado')
JOSE = ('Dr. José Basílio', 'Advogado previdenciarista', 'jose-basilio')

AREAS = [
    # ------------------------------------------------------------------ 01
    dict(
        slug='aposentadorias', num='01', title='Aposentadorias', group='Direito Previdenciário',
        short='Por idade, por tempo de contribuição, especial — com análise do PPP — e do professor.',
        seo_title='Aposentadoria: regras de transição, especial, por idade e do professor',
        seo_desc='Qual regra de aposentadoria se aplica a você depois da Reforma da Previdência? Análise do CNIS, tempo especial e rural, PPP e simulação das regras de transição. Maceió, Santarém e todo o Brasil.',
        h1='Aposentadorias: <em>a regra certa, no momento certo.</em>',
        lead='Desde a Reforma da Previdência (Emenda Constitucional 103/2019), quem ainda não tinha completado os requisitos em 13 de novembro de 2019 pode ter acesso a mais de uma regra — e cada uma leva a um valor e a uma data diferentes. Escolher bem começa por saber exatamente o que está registrado no seu histórico.',
        wa=WA_INSS, wa_msg='Olá, quero falar sobre aposentadoria.', cta='Falar sobre aposentadoria',
        people=[MARA, JOSE], posts=['ppp', 'tema1070'],
        blocks=[
            dict(type='list', id='situacoes', toc='Situações comuns', title='Situações que <em>chegam até nós</em>', items=[
                'Vínculos de emprego, períodos como autônomo ou contribuições que não aparecem no CNIS.',
                'Tempo trabalhado em condições insalubres ou perigosas que o INSS não contou como especial.',
                'Anos de trabalho no campo, antes de vir para a cidade, que ficaram fora da contagem.',
                'Dúvida sobre qual regra de transição se aplica — e se vale a pena esperar mais um ano para pedir.',
                'Pedido negado por falta de tempo de contribuição ou de carência.',
            ]),
            dict(type='defs', id='modalidades', toc='Modalidades', title='As modalidades <em>que acompanhamos</em>', items=[
                ('Aposentadoria por idade', 'Urbana: em regra, 62 anos para mulheres e 65 para homens, com um tempo mínimo de contribuição que varia conforme a data de filiação. Rural: 55 e 60 anos, com 15 anos de atividade rural comprovada.'),
                ('Regras de transição', 'Para quem já contribuía antes da reforma: sistema de pontos, idade mínima progressiva e as regras de pedágio de 50% e de 100%. Cada uma tem requisitos e forma de cálculo próprios — e nem sempre a que chega primeiro é a que paga melhor.'),
                ('Aposentadoria especial', 'Para quem trabalhou exposto a agentes nocivos à saúde, como ruído, calor e agentes químicos ou biológicos. A prova depende principalmente do PPP e dos laudos técnicos da empresa.'),
                ('Aposentadoria do professor', 'Para quem tem tempo de efetivo exercício no magistério da educação infantil e dos ensinos fundamental e médio, com regras próprias de idade e de tempo.'),
            ]),
            dict(type='callout', id='direito-adquirido', label='Direito adquirido', text='Quem completou todos os requisitos de uma aposentadoria até 13/11/2019 pode se aposentar pelas regras daquela época, mesmo que faça o pedido hoje. Por isso, a primeira pergunta de qualquer análise é: em que data cada requisito foi cumprido?'),
            dict(type='steps', id='como-conduzimos', toc='Como conduzimos', title='Como conduzimos <em>um pedido de aposentadoria</em>', items=[
                ('Conferência do CNIS', 'Cada vínculo, remuneração e período é comparado com a carteira de trabalho, os carnês e os documentos da empresa.'),
                ('Simulação das regras', 'Calculamos o benefício em todas as regras a que você tem acesso, hoje e nas datas futuras que importam.'),
                ('Prova do tempo especial ou rural', 'Quando há atividade especial ou rural, reunimos PPP, laudos e documentos da época antes do pedido — não depois da negativa.'),
                ('Pedido e acompanhamento', 'O requerimento é feito com a documentação completa e acompanhado até a decisão. Se houver negativa, avaliamos recurso ou ação judicial.'),
            ]),
        ],
        faqs=[
            ('Comecei a contribuir antes da reforma. Ainda posso me aposentar por tempo de contribuição?',
             'Não pela regra antiga, que deixou de existir em 13/11/2019 para quem ainda não tinha os requisitos. Mas quem já contribuía antes dessa data tem acesso às regras de transição, que aproveitam o tempo já trabalhado.'),
            ('O que é o PPP e quem deve fornecê-lo?',
             'O Perfil Profissiográfico Previdenciário é o documento em que a empresa descreve as atividades e os agentes nocivos a que o trabalhador esteve exposto, com base nos laudos técnicos. Quem fornece é o empregador. Se a empresa fechou ou o PPP tem erros, há outros meios de prova que podem ser analisados.'),
            ('O tempo de trabalho rural conta para a aposentadoria urbana?',
             'O período rural anterior à Lei 8.213/1991 pode ser contado como tempo de contribuição, mas não vale como carência. Depois disso, para a aposentadoria urbana, em regra só conta se houver contribuição. A comprovação exige início de prova documental da época.'),
            ('Vale a pena esperar para pedir a aposentadoria?',
             'Depende. Em algumas regras, um ano a mais de contribuição muda pouco; em outras, muda o valor de forma relevante. Só a simulação com os seus dados responde — esse é o trabalho do planejamento previdenciário.'),
            ('Trabalhei em dois empregos ao mesmo tempo. Isso conta no cálculo?',
             'Sim. No Tema 1070, o STJ definiu que, após a Lei 9.876/1999, as contribuições de atividades concomitantes são somadas no salário de contribuição, respeitado o teto previdenciário.'),
        ],
    ),
    # ------------------------------------------------------------------ 02
    dict(
        slug='beneficios-por-incapacidade', num='02', title='Benefícios por incapacidade', group='Direito Previdenciário',
        short='Auxílio por incapacidade temporária e aposentadoria por incapacidade permanente, com orientação para a perícia médica do INSS.',
        seo_title='Auxílio por incapacidade e aposentadoria por incapacidade: perícia do INSS',
        seo_desc='Perícia negada, benefício cortado ou alta programada? Orientação para a perícia médica, prorrogação, recurso e ação judicial em benefícios por incapacidade do INSS.',
        h1='Benefícios por incapacidade: <em>quando a perícia decide.</em>',
        lead='No auxílio por incapacidade temporária e na aposentadoria por incapacidade permanente, o direito depende de uma avaliação médica — e do que o segurado consegue demonstrar nela. Laudos incompletos, exames antigos ou uma perícia rápida demais explicam boa parte das negativas.',
        wa=WA_INSS, wa_msg='Olá, quero falar sobre benefício por incapacidade.', cta='Falar sobre o seu benefício',
        people=[MARA], posts=['pericia'],
        blocks=[
            dict(type='list', id='situacoes', toc='Situações comuns', title='Quando o INSS <em>diz não</em>', items=[
                'A perícia concluiu que não há incapacidade, apesar dos laudos do seu médico.',
                'O benefício foi encerrado na data marcada (a chamada alta programada) e a doença continua.',
                'O INSS considerou que a doença começou antes de você se filiar à Previdência.',
                'O pedido foi feito depois de um período sem contribuir e a qualidade de segurado foi questionada.',
                'Você faltou à perícia por motivo de saúde ou dificuldade de deslocamento.',
            ]),
            dict(type='defs', id='beneficios', toc='Benefícios', title='Os benefícios <em>em jogo</em>', items=[
                ('Auxílio por incapacidade temporária', 'O antigo auxílio-doença. Para quem está temporariamente incapaz para o trabalho ou para a atividade habitual por mais de 15 dias consecutivos.'),
                ('Aposentadoria por incapacidade permanente', 'A antiga aposentadoria por invalidez. Para quem não tem condições de exercer atividade que garanta o sustento, sem perspectiva de reabilitação.'),
                ('Prorrogação e restabelecimento', 'O pedido de prorrogação antes da data de cessação e as medidas para restabelecer um benefício encerrado indevidamente.'),
            ]),
            dict(type='callout', id='requisitos', label='Os três requisitos', text='Em regra: qualidade de segurado na data em que a incapacidade começou; carência de 12 contribuições mensais — dispensada em acidentes de qualquer natureza e nas doenças previstas em lista oficial; e incapacidade comprovada em perícia médica.'),
            dict(type='check', id='antes-da-pericia', toc='Antes da perícia', title='O que levar <em>à perícia</em>', intro='A perícia costuma ser curta. O que não estiver nos documentos dificilmente será considerado.', items=[
                'Laudo médico recente, com diagnóstico (CID), descrição das limitações e tempo estimado de afastamento.',
                'Exames, receitas e relatórios de tratamento, em ordem cronológica.',
                'Uma descrição concreta do seu trabalho: o que você faz e por que a doença impede.',
                'Documentos que mostrem desde quando os sintomas existem.',
            ]),
            dict(type='steps', id='como-conduzimos', toc='Como conduzimos', title='Como conduzimos <em>estes casos</em>', items=[
                ('Leitura do processo', 'Carta de decisão, laudo pericial do INSS e histórico de benefícios, para entender exatamente por que o pedido foi negado ou cortado.'),
                ('Organização da prova médica', 'Orientação sobre o que deve constar nos laudos e relatórios do médico assistente.'),
                ('Recurso ou ação judicial', 'Na Justiça, a incapacidade é avaliada por um perito nomeado pelo juiz — uma nova perícia, independente da do INSS.'),
                ('Atenção às datas', 'Acompanhamento das datas de cessação e de revisão do benefício, para que a prorrogação seja pedida no prazo.'),
            ]),
        ],
        faqs=[
            ('O meu médico diz que não posso trabalhar, mas a perícia negou. Quem prevalece?',
             'No INSS, a conclusão é do perito médico federal. O laudo do seu médico é prova importante, mas não vincula a decisão. Por isso a negativa pode ser contestada em recurso ou na Justiça, onde a incapacidade é avaliada por um perito nomeado pelo juiz.'),
            ('O meu benefício tem data para acabar e eu continuo doente. O que faço?',
             'É possível pedir a prorrogação nos 15 dias que antecedem a data de cessação. Se esse prazo passou, avalia-se um novo pedido ou a contestação do encerramento.'),
            ('Faltei à perícia. Perdi o benefício?',
             'Não necessariamente. Os procedimentos para estes casos foram atualizados pela Portaria DIRBEN/INSS nº 1.363/2026, em vigor desde 16/11/2026, e há prazos a observar. Quanto antes a situação for analisada, mais caminhos existem.'),
            ('Fiquei um tempo sem contribuir. Ainda tenho direito?',
             'Depende do chamado período de graça. Em regra, a qualidade de segurado se mantém por 12 meses após a última contribuição, prazo que pode ser ampliado em situações como desemprego comprovado ou mais de 120 contribuições sem perda dessa qualidade.'),
            ('A minha doença começou antes de eu contribuir. Posso receber?',
             'Em regra, não, se a incapacidade já existia antes da filiação. A exceção é quando a incapacidade resulta do agravamento ou da progressão da doença depois da filiação.'),
        ],
    ),
    # ------------------------------------------------------------------ 03
    dict(
        slug='bpc-loas', num='03', title='BPC/LOAS', group='Direito Previdenciário',
        short='Benefício assistencial para pessoas idosas e pessoas com deficiência de baixa renda: pedido, recurso e ação judicial.',
        seo_title='BPC/LOAS para idosos e pessoas com deficiência: requisitos, renda e negativa',
        seo_desc='Requisitos do BPC/LOAS, cálculo da renda familiar, CadÚnico, avaliação da deficiência e o que fazer quando o INSS nega ou suspende o benefício assistencial.',
        h1='BPC/LOAS: <em>amparo para quem não tem como se sustentar.</em>',
        lead='O Benefício de Prestação Continuada, previsto na Lei Orgânica da Assistência Social (Lei 8.742/1993), garante um salário mínimo mensal à pessoa idosa ou com deficiência em situação de vulnerabilidade. Não exige contribuição ao INSS — mas exige provar a renda, a composição da família e, no caso da deficiência, os impedimentos de longo prazo.',
        wa=WA_INSS, wa_msg='Olá, quero falar sobre BPC/LOAS.', cta='Falar sobre o BPC',
        people=[MARA], posts=[],
        blocks=[
            dict(type='check', id='requisitos', toc='Requisitos', title='Quem pode <em>receber</em>', items=[
                'Pessoa com 65 anos ou mais, ou pessoa com deficiência de qualquer idade, com impedimento de longo prazo — físico, mental, intelectual ou sensorial — de pelo menos dois anos.',
                'Renda familiar por pessoa igual ou inferior a 1/4 do salário mínimo, como regra geral; a lei permite considerar outros elementos que demonstrem a vulnerabilidade.',
                'Inscrição no Cadastro Único (CadÚnico), com os dados atualizados.',
                'Não receber outro benefício da seguridade social, salvo as exceções previstas em lei, como a assistência médica.',
            ]),
            dict(type='list', id='negativas', toc='Por que é negado', title='Os motivos <em>mais comuns de negativa</em>', items=[
                'Renda familiar acima do limite, calculada com pessoas ou valores que não deveriam entrar na conta.',
                'CadÚnico desatualizado ou com informações diferentes das prestadas ao INSS.',
                'Deficiência não reconhecida na avaliação médica e social.',
                'Suspensão ou corte do benefício em revisão.',
            ]),
            dict(type='callout', id='o-que-nao-e', label='O que o BPC não é', text='Não é aposentadoria: não paga 13º e não gera pensão por morte. Por isso, quem tem contribuições ao INSS deve verificar antes se não tem direito a um benefício previdenciário, que oferece mais proteção.'),
            dict(type='steps', id='como-conduzimos', toc='Como conduzimos', title='Como conduzimos <em>um pedido de BPC</em>', items=[
                ('CadÚnico e composição familiar', 'Conferimos quem está declarado no cadastro e se isso corresponde à realidade da casa.'),
                ('Cálculo da renda por pessoa', 'Verificamos o que a lei manda excluir — como o BPC ou o benefício de até um salário mínimo pago a outro idoso ou pessoa com deficiência da mesma família.'),
                ('Avaliação médica e social', 'Organizamos laudos e relatórios que descrevam as barreiras do dia a dia, e não apenas o diagnóstico.'),
                ('Recurso ou ação judicial', 'Na Justiça, o caso é analisado com perícia médica e estudo social, feitos por profissionais nomeados pelo juiz.'),
            ]),
        ],
        faqs=[
            ('Quem mora na mesma casa entra no cálculo da renda?',
             'Entram o requerente, o cônjuge ou companheiro, os pais (ou madrasta e padrasto), os irmãos solteiros, os filhos e enteados solteiros e os menores tutelados — desde que vivam sob o mesmo teto.'),
            ('A renda está um pouco acima de 1/4 do salário mínimo. Não tenho direito?',
             'Não necessariamente. A lei e a jurisprudência admitem a análise de outros elementos que provem a vulnerabilidade, como gastos com medicamentos, tratamentos e cuidados. Cada um desses elementos precisa ser documentado.'),
            ('Criança com deficiência pode receber o BPC?',
             'Sim. Não há idade mínima para o BPC da pessoa com deficiência. O que se avalia é o impedimento de longo prazo e a renda da família.'),
            ('O BPC é para sempre?',
             'Não. O benefício é revisto periodicamente e pode ser suspenso se as condições que o justificaram deixarem de existir. Manter o CadÚnico atualizado é essencial para evitar cortes.'),
        ],
    ),
    # ------------------------------------------------------------------ 04
    dict(
        slug='pensao-por-morte-e-salario-maternidade', num='04', title='Pensão por morte e salário-maternidade', group='Direito Previdenciário',
        short='Pensão aos dependentes de quem faleceu e salário-maternidade, do pedido ao recurso.',
        seo_title='Pensão por morte e salário-maternidade: dependentes, prazos e união estável',
        seo_desc='Quem tem direito à pensão por morte, quanto tempo dura, como provar união estável e quem pode receber salário-maternidade. Pedido, recurso e ação judicial.',
        h1='Pensão por morte e salário-maternidade: <em>a proteção da família.</em>',
        lead='São dois benefícios ligados a momentos decisivos da família — a perda de quem ajudava a sustentar a casa e a chegada de um filho. Nos dois, os prazos e a prova da relação familiar costumam decidir o resultado.',
        wa=WA_INSS, wa_msg='Olá, quero falar sobre pensão por morte ou salário-maternidade.', cta='Falar com a equipe',
        people=[MARA], posts=[],
        blocks=[
            dict(type='defs', id='pensao', toc='Pensão por morte', title='Pensão por morte: <em>quem são os dependentes</em>', items=[
                ('1.ª classe', 'Cônjuge ou companheiro(a), e filhos menores de 21 anos ou inválidos ou com deficiência. O ex-cônjuge que recebia pensão alimentícia concorre com eles.'),
                ('2.ª classe', 'Os pais, se não houver dependentes da 1.ª classe — desde que provem dependência econômica.'),
                ('3.ª classe', 'Os irmãos menores de 21 anos ou inválidos ou com deficiência, na falta das classes anteriores — também com prova de dependência econômica.'),
            ]),
            dict(type='table', id='duracao', toc='Duração da pensão', title='Quanto tempo <em>dura a pensão</em>', intro='Para cônjuge ou companheiro(a), a pensão dura 4 meses se o falecido tinha menos de 18 contribuições ou se o casamento ou a união tinha menos de 2 anos — salvo óbito por acidente ou doença do trabalho. Fora desses casos, a duração depende da idade do(a) pensionista na data do óbito:',
                 head=('Idade do(a) pensionista', 'Duração'),
                 rows=[('Menos de 22 anos', '3 anos'), ('22 a 27 anos', '6 anos'), ('28 a 30 anos', '10 anos'), ('31 a 41 anos', '15 anos'), ('42 a 44 anos', '20 anos'), ('45 anos ou mais', 'Vitalícia')]),
            dict(type='callout', id='prazo-pensao', label='Prazo que muda o valor', text='Pedida em até 90 dias após o óbito, a pensão é paga desde a data do falecimento; para filhos menores de 16 anos, o prazo é de 180 dias. Depois disso, os pagamentos contam a partir do pedido. Desde a reforma de 2019, o valor corresponde a 50% da aposentadoria do falecido (ou daquela a que teria direito), mais 10% por dependente, até 100%.'),
            dict(type='defs', id='maternidade', toc='Salário-maternidade', title='Salário-maternidade: <em>quando e para quem</em>', items=[
                ('Parto', '120 dias de benefício, que podem começar até 28 dias antes do parto.'),
                ('Adoção ou guarda judicial', '120 dias, na adoção ou na guarda judicial para fins de adoção.'),
                ('Quem pode receber', 'Empregadas, domésticas, trabalhadoras avulsas, contribuintes individuais, facultativas, seguradas especiais (trabalhadoras rurais) e desempregadas que ainda mantêm a qualidade de segurada.'),
            ]),
            dict(type='list', id='situacoes', toc='Situações comuns', title='Onde os pedidos <em>costumam travar</em>', items=[
                'União estável sem documentos: o INSS exige início de prova material da convivência produzido nos 24 meses anteriores ao óbito.',
                'Pensão negada porque o falecido estaria sem qualidade de segurado — quando, na verdade, já tinha direito a uma aposentadoria.',
                'Salário-maternidade negado à trabalhadora rural por falta de prova da atividade no campo.',
                'Pedido feito depois do prazo, com perda de parcelas.',
            ]),
        ],
        faqs=[
            ('Vivíamos juntos, mas não éramos casados. Tenho direito à pensão?',
             'Sim, a união estável dá direito à pensão. O ponto central é a prova: é preciso apresentar início de prova material — documentos como comprovantes de endereço comum, conta conjunta ou dependência em plano de saúde — produzido nos 24 meses anteriores ao óbito. Testemunhas complementam, mas não substituem os documentos.'),
            ('O ex-marido ou a ex-esposa também recebe a pensão?',
             'Se recebia pensão alimentícia, sim: concorre em igualdade com os demais dependentes da 1.ª classe.'),
            ('Estou desempregada. Posso receber salário-maternidade?',
             'Sim, se ainda estiver no período em que mantém a qualidade de segurada. Nesse caso, o benefício é pedido diretamente ao INSS.'),
            ('Recebo pensão e me aposentei. Posso acumular os dois?',
             'Sim. Desde a reforma de 2019, porém, o benefício de menor valor passa a ser pago de forma reduzida, por faixas. O cálculo deve ser conferido em cada caso.'),
        ],
    ),
    # ------------------------------------------------------------------ 05
    dict(
        slug='revisoes-e-planejamento', num='05', title='Revisões e planejamento', group='Direito Previdenciário',
        short='Revisão de benefícios já concedidos e planejamento para escolher quando pedir a aposentadoria.',
        seo_title='Revisão de benefício do INSS e planejamento previdenciário',
        seo_desc='Revisão de aposentadoria e de benefícios do INSS, prazo de 10 anos, atividades concomitantes (Tema 1070/STJ) e planejamento previdenciário para escolher a regra e a data mais vantajosas.',
        h1='Revisões e planejamento: <em>o cálculo antes e depois do benefício.</em>',
        lead='A revisão confere se um benefício já concedido foi calculado corretamente. O planejamento faz o caminho inverso: antes do pedido, simula as regras possíveis para indicar quando e como se aposentar. Nos dois casos, o trabalho é técnico — e começa pelos números.',
        wa=WA_INSS, wa_msg='Olá, quero falar sobre revisão ou planejamento.', cta='Falar sobre revisão ou planejamento',
        people=[JOSE], posts=['tema1070'],
        blocks=[
            dict(type='list', id='revisao', toc='Revisão', title='Revisão: <em>o que pode estar errado</em>', items=[
                'Períodos de trabalho ou contribuições que ficaram de fora do cálculo.',
                'Tempo especial ou rural que não foi reconhecido na concessão.',
                'Salários de contribuição registrados abaixo do que foi efetivamente pago.',
                'Atividades exercidas ao mesmo tempo calculadas sem a soma das contribuições, como definiu o STJ no Tema 1070.',
            ]),
            dict(type='callout', id='prazo', label='Prazo', text='Em regra, o direito de pedir a revisão do ato de concessão termina em 10 anos, contados do mês seguinte ao do primeiro pagamento. E as diferenças atrasadas só podem ser cobradas dos últimos 5 anos. Esperar custa dinheiro.'),
            dict(type='check', id='planejamento', toc='Planejamento', title='Planejamento: <em>o que ele inclui</em>', items=[
                'Levantamento completo do histórico de contribuições: CNIS, carteiras de trabalho e carnês.',
                'Simulação de todas as regras de transição aplicáveis e da regra permanente.',
                'Projeção do valor do benefício em diferentes datas de pedido.',
                'Orientação sobre contribuições a complementar — por exemplo, de quem contribuiu pelo plano simplificado (11%) ou como MEI (5%) e precisa desse tempo numa regra que exige complementação.',
            ]),
            dict(type='steps', id='como-conduzimos', toc='Como conduzimos', title='Como conduzimos <em>o cálculo</em>', items=[
                ('Documentos', 'Carta de concessão, memória de cálculo, CNIS e documentos de trabalho.'),
                ('Recálculo independente', 'Refazemos a conta do INSS e comparamos, item a item.'),
                ('Decisão com números', 'A revisão só é proposta quando os números a justificam — e você sabe, antes, o que está em jogo.'),
                ('Pedido ou ação', 'Revisão administrativa no INSS ou ação judicial, conforme o caso e o prazo.'),
            ]),
        ],
        faqs=[
            ('Ainda posso pedir a revisão da vida toda?',
             'Não. Em 2024, o STF julgou constitucional a regra de transição da Lei 9.876/1999 (ADIs 2.110 e 2.111), o que, na prática, encerrou essa tese.'),
            ('A revisão pode diminuir o meu benefício?',
             'É possível que a reanálise encontre algo desfavorável. Por isso, o recálculo é feito antes de qualquer pedido, e a revisão só é proposta quando há segurança de que compensa.'),
            ('Quando devo fazer o planejamento da aposentadoria?',
             'Quanto antes, maior a margem para ajustar contribuições. Ainda assim, mesmo perto de se aposentar, a simulação evita pedir pela regra menos vantajosa.'),
            ('Trabalhei em dois lugares ao mesmo tempo e o INSS não somou. Dá para corrigir?',
             'Pode dar. O STJ firmou, no Tema 1070, que após a Lei 9.876/1999 as contribuições das atividades concomitantes devem ser somadas, respeitado o teto. É preciso verificar o cálculo e o prazo de revisão do seu benefício.'),
        ],
    ),
    # ------------------------------------------------------------------ 06
    dict(
        slug='servidor-publico', num='06', title='Servidor público', group='Direito Administrativo',
        short='Direito Administrativo: progressões, gratificações, adicionais e demais direitos funcionais.',
        seo_title='Direitos do servidor público: progressões, gratificações e adicionais',
        seo_desc='Progressão atrasada, gratificação que não aparece no contracheque ou adicional negado? Atuação para servidores públicos municipais, estaduais e federais, na via administrativa e judicial.',
        h1='Servidor público: <em>direitos que o contracheque não mostra.</em>',
        lead='Progressões, gratificações e adicionais dependem do estatuto e do plano de carreira de cada órgão — municipal, estadual ou federal. Quando a Administração aplica a regra de forma errada, ou simplesmente não aplica, o servidor pode buscar o reconhecimento no próprio órgão e, se necessário, na Justiça.',
        wa=WA_ADM, wa_msg='Olá, sou servidor(a) público(a) e quero falar sobre os meus direitos.', cta='Falar sobre os seus direitos',
        people=[JOSE], posts=['servidor'],
        blocks=[
            dict(type='list', id='situacoes', toc='Situações comuns', title='Sinais de que <em>algo ficou para trás</em>', items=[
                'Progressão ou promoção que não foi concedida no tempo previsto no plano de carreira.',
                'Estágio probatório contado de forma a atrasar a primeira progressão.',
                'Gratificação prevista em lei que não aparece no contracheque, ou é paga a menor.',
                'Adicionais negados ou suspensos sem fundamento adequado.',
                'Diferenças salariais que se acumulam ao longo dos anos.',
            ]),
            dict(type='defs', id='direitos', toc='Direitos', title='Os direitos <em>que acompanhamos</em>', items=[
                ('Progressões e promoções', 'O avanço na carreira previsto no plano de cargos, com as datas e os critérios definidos em lei.'),
                ('Gratificações', 'Parcelas criadas por lei para determinadas funções ou condições, que devem ser pagas a quem preenche os requisitos.'),
                ('Adicionais', 'Previstos no estatuto de cada ente — por exemplo, os ligados ao tempo de serviço ou às condições de trabalho.'),
                ('Demais direitos funcionais', 'Outras situações da vida funcional em que a lei garante um direito que a Administração não reconhece.'),
            ]),
            dict(type='callout', id='prazo', label='Prazo', text='As parcelas devidas pela Administração prescrevem, em regra, em 5 anos (Decreto 20.910/1932). Cada mês sem agir pode significar diferenças que já não podem ser cobradas.'),
            dict(type='check', id='documentos', toc='Documentos', title='Documentos <em>para a primeira análise</em>', items=[
                'Contracheques, de preferência dos últimos cinco anos.',
                'Ficha funcional ou declaração de tempo de serviço.',
                'Portarias de nomeação, de enquadramento e de progressões.',
                'O estatuto e a lei do plano de cargos do seu órgão, se os tiver.',
            ]),
            dict(type='steps', id='como-conduzimos', toc='Como conduzimos', title='Como conduzimos <em>estes casos</em>', items=[
                ('Leitura da legislação local', 'Cada município, estado ou órgão federal tem regras próprias. O ponto de partida é a lei que se aplica ao seu cargo.'),
                ('Reconstrução da carreira', 'Datas de ingresso, fim do estágio probatório, níveis e progressões — como foram e como deveriam ter sido.'),
                ('Requerimento administrativo', 'Quando faz sentido, o pedido é apresentado ao próprio órgão, com a fundamentação e os cálculos.'),
                ('Ação judicial', 'Se o órgão não reconhecer, buscamos o direito e as diferenças na Justiça.'),
            ]),
        ],
        faqs=[
            ('Preciso fazer um pedido ao órgão antes de entrar na Justiça?',
             'Nem sempre é obrigatório. Mas o requerimento administrativo pode resolver a questão mais rápido e documenta a recusa. A estratégia depende do caso e da legislação local.'),
            ('Posso cobrar valores de anos anteriores?',
             'Em regra, sim, limitados aos últimos cinco anos contados do pedido ou da ação.'),
            ('Vocês atendem servidores de outros municípios e estados?',
             'Sim. Como cada ente tem legislação própria, o primeiro passo é analisar o estatuto e o plano de carreira aplicáveis ao seu cargo. O atendimento pode ser feito a distância.'),
        ],
    ),
]

# Publicações reais do Instagram do escritório. Os resumos vêm das capas publicadas.
POSTS = {
    'pericia': dict(
        cat='Benefícios por incapacidade', area='beneficios-por-incapacidade',
        title='Faltou à perícia do INSS? Entenda as novas regras',
        summary='A Portaria DIRBEN/INSS nº 1.363/2026 atualizou os procedimentos na análise dos benefícios por incapacidade — incluindo prazos importantes para quem não compareceu à perícia. Em vigor desde 16/11/2026.',
        source='Portaria DIRBEN/INSS nº 1.363/2026 — DOU de 16/11/2026',
        url='https://www.instagram.com/salgadoebasilioadv/p/DgKxxqpEVQs/'),
    'ppp': dict(
        cat='Aposentadoria especial', area='aposentadorias',
        title='PPP: o documento que pode fazer a diferença na aposentadoria especial',
        summary='O Perfil Profissiográfico Previdenciário reúne a descrição das atividades e dos agentes nocivos a que o trabalhador esteve exposto. É a principal prova do tempo especial — e um erro nele pode custar anos de contagem.',
        source='Perfil Profissiográfico Previdenciário (PPP)',
        url='https://www.instagram.com/salgadoebasilioadv/p/Df19ti_kaZ1/'),
    'tema1070': dict(
        cat='Jurisprudência · Cálculo', area='revisoes-e-planejamento',
        title='Tema 1070/STJ: atividades concomitantes no cálculo da aposentadoria',
        summary='O STJ firmou que, após a Lei 9.876/1999, o salário de contribuição deve considerar a soma das contribuições das atividades exercidas ao mesmo tempo, respeitado o teto previdenciário.',
        source='Tema 1070/STJ — trânsito em julgado em 13/02/2023',
        url='https://www.instagram.com/salgadoebasilioadv/p/DdlvUlvxqR2/'),
    'servidor': dict(
        cat='Servidor público', area='servidor-publico',
        title='Servidor da Prefeitura de Maceió: sua progressão pode estar atrasada',
        summary='A forma de contar o estágio probatório pode atrasar a progressão por biênio. Quem concluiu o estágio e não teve as progressões consideradas pode ter o caso revisto — e, se a Prefeitura não reconhecer, buscar o direito na Justiça.',
        source='Progressão por biênio — servidores municipais de Maceió',
        url='https://www.instagram.com/salgadoebasilioadv/p/DdY1pjdxKFt/'),
}
POST_ORDER = ['pericia', 'ppp', 'tema1070', 'servidor']

# Perguntas gerais (vieram da página inicial; agora vivem na página de Contato)
FAQ_GERAL = [
    ('O INSS negou o meu benefício. Ainda dá para fazer alguma coisa?',
     'Na maioria dos casos, sim. É possível apresentar recurso ao Conselho de Recursos da Previdência Social no prazo de 30 dias a partir da ciência da decisão, ou entrar com uma ação na Justiça Federal. A escolha depende do motivo da negativa e das provas disponíveis. O primeiro passo é ler a carta de indeferimento com atenção.'),
    ('Perdi o prazo de 30 dias do recurso. Perdi o direito?',
     'Não necessariamente. Perder o prazo do recurso administrativo não impede, em regra, a ação judicial nem um novo pedido ao INSS. O que muda é a estratégia — e, em alguns casos, a data a partir da qual os valores podem ser cobrados.'),
    ('Preciso ir ao INSS antes de entrar na Justiça?',
     'Em geral, sim: a Justiça exige que o benefício tenha sido pedido antes ao INSS. Mas não é obrigatório esgotar todos os recursos administrativos para depois entrar com a ação.'),
    ('Que documentos devo separar para a primeira conversa?',
     'Para começar: documento com foto, CPF, comprovante de residência, carteira de trabalho e o extrato do CNIS, que pode ser baixado no Meu INSS. Se houve negativa, a carta de indeferimento. Conforme o caso: laudos e exames médicos (incapacidade), PPP e laudos técnicos (aposentadoria especial), inscrição no CadÚnico (BPC/LOAS). A equipe indica o que mais for preciso.'),
    ('Já recebo benefício. Posso pedir revisão?',
     'Pode ser possível. O prazo para pedir a revisão de um benefício é, em regra, de 10 anos a partir do primeiro pagamento. Só a análise da carta de concessão e do histórico de contribuições mostra se existe algo a corrigir — e se a revisão compensa.'),
    ('Quanto tempo demora?',
     'Não existe prazo garantido. Depende do tipo de benefício, da fase (pedido, recurso ou ação) e da fila do INSS ou da Justiça Federal. O que garantimos é que você sabe em que etapa o seu caso está.'),
    ('Moro longe de Maceió e de Santarém. Vocês podem me atender?',
     'Sim. O atendimento pode ser feito a distância, com documentos enviados digitalmente e acompanhamento pelo WhatsApp e por e-mail, para casos em todo o Brasil.'),
    ('Vocês garantem que vou ganhar?',
     'Não. Nenhum advogado pode prometer resultado — o Código de Ética da OAB proíbe. O que fazemos é analisar o caso com honestidade, explicar as chances reais e indicar o caminho com mais fundamento.'),
]
