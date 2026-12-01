// Lista completa e revisada de ocupações de Call of Cthulhu 7ª Edição & Cthulhu Pulp (Ambientação 1920–1940)
// Todas as ocupações concedem exatamente 8 perícias ocupacionais + Nível de Crédito.

export interface SkillChoice {
    count: number; // Quantas perícias escolher neste grupo
    options: string[]; // Lista fechada de opções válidas (vazio [] = qualquer perícia da lista)
    description: string; // Rótulo exibido na ficha e no modal de seleção
}

export interface Occupation {
    name: string;
    skillPoints: string; // Fórmula para calcular pontos ocupacionais
    creditRating: string; // Faixa de Nível de Crédito (mín–máx)
    suggestedSkills: string[]; // Perícias obrigatórias fixas da ocupação
    skillChoices?: SkillChoice[]; // Escolhas estruturadas da ocupação
    era?: 'classic' | 'pulp';
    isSoviet?: boolean; // Ocupação exclusiva da Campanha Soviética / NKVD
    description?: string; // Descrição temática da ocupação
}

export const INTERPERSONAL_OPTIONS = [
    "Charme",
    "Intimidação",
    "Lábia",
    "Persuasão"
];

export const FIREARMS_OPTIONS = [
    "Armas de Fogo (Pistolas)",
    "Armas de Fogo (Rifles/Espingardas)",
    "Armas de Fogo (Submetralhadoras)",
    "Armas de Fogo (Metralhadoras)",
    "Armas de Fogo (Lança-Chamas)"
];

export const FIGHTING_OPTIONS = [
    "Lutar (Briga)",
    "Lutar (Chicotes)",
    "Lutar (Espadas)",
    "Lutar (Garrote)",
    "Lutar (Lanças)",
    "Lutar (Machados)",
    "Lutar (Manguais)"
];

export const SCIENCE_OPTIONS = [
    "Ciência (Astronomia)",
    "Ciência (Biologia)",
    "Ciência (Botânica)",
    "Ciência (Ciência Forense)",
    "Ciência (Criptografia)",
    "Ciência (Engenharia)",
    "Ciência (Farmácia)",
    "Ciência (Física)",
    "Ciência (Geologia)",
    "Ciência (Matemática)",
    "Ciência (Meteorologia)",
    "Ciência (Química)",
    "Ciência (Zoologia)",
    "Ciência (Outra)"
];

export const occupations: Occupation[] = [
    {
        name: "Acrobata",
        skillPoints: "EDU × 2 + DES × 2",
        creditRating: "9–20",
        suggestedSkills: ["Arremessar", "Encontrar", "Escalar", "Esquivar", "Natação", "Saltar"],
        skillChoices: [
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Agente Federal",
        skillPoints: "EDU × 4",
        creditRating: "20–40",
        suggestedSkills: ["Direito", "Dirigir Automóveis", "Encontrar", "Furtividade", "Lutar (Briga)", "Persuasão"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Agente Funerário",
        skillPoints: "EDU × 4",
        creditRating: "20–40",
        suggestedSkills: ["Ciência (Biologia)", "Ciência (Química)", "Contabilidade", "Dirigir Automóveis", "História", "Ocultismo", "Psicologia"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ]
    },
    {
        name: "Agente Infiltrado (Seksot)",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "10–45",
        suggestedSkills: ["Arte e Ofício (Atuação)", "Disfarce", "Escutar", "Falsificação", "Furtividade", "Psicologia"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 1, options: ["Língua (Outra)", "Armas de Fogo (Pistolas)"], description: "Língua (Outra) ou Armas de Fogo (Pistolas)" }
        ],
        isSoviet: true,
        description: "Operativo à paisana do NKVD, da inteligência militar (GRU) ou colaborador secreto infiltrado em mercados negros, círculos emigrados, igrejas subterrâneas e células suspeitas."
    },
    {
        name: "Agricultor",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–30",
        suggestedSkills: ["Arte e Ofício (Agricultura)", "Consertos Mecânicos", "Mundo Natural", "Operar Maquinário Pesado", "Rastrear"],
        skillChoices: [
            { count: 1, options: ["Dirigir Automóveis", "Cavalgar"], description: "Dirigir Automóveis ou Cavalgar" },
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Alienista",
        skillPoints: "EDU × 4",
        creditRating: "10–60",
        suggestedSkills: ["Ciência (Biologia)", "Ciência (Química)", "Direito", "Escutar", "Língua (Outra)", "Medicina", "Psicanálise", "Psicologia"],
        era: "classic"
    },
    {
        name: "Alpinista",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "30–60",
        suggestedSkills: ["Escalar", "Escutar", "Língua (Outra)", "Navegação", "Primeiros Socorros", "Rastrear", "Saltar", "Sobrevivência"]
    },
    {
        name: "Andarilho",
        skillPoints: "EDU × 2 + (APA × 2 ou DES × 2 ou FOR × 2)",
        creditRating: "0–5",
        suggestedSkills: ["Escalar", "Escutar", "Furtividade", "Navegação", "Saltar"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Animador",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "9–70",
        suggestedSkills: ["Arte e Ofício", "Disfarce", "Escutar", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Antiquário",
        skillPoints: "EDU × 4",
        creditRating: "30–70",
        suggestedSkills: ["Arte e Ofício", "Avaliação", "Encontrar", "História", "Língua (Outra)", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Apostador",
        skillPoints: "EDU × 2 + (APA × 2 ou DES × 2)",
        creditRating: "8–50",
        suggestedSkills: ["Arte e Ofício (Atuação)", "Contabilidade", "Encontrar", "Escutar", "Prestidigitação", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" }
        ]
    },
    {
        name: "Arqueólogo",
        skillPoints: "EDU × 4",
        creditRating: "10–40",
        suggestedSkills: ["Arqueologia", "Avaliação", "Consertos Mecânicos", "Encontrar", "História", "Língua (Outra)", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: ["Navegação", ...SCIENCE_OPTIONS], description: "Navegação ou 1 especialização de Ciência" }
        ]
    },
    {
        name: "Arquiteto",
        skillPoints: "EDU × 4",
        creditRating: "30–70",
        suggestedSkills: ["Arte e Ofício (Desenho Técnico)", "Ciência (Matemática)", "Contabilidade", "Direito", "Língua (Nativa)", "Persuasão", "Psicologia", "Usar Bibliotecas"]
    },
    {
        name: "Artesão",
        skillPoints: "EDU × 2 + DES × 2",
        creditRating: "10–40",
        suggestedSkills: ["Arte e Ofício", "Arte e Ofício #2", "Consertos Mecânicos", "Contabilidade", "Encontrar", "Mundo Natural"],
        skillChoices: [
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Artista",
        skillPoints: "EDU × 2 + (DES × 2 ou POD × 2)",
        creditRating: "9–50",
        suggestedSkills: ["Arte e Ofício", "Encontrar", "Língua (Outra)", "Psicologia"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 1, options: ["História", "Mundo Natural"], description: "História ou Mundo Natural" },
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Assistente de Sanatório",
        skillPoints: "EDU × 2 + (FOR × 2 ou DES × 2)",
        creditRating: "8–20",
        suggestedSkills: ["Escutar", "Esquivar", "Furtividade", "Lutar (Briga)", "Primeiros Socorros", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" }
        ]
    },
    {
        name: "Atleta",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–70",
        suggestedSkills: ["Arremessar", "Cavalgar", "Escalar", "Lutar (Briga)", "Natação", "Saltar"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Ator de Teatro",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "9–40",
        suggestedSkills: ["Arte e Ofício (Atuação)", "Disfarce", "História", "Psicologia"],
        skillChoices: [
            { count: 1, options: FIGHTING_OPTIONS, description: "1 especialização de Lutar" },
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Auxiliar de Laboratório",
        skillPoints: "EDU × 4",
        creditRating: "10–30",
        suggestedSkills: ["Ciência (Química)", "Consertos Elétricos", "Encontrar", "Língua (Outra)", "Usar Bibliotecas"],
        skillChoices: [
            { count: 2, options: SCIENCE_OPTIONS.filter(s => s !== "Ciência (Química)"), description: "2 outras especializações de Ciência" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Aviador",
        skillPoints: "EDU × 2 + DES × 2",
        creditRating: "30–60",
        suggestedSkills: ["Consertos Elétricos", "Consertos Mecânicos", "Contabilidade", "Encontrar", "Escutar", "Navegação", "Pilotar (Aeronaves)"],
        skillChoices: [
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Bartender",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "8–25",
        suggestedSkills: ["Contabilidade", "Encontrar", "Escutar", "Lutar (Briga)", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Bibliotecário",
        skillPoints: "EDU × 4",
        creditRating: "9–35",
        suggestedSkills: ["Contabilidade", "Língua (Nativa)", "Língua (Outra)", "Usar Bibliotecas"],
        skillChoices: [
            { count: 4, options: [], description: "4 outras perícias quaisquer (especialidades ou áreas de leitura)" }
        ]
    },
    {
        name: "Bombeiro",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–30",
        suggestedSkills: ["Arremessar", "Consertos Mecânicos", "Dirigir Automóveis", "Escalar", "Esquivar", "Operar Maquinário Pesado", "Primeiros Socorros", "Saltar"]
    },
    {
        name: "Caçador de Grandes Presas",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "20–50",
        suggestedSkills: ["Furtividade", "Mundo Natural", "Navegação", "Rastrear"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: ["Ciência (Biologia)", "Ciência (Botânica)"], description: "Ciência (Biologia) ou Ciência (Botânica)" },
            { count: 1, options: ["Encontrar", "Escutar"], description: "Encontrar ou Escutar" },
            { count: 1, options: ["Língua (Outra)", "Sobrevivência"], description: "Língua (Outra) ou Sobrevivência" }
        ]
    },
    {
        name: "Caçador de Recompensas",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–30",
        suggestedSkills: ["Direito", "Dirigir Automóveis", "Furtividade", "Psicologia", "Rastrear"],
        skillChoices: [
            { count: 1, options: ["Consertos Elétricos", "Consertos Mecânicos"], description: "Consertos Elétricos ou Consertos Mecânicos" },
            { count: 1, options: [...FIGHTING_OPTIONS, ...FIREARMS_OPTIONS], description: "1 especialização de Lutar ou Armas de Fogo" },
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ]
    },
    {
        name: "Capanga Contratado",
        skillPoints: "EDU × 2 + FOR × 2",
        creditRating: "5–30",
        suggestedSkills: ["Dirigir Automóveis", "Encontrar", "Escutar", "Furtividade", "Intimidação", "Psicologia"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: FIGHTING_OPTIONS, description: "1 especialização de Lutar" }
        ],
        era: "pulp"
    },
    {
        name: "Cavalheiro/Dama",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "40–90",
        suggestedSkills: ["Armas de Fogo (Rifles/Espingardas)", "Arte e Ofício", "Cavalgar", "História", "Língua (Outra)", "Navegação"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" }
        ]
    },
    {
        name: "Chofer",
        skillPoints: "EDU × 2 + DES × 2",
        creditRating: "10–40",
        suggestedSkills: ["Consertos Mecânicos", "Dirigir Automóveis", "Encontrar", "Escutar", "Navegação"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Cientista",
        skillPoints: "EDU × 4",
        creditRating: "9–50",
        suggestedSkills: ["Encontrar", "Língua (Nativa)", "Língua (Outra)", "Usar Bibliotecas"],
        skillChoices: [
            { count: 3, options: SCIENCE_OPTIONS, description: "3 especializações de Ciência" },
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ]
    },
    {
        name: "Cirurgião Forense",
        skillPoints: "EDU × 4",
        creditRating: "40–60",
        suggestedSkills: ["Ciência (Biologia)", "Ciência (Ciência Forense)", "Ciência (Farmácia)", "Encontrar", "Língua (Outra: Latim)", "Medicina", "Persuasão", "Usar Bibliotecas"]
    },
    {
        name: "Clero, Membro do",
        skillPoints: "EDU × 4",
        creditRating: "9–60",
        suggestedSkills: ["Contabilidade", "Escutar", "História", "Língua (Outra)", "Psicologia", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Comissário Político (Politruk)",
        skillPoints: "EDU × 2 + (APA × 2 ou POD × 2)",
        creditRating: "25–60",
        suggestedSkills: ["Armas de Fogo (Pistolas)", "História", "Intimidação", "Língua (Nativa)", "Persuasão", "Psicologia"],
        skillChoices: [
            { count: 1, options: ["Cavalgar", "Sobrevivência"], description: "Cavalgar ou Sobrevivência" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ],
        isSoviet: true,
        description: "Oficial ideológico destacado pelo Partido para manter a moral, a disciplina e a ortodoxia política em pelotões do Exército Vermelho ou expedições científicas isoladas."
    },
    {
        name: "Contador",
        skillPoints: "EDU × 4",
        creditRating: "30–70",
        suggestedSkills: ["Contabilidade", "Direito", "Encontrar", "Escutar", "Persuasão", "Usar Bibliotecas"],
        skillChoices: [
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Correspondente Estrangeiro",
        skillPoints: "EDU × 4",
        creditRating: "10–40",
        suggestedSkills: ["Arte e Ofício (Escrita)", "Escutar", "História", "Língua (Nativa)", "Língua (Outra)", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" }
        ]
    },
    {
        name: "Cowboy/Cowgirl",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–20",
        suggestedSkills: ["Cavalgar", "Esquivar", "Mundo Natural", "Primeiros Socorros", "Rastrear", "Saltar"],
        skillChoices: [
            { count: 1, options: ["Arremessar", ...FIREARMS_OPTIONS, ...FIGHTING_OPTIONS], description: "Arremessar, Armas de Fogo ou Lutar" },
            { count: 1, options: ["Sobrevivência", "Treinar Animais"], description: "Sobrevivência ou Treinar Animais" }
        ]
    },
    {
        name: "Criminoso - Arrombador",
        skillPoints: "EDU × 2 + DES × 2",
        creditRating: "5–40",
        suggestedSkills: ["Avaliação", "Chaveiro", "Encontrar", "Escalar", "Escutar", "Furtividade", "Prestidigitação"],
        skillChoices: [
            { count: 1, options: ["Consertos Elétricos", "Consertos Mecânicos"], description: "Consertos Elétricos ou Consertos Mecânicos" }
        ]
    },
    {
        name: "Criminoso - Assaltante de Banco",
        skillPoints: "EDU × 2 + (FOR × 2 ou DES × 2)",
        creditRating: "5–75",
        suggestedSkills: ["Chaveiro", "Dirigir Automóveis", "Intimidação", "Operar Maquinário Pesado"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: FIGHTING_OPTIONS, description: "1 especialização de Lutar" },
            { count: 1, options: ["Consertos Elétricos", "Consertos Mecânicos"], description: "Consertos Elétricos ou Consertos Mecânicos" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Criminoso - Assassino",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "30–60",
        suggestedSkills: ["Chaveiro", "Consertos Elétricos", "Consertos Mecânicos", "Disfarce", "Furtividade", "Psicologia"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: FIGHTING_OPTIONS, description: "1 especialização de Lutar" }
        ]
    },
    {
        name: "Criminoso - Falsificador",
        skillPoints: "EDU × 4",
        creditRating: "20–60",
        suggestedSkills: ["Avaliação", "Contabilidade", "Encontrar", "Falsificação", "História", "Prestidigitação", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Criminoso - Golpista",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "10–65",
        suggestedSkills: ["Arte e Ofício (Atuação)", "Avaliação", "Escutar", "Prestidigitação", "Psicologia"],
        skillChoices: [
            { count: 1, options: ["Direito", "Língua (Outra)"], description: "Direito ou Língua (Outra)" },
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" }
        ]
    },
    {
        name: "Curador de Museu",
        skillPoints: "EDU × 4",
        creditRating: "20–40",
        suggestedSkills: ["Arqueologia", "Avaliação", "Contabilidade", "Encontrar", "História", "Língua (Outra)", "Ocultismo", "Usar Bibliotecas"]
    },
    {
        name: "Dama do Crime",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "10–80",
        suggestedSkills: ["Arte e Ofício (Atuação)", "Dirigir Automóveis", "Disfarce", "Escutar", "Furtividade"],
        skillChoices: [
            { count: 1, options: ["Armas de Fogo (Pistolas)", "Lutar (Briga)"], description: "Armas de Fogo (Pistolas) ou Lutar (Briga)" },
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" }
        ],
        era: "pulp"
    },
    {
        name: "Designer",
        skillPoints: "EDU × 4",
        creditRating: "10–40",
        suggestedSkills: ["Arte e Ofício", "Consertos Mecânicos", "Contabilidade", "Encontrar", "Fotografia", "Psicologia", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Detetive de Agência",
        skillPoints: "EDU × 2 + (FOR × 2 ou DES × 2)",
        creditRating: "20–45",
        suggestedSkills: ["Direito", "Furtividade", "Lutar (Briga)", "Psicologia", "Rastrear", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ]
    },
    {
        name: "Detetive Particular",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–30",
        suggestedSkills: ["Direito", "Disfarce", "Encontrar", "Fotografia", "Psicologia", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Diletante",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "50–99",
        suggestedSkills: ["Arte e Ofício", "Cavalgar", "Língua (Outra)"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 3, options: [], description: "3 outras perícias quaisquer" }
        ]
    },
    {
        name: "Dublê",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "10–50",
        suggestedSkills: ["Escalar", "Esquivar", "Lutar (Briga)", "Natação", "Primeiros Socorros", "Saltar"],
        skillChoices: [
            { count: 1, options: ["Consertos Elétricos", "Consertos Mecânicos"], description: "Consertos Elétricos ou Consertos Mecânicos" },
            { count: 1, options: ["Cavalgar", "Dirigir Automóveis", "Mergulho", "Pilotar"], description: "Cavalgar, Dirigir Automóveis, Mergulho ou Pilotar" }
        ]
    },
    {
        name: "Editor",
        skillPoints: "EDU × 4",
        creditRating: "10–30",
        suggestedSkills: ["Contabilidade", "Encontrar", "História", "Língua (Nativa)", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Empregado de Escritório",
        skillPoints: "EDU × 4",
        creditRating: "9–30",
        suggestedSkills: ["Contabilidade", "Direito", "Escutar", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 1, options: ["Língua (Nativa)", "Língua (Outra)"], description: "Língua (Nativa) ou Língua (Outra)" },
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Enfermeiro",
        skillPoints: "EDU × 4",
        creditRating: "9–30",
        suggestedSkills: ["Ciência (Biologia)", "Ciência (Química)", "Encontrar", "Escutar", "Medicina", "Primeiros Socorros", "Psicologia"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ]
    },
    {
        name: "Engenheiro",
        skillPoints: "EDU × 4",
        creditRating: "30–60",
        suggestedSkills: ["Arte e Ofício (Desenho Técnico)", "Ciência (Engenharia)", "Ciência (Física)", "Consertos Elétricos", "Consertos Mecânicos", "Operar Maquinário Pesado", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Escritor",
        skillPoints: "EDU × 4",
        creditRating: "9–30",
        suggestedSkills: ["Arte e Ofício (Literatura)", "História", "Língua (Nativa)", "Língua (Outra)", "Psicologia", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: ["Mundo Natural", "Ocultismo"], description: "Mundo Natural ou Ocultismo" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Espião",
        skillPoints: "EDU × 2 + (APA × 2 ou DES × 2)",
        creditRating: "20–60",
        suggestedSkills: ["Escutar", "Furtividade", "Língua (Outra)", "Prestidigitação", "Psicologia"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: ["Arte e Ofício (Atuação)", "Disfarce"], description: "Arte e Ofício (Atuação) ou Disfarce" },
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ]
    },
    {
        name: "Estrela de Cinema",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "20–90",
        suggestedSkills: ["Arte e Ofício (Atuação)", "Dirigir Automóveis", "Disfarce", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Estudante/Estagiário",
        skillPoints: "EDU × 4",
        creditRating: "5–10",
        suggestedSkills: ["Escutar", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: ["Língua (Nativa)", "Língua (Outra)"], description: "Língua (Nativa) ou Língua (Outra)" },
            { count: 5, options: [], description: "5 outras perícias quaisquer (3 campos de estudo + 2 pessoais)" }
        ]
    },
    {
        name: "Explorador",
        skillPoints: "EDU × 2 + (APA × 2 ou DES × 2 ou FOR × 2)",
        creditRating: "55–80",
        suggestedSkills: ["Escalar", "História", "Mundo Natural", "Natação", "Navegação", "Saltar", "Sobrevivência"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" }
        ],
        era: "classic"
    },
    {
        name: "Fanático",
        skillPoints: "EDU × 2 + (APA × 2 ou POD × 2)",
        creditRating: "0–30",
        suggestedSkills: ["Furtividade", "História", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 3, options: [], description: "3 outras perícias quaisquer" }
        ]
    },
    {
        name: "Farmacêutico",
        skillPoints: "EDU × 4",
        creditRating: "35–75",
        suggestedSkills: ["Ciência (Farmácia)", "Ciência (Química)", "Contabilidade", "Língua (Outra: Latim)", "Primeiros Socorros", "Psicologia", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ]
    },
    {
        name: "Fotógrafo",
        skillPoints: "EDU × 4",
        creditRating: "9–30",
        suggestedSkills: ["Ciência (Química)", "Encontrar", "Fotografia", "Furtividade", "Psicologia"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Gangster - Chefão",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "60–95",
        suggestedSkills: ["Direito", "Encontrar", "Escutar", "Psicologia"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: FIGHTING_OPTIONS, description: "1 especialização de Lutar" },
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" }
        ]
    },
    {
        name: "Gangster - Subalterno",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–20",
        suggestedSkills: ["Dirigir Automóveis", "Psicologia"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: FIGHTING_OPTIONS, description: "1 especialização de Lutar" },
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Garçonete/Garçom",
        skillPoints: "EDU × 2 + (APA × 2 ou DES × 2)",
        creditRating: "9–20",
        suggestedSkills: ["Arte e Ofício", "Contabilidade", "Escutar", "Esquivar", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Garimpeiro",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–30",
        suggestedSkills: ["Ciência (Geologia)", "Consertos Mecânicos", "Encontrar", "Escalar", "História", "Navegação", "Primeiros Socorros"],
        skillChoices: [
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Gerente",
        skillPoints: "EDU × 4",
        creditRating: "40–90",
        suggestedSkills: ["Contabilidade", "Direito", "Língua (Outra)", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Guarda Florestal",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "20–40",
        suggestedSkills: ["Encontrar", "Escutar", "Mundo Natural", "Navegação", "Primeiros Socorros", "Rastrear"],
        skillChoices: [
            { count: 1, options: ["Armas de Fogo (Pistolas)", "Armas de Fogo (Rifles/Espingardas)"], description: "Armas de Fogo (Pistolas ou Rifles/Espingardas)" },
            { count: 1, options: ["Cavalgar", "Dirigir Automóveis", "Natação"], description: "Cavalgar, Dirigir Automóveis ou Natação" }
        ],
        era: "pulp"
    },
    {
        name: "Jornalista Investigativo",
        skillPoints: "EDU × 4",
        creditRating: "9–30",
        suggestedSkills: ["História", "Língua (Nativa)", "Psicologia", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: ["Arte e Ofício", "Fotografia"], description: "Arte e Ofício ou Fotografia" },
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Juiz",
        skillPoints: "EDU × 4",
        creditRating: "60–90",
        suggestedSkills: ["Direito", "Escutar", "História", "Intimidação", "Língua (Nativa)", "Persuasão", "Psicologia", "Usar Bibliotecas"]
    },
    {
        name: "Jurista",
        skillPoints: "EDU × 4",
        creditRating: "30–80",
        suggestedSkills: ["Contabilidade", "Direito", "Psicologia", "Usar Bibliotecas"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Lenhador",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–20",
        suggestedSkills: ["Arremessar", "Consertos Mecânicos", "Escalar", "Esquivar", "Lutar (Machados)", "Primeiros Socorros", "Saltar"],
        skillChoices: [
            { count: 1, options: ["Ciência (Biologia)", "Ciência (Botânica)", "Mundo Natural"], description: "Ciência (Biologia ou Botânica) ou Mundo Natural" }
        ]
    },
    {
        name: "Líder de Culto",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "30–60",
        suggestedSkills: ["Contabilidade", "Encontrar", "Ocultismo", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Livreiro",
        skillPoints: "EDU × 4",
        creditRating: "20–40",
        suggestedSkills: ["Avaliação", "Contabilidade", "Dirigir Automóveis", "História", "Língua (Nativa)", "Língua (Outra)", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ]
    },
    {
        name: "Lojista",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "20–40",
        suggestedSkills: ["Consertos Elétricos", "Consertos Mecânicos", "Contabilidade", "Encontrar", "Escutar", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" }
        ]
    },
    {
        name: "Marinheiro Mercante",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–30",
        suggestedSkills: ["Consertos Mecânicos", "Encontrar", "Mundo Natural", "Natação", "Navegação", "Pilotar (Barcos)", "Primeiros Socorros"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ]
    },
    {
        name: "Marinheiro Naval",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–30",
        suggestedSkills: ["Natação", "Navegação", "Pilotar (Barcos)", "Primeiros Socorros", "Sobrevivência (Mar)"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: FIGHTING_OPTIONS, description: "1 especialização de Lutar" },
            { count: 1, options: ["Consertos Elétricos", "Consertos Mecânicos"], description: "Consertos Elétricos ou Consertos Mecânicos" }
        ]
    },
    {
        name: "Mecânico",
        skillPoints: "EDU × 4",
        creditRating: "20–40",
        suggestedSkills: ["Arte e Ofício", "Consertos Elétricos", "Consertos Mecânicos", "Dirigir Automóveis", "Escalar", "Operar Maquinário Pesado"],
        skillChoices: [
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Médico",
        skillPoints: "EDU × 4",
        creditRating: "30–80",
        suggestedSkills: ["Ciência (Biologia)", "Ciência (Farmácia)", "Língua (Outra: Latim)", "Medicina", "Primeiros Socorros", "Psicologia"],
        skillChoices: [
            { count: 2, options: [], description: "2 outras perícias quaisquer (especialidades acadêmicas ou pessoais)" }
        ],
        era: "classic"
    },
    {
        name: "Mergulhador",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–30",
        suggestedSkills: ["Ciência (Biologia)", "Consertos Mecânicos", "Encontrar", "Mergulho", "Natação", "Pilotar (Barcos)", "Primeiros Socorros"],
        skillChoices: [
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Mineiro",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–30",
        suggestedSkills: ["Ciência (Geologia)", "Consertos Mecânicos", "Encontrar", "Escalar", "Furtividade", "Operar Maquinário Pesado", "Saltar"],
        skillChoices: [
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Missionário",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "0–30",
        suggestedSkills: ["Arte e Ofício", "Consertos Mecânicos", "Medicina", "Mundo Natural", "Primeiros Socorros"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Mordomo",
        skillPoints: "EDU × 4",
        creditRating: "30–60",
        suggestedSkills: ["Arte e Ofício", "Encontrar", "Escutar", "Primeiros Socorros", "Psicologia"],
        skillChoices: [
            { count: 1, options: ["Avaliação", "Contabilidade"], description: "Avaliação ou Contabilidade" },
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Motorista",
        skillPoints: "EDU × 2 + DES × 2",
        creditRating: "9–20",
        suggestedSkills: ["Consertos Mecânicos", "Contabilidade", "Dirigir Automóveis", "Escutar", "Navegação", "Psicologia"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Músico",
        skillPoints: "EDU × 2 + (APA × 2 ou DES × 2)",
        creditRating: "9–30",
        suggestedSkills: ["Arte e Ofício (Instrumento)", "Escutar", "Psicologia"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 4, options: [], description: "4 outras perícias quaisquer" }
        ]
    },
    {
        name: "Negociador de Antiguidades",
        skillPoints: "EDU × 4",
        creditRating: "30–50",
        suggestedSkills: ["Avaliação", "Contabilidade", "Dirigir Automóveis", "História", "Navegação", "Usar Bibliotecas"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" }
        ]
    },
    {
        name: "Ocultista",
        skillPoints: "EDU × 4",
        creditRating: "9–65",
        suggestedSkills: ["Antropologia", "Ciência (Astronomia)", "História", "Língua (Outra)", "Ocultismo", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Oficial de Polícia",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "20–50",
        suggestedSkills: ["Direito", "Encontrar", "Escutar", "Psicologia"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 1, options: ["Arte e Ofício (Atuação)", "Disfarce"], description: "Arte e Ofício (Atuação) ou Disfarce" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Oficial Militar",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "20–70",
        suggestedSkills: ["Contabilidade", "Navegação", "Primeiros Socorros", "Psicologia"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Oficial Uniformizado",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–30",
        suggestedSkills: ["Direito", "Encontrar", "Lutar (Briga)", "Primeiros Socorros", "Psicologia"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 1, options: ["Cavalgar", "Dirigir Automóveis"], description: "Cavalgar ou Dirigir Automóveis" }
        ]
    },
    {
        name: "Operário Não Qualificado",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "5–10",
        suggestedSkills: ["Arremessar", "Consertos Elétricos", "Consertos Mecânicos", "Dirigir Automóveis", "Operar Maquinário Pesado", "Primeiros Socorros"],
        skillChoices: [
            { count: 1, options: FIGHTING_OPTIONS, description: "1 especialização de Lutar" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Operativo da Segurança do Estado (Chekista)",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "20–50",
        suggestedSkills: ["Armas de Fogo (Pistolas)", "Direito", "Encontrar", "Escutar", "Furtividade", "Lutar (Briga)", "Psicologia"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ],
        isSoviet: true,
        description: "Agente de campo da Diretoria Principal de Segurança do Estado (GUGB/NKVD), encarregado de contrainteligência, vigilância noturna, prisões furtivas e caça a sabotadores ou seitas clandestinas."
    },
    {
        name: "Parapsicólogo",
        skillPoints: "EDU × 4",
        creditRating: "9–30",
        suggestedSkills: ["Antropologia", "Fotografia", "História", "Língua (Outra)", "Ocultismo", "Psicologia", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Pesquisador",
        skillPoints: "EDU × 4",
        creditRating: "9–40",
        suggestedSkills: ["Encontrar", "História", "Língua (Outra)", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" },
            { count: 3, options: [], description: "3 campos de estudo (outras perícias à escolha)" }
        ]
    },
    {
        name: "Piloto",
        skillPoints: "EDU × 2 + DES × 2",
        creditRating: "20–70",
        suggestedSkills: ["Ciência (Astronomia)", "Consertos Elétricos", "Consertos Mecânicos", "Navegação", "Operar Maquinário Pesado", "Pilotar (Aeronaves)"],
        skillChoices: [
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Político Eleito",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "50–90",
        suggestedSkills: ["Charme", "Escutar", "História", "Intimidação", "Lábia", "Língua (Nativa)", "Persuasão", "Psicologia"]
    },
    {
        name: "Professor",
        skillPoints: "EDU × 4",
        creditRating: "20–70",
        suggestedSkills: ["Língua (Nativa)", "Língua (Outra)", "Psicologia", "Usar Bibliotecas"],
        skillChoices: [
            { count: 4, options: [], description: "4 outras perícias quaisquer (especialidades acadêmicas ou pessoais)" }
        ],
        era: "classic"
    },
    {
        name: "Prostituta",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "5–50",
        suggestedSkills: ["Arte e Ofício", "Esquivar", "Furtividade", "Prestidigitação", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Psicólogo",
        skillPoints: "EDU × 4",
        creditRating: "10–60",
        suggestedSkills: ["Contabilidade", "Escutar", "Persuasão", "Psicanálise", "Psicologia", "Usar Bibliotecas"],
        skillChoices: [
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Psiquiatra",
        skillPoints: "EDU × 4",
        creditRating: "30–80",
        suggestedSkills: ["Ciência (Biologia)", "Ciência (Química)", "Escutar", "Língua (Outra)", "Medicina", "Persuasão", "Psicanálise", "Psicologia"]
    },
    {
        name: "Pugilista",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–60",
        suggestedSkills: ["Encontrar", "Esquivar", "Intimidação", "Lutar (Briga)", "Psicologia", "Saltar"],
        skillChoices: [
            { count: 2, options: [], description: "2 outras perícias quaisquer" }
        ]
    },
    {
        name: "Repórter",
        skillPoints: "EDU × 4",
        creditRating: "9–30",
        suggestedSkills: ["Arte e Ofício (Atuação)", "Encontrar", "Escutar", "Furtividade", "História", "Língua (Nativa)", "Psicologia"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ]
    },
    {
        name: "Secretário",
        skillPoints: "EDU × 4",
        creditRating: "9–30",
        suggestedSkills: ["Arte e Ofício (Datilografia/Taquigrafia)", "Contabilidade", "Língua (Nativa)", "Psicologia", "Usar Bibliotecas"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Sindicalista",
        skillPoints: "EDU × 2 + (FOR × 2 ou APA × 2)",
        creditRating: "5–30",
        suggestedSkills: ["Contabilidade", "Direito", "Escutar", "Lutar (Briga)", "Operar Maquinário Pesado", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" }
        ]
    },
    {
        name: "Sobrevivencialista",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "5–30",
        suggestedSkills: ["Encontrar", "Escutar", "Mundo Natural", "Navegação", "Primeiros Socorros", "Rastrear", "Sobrevivência"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" }
        ]
    },
    {
        name: "Soldado",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "9–30",
        suggestedSkills: ["Esquivar", "Furtividade", "Sobrevivência"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: FIGHTING_OPTIONS, description: "1 especialização de Lutar" },
            { count: 1, options: ["Escalar", "Natação"], description: "Escalar ou Natação" },
            { count: 2, options: ["Consertos Mecânicos", "Língua (Outra)", "Primeiros Socorros"], description: "2 entre: Consertos Mecânicos, Língua (Outra) ou Primeiros Socorros" }
        ]
    },
    {
        name: "Taxista",
        skillPoints: "EDU × 2 + DES × 2",
        creditRating: "9–30",
        suggestedSkills: ["Consertos Elétricos", "Consertos Mecânicos", "Contabilidade", "Dirigir Automóveis", "Encontrar", "Lábia", "Navegação"],
        skillChoices: [
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Técnico de Higienização",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "6–15",
        suggestedSkills: ["Consertos Elétricos", "Consertos Mecânicos", "Escutar", "Furtividade", "Lutar (Briga)", "Primeiros Socorros", "Psicologia"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ]
    },
    {
        name: "Trabalhador Itinerante",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "0–10",
        suggestedSkills: ["Arte e Ofício", "Escutar", "Furtividade", "Lutar (Briga)", "Mundo Natural", "Navegação"],
        skillChoices: [
            { count: 1, options: ["Consertos Elétricos", "Consertos Mecânicos"], description: "Consertos Elétricos ou Consertos Mecânicos" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ],
        era: "pulp"
    },
    {
        name: "Tratador de Zoológico",
        skillPoints: "EDU × 4",
        creditRating: "20–40",
        suggestedSkills: ["Ciência (Farmácia)", "Ciência (Zoologia)", "Contabilidade", "Esquivar", "Medicina", "Mundo Natural", "Primeiros Socorros", "Treinar Animais"]
    },
    {
        name: "Treinador de Animais",
        skillPoints: "EDU × 2 + (APA × 2 ou FOR × 2)",
        creditRating: "9–30",
        suggestedSkills: ["Ciência (Zoologia)", "Escutar", "Furtividade", "Mundo Natural", "Rastrear", "Saltar", "Treinar Animais"],
        skillChoices: [
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Tribal",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "0–15",
        suggestedSkills: ["Encontrar", "Escalar", "Escutar", "Mundo Natural", "Natação", "Ocultismo", "Sobrevivência"],
        skillChoices: [
            { count: 1, options: ["Arremessar", ...FIGHTING_OPTIONS], description: "Arremessar ou 1 especialização de Lutar" }
        ]
    },
    {
        name: "Vagabundo",
        skillPoints: "EDU × 2 + (APA × 2 ou DES × 2)",
        creditRating: "0–5",
        suggestedSkills: ["Arte e Ofício", "Escalar", "Escutar", "Furtividade", "Navegação", "Saltar"],
        skillChoices: [
            { count: 1, options: ["Chaveiro", "Prestidigitação"], description: "Chaveiro ou Prestidigitação" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    },
    {
        name: "Vendedor",
        skillPoints: "EDU × 2 + APA × 2",
        creditRating: "9–40",
        suggestedSkills: ["Contabilidade", "Dirigir Automóveis", "Escutar", "Psicologia"],
        skillChoices: [
            { count: 2, options: INTERPERSONAL_OPTIONS, description: "2 perícias interpessoais" },
            { count: 1, options: ["Furtividade", "Prestidigitação"], description: "Furtividade ou Prestidigitação" },
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ]
    }
];

// Função para filtrar ocupações por nome (coloca as especiais da campanha soviética no topo)
export function searchOccupations(query: string): Occupation[] {
    const filtered = !query
        ? occupations
        : (() => {
            const lowerQuery = query.toLowerCase();
            const isSearchingSovietKeywords = ['nkvd', 'gru', 'urss', 'soviet', 'soviét', 'campanha', 'partido', 'kgb', 'ogpu', 'cheka'].some(k => lowerQuery.includes(k));
            return occupations.filter(occ =>
                occ.name.toLowerCase().includes(lowerQuery) ||
                (occ.description && occ.description.toLowerCase().includes(lowerQuery)) ||
                (isSearchingSovietKeywords && occ.isSoviet)
            );
        })();

    return [...filtered].sort((a, b) => {
        if (Boolean(a.isSoviet) !== Boolean(b.isSoviet)) {
            return a.isSoviet ? -1 : 1;
        }
        return a.name.localeCompare(b.name, 'pt-BR');
    });
}

// Função para obter ocupação por nome exato
export function getOccupationByName(name: string): Occupation | undefined {
    return occupations.find(occ => occ.name === name);
}
