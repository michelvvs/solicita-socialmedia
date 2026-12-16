import type { CatalogItemMeta, SectionId } from '../types/catalog';

export interface SectionMeta {
  id: SectionId;
  index: string;
  label: string;
  shortLabel: string;
  description: string;
}

export const SECTIONS: SectionMeta[] = [
  {
    id: 'visao-geral',
    index: '00',
    label: 'Visão Geral & Diretriz',
    shortLabel: 'Visão Geral',
    description: 'Posicionamento editorial, pilares visuais da marca Solicita / SOL e painel executivo de aprovação.',
  },
  {
    id: 'marca-logo',
    index: '01',
    label: 'Marca & Logotipo Oficial',
    shortLabel: 'Marca & Logo',
    description: 'Uso oficial da assinatura horizontal SOLICITA, do símbolo S com martelo de leilão, versões negativas e área de proteção.',
  },
  {
    id: 'paleta-cores',
    index: '02',
    label: 'Paleta de Cores',
    shortLabel: 'Paleta de Cores',
    description: 'Sistema cromático institucional claro, contrastes WCAG, proporções de uso e destaques análogos controlados.',
  },
  {
    id: 'tipografia',
    index: '03',
    label: 'Tipografia Editorial',
    shortLabel: 'Tipografia',
    description: 'Combinação de Newsreader (serifa editorial) com Public Sans (clareza operacional), escalas e hierarquia.',
  },
  {
    id: 'grafismos',
    index: '04',
    label: 'Grafismos (Halftone vs. Low-Res)',
    shortLabel: 'Grafismos',
    description: 'Contraponto entre textura editorial halftone e assinatura tecnológica contida em low-res / pixelização.',
  },
  {
    id: 'fotografia',
    index: '05',
    label: 'Cenários, Fotografias e Fundos',
    shortLabel: 'Fotografia & Fundos',
    description: 'Direção de fotografia editorial sóbria: madeira, MacBooks, martelo de leilão, dossiês e fundos limpos.',
  },
  {
    id: 'componentes-arte',
    index: '06',
    label: 'Componentes & Módulos de Arte',
    shortLabel: 'Módulos de Arte',
    description: 'Todos os blocos estruturais aplicados nas artes: cabeçalho/rodapé, Achado SOL, Dado Monumental, Checklist e CTA.',
  },
  {
    id: 'formatos-sociais',
    index: '07',
    label: 'Formatos de Redes Sociais',
    shortLabel: 'Formatos Sociais',
    description: 'Guias de composição, áreas de respiro e hierarquia para Instagram, Carrossel, LinkedIn e Stories.',
  },
];

export interface ColorToken {
  name: string;
  role: string;
  hex: string;
  rgb: string;
  usage: string;
  tier: 'principal' | 'destaque' | 'suporte';
  proportion?: string;
}

export const BRAND_COLORS: ColorToken[] = [
  {
    name: 'Warm Alabaster',
    role: 'Superfície Editorial Principal',
    hex: '#F6F5F1',
    rgb: '246, 245, 241',
    usage: 'Fundo padrão de peças institucionais, carrosséis, relatórios e respiro visual.',
    tier: 'principal',
    proportion: '45%',
  },
  {
    name: 'Crisp White',
    role: 'Cartões, Dados & Contraste Limpo',
    hex: '#FFFFFF',
    rgb: '255, 255, 255',
    usage: 'Containers de leitura, trechos de editais, tabelas comparativas e área de foco do SOL.',
    tier: 'principal',
    proportion: '25%',
  },
  {
    name: 'Midnight Indigo',
    role: 'Autoridade Institucional & Tipografia',
    hex: '#29235C',
    rgb: '41, 35, 92',
    usage: 'Títulos principais, blocos editoriais escuros, assinatura da marca, fios estruturais e ícones.',
    tier: 'principal',
    proportion: '20%',
  },
  {
    name: 'Amber Highlight',
    role: 'Destaque Analítico Controlado',
    hex: '#D97706',
    rgb: '217, 119, 6',
    usage: 'Sublinhados editoriais, indicadores de prazo legal, tags de atenção e marcadores do Dossiê 360°.',
    tier: 'destaque',
    proportion: '1,2%',
  },
  {
    name: 'Burnt Orange Accent',
    role: 'Ponto Focal / Achado Crítico',
    hex: '#EA580C',
    rgb: '234, 88, 12',
    usage: 'Sinalização cirúrgica de risco de edital, pontuação de alerta no SOL ou detalhe geométrico único por peça.',
    tier: 'destaque',
    proportion: '0,8%',
  },
  {
    name: 'Slate Indigo Ink',
    role: 'Texto Corrido & Metadados',
    hex: '#4A4668',
    rgb: '74, 70, 104',
    usage: 'Corpo de texto secundário, legendas, referências da Lei 14.133 e notas de rodapé.',
    tier: 'suporte',
    proportion: '8%',
  },
];

export const CATALOG_ITEMS: CatalogItemMeta[] = [
  // 01 - MARCA & LOGOTIPO OFICIAL
  {
    id: 'log-01',
    sectionId: 'marca-logo',
    sectionLabel: 'Marca & Logotipo Oficial',
    code: 'LOG-01',
    title: 'Assinatura Horizontal Oficial e Símbolo "S" com Martelo',
    subtitle: 'Aplicação fiel dos arquivos oficiais da Solicita em fundos claros (Midnight Indigo) e escuros (negativo Warm Alabaster).',
    rationale:
      'O monograma "S" integra o martelo de leilão em espaço negativo — um ativo próprio de altíssimo reconhecimento no setor de licitações. A assinatura completa (SOLICITA · SOLUÇÕES EM LICITAÇÕES PÚBLICAS) ancora capas, peças institucionais e encerramentos, enquanto o símbolo isolado dá agilidade em avatares, selos e lâminas internas.',
    tags: ['Logo Oficial', 'Monograma S', 'Versão Negativa'],
    rules: [
      {
        doText: 'Usar a versão positiva original (Indigo) sobre Warm Alabaster (#F6F5F1) e Crisp White (#FFFFFF), e a versão negativa monocromática clara sobre Midnight Indigo (#29235C).',
        dontText: 'Inserir um retângulo branco atrás do logotipo positivo sobre fundos escuros ou alterar a cor do logo para laranja/neon.',
      },
      {
        doText: 'Preservar intactas a proporção original, a inclinação das letras e o recorte interno do martelo em todos os formatos.',
        dontText: 'Distorcer, esticar, aplicar sombra projetada, contorno externo ou substituir o símbolo oficial por ícones genéricos.',
      },
    ],
  },
  {
    id: 'log-02',
    sectionId: 'marca-logo',
    sectionLabel: 'Marca & Logotipo Oficial',
    code: 'LOG-02',
    title: 'Assinatura Limpa por Posição (Capa com "S" Centralizado → Fim com Logo Completo)',
    subtitle: 'Sem rodapés complexos: símbolo "S" centralizado na primeira página, miolo limpo e logotipo completo centralizado no fechamento.',
    rationale:
      'Eliminar fios pesados e textos repetitivos no rodapé deixa a arte contemporânea e limpa. Usar apenas o símbolo oficial "S" centralizado na capa cria sofisticação imediata, deixar o miolo sem rodapé maximiza respiro, e fechar a última lâmina com a assinatura horizontal completa centralizada fixa a marca com clareza.',
    tags: ['Capa: Símbolo S', 'Fim: Logo Completo', 'Sem Rodapé Pesado'],
    rules: [
      {
        doText: 'Usar apenas o símbolo "S" centralizado na primeira lâmina (capa), deixar as lâminas intermediárias limpas e aplicar o logotipo horizontal completo centralizado na última página ou peça única.',
        dontText: 'Repetir rodapés complexos com linha divisória, logo lateral e textos redundantes ("ARRASTE", URLs repetidas) em todas as lâminas.',
      },
      {
        doText: 'Manter área livre equivalente a 0.5× a altura da marca ao redor do símbolo ou logotipo centralizado.',
        dontText: 'Reduzir o logotipo horizontal com tagline abaixo de 220px de largura (em canvas 1080px) ou colá-lo na borda inferior.',
      },
    ],
  },

  // 02 - PALETA DE CORES
  {
    id: 'col-01',
    sectionId: 'paleta-cores',
    sectionLabel: 'Paleta de Cores',
    code: 'COL-01',
    title: 'Núcleo Cromático Institucional e Destaques Análogos',
    subtitle: 'Base clara editorial (Warm Alabaster + Crisp White), estrutura em Midnight Indigo e acentos cirúrgicos em Amber / Burnt Orange.',
    rationale:
      'A base em Warm Alabaster remete a papel editorial de alta gramatura e relatórios financeiros; Midnight Indigo ancora a seriedade jurídica e institucional da Solicita; Amber e Burnt Orange dão calor analógico e destaque pontual para alertas do SOL sem cair em neon tecnológico.',
    tags: ['Institucional', 'Base Clara', 'Acentos Cirúrgicos'],
    rules: [
      {
        doText: 'Usar Warm Alabaster (#F6F5F1) como tela dominante e Crisp White (#FFFFFF) para destacar quadros de dados e trechos de edital.',
        dontText: 'Preencher fundos inteiros de posts com Amber (#D97706) ou Burnt Orange (#EA580C), o que cria aparência promocional barata.',
      },
      {
        doText: 'Aplicar Midnight Indigo (#29235C) como cor principal de títulos, divisórias e versões dark editoriais de alto prestígio.',
        dontText: 'Introduzir gradientes roxo/ciano "estilo IA genérica", preto puro (#000000) excessivo ou cores fluorescentes.',
      },
    ],
  },
  {
    id: 'col-02',
    sectionId: 'paleta-cores',
    sectionLabel: 'Paleta de Cores',
    code: 'COL-02',
    title: 'Matriz de Contraste WCAG e Pareamentos Texto/Fundo',
    subtitle: 'Combinações validadas para leitura confortável em telas móveis, com rigor de acessibilidade editorial.',
    rationale:
      'Empresários e analistas de licitação consomem conteúdo técnico no celular entre audiências e prazos. Garantir contraste AAA/AA evita fadiga visual e reforça a percepção de clareza operacional.',
    tags: ['Acessibilidade', 'WCAG AAA/AA', 'Legibilidade Mobile'],
    rules: [
      {
        doText: 'Manter texto principal sempre em Midnight Indigo (#29235C) sobre Warm Alabaster ou Crisp White (contraste > 12:1, WCAG AAA).',
        dontText: 'Escrever parágrafos longos em Amber (#D97706) ou Burnt Orange (#EA580C) sobre fundo claro, onde o contraste para corpo pequeno é insuficiente.',
      },
      {
        doText: 'Usar Amber/Burnt Orange em rótulos curtos com fundo escurecido, fios de 2px, marcadores numéricos ou badges sobre Midnight Indigo.',
        dontText: 'Sobrepor texto branco fino sobre Amber claro sem verificar contraste ou aplicar sombras pesadas atrás das letras.',
      },
    ],
  },
  {
    id: 'col-03',
    sectionId: 'paleta-cores',
    sectionLabel: 'Paleta de Cores',
    code: 'COL-03',
    title: 'Proporção de Uso (Regra 70 / 20 / 8 / 2)',
    subtitle: 'Equilíbrio quantitativo das cores para preservar respiro, hierarquia e sobriedade no feed.',
    rationale:
      'A disciplina de proporção impede que o feed perca coesão entre peças educativas da Solicita e demonstrações técnicas do SOL. Quanto menos laranja/âmbar houver na peça, mais autoridade o destaque carrega.',
    tags: ['Proporção Visual', 'Disciplina de Feed', 'Hierarquia'],
    rules: [
      {
        doText: 'Reservar no mínimo 70% da área visual para superfícies claras e respiro (Alabaster + White) e no máximo 2% para acentos Amber/Burnt Orange.',
        dontText: 'Dividir a arte em 50% azul e 50% laranja ou usar múltiplas cores de destaque competindo na mesma lâmina.',
      },
      {
        doText: 'Usar no máximo um ponto de acento quente (Amber ou Burnt Orange) por slide para guiar o olho ao dado principal.',
        dontText: 'Misturar badges vermelhos, verdes vibrantes, amarelos e laranjas simultaneamente como panfleto de varejo.',
      },
    ],
  },

  // 02 - TIPOGRAFIA
  {
    id: 'typ-01',
    sectionId: 'tipografia',
    sectionLabel: 'Tipografia Editorial',
    code: 'TYP-01',
    title: 'Dupla Tipográfica: Newsreader + Public Sans',
    subtitle: 'Autoridade jornalística da serifa Newsreader equilibrada pela precisão funcional da Public Sans.',
    rationale:
      'Newsreader traz o repertório de jornais econômicos e pareceres institucionais, dando peso intelectual às teses de licitação. Public Sans (desenhada originalmente para clareza em serviços públicos e governança) traduz a interface operacional do SOL e dados de editais sem ruído.',
    tags: ['Newsreader', 'Public Sans', 'Voz Editorial'],
    rules: [
      {
        doText: 'Usar Newsreader em títulos de capa, afirmações de tese, citações e números monumentais; reservar itálico para ênfase sutil de uma ou duas palavras.',
        dontText: 'Escrever parágrafos extensos ou textos abaixo de 16px em Newsreader, nem usar fontes decorativas/manuscritas.',
      },
      {
        doText: 'Usar Public Sans para subtítulos, corpo de texto, checklists, artigos da Lei 14.133 e rótulos de interface do SOL.',
        dontText: 'Misturar uma terceira família tipográfica para "dar variedade" ou usar caixa alta gritada em títulos longos.',
      },
    ],
  },
  {
    id: 'typ-02',
    sectionId: 'tipografia',
    sectionLabel: 'Tipografia Editorial',
    code: 'TYP-02',
    title: 'Escala Tipográfica e Hierarquia de Dados',
    subtitle: 'Sistema fechado de 5 níveis: Display, Título de Card, Subtítulo, Corpo e Rótulos/Dados tabulares.',
    rationale:
      'Uma escala previsível permite que qualquer profissional — do iniciante ao diretor de licitações — escaneie o conteúdo em 3 segundos: primeiro o tema (eyebrow), depois a tese (Newsreader), depois a prova prática (Public Sans).',
    tags: ['Escala', 'Tabular Nums', 'Leitura Rápida'],
    rules: [
      {
        doText: 'Aplicar `font-variant-numeric: tabular-nums` em prazos, valores de pregão, percentuais e referências numéricas de artigos.',
        dontText: 'Alterar arbitrariamente o tamanho da fonte em cada lâmina do carrossel para "caber mais texto".',
      },
      {
        doText: 'Manter entrelinha justa nos títulos em Newsreader (1.08–1.16) e entrelinha aberta no corpo em Public Sans (1.50–1.60).',
        dontText: 'Comprimir o espaçamento entre linhas no corpo ou aplicar tracking exagerado em palavras minúsculas.',
      },
    ],
  },
  {
    id: 'typ-03',
    sectionId: 'tipografia',
    sectionLabel: 'Tipografia Editorial',
    code: 'TYP-03',
    title: 'Regras de Alinhamento, Ênfase e Densidade Textual',
    subtitle: 'Disciplina de diagrama para evitar visual de "slide lotado" ou post genérico de infoproduto.',
    rationale:
      'Alinhamento à esquerda com coluna controlada facilita a leitura contínua no feed e remete à diagramação de revistas de negócios. Evita-se texto centralizado longo, marca-textos berrantes e excesso de negrito.',
    tags: ['Diagramação', 'Ritmo Editorial', 'Clareza'],
    rules: [
      {
        doText: 'Priorizar alinhamento à esquerda com largura de linha confortável (máximo de 38–52 caracteres por linha em cards sociais).',
        dontText: 'Centralizar blocos de 4 ou mais linhas ou usar sublinhados grossos estilo "caneta marca-texto" cobrindo frases inteiras.',
      },
      {
        doText: 'Destacar no máximo 1 termo-chave por frase usando itálico em Newsreader ou peso SemiBold em Public Sans.',
        dontText: 'Alternar cores em cada palavra do título ou terminar frases com múltiplos pontos de exclamação (!!!).',
      },
    ],
  },

  // 03 - GRAFISMOS
  {
    id: 'grf-01',
    sectionId: 'grafismos',
    sectionLabel: 'Grafismos (Halftone vs. Low-Res)',
    code: 'GRF-01',
    title: 'Padrão Halftone Editorial (Trama Reticulada Contida)',
    subtitle: 'Reticulado fino em Midnight Indigo de baixíssima opacidade para profundidade impressa e herança editorial.',
    rationale:
      'O halftone fino evoca a imprensa econômica clássica, gravuras técnicas e papel-moeda institucional. Quando aplicado com opacidade entre 6% e 14% nas bordas ou como transição fotográfica, acrescenta sofisticação tátil sem roubar a atenção do conteúdo.',
    tags: ['Halftone', 'Herança Impressa', 'Textura Sutil'],
    rules: [
      {
        doText: 'Usar malha halftone fina e regular em Midnight Indigo (6%–14% de opacidade) em faixas laterais, cantos estruturais ou fade de fundo.',
        dontText: 'Usar bolinhas grandes estilo pop-art/quadrinhos ou aplicar halftone colorido sobre o texto principal.',
      },
      {
        doText: 'Tratar o halftone como textura atmosférica secundária, preservando área limpa sob parágrafos e tabelas.',
        dontText: 'Preencher 100% do fundo com padrão denso que cause efeito moiré em telas de celular.',
      },
    ],
  },
  {
    id: 'grf-02',
    sectionId: 'grafismos',
    sectionLabel: 'Grafismos (Halftone vs. Low-Res)',
    code: 'GRF-02',
    title: 'Contraponto Low-Res / Pixelização Discreta (Assinatura SOL)',
    subtitle: 'Micro-grades escalonadas, dither controlado e marcadores pixelizados precisos para sinalizar tecnologia e leitura automatizada.',
    rationale:
      'Em vez de circuitos luminosos ou cérebros de IA clichês, o SOL comunica inteligência operacional por meio de precisão matricial discreta: pequenos blocos pixelizados em escada (2–6px), cantoneiras de varredura de edital e transições low-res limpas que traduzem "leitura estruturada de dados".',
    tags: ['Low-Res', 'Assinatura Tech SOL', 'Precisão Digital'],
    rules: [
      {
        doText: 'Aplicar blocos pixelizados geométricos e dither discreto em cantoneiras, separadores de seção, indicadores de análise do SOL ou molduras de dados.',
        dontText: 'Usar estética gamer/8-bit infantil, fontes pixeladas ilegíveis ou distorção RGB glitch/cyberpunk.',
      },
      {
        doText: 'Manter a pixelização restrita a até 10–15% da área da composição, em Midnight Indigo ou com único pixel de acento em Amber/Burnt Orange.',
        dontText: 'Pixelizar fotografias principais até perder nitidez ou colocar blocos pixelados atravessando a tipografia.',
      },
    ],
  },
  {
    id: 'grf-03',
    sectionId: 'grafismos',
    sectionLabel: 'Grafismos (Halftone vs. Low-Res)',
    code: 'GRF-03',
    title: 'Convivência Halftone vs. Low-Res: Quando Usar Cada Um',
    subtitle: 'Regra de papéis distintos para manter unidade entre conteúdo editorial Solicita e recursos de produto SOL.',
    rationale:
      'Halftone representa o eixo editorial, analítico e jurídico (Solicita). Low-Res / Pixelização representa o eixo computacional, de leitura de edital e escala (SOL). Usar um dominante por peça evita poluição e torna a linguagem imediatamente reconhecível.',
    tags: ['Sistema Dual', 'Solicita vs. SOL', 'Composição'],
    rules: [
      {
        doText: 'Escolher um grafismo protagonista por peça: Halftone para artigos/opinião Solicita; Low-Res/Pixel discreto para funcionalidades, métricas e alertas do SOL.',
        dontText: 'Empilhar halftone pesado + pixelização pesada + grade + fotografia na mesma composição.',
      },
      {
        doText: 'Quando ambos coexistirem em peças híbridas (ex.: capa de relatório), separar em zonas distintas com divisória limpa de 1px.',
        dontText: 'Misturar ambos os padrões diretamente atrás de títulos ou tabelas de leitura crítica.',
      },
    ],
  },
  {
    id: 'grf-04',
    sectionId: 'grafismos',
    sectionLabel: 'Grafismos (Halftone vs. Low-Res)',
    code: 'GRF-04',
    title: 'Texturas Táteis Anti-IA (Grão de Papel, Grade Arquitetônica e Hachura)',
    subtitle: 'Acabamentos orgânicos e geométricos sutis que retiram o aspecto plástico/artificial e aproximam a arte de impressos editoriais.',
    rationale:
      'Peças lisas demais sem granulação ou estrutura lembram templates automáticos de IA. Aplicar um grão fino de papel/filme (`paper-grain` a 6%–8%), uma grade milimétrica (`architectural-grid`) ou hachura lateral estilo gravura (`diagonal-hatch`) cria sofisticação tátil imediata mantendo limpeza absoluta.',
    tags: ['Paper Grain', 'Grade 60px', 'Hachura Editorial'],
    rules: [
      {
        doText: 'Aplicar no máximo 1 textura por lâmina: Grão de Papel em capas e manifestos; Grade Arquitetônica em comparativos/grades; Hachura Lateral em fichas e cenas fotográficas.',
        dontText: 'Sobrepor múltiplas texturas simultaneamente ou aumentar opacidade acima de 10% a ponto de sujar a leitura.',
      },
      {
        doText: 'Manter a textura sempre em tom monocromático derivado de Indigo ou Alabaster, nunca colorida.',
        dontText: 'Usar texturas de papel amassado, manchas de café ou ruído pesado que pareça defeito de compressão.',
      },
    ],
  },
  {
    id: 'grf-05',
    sectionId: 'grafismos',
    sectionLabel: 'Grafismos (Halftone vs. Low-Res)',
    code: 'GRF-05',
    title: 'Sobreposições Gráficas Proprietárias (Monograma S, Registro, Moldura e Ticker)',
    subtitle: 'Elementos de direção de arte humana: marca d’água do símbolo S, cantoneiras de registro +, molduras deslocadas, ticker vertical e selos sobre fotos.',
    rationale:
      'Sobreposições intencionais — como um selo cruzando a borda de uma foto, uma moldura fina deslocada em 14px, o símbolo oficial "S" sangrando em 5% de opacidade ou micro-tipografia vertical na borda — elevam a peça ao nível de estúdio de design editorial e dão assinatura proprietária impossível de confundir.',
    tags: ['Monograma S', 'Marcas de Registro', 'Moldura Deslocada', 'Ticker Vertical'],
    rules: [
      {
        doText: 'Usar apenas 1 sobreposição protagonista por lâmina e variar entre lâminas consecutivas do carrossel para criar ritmo visual.',
        dontText: 'Ativar Monograma S + Marcas de Registro + Ticker Vertical + Halftone tudo na mesma arte.',
      },
      {
        doText: 'Posicionar selos flutuantes cruzando a borda inferior ou lateral da fotografia, sempre em Midnight Indigo ou Amber/Burnt Orange com texto curto (2–4 palavras).',
        dontText: 'Cobrir o sujeito principal da foto com selos gigantes ou colocar texto vertical ilegível sobre elementos do cabeçalho.',
      },
    ],
  },

  // 04 - FOTOGRAFIA E FUNDOS
  {
    id: 'fot-01',
    sectionId: 'fotografia',
    sectionLabel: 'Cenários, Fotografias e Fundos',
    code: 'FOT-01',
    title: 'Fundos Limpos e Superfícies Arquitetônicas',
    subtitle: 'Superfícies minerais e de papel em Warm Alabaster com luz natural lateral para peças tipográficas e dados.',
    rationale:
      'Peças de tese, citação da Lei 14.133 e indicadores do SOL funcionam melhor sobre fundos extremamente limpos: cor sólida Warm Alabaster, textura de papel fosco quase imperceptível ou fotografia arquitetônica minimalista com sombra diagonal suave.',
    tags: ['Respiro Visual', 'Textura Mineral', 'Fundo Editorial'],
    rules: [
      {
        doText: 'Utilizar superfícies claras neutras (reboco fosco, travertino claro, papel algodão) com sombras naturais suaves e amplo espaço negativo.',
        dontText: 'Usar fundos abstratos 3D brilhantes, ondas neon azuis/roxas ou texturas amassadas pesadas que sujem a tipografia.',
      },
      {
        doText: 'Garantir zona de limpeza contínua (mínimo 55% sem ruído visual) sempre que houver texto sobre fotografia de fundo.',
        dontText: 'Colocar texto fino diretamente sobre regiões com alto contraste de luz e sombra sem camada sutil de proteção.',
      },
    ],
  },
  {
    id: 'fot-02',
    sectionId: 'fotografia',
    sectionLabel: 'Cenários, Fotografias e Fundos',
    code: 'FOT-02',
    title: 'Mesas de Trabalho Sóbrias: Madeira, MacBook e Documentos',
    subtitle: 'Ambiente executivo real e organizado, luz natural difusa e paleta integrada a nogueira, alumínio e papel.',
    rationale:
      'O público de licitações valoriza seriedade operacional. Fotos de mesas de madeira nobre com MacBook sóbrio, dossiês impressos e caneta tinteiro comunicam competência real — sem ostentação artificial ou clichê de escritório futurista.',
    tags: ['Madeira Nobre', 'MacBook', 'Luz Natural'],
    rules: [
      {
        doText: 'Priorizar ângulos editoriais (plongée suave ou 3/4), madeira quente (nogueira/carvalho), MacBook limpo, documentos reais e desaturação sutil (-10% a -15%).',
        dontText: 'Usar fotos de banco de imagens genéricas com pessoas apontando para gráficos falsos, sorrisos forçados ou hologramas saindo da tela do notebook.',
      },
      {
        doText: 'Manter a mesa organizada com no máximo 3 a 4 objetos funcionais, preservando foco e calma visual.',
        dontText: 'Usar fotos saturadas demais, iluminação azul artificial de estúdio gamer ou cenários bagunçados com cabos e papéis amontoados.',
      },
    ],
  },
  {
    id: 'fot-03',
    sectionId: 'fotografia',
    sectionLabel: 'Cenários, Fotografias e Fundos',
    code: 'FOT-03',
    title: 'Símbolos de Licitação: Martelo de Leilão e Dossiês Técnicos',
    subtitle: 'Representação institucional do universo de pregões, contratos públicos e análise documental sem dramatização.',
    rationale:
      'O martelo de leilão (pregão) e o dossiê de edital são ícones instantâneos do setor. Fotografados em repouso sobre superfícies claras e madeira escura, com luz natural controlada, comunicam segurança jurídica e estratégia — nunca teatralidade de tribunal.',
    tags: ['Martelo de Leilão', 'Dossiê 360°', 'Autoridade'],
    rules: [
      {
        doText: 'Fotografar o martelo de leilão em madeira nobre em composição calma e arquitetônica, ao lado de cadernos técnicos ou dossiês bem alinhados.',
        dontText: 'Usar imagens caricatas de martelo batendo com faíscas, moedas empilhadas, notas de dinheiro ou balanças da justiça em 3D dourado.',
      },
      {
        doText: 'Harmonizar a temperatura de cor da madeira do martelo com os acentos quentes da paleta (Amber/Burnt Orange) em tom contido.',
        dontText: 'Aplicar filtros sépia pesados, vinhetas escuras dramáticas ou recortes mal feitos em fundo branco artificial.',
      },
    ],
  },
  {
    id: 'fot-04',
    sectionId: 'fotografia',
    sectionLabel: 'Cenários, Fotografias e Fundos',
    code: 'FOT-04',
    title: 'Exclusividade Fotográfica & Geração Contextual por Peça (Zero Repetição)',
    subtitle: 'Cada nova peça deve usar fotografias inéditas criadas para o contexto do texto, mantendo exatamente o mesmo DNA estético da Solicita.',
    rationale:
      'Repetir a mesma foto de martelo ou notebook em vários posts empobrece o feed e entrega produção genérica. O banco base serve apenas como referência estética; toda nova pauta deve gerar cenas inéditas coerentes com o tema (documentação, precificação, sala de estratégia, prazos, arquitetura institucional) registradas em `data/used-photos.json`.',
    tags: ['Zero Repetição', 'Foto Contextual', 'DNA Estético Coeso'],
    rules: [
      {
        doText: 'Gerar uma fotografia inédita para cada peça ou lâmina fotográfica, mantendo sempre luz natural lateral, Warm Alabaster, madeira nobre, papel/linho e desaturação sutil (-14%).',
        dontText: 'Reutilizar fotografias já publicadas em posts anteriores ou repetir a mesma foto em duas lâminas do mesmo carrossel.',
      },
      {
        doText: 'Adaptar os objetos da cena ao tema do texto (ex.: caderno/calculadora metálica para preços; pastas/óculos para regras e etapas; sala iluminada para oportunidades).',
        dontText: 'Fugir da paleta e do estilo editorial ao gerar novas imagens (nunca inserir pessoas posando, neon, 3D ou textos gerados dentro da foto).',
      },
    ],
  },

  // 06 - COMPONENTES & MÓDULOS DE ARTE
  {
    id: 'mod-01',
    sectionId: 'componentes-arte',
    sectionLabel: 'Componentes & Módulos de Arte',
    code: 'MOD-01',
    title: 'Cards Autorais Anti-IA (Trapezóide, Cantos Assimétricos, Glass e Tonal Elevado)',
    subtitle: 'Superfícies esculturais limpas com contraste tonal e hairline neutra — sem bordas grossas nem contornos degradê chamativos.',
    rationale:
      'Tanto a borda lateral/superior grossa quanto o contorno degradê colorido brigam com a sobriedade editorial da Solicita. O diferencial estético vem da forma escultórica (Trapezóide Suave arredondado, Cantos Assimétricos `42px / 10px`, Vidro Fosco Editorial e Tonal Elevado sem borda) sustentada apenas por contraste tonal limpo e sombra difusa.',
    tags: ['Trapezóide Suave', 'Cantos Assimétricos', 'Glass Editorial', 'Tonal Elevado'],
    rules: [
      {
        doText: 'Usar um dos 4 estilos autorais (`sculpted-trapezoid`, `asymmetric-radius`, `frosted-glass`, `tonal-layered`) com hairline neutra quase invisível (`rgba(41,35,92,0.12)`) ou sem borda.',
        dontText: 'Aplicar bordas degradê coloridas em laranja/âmbar ao redor de cards nem tarjas grossas laterais/superiores.',
      },
      {
        doText: 'Aplicar a mesma curvatura assimétrica (`40px 10px 40px 10px`) nas fotografias enquadradas e selos flutuantes para manter unidade escultórica.',
        dontText: 'Misturar vários formatos de card na mesma lâmina ou adicionar sombras pesadas e escuras.',
      },
    ],
  },
  {
    id: 'mod-02',
    sectionId: 'componentes-arte',
    sectionLabel: 'Componentes & Módulos de Arte',
    code: 'MOD-02',
    title: 'Bloco Achado Crítico SOL & Barra de Score Matricial',
    subtitle: 'Cartão de evidência técnica do agente SOL com borda lateral de acento, indicação de página/item e barra pixelizada de pontuação.',
    rationale:
      'Quando uma peça demonstra inteligência do SOL, evita-se print cru de interface ilegível. Este bloco traduz um achado de edital em linguagem editorial limpa, combinando rigor documental (`PÁG. 19 · ITEM 8.2.4`) com o detalhe matricial da barra de score.',
    tags: ['SOL Dossiê 360°', 'Achado Crítico', 'Barra Matricial'],
    rules: [
      {
        doText: 'Usar no máximo um bloco de Achado SOL por lâmina, sempre com referência objetiva (página, item ou prazo) e frase curta de impacto prático.',
        dontText: 'Empilhar múltiplos alertas ou colocar textos técnicos extensos dentro do cartão de achado.',
      },
      {
        doText: 'Manter a barra de score em 16 blocos geométricos limpos (Indigo preenchido + último bloco ativo em Amber/Burnt Orange).',
        dontText: 'Substituir a barra matricial por gráficos 3D, velocímetros coloridos ou ícones de sirene/alerta chamativos.',
      },
    ],
  },
  {
    id: 'mod-03',
    sectionId: 'componentes-arte',
    sectionLabel: 'Componentes & Módulos de Arte',
    code: 'MOD-03',
    title: 'Bloco Dado Monumental & Checklist Operacional (01–03)',
    subtitle: 'Módulos de escaneabilidade rápida: numeral tabular em coluna dividida para B2B e lista numerada de até 3 passos práticos.',
    rationale:
      'Gestores e empresários escaneiam o feed buscando utilidade imediata. O Dado Monumental dá destaque jornalístico a prazos ou indicadores (ex.: `3 dias úteis`), enquanto o Checklist numerado de 3 linhas organiza recomendações práticas com respiro e divisórias finas.',
    tags: ['Dado Monumental', 'Checklist 01–03', 'Escaneabilidade'],
    rules: [
      {
        doText: 'Limitar o Dado Monumental a 1 número curto + unidade em até 4 palavras, e limitar o Checklist a exatamente 3 itens concisos de 1–2 linhas.',
        dontText: 'Criar listas com 6 ou 7 itens apertados na mesma lâmina ou usar emojis (✅, 🔥, 👉) no lugar da numeração editorial `01 / 02 / 03`.',
      },
      {
        doText: 'Usar o Dado Monumental prioritariamente no LinkedIn 1:1 e em lâminas de virada de carrossel.',
        dontText: 'Combinar Dado Monumental + Foto Enquadrada + Checklist na mesma arte.',
      },
    ],
  },
  {
    id: 'mod-04',
    sectionId: 'componentes-arte',
    sectionLabel: 'Componentes & Módulos de Arte',
    code: 'MOD-04',
    title: 'Janela Fotográfica Enquadrada, Véu de Leitura e CTA de Stories',
    subtitle: 'Regras dos contêineres de imagem (enquadrado vs. fundo com véu direcional) e pílula sóbria de ação para Stories.',
    rationale:
      'Toda fotografia nas artes segue um de dois tratamentos previsíveis: janela retangular limpa com borda fina e leve sombra institucional, ou fundo completo protegido por véu direcional em Warm Alabaster/Midnight Indigo para manter contraste AAA. Nos Stories, o CTA é sempre uma pílula sóbria alinhada à esquerda.',
    tags: ['Janela de Foto', 'Véu Editorial', 'CTA Stories'],
    rules: [
      {
        doText: 'Usar janela fotográfica com borda sutil (`2px`) e cantos moderados (`12px` em canvas 1080px) quando a foto for complemento editorial da tese.',
        dontText: 'Aplicar molduras rasgadas, colagens inclinadas, recortes circulares soltos ou sombras pretas pesadas.',
      },
      {
        doText: 'Manter o CTA de Stories curto (ex.: `solicita.net ↗`) em bloco sólido Midnight Indigo (fundo claro) ou Alabaster (fundo escuro), sempre acima dos 340px inferiores.',
        dontText: 'Usar botões gigantes em laranja neon, setas piscantes ou chamadas agressivas ("CLIQUE AGORA!").',
      },
    ],
  },
  {
    id: 'mod-05',
    sectionId: 'componentes-arte',
    sectionLabel: 'Componentes & Módulos de Arte',
    code: 'MOD-05',
    title: 'Arquiteturas de Composição (9 Layouts — 3 Capas de Impacto + 6 Miolos)',
    subtitle: 'Sistema completo com 3 capas chamativas (títulos gigantes 88–100px e pouco texto) e 6 arquiteturas de desenvolvimento.',
    rationale:
      'O primeiro slide precisa parar o scroll com título grande, contraste forte e mínimo texto (`hero-photo-bleed`, `hero-impact` ou `hero-split-asymmetric`). Já o miolo alterna Comparativo 2 Colunas, Grade 2×2, Foto com Selo Sobreposto, Ficha SOL e Manifesto para manter variedade visual coesa como os melhores feeds B2B.',
    tags: ['3 Capas de Impacto', '9 Arquiteturas', 'Variedade Coesa'],
    rules: [
      {
        doText: 'Usar sempre uma das 3 Capas de Alto Impacto no Slide 1 (título entre 6 e 11 palavras em 84–100px, zero parágrafo longo) e alternar arquiteturas distintas nas lâminas seguintes.',
        dontText: 'Abrir o carrossel com título pequeno e bloco longo de texto ou repetir o mesmo layout em duas lâminas seguidas.',
      },
      {
        doText: 'Combinar variedade de composição com coerência absoluta de paleta, tipografia, logo oficial e respiro.',
        dontText: 'Quebrar a identidade cromática ou tipográfica apenas para tentar criar variedade.',
      },
    ],
  },

  // 07 - FORMATOS SOCIAIS
  {
    id: 'fmt-01',
    sectionId: 'formatos-sociais',
    sectionLabel: 'Formatos de Redes Sociais',
    code: 'FMT-01',
    title: 'Instagram Feed Retrato (4:5 — 1080 × 1350px)',
    subtitle: 'Peça única de autoridade editorial: tese clara, prova objetiva e assinatura discreta com 80px de margem segura.',
    rationale:
      'O formato 4:5 maximiza a presença no feed móvel sem comprometer a respiração. Funciona para pílulas jurídicas, alertas de prazo, frases de tese da Solicita e destaques objetivos do SOL.',
    tags: ['1080×1350px', '4:5 Retrato', 'Peça Única'],
    rules: [
      {
        doText: 'Respeitar margem externa mínima de 80px em todos os lados e limitar a peça a 3 níveis de leitura (categoria → tese → apoio/assinatura).',
        dontText: 'Preencher cada canto com selos, setas, logos gigantes, telefone ou chamadas de venda agressivas ("VAGAS LIMITADAS!").',
      },
      {
        doText: 'Deixar ao menos 35% da área livre em Warm Alabaster ou espaço fotográfico limpo para dar leveza e credibilidade.',
        dontText: 'Encostar texto na borda ou usar mais de 45 palavras em um post estático único.',
      },
    ],
  },
  {
    id: 'fmt-02',
    sectionId: 'formatos-sociais',
    sectionLabel: 'Formatos de Redes Sociais',
    code: 'FMT-02',
    title: 'Carrossel Editorial (4:5 — 1080 × 1350px, 5 a 8 Lâminas)',
    subtitle: 'Narrativa progressiva em capítulos curtos: Capa de tese → Diagnóstico → Evidência SOL → Guia prático → Fechamento sóbrio.',
    rationale:
      'Carrosséis são o principal formato educativo para quem está entrando em licitações ou aprofundando gestão de editais. A linha contínua, paginação discreta (02 / 06) e consistência de grade dão sensação de minirrelatório editorial.',
    tags: ['Carrossel', '5–8 Lâminas', 'Educativo / Técnico'],
    rules: [
      {
        doText: 'Manter cabeçalho fixo (seção + contador `02 / 06`), uma única ideia central por lâmina e ritmo visual alternando fundo claro, dado e foto sóbria.',
        dontText: 'Transformar cada lâmina em muro de texto com 100+ palavras ou mudar o grid e a paleta no meio do carrossel.',
      },
      {
        doText: 'Usar encerramento institucional sóbrio ("Salve para consultar antes da sessão" ou "Conheça o Dossiê 360° do SOL em solicita.net").',
        dontText: 'Usar setas gigantes berrantes, emojis em excesso ou CTAs apelativos estilo curso barato ("COMENTE EU QUERO").',
      },
    ],
  },
  {
    id: 'fmt-03',
    sectionId: 'formatos-sociais',
    sectionLabel: 'Formatos de Redes Sociais',
    code: 'FMT-03',
    title: 'LinkedIn Institucional (1:1 — 1200 × 1200px e Documento PDF 4:5)',
    subtitle: 'Estética de relatório executivo B2B para diretores comerciais, jurídicos e gestores de licitação.',
    rationale:
      'No LinkedIn, o público decide em função de credibilidade e rigor técnico. Layouts com cara de resumo executivo — número-chave em destaque, referência legal exata e recorte limpo do SOL — geram compartilhamento orgânico entre equipes.',
    tags: ['1200×1200px', 'PDF Carrossel', 'B2B Executivo'],
    rules: [
      {
        doText: 'Estruturar peças como fichas de inteligência de mercado: cabeçalho com fonte legal (ex.: Lei 14.133/21), dado principal e implicação prática.',
        dontText: 'Reaproveitar artes cheias de elementos informais ou reduzir a fonte para abaixo de 24px (no canvas 1200px) em gráficos.',
      },
      {
        doText: 'Usar divisórias finas (1px), alinhamento rigoroso em grade de 12 colunas e assinatura limpa `solicita.net · SOL`.',
        dontText: 'Sobrecarregar o card com prints crus de tela inteira ilegíveis; sempre extrair um recorte editorial limpo do dado.',
      },
    ],
  },
  {
    id: 'fmt-04',
    sectionId: 'formatos-sociais',
    sectionLabel: 'Formatos de Redes Sociais',
    code: 'FMT-04',
    title: 'Stories / Vertical (9:16 — 1080 × 1920px)',
    subtitle: 'Comunicação ágil e limpa com respeito rigoroso às zonas seguras de interface do Instagram (topo 250px, base 340px).',
    rationale:
      'Nos Stories, a interface nativa cobre topo e rodapé. Manter todo conteúdo essencial dentro da janela central segura (1080 × 1330px) evita sobreposição com o nome do perfil e a barra de resposta, preservando elegância mesmo em conteúdos rápidos.',
    tags: ['1080×1920px', '9:16 Vertical', 'Safe Zones'],
    rules: [
      {
        doText: 'Respeitar 250px livres no topo, 340px livres na base e 80px nas laterais; posicionar caixas de link nativas dentro da área limpa inferior.',
        dontText: 'Posicionar títulos ou logotipos na faixa superior (onde fica o avatar) ou no rodapé (onde fica "Enviar mensagem").',
      },
      {
        doText: 'Usar Stories para radar semanal de licitações, bastidores reais do escritório e notas rápidas com no máximo 25 palavras por tela.',
        dontText: 'Encher o Story de figurinhas animadas, GIFs piscantes, enquetes coloridas desalinhadas ou música chamativa.',
      },
    ],
  },
];
