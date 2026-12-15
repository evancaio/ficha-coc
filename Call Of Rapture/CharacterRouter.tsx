'use client';

import { useState, useEffect } from 'react';
import { Character, CampaignSetting, GameMode } from '@/types/character';
import { loadCharacter } from '@/utils/storage';
import CharacterSheet from '@/components/CharacterSheet';
import RaptureSheet from './RaptureSheet';

interface CharacterRouterProps {
    initialData?: Character;
    characterId?: string;
    isNew?: boolean;
    initialMode?: GameMode;
    initialCampaign?: CampaignSetting;
}

export default function CharacterRouter({
    initialData,
    characterId,
    isNew = false,
    initialMode = 'classic',
    initialCampaign
}: CharacterRouterProps) {
    const [resolvedCampaign, setResolvedCampaign] = useState<CampaignSetting | null>(() => {
        if (initialCampaign) return initialCampaign;
        if (initialData?.campaign) return initialData.campaign;
        if (isNew) return 'soviet';
        return null; // Aguarda leitura rápida do localStorage para IDs char_*
    });

    useEffect(() => {
        if (resolvedCampaign !== null) return;
        if (characterId) {
            const localChar = loadCharacter(characterId);
            if (localChar?.campaign === 'rapture') {
                setResolvedCampaign('rapture');
                return;
            }
        }
        setResolvedCampaign('soviet');
    }, [characterId, resolvedCampaign]);

    if (resolvedCampaign === null) {
        return null;
    }

    if (resolvedCampaign === 'rapture') {
        return (
            <RaptureSheet
                initialData={initialData}
                characterId={characterId}
                isNew={isNew}
            />
        );
    }

    return (
        <CharacterSheet
            initialData={initialData}
            characterId={characterId}
            isNew={isNew}
            initialMode={initialMode}
        />
    );
}
