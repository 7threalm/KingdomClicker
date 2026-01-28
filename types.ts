import { ElementType } from 'react';

export enum ResourceType {
  WOOD = 'WOOD',
  STONE = 'STONE',
  IRON = 'IRON',
  GOLD = 'GOLD',
}

export enum Rarity {
  COMMON = 'Common',
  UNCOMMON = 'Uncommon',
  RARE = 'Rare',
  LEGENDARY = 'Legendary',
}

export interface ResourceDef {
  id: ResourceType;
  name: string;
  icon: ElementType | string;
  color: string;
}

export interface BuildingDef {
  id: string;
  name: string;
  costs: Partial<Record<ResourceType, number>>;
  production: Partial<Record<ResourceType, number>>;
  description: string;
  icon: ElementType | string;
}

export interface RelicDef {
  id: string;
  name: string;
  description: string;
  rarity: Rarity;
  icon: ElementType | string;
  resourceSource: ResourceType; // The resource that generates progress for this relic
  baseThreshold: number; // The amount of resource produced to trigger drop
  effects?: {
    multipliers?: Partial<Record<ResourceType, number>>;
    critChance?: number; // 0.0 to 1.0
  }; 
}

export interface SpecialBuildingDef extends BuildingDef {
  reqRelicId: string; // The relic required to unlock this building
}

export interface GameState {
  resources: Record<ResourceType, number>;
  buildings: Record<string, number>; // buildingId -> count
  
  // Relic System
  relics: string[]; // List of owned relic IDs
  relicProgress: Record<string, number>; // relicId -> current progress
  relicThresholds: Record<string, number>; // relicId -> randomized target threshold
  
  lastSaved: number;
  startTime: number;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color?: string;
}

export interface ResourcePopup {
  id: number;
  resourceId: ResourceType;
  amount: number;
  isCrit: boolean;
}

export interface AdvisorMessage {
  id: string;
  text: string;
  timestamp: number;
}