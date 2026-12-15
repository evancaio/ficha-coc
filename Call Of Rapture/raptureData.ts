// Catálogo completo do sistema CALL OF RAPTURE (BioShock Pulp · 1958–1959)
import type { Archetype, PulpTalent, Weapon, InventoryItem } from '@/types/character';
import { type SkillDefinition, skills as baseClassicSkills, getSkillBaseValue as getBaseClassicValue } from '@/data/skills';
import { type Occupation, occupations as baseOccupations, INTERPERSONAL_OPTIONS, FIREARMS_OPTIONS, FIGHTING_OPTIONS, SCIENCE_OPTIONS } from '@/data/occupations';

// 1. Perícias ajustadas para Rapture (1958)
export const raptureExtraSkills: SkillDefinition[] = [
    { name: "Splicing", baseValue: "quinto do POD", category: "Técnicas" },
    { name: "Pilotar (Batisfera)", baseValue: 1, category: "Físicas" },
    { name: "Ciência (Genética / Bioquímica)", baseValue: 1, category: "Conhecimento" },
    { name: "Eletrônica", baseValue: 1, category: "Técnicas" },
    { name: "Barganha", baseValue: 5, category: "Interpessoal" }
];

export const raptureSkills: SkillDefinition[] = [
    ...baseClassicSkills.filter(s => s.name !== 'Mythos de Cthulhu'),
    ...raptureExtraSkills
].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

export function getRaptureSkillBaseValue(skillName: string, characteristics?: any): number {
    if (skillName === "Splicing") {
        return characteristics ? Math.floor((characteristics.POW || 0) / 5) : 0;
    }
    const extra = raptureExtraSkills.find(s => s.name === skillName);
    if (extra && typeof extra.baseValue === 'number') return extra.baseValue;
    return getBaseClassicValue(skillName, characteristics);
}

// 2. Ocupações exclusivas de Rapture (Dezembro de 1958) + Ocupações Clássicas compatíveis
export const raptureExclusiveOccupations: Occupation[] = [
    {
        name: "Agente da Ryan Security",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "20–50",
        suggestedSkills: ["Armas de Fogo (Pistolas)", "Direito", "Eletrônica", "Encontrar", "Esquivar", "Intimidação", "Lutar (Briga)"],
        skillChoices: [
            { count: 1, options: ["Armas de Fogo (Rifles/Espingardas)", "Armas de Fogo (Submetralhadoras)", "Primeiros Socorros"], description: "Rifles/Espingardas, Submetralhadoras ou Primeiros Socorros" }
        ],
        description: "Patrulheiro armado de Andrew Ryan encarregado de conter contrabandistas de ADAM, monitorar câmeras automatizadas e aplicar o toque de recolher pré-Réveillon."
    },
    {
        name: "Artista de Fort Frolic",
        skillPoints: "EDU × 2 + (APA × 2 ou POD × 2)",
        creditRating: "15–75",
        suggestedSkills: ["Arte e Ofício", "Charme", "Disfarce", "Esquivar", "Furtividade", "Lábia", "Psicologia"],
        skillChoices: [
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ],
        description: "Músico, ator ou escultor apadrinhado (ou aterrorizado) pelo círculo excêntrico de Sander Cohen nos teatros iluminados por néon de Fort Frolic."
    },
    {
        name: "Biólogo de Arcadia",
        skillPoints: "EDU × 4",
        creditRating: "25–60",
        suggestedSkills: ["Ciência (Biologia)", "Ciência (Botânica)", "Ciência (Genética / Bioquímica)", "Ciência (Química)", "Encontrar", "Mundo Natural", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ],
        description: "Cientista responsável pelas florestas artificiais que geram o oxigênio de Rapture e pela síntese de compostos botânicos para Tônicos."
    },
    {
        name: "Cirurgião do Medical Pavilion",
        skillPoints: "EDU × 4",
        creditRating: "35–80",
        suggestedSkills: ["Ciência (Biologia)", "Ciência (Farmácia)", "Ciência (Genética / Bioquímica)", "Medicina", "Persuasão", "Primeiros Socorros", "Psicologia"],
        skillChoices: [
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ],
        description: "Cirurgião estético ou médico emergencista que testemunhou a obsessão do Dr. Steinman pela 'simetria perfeita' viabilizada pelo ADAM."
    },
    {
        name: "Contrabandista de Neptune's Bounty",
        skillPoints: "EDU × 2 + (DES × 2 ou APA × 2)",
        creditRating: "10–55",
        suggestedSkills: ["Barganha", "Encontrar", "Furtividade", "Lábia", "Natação", "Pilotar (Batisfera)"],
        skillChoices: [
            { count: 1, options: FIREARMS_OPTIONS, description: "1 especialização de Armas de Fogo" },
            { count: 1, options: ["Chaveiro", "Consertos Mecânicos", "Lutar (Briga)"], description: "Chaveiro, Consertos Mecânicos ou Lutar (Briga)" }
        ],
        description: "Operador das docas pesqueiras que trafica itens proibidos da superfície — Bíblias, cigarros, carne bovina, armas e frascos ilegais de ADAM."
    },
    {
        name: "Engenheiro Geotérmico de Hephaestus",
        skillPoints: "EDU × 4",
        creditRating: "20–55",
        suggestedSkills: ["Ciência (Engenharia)", "Ciência (Física)", "Consertos Elétricos", "Consertos Mecânicos", "Demolições", "Eletrônica", "Operar Maquinário Pesado"],
        skillChoices: [
            { count: 1, options: [], description: "1 outra perícia qualquer" }
        ],
        description: "Técnico que mantém as turbinas vulcânicas, comportas de pressão abissal e sistemas de segurança que impedem o Atlântico de esmagar a cidade."
    },
    {
        name: "Geneticista da Fontaine Futuristics",
        skillPoints: "EDU × 4",
        creditRating: "30–75",
        suggestedSkills: ["Ciência (Biologia)", "Ciência (Farmácia)", "Ciência (Genética / Bioquímica)", "Ciência (Química)", "Eletrônica", "Medicina", "Usar Bibliotecas"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ],
        description: "Pesquisador de ponta que desenvolveu Plasmids comerciais, Tônicos e Gene Banks antes da estatização forçada por Andrew Ryan."
    },
    {
        name: "Investigador Privado de Rapture",
        skillPoints: "EDU × 2 + (DES × 2 ou FOR × 2)",
        creditRating: "15–45",
        suggestedSkills: ["Armas de Fogo (Pistolas)", "Direito", "Disfarce", "Encontrar", "Fotografia", "Furtividade", "Psicologia"],
        skillChoices: [
            { count: 1, options: INTERPERSONAL_OPTIONS, description: "1 perícia interpessoal" }
        ],
        description: "Detetive particular contratado por magnatas de Olympus Heights ou famílias desesperadas de Apollo Square para rastrear desaparecidos."
    },
    {
        name: "Operador de Batisfera (Atlantic Express)",
        skillPoints: "EDU × 2 + DES × 2",
        creditRating: "12–35",
        suggestedSkills: ["Consertos Elétricos", "Consertos Mecânicos", "Eletrônica", "Encontrar", "Mergulho", "Navegação", "Pilotar (Batisfera)"],
        skillChoices: [
            { count: 1, options: ["Armas de Fogo (Pistolas)", "Lutar (Briga)", "Primeiros Socorros"], description: "Pistolas, Lutar (Briga) ou Primeiros Socorros" }
        ],
        description: "Piloto dos terminais pressurizados de transporte submarino que conhece todos os túneis alagados, docas secretas e rotas entre distritos."
    }
];

export const raptureOccupations: Occupation[] = [
    ...raptureExclusiveOccupations,
    ...baseOccupations.filter(o => !o.isSoviet)
];

// 3. Arquétipos Pulp de Rapture (+100 pontos de perícia)
export const raptureArchetypes: Archetype[] = [
    {
        id: 'detetive-rapture',
        name: 'Detetive / Investigador de Rapture',
        description: 'Olhos atentos nos corredores de mármore molhado e becos iluminados por néon. Especialista em desvendar conspirações entre Ryan e Atlas.',
        coreCharacteristic: ['INT', 'DES'],
        skills: [
            'Direito',
            'Esquivar',
            'Armas de Fogo (Pistolas)',
            'Intimidação',
            'Psicologia',
            'Encontrar',
            'Furtividade'
        ],
        suggestedOccupations: ['Investigador Privado de Rapture', 'Agente da Ryan Security', 'Detetive Particular', 'Jornalista Investigativo'],
        suggestedTalents: ['Mente de Aço', 'Saque Rápido']
    },
    {
        id: 'engenheiro-hephaestus',
        name: 'Engenheiro de Hephaestus',
        description: 'Mestre das válvulas de pressão, circuitos valvulados e segurança automatizada. Onde outros veem uma torreta letal, você vê um aliado reprogramável.',
        coreCharacteristic: ['INT', 'EDU'],
        skills: [
            'Eletrônica',
            'Operar Maquinário Pesado',
            'Consertos Elétricos',
            'Consertos Mecânicos',
            'Ciência (Engenharia)',
            'Ciência (Física)',
            'Ciência (Química)',
            'Demolições'
        ],
        suggestedOccupations: ['Engenheiro Geotérmico de Hephaestus', 'Operador de Batisfera (Atlantic Express)', 'Engenheiro', 'Mecânico'],
        suggestedTalents: ['Mestre da Chave Inglesa', 'Reserva de EVE Ampliada']
    },
    {
        id: 'cientista-fontaine',
        name: 'Cientista de Fontaine Futuristics',
        description: 'Pioneiro da revolução genética do ADAM. Compreende a bioquímica das lesmas marinhas, a síntese de EVE e o preço oculto do Splicing.',
        coreCharacteristic: ['INT', 'EDU'],
        skills: [
            'Ciência (Biologia)',
            'Ciência (Genética / Bioquímica)',
            'Ciência (Química)',
            'Ciência (Farmácia)',
            'Medicina',
            'Primeiros Socorros',
            'Usar Bibliotecas',
            'Persuasão'
        ],
        suggestedOccupations: ['Geneticista da Fontaine Futuristics', 'Cirurgião do Medical Pavilion', 'Biólogo de Arcadia', 'Médico'],
        suggestedTalents: ['Tolerância ao ADAM', 'Reserva de EVE Ampliada']
    },
    {
        id: 'contrabandista-neptune',
        name: "Contrabandista de Neptune's Bounty",
        description: 'Sobrevivente escorregadio das docas submersas e do mercado negro. Se algo é proibido por Andrew Ryan, você sabe quem vende e por quanto.',
        coreCharacteristic: ['DES', 'APA'],
        skills: [
            'Pilotar (Batisfera)',
            'Natação',
            'Armas de Fogo (Pistolas)',
            'Armas de Fogo (Rifles/Espingardas)',
            'Armas de Fogo (Submetralhadoras)',
            'Furtividade',
            'Barganha',
            'Lábia',
            'Encontrar'
        ],
        suggestedOccupations: ["Contrabandista de Neptune's Bounty", 'Operador de Batisfera (Atlantic Express)', 'Criminoso - Arrombador'],
        suggestedTalents: ['Saque Rápido', 'Duro de Matar']
    },
    {
        id: 'seguranca-ryan',
        name: 'Segurança da Ryan Security',
        description: 'Linha de frente armada contra os primeiros surtos violentos de Splicers. Treinado para combate brutal em espaços pressurizados e estreitos.',
        coreCharacteristic: ['FOR', 'CON'],
        skills: [
            'Lutar (Briga)',
            'Armas de Fogo (Pistolas)',
            'Armas de Fogo (Rifles/Espingardas)',
            'Armas de Fogo (Submetralhadoras)',
            'Esquivar',
            'Intimidação',
            'Primeiros Socorros',
            'Encontrar'
        ],
        suggestedOccupations: ['Agente da Ryan Security', 'Guarda-Costas', 'Soldado', 'Oficial de Polícia'],
        suggestedTalents: ['Duro de Matar', 'Mestre da Chave Inglesa']
    },
    {
        id: 'artista-fort-frolic',
        name: 'Artista Decadente de Fort Frolic',
        description: ' Ícone glamouroso e perigoso dos salões Art Déco. Usa charme magnético, performance e reflexos rápidos para sobreviver à loucura da elite.',
        coreCharacteristic: ['APA', 'POD'],
        skills: [
            'Arte e Ofício',
            'Arte e Ofício (Atuação)',
            'Charme',
            'Lábia',
            'Psicologia',
            'Esquivar',
            'Furtividade'
        ],
        suggestedOccupations: ['Artista de Fort Frolic', 'Músico', 'Ator de Teatro', 'Diletante'],
        suggestedTalents: ['Tolerância ao ADAM', 'Mente de Aço']
    }
];

// 4. Talentos Pulp de Rapture (Capítulo 6: Combate/Sobrevivência + 3 Novos de Rapture)
export const raptureTalents: PulpTalent[] = [
    {
        id: 'tolerancia-adam',
        name: 'Tolerância ao ADAM',
        category: 'Genético',
        description: 'Reduz em 1 ponto a perda permanente de Sanidade Máxima ao comprar Plasmids/Tônicos (mín. 1) e concede +1 Dado de Bônus contra testes de abstinência e loucura por ADAM.'
    },
    {
        id: 'reserva-eve-ampliada',
        name: 'Reserva de EVE Ampliada',
        category: 'Genético',
        description: 'Sua reserva máxima de EVE aumenta permanentemente em +4 pontos.'
    },
    {
        id: 'mestre-chave-inglesa',
        name: 'Mestre da Chave Inglesa',
        category: 'Combate',
        description: '+1 Dado de Bônus e +1D4 de dano em ataques corpo a corpo com armas improvisadas ou contundentes (Chave Inglesa, Cano de Ferro, Bastão).'
    },
    {
        id: 'duro-de-matar',
        name: 'Duro de Matar (Hard Boiled)',
        category: 'Físico',
        description: 'Reduz em 2 pontos todo dano físico sofrido por ataques corpo a corpo ou balas.'
    },
    {
        id: 'mente-de-aco',
        name: 'Mente de Aço (Strong Willed)',
        category: 'Mental',
        description: 'Concede +1 Dado de Bônus em todos os testes de Sanidade diante dos horrores de Rapture.'
    },
    {
        id: 'saque-rapido',
        name: 'Saque Rápido (Quick Draw)',
        category: 'Combate',
        description: 'Pode sacar uma arma de fogo ou preparar/trocar um Plasmid ativo sem gastar ação no início do combate.'
    },
    {
        id: 'duas-armas',
        name: 'Duas Armas',
        category: 'Combate',
        description: 'Permite empunhar e atacar com duas armas leves (ou arma + Plasmid) reduzindo penalidades de ação múltipla conforme Pulp Cthulhu.'
    },
    {
        id: 'resiliente',
        name: 'Resiliente',
        category: 'Físico',
        description: 'Pode gastar 10 pontos de Sorte para evitar ou anular uma Lesão Grave em combate.'
    }
];

// 5. Catálogo de Plasmids (com Níveis 1, 2 e 3)
export interface PlasmidLevelDetail {
    level: 1 | 2 | 3;
    eveCost: number;
    adamCost: number; // custo para adquirir/aprimorar para este nível
    range: string;
    effect: string;
}

export interface PlasmidDefinition {
    id: string;
    name: string;
    ptName: string;
    tagline: string;
    color: string;
    iconType: 'bolt' | 'flame' | 'telekinesis' | 'ice' | 'swarm' | 'dummy' | 'rage';
    attackRoll: string;
    synergy: string;
    levels: PlasmidLevelDetail[];
}

export const rapturePlasmids: PlasmidDefinition[] = [
    {
        id: 'electro-bolt',
        name: 'Electro Bolt',
        ptName: 'Choque Elétrico',
        tagline: '"Um milhão de volts na ponta dos seus dedos!" — Ryan Industries',
        color: '#00e5ff',
        iconType: 'bolt',
        attackRoll: 'Splicing (Alvo Esquiva; CON resiste)',
        synergy: 'Alvos na água sofrem DANO DOBRADO e atordoam sem teste. Máquinas/Câmeras/Bots ficam desativados por 1D3 rodadas (Nív. 1) ou 1D4+1 rodadas (Nív. 2–3).',
        levels: [
            { level: 1, eveCost: 2, adamCost: 70, range: '15m', effect: '1D6 de dano + atordoado por 1 rodada (não age; CON para resistir).' },
            { level: 2, eveCost: 3, adamCost: 110, range: '25m', effect: '2D6 de dano + atordoado por 1 rodada (alvo tem 1 Dado de Penalidade na CON).' },
            { level: 3, eveCost: 4, adamCost: 160, range: '25m', effect: '2D6 de dano + arco salta para 1 alvo extra a até 3m, causando 1D6 de dano e atordoamento (CON).' }
        ]
    },
    {
        id: 'incinerate',
        name: 'Incinerate!',
        ptName: 'Incinerar',
        tagline: '"Acenda seu cigarro... ou incendeie seus problemas!"',
        color: '#ff6b2b',
        iconType: 'flame',
        attackRoll: 'Splicing (Esquiva nos Nív. 1–2)',
        synergy: 'Derrete gelo e explode barris de óleo/álcool (3D6 em área de 3m). No Nível 3 (área de 2m), não permite Esquiva parada.',
        levels: [
            { level: 1, eveCost: 2, adamCost: 70, range: '15m', effect: '1D6 imediato + pega fogo por até 3 rodadas (1D3/rodada; gasta 1 ação para apagar).' },
            { level: 2, eveCost: 3, adamCost: 110, range: '15m', effect: '2D6 imediato + fogo contínuo por até 3 rodadas (1D4/rodada).' },
            { level: 3, eveCost: 5, adamCost: 170, range: '15m (Área 2m)', effect: '2D6+2 em área (2m) + fogo contínuo por até 3 rodadas (1D6/rodada).' }
        ]
    },
    {
        id: 'telekinesis',
        name: 'Telekinesis',
        ptName: 'Telecinese',
        tagline: '"Por que levantar peso se sua mente faz o trabalho pesado?"',
        color: '#d946ef',
        iconType: 'telekinesis',
        attackRoll: 'Splicing (Alvo Esquiva; Nív. 3 POD vs FOR)',
        synergy: 'Manter objeto pesado custa +1 EVE/rodada. Permite capturar granadas no ar e devolvê-las.',
        levels: [
            { level: 1, eveCost: 2, adamCost: 75, range: '20m', effect: 'Move/arremessa até 30 kg (1D6 a 1D8 de dano). Captura granadas no ar.' },
            { level: 2, eveCost: 2, adamCost: 115, range: '20m', effect: 'Move/arremessa até 80 kg (2D6 de dano).' },
            { level: 3, eveCost: 2, adamCost: 165, range: '20m', effect: 'Move/arremessa até 150 kg e permite empurrar/puxar inimigos (POD vs FOR).' }
        ]
    },
    {
        id: 'winter-blast',
        name: 'Winter Blast',
        ptName: 'Rajada Invernal',
        tagline: '"Congele os ânimos mais exaltados instantaneamente!"',
        color: '#7dd3fc',
        iconType: 'ice',
        attackRoll: 'Splicing (Alvo Esquiva; FOR quebra gelo)',
        synergy: 'Se congelado (Nív. 2–3), o alvo pode gastar 1 ação e testar FOR para quebrar o gelo. Alvos congelados no Nív. 3 sofrem +1D6 de dano contundente (ex.: Chave Inglesa).',
        levels: [
            { level: 1, eveCost: 2, adamCost: 70, range: '15m', effect: '1D4 de dano + metade do MOV e 1 Dado de Penalidade por 2 rodadas.' },
            { level: 2, eveCost: 3, adamCost: 110, range: '15m', effect: '1D6 de dano + alvo fica Congelado (Imóvel) por 1 rodada.' },
            { level: 3, eveCost: 4, adamCost: 160, range: '15m', effect: '2D6 de dano + congelado por 2 rodadas (+1D6 dano contundente recebido).' }
        ]
    },
    {
        id: 'insect-swarm',
        name: 'Insect Swarm',
        ptName: 'Enxame de Insetos',
        tagline: '"Milhares de pequenas ajudantes leais nas suas veias!"',
        color: '#eab308',
        iconType: 'swarm',
        attackRoll: 'Splicing (Área; sem Esquiva)',
        synergy: 'Alvo pode gastar 1 ação para correr para fora da área ou testar CON para ignorar a distração por 1 rodada.',
        levels: [
            { level: 1, eveCost: 3, adamCost: 75, range: '20m', effect: '1D4/rodada por 2 rodadas + 1 Dado de Penalidade em todas as ações.' },
            { level: 2, eveCost: 4, adamCost: 120, range: '20m', effect: '1D6/rodada por 3 rodadas (divide entre até 2 alvos próximos).' },
            { level: 3, eveCost: 5, adamCost: 175, range: '20m', effect: '1D6+1/rodada por 3 rodadas; se o alvo morrer, migra para o próximo inimigo.' }
        ]
    },
    {
        id: 'target-dummy',
        name: 'Target Dummy',
        ptName: 'Isca Holográfica',
        tagline: '"Deixe que atirem no outro você!"',
        color: '#2dd4bf',
        iconType: 'dummy',
        attackRoll: 'Splicing (Resistido por INT do inimigo)',
        synergy: 'Inimigos, Câmeras e Bots priorizam a isca; percebem o truque com teste resistido de INT.',
        levels: [
            { level: 1, eveCost: 2, adamCost: 60, range: '15m', effect: 'Projeta ilusão sonora e visual por 3 rodadas.' },
            { level: 2, eveCost: 2, adamCost: 100, range: '15m', effect: 'Dura 5 rodadas.' },
            { level: 3, eveCost: 2, adamCost: 150, range: '20m', effect: 'Dura 5 rodadas em alcance estendido (20m).' }
        ]
    },
    {
        id: 'enrage',
        name: 'Enrage!',
        ptName: 'Fúria Cega',
        tagline: '"Transforme os amigos do seu inimigo no pior pesadelo dele!"',
        color: '#f43f5e',
        iconType: 'rage',
        attackRoll: 'Splicing (Resistido por POD do alvo)',
        synergy: 'No Nível 2, o alvo testa POD com 1 Dado de Penalidade. Devastador para fazer Splicers atacarem uns aos outros ou um Big Daddy.',
        levels: [
            { level: 1, eveCost: 2, adamCost: 65, range: '20m', effect: 'Alvo faz teste resistido de POD; se falhar, entra em fúria por 3 rodadas atacando o ser vivo mais próximo.' },
            { level: 2, eveCost: 2, adamCost: 105, range: '20m', effect: 'Alvo testa POD com 1 Dado de Penalidade; fúria dura 3 rodadas.' },
            { level: 3, eveCost: 3, adamCost: 155, range: '20m', effect: 'Afeta até 2 alvos próximos (POD com 1 Dado de Penalidade) por 3 rodadas.' }
        ]
    },
    {
        id: 'security-bullseye',
        name: 'Security Bullseye',
        ptName: 'Alvo de Segurança',
        tagline: '"Vire os olhos e metralhadoras da Ryan Security contra seus inimigos!"',
        color: '#e6c579',
        iconType: 'dummy',
        attackRoll: 'Splicing (Somático)',
        synergy: 'Funciona em silêncio total mesmo com Câmeras e Bots já em alerta.',
        levels: [
            { level: 1, eveCost: 1, adamCost: 60, range: '20m', effect: 'Marca um inimigo; por 1 rodada, todas as Câmeras, Bots e Torretas próximas atacam esse alvo.' }
        ]
    }
];

// 6. Catálogo de Tônicos Genéticos (Passivos, sem custo de EVE)
export interface TonicDefinition {
    id: string;
    name: string;
    category: 'Físico' | 'Engenharia' | 'Combate';
    adamCost: number;
    sanCost?: number; // Padrão 2; ex: One-Two Punch = 6
    effect: string;
    skillBonus?: { skill: string; bonus: number };
    statBonus?: { mov?: number; armor?: number };
}

export const raptureTonics: TonicDefinition[] = [
    // Físicos
    {
        id: 'eve-saver',
        name: 'EVE Saver',
        category: 'Físico',
        adamCost: 60,
        effect: 'Reduz em 1 EVE o custo de ativação de todos os Plasmids (mínimo de 1 EVE).'
    },
    {
        id: 'sports-boost',
        name: 'SportsBoost',
        category: 'Físico',
        adamCost: 55,
        effect: 'Concede +1 de Movimento (MOV) e +10% em Esquivar.',
        skillBonus: { skill: 'Esquivar', bonus: 10 },
        statBonus: { mov: 1 }
    },
    {
        id: 'medical-expert',
        name: 'Medical Expert',
        category: 'Físico',
        adamCost: 45,
        effect: 'Kits médicos e testes de Primeiros Socorros curam +1D4 PV extras.'
    },
    {
        id: 'natural-camouflage',
        name: 'Natural Camouflage',
        category: 'Físico',
        adamCost: 65,
        effect: 'Se ficar completamente imóvel por 1 rodada, torna-se quase invisível para Splicers e Câmeras (+2 Dados de Bônus em Furtividade).'
    },
    // Engenharia
    {
        id: 'hacking-expert',
        name: 'Hacking Expert',
        category: 'Engenharia',
        adamCost: 55,
        effect: '+20% em Eletrônica e Operar Maquinário Pesado para hackear Bots, Câmeras, Cofres e Máquinas.',
        skillBonus: { skill: 'Eletrônica', bonus: 20 }
    },
    {
        id: 'security-expert',
        name: 'Security Expert',
        category: 'Engenharia',
        adamCost: 45,
        effect: 'Câmeras de segurança demoram +1 rodada inteira antes de disparar o alarme contra você.'
    },
    {
        id: 'shorten-alarms',
        name: 'Shorten Alarms',
        category: 'Engenharia',
        adamCost: 40,
        effect: 'Reduz pela metade a duração de todos os alertas de Bots de Segurança.'
    },
    {
        id: 'scrounger',
        name: 'Scrounger (Garimpeiro)',
        category: 'Engenharia',
        adamCost: 50,
        effect: 'Gaste 5 pontos de Sorte ao vasculhar uma sala para achar 1 EVE Hypo ou 1D4 balas extras.'
    },
    {
        id: 'photographers-eye',
        name: "Photographer's Eye",
        category: 'Engenharia',
        adamCost: 55,
        effect: 'Ao encontrar tipo de inimigo já derrotado/estudado, faça Teste Resistido de Fotografia/Encontrar vs POD do alvo: se vencer, ganha +1 Dado de Bônus em 1 ataque/rodada contra ele até cair (se falhar, bloqueia por 24h).'
    },
    // Combate
    {
        id: 'wrench-jockey',
        name: 'Wrench Jockey',
        category: 'Combate',
        adamCost: 55,
        effect: '+1D4 de dano extra com armas corpo a corpo contundentes (Chave Inglesa, Cano de Ferro, Bastão).'
    },
    {
        id: 'armored-shell',
        name: 'Armored Shell',
        category: 'Combate',
        adamCost: 70,
        effect: 'Endurece a epiderme concedendo +2 de Armadura permanente contra dano físico.',
        statBonus: { armor: 2 }
    },
    {
        id: 'static-discharge',
        name: 'Static Discharge',
        category: 'Combate',
        adamCost: 60,
        effect: 'Ao sofrer ataque corpo a corpo, o agressor recebe 1D4 de dano elétrico e testa CON ou fica Atordoado.'
    },
    {
        id: 'combo-1-2',
        name: 'One-Two Punch',
        category: 'Combate',
        adamCost: 100,
        sanCost: 6,
        effect: 'Permite usar 1 Plasmid + 1 Ataque na mesma rodada gastando o Movimento e sofrendo 1 Dado de Penalidade nos dois testes.'
    }
];

// 7. Armas Clássicas de Rapture, Munições Especiais & Power to the People
export const raptureWeapons: Weapon[] = [
    {
        name: 'Chave Inglesa Pesada (Wrench)',
        skill: 'Lutar (Briga)',
        damage: '1D6 + BD',
        range: 'Corpo a corpo',
        attacks: 1,
        ammo: '-',
        malfunction: '-',
        era: 'Rapture 1958'
    },
    {
        name: 'Cano de Bronze Pressurizado',
        skill: 'Lutar (Briga)',
        damage: '1D6 + BD',
        range: 'Corpo a corpo',
        attacks: 1,
        ammo: '-',
        malfunction: '-',
        era: 'Rapture 1958'
    },
    {
        name: 'Revólver .38 Police Special',
        skill: 'Armas de Fogo (Pistolas)',
        damage: '1D10',
        range: '15m',
        attacks: '1 (3)',
        ammo: 6,
        malfunction: '100',
        era: 'Rapture 1958'
    },
    {
        name: 'Escopeta Semi-Auto (Shotgun)',
        skill: 'Armas de Fogo (Rifles/Espingardas)',
        damage: '4D6 / 2D6 / 1D6',
        range: '10 / 20 / 50m',
        attacks: '1 (2)',
        ammo: 4,
        malfunction: '100',
        era: 'Rapture 1958'
    },
    {
        name: 'Metralhadora Tommy (.45 Drum)',
        skill: 'Armas de Fogo (Submetralhadoras)',
        damage: '1D10+2',
        range: '20m',
        attacks: '1 ou Rajada',
        ammo: 30,
        malfunction: '96',
        era: 'Rapture 1958'
    },
    {
        name: 'Besta de Caça (Crossbow)',
        skill: 'Armas de Fogo (Rifles/Espingardas)',
        damage: '1D8+2',
        range: '25m',
        attacks: 1,
        ammo: 1,
        malfunction: '98',
        era: 'Rapture 1958'
    },
    {
        name: 'Lançador de Granadas',
        skill: 'Artilharia',
        damage: '4D6 (área 3m)',
        range: '30m',
        attacks: 1,
        ammo: 4,
        malfunction: '97',
        era: 'Rapture 1958'
    },
    {
        name: 'Lançador Químico (Chemical Thrower)',
        skill: 'Armas de Fogo (Lança-Chamas)',
        damage: '2D6 (contínuo)',
        range: '10m',
        attacks: 1,
        ammo: 10,
        malfunction: '95',
        era: 'Rapture 1958'
    },
    {
        name: 'Pistola de Rebites Industrial',
        skill: 'Armas de Fogo (Pistolas)',
        damage: '1D10+1',
        range: '20m',
        attacks: 1,
        ammo: 8,
        malfunction: '98',
        era: 'Rapture 1958'
    }
];

export const raptureSpecialAmmo = [
    { id: 'standard', name: 'Munição Padrão', effect: 'Dano normal da arma.' },
    { id: 'antipersonnel', name: 'Antipessoal (Anti-Personnel)', effect: '+1D4 de dano contra humanos e Splicers sem armadura pesada.' },
    { id: 'armor-piercing', name: 'Perfurante (Armor-Piercing)', effect: 'Ignora até 4 pontos de Armadura (ideal contra Big Daddies e Bots).' },
    { id: 'electric-buck', name: 'Chumbo Elétrico (Escopeta)', effect: '3D6 de dano + Atordoamento de Electro Bolt Nív. 1.' },
    { id: 'incendiary-bolt', name: 'Virote Incendiário (Besta)', effect: '1D8+2 + fogo contínuo (1D4 por rodada).' },
    { id: 'chem-napalm', name: 'Gel Napalm (Químico)', effect: '2D6 fogo contínuo em cone.' },
    { id: 'chem-nitrogen', name: 'Nitrogênio Líquido (Químico)', effect: 'Congela alvos como Winter Blast Nív. 2.' },
    { id: 'chem-electric', name: 'Gel Elétrico (Químico)', effect: 'Atordoamento contínuo devastador contra Big Daddies e máquinas.' }
];

export interface WeaponUpgradeOption {
    id: string;
    name: string;
    desc: string;
}

export const weaponSpecificUpgrades: Record<string, WeaponUpgradeOption[]> = {
    'Revólver .38 Police Special': [
        { id: 'rev-barrel', name: 'Cano Reforçado (+2 Dano)', desc: 'Aumenta o dano base do revólver em +2.' },
        { id: 'rev-drum', name: 'Tambor Estendido (Pente 12)', desc: 'Sobe o pente para 12 balas e garante recarga rápida.' }
    ],
    'Escopeta Semi-Auto (Shotgun)': [
        { id: 'shot-chamber', name: 'Câmara Dupla (+1D6 Curta)', desc: 'Adiciona +1D6 de dano a curta distância.' },
        { id: 'shot-pump', name: 'Sistema de Bombeamento (Pente 8)', desc: 'Dobra a capacidade do pente de 4 para 8 cartuchos.' }
    ],
    'Metralhadora Tommy (.45 Drum)': [
        { id: 'tommy-recoil', name: 'Estabilizador de Recuo', desc: 'Remove 1 Dado de Penalidade em rajadas.' },
        { id: 'tommy-barrel', name: 'Cano Pesado (+2 Dano/Projétil)', desc: 'Adiciona +2 de dano por projétil disparado.' }
    ],
    'Besta de Caça (Crossbow)': [
        { id: 'xbow-limbs', name: 'Arco Reforçado (+1D4 Dano)', desc: 'Adiciona +1D4 de dano silencioso por virote.' },
        { id: 'xbow-rail', name: 'Trilho Silencioso', desc: 'Virotes nunca quebram ao acertar (100% recuperáveis).' }
    ],
    'Lançador de Granadas': [
        { id: 'gl-shield', name: 'Escudo Térmico', desc: 'Torna você imune ao dano da própria explosão à queima-roupa.' },
        { id: 'gl-payload', name: 'Carga Pesada (+1D6 Área)', desc: 'Adiciona +1D6 de dano em área de 3m.' }
    ]
};

export function getUpgradesForWeapon(weaponName: string): WeaponUpgradeOption[] {
    return weaponSpecificUpgrades[weaponName] || [];
}

export const rapturePriceTable = [
    { item: 'EVE Hypo (recupera 1D6+2 EVE)', price: '$20' },
    { item: 'Kit Médico (recupera 1D6+1 PV)', price: '$20' },
    { item: 'Munição Comum (1 pente / caixa)', price: '$12 – $18' },
    { item: 'Munição Especial (Antipessoal / Perfurante / Chumbo Elétrico)', price: '$30 – $45' },
    { item: 'Upgrade Power to the People (peças no mercado negro)', price: '$100' }
];

export const raptureSupplies: Omit<InventoryItem, 'id'>[] = [
    {
        name: 'Seringa de EVE (EVE Hypo)',
        quantity: 2,
        category: 'Médico',
        description: 'Recupera imediatamente 1D6 + 2 pontos de EVE (ação rápida em combate).',
        weightOrBulk: 'Leve'
    },
    {
        name: 'Kit Médico de Rapture (First Aid Kit)',
        quantity: 1,
        category: 'Médico',
        description: 'Cura 1D6 + 1 PV com teste de Primeiros Socorros (ou 1D4 sem teste em emergência).',
        weightOrBulk: '0.8 kg'
    },
    {
        name: 'Ferramenta de Auto-Hack (Auto-Hack Tool)',
        quantity: 1,
        category: 'Ferramentas',
        description: 'Curto-circuita instantaneamente 1 Câmera, Bot, Cofre ou máquina Circus of Values sem teste (uso único).',
        weightOrBulk: '0.3 kg'
    },
    {
        name: 'Traje de Mergulho Leve / Máscara O2',
        quantity: 1,
        category: 'Sobrevivência',
        description: 'Indispensável em setores alagados ou com vazamento tóxico em Arcadia e Neptune\'s Bounty.',
        weightOrBulk: '3.5 kg'
    },
    {
        name: 'Rádio de Ondas Curtas (Frequência Rapture)',
        quantity: 1,
        category: 'Investigação',
        description: 'Transceptor valvulado para captar transmissões de Atlas, alertas da Ryan Security e Diários de Áudio.',
        weightOrBulk: '0.6 kg'
    },
    {
        name: 'Gravador Magnético de Áudio (Audio Diary)',
        quantity: 1,
        category: 'Investigação',
        description: 'Reproduz e grava fitas magnéticas deixadas pelos cidadãos de Rapture.',
        weightOrBulk: '0.5 kg'
    },
    {
        name: 'Cartão Magnético da Ryan Industries',
        quantity: 1,
        category: 'Documentos',
        description: 'Credencial de trânsito para estações de Batisfera durante o toque de recolher de Dezembro de 1958.',
        weightOrBulk: 'Leve'
    }
];

// 8. Distritos, Facções, Ecos Genéticos & Bestiário de Rapture
export const raptureDistricts = [
    { name: 'Welcome Center & Restaurante Kashmir', vibe: 'Luxo Art Déco, festas de fim de ano e seguranças nervosos antes do Réveillon de 1958.' },
    { name: 'Medical Pavilion', vibe: 'Clínicas estéticas do Dr. Steinman ainda abertas, corredores brancos manchados e pacientes sumindo.' },
    { name: "Neptune's Bounty", vibe: 'Docas pesqueiras úmidas, cheiro de maresia, contrabando pesado de Fontaine e esconderijos.' },
    { name: 'Arcadia', vibe: 'Jardins e florestas artificiais que geram o oxigênio da cidade, sob primeiros sinais de sabotagem.' },
    { name: 'Fort Frolic', vibe: 'Distrito teatral, cassinos e galerias iluminadas por néon sob o olhar paranoico de Sander Cohen.' },
    { name: 'Hephaestus', vibe: 'Coração geotérmico industrial; calor sufocante, vapor e operários simpáticos a Atlas.' },
    { name: 'Olympus Heights', vibe: 'Coberturas luxuosas da elite científica e artística de Rapture.' },
    { name: 'Apollo Square & Pauper\'s Drop', vibe: 'Cortiços superlotados, racionamento, clínicas clandestinas de ADAM e berço da revolta.' }
];

export const raptureFactions = [
    { name: 'Andrew Ryan & Ryan Industries', motto: '"O homem escolhe, o escravo obedece." — Ordem, propriedade privada e controle ferrenho das câmeras/bots.' },
    { name: 'Atlas & A Resistência', motto: '"Alguém precisa lutar pelos esquecidos de Rapture." — Contrabando, guerrilha urbana e pagamentos em ADAM.' },
    { name: 'Dra. Brigid Tenenbaum', motto: 'Redenção científica — protege quem salva (Rescue) as Little Sisters com pacotes de ADAM e Tônicos raros.' },
    { name: 'Sofia Lamb ("A Família")', motto: 'Coletivismo utópico clandestino crescendo nas sombras de Pauper\'s Drop.' },
    { name: 'Independente / Sobrevivente', motto: 'Sem mestres nem bandeiras: apenas tentando sobreviver antes que o oceano engula tudo.' }
];

export const geneticEchoesTable = [
    { roll: '1–2', title: 'Paranoia do Doador', effect: 'Você ouve sussurros vívidos do antigo dono do ADAM acusando seus aliados de serem informantes de Ryan ou capangas de Fontaine.' },
    { roll: '3–4', title: 'Obsessão Compulsiva', effect: 'Compulsão súbita herdada: corrigir a "simetria" de um rosto como Steinman, tocar um piano invisível de Fort Frolic ou vasculhar gavetas atrás de ADAM.' },
    { roll: '5–6', title: 'Flashback Abissal', effect: 'Por 1D3 rodadas, as paredes parecem rachar com a pressão do Atlântico: água gelada imaginária sobe pelos tornozelos e sangue escorre pelo latão Art Déco.' }
];

export const rapturePsychosisTable = [
    { roll: '1', title: 'Obsessão por ADAM', effect: 'O PJ tenta extrair ADAM de qualquer Splicer caído ou busca desesperadamente uma EVE Hypo / Little Sister.' },
    { roll: '2', title: 'Simetria de Steinman', effect: 'O PJ fica hostil contra qualquer pessoa que considere "imperfeita" ou "bonita demais", tentando atacá-la.' },
    { roll: '3', title: 'Alucinação Auditiva', effect: 'O PJ ouve discursos de Andrew Ryan ou sussurros de Atlas ordenando que ele traia ou desconfie dos aliados (1 Dado de Penalidade em ações sociais/concentração).' },
    { roll: '4', title: 'Fúria Splicer', effect: 'O PJ ataca o alvo mais próximo usando seu Plasmid mais letal.' }
];

export const raptureBestiary = [
    // SPLICERS (8 Fichas)
    {
        category: 'Splicers',
        name: '1. Thuggish Splicer (Brutamontes)',
        stats: 'FOR 65 | CON 60 | TAM 65 | DES 50 | INT 40 | POD 35 · PV 12 | MOV 8 | Armadura 0 | BD +1D4',
        attacks: 'Cano/Chave Inglesa 55% (1D6+1D4); Arremesso 40% (1D4). Esquiva: 30%.',
        notes: 'Sanidade: 0/1D4.'
    },
    {
        category: 'Splicers',
        name: '2. Leadhead Splicer (Armado)',
        stats: 'FOR 50 | CON 55 | TAM 55 | DES 60 | INT 45 | POD 40 · PV 11 | MOV 8 | Armadura 0 | BD 0',
        attacks: 'Revólver .38 50% (1D10) ou Tommy 45% (1D10+2). Esquiva: 35%.',
        notes: 'Sanidade: 0/1D4.'
    },
    {
        category: 'Splicers',
        name: '3. Spider Splicer (Escalador)',
        stats: 'FOR 60 | CON 55 | TAM 55 | DES 80 | INT 50 | POD 45 · PV 11 | MOV 10 | Armadura 0 | BD +1D4',
        attacks: '2× Ganchos Cirúrgicos 65% (1D6+1D4); Arremesso 55% (1D6). Esquiva: 50%.',
        notes: 'Escala tetos. Sanidade: 1/1D4.'
    },
    {
        category: 'Splicers',
        name: '4. Houdini Splicer (Teleporte)',
        stats: 'FOR 40 | CON 45 | TAM 50 | DES 65 | INT 65 | POD 75 · PV 10 | EVE 15 | MOV 8 | Armadura 0',
        attacks: 'Bola de Fogo/Gelo 60% (2D6). Esquiva: 45%.',
        notes: 'Especial: Teleporta até 15m por 2 EVE. Sanidade: 1/1D6.'
    },
    {
        category: 'Splicers',
        name: '5. Nitro Splicer (Explosivos)',
        stats: 'FOR 45 | CON 50 | TAM 55 | DES 60 | INT 50 | POD 40 · PV 10 | MOV 8 | Armadura 0',
        attacks: 'Coquetel Molotov / Granada 55% (3D6 área 3m). Esquiva: 40%.',
        notes: 'Foge se encurralado. Sanidade: 0/1D4.'
    },
    {
        category: 'Splicers',
        name: '6. Brute Splicer (Gigante Mutante)',
        stats: 'FOR 90 | CON 85 | TAM 90 | DES 40 | INT 30 | POD 35 · PV 22 | MOV 7 | Armadura 2 | BD +2D6',
        attacks: 'Esmagar 65% (1D6+2D6); Investida 55% (2D6+1D6, derruba). Esquiva: 20%.',
        notes: 'Sanidade: 1/1D6.'
    },
    {
        category: 'Splicers',
        name: '7. Wader Splicer (Anfíbio)',
        stats: 'FOR 55 | CON 65 | TAM 55 | DES 70 | INT 40 | POD 40 · PV 12 | MOV 8 (Nado 10) | Armadura 1',
        attacks: 'Arpão/Faca 60% (1D6+1D4). Esquiva: 45%.',
        notes: 'Embosca em áreas alagadas. Sanidade: 0/1D4.'
    },
    {
        category: 'Splicers',
        name: '8. Lady Smith (Splicer de Fort Frolic)',
        stats: 'FOR 45 | CON 50 | TAM 50 | DES 70 | INT 55 | POD 50 · PV 10 | MOV 8 | Armadura 0',
        attacks: 'Lâmina Oculta 60% (1D6+2); Pistola .38 50% (1D10). Esquiva: 45%.',
        notes: 'Finge ser cidadã comum. Sanidade: 0/1D4.'
    },

    // BIG DADDIES & LITTLE SISTERS (7 Fichas)
    {
        category: 'Big Daddies & Little Sisters',
        name: '9. Big Daddy — Bouncer',
        stats: 'FOR 95 | CON 90 | TAM 90 | DES 45 | INT 40 | POD 50 · PV 36 | MOV 7 | Armadura 6 | BD +2D6',
        attacks: 'Broca Gigante 70% (3D6+2D6); Investida 60% (2D6+1D6, derruba).',
        notes: 'Imune a atordoamento comum. Sanidade: 1/1D6.'
    },
    {
        category: 'Big Daddies & Little Sisters',
        name: '10. Big Daddy — Rosie',
        stats: 'FOR 85 | CON 85 | TAM 85 | DES 55 | INT 45 | POD 50 · PV 34 | MOV 6 | Armadura 5 | BD +1D6',
        attacks: 'Pistola de Rebites 65% (2D8, 25m); Mina de Proximidade (3D6 área 3m).',
        notes: 'Sanidade: 1/1D6.'
    },
    {
        category: 'Big Daddies & Little Sisters',
        name: '11. Big Daddy — Rumbler',
        stats: 'FOR 90 | CON 90 | TAM 95 | DES 40 | INT 40 | POD 50 · PV 38 | MOV 6 | Armadura 6',
        attacks: 'Lançador de Foguetes 60% (4D6 área 3m); Mini-Torreta portátil (1D8/rodada).',
        notes: 'Sanidade: 1/1D6.'
    },
    {
        category: 'Big Daddies & Little Sisters',
        name: '12. Big Daddy — Alpha Series',
        stats: 'FOR 80 | CON 80 | TAM 75 | DES 60 | INT 50 | POD 65 · PV 28 | EVE 13 | MOV 8 | Armadura 4',
        attacks: 'Broca Leve 65% (2D6+1D6); Plasmids (Incinerate! / Electro Bolt 60%).',
        notes: 'Rápido e instável. Sanidade: 1/1D6.'
    },
    {
        category: 'Big Daddies & Little Sisters',
        name: '13. Big Daddy — Lancer',
        stats: 'FOR 85 | CON 85 | TAM 85 | DES 55 | INT 50 | POD 55 · PV 34 | MOV 7 | Armadura 6',
        attacks: 'Lança de Íons 65% (2D10); Clarão Cegante (CON ou 1 Dado de Penalidade por 2 rodadas).',
        notes: 'Sanidade: 1/1D6.'
    },
    {
        category: 'Big Daddies & Little Sisters',
        name: '14. Big Sister (Caçadora)',
        stats: 'FOR 75 | CON 75 | TAM 65 | DES 90 | INT 60 | POD 75 · PV 28 | EVE 15 | MOV 11 | Armadura 3',
        attacks: 'Seringa/Garra 75% (2D6+1D4); Incinerate! / Telekinesis 70%. Esquiva: 65%.',
        notes: 'Sanidade: 1/1D8.'
    },
    {
        category: 'Big Daddies & Little Sisters',
        name: '15. Little Sister',
        stats: 'FOR 20 | CON 50 | TAM 30 | DES 60 | INT 40 | POD 50 · PV 8 | MOV 6 | Armadura 0',
        attacks: 'Não ataca.',
        notes: 'Especial: Qualquer ameaça contra ela enfurece o Big Daddy imediatamente.'
    },

    // SEGURANÇA & FACÇÕES (6 Fichas)
    {
        category: 'Segurança & Facções',
        name: '16. Câmera de Segurança',
        stats: 'PV 6 | Armadura 2 | Percepção 60%',
        attacks: 'Se detectar intruso por 2 rodadas, chama 2 Bots de Segurança em 1D3 rodadas.',
        notes: 'Vulnerável a Electro Bolt e hacking.'
    },
    {
        category: 'Segurança & Facções',
        name: '17. Bot de Segurança (Metralhadora)',
        stats: 'DES 65 | PV 12 | MOV 10 (Voo) | Armadura 3',
        attacks: 'Metralhadora Leve 55% (1D8).',
        notes: 'Desativa com Electro Bolt ou hacking.'
    },
    {
        category: 'Segurança & Facções',
        name: '18. Torreta de Metralhadora',
        stats: 'DES 50 | PV 15 | MOV 0 | Armadura 4',
        attacks: 'Rajada 60% (1D10+2).',
        notes: 'Pode ser hackeada para atacar inimigos.'
    },
    {
        category: 'Segurança & Facções',
        name: '19. Torreta de Foguetes',
        stats: 'DES 45 | PV 18 | MOV 0 | Armadura 4',
        attacks: 'Foguete 55% (4D6 área 3m).',
        notes: 'Recarrega por 1 rodada após disparar.'
    },
    {
        category: 'Segurança & Facções',
        name: '20. Guarda da Ryan Security',
        stats: 'FOR 65 | CON 60 | TAM 65 | DES 55 | INT 50 | POD 45 · PV 13 | MOV 8 | Armadura 1 (Colete)',
        attacks: 'Pistola .38 60% (1D10) ou Cassetete 55% (1D6+1D4). Esquiva: 35%.',
        notes: 'Patrulha de toque de recolher de Rapture.'
    },
    {
        category: 'Segurança & Facções',
        name: '21. Contrabandista de Atlas',
        stats: 'FOR 55 | CON 55 | TAM 55 | DES 65 | INT 55 | POD 50 · PV 11 | MOV 8 | Armadura 0',
        attacks: 'Escopeta 55% (4D6/2D6/1D6) ou Faca 50% (1D4+2). Esquiva: 45%.',
        notes: 'Opera nas docas de Neptune\'s Bounty e túneis de serviço.'
    }
];
