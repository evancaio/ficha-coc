'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import {
    Anchor, Zap, Flame, Snowflake, Sparkles, Shield, Heart, Brain, Dna,
    Wrench, Dices, Save, Download, BookOpen, Plus, Trash2, AlertTriangle,
    Radio, Eye, EyeOff, Lock, Check, X, Syringe, Clover
} from 'lucide-react';
import {
    Character, Characteristics, BasicInfo, Backstory, DerivedStats,
    Skill, InventoryItem, Finances, RaptureData
} from '@/types/character';
import {
    calculateDerivedStats, calculatePersonalInterestPoints,
    calculateOccupationPoints, calculateOccupationPointsFromFormula
} from '@/utils/calculations';
import { saveCharacter, loadCharacter, getCurrentCharacter } from '@/utils/storage';
import { skillNeedsSpecializationInput } from '@/data/skills';
import {
    raptureSkills, getRaptureSkillBaseValue,
    raptureOccupations, raptureExclusiveOccupations,
    raptureArchetypes, raptureTalents,
    rapturePlasmids, raptureTonics,
    raptureWeapons, raptureSpecialAmmo, getUpgradesForWeapon,
    rapturePriceTable, raptureSupplies, raptureDistricts, raptureFactions,
    geneticEchoesTable, rapturePsychosisTable, raptureBestiary, PlasmidDefinition
} from './raptureData';
import { downloadBookStylePdf } from '@/utils/pdfExport';
import OccupationSkillsModal from '@/components/OccupationSkillsModal';
import SkillDetailModal from '@/components/SkillDetailModal';
import BookSheetModal from '@/components/BookSheetModal';
import styles from './RaptureSheet.module.css';

interface RaptureSheetProps {
    initialData?: Character;
    characterId?: string;
    isNew?: boolean;
}

const DEFAULT_RAPTURE_DATA: RaptureData = {
    district: 'Welcome Center & Restaurante Kashmir',
    faction: 'Independente / Sobrevivente',
    coreCharacteristic: 'INT',
    adam: 120,
    eveCurrent: 10,
    eveMaxBonus: 0,
    littleSistersRescued: 0,
    littleSistersHarvested: 0,
    geneBankSlots: {
        plasmids: 2,
        physicalTonics: 2,
        engineeringTonics: 2,
        combatTonics: 2
    },
    ownedPlasmids: [],
    ownedTonics: [],
    weaponMods: {},
    geneticEchoLog: [],
    splicingMutations: ''
};

export default function RaptureSheet({ initialData, characterId: initialCharacterId, isNew = false }: RaptureSheetProps) {
    const [characterId, setCharacterId] = useState<string | undefined>(initialCharacterId);
    const [isSaving, setIsSaving] = useState(false);
    const [lastCachedAt, setLastCachedAt] = useState<string | null>(null);
    const [hasLoadedInitial, setHasLoadedInitial] = useState(false);

    const [activeTab, setActiveTab] = useState<'citizen' | 'genebank' | 'skills' | 'arsenal' | 'archives'>('citizen');
    const [radioMessage, setRadioMessage] = useState<string | null>(null);
    const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

    const [showOccupationModal, setShowOccupationModal] = useState(false);
    const [occupationSearch, setOccupationSearch] = useState('');
    const [showOccupationSkillsModal, setShowOccupationSkillsModal] = useState(false);
    const [selectedSkillForDetail, setSelectedSkillForDetail] = useState<string | null>(null);
    const [showBookSheetModal, setShowBookSheetModal] = useState(false);
    const [skillSearch, setSkillSearch] = useState('');
    const [showKeeperBestiary, setShowKeeperBestiary] = useState(false);
    const [bestiaryFilter, setBestiaryFilter] = useState<string>('Todos');
    const [backupText, setBackupText] = useState('');

    // Custom Weapon / Custom Item inputs
    const [customItemName, setCustomItemName] = useState('');
    const [customItemCat, setCustomItemCat] = useState<InventoryItem['category']>('Geral');
    const [customItemDesc, setCustomItemDesc] = useState('');

    const defaultChars: Characteristics = {
        STR: 50, CON: 50, SIZ: 50, DEX: 50, APP: 50, INT: 50, POW: 50, EDU: 50
    };

    const [character, setCharacter] = useState<Character>(() => {
        if (initialData) {
            return {
                ...initialData,
                campaign: 'rapture',
                gameMode: 'pulp',
                archetypeSkillPoints: 100,
                rapture: { ...DEFAULT_RAPTURE_DATA, ...(initialData.rapture || {}) }
            };
        }
        return {
            campaign: 'rapture',
            gameMode: 'pulp',
            basicInfo: {
                name: '',
                player: '',
                occupation: '',
                age: 30,
                sex: '',
                residence: 'Rapture — Atlântico Norte',
                birthplace: 'Superfície'
            },
            characteristics: defaultChars,
            derivedStats: calculateDerivedStats(defaultChars, 'pulp'),
            skills: raptureSkills.map(s => ({
                name: s.name,
                baseValue: getRaptureSkillBaseValue(s.name, defaultChars),
                occupationPoints: 0,
                personalPoints: 0,
                archetypePoints: 0
            })),
            weapons: [raptureWeapons[0]], // Começa com a icônica Chave Inglesa!
            inventory: [
                { ...raptureSupplies[0], id: 'init_eve_hypo' },
                { ...raptureSupplies[1], id: 'init_medkit' }
            ],
            finances: {
                cash: '$ 85 Dólares de Rapture',
                spendingLevel: '$ 10 / dia',
                assets: 'Cabine pressurizada, passe do Atlantic Express'
            },
            backstory: {
                personalDescription: '',
                ideology: '',
                significantPeople: '',
                meaningfulLocations: '',
                treasuredPossessions: '',
                traits: '',
                injuriesScars: '',
                phobiasManias: ''
            },
            status: {
                severeInjury: false,
                dying: false,
                temporaryInsanity: false,
                indefiniteInsanity: false,
                woundsAndScars: '',
                maniasAndPhobias: '',
                strangeEncounters: ''
            },
            occupationSkillPoints: 200,
            personalInterestPoints: 100,
            selectedOccupationSkills: [],
            archetype: '',
            pulpTalents: [],
            archetypeSkillPoints: 100,
            selectedArchetypeSkills: [],
            rapture: { ...DEFAULT_RAPTURE_DATA }
        };
    });

    const announceRadio = (msg: string) => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setRadioMessage(msg);
        toastTimerRef.current = setTimeout(() => setRadioMessage(null), 6500);
    };

    const syncRaptureSkills = (existing: Skill[], requiredNames: string[], chars: Characteristics): Skill[] => {
        const result = existing.filter(s => s.name !== 'Mythos de Cthulhu').slice();
        const existingSet = new Set(result.map(s => s.name));
        for (const def of raptureSkills) {
            if (!existingSet.has(def.name)) {
                result.push({
                    name: def.name,
                    baseValue: getRaptureSkillBaseValue(def.name, chars),
                    occupationPoints: 0,
                    personalPoints: 0,
                    archetypePoints: 0
                });
                existingSet.add(def.name);
            }
        }
        for (const req of requiredNames) {
            if (!existingSet.has(req)) {
                result.push({
                    name: req,
                    baseValue: getRaptureSkillBaseValue(req, chars),
                    occupationPoints: 0,
                    personalPoints: 0,
                    archetypePoints: 0
                });
                existingSet.add(req);
            }
        }
        return result;
    };

    useEffect(() => {
        localStorage.setItem('coc_active_campaign', 'rapture');
        if (initialData) {
            const synced = syncRaptureSkills(initialData.skills || [], initialData.selectedOccupationSkills || [], initialData.characteristics);
            setCharacter(prev => ({
                ...prev,
                ...initialData,
                campaign: 'rapture',
                gameMode: 'pulp',
                skills: synced,
                rapture: { ...DEFAULT_RAPTURE_DATA, ...(initialData.rapture || {}) }
            }));
            setHasLoadedInitial(true);
            return;
        }
        if (isNew) {
            setHasLoadedInitial(true);
            return;
        }
        const loaded = initialCharacterId ? loadCharacter(initialCharacterId) : getCurrentCharacter();
        if (loaded) {
            const synced = syncRaptureSkills(loaded.skills || [], loaded.selectedOccupationSkills || [], loaded.characteristics);
            setCharacter({
                ...loaded,
                campaign: 'rapture',
                gameMode: 'pulp',
                archetypeSkillPoints: 100,
                skills: synced,
                rapture: { ...DEFAULT_RAPTURE_DATA, ...(loaded.rapture || {}) }
            });
        }
        setHasLoadedInitial(true);
    }, [initialData, initialCharacterId, isNew]);

    // Auto-save no cache local
    useEffect(() => {
        if (!hasLoadedInitial) return;
        const isBlankNew = isNew && !characterId && !character.basicInfo.name && !character.basicInfo.occupation && !character.archetype;
        if (isBlankNew) return;

        const timer = setTimeout(() => {
            const savedId = saveCharacter({ ...character, campaign: 'rapture', gameMode: 'pulp' }, characterId);
            if (!characterId) setCharacterId(savedId);
            setLastCachedAt(new Date().toLocaleTimeString('pt-BR'));
        }, 600);

        return () => clearTimeout(timer);
    }, [character, characterId, hasLoadedInitial, isNew]);

    const rap = character.rapture || DEFAULT_RAPTURE_DATA;

    const updateRapture = (patch: Partial<RaptureData>) => {
        setCharacter(prev => ({
            ...prev,
            rapture: {
                ...(prev.rapture || DEFAULT_RAPTURE_DATA),
                ...patch
            }
        }));
    };

    // ==================== DERIVED BIOSHOCK METRICS ====================
    const hasEveTalent = character.pulpTalents?.includes('reserva-eve-ampliada') ?? false;
    const hasAdamTolerance = character.pulpTalents?.includes('tolerancia-adam') ?? false;
    const hasWrenchMaster = character.pulpTalents?.includes('mestre-chave-inglesa') ?? false;
    const hasHardBoiled = character.pulpTalents?.includes('duro-de-matar') ?? false;

    const isTonicEquipped = (tonicId: string) =>
        rap.ownedTonics.some(t => t.id === tonicId && t.equipped);

    const maxEve = Math.floor(character.characteristics.POW / 5) + (hasEveTalent ? 4 : 0) + (rap.eveMaxBonus || 0);
    const currentEve = Math.min(rap.eveCurrent ?? maxEve, maxEve);

    // Degeneração unificada na Sanidade: -5 SAN Máx por Plasmid, -2 SAN Máx por Tônico (-1 com Tolerância ao ADAM, mín. 1)
    const plasmidSanPenalty = rap.ownedPlasmids.reduce((sum, p) => sum + (p.sanCost ?? (hasAdamTolerance ? 4 : 5)), 0);
    const tonicSanPenalty = rap.ownedTonics.reduce((sum, t) => {
        const tDef = raptureTonics.find(td => td.id === t.id);
        const defCost = Math.max(1, (tDef?.sanCost ?? 2) - (hasAdamTolerance ? 1 : 0));
        return sum + (t.sanCost ?? defCost);
    }, 0);
    const totalSanPenalty = plasmidSanPenalty + tonicSanPenalty;
    const totalGeneticMods = rap.ownedPlasmids.length + rap.ownedTonics.length;
    const hasGeneticMods = totalGeneticMods > 0;
    const inWithdrawalRisk = totalGeneticMods >= 3 || character.derivedStats.currentSAN < (character.derivedStats.SAN / 2);

    const totalArmor = (isTonicEquipped('armored-shell') ? 2 : 0) + (hasHardBoiled ? 2 : 0);
    const effectiveMov = character.derivedStats.movementRate + (isTonicEquipped('sports-boost') ? 1 : 0);

    const getOccupationObj = (name?: string) =>
        raptureOccupations.find(o => o.name === name);

    const getTonicBonusForSkill = (skillName: string): number => {
        let bonus = 0;
        if (skillName === 'Esquivar' && isTonicEquipped('sports-boost')) bonus += 10;
        if ((skillName === 'Eletrônica' || skillName === 'Operar Maquinário Pesado') && isTonicEquipped('hacking-expert')) bonus += 20;
        return bonus;
    };

    const getSkillTotal = (skillName: string): number => {
        const s = character.skills.find(sk => sk.name === skillName);
        if (!s) return 0;
        return (typeof s.baseValue === 'number' ? s.baseValue : 0)
            + s.occupationPoints
            + s.personalPoints
            + (s.archetypePoints || 0)
            + getTonicBonusForSkill(skillName);
    };

    // ==================== HANDLERS ====================
    const handleSave = async () => {
        setIsSaving(true);
        const payloadChar: Character = { ...character, campaign: 'rapture', gameMode: 'pulp' };
        const localId = saveCharacter(payloadChar, characterId);
        if (!characterId) setCharacterId(localId);

        try {
            const isCloudId = characterId && !characterId.startsWith('char_');
            const method = isCloudId ? 'PUT' : 'POST';
            const url = isCloudId ? `/api/characters/${characterId}` : '/api/characters';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: payloadChar.basicInfo.name || 'Cidadão Sem Nome',
                    occupation: payloadChar.basicInfo.occupation,
                    data: payloadChar
                })
            });

            if (res.ok) {
                const json = await res.json();
                if (!isCloudId && json?.id) setCharacterId(String(json.id));
                announceRadio('Registro sincronizado com o Terminal Central de Rapture (Nuvem + Cache)!');
            } else {
                announceRadio('Registro salvo localmente no terminal da Batisfera.');
            }
        } catch {
            announceRadio('Registro salvo localmente no terminal da Batisfera.');
        } finally {
            setIsSaving(false);
        }
    };

    const updateCharacteristic = (key: keyof Characteristics, val: number) => {
        const newChars = { ...character.characteristics, [key]: val };
        const newDerived = calculateDerivedStats(newChars, 'pulp');
        const newPersonal = calculatePersonalInterestPoints(newChars.INT);
        let newOccPoints = calculateOccupationPoints(newChars.EDU);
        const occ = getOccupationObj(character.basicInfo.occupation);
        if (occ) {
            const stripped = occ.skillPoints.replace(/\([^)]*\bou[^)]*\)/gi, '').trim();
            newOccPoints = calculateOccupationPointsFromFormula(stripped || occ.skillPoints, newChars);
        }
        const updatedSkills = character.skills.map(s => ({
            ...s,
            baseValue: getRaptureSkillBaseValue(s.name, newChars)
        }));
        const newEveMax = Math.floor(newChars.POW / 5) + (hasEveTalent ? 4 : 0) + (rap.eveMaxBonus || 0);

        setCharacter(prev => ({
            ...prev,
            characteristics: newChars,
            derivedStats: {
                ...newDerived,
                currentHP: Math.min(prev.derivedStats.currentHP, newDerived.HP),
                currentSAN: prev.derivedStats.currentSAN,
                currentLUCK: prev.derivedStats.currentLUCK
            },
            occupationSkillPoints: newOccPoints,
            personalInterestPoints: newPersonal,
            skills: updatedSkills,
            rapture: {
                ...(prev.rapture || DEFAULT_RAPTURE_DATA),
                eveCurrent: Math.min(rap.eveCurrent, newEveMax)
            }
        }));
    };

    const handleRollPulpAttributes = () => {
        const roll = (n: number, d: number) => {
            let t = 0;
            for (let i = 0; i < n; i++) t += Math.floor(Math.random() * d) + 1;
            return t;
        };
        const coreKey = rap.coreCharacteristic || 'INT';
        const newChars: Characteristics = {
            STR: roll(3, 6) * 5,
            CON: roll(3, 6) * 5,
            SIZ: (roll(2, 6) + 6) * 5,
            DEX: roll(3, 6) * 5,
            APP: roll(3, 6) * 5,
            INT: (roll(2, 6) + 6) * 5,
            POW: roll(3, 6) * 5,
            EDU: (roll(2, 6) + 6) * 5
        };
        // Regra Pulp Clássico: Atributo Principal recebe (1D6 + 13) × 5 (70 a 95)
        newChars[coreKey] = (roll(1, 6) + 13) * 5;
        const rolledLuck = roll(3, 6) * 5;

        const newDerived = calculateDerivedStats(newChars, 'pulp');
        newDerived.LUCK = rolledLuck;
        newDerived.currentLUCK = rolledLuck;

        const newEveMax = Math.floor(newChars.POW / 5) + (hasEveTalent ? 4 : 0) + (rap.eveMaxBonus || 0);
        let newOccPoints = calculateOccupationPoints(newChars.EDU);
        const occ = getOccupationObj(character.basicInfo.occupation);
        if (occ) {
            const stripped = occ.skillPoints.replace(/\([^)]*\bou[^)]*\)/gi, '').trim();
            newOccPoints = calculateOccupationPointsFromFormula(stripped || occ.skillPoints, newChars);
        }

        const updatedSkills = character.skills.map(s => ({
            ...s,
            baseValue: getRaptureSkillBaseValue(s.name, newChars)
        }));

        setCharacter(prev => ({
            ...prev,
            characteristics: newChars,
            derivedStats: newDerived,
            occupationSkillPoints: newOccPoints,
            personalInterestPoints: calculatePersonalInterestPoints(newChars.INT),
            skills: updatedSkills,
            rapture: {
                ...(prev.rapture || DEFAULT_RAPTURE_DATA),
                eveCurrent: newEveMax
            }
        }));

        announceRadio(`Atributos Pulp rolados! Atributo Principal (${coreKey}) = ${newChars[coreKey]} · PV = ${newDerived.HP} · EVE = ${newEveMax} · Sorte = ${rolledLuck}.`);
    };

    const handleInjectEveHypo = () => {
        const d6 = Math.floor(Math.random() * 6) + 1;
        const gained = d6 + 2;
        const nextEve = Math.min(maxEve, currentEve + gained);

        // Consome 1 Seringa de EVE do inventário se houver
        let usedFromInv = false;
        const nextInv = (character.inventory || []).map(item => {
            if (!usedFromInv && item.name.toLowerCase().includes('eve hypo')) {
                usedFromInv = true;
                return { ...item, quantity: item.quantity - 1 };
            }
            return item;
        }).filter(item => item.quantity > 0);

        setCharacter(prev => ({
            ...prev,
            inventory: nextInv,
            rapture: {
                ...(prev.rapture || DEFAULT_RAPTURE_DATA),
                eveCurrent: nextEve
            }
        }));

        announceRadio(`💉 Seringa de EVE injetada! Rolagem 1D6+2 = +${gained} EVE (${nextEve}/${maxEve})${usedFromInv ? ' · 1 EVE Hypo consumida do inventário.' : '.'}`);
    };

    const handleForceEveWithBlood = () => {
        if (character.derivedStats.currentHP <= 2) {
            announceRadio('⚠️ PV insuficiente para forçar EVE com o próprio sangue!');
            return;
        }
        const nextHp = Math.max(0, character.derivedStats.currentHP - 2);
        const nextSan = Math.max(0, character.derivedStats.currentSAN - 1);
        const nextEve = Math.min(maxEve, currentEve + 1);

        setCharacter(prev => ({
            ...prev,
            derivedStats: {
                ...prev.derivedStats,
                currentHP: nextHp,
                currentSAN: nextSan
            },
            rapture: {
                ...(prev.rapture || DEFAULT_RAPTURE_DATA),
                eveCurrent: nextEve
            }
        }));
        announceRadio('🩸 Exaustão de EVE forçada! -2 PV e -1 SAN pela dor neurológica → +1 EVE disponível.');
    };

    const handleUseFirstAidKit = () => {
        const d6 = Math.floor(Math.random() * 6) + 1;
        const bonusD4 = isTonicEquipped('medical-expert') ? Math.floor(Math.random() * 4) + 1 : 0;
        const healed = d6 + 1 + bonusD4;
        const nextHp = Math.min(character.derivedStats.HP, character.derivedStats.currentHP + healed);

        let usedKit = false;
        const nextInv = (character.inventory || []).map(item => {
            if (!usedKit && (item.name.toLowerCase().includes('kit médico') || item.name.toLowerCase().includes('first aid'))) {
                usedKit = true;
                return { ...item, quantity: item.quantity - 1 };
            }
            return item;
        }).filter(item => item.quantity > 0);

        setCharacter(prev => ({
            ...prev,
            inventory: nextInv,
            derivedStats: {
                ...prev.derivedStats,
                currentHP: nextHp
            }
        }));

        announceRadio(`🩹 Kit Médico aplicado! +${healed} PV (${bonusD4 > 0 ? `inclui +${bonusD4} do Medical Expert` : '1D6+1'})${usedKit ? ' · 1 Kit consumido.' : '.'}`);
    };

    const handleSelectOccupation = (occName: string) => {
        const occ = getOccupationObj(occName);
        if (!occ) return;

        const stripped = occ.skillPoints.replace(/\([^)]*\bou[^)]*\)/gi, '').trim();
        const newOccPoints = calculateOccupationPointsFromFormula(stripped || occ.skillPoints, character.characteristics);
        const suggested = [...occ.suggestedSkills];
        if (!suggested.includes('Nível de Crédito')) suggested.push('Nível de Crédito');

        let minCredit = 0;
        const parts = occ.creditRating.split(/[–\-]/);
        const parsed = parseInt(parts[0].trim().replace(/[^0-9]/g, ''), 10);
        if (!isNaN(parsed)) minCredit = parsed;

        const synced = syncRaptureSkills(character.skills, suggested, character.characteristics).map(s => {
            if (s.name === 'Nível de Crédito') {
                return { ...s, baseValue: 0, occupationPoints: minCredit, minOccupationPoints: minCredit };
            }
            if (!suggested.includes(s.name)) {
                return { ...s, occupationPoints: 0, minOccupationPoints: undefined };
            }
            return s;
        });

        setCharacter(prev => ({
            ...prev,
            basicInfo: { ...prev.basicInfo, occupation: occName },
            occupationSkillPoints: newOccPoints,
            selectedOccupationSkills: suggested,
            skills: synced
        }));
        setShowOccupationModal(false);
        setOccupationSearch('');
    };

    const handleConfirmOccupationSkills = (skillNames: string[]) => {
        const finalSelection = skillNames.includes('Nível de Crédito') ? skillNames : [...skillNames, 'Nível de Crédito'];
        const synced = syncRaptureSkills(character.skills, finalSelection, character.characteristics).map(s => {
            if (s.name !== 'Nível de Crédito' && !finalSelection.includes(s.name) && s.occupationPoints > 0) {
                return { ...s, occupationPoints: 0 };
            }
            return s;
        });
        setCharacter(prev => ({
            ...prev,
            selectedOccupationSkills: finalSelection,
            skills: synced
        }));
    };

    const isArchetypeSkill = (skillName: string): boolean => {
        const arch = raptureArchetypes.find(a => a.name === character.archetype);
        if (!arch) return false;
        return arch.skills.some(as => skillName === as || skillName.startsWith(as));
    };

    const handleSkillPointChange = (skillName: string, rawVal: string, pool: 'occupation' | 'archetype' | 'personal') => {
        if (pool === 'personal' && skillName === 'Nível de Crédito') return;
        const current = character.skills.find(s => s.name === skillName);
        if (!current) return;

        const parsed = rawVal === '' ? 0 : parseInt(rawVal.replace(/^0+(?=\d)/, ''), 10);
        const desired = isNaN(parsed) ? 0 : Math.max(0, parsed);
        let finalPts = desired;

        if (pool === 'occupation') {
            const minOcc = current.minOccupationPoints ?? 0;
            const otherUsed = character.skills.reduce((sum, s) => s.name === skillName ? sum : sum + (s.occupationPoints || 0), 0);
            const maxAvail = Math.max(0, character.occupationSkillPoints - otherUsed);
            finalPts = Math.max(minOcc, Math.min(desired, maxAvail));
        } else if (pool === 'archetype') {
            const otherUsed = character.skills.reduce((sum, s) => s.name === skillName ? sum : sum + (s.archetypePoints || 0), 0);
            const maxAvail = Math.max(0, 100 - otherUsed);
            finalPts = Math.min(desired, maxAvail);
        } else {
            const otherUsed = character.skills.reduce((sum, s) => (s.name === skillName || s.name === 'Nível de Crédito') ? sum : sum + (s.personalPoints || 0), 0);
            const maxAvail = Math.max(0, character.personalInterestPoints - otherUsed);
            finalPts = Math.min(desired, maxAvail);
        }

        setCharacter(prev => ({
            ...prev,
            skills: prev.skills.map(s => {
                if (s.name !== skillName) return s;
                if (pool === 'occupation') return { ...s, occupationPoints: finalPts };
                if (pool === 'archetype') return { ...s, archetypePoints: finalPts };
                return { ...s, personalPoints: finalPts };
            })
        }));
    };

    // ==================== GENE BANK & PLASMID HANDLERS ====================
    const getEffectivePlasmidEveCost = (baseCost: number) =>
        isTonicEquipped('eve-saver') ? Math.max(1, baseCost - 1) : baseCost;

    const handleCastPlasmid = (pDef: PlasmidDefinition, level: 1 | 2 | 3) => {
        const lvlInfo = pDef.levels.find(l => l.level === level) || pDef.levels[0];
        const cost = getEffectivePlasmidEveCost(lvlInfo.eveCost);

        if (currentEve < cost) {
            announceRadio(`⚠️ EVE insuficiente para ${pDef.name} (precisa de ${cost} EVE, atual ${currentEve}). Injete uma EVE Hypo ou Force com Sangue!`);
            return;
        }

        updateRapture({ eveCurrent: currentEve - cost });
        announceRadio(`⚡ ${pDef.name} (Nível ${level}) disparado! -${cost} EVE → ${lvlInfo.effect}`);
    };

    const getDefaultPlasmidCostUpTo = (pDef: PlasmidDefinition, level: 1 | 2 | 3) =>
        pDef.levels.filter(l => l.level <= level).reduce((sum, l) => sum + l.adamCost, 0);

    const handleBuyOrUpgradePlasmid = (pDef: PlasmidDefinition, freeGrant = false) => {
        const existing = rap.ownedPlasmids.find(p => p.id === pDef.id);
        if (!existing) {
            const cost = freeGrant ? 0 : pDef.levels[0].adamCost;
            if (!freeGrant && rap.adam < cost) {
                announceRadio(`⚠️ ADAM insuficiente! ${pDef.name} Nív. 1 custa ${cost} ADAM (você possui ${rap.adam} ADAM).`);
                return;
            }
            const equippedCount = rap.ownedPlasmids.filter(p => p.equipped).length;
            const autoEquip = equippedCount < rap.geneBankSlots.plasmids;
            const sanLoss = Math.max(1, 5 - (hasAdamTolerance ? 1 : 0));
            const nextMaxSan = Math.max(0, character.derivedStats.SAN - sanLoss);
            const nextCurSan = Math.min(character.derivedStats.currentSAN, nextMaxSan);
            setCharacter(prev => ({
                ...prev,
                derivedStats: { ...prev.derivedStats, SAN: nextMaxSan, currentSAN: nextCurSan },
                rapture: {
                    ...(prev.rapture || DEFAULT_RAPTURE_DATA),
                    adam: rap.adam - cost,
                    ownedPlasmids: [...rap.ownedPlasmids, { id: pDef.id, level: 1, equipped: autoEquip, adamSpent: cost, sanCost: sanLoss }]
                }
            }));
            announceRadio(`🧬 ${pDef.name} Nível 1 instalado! (-${sanLoss} Sanidade Máxima permanente · faça teste de SAN 1/1D6!)${autoEquip ? ' · Ativo em slot.' : ''}`);
        } else if (existing.level < 3) {
            const nextLevel = (existing.level + 1) as 2 | 3;
            const lvlData = pDef.levels.find(l => l.level === nextLevel)!;
            const cost = freeGrant ? 0 : lvlData.adamCost;
            if (!freeGrant && rap.adam < cost) {
                announceRadio(`⚠️ ADAM insuficiente para evoluir ${pDef.name} ao Nív. ${nextLevel} (custa ${cost} ADAM).`);
                return;
            }
            const prevSpent = existing.adamSpent ?? getDefaultPlasmidCostUpTo(pDef, existing.level);
            updateRapture({
                adam: rap.adam - cost,
                ownedPlasmids: rap.ownedPlasmids.map(p =>
                    p.id === pDef.id ? { ...p, level: nextLevel, adamSpent: prevSpent + cost } : p
                )
            });
            announceRadio(`⚡ Upgrade Genético: ${pDef.name} evoluído para o NÍVEL ${nextLevel}! (Sem acréscimo de IS).`);
        }
    };

    const handleDowngradePlasmid = (pDef: PlasmidDefinition) => {
        const existing = rap.ownedPlasmids.find(p => p.id === pDef.id);
        if (!existing || existing.level <= 1) return;
        const currentLvlCost = pDef.levels.find(l => l.level === existing.level)?.adamCost || 0;
        const prevSpent = existing.adamSpent ?? getDefaultPlasmidCostUpTo(pDef, existing.level);
        const refund = Math.min(prevSpent, currentLvlCost);
        const prevLevel = (existing.level - 1) as 1 | 2;

        updateRapture({
            adam: rap.adam + refund,
            ownedPlasmids: rap.ownedPlasmids.map(p =>
                p.id === pDef.id ? { ...p, level: prevLevel, adamSpent: Math.max(0, prevSpent - refund) } : p
            )
        });
        announceRadio(`↩️ ${pDef.name} reduzido para o Nível ${prevLevel}${refund > 0 ? ` (+${refund} ADAM reembolsado)` : ''}.`);
    };

    const handleSellOrRemovePlasmid = (pDef: PlasmidDefinition) => {
        const existing = rap.ownedPlasmids.find(p => p.id === pDef.id);
        if (!existing) return;
        const refund = existing.adamSpent ?? getDefaultPlasmidCostUpTo(pDef, existing.level);
        const restoredSan = existing.sanCost ?? (hasAdamTolerance ? 4 : 5);
        const restoredMaxSan = Math.min(99, character.derivedStats.SAN + restoredSan);
        setCharacter(prev => ({
            ...prev,
            derivedStats: { ...prev.derivedStats, SAN: restoredMaxSan },
            rapture: {
                ...(prev.rapture || DEFAULT_RAPTURE_DATA),
                adam: rap.adam + refund,
                ownedPlasmids: rap.ownedPlasmids.filter(p => p.id !== pDef.id)
            }
        }));
        announceRadio(`♻️ ${pDef.name} removido (+${restoredSan} Sanidade Máxima restaurada)${refund > 0 ? ` · +${refund} ADAM devolvido!` : '.'}`);
    };

    const handleToggleEquipPlasmid = (plasmidId: string) => {
        const target = rap.ownedPlasmids.find(p => p.id === plasmidId);
        if (!target) return;
        if (!target.equipped) {
            const activeCount = rap.ownedPlasmids.filter(p => p.equipped).length;
            if (activeCount >= rap.geneBankSlots.plasmids) {
                announceRadio(`⚠️ Todos os ${rap.geneBankSlots.plasmids} slots de Plasmids estão ocupados! Desequipe um ou compre +1 slot no Gene Bank.`);
                return;
            }
        }
        updateRapture({
            ownedPlasmids: rap.ownedPlasmids.map(p => p.id === plasmidId ? { ...p, equipped: !p.equipped } : p)
        });
    };

    const handleBuyTonic = (tonicId: string, freeGrant = false) => {
        const tDef = raptureTonics.find(t => t.id === tonicId);
        if (!tDef || rap.ownedTonics.some(t => t.id === tonicId)) return;
        const cost = freeGrant ? 0 : tDef.adamCost;
        if (!freeGrant && rap.adam < cost) {
            announceRadio(`⚠️ ADAM insuficiente! ${tDef.name} custa ${cost} ADAM.`);
            return;
        }
        const slotKey = tDef.category === 'Físico' ? 'physicalTonics' : tDef.category === 'Engenharia' ? 'engineeringTonics' : 'combatTonics';
        const equippedInCat = rap.ownedTonics.filter(t => t.category === tDef.category && t.equipped).length;
        const autoEquip = equippedInCat < rap.geneBankSlots[slotKey];

        const baseSanCost = tDef.sanCost ?? 2;
        const sanLoss = Math.max(1, baseSanCost - (hasAdamTolerance ? 1 : 0));
        const nextMaxSan = Math.max(0, character.derivedStats.SAN - sanLoss);
        const nextCurSan = Math.min(character.derivedStats.currentSAN, nextMaxSan);
        setCharacter(prev => ({
            ...prev,
            derivedStats: { ...prev.derivedStats, SAN: nextMaxSan, currentSAN: nextCurSan },
            rapture: {
                ...(prev.rapture || DEFAULT_RAPTURE_DATA),
                adam: rap.adam - cost,
                ownedTonics: [...rap.ownedTonics, { id: tDef.id, category: tDef.category, equipped: autoEquip, adamSpent: cost, sanCost: sanLoss }]
            }
        }));
        announceRadio(`🧪 Tônico ${tDef.name} sintetizado! (-${sanLoss} Sanidade Máxima permanente)${autoEquip ? ' · Equipado no Gene Bank.' : ''}`);
    };

    const handleSellOrRemoveTonic = (tonicId: string) => {
        const existing = rap.ownedTonics.find(t => t.id === tonicId);
        const tDef = raptureTonics.find(t => t.id === tonicId);
        if (!existing || !tDef) return;
        const refund = existing.adamSpent ?? tDef.adamCost;
        const restoredSan = existing.sanCost ?? Math.max(1, (tDef.sanCost ?? 2) - (hasAdamTolerance ? 1 : 0));
        const restoredMaxSan = Math.min(99, character.derivedStats.SAN + restoredSan);

        setCharacter(prev => ({
            ...prev,
            derivedStats: { ...prev.derivedStats, SAN: restoredMaxSan },
            rapture: {
                ...(prev.rapture || DEFAULT_RAPTURE_DATA),
                adam: rap.adam + refund,
                ownedTonics: rap.ownedTonics.filter(t => t.id !== tonicId)
            }
        }));
        announceRadio(`♻️ Tônico ${tDef.name} vendido/removido (+${restoredSan} Sanidade Máxima restaurada)${refund > 0 ? ` · +${refund} ADAM devolvido!` : '.'}`);
    };

    const handleTriggerScrounger = () => {
        const curLuck = character.derivedStats.currentLUCK ?? character.derivedStats.LUCK;
        if (curLuck < 5) {
            announceRadio('⚠️ Sorte insuficiente para acionar Scrounger (exige 5 pontos de Sorte).');
            return;
        }
        const findHypo = Math.random() < 0.5;
        const bullets = Math.floor(Math.random() * 4) + 1;
        setCharacter(prev => ({
            ...prev,
            derivedStats: { ...prev.derivedStats, currentLUCK: curLuck - 5 }
        }));
        announceRadio(
            findHypo
                ? '🔍 Scrounger (-5 Sorte): Você encontrou +1 EVE Hypo escondida na sala!'
                : `🔍 Scrounger (-5 Sorte): Você encontrou +${bullets} balas extras no compartimento!`
        );
    };

    const handleToggleEquipTonic = (tonicId: string) => {
        const target = rap.ownedTonics.find(t => t.id === tonicId);
        if (!target) return;
        const slotKey = target.category === 'Físico' ? 'physicalTonics' : target.category === 'Engenharia' ? 'engineeringTonics' : 'combatTonics';
        if (!target.equipped) {
            const equippedInCat = rap.ownedTonics.filter(t => t.category === target.category && t.equipped).length;
            if (equippedInCat >= rap.geneBankSlots[slotKey]) {
                announceRadio(`⚠️ Slots de Tônicos (${target.category}) cheios (${rap.geneBankSlots[slotKey]})!`);
                return;
            }
        }
        updateRapture({
            ownedTonics: rap.ownedTonics.map(t => t.id === tonicId ? { ...t, equipped: !t.equipped } : t)
        });
    };

    const handleExpandSlot = (slotKey: keyof RaptureData['geneBankSlots']) => {
        if (rap.adam < 100) {
            announceRadio('⚠️ Expandir um slot no Gene Bank exige 100 ADAM!');
            return;
        }
        updateRapture({
            adam: rap.adam - 100,
            geneBankSlots: {
                ...rap.geneBankSlots,
                [slotKey]: rap.geneBankSlots[slotKey] + 1
            }
        });
        announceRadio('🔓 Novo Slot Genético desbloqueado no Gene Bank (-100 ADAM)!');
    };

    const handleRefundSlot = (slotKey: keyof RaptureData['geneBankSlots']) => {
        const currentMax = rap.geneBankSlots[slotKey];
        if (currentMax <= 2) return;
        const nextMax = currentMax - 1;

        let nextPlasmids = rap.ownedPlasmids;
        let nextTonics = rap.ownedTonics;

        if (slotKey === 'plasmids') {
            let count = 0;
            nextPlasmids = rap.ownedPlasmids.map(p => {
                if (p.equipped) {
                    count++;
                    if (count > nextMax) return { ...p, equipped: false };
                }
                return p;
            });
        } else {
            const cat = slotKey === 'physicalTonics' ? 'Físico' : slotKey === 'engineeringTonics' ? 'Engenharia' : 'Combate';
            let count = 0;
            nextTonics = rap.ownedTonics.map(t => {
                if (t.category === cat && t.equipped) {
                    count++;
                    if (count > nextMax) return { ...t, equipped: false };
                }
                return t;
            });
        }

        updateRapture({
            adam: rap.adam + 100,
            ownedPlasmids: nextPlasmids,
            ownedTonics: nextTonics,
            geneBankSlots: {
                ...rap.geneBankSlots,
                [slotKey]: nextMax
            }
        });
        announceRadio('↩️ Slot extra removido do Gene Bank (+100 ADAM reembolsados)!');
    };

    const handleLittleSisterAction = (action: 'rescue' | 'harvest') => {
        if (action === 'rescue') {
            const nextCount = (rap.littleSistersRescued || 0) + 1;
            const tenenbaumBonus = nextCount % 3 === 0 ? 100 : 0;
            const firstRescueSan = nextCount === 1 ? Math.floor(Math.random() * 4) + 1 : 0;
            const nextSan = Math.min(character.derivedStats.SAN, character.derivedStats.currentSAN + firstRescueSan);

            setCharacter(prev => ({
                ...prev,
                derivedStats: { ...prev.derivedStats, currentSAN: nextSan },
                rapture: {
                    ...(prev.rapture || DEFAULT_RAPTURE_DATA),
                    adam: rap.adam + 80 + tenenbaumBonus,
                    littleSistersRescued: nextCount
                }
            }));

            announceRadio(
                `🕊️ Little Sister SALVA! +80 ADAM${firstRescueSan > 0 ? ` · +${firstRescueSan} SAN (esperança em Rapture!)` : ''}${tenenbaumBonus > 0 ? ' · 🎁 Pacote da Dra. Tenenbaum recebido (+100 ADAM bônus + 1 Tônico raro)!' : ''}`
            );
        } else {
            const sanLoss = Math.floor(Math.random() * 10) + 1;
            const nextMaxSan = Math.max(0, character.derivedStats.SAN - 5);
            const nextSan = Math.max(0, Math.min(nextMaxSan, character.derivedStats.currentSAN - sanLoss));
            setCharacter(prev => ({
                ...prev,
                derivedStats: {
                    ...prev.derivedStats,
                    SAN: nextMaxSan,
                    currentSAN: nextSan
                },
                rapture: {
                    ...(prev.rapture || DEFAULT_RAPTURE_DATA),
                    adam: rap.adam + 160,
                    littleSistersHarvested: (rap.littleSistersHarvested || 0) + 1
                }
            }));
            announceRadio(`🩸 Little Sister COLHIDA... +160 ADAM brutos · -${sanLoss} SAN (1D10) e -5 na Sanidade Máxima permanente!`);
        }
    };

    const handleRollPsychosis = () => {
        const d4 = Math.floor(Math.random() * 4) + 1;
        const entry = rapturePsychosisTable[d4 - 1];
        const logLine = `[Psicose 1D4=${d4}] ${entry.title}: ${entry.effect}`;
        updateRapture({
            geneticEchoLog: [logLine, ...(rap.geneticEchoLog || []).slice(0, 7)]
        });
        announceRadio(`🧠 PSICOSE DE RAPTURE (${entry.title}): ${entry.effect}`);
    };

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const scale = Math.min(1, 400 / img.width);
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    setCharacter(prev => ({
                        ...prev,
                        basicInfo: { ...prev.basicInfo, photo: canvas.toDataURL('image/jpeg', 0.82) }
                    }));
                }
            };
            img.src = reader.result as string;
        };
        reader.readAsDataURL(file);
    };

    const { totalOccUsed, totalArchUsed, totalPersUsed } = useMemo(() => {
        let occ = 0;
        let arch = 0;
        let pers = 0;
        for (const s of character.skills) {
            occ += s.occupationPoints;
            arch += s.archetypePoints || 0;
            if (s.name !== 'Nível de Crédito') pers += s.personalPoints;
        }
        return { totalOccUsed: occ, totalArchUsed: arch, totalPersUsed: pers };
    }, [character.skills]);

    const filteredNonOccSkills = useMemo(() => {
        const lowerSearch = skillSearch.toLowerCase();
        return character.skills
            .filter(sk => !character.selectedOccupationSkills.includes(sk.name))
            .filter(sk => sk.name.toLowerCase().includes(lowerSearch))
            .sort((a, b) => {
                const archDiff = Number(isArchetypeSkill(b.name)) - Number(isArchetypeSkill(a.name));
                if (archDiff !== 0) return archDiff;
                return a.name.localeCompare(b.name, 'pt-BR');
            });
    }, [character.skills, character.selectedOccupationSkills, skillSearch, character.archetype]);

    const occSelectedCount = character.selectedOccupationSkills.filter(s => s !== 'Nível de Crédito').length;
    const missingOccChoices = Math.max(0, 8 - occSelectedCount);

    return (
        <div className={styles.raptureRoot}>
            {/* ==================== TOP ART DECO MARQUEE ==================== */}
            <header className={styles.marqueeHeader}>
                <div className={styles.topUtilityBar}>
                    <Link href="/" className={styles.brassBtn}>
                        <Anchor size={14} /> ← Batisfera (Galeria)
                    </Link>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        {lastCachedAt && (
                            <span style={{ fontSize: '11px', color: 'var(--rap-muted)', letterSpacing: '0.08em' }}>
                                ✓ Sincronizado às {lastCachedAt}
                            </span>
                        )}
                        <a
                            href="/rapture-pulp-jogadores.html"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.ghostBtn}
                        >
                            <BookOpen size={14} /> Guia do Jogador
                        </a>
                        <button type="button" className={styles.ghostBtn} onClick={() => setShowBookSheetModal(true)}>
                            <BookOpen size={14} /> Ficha Clássica
                        </button>
                        <button type="button" className={styles.brassBtn} onClick={() => downloadBookStylePdf(character)}>
                            <Download size={14} /> Exportar PDF
                        </button>
                        <button type="button" className={styles.cyanBtn} onClick={handleSave} disabled={isSaving}>
                            <Save size={14} /> {isSaving ? 'Gravando...' : 'Salvar Cidadão'}
                        </button>
                    </div>
                </div>

                <div className={styles.marqueeCenter}>
                    {/* Art Deco Rapture Skyline SVG */}
                    <svg viewBox="0 0 300 54" className={styles.skylineSvg} aria-hidden="true">
                        <g fill="none" stroke="#c9a24d" strokeWidth="1.3">
                            <path d="M10 50 L290 50" />
                            <path d="M150 4 L150 50 M138 14 L138 50 M162 14 L162 50" />
                            <rect x="142" y="12" width="16" height="38" fill="rgba(201,162,77,0.15)" />
                            <polygon points="150,2 142,12 158,12" fill="#c9a24d" />
                            <rect x="112" y="22" width="18" height="28" fill="rgba(0,229,255,0.08)" />
                            <rect x="170" y="22" width="18" height="28" fill="rgba(0,229,255,0.08)" />
                            <rect x="84" y="31" width="18" height="19" />
                            <rect x="198" y="31" width="18" height="19" />
                            <path d="M45 50 L60 36 L75 50 M225 50 L240 36 L255 50" />
                        </g>
                    </svg>
                    <h1 className={styles.brandTitle}>
                        {character.basicInfo.name ? character.basicInfo.name : 'Call of Rapture'}
                    </h1>
                    <p className={styles.brandSubtitle}>
                        {character.archetype ? `${character.archetype} · ` : ''}
                        {rap.district} · Dezembro de 1958
                    </p>
                </div>

                {/* ==================== ALWAYS-ON BIOSHOCK VITALS HUD ==================== */}
                <div className={styles.vitalsHud}>
                    <div className={styles.vitalsGrid}>
                        {/* 1. VIDA (PV) */}
                        <div className={styles.vitalCard}>
                            <div className={styles.vitalTop}>
                                <span className={styles.vitalLabel}>
                                    <Heart size={13} color="#ef4444" /> Vida (PV Pulp)
                                </span>
                                <span className={styles.vitalNumber}>
                                    {character.derivedStats.currentHP} <small style={{ fontSize: '13px', color: '#9ca3af' }}>/ {character.derivedStats.HP}</small>
                                </span>
                            </div>
                            <div className={styles.gaugeTrack}>
                                <div
                                    className={styles.gaugeFillHp}
                                    style={{ width: `${Math.min(100, (character.derivedStats.currentHP / Math.max(1, character.derivedStats.HP)) * 100)}%` }}
                                />
                            </div>
                            <div className={styles.vitalControls}>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                    <button
                                        type="button"
                                        className={styles.miniBtn}
                                        onClick={() => setCharacter(p => ({ ...p, derivedStats: { ...p.derivedStats, currentHP: Math.max(0, p.derivedStats.currentHP - 1) } }))}
                                    >-1</button>
                                    <button
                                        type="button"
                                        className={styles.miniBtn}
                                        onClick={() => setCharacter(p => ({ ...p, derivedStats: { ...p.derivedStats, currentHP: Math.min(p.derivedStats.HP, p.derivedStats.currentHP + 1) } }))}
                                    >+1</button>
                                    {totalArmor > 0 && (
                                        <span className={styles.splicingBadgeStable} title="Redução de dano físico ativa">
                                            Blindagem {totalArmor}
                                        </span>
                                    )}
                                </div>
                                <button type="button" className={styles.miniBtnCrimson} onClick={handleUseFirstAidKit} title="Cura 1D6+1 PV (+1D4 com Medical Expert)">
                                    + Kit Médico
                                </button>
                            </div>
                        </div>

                        {/* 2. EVE (ENERGIA GENÉTICA) */}
                        <div className={styles.vitalCard} style={{ borderColor: '#00e5ff' }}>
                            <div className={styles.vitalTop}>
                                <span className={styles.vitalLabel} style={{ color: '#7ef4ff' }}>
                                    <Syringe size={13} color="#00e5ff" /> Reserva de EVE
                                </span>
                                <span className={styles.vitalNumber} style={{ color: '#7ef4ff' }}>
                                    {currentEve} <small style={{ fontSize: '13px', color: '#7da5ad' }}>/ {maxEve}</small>
                                </span>
                            </div>
                            <div className={styles.gaugeTrack}>
                                <div
                                    className={styles.gaugeFillEve}
                                    style={{ width: `${Math.min(100, (currentEve / Math.max(1, maxEve)) * 100)}%` }}
                                />
                            </div>
                            <div className={styles.vitalControls}>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                    <button type="button" className={styles.miniBtn} onClick={() => updateRapture({ eveCurrent: Math.max(0, currentEve - 1) })}>-1</button>
                                    <button type="button" className={styles.miniBtn} onClick={() => updateRapture({ eveCurrent: Math.min(maxEve, currentEve + 1) })}>+1</button>
                                    <button type="button" className={styles.miniBtnCrimson} onClick={handleForceEveWithBlood} title="Forçar EVE: -2 PV e -1 SAN para +1 EVE">
                                        Sangue
                                    </button>
                                </div>
                                <button type="button" className={styles.miniBtnCyan} onClick={handleInjectEveHypo} title="Injeta Seringa de EVE (+1D6+2)">
                                    + EVE Hypo
                                </button>
                            </div>
                        </div>

                        {/* 3. SANIDADE (UNIFICADA COM SPLICING) */}
                        <div className={styles.vitalCard}>
                            <div className={styles.vitalTop}>
                                <span className={styles.vitalLabel}>
                                    <Brain size={13} color="#4a8c84" /> Sanidade
                                </span>
                                <span className={styles.vitalNumber}>
                                    {character.derivedStats.currentSAN} <small style={{ fontSize: '13px', color: '#9ca3af' }}>/ {character.derivedStats.SAN}</small>
                                </span>
                            </div>
                            <div className={styles.gaugeTrack}>
                                <div
                                    className={styles.gaugeFillSan}
                                    style={{ width: `${Math.min(100, (character.derivedStats.currentSAN / Math.max(1, character.derivedStats.SAN)) * 100)}%` }}
                                />
                            </div>
                            <div className={styles.vitalControls}>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                    <button
                                        type="button"
                                        className={styles.miniBtn}
                                        onClick={() => setCharacter(p => ({ ...p, derivedStats: { ...p.derivedStats, currentSAN: Math.max(0, p.derivedStats.currentSAN - 1) } }))}
                                    >-1</button>
                                    <button
                                        type="button"
                                        className={styles.miniBtn}
                                        onClick={() => setCharacter(p => ({ ...p, derivedStats: { ...p.derivedStats, currentSAN: Math.min(character.derivedStats.SAN, p.derivedStats.currentSAN + 1) } }))}
                                    >+1</button>
                                </div>
                                <span
                                    className={
                                        inWithdrawalRisk
                                            ? styles.splicingBadgeDegen
                                            : hasGeneticMods
                                                ? styles.splicingBadgeCraving
                                                : styles.splicingBadgeStable
                                    }
                                    title="Cada Plasmid reduz -5 SAN Máx e cada Tônico -2 SAN Máx (-1 com Tolerância ao ADAM). Com 3+ modificações ou SAN < metade, entra em abstinência após 12h sem se injetar."
                                >
                                    {inWithdrawalRisk
                                        ? `Abstinência 12h · -${totalSanPenalty} Máx`
                                        : hasGeneticMods
                                            ? `-${totalSanPenalty} SAN Máx (${totalGeneticMods} mods)`
                                            : 'Sem Splicing'}
                                </span>
                            </div>
                        </div>

                        {/* 4. ADAM & SORTE PULP */}
                        <div className={styles.vitalCard} style={{ borderColor: '#ff2a5f' }}>
                            <div className={styles.vitalTop}>
                                <span className={styles.vitalLabel} style={{ color: '#fda4af' }}>
                                    <Dna size={13} color="#ff2a5f" /> ADAM &amp; Sorte
                                </span>
                                <span className={styles.vitalNumber} style={{ color: '#fda4af' }}>
                                    {rap.adam} <small style={{ fontSize: '11px', color: '#fecdd3' }}>ADAM</small>
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#e9dfc4', padding: '1px 0' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                    <Clover size={12} color="#f4d98c" /> Sorte Pulp: <strong>{character.derivedStats.currentLUCK ?? character.derivedStats.LUCK}</strong>
                                </span>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                    <button
                                        type="button"
                                        className={styles.miniBtn}
                                        onClick={() => setCharacter(p => ({
                                            ...p,
                                            derivedStats: { ...p.derivedStats, currentLUCK: Math.max(0, (p.derivedStats.currentLUCK ?? p.derivedStats.LUCK) - 1) }
                                        }))}
                                    >-1 Sorte</button>
                                    <button
                                        type="button"
                                        className={styles.miniBtn}
                                        onClick={() => setCharacter(p => ({
                                            ...p,
                                            derivedStats: { ...p.derivedStats, currentLUCK: Math.min(99, (p.derivedStats.currentLUCK ?? p.derivedStats.LUCK) + 1) }
                                        }))}
                                    >+1</button>
                                </div>
                            </div>
                            <div className={styles.vitalControls}>
                                <button type="button" className={styles.miniBtn} onClick={() => updateRapture({ adam: Math.max(0, rap.adam - 10) })}>-10 ADAM</button>
                                <button type="button" className={styles.miniBtnCrimson} onClick={() => updateRapture({ adam: rap.adam + 20 })}>+20 ADAM</button>
                                <button type="button" className={styles.miniBtnCyan} onClick={() => setActiveTab('genebank')}>
                                    Gene Bank →
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {radioMessage && (
                    <div className={styles.radioToast}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                            <Radio size={17} color="#00e5ff" />
                            <span><strong>FREQUÊNCIA RAPTURE:</strong> {radioMessage}</span>
                        </span>
                        <button type="button" className={styles.miniBtn} onClick={() => setRadioMessage(null)}>✕</button>
                    </div>
                )}
            </header>

            {/* ==================== ART DECO TABS RIBBON ==================== */}
            <nav className={styles.decoTabs}>
                <button
                    type="button"
                    className={`${styles.decoTab} ${activeTab === 'citizen' ? styles.decoTabActive : ''}`}
                    onClick={() => setActiveTab('citizen')}
                >
                    01 · Cidadão &amp; Arquétipo
                </button>
                <button
                    type="button"
                    className={`${styles.decoTab} ${activeTab === 'genebank' ? styles.decoTabActive : ''}`}
                    onClick={() => setActiveTab('genebank')}
                >
                    <Dna size={14} color="#ff2a5f" /> 02 · Gene Bank ({rap.ownedPlasmids.length}P / {rap.ownedTonics.length}T)
                </button>
                <button
                    type="button"
                    className={`${styles.decoTab} ${activeTab === 'skills' ? styles.decoTabActive : ''}`}
                    onClick={() => setActiveTab('skills')}
                >
                    03 · Perícias Pulp {missingOccChoices > 0 ? `(!${missingOccChoices})` : ''}
                </button>
                <button
                    type="button"
                    className={`${styles.decoTab} ${activeTab === 'arsenal' ? styles.decoTabActive : ''}`}
                    onClick={() => setActiveTab('arsenal')}
                >
                    <Wrench size={14} /> 04 · Power to the People
                </button>
                <button
                    type="button"
                    className={`${styles.decoTab} ${activeTab === 'archives' ? styles.decoTabActive : ''}`}
                    onClick={() => setActiveTab('archives')}
                >
                    05 · Diários &amp; Bestiário
                </button>
            </nav>

            {/* ==================== TAB CONTENT WORKSPACE ==================== */}
            <main className={styles.workspace}>
                {/* ==================== TAB 1: CIDADÃO, ARQUÉTIPO, TALENTOS & ATRIBUTOS ==================== */}
                {activeTab === 'citizen' && (
                    <div className="fade-in">
                        <section className={styles.decoPanel}>
                            <div className={styles.sectionBanner}>
                                <h2 className={styles.sectionTitle}>Registro Civil do Conselho de Rapture</h2>
                                <span style={{ fontSize: '11px', color: 'var(--rap-muted)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                                    Véspera da Guerra Civil · Dezembro de 1958
                                </span>
                            </div>

                            <div className={styles.citizenLayout}>
                                <div className="grid grid-2">
                                    <div>
                                        <label>Nome do Cidadão</label>
                                        <input
                                            type="text"
                                            placeholder="Ex: Jack Wynand, Dra. Eleanor Vance..."
                                            value={character.basicInfo.name}
                                            onChange={(e) => setCharacter(p => ({ ...p, basicInfo: { ...p.basicInfo, name: e.target.value } }))}
                                        />
                                    </div>
                                    <div>
                                        <label>Jogador</label>
                                        <input
                                            type="text"
                                            placeholder="Seu nome"
                                            value={character.basicInfo.player}
                                            onChange={(e) => setCharacter(p => ({ ...p, basicInfo: { ...p.basicInfo, player: e.target.value } }))}
                                        />
                                    </div>

                                    <div>
                                        <label>Ocupação em Rapture</label>
                                        <div style={{ display: 'flex', gap: '6px' }}>
                                            <input
                                                type="text"
                                                readOnly
                                                value={character.basicInfo.occupation}
                                                placeholder="Selecionar ocupação..."
                                                onClick={() => setShowOccupationModal(true)}
                                                style={{ cursor: 'pointer' }}
                                            />
                                            <button type="button" className={styles.brassBtn} onClick={() => setShowOccupationModal(true)}>
                                                Escolher
                                            </button>
                                            {character.basicInfo.occupation && (
                                                <button
                                                    type="button"
                                                    className={styles.miniBtnCrimson}
                                                    title="Remover ocupação selecionada"
                                                    onClick={() => setCharacter(p => ({
                                                        ...p,
                                                        basicInfo: { ...p.basicInfo, occupation: '' },
                                                        selectedOccupationSkills: [],
                                                        skills: p.skills.map(s => ({ ...s, occupationPoints: 0, minOccupationPoints: undefined }))
                                                    }))}
                                                >
                                                    ✕
                                                </button>
                                            )}
                                        </div>
                                        {character.basicInfo.occupation && getOccupationObj(character.basicInfo.occupation) && (
                                            <div style={{ marginTop: '6px', padding: '8px 10px', background: 'rgba(2,12,17,0.8)', borderLeft: '2px solid var(--rap-brass)', fontSize: '12px', color: '#cde3e7' }}>
                                                <div><strong>Fórmula:</strong> {getOccupationObj(character.basicInfo.occupation)!.skillPoints} ({character.occupationSkillPoints} pts) · <strong>Crédito:</strong> {getOccupationObj(character.basicInfo.occupation)!.creditRating}</div>
                                                {missingOccChoices > 0 && (
                                                    <button
                                                        type="button"
                                                        className={styles.cyanBtn}
                                                        style={{ marginTop: '6px', padding: '5px 10px', fontSize: '11px' }}
                                                        onClick={() => setShowOccupationSkillsModal(true)}
                                                    >
                                                        + Completar {missingOccChoices} Escolha(s) da Ocupação
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <label>Distrito de Atuação</label>
                                        <select
                                            value={rap.district}
                                            onChange={(e) => updateRapture({ district: e.target.value })}
                                        >
                                            {raptureDistricts.map(d => (
                                                <option key={d.name} value={d.name}>{d.name}</option>
                                            ))}
                                        </select>
                                        <div style={{ fontSize: '11px', color: 'var(--rap-muted)', marginTop: '4px', fontStyle: 'italic' }}>
                                            {raptureDistricts.find(d => d.name === rap.district)?.vibe}
                                        </div>
                                    </div>

                                    <div>
                                        <label>Aliança / Facção em 1958</label>
                                        <select
                                            value={rap.faction}
                                            onChange={(e) => updateRapture({ faction: e.target.value })}
                                        >
                                            {raptureFactions.map(f => (
                                                <option key={f.name} value={f.name}>{f.name}</option>
                                            ))}
                                        </select>
                                        <div style={{ fontSize: '11px', color: 'var(--rap-brass)', marginTop: '4px' }}>
                                            {raptureFactions.find(f => f.name === rap.faction)?.motto}
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '90px 1fr', gap: '8px' }}>
                                        <div>
                                            <label>Idade</label>
                                            <input
                                                type="number"
                                                min={16}
                                                max={90}
                                                value={character.basicInfo.age}
                                                onChange={(e) => setCharacter(p => ({ ...p, basicInfo: { ...p.basicInfo, age: parseInt(e.target.value) || 25 } }))}
                                            />
                                        </div>
                                        <div>
                                            <label>Origem (Superfície / Rapture)</label>
                                            <input
                                                type="text"
                                                value={character.basicInfo.birthplace}
                                                placeholder="Ex: Nova York (desceu em 1949)"
                                                onChange={(e) => setCharacter(p => ({ ...p, basicInfo: { ...p.basicInfo, birthplace: e.target.value } }))}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <label className={styles.portholePhoto} title="Enviar fotografia 1958">
                                    {character.basicInfo.photo ? (
                                        <img src={character.basicInfo.photo} alt="Retrato do Cidadão" />
                                    ) : (
                                        <div style={{ padding: '12px', color: 'var(--rap-brass)' }}>
                                            <Anchor size={28} style={{ margin: '0 auto 8px', opacity: 0.7 }} />
                                            <div style={{ fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                                                Retrato da Batisfera<br />(Clique para enviar)
                                            </div>
                                        </div>
                                    )}
                                    <input type="file" accept="image/*" onChange={handlePhotoUpload} />
                                </label>
                            </div>
                        </section>

                        {/* ARQUÉTIPO DE RAPTURE (+100 PONTOS) */}
                        <section className={styles.decoPanel}>
                            <div className={styles.sectionBanner}>
                                <h2 className={styles.sectionTitle}>
                                    <Sparkles size={18} color="#00e5ff" /> Arquétipo Pulp de Rapture (+100 Pontos)
                                </h2>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: '12px', color: '#7ef4ff' }}>
                                        Clique para selecionar (clique novamente para remover)
                                    </span>
                                    {character.archetype && (
                                        <button
                                            type="button"
                                            className={styles.miniBtnCrimson}
                                            onClick={() => setCharacter(p => ({
                                                ...p,
                                                archetype: '',
                                                skills: p.skills.map(s => ({ ...s, archetypePoints: 0 }))
                                            }))}
                                        >
                                            ✕ Limpar Arquétipo
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(295px, 1fr))', gap: '12px' }}>
                                {raptureArchetypes.map(arch => {
                                    const selected = character.archetype === arch.name;
                                    return (
                                        <div
                                            key={arch.id}
                                            onClick={() => setCharacter(p => ({
                                                ...p,
                                                archetype: selected ? '' : arch.name,
                                                archetypeSkillPoints: 100,
                                                skills: selected ? p.skills.map(s => ({ ...s, archetypePoints: 0 })) : p.skills
                                            }))}
                                            style={{
                                                padding: '14px',
                                                cursor: 'pointer',
                                                background: selected ? 'rgba(0, 229, 255, 0.11)' : 'rgba(3, 14, 20, 0.9)',
                                                border: selected ? '2px solid #00e5ff' : '1px solid rgba(201, 162, 77, 0.45)',
                                                boxShadow: selected ? '0 0 18px rgba(0, 229, 255, 0.25)' : 'none',
                                                transition: 'all 0.18s ease'
                                            }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                                <strong style={{ color: selected ? '#7ef4ff' : '#f4d98c', fontSize: '15px' }}>{arch.name}</strong>
                                                {selected && <Check size={16} color="#00e5ff" />}
                                            </div>
                                            <p style={{ fontSize: '12px', color: '#b7d3d9', lineHeight: 1.4, marginBottom: '8px' }}>{arch.description}</p>
                                            <div style={{ fontSize: '11px', color: 'var(--rap-brass)' }}>
                                                <strong>Perícias:</strong> {arch.skills.join(', ')}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* 2 TALENTOS PULP DE RAPTURE */}
                        <section className={styles.decoPanel}>
                            <div className={styles.sectionBanner}>
                                <h2 className={styles.sectionTitle}>
                                    Talentos Pulp de Rapture ({character.pulpTalents?.length || 0} / 2 selecionados)
                                </h2>
                                <span style={{ fontSize: '12px', color: 'var(--rap-muted)' }}>
                                    Tolerância ao ADAM (-2 IS) e Reserva de EVE Ampliada (+4 EVE) são aplicados automaticamente!
                                </span>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '10px' }}>
                                {raptureTalents.map(talent => {
                                    const active = character.pulpTalents?.includes(talent.id) ?? false;
                                    const maxReached = !active && (character.pulpTalents?.length || 0) >= 2;
                                    return (
                                        <div
                                            key={talent.id}
                                            onClick={() => {
                                                if (maxReached) return;
                                                const cur = character.pulpTalents || [];
                                                const next = active ? cur.filter(id => id !== talent.id) : [...cur, talent.id];
                                                setCharacter(p => ({ ...p, pulpTalents: next }));
                                            }}
                                            style={{
                                                padding: '12px',
                                                cursor: maxReached ? 'not-allowed' : 'pointer',
                                                opacity: maxReached ? 0.45 : 1,
                                                background: active ? 'rgba(201, 162, 77, 0.16)' : 'rgba(3, 14, 19, 0.9)',
                                                border: active ? '1.5px solid #f4d98c' : '1px solid rgba(201, 162, 77, 0.35)'
                                            }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                                <strong style={{ color: '#f4d98c', fontSize: '14px' }}>{talent.name}</strong>
                                                <span style={{ fontSize: '10px', padding: '2px 6px', border: '1px solid var(--rap-brass)', color: 'var(--rap-brass-light)', textTransform: 'uppercase' }}>
                                                    {talent.category}
                                                </span>
                                            </div>
                                            <p style={{ fontSize: '12px', color: '#cde3e7', lineHeight: 1.35 }}>{talent.description}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* 8 CARACTERÍSTICAS EM PLACAS OCTOGONAIS DE LATÃO */}
                        <section className={styles.decoPanel}>
                            <div className={styles.sectionBanner}>
                                <h2 className={styles.sectionTitle}>Características &amp; Atributo Principal Pulp</h2>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                                    <select
                                        value={rap.coreCharacteristic || 'INT'}
                                        onChange={(e) => updateRapture({ coreCharacteristic: e.target.value as keyof Characteristics })}
                                        style={{ width: 'auto', padding: '6px 10px', fontSize: '12px' }}
                                        title="Atributo Principal que recebe (1D6 + 13) × 5 na rolagem Pulp"
                                    >
                                        <option value="STR">Principal: FOR</option>
                                        <option value="CON">Principal: CON</option>
                                        <option value="DEX">Principal: DES</option>
                                        <option value="APP">Principal: APA</option>
                                        <option value="INT">Principal: INT</option>
                                        <option value="POW">Principal: POD</option>
                                    </select>
                                    <button type="button" className={styles.cyanBtn} onClick={handleRollPulpAttributes}>
                                        <Dices size={15} /> Rolar Atributos Pulp (1D6+13×5)
                                    </button>
                                </div>
                            </div>

                            <div className={styles.statsOctagonGrid}>
                                {(
                                    [
                                        ['STR', 'FOR · Força'],
                                        ['CON', 'CON · Constit.'],
                                        ['SIZ', 'TAM · Tamanho'],
                                        ['DEX', 'DES · Destreza'],
                                        ['APP', 'APA · Aparência'],
                                        ['INT', 'INT · Intelig.'],
                                        ['POW', 'POD · Poder'],
                                        ['EDU', 'EDU · Educação']
                                    ] as [keyof Characteristics, string][]
                                ).map(([key, label]) => {
                                    const val = character.characteristics[key];
                                    const isCore = rap.coreCharacteristic === key;
                                    return (
                                        <div key={key} className={`${styles.statPlaque} ${isCore ? styles.statPlaqueCore : ''}`}>
                                            <div className={styles.statPlaqueName}>
                                                {label} {isCore ? '★' : ''}
                                            </div>
                                            <input
                                                type="number"
                                                min={0}
                                                max={99}
                                                value={val}
                                                onChange={(e) => updateCharacteristic(key, parseInt(e.target.value) || 0)}
                                                className={styles.statPlaqueInput}
                                            />
                                            <div className={styles.statPlaqueSubs}>
                                                <span>Bom (½): <strong>{Math.floor(val / 2)}</strong></span>
                                                <span>Ext (⅕): <strong>{Math.floor(val / 5)}</strong></span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px', marginTop: '16px' }}>
                                <div className={styles.slotBankBox}>
                                    <div style={{ fontSize: '11px', color: 'var(--rap-brass)', textTransform: 'uppercase' }}>Taxa de Movimento</div>
                                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>
                                        {effectiveMov} {isTonicEquipped('sports-boost') && <small style={{ color: '#00e5ff', fontSize: '11px' }}>(+1 SportsBoost)</small>}
                                    </div>
                                </div>
                                <div className={styles.slotBankBox}>
                                    <div style={{ fontSize: '11px', color: 'var(--rap-brass)', textTransform: 'uppercase' }}>Bônus de Dano</div>
                                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>{character.derivedStats.damageBonus}</div>
                                </div>
                                <div className={styles.slotBankBox}>
                                    <div style={{ fontSize: '11px', color: 'var(--rap-brass)', textTransform: 'uppercase' }}>Corpo (Build)</div>
                                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>{character.derivedStats.build}</div>
                                </div>
                                <div className={styles.slotBankBox}>
                                    <div style={{ fontSize: '11px', color: 'var(--rap-brass)', textTransform: 'uppercase' }}>Armadura Física</div>
                                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#5eead4' }}>{totalArmor} pts</div>
                                </div>
                            </div>
                        </section>
                    </div>
                )}

                {/* ==================== TAB 2: GENE BANK (ADAM, PLASMIDS, TÔNICOS & SPLICING) ==================== */}
                {activeTab === 'genebank' && (
                    <div className="fade-in">
                        {/* LITTLE SISTERS & COLHEITA DE ADAM */}
                        <section className={styles.decoPanel} style={{ borderColor: '#ff2a5f' }}>
                            <div className={styles.sectionBanner} style={{ borderBottomColor: '#ff2a5f' }}>
                                <h2 className={styles.sectionTitle} style={{ color: '#fecdd3' }}>
                                    <Dna size={20} color="#ff2a5f" /> Terminal Gene Bank &amp; Colheita de ADAM
                                </h2>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: '12px', color: '#fda4af', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                        🧬 Reserva de ADAM:
                                    </span>
                                    <input
                                        type="number"
                                        min={0}
                                        value={rap.adam}
                                        onChange={(e) => updateRapture({ adam: Math.max(0, parseInt(e.target.value) || 0) })}
                                        style={{ width: '95px', textAlign: 'center', fontWeight: 700, color: '#fecdd3', borderColor: '#ff2a5f' }}
                                        title="Editar quantidade de ADAM manualmente"
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px', marginBottom: '18px' }}>
                                <div className={styles.slotBankBox} style={{ borderColor: '#2dd4bf' }}>
                                    <strong style={{ color: '#5eead4', display: 'block', marginBottom: '4px' }}>
                                        Salvar Little Sister (Rescue) · Salvas: {rap.littleSistersRescued || 0}
                                    </strong>
                                    <p style={{ fontSize: '12px', color: '#b7d3d9', marginBottom: '10px' }}>
                                        Concede <strong>+80 ADAM</strong> sem perda de Sanidade (+1D4 SAN na 1ª vez). A cada 3 salvas, Dra. Tenenbaum envia <strong>+100 ADAM bônus</strong>!
                                    </p>
                                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap' }}>
                                        <button type="button" className={styles.cyanBtn} onClick={() => handleLittleSisterAction('rescue')}>
                                            🕊️ Salvar (+80 ADAM)
                                        </button>
                                        {(rap.littleSistersRescued || 0) > 0 && (
                                            <button
                                                type="button"
                                                className={styles.miniBtn}
                                                title="Desfazer última Little Sister salva"
                                                onClick={() => {
                                                    const cur = rap.littleSistersRescued || 0;
                                                    const hadBonus = cur % 3 === 0 ? 100 : 0;
                                                    updateRapture({
                                                        littleSistersRescued: cur - 1,
                                                        adam: Math.max(0, rap.adam - 80 - hadBonus)
                                                    });
                                                    announceRadio('↩️ Contagem de Little Sister salva desfeita.');
                                                }}
                                            >
                                                ↩ Desfazer
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className={styles.slotBankBox} style={{ borderColor: '#ff2a5f' }}>
                                    <strong style={{ color: '#fda4af', display: 'block', marginBottom: '4px' }}>
                                        Colher Little Sister (Harvest) · Colhidas: {rap.littleSistersHarvested || 0}
                                    </strong>
                                    <p style={{ fontSize: '12px', color: '#fecdd3', marginBottom: '10px' }}>
                                        Extrai <strong>+160 ADAM</strong> brutos imediatamente, mas cobra <strong>-1D10 de Sanidade</strong> e <strong>-5 na Sanidade Máxima</strong> permanente.
                                    </p>
                                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap' }}>
                                        <button type="button" className={styles.adamBtn} onClick={() => handleLittleSisterAction('harvest')}>
                                            🩸 Colher (+160 ADAM)
                                        </button>
                                        {(rap.littleSistersHarvested || 0) > 0 && (
                                            <button
                                                type="button"
                                                className={styles.miniBtn}
                                                title="Desfazer última Little Sister colhida"
                                                onClick={() => {
                                                    setCharacter(prev => ({
                                                        ...prev,
                                                        derivedStats: {
                                                            ...prev.derivedStats,
                                                            SAN: prev.derivedStats.SAN + 5
                                                        },
                                                        rapture: {
                                                            ...(prev.rapture || DEFAULT_RAPTURE_DATA),
                                                            littleSistersHarvested: (rap.littleSistersHarvested || 1) - 1,
                                                            adam: Math.max(0, rap.adam - 160)
                                                        }
                                                    }));
                                                    announceRadio('↩️ Contagem de Little Sister colhida desfeita (-160 ADAM e +5 SAN Máx).');
                                                }}
                                            >
                                                ↩ Desfazer
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className={styles.slotBankBox}>
                                    <strong style={{ color: '#f4d98c', display: 'block', marginBottom: '4px' }}>
                                        Extrair de Cadáver de Splicer
                                    </strong>
                                    <p style={{ fontSize: '12px', color: '#cde3e7', marginBottom: '10px' }}>
                                        Exige Medicina ou Ciência (Biologia): extrai <strong>+1D4 ADAM</strong> residual (teste de Sanidade 1/1D3).
                                    </p>
                                    <button
                                        type="button"
                                        className={styles.brassBtn}
                                        onClick={() => {
                                            const d4 = Math.floor(Math.random() * 4) + 1;
                                            updateRapture({ adam: rap.adam + d4 });
                                            announceRadio(`💉 Extração de Splicer concluída: +${d4} ADAM bruto (faça um teste de Sanidade 1/1D3!).`);
                                        }}
                                    >
                                        Extrair 1D4 ADAM Bruto
                                    </button>
                                </div>
                            </div>

                            {/* SLOTS DO GENE BANK */}
                            <div className={styles.geneSlotsGrid}>
                                {(
                                    [
                                        ['plasmids', 'Slots de Plasmids Ativos', rap.ownedPlasmids.filter(p => p.equipped).length],
                                        ['physicalTonics', 'Tônicos Físicos', rap.ownedTonics.filter(t => t.category === 'Físico' && t.equipped).length],
                                        ['engineeringTonics', 'Tônicos de Engenharia', rap.ownedTonics.filter(t => t.category === 'Engenharia' && t.equipped).length],
                                        ['combatTonics', 'Tônicos de Combate', rap.ownedTonics.filter(t => t.category === 'Combate' && t.equipped).length]
                                    ] as [keyof RaptureData['geneBankSlots'], string, number][]
                                ).map(([slotKey, label, used]) => (
                                    <div key={slotKey} className={styles.slotBankBox}>
                                        <div style={{ fontSize: '11px', color: 'var(--rap-brass)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                            {label}
                                        </div>
                                        <div style={{ fontSize: '22px', fontWeight: 700, color: '#fff', margin: '6px 0' }}>
                                            {used} / {rap.geneBankSlots[slotKey]}
                                        </div>
                                        <div style={{ display: 'flex', gap: '5px', justifyContent: 'center', flexWrap: 'wrap' }}>
                                            <button
                                                type="button"
                                                className={styles.miniBtn}
                                                onClick={() => handleExpandSlot(slotKey)}
                                                title="Comprar +1 slot permanente por 100 ADAM"
                                            >
                                                +1 Slot (100)
                                            </button>
                                            {rap.geneBankSlots[slotKey] > 2 && (
                                                <button
                                                    type="button"
                                                    className={styles.miniBtnCrimson}
                                                    onClick={() => handleRefundSlot(slotKey)}
                                                    title="Devolver 1 slot extra e recuperar +100 ADAM"
                                                >
                                                    -1 (+100)
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* CATÁLOGO DE PLASMIDS (NÍVEIS 1 A 3 + DISPARAR) */}
                        <section className={styles.decoPanel}>
                            <div className={styles.sectionBanner}>
                                <h2 className={styles.sectionTitle}>
                                    <Zap size={19} color="#00e5ff" /> Catálogo de Plasmids — Splicing: {getSkillTotal('Splicing')}%
                                </h2>
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                                    <span style={{ fontSize: '11px', color: 'var(--rap-muted)' }}>
                                        Instalar novo Plasmid: <strong>SAN 1/1D6</strong> · <strong>One-Two Punch:</strong> Plasmid + Ataque gastando Movimento e <strong>1 Dado de Penalidade</strong>
                                    </span>
                                    {isTonicEquipped('eve-saver') && (
                                        <span className={styles.splicingBadgeStable}>
                                            EVE Saver Ativo (-1 EVE em todos os Plasmids!)
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className={styles.plasmidGrid}>
                                {rapturePlasmids.map(pDef => {
                                    const owned = rap.ownedPlasmids.find(p => p.id === pDef.id);
                                    const currentLvl = owned?.level || 1;
                                    const activeLvlData = pDef.levels.find(l => l.level === currentLvl)!;
                                    const nextLvlData = owned && owned.level < 3 ? pDef.levels.find(l => l.level === owned.level + 1) : undefined;
                                    const effectiveEve = getEffectivePlasmidEveCost(activeLvlData.eveCost);

                                    return (
                                        <div
                                            key={pDef.id}
                                            className={`${styles.plasmidCard} ${owned?.equipped ? styles.plasmidCardEquipped : ''}`}
                                            style={{ borderColor: owned ? pDef.color : undefined }}
                                        >
                                            <div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '4px' }}>
                                                    <div>
                                                        <strong style={{ fontSize: '17px', color: pDef.color, fontFamily: '"Cinzel Decorative", serif' }}>
                                                            {pDef.name}
                                                        </strong>
                                                        <div style={{ fontSize: '12px', color: '#f4d98c' }}>
                                                            {pDef.ptName} {owned ? `· NÍVEL ${owned.level}` : ''}
                                                        </div>
                                                    </div>
                                                    <span style={{ padding: '3px 8px', background: 'rgba(0,229,255,0.14)', border: '1px solid #00e5ff', color: '#7ef4ff', fontSize: '11px', fontWeight: 700 }}>
                                                        {effectiveEve} EVE
                                                    </span>
                                                </div>

                                                <p style={{ fontSize: '11px', fontStyle: 'italic', color: 'var(--rap-muted)', marginBottom: '8px' }}>
                                                    {pDef.tagline}
                                                </p>

                                                <div style={{ fontSize: '12px', color: '#eef6f8', background: 'rgba(0,0,0,0.35)', padding: '8px', borderLeft: `2px solid ${pDef.color}`, marginBottom: '8px' }}>
                                                    <div><strong>Alcance:</strong> {activeLvlData.range} · <strong>Acerto:</strong> {pDef.attackRoll}</div>
                                                    <div style={{ marginTop: '4px' }}><strong>Efeito (Nív. {currentLvl}):</strong> {activeLvlData.effect}</div>
                                                </div>

                                                <div style={{ fontSize: '11px', color: '#a5ccd4', lineHeight: 1.35 }}>
                                                    <strong>Sinergia:</strong> {pDef.synergy}
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', paddingTop: '8px', borderTop: '1px solid rgba(201,162,77,0.25)' }}>
                                                {!owned ? (
                                                    <button
                                                        type="button"
                                                        className={styles.confirmBtn}
                                                        style={{ width: '100%', padding: '7px 10px', fontSize: '11px' }}
                                                        onClick={() => handleBuyOrUpgradePlasmid(pDef, false)}
                                                    >
                                                        Comprar ({pDef.levels[0].adamCost} ADAM)
                                                    </button>
                                                ) : (
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
                                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                                            {owned.equipped && (
                                                                <button
                                                                    type="button"
                                                                    className={styles.cyanBtn}
                                                                    style={{ flex: 1, padding: '7px 10px', fontSize: '11px' }}
                                                                    onClick={() => handleCastPlasmid(pDef, owned.level)}
                                                                >
                                                                    ⚡ Disparar (-{effectiveEve} EVE)
                                                                </button>
                                                            )}
                                                            <button
                                                                type="button"
                                                                className={styles.miniBtn}
                                                                onClick={() => handleToggleEquipPlasmid(pDef.id)}
                                                            >
                                                                {owned.equipped ? 'Desequipar Slot' : 'Equipar no Slot'}
                                                            </button>
                                                        </div>

                                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'space-between' }}>
                                                            {nextLvlData && (
                                                                <button
                                                                    type="button"
                                                                    className={styles.miniBtnCyan}
                                                                    onClick={() => handleBuyOrUpgradePlasmid(pDef, false)}
                                                                >
                                                                    ▲ Evoluir Nív. {nextLvlData.level} ({nextLvlData.adamCost} ADAM)
                                                                </button>
                                                            )}
                                                            {owned.level > 1 && (
                                                                <button
                                                                    type="button"
                                                                    className={styles.miniBtn}
                                                                    onClick={() => handleDowngradePlasmid(pDef)}
                                                                    title="Reduzir 1 nível e recuperar o ADAM do upgrade"
                                                                >
                                                                    ▼ -1 Nível
                                                                </button>
                                                            )}
                                                            <button
                                                                type="button"
                                                                className={styles.miniBtnCrimson}
                                                                style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                                                onClick={() => handleSellOrRemovePlasmid(pDef)}
                                                                title="Vender / Remover Plasmid e reembolsar o ADAM investido"
                                                            >
                                                                <Trash2 size={12} />
                                                                Vender (+{owned.adamSpent ?? getDefaultPlasmidCostUpTo(pDef, owned.level)} ADAM)
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* CATÁLOGO DE TÔNICOS GENÉTICOS */}
                        <section className={styles.decoPanel}>
                            <div className={styles.sectionBanner}>
                                <h2 className={styles.sectionTitle}>Tônicos Genéticos Passivos (Físicos, Engenharia &amp; Combate)</h2>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                                    {isTonicEquipped('scrounger') && (
                                        <button type="button" className={styles.cyanBtn} style={{ padding: '6px 10px', fontSize: '11px' }} onClick={handleTriggerScrounger}>
                                            🔍 Acionar Scrounger (-5 Sorte)
                                        </button>
                                    )}
                                    <span style={{ fontSize: '12px', color: 'var(--rap-muted)' }}>
                                        Passivos nos slots do Gene Bank (não gastam EVE)
                                    </span>
                                </div>
                            </div>

                            <div className={styles.tonicGrid}>
                                {raptureTonics.map(tonic => {
                                    const owned = rap.ownedTonics.find(t => t.id === tonic.id);
                                    const effectiveSanCost = Math.max(1, (tonic.sanCost ?? 2) - (hasAdamTolerance ? 1 : 0));
                                    return (
                                        <div
                                            key={tonic.id}
                                            className={`${styles.tonicCard} ${owned?.equipped ? styles.tonicCardEquipped : ''}`}
                                        >
                                            <div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                                                    <strong style={{ color: owned?.equipped ? '#5eead4' : '#f4d98c', fontSize: '15px' }}>{tonic.name}</strong>
                                                    <span style={{ fontSize: '10px', padding: '2px 6px', border: '1px solid rgba(201,162,77,0.5)', color: 'var(--rap-brass-light)', textTransform: 'uppercase' }}>
                                                        {tonic.category} · -{effectiveSanCost} SAN Máx
                                                    </span>
                                                </div>
                                                <p style={{ fontSize: '12px', color: '#cde3e7', lineHeight: 1.38 }}>{tonic.effect}</p>
                                            </div>

                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                {!owned ? (
                                                    <button
                                                        type="button"
                                                        className={styles.brassBtn}
                                                        style={{ width: '100%', padding: '6px 10px', fontSize: '11px' }}
                                                        onClick={() => handleBuyTonic(tonic.id, false)}
                                                    >
                                                        Sintetizar ({tonic.adamCost} ADAM)
                                                    </button>
                                                ) : (
                                                    <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
                                                        <button
                                                            type="button"
                                                            className={owned.equipped ? styles.cyanBtn : styles.brassBtn}
                                                            style={{ flex: 1, padding: '6px 10px', fontSize: '11px' }}
                                                            onClick={() => handleToggleEquipTonic(tonic.id)}
                                                        >
                                                            {owned.equipped ? '✓ Ativo (Desequipar)' : 'Equipar Slot'}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={styles.miniBtnCrimson}
                                                            onClick={() => handleSellOrRemoveTonic(tonic.id)}
                                                            title="Vender / Remover Tônico e recuperar o ADAM investido"
                                                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                                        >
                                                            <Trash2 size={12} /> +{owned.adamSpent ?? tonic.adamCost}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* DEGENERAÇÃO NA SANIDADE & PSICOSE DE RAPTURE */}
                        <section className={styles.decoPanel}>
                            <div className={styles.sectionBanner}>
                                <h2 className={styles.sectionTitle}>Degeneração na Sanidade &amp; Psicose (1D4)</h2>
                                <button type="button" className={styles.brassBtn} onClick={handleRollPsychosis}>
                                    <Dices size={15} /> Rolar Tabela de Psicose (1D4)
                                </button>
                            </div>

                            <div className="grid grid-2">
                                <div style={{ background: 'rgba(10, 19, 20, 0.85)', padding: '14px', border: '1px solid rgba(197,160,89,0.4)' }}>
                                    <div style={{ fontSize: '14px', marginBottom: '8px' }}>
                                        <strong>Custo na Sanidade Máxima:</strong> -{plasmidSanPenalty} ({rap.ownedPlasmids.length} Plasmids) e -{tonicSanPenalty} ({rap.ownedTonics.length} Tônicos) = <strong>-{totalSanPenalty} SAN Máx</strong>
                                        {hasAdamTolerance && <span style={{ color: '#4a8c84' }}> (Tolerância ao ADAM ativa)</span>}
                                    </div>
                                    <ul style={{ fontSize: '12px', color: '#cde3e7', paddingLeft: '18px', lineHeight: 1.55 }}>
                                        <li style={{ color: inWithdrawalRisk ? '#e8c4c7' : undefined }}>
                                            <strong>Abstinência após 12h ({inWithdrawalRisk ? 'EM RISCO ATIVO!' : 'Sem risco no momento'}):</strong> Quem possui <strong>3+ modificações</strong> ou <strong>Sanidade abaixo da metade</strong> entra em abstinência se passar 12h sem injetar EVE ou ADAM: sofre <strong>1 Dado de Penalidade em todos os testes</strong>, perde <strong>1D4 SAN/dia</strong> e testa <strong>POD</strong> para não tentar tomar à força qualquer EVE Hypo que vir.
                                        </li>
                                        <li>
                                            <strong>Loucura Temporária:</strong> Role <strong>1D4</strong> na Tabela de Psicose de Rapture (Obsessão por ADAM, Simetria de Steinman, Alucinação Auditiva ou Fúria Splicer).
                                        </li>
                                        <li>
                                            <strong>Espiral do Splicer:</strong> Se a Sanidade chegar a <strong>0</strong> com modificações no corpo, você se torna um Splicer controlado pelo Guardião.
                                        </li>
                                    </ul>
                                </div>

                                <div>
                                    <label>Mutações Físicas, Veias &amp; Sintomas de Splicing</label>
                                    <textarea
                                        value={rap.splicingMutations || ''}
                                        onChange={(e) => updateRapture({ splicingMutations: e.target.value })}
                                        placeholder="Ex: Pontas dos dedos queimadas por Electro Bolt, sussurros de um pianista de Fort Frolic..."
                                    />
                                    {rap.geneticEchoLog && rap.geneticEchoLog.length > 0 && (
                                        <div style={{ marginTop: '8px', fontSize: '12px', color: '#fecdd3', background: 'rgba(60, 8, 22, 0.5)', padding: '8px 10px', border: '1px solid #ff2a5f' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                                <strong>Últimos Ecos do ADAM:</strong>
                                                <button
                                                    type="button"
                                                    className={styles.miniBtnCrimson}
                                                    onClick={() => updateRapture({ geneticEchoLog: [] })}
                                                >
                                                    Limpar
                                                </button>
                                            </div>
                                            {rap.geneticEchoLog.map((line, i) => (
                                                <div key={i} style={{ marginTop: '3px', display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                                    <span>• {line}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => updateRapture({ geneticEchoLog: rap.geneticEchoLog.filter((_, idx) => idx !== i) })}
                                                        style={{ background: 'transparent', border: 0, color: '#fda4af', padding: '0 4px', cursor: 'pointer' }}
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>
                    </div>
                )}

                {/* ==================== TAB 3: PERÍCIAS PULP ==================== */}
                {activeTab === 'skills' && (
                    <div className="fade-in">
                        <section className={styles.decoPanel}>
                            <div className={styles.poolsGrid}>
                                <div className={styles.poolBox}>
                                    <div style={{ fontSize: '11px', color: 'var(--rap-brass)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>Pontos Ocupacionais</div>
                                    <div style={{ fontSize: '26px', fontWeight: 700, color: '#fff', margin: '4px 0' }}>
                                        {totalOccUsed} / {character.occupationSkillPoints}
                                    </div>
                                    <div className={styles.gaugeTrack}>
                                        <div className={styles.gaugeFillSan} style={{ width: `${Math.min(100, (totalOccUsed / Math.max(1, character.occupationSkillPoints)) * 100)}%` }} />
                                    </div>
                                </div>

                                <div className={styles.poolBox} style={{ borderColor: '#00e5ff' }}>
                                    <div style={{ fontSize: '11px', color: '#7ef4ff', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                                        Bônus de Arquétipo Pulp
                                    </div>
                                    <div style={{ fontSize: '26px', fontWeight: 700, color: '#7ef4ff', margin: '4px 0' }}>
                                        {totalArchUsed} / 100
                                    </div>
                                    <div className={styles.gaugeTrack}>
                                        <div className={styles.gaugeFillEve} style={{ width: `${Math.min(100, totalArchUsed)}%` }} />
                                    </div>
                                </div>

                                <div className={styles.poolBox}>
                                    <div style={{ fontSize: '11px', color: 'var(--rap-brass)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>Interesse Pessoal (INT × 2)</div>
                                    <div style={{ fontSize: '26px', fontWeight: 700, color: '#fff', margin: '4px 0' }}>
                                        {totalPersUsed} / {character.personalInterestPoints}
                                    </div>
                                    <div className={styles.gaugeTrack}>
                                        <div className={styles.gaugeFillSan} style={{ width: `${Math.min(100, (totalPersUsed / Math.max(1, character.personalInterestPoints)) * 100)}%` }} />
                                    </div>
                                </div>
                            </div>

                            {/* PERÍCIAS OCUPACIONAIS */}
                            <div className={styles.sectionBanner}>
                                <h2 className={styles.sectionTitle}>
                                    Perícias Ocupacionais {character.basicInfo.occupation ? `— ${character.basicInfo.occupation}` : ''}
                                </h2>
                                {character.basicInfo.occupation ? (
                                    <button type="button" className={missingOccChoices > 0 ? styles.cyanBtn : styles.brassBtn} onClick={() => setShowOccupationSkillsModal(true)}>
                                        {missingOccChoices > 0 ? `+ Escolher ${missingOccChoices} Perícia(s) Faltante(s)` : 'Configurar Escolhas da Ocupação'}
                                    </button>
                                ) : (
                                    <button type="button" className={styles.cyanBtn} onClick={() => setShowOccupationModal(true)}>
                                        Selecionar Ocupação Primeiro
                                    </button>
                                )}
                            </div>

                            {character.selectedOccupationSkills.length > 0 && (
                                <div className={styles.skillsTwoCol} style={{ marginBottom: '26px' }}>
                                    {character.selectedOccupationSkills.map(skillName => {
                                        const sk = character.skills.find(s => s.name === skillName);
                                        if (!sk) return null;
                                        const total = getSkillTotal(skillName);
                                        const isArch = isArchetypeSkill(skillName);
                                        const tonicBonus = getTonicBonusForSkill(skillName);
                                        const needsSpec = skillNeedsSpecializationInput(skillName);

                                        return (
                                            <div key={skillName} className={`${styles.skillRowDeco} ${isArch ? styles.skillRowDecoArch : ''}`}>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div
                                                        onClick={() => setSelectedSkillForDetail(skillName)}
                                                        style={{ cursor: 'pointer', fontWeight: 700, color: isArch ? '#7ef4ff' : '#f4d98c', fontSize: '14px' }}
                                                    >
                                                        {skillName} {tonicBonus > 0 && <span style={{ color: '#5eead4', fontSize: '11px' }}>(+{tonicBonus}% Tônico)</span>}
                                                    </div>
                                                    {needsSpec && (
                                                        <input
                                                            type="text"
                                                            placeholder="Especialização..."
                                                            value={sk.specialization || ''}
                                                            onChange={(e) => setCharacter(p => ({
                                                                ...p,
                                                                skills: p.skills.map(item => item.name === skillName ? { ...item, specialization: e.target.value } : item)
                                                            }))}
                                                            style={{ marginTop: '4px', padding: '3px 6px', fontSize: '12px' }}
                                                        />
                                                    )}
                                                </div>

                                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '9px', color: 'var(--rap-brass)' }}>OCUP</div>
                                                        <input
                                                            type="number"
                                                            className={styles.skillTinyInput}
                                                            value={sk.occupationPoints || ''}
                                                            placeholder="0"
                                                            onChange={(e) => handleSkillPointChange(skillName, e.target.value, 'occupation')}
                                                        />
                                                    </div>
                                                    {isArch && (
                                                        <div style={{ textAlign: 'center' }}>
                                                            <div style={{ fontSize: '9px', color: '#00e5ff' }}>ARQ</div>
                                                            <input
                                                                type="number"
                                                                className={styles.skillTinyInput}
                                                                style={{ borderColor: '#00e5ff' }}
                                                                value={sk.archetypePoints || ''}
                                                                placeholder="0"
                                                                onChange={(e) => handleSkillPointChange(skillName, e.target.value, 'archetype')}
                                                            />
                                                        </div>
                                                    )}
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '9px', color: 'var(--rap-muted)' }}>PESS</div>
                                                        <input
                                                            type="number"
                                                            className={styles.skillTinyInput}
                                                            disabled={skillName === 'Nível de Crédito'}
                                                            value={sk.personalPoints || ''}
                                                            placeholder="0"
                                                            onChange={(e) => handleSkillPointChange(skillName, e.target.value, 'personal')}
                                                        />
                                                    </div>
                                                    <div style={{ minWidth: '72px', textAlign: 'right' }}>
                                                        <div style={{ fontSize: '16px', fontWeight: 700, color: '#fff' }}>{total}%</div>
                                                        <div style={{ fontSize: '10px', color: 'var(--rap-muted)' }}>{Math.floor(total / 2)} / {Math.floor(total / 5)}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* DEMAIS PERÍCIAS DE RAPTURE */}
                            <div className={styles.sectionBanner}>
                                <h2 className={styles.sectionTitle}>Todas as Perícias de Rapture (Arquétipo &amp; Interesse Pessoal)</h2>
                                <input
                                    type="text"
                                    placeholder="Filtrar perícia (ex: Batisfera, Eletrônica, Genética)..."
                                    value={skillSearch}
                                    onChange={(e) => setSkillSearch(e.target.value)}
                                    style={{ maxWidth: '310px' }}
                                />
                            </div>

                            <div className={styles.skillsTwoCol}>
                                {filteredNonOccSkills.map(sk => {
                                        const total = getSkillTotal(sk.name);
                                        const isArch = isArchetypeSkill(sk.name);
                                        const tonicBonus = getTonicBonusForSkill(sk.name);
                                        return (
                                            <div key={sk.name} className={`${styles.skillRowDeco} ${isArch ? styles.skillRowDecoArch : ''}`}>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div
                                                        onClick={() => setSelectedSkillForDetail(sk.name)}
                                                        style={{ cursor: 'pointer', fontWeight: 600, color: isArch ? '#7ef4ff' : '#e9dfc4', fontSize: '14px' }}
                                                    >
                                                        {sk.name} {isArch && <span style={{ fontSize: '10px', color: '#00e5ff' }}>★ ARQ</span>}
                                                        {tonicBonus > 0 && <span style={{ color: '#5eead4', fontSize: '11px' }}> (+{tonicBonus}%)</span>}
                                                    </div>
                                                    <div style={{ fontSize: '10px', color: 'var(--rap-muted)' }}>Base: {sk.baseValue}%</div>
                                                </div>

                                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                    {isArch && (
                                                        <div style={{ textAlign: 'center' }}>
                                                            <div style={{ fontSize: '9px', color: '#00e5ff' }}>ARQ</div>
                                                            <input
                                                                type="number"
                                                                className={styles.skillTinyInput}
                                                                style={{ borderColor: '#00e5ff' }}
                                                                value={sk.archetypePoints || ''}
                                                                placeholder="0"
                                                                onChange={(e) => handleSkillPointChange(sk.name, e.target.value, 'archetype')}
                                                            />
                                                        </div>
                                                    )}
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '9px', color: 'var(--rap-muted)' }}>PESS</div>
                                                        <input
                                                            type="number"
                                                            className={styles.skillTinyInput}
                                                            disabled={sk.name === 'Nível de Crédito' || sk.name === 'Mythos de Cthulhu'}
                                                            value={sk.personalPoints || ''}
                                                            placeholder="0"
                                                            onChange={(e) => handleSkillPointChange(sk.name, e.target.value, 'personal')}
                                                        />
                                                    </div>
                                                    <div style={{ minWidth: '72px', textAlign: 'right' }}>
                                                        <div style={{ fontSize: '16px', fontWeight: 700, color: '#fff' }}>{total}%</div>
                                                        <div style={{ fontSize: '10px', color: 'var(--rap-muted)' }}>{Math.floor(total / 2)} / {Math.floor(total / 5)}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        </section>
                    </div>
                )}

                {/* ==================== TAB 4: POWER TO THE PEOPLE (ARSENAL & SUPRIMENTOS) ==================== */}
                {activeTab === 'arsenal' && (
                    <div className="fade-in">
                        <section className={styles.decoPanel}>
                            <div className={styles.sectionBanner}>
                                <h2 className={styles.sectionTitle}>
                                    <Wrench size={19} color="#f4d98c" /> Arsenal &amp; Estações &ldquo;Power to the People&rdquo;
                                </h2>
                                {(hasWrenchMaster || isTonicEquipped('wrench-jockey')) && (
                                    <span className={styles.splicingBadgeCraving}>
                                        Bônus Contundente Ativo: {[
                                            hasWrenchMaster ? '+1D4 & +1 Dado Bônus (Mestre da Chave Inglesa)' : '',
                                            isTonicEquipped('wrench-jockey') ? '+1D4 (Wrench Jockey)' : ''
                                        ].filter(Boolean).join(' + ')}
                                    </span>
                                )}
                            </div>

                            {/* Quick-Add Rapture Weapons */}
                            <div style={{ marginBottom: '16px' }}>
                                <label>Retirar Arma do El Ammo Bandito (Clique para equipar)</label>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                    {raptureWeapons.map(w => (
                                        <button
                                            key={w.name}
                                            type="button"
                                            className={styles.brassBtn}
                                            style={{ padding: '6px 11px', fontSize: '11px' }}
                                            onClick={() => {
                                                setCharacter(p => ({ ...p, weapons: [...p.weapons, { ...w }] }));
                                                announceRadio(`🔫 ${w.name} adicionada ao seu arsenal!`);
                                            }}
                                        >
                                            + {w.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className={styles.weaponGrid}>
                                {character.weapons.map((w, idx) => {
                                    const mod = rap.weaponMods?.[idx] || { specialAmmo: 'standard', upgrades: [] };
                                    const chance = getSkillTotal(w.skill);
                                    const ammoObj = raptureSpecialAmmo.find(a => a.id === (mod.specialAmmo || 'standard')) || raptureSpecialAmmo[0];

                                    const toggleWeaponUpgrade = (upgId: string) => {
                                        const has = mod.upgrades.includes(upgId);
                                        const nextUpgs = has ? mod.upgrades.filter(u => u !== upgId) : [...mod.upgrades, upgId];
                                        updateRapture({
                                            weaponMods: {
                                                ...(rap.weaponMods || {}),
                                                [idx]: { ...mod, upgrades: nextUpgs }
                                            }
                                        });
                                    };

                                    return (
                                        <div key={idx} className={styles.weaponCardDeco}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                                                <div>
                                                    <strong style={{ fontSize: '16px', color: '#f4d98c', fontFamily: '"Cinzel Decorative", serif' }}>
                                                        {w.name}
                                                    </strong>
                                                    <div style={{ fontSize: '11px', color: 'var(--rap-muted)' }}>
                                                        Perícia: {w.skill} · Alcance: {w.range} · Pente: {w.ammo}
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    className={styles.miniBtnCrimson}
                                                    onClick={() => setCharacter(p => ({ ...p, weapons: p.weapons.filter((_, i) => i !== idx) }))}
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>

                                            <div style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(0,0,0,0.4)', padding: '8px 10px', border: '1px solid rgba(201,162,77,0.3)' }}>
                                                <div>
                                                    <div style={{ fontSize: '10px', color: 'var(--rap-brass)', textTransform: 'uppercase' }}>Teste de Ataque</div>
                                                    <div style={{ fontSize: '17px', fontWeight: 700, color: '#7ef4ff' }}>
                                                        {chance}% <small style={{ fontSize: '11px', color: '#9ca3af' }}>({Math.floor(chance / 2)} / {Math.floor(chance / 5)})</small>
                                                    </div>
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{ fontSize: '10px', color: 'var(--rap-brass)', textTransform: 'uppercase' }}>Dano Base</div>
                                                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#fda4af' }}>
                                                        {w.damage} {mod.upgrades.includes('damage') ? '+ 1D4' : ''}
                                                    </div>
                                                </div>
                                            </div>

                                            {w.ammo !== '-' && (
                                                <div>
                                                    <label>Munição Carregada</label>
                                                    <select
                                                        value={mod.specialAmmo || 'standard'}
                                                        onChange={(e) => updateRapture({
                                                            weaponMods: {
                                                                ...(rap.weaponMods || {}),
                                                                [idx]: { ...mod, specialAmmo: e.target.value }
                                                            }
                                                        })}
                                                        style={{ fontSize: '12px', padding: '6px 8px' }}
                                                    >
                                                        {raptureSpecialAmmo.map(a => (
                                                            <option key={a.id} value={a.id}>{a.name}</option>
                                                        ))}
                                                    </select>
                                                    <div style={{ fontSize: '11px', color: '#7ef4ff', marginTop: '3px' }}>{ammoObj.effect}</div>
                                                </div>
                                            )}

                                            {(() => {
                                                const specificUpgrades = getUpgradesForWeapon(w.name);
                                                if (specificUpgrades.length === 0) return null;
                                                return (
                                                    <div className={styles.pttpBox}>
                                                        <div style={{ fontSize: '10px', fontWeight: 700, color: '#fbbf24', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '6px' }}>
                                                            ⚙️ Upgrades &ldquo;Power to the People&rdquo;
                                                        </div>
                                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                                                            {specificUpgrades.map(u => {
                                                                const installed = mod.upgrades.includes(u.id);
                                                                return (
                                                                    <button
                                                                        key={u.id}
                                                                        type="button"
                                                                        onClick={() => toggleWeaponUpgrade(u.id)}
                                                                        title={u.desc}
                                                                        style={{
                                                                            padding: '4px 8px',
                                                                            fontSize: '11px',
                                                                            cursor: 'pointer',
                                                                            background: installed ? '#d97706' : 'rgba(0,0,0,0.45)',
                                                                            color: installed ? '#fff' : '#fcd34d',
                                                                            border: '1px solid #f59e0b'
                                                                        }}
                                                                    >
                                                                        {installed ? '✓ ' : '+ '}{u.name}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* CIRCUS OF VALUES — INVENTÁRIO & ECONOMIA DE RAPTURE */}
                        <section className={styles.decoPanel}>
                            <div className={styles.sectionBanner}>
                                <h2 className={styles.sectionTitle}>Circus of Values · Preços ($), Suprimentos &amp; Inventário</h2>
                            </div>

                            {/* Tabela de Preços ($) de Rapture */}
                            <div style={{ marginBottom: '18px', background: '#0b1416', border: '1px solid rgba(197,160,89,0.4)', padding: '10px 14px' }}>
                                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--rap-brass)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '8px' }}>
                                    Tabela de Preços em Rapture (Circus of Values / El Ammo Bandito)
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '6px 14px', fontSize: '12px' }}>
                                    {rapturePriceTable.map(row => (
                                        <div key={row.item} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dotted rgba(197,160,89,0.22)', paddingBottom: '3px' }}>
                                            <span style={{ color: '#dce5e3' }}>{row.item}</span>
                                            <strong style={{ color: '#e6c579' }}>{row.price}</strong>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-3" style={{ marginBottom: '18px' }}>
                                <div>
                                    <label>Dólares de Rapture ($)</label>
                                    <input
                                        type="text"
                                        value={character.finances?.cash || ''}
                                        onChange={(e) => setCharacter(p => ({ ...p, finances: { cash: e.target.value, spendingLevel: p.finances?.spendingLevel || '', assets: p.finances?.assets || '' } }))}
                                    />
                                </div>
                                <div>
                                    <label>Padrão de Vida</label>
                                    <input
                                        type="text"
                                        value={character.finances?.spendingLevel || ''}
                                        onChange={(e) => setCharacter(p => ({ ...p, finances: { cash: p.finances?.cash || '', spendingLevel: e.target.value, assets: p.finances?.assets || '' } }))}
                                    />
                                </div>
                                <div>
                                    <label>Propriedades &amp; Esconderijos</label>
                                    <input
                                        type="text"
                                        value={character.finances?.assets || ''}
                                        onChange={(e) => setCharacter(p => ({ ...p, finances: { cash: p.finances?.cash || '', spendingLevel: p.finances?.spendingLevel || '', assets: e.target.value } }))}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: '14px' }}>
                                <label>Adicionar Suprimento Rápido (Circus of Values)</label>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                    {raptureSupplies.map(sup => (
                                        <button
                                            key={sup.name}
                                            type="button"
                                            className={styles.ghostBtn}
                                            style={{ padding: '6px 10px', fontSize: '11px' }}
                                            onClick={() => {
                                                setCharacter(p => {
                                                    const inv = p.inventory || [];
                                                    const idx = inv.findIndex(i => i.name === sup.name);
                                                    if (idx >= 0) {
                                                        const copy = inv.slice();
                                                        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
                                                        return { ...p, inventory: copy };
                                                    }
                                                    return {
                                                        ...p,
                                                        inventory: [...inv, { ...sup, quantity: 1, id: Date.now().toString() + Math.random().toString(36).slice(2, 5) }]
                                                    };
                                                });
                                            }}
                                        >
                                            + {sup.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Custom item quick row */}
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                                <input
                                    type="text"
                                    placeholder="Novo item personalizado (ex: Diário de Áudio de Steinman, Chave do Kashmir)..."
                                    value={customItemName}
                                    onChange={(e) => setCustomItemName(e.target.value)}
                                    style={{ flex: 2, minWidth: '210px' }}
                                />
                                <input
                                    type="text"
                                    placeholder="Descrição / efeito opcional"
                                    value={customItemDesc}
                                    onChange={(e) => setCustomItemDesc(e.target.value)}
                                    style={{ flex: 2, minWidth: '180px' }}
                                />
                                <button
                                    type="button"
                                    className={styles.cyanBtn}
                                    onClick={() => {
                                        if (!customItemName.trim()) return;
                                        setCharacter(p => ({
                                            ...p,
                                            inventory: [
                                                ...(p.inventory || []),
                                                {
                                                    id: Date.now().toString(),
                                                    name: customItemName.trim(),
                                                    quantity: 1,
                                                    category: customItemCat,
                                                    description: customItemDesc.trim() || undefined
                                                }
                                            ]
                                        }));
                                        setCustomItemName('');
                                        setCustomItemDesc('');
                                    }}
                                >
                                    <Plus size={14} /> Guardar
                                </button>
                            </div>

                            <div className={styles.tonicGrid}>
                                {(character.inventory || []).map(item => (
                                    <div key={item.id} className={styles.tonicCard}>
                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <strong style={{ color: '#f4d98c' }}>{item.name}</strong>
                                                <span style={{ fontSize: '12px', color: '#7ef4ff', fontWeight: 700 }}>x{item.quantity}</span>
                                            </div>
                                            {item.description && (
                                                <p style={{ fontSize: '12px', color: '#b7d3d9', marginTop: '4px' }}>{item.description}</p>
                                            )}
                                        </div>
                                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                                            <button
                                                type="button"
                                                className={styles.miniBtn}
                                                onClick={() => setCharacter(p => ({
                                                    ...p,
                                                    inventory: (p.inventory || []).map(i => i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i).filter(i => i.quantity > 0)
                                                }))}
                                            >-1</button>
                                            <button
                                                type="button"
                                                className={styles.miniBtn}
                                                onClick={() => setCharacter(p => ({
                                                    ...p,
                                                    inventory: (p.inventory || []).map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
                                                }))}
                                            >+1</button>
                                            <button
                                                type="button"
                                                className={styles.miniBtnCrimson}
                                                title="Remover item do inventário"
                                                onClick={() => setCharacter(p => ({
                                                    ...p,
                                                    inventory: (p.inventory || []).filter(i => i.id !== item.id)
                                                }))}
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                )}

                {/* ==================== TAB 5: DIÁRIOS DE ÁUDIO, LINHA DO TEMPO & BESTIÁRIO ==================== */}
                {activeTab === 'archives' && (
                    <div className="fade-in">
                        <section className={styles.decoPanel}>
                            <div className={styles.sectionBanner}>
                                <h2 className={styles.sectionTitle}>Diários de Áudio &amp; Antecedentes do Cidadão</h2>
                            </div>

                            <div className="grid grid-2">
                                <div>
                                    <label>Como você desceu para Rapture? (História &amp; Aparência)</label>
                                    <textarea
                                        value={character.backstory.personalDescription}
                                        onChange={(e) => setCharacter(p => ({ ...p, backstory: { ...p.backstory, personalDescription: e.target.value } }))}
                                        placeholder="Convidado por Ryan nos anos 40? Fugindo do pós-guerra na superfície? Nascido sob o oceano?"
                                    />
                                </div>
                                <div>
                                    <label>Ideologia &amp; Visão sobre a Grande Cadeia</label>
                                    <textarea
                                        value={character.backstory.ideology}
                                        onChange={(e) => setCharacter(p => ({ ...p, backstory: { ...p.backstory, ideology: e.target.value } }))}
                                        placeholder="Fiel à Grande Cadeia de Ryan? Simpatizante secreto de Atlas? Desiludido com ambos?"
                                    />
                                </div>
                                <div>
                                    <label>Contatos, Aliados &amp; Inimigos em Rapture</label>
                                    <textarea
                                        value={character.backstory.significantPeople}
                                        onChange={(e) => setCharacter(p => ({ ...p, backstory: { ...p.backstory, significantPeople: e.target.value } }))}
                                        placeholder="Quem você protege antes do atentado no Restaurante Kashmir?"
                                    />
                                </div>
                                <div>
                                    <label>Fobias, Manias &amp; Cicatrizes Abissais</label>
                                    <textarea
                                        value={character.backstory.phobiasManias}
                                        onChange={(e) => setCharacter(p => ({ ...p, backstory: { ...p.backstory, phobiasManias: e.target.value } }))}
                                        placeholder="Claustrofobia ao ouvir o vidro ranger? Medo do oceano? Obsessão estética?"
                                    />
                                </div>
                            </div>
                        </section>

                        {/* GUIA RÁPIDO DE CENÁRIO (1958-1959) */}
                        <section className={styles.decoPanel}>
                            <div className={styles.sectionBanner}>
                                <h2 className={styles.sectionTitle}>Dossiê Rapture: Dezembro de 1958 &amp; Regras de Sanidade</h2>
                                <button
                                    type="button"
                                    className={showKeeperBestiary ? styles.adamBtn : styles.brassBtn}
                                    onClick={() => setShowKeeperBestiary(v => !v)}
                                >
                                    {showKeeperBestiary ? <EyeOff size={14} /> : <Eye size={14} />}
                                    {showKeeperBestiary ? 'Ocultar Bestiário do Guardião' : 'Abrir Bestiário do Guardião (Spoilers)'}
                                </button>
                            </div>

                            <div className="grid grid-2">
                                <div style={{ fontSize: '13px', color: '#cde3e7', lineHeight: 1.55 }}>
                                    <strong style={{ color: '#f4d98c', display: 'block', marginBottom: '6px' }}>Linha do Tempo da Queda:</strong>
                                    <div>• <strong>Set/1958:</strong> Frank Fontaine dado como morto; Ryan estatiza a Fontaine Futuristics.</div>
                                    <div>• <strong>Out–Nov/1958:</strong> Surge o misterioso <em>Atlas</em> em Apollo Square; explode o mercado negro de Plasmids.</div>
                                    <div>• <strong>Dez/1958 (Agora):</strong> Toques de recolher, câmeras da Ryan Security em massa, Splicers atacando nas sombras e rumores sobre a festa de Réveillon no <strong>Restaurante Kashmir</strong>.</div>
                                </div>

                                <div style={{ fontSize: '12px', color: '#cde3e7', lineHeight: 1.55 }}>
                                    <strong style={{ color: '#fda4af', display: 'block', marginBottom: '6px' }}>Gatilhos de Sanidade em Rapture:</strong>
                                    <div>• Splicer mutilado em surto (1ª vez): <strong>0 / 1D4 SAN</strong></div>
                                    <div>• Big Daddy esmagando um invasor: <strong>1 / 1D6 SAN</strong></div>
                                    <div>• Extrair ADAM de cadáver de Splicer: <strong>1 / 1D3 SAN</strong></div>
                                    <div>• Alucinação de Eco Genético / Fissura crítica: <strong>0 / 1D4</strong> ou <strong>1 / 1D4 SAN</strong></div>
                                    <div>• Colher (Harvest) uma Little Sister: <strong>1D10 SAN automático</strong></div>
                                </div>
                            </div>

                            {showKeeperBestiary && (
                                <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: '1.5px solid #8a1c24' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                                        <h3 style={{ fontFamily: '"Cinzel Decorative", serif', fontSize: '17px', color: '#e8c4c7' }}>
                                            ⚠️ Livro de Monstros do Guardião — {raptureBestiary.length} Ameaças de Rapture
                                        </h3>
                                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                            {['Todos', 'Splicers', 'Big Daddies & Little Sisters', 'Segurança & Facções'].map(cat => (
                                                <button
                                                    key={cat}
                                                    type="button"
                                                    onClick={() => setBestiaryFilter(cat)}
                                                    className={bestiaryFilter === cat ? styles.brassBtn : styles.miniBtn}
                                                    style={{ padding: '4px 9px', fontSize: '11px' }}
                                                >
                                                    {cat}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className={styles.tonicGrid}>
                                        {raptureBestiary
                                            .filter(b => bestiaryFilter === 'Todos' || b.category === bestiaryFilter)
                                            .map(b => (
                                            <div key={b.name} className={styles.tonicCard} style={{ borderColor: 'rgba(138,28,36,0.5)' }}>
                                                <div>
                                                    <div style={{ fontSize: '10px', color: '#e8c4c7', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{b.category}</div>
                                                    <strong style={{ color: '#e6c579', fontSize: '15px' }}>{b.name}</strong>
                                                    <div style={{ fontSize: '11px', color: '#93aba8', margin: '5px 0' }}>{b.stats}</div>
                                                    <div style={{ fontSize: '12px', color: '#eae0cc', marginBottom: '5px' }}><strong>Ataques:</strong> {b.attacks}</div>
                                                    <div style={{ fontSize: '11px', color: '#cbbba0', fontStyle: 'italic' }}>{b.notes}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </section>

                        {/* BACKUP JSON */}
                        <section className={styles.decoPanel}>
                            <details>
                                <summary style={{ cursor: 'pointer', color: 'var(--rap-brass-light)', fontWeight: 700 }}>
                                    Backup do Terminal (Exportar / Importar JSON da Ficha)
                                </summary>
                                <textarea
                                    value={backupText}
                                    onChange={(e) => setBackupText(e.target.value)}
                                    placeholder="Cole ou gere o JSON completo deste cidadão de Rapture..."
                                    style={{ marginTop: '10px', fontFamily: 'monospace', fontSize: '12px' }}
                                />
                                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                                    <button
                                        type="button"
                                        className={styles.brassBtn}
                                        onClick={() => {
                                            const j = JSON.stringify(character, null, 2);
                                            setBackupText(j);
                                            navigator.clipboard?.writeText(j).catch(() => {});
                                            announceRadio('JSON copiado para a área de transferência!');
                                        }}
                                    >
                                        Gerar &amp; Copiar JSON
                                    </button>
                                    <button
                                        type="button"
                                        className={styles.cyanBtn}
                                        onClick={() => {
                                            try {
                                                const parsed = JSON.parse(backupText);
                                                if (parsed?.basicInfo && parsed?.characteristics) {
                                                    const merged: Character = { ...parsed, campaign: 'rapture', gameMode: 'pulp' };
                                                    setCharacter(merged);
                                                    saveCharacter(merged, characterId);
                                                    announceRadio('Registro restaurado a partir do JSON!');
                                                }
                                            } catch {
                                                announceRadio('⚠️ JSON inválido!');
                                            }
                                        }}
                                    >
                                        Restaurar JSON
                                    </button>
                                </div>
                            </details>
                        </section>
                    </div>
                )}
            </main>

            {/* ==================== MODAL DE OCUPAÇÕES DE RAPTURE ==================== */}
            {showOccupationModal && (
                <div className={styles.modalBackdrop} onClick={() => setShowOccupationModal(false)}>
                    <div className={styles.modalFrame} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeaderDeco}>
                            <h2 className={styles.sectionTitle}>Selecionar Ocupação em Rapture (1958)</h2>
                            <button type="button" className={styles.miniBtnCrimson} onClick={() => setShowOccupationModal(false)}>
                                <X size={16} />
                            </button>
                        </div>
                        <div style={{ padding: '12px 18px', borderBottom: '1px solid rgba(201,162,77,0.35)' }}>
                            <input
                                type="text"
                                placeholder="Buscar ocupação (ex: Ryan Security, Hephaestus, Fontaine, Batisfera, Médico, Detetive)..."
                                value={occupationSearch}
                                onChange={(e) => setOccupationSearch(e.target.value)}
                                autoFocus
                            />
                        </div>
                        <div className={styles.modalBodyDeco}>
                            <div className={styles.tonicGrid}>
                                {raptureOccupations
                                    .filter(o =>
                                        o.name.toLowerCase().includes(occupationSearch.toLowerCase()) ||
                                        (o.description && o.description.toLowerCase().includes(occupationSearch.toLowerCase()))
                                    )
                                    .map(occ => {
                                        const isExclusive = raptureExclusiveOccupations.some(rx => rx.name === occ.name);
                                        return (
                                            <div
                                                key={occ.name}
                                                onClick={() => handleSelectOccupation(occ.name)}
                                                className={styles.tonicCard}
                                                style={{
                                                    cursor: 'pointer',
                                                    borderColor: isExclusive ? '#00e5ff' : undefined,
                                                    background: isExclusive ? 'rgba(6, 36, 46, 0.92)' : undefined
                                                }}
                                            >
                                                <div>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px', marginBottom: '4px' }}>
                                                        <strong style={{ color: isExclusive ? '#7ef4ff' : '#f4d98c', fontSize: '15px' }}>{occ.name}</strong>
                                                        {isExclusive && (
                                                            <span style={{ fontSize: '9px', padding: '2px 6px', border: '1px solid #00e5ff', color: '#7ef4ff', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                                                                Rapture 1958
                                                            </span>
                                                        )}
                                                    </div>
                                                    {occ.description && (
                                                        <p style={{ fontSize: '11px', color: '#9dc2c9', fontStyle: 'italic', marginBottom: '6px' }}>
                                                            {occ.description}
                                                        </p>
                                                    )}
                                                    <div style={{ fontSize: '11px', color: 'var(--rap-brass)', marginBottom: '4px' }}>
                                                        <strong>Pontos:</strong> {occ.skillPoints} · <strong>Crédito:</strong> {occ.creditRating}
                                                    </div>
                                                    <div style={{ fontSize: '11px', color: '#cde3e7' }}>
                                                        <strong>Perícias (8):</strong> {[
                                                            ...occ.suggestedSkills,
                                                            ...(occ.skillChoices?.map(c => c.description) || [])
                                                        ].join(', ')}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Guiado de Perícias da Ocupação */}
            <OccupationSkillsModal
                isOpen={showOccupationSkillsModal}
                onClose={() => setShowOccupationSkillsModal(false)}
                occupation={getOccupationObj(character.basicInfo.occupation)}
                selectedSkills={character.selectedOccupationSkills}
                onConfirm={handleConfirmOccupationSkills}
                customSkillsCatalog={raptureSkills}
            />

            <SkillDetailModal
                isOpen={Boolean(selectedSkillForDetail)}
                onClose={() => setSelectedSkillForDetail(null)}
                skillName={selectedSkillForDetail}
                totalValue={selectedSkillForDetail ? getSkillTotal(selectedSkillForDetail) : 0}
                isArchetypeSkill={selectedSkillForDetail ? isArchetypeSkill(selectedSkillForDetail) : false}
            />

            <BookSheetModal
                isOpen={showBookSheetModal}
                onClose={() => setShowBookSheetModal(false)}
                character={character}
            />
        </div>
    );
}
