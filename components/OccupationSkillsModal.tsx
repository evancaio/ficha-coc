'use client';

import { useState, useEffect, useMemo } from 'react';
import { Lock, Unlock, Check, ShieldAlert } from 'lucide-react';
import { Occupation } from '@/data/occupations';
import { skills, SkillDefinition, skillCategories, getSkillBaseValue } from '@/data/skills';
import SovietBadge from './SovietBadge';
import styles from './SkillSelectorModal.module.css';

interface OccupationSkillsModalProps {
    isOpen: boolean;
    onClose: () => void;
    occupation?: Occupation;
    selectedSkills: string[];
    onConfirm: (skillNames: string[]) => void;
    customSkillsCatalog?: SkillDefinition[];
}

const REPEATABLE_BASE_SKILLS = [
    "Arte e Ofício",
    "Língua (Outra)",
    "Pilotar",
    "Sobrevivência",
    "Ciência (Outra)",
    "Conhecimento"
];

export default function OccupationSkillsModal({
    isOpen,
    onClose,
    occupation,
    selectedSkills,
    onConfirm,
    customSkillsCatalog
}: OccupationSkillsModalProps) {
    const activeSkillsCatalog = customSkillsCatalog || skills;
    const [keeperFreeMode, setKeeperFreeMode] = useState(false);
    const [choiceSelections, setChoiceSelections] = useState<Record<number, string[]>>({});
    const [freeModeSelected, setFreeModeSelected] = useState<string[]>([]);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('Todas');

    const fixedSkills = useMemo(() => {
        if (!occupation) return [];
        return occupation.suggestedSkills.filter(s => s !== 'Nível de Crédito');
    }, [occupation]);

    const choices = useMemo(() => occupation?.skillChoices || [], [occupation]);

    // Inicializa as escolhas mapeando o que já estava selecionado na ficha para os grupos da ocupação
    useEffect(() => {
        if (!isOpen || !occupation) return;

        setSearch('');
        setSelectedCategory('Todas');

        const currentWithoutCredit = selectedSkills.filter(s => s !== 'Nível de Crédito');
        setFreeModeSelected(currentWithoutCredit.length > 0 ? currentWithoutCredit : [...fixedSkills]);

        // Verifica se a seleção atual tirou alguma perícia fixa (indicando uso prévio do Modo Livre do Guardião)
        const missingFixed = fixedSkills.some(f => !currentWithoutCredit.includes(f));
        setKeeperFreeMode(missingFixed && currentWithoutCredit.length === 8);

        const remainingPool = currentWithoutCredit.filter(s => !fixedSkills.includes(s));
        const usedFromPool = new Set<string>();
        const initialMap: Record<number, string[]> = {};

        // 1º passo: alocar perícias nas escolhas restritas (options.length > 0)
        choices.forEach((choice, idx) => {
            if (choice.options.length > 0) {
                const matched: string[] = [];
                for (const item of remainingPool) {
                    if (matched.length >= choice.count) break;
                    if (!usedFromPool.has(item) && choice.options.includes(item)) {
                        matched.push(item);
                        usedFromPool.add(item);
                    }
                }
                initialMap[idx] = matched;
            }
        });

        // 2º passo: alocar perícias restantes nas escolhas livres (options.length === 0)
        choices.forEach((choice, idx) => {
            if (choice.options.length === 0) {
                const matched: string[] = [];
                for (const item of remainingPool) {
                    if (matched.length >= choice.count) break;
                    if (!usedFromPool.has(item)) {
                        matched.push(item);
                        usedFromPool.add(item);
                    }
                }
                initialMap[idx] = matched;
            }
        });

        setChoiceSelections(initialMap);
    }, [isOpen, occupation, selectedSkills, fixedSkills, choices]);

    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    // Se não houver ocupação definida (modo totalmente avulso), usa seleção livre de até 8 perícias
    const effectiveFreeMode = !occupation || keeperFreeMode;

    const getSkillMeta = (skillName: string) => {
        const exact = activeSkillsCatalog.find(s => s.name === skillName);
        if (exact) return exact;
        const baseName = skillName.replace(/\s*#\d+$/, '').replace(/\s*\([^)]*\)$/, '');
        const parent = activeSkillsCatalog.find(s => s.name === baseName || skillName.startsWith(s.name));
        return {
            name: skillName,
            baseValue: parent ? parent.baseValue : getSkillBaseValue(skillName),
            category: parent?.category || 'Conhecimento',
            requiresSpecialization: /#\d+$/.test(skillName)
        };
    };

    // Conjunto de todas as perícias selecionadas no modo guiado
    const guidedSelectedExcludingCredit = [
        ...fixedSkills,
        ...Object.values(choiceSelections).flat()
    ];

    const handleToggleChoiceSkill = (choiceIdx: number, maxCount: number, skillName: string) => {
        setChoiceSelections(prev => {
            const currentGroup = prev[choiceIdx] || [];
            if (currentGroup.includes(skillName)) {
                return {
                    ...prev,
                    [choiceIdx]: currentGroup.filter(s => s !== skillName)
                };
            }
            // Se count === 1, troca direta para facilitar (comportamento de rádio)
            if (maxCount === 1) {
                return {
                    ...prev,
                    [choiceIdx]: [skillName]
                };
            }
            if (currentGroup.length >= maxCount) {
                return prev;
            }
            return {
                ...prev,
                [choiceIdx]: [...currentGroup, skillName]
            };
        });
    };

    const handleToggleFreeModeSkill = (skillName: string) => {
        if (skillName === 'Nível de Crédito') return;
        setFreeModeSelected(prev => {
            if (prev.includes(skillName)) {
                return prev.filter(s => s !== skillName);
            }
            if (prev.length >= 8) return prev;
            return [...prev, skillName];
        });
    };

    // Gera lista de perícias disponíveis para escolhas abertas (incluindo 2ª instância de especializações repetíveis)
    const getOpenChoiceCatalog = (currentGroup: string[], otherTaken: Set<string>) => {
        const list = activeSkillsCatalog
            .filter(s => s.name !== 'Nível de Crédito' && s.name !== 'Mythos de Cthulhu')
            .map(s => {
                // Se for repetível (ex: Língua (Outra) ou Arte e Ofício) e a base já foi pega em outro grupo,
                // oferece uma nova instância numerada (#2, #3...)
                if (REPEATABLE_BASE_SKILLS.includes(s.name) && otherTaken.has(s.name)) {
                    // Verifica se já há alguma instância selecionada neste próprio grupo
                    const existingInGroup = currentGroup.find(item => item === s.name || item.startsWith(`${s.name} #`));
                    if (existingInGroup) {
                        return getSkillMeta(existingInGroup);
                    }
                    let n = 2;
                    while (otherTaken.has(`${s.name} #${n}`)) {
                        n++;
                    }
                    return {
                        ...s,
                        name: `${s.name} #${n}`,
                        requiresSpecialization: true
                    };
                }
                return s;
            });

        // Também preserva qualquer perícia customizada já selecionada no grupo atual
        currentGroup.forEach(sel => {
            if (!list.some(item => item.name === sel)) {
                list.unshift(getSkillMeta(sel));
            }
        });

        return list.filter(skill => {
            const matchesSearch = skill.name.toLowerCase().includes(search.toLowerCase());
            const matchesCategory = selectedCategory === 'Todas' || skill.category === selectedCategory;
            return matchesSearch && matchesCategory;
        });
    };

    const totalRequiredChoices = choices.reduce((sum, c) => sum + c.count, 0);
    const totalPickedChoices = Object.values(choiceSelections).reduce((sum, arr) => sum + arr.length, 0);

    const isGuidedComplete = choices.every((c, idx) => (choiceSelections[idx]?.length || 0) === c.count);
    const isFreeComplete = freeModeSelected.length === 8;
    const canConfirm = effectiveFreeMode ? isFreeComplete : isGuidedComplete;

    const handleConfirm = () => {
        const finalWithoutCredit = effectiveFreeMode
            ? freeModeSelected
            : Array.from(new Set([...fixedSkills, ...Object.values(choiceSelections).flat()]));

        onConfirm([...finalWithoutCredit, 'Nível de Crédito']);
        onClose();
    };

    return (
        <div className={styles.modalOverlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className={styles.modalContent} style={{ maxWidth: '1060px' }}>
                {/* Cabeçalho */}
                <div className={styles.modalHeader}>
                    <div>
                        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span>Perícias Ocupacionais{occupation ? ` — ${occupation.name}` : ''}</span>
                            {occupation?.isSoviet && <SovietBadge label="Campanha URSS" />}
                        </h2>
                        <p className={styles.description}>
                            {effectiveFreeMode
                                ? 'Modo Livre (Permissão do Guardião): escolha quaisquer 8 perícias ocupacionais (+ Nível de Crédito).'
                                : 'Siga as regras da sua ocupação abaixo para completar suas 8 perícias ocupacionais (+ Nível de Crédito).'}
                        </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {occupation && (
                            <button
                                type="button"
                                onClick={() => {
                                    if (!keeperFreeMode) {
                                        setFreeModeSelected(Array.from(new Set(guidedSelectedExcludingCredit)).slice(0, 8));
                                    }
                                    setKeeperFreeMode(!keeperFreeMode);
                                }}
                                title="Em Call of Cthulhu, o Guardião pode autorizar substituir uma perícia ocupacional caso faça sentido para o antecedente do investigador."
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    fontSize: '11px',
                                    padding: '5px 10px',
                                    background: keeperFreeMode ? 'var(--red)' : 'transparent',
                                    color: 'var(--paper)',
                                    border: '1px solid var(--paper2)',
                                    cursor: 'pointer'
                                }}
                            >
                                {keeperFreeMode ? <Lock size={13} /> : <Unlock size={13} />}
                                {keeperFreeMode ? 'Voltar às Regras da Ocupação' : 'Modo Livre (Guardião)'}
                            </button>
                        )}
                        <button className={styles.modalClose} onClick={onClose} aria-label="Fechar">×</button>
                    </div>
                </div>

                {/* Corpo do Modal */}
                <div className={styles.modalBody} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    {!effectiveFreeMode && occupation ? (
                        <>
                            {/* Bloco 1: Perícias Obrigatórias Fixas */}
                            <div style={{ background: 'var(--field)', border: '2px solid var(--ink)', padding: '12px 14px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '6px' }}>
                                    <strong style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                        <Lock size={14} color="var(--red)" />
                                        Perícias Obrigatórias da Ocupação ({fixedSkills.length} fixas + Nível de Crédito)
                                    </strong>
                                    <span style={{ fontSize: '11px', color: 'var(--mute)', fontWeight: 700 }}>
                                        Incluídas automaticamente
                                    </span>
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                    {[...fixedSkills, 'Nível de Crédito'].map(skillName => {
                                        const meta = getSkillMeta(skillName);
                                        const baseLabel = skillName === 'Nível de Crédito'
                                            ? `Créd: ${occupation.creditRating}`
                                            : `Base: ${meta.baseValue}%`;
                                        return (
                                            <div
                                                key={skillName}
                                                style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    padding: '6px 10px',
                                                    background: 'rgba(196, 48, 43, 0.1)',
                                                    border: '1.5px solid var(--ink)',
                                                    fontSize: '13px',
                                                    fontWeight: 700
                                                }}
                                            >
                                                <Lock size={12} color="var(--red)" />
                                                <span>{skillName}</span>
                                                <span style={{ fontSize: '11px', color: 'var(--mute)', fontWeight: 600 }}>
                                                    ({baseLabel})
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Caso a ocupação tenha todas as 8 fixas */}
                            {choices.length === 0 && (
                                <div style={{ padding: '16px', border: '1.5px dashed var(--ink)', textAlign: 'center', fontSize: '14px' }}>
                                    Esta ocupação já possui todas as <strong>8 perícias ocupacionais fixas</strong> definidas pelo livro de regras.
                                </div>
                            )}

                            {/* Blocos 2..N: Escolhas Estruturadas */}
                            {choices.map((choice, cIdx) => {
                                const currentGroup = choiceSelections[cIdx] || [];
                                const isComplete = currentGroup.length === choice.count;

                                // Perícias já ocupadas nas fixas ou em OUTROS grupos de escolha
                                const takenElsewhere = new Set<string>(fixedSkills);
                                Object.entries(choiceSelections).forEach(([otherIdx, arr]) => {
                                    if (Number(otherIdx) !== cIdx) {
                                        arr.forEach(s => takenElsewhere.add(s));
                                    }
                                });

                                const isRestricted = choice.options.length > 0;
                                const optionsToRender = isRestricted
                                    ? choice.options.map(getSkillMeta)
                                    : getOpenChoiceCatalog(currentGroup, takenElsewhere);

                                return (
                                    <div
                                        key={cIdx}
                                        style={{
                                            border: `2px solid ${isComplete ? 'var(--ink)' : 'var(--red)'}`,
                                            background: 'var(--paper)',
                                            padding: '12px 14px'
                                        }}
                                    >
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            paddingBottom: '10px',
                                            marginBottom: '12px',
                                            borderBottom: '1.5px solid var(--ink)',
                                            flexWrap: 'wrap',
                                            gap: '8px'
                                        }}>
                                            <div>
                                                <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--mute)' }}>
                                                    Escolha da Ocupação #{cIdx + 1}
                                                </div>
                                                <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ink)' }}>
                                                    Escolha {choice.count}: {choice.description}
                                                </div>
                                            </div>
                                            <span style={{
                                                padding: '4px 10px',
                                                fontSize: '12px',
                                                fontWeight: 700,
                                                background: isComplete ? 'var(--ink)' : 'var(--red)',
                                                color: 'var(--paper)'
                                            }}>
                                                {currentGroup.length} / {choice.count} selecionada(s)
                                            </span>
                                        </div>

                                        {/* Busca e filtro apenas para escolhas abertas */}
                                        {!isRestricted && (
                                            <div style={{ marginBottom: '12px' }}>
                                                <input
                                                    type="text"
                                                    placeholder="Buscar perícia para esta escolha livre..."
                                                    value={search}
                                                    onChange={(e) => setSearch(e.target.value)}
                                                    className={styles.searchInput}
                                                />
                                                <div className={styles.categoryFilters}>
                                                    <button
                                                        type="button"
                                                        className={selectedCategory === 'Todas' ? styles.categoryActive : ''}
                                                        onClick={() => setSelectedCategory('Todas')}
                                                    >
                                                        Todas
                                                    </button>
                                                    {skillCategories.filter(cat => cat !== 'Mythos').map(cat => (
                                                        <button
                                                            type="button"
                                                            key={cat}
                                                            className={selectedCategory === cat ? styles.categoryActive : ''}
                                                            onClick={() => setSelectedCategory(cat)}
                                                        >
                                                            {cat}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {optionsToRender.length === 0 ? (
                                            <div className={styles.noResults}>Nenhuma perícia encontrada para o filtro atual.</div>
                                        ) : (
                                            <div className={styles.skillGrid}>
                                                {optionsToRender.map(skill => {
                                                    const isSelectedHere = currentGroup.includes(skill.name);
                                                    const isTakenElsewhere = takenElsewhere.has(skill.name);
                                                    const groupFull = !isSelectedHere && choice.count > 1 && currentGroup.length >= choice.count;
                                                    const isDisabled = isTakenElsewhere || groupFull;

                                                    return (
                                                        <div
                                                            key={skill.name}
                                                            className={`${styles.skillCard} ${isSelectedHere ? styles.skillCardSelected : ''}`}
                                                            onClick={() => !isDisabled && handleToggleChoiceSkill(cIdx, choice.count, skill.name)}
                                                            style={isDisabled ? { opacity: 0.45, cursor: 'not-allowed' } : {}}
                                                        >
                                                            <div className={styles.skillCardHeader}>
                                                                <h3>{skill.name}</h3>
                                                                {isSelectedHere && <Check size={16} className={styles.checkmark} />}
                                                            </div>
                                                            <div className={styles.skillCardDetails}>
                                                                <span className={styles.skillCategory}>
                                                                    {isTakenElsewhere ? 'Já incluída na ficha' : skill.category}
                                                                </span>
                                                                <span className={styles.skillBase}>Base: {skill.baseValue}%</span>
                                                            </div>
                                                            {skill.requiresSpecialization && (
                                                                <span className={styles.specializationBadge}>Especifique na ficha</span>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </>
                    ) : (
                        /* Modo Livre (Permissão do Guardião ou sem ocupação selecionada) */
                        <>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '10px 14px',
                                background: '#fef3c7',
                                border: '1.5px solid #92400e',
                                color: '#78350f',
                                fontSize: '13px'
                            }}>
                                <ShieldAlert size={18} />
                                <span>
                                    <strong>Modo Livre (Permissão do Guardião):</strong> Selecione exatamente <strong>8 perícias quaisquer</strong> abaixo. O <strong>Nível de Crédito</strong> permanece incluído automaticamente.
                                </span>
                            </div>

                            <div>
                                <input
                                    type="text"
                                    placeholder="Buscar perícia..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className={styles.searchInput}
                                />
                                <div className={styles.categoryFilters}>
                                    <button
                                        type="button"
                                        className={selectedCategory === 'Todas' ? styles.categoryActive : ''}
                                        onClick={() => setSelectedCategory('Todas')}
                                    >
                                        Todas
                                    </button>
                                    {skillCategories.map(cat => (
                                        <button
                                            type="button"
                                            key={cat}
                                            className={selectedCategory === cat ? styles.categoryActive : ''}
                                            onClick={() => setSelectedCategory(cat)}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className={styles.skillGrid}>
                                {activeSkillsCatalog
                                    .filter(s => s.name !== 'Nível de Crédito')
                                    .filter(s => {
                                        const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase());
                                        const matchesCategory = selectedCategory === 'Todas' || s.category === selectedCategory;
                                        return matchesSearch && matchesCategory;
                                    })
                                    .map(skill => {
                                        const isSelected = freeModeSelected.includes(skill.name);
                                        const isDisabled = !isSelected && freeModeSelected.length >= 8;
                                        return (
                                            <div
                                                key={skill.name}
                                                className={`${styles.skillCard} ${isSelected ? styles.skillCardSelected : ''}`}
                                                onClick={() => !isDisabled && handleToggleFreeModeSkill(skill.name)}
                                                style={isDisabled ? { opacity: 0.45, cursor: 'not-allowed' } : {}}
                                            >
                                                <div className={styles.skillCardHeader}>
                                                    <h3>{skill.name}</h3>
                                                    {isSelected && <Check size={16} className={styles.checkmark} />}
                                                </div>
                                                <div className={styles.skillCardDetails}>
                                                    <span className={styles.skillCategory}>{skill.category}</span>
                                                    <span className={styles.skillBase}>Base: {skill.baseValue}%</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        </>
                    )}
                </div>

                {/* Rodapé */}
                <div className={styles.modalFooter}>
                    <div className={styles.selectedCount}>
                        {effectiveFreeMode ? (
                            <span>
                                {freeModeSelected.length} / 8 perícias ocupacionais selecionadas (+ Nível de Crédito)
                            </span>
                        ) : (
                            <span>
                                {fixedSkills.length + totalPickedChoices} / 8 perícias ocupacionais definidas (+ Nível de Crédito)
                                {totalRequiredChoices > 0 && totalPickedChoices < totalRequiredChoices && (
                                    <span style={{ color: 'var(--red)', marginLeft: '8px' }}>
                                        — Faltam {totalRequiredChoices - totalPickedChoices} escolha(s)
                                    </span>
                                )}
                            </span>
                        )}
                    </div>
                    <div className={styles.modalActions}>
                        <button type="button" className={styles.cancelButton} onClick={onClose}>
                            Cancelar
                        </button>
                        <button
                            type="button"
                            className={styles.confirmButton}
                            onClick={handleConfirm}
                            disabled={!canConfirm}
                            style={!canConfirm ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
                        >
                            Confirmar Perícias
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
