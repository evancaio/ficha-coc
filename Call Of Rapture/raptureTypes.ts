import type { Characteristics } from '@/types/character';

export interface OwnedPlasmid {
  id: string;
  level: 1 | 2 | 3;
  equipped: boolean;
  adamSpent?: number; // Total de ADAM investido para reembolso ao vender/desfazer
  sanCost?: number; // Custo real aplicado na Sanidade Máxima (para reembolso exato)
}

export interface OwnedTonic {
  id: string;
  category: 'Físico' | 'Engenharia' | 'Combate';
  equipped: boolean;
  adamSpent?: number; // ADAM gasto para reembolso ao vender/desfazer
  sanCost?: number; // Custo real aplicado na Sanidade Máxima (para reembolso exato)
}

export interface GeneBankSlots {
  plasmids: number; // Inicial: 2
  physicalTonics: number; // Inicial: 2
  engineeringTonics: number; // Inicial: 2
  combatTonics: number; // Inicial: 2
}

export interface RaptureWeaponUpgradeState {
  specialAmmo?: string;
  upgrades: string[]; // 'damage' | 'magazine' | 'recoil'
}

export interface RaptureData {
  district: string;
  faction: string;
  coreCharacteristic?: keyof Characteristics;
  adam: number;
  eveCurrent: number;
  eveMaxBonus: number;
  littleSistersRescued: number;
  littleSistersHarvested: number;
  geneBankSlots: GeneBankSlots;
  ownedPlasmids: OwnedPlasmid[];
  ownedTonics: OwnedTonic[];
  weaponMods: Record<number, RaptureWeaponUpgradeState>;
  geneticEchoLog: string[];
  splicingMutations: string;
}
