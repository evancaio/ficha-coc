'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText, Anchor, Sparkles } from 'lucide-react';
import { CampaignSetting } from '@/types/character';
import CharacterGallery, { GalleryItem } from '@/components/CharacterGallery';
import sovietStyles from '@/app/page.module.css';
import hubStyles from './HomeCampaignHub.module.css';

export default function HomeCampaignHub({ serverCharacters }: { serverCharacters: GalleryItem[] }) {
    const [campaign, setCampaign] = useState<CampaignSetting>('rapture');

    useEffect(() => {
        const saved = localStorage.getItem('coc_active_campaign');
        if (saved === 'soviet' || saved === 'rapture') {
            setCampaign(saved);
        }
    }, []);

    const handleSelectCampaign = (next: CampaignSetting) => {
        setCampaign(next);
        localStorage.setItem('coc_active_campaign', next);
    };

    return (
        <div>
            {/* Seletor Global de Campanha */}
            <nav className={hubStyles.switcherBar} aria-label="Selecionar Campanha">
                <button
                    type="button"
                    onClick={() => handleSelectCampaign('soviet')}
                    className={`${hubStyles.switchBtnSoviet} ${campaign === 'soviet' ? hubStyles.switchBtnSovietActive : ''}`}
                >
                    <span style={{ fontFamily: '"Segoe UI Symbol", "Noto Sans Symbols", serif', fontSize: '14px' }}>{'\u262D\uFE0E'}</span>
                    <span>Dossiê Soviético (1920–1940)</span>
                </button>
                <button
                    type="button"
                    onClick={() => handleSelectCampaign('rapture')}
                    className={`${hubStyles.switchBtnRapture} ${campaign === 'rapture' ? hubStyles.switchBtnRaptureActive : ''}`}
                >
                    <Anchor size={14} />
                    <span>Call of Rapture · BioShock Pulp (1958)</span>
                </button>
            </nav>

            {campaign === 'soviet' ? (
                <main className={sovietStyles.main}>
                    <header className={sovietStyles.hero}>
                        <span className={sovietStyles.kicker}>Chamado de Cthulhu · 7ª Edição</span>
                        <h1 className={sovietStyles.title}>Dossiê de Investigadores</h1>
                        <div>
                            <span className={sovietStyles.subtitle}>Архив следователей · Arquivo de Fichas</span>
                        </div>
                    </header>

                    <div className={sovietStyles.tools}>
                        <Link href="/character/new?campaign=soviet" className={sovietStyles.createButtonClassic}>
                            <FileText size={16} />
                            <span>+ Criar Nova Ficha</span>
                        </Link>
                    </div>

                    <div className={sovietStyles.container}>
                        <CharacterGallery serverCharacters={serverCharacters} campaignFilter="soviet" />
                    </div>
                </main>
            ) : (
                <main className={hubStyles.raptureMain}>
                    <header className={hubStyles.raptureHero}>
                        <div className={hubStyles.decoFrame}>
                            <div className={hubStyles.depthTag}>
                                <Anchor size={13} />
                                <span>Atlântico Norte · 63°02&apos;N 29°55&apos;W · Dezembro de 1958</span>
                            </div>
                            <h1 className={hubStyles.raptureTitle}>Call of Rapture</h1>
                            <p className={hubStyles.raptureQuote}>
                                &ldquo;Nem Deuses, Nem Reis. Apenas o Homem.&rdquo;
                            </p>
                            <div className={hubStyles.raptureDivider}>
                                <span />
                                <div className={hubStyles.raptureDiamond} />
                                <span />
                            </div>
                            <p className={hubStyles.raptureSub}>
                                Pulp Cthulhu 7ª Edição · ADAM, EVE, Plasmids &amp; A Queda da Utopia Submersa
                            </p>
                        </div>
                    </header>

                    <div className={hubStyles.raptureActions} style={{ gap: '14px', flexWrap: 'wrap' }}>
                        <Link href="/character/new?campaign=rapture" className={hubStyles.bathysphereBtn}>
                            <Sparkles size={17} color="#00e5ff" />
                            <span>+ Embarcar na Batisfera (Novo Cidadão de Rapture)</span>
                        </Link>
                        <a
                            href="/rapture-pulp-jogadores.html"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={hubStyles.bathysphereBtn}
                            style={{ background: 'linear-gradient(135deg, #2b210d 0%, #171105 100%)', borderColor: '#c9a24d', color: '#f4d98c' }}
                        >
                            <FileText size={16} color="#f4d98c" />
                            <span>Guia do Jogador (Suplemento)</span>
                        </a>
                    </div>

                    <div className={hubStyles.raptureContainer}>
                        <CharacterGallery serverCharacters={serverCharacters} campaignFilter="rapture" />
                    </div>
                </main>
            )}
        </div>
    );
}
