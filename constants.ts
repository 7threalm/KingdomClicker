import { BuildingDef, ResourceType, ResourceDef, RelicDef, Rarity, SpecialBuildingDef } from './types';
import { 
  Users, 
  Wheat, 
  Hammer, 
  Beer, 
  Church, 
  Castle, 
  Sword,
  BookOpen,
  TreePine,
  Pickaxe,
  Box,
  Mountain,
  Gem,
  Scroll,
  Crown,
  Skull,
  Feather,
  Anvil,
  Flame,
  Clover
} from 'lucide-react';

export const RESOURCES: Record<ResourceType, ResourceDef> = {
  [ResourceType.WOOD]: {
    id: ResourceType.WOOD,
    name: 'Wood',
    icon: 'https://i.imgur.com/yAxReMP.png',
    color: 'text-amber-200' // Changed to amber for wood look
  },
  [ResourceType.STONE]: {
    id: ResourceType.STONE,
    name: 'Stone',
    icon: 'https://i.imgur.com/wBPROzE.png',
    color: 'text-stone-300' // Changed to stone gray
  },
  [ResourceType.IRON]: {
    id: ResourceType.IRON,
    name: 'Iron',
    icon: 'https://i.imgur.com/Ysz7XmI.png', 
    color: 'text-blue-200' // Changed to blue-ish grey/silver
  },
  [ResourceType.GOLD]: {
    id: ResourceType.GOLD,
    name: 'Gold',
    icon: 'https://i.imgur.com/yxifgPj.png', 
    color: 'text-yellow-400' // Changed to bright gold
  }
};

export const INITIAL_RESOURCES: Record<ResourceType, number> = {
  [ResourceType.WOOD]: 15,
  [ResourceType.STONE]: 0,
  [ResourceType.IRON]: 0,
  [ResourceType.GOLD]: 0,
};

export const BUILDINGS: BuildingDef[] = [
  {
    id: 'peasant',
    name: 'Lumberjack',
    costs: { [ResourceType.WOOD]: 15 },
    production: { [ResourceType.WOOD]: 1 },
    description: 'A basic worker who chops wood in the forest.',
    icon: 'https://i.imgur.com/i23XY6y.png',
  },
  {
    id: 'quarry',
    name: 'Stone Quarry',
    costs: { [ResourceType.WOOD]: 100 },
    production: { [ResourceType.STONE]: 1 },
    description: 'A pit for excavating stone blocks.',
    icon: 'https://i.imgur.com/MwamHGw.png',
  },
  {
    id: 'farm',
    name: 'Logging Camp',
    costs: { [ResourceType.WOOD]: 250, [ResourceType.STONE]: 10 },
    production: { [ResourceType.WOOD]: 5 },
    description: 'Organized deforestation for mass production.',
    icon: 'https://i.imgur.com/3jlcTRo.png',
  },
  {
    id: 'blacksmith',
    name: 'Masonry Shop',
    costs: { [ResourceType.WOOD]: 500, [ResourceType.STONE]: 100 },
    production: { [ResourceType.STONE]: 3 },
    description: 'Refines rough rocks into usable construction stone.',
    icon: 'https://i.imgur.com/MSAmr4E.png',
  },
  {
    id: 'iron_mine',
    name: 'Iron Mine',
    costs: { [ResourceType.WOOD]: 1000, [ResourceType.STONE]: 500 },
    production: { [ResourceType.IRON]: 0.5 },
    description: 'Deep tunnels to extract precious iron ore.',
    icon: Mountain,
  },
  {
    id: 'tavern',
    name: 'Workers Tavern',
    costs: { [ResourceType.WOOD]: 1500, [ResourceType.STONE]: 400 },
    production: { [ResourceType.WOOD]: 15 },
    description: 'Happy workers work harder. Increases wood production.',
    icon: Beer,
  },
  {
    id: 'temple',
    name: 'Earth Temple',
    costs: { [ResourceType.WOOD]: 3000, [ResourceType.STONE]: 1500, [ResourceType.IRON]: 50 },
    production: { [ResourceType.STONE]: 10 },
    description: 'Prayers to the earth yield bountiful stone.',
    icon: Church,
  },
  {
    id: 'barracks',
    name: 'Garrison',
    costs: { [ResourceType.WOOD]: 5000, [ResourceType.STONE]: 2500, [ResourceType.IRON]: 200 },
    production: { [ResourceType.WOOD]: 40, [ResourceType.STONE]: 5 },
    description: 'Soldiers help clear land and move rocks.',
    icon: Sword,
  },
  {
    id: 'library',
    name: 'Guild Hall',
    costs: { [ResourceType.WOOD]: 15000, [ResourceType.STONE]: 10000, [ResourceType.IRON]: 500 },
    production: { [ResourceType.STONE]: 25, [ResourceType.IRON]: 2 },
    description: 'Architects optimize extraction of all resources.',
    icon: BookOpen,
  },
  {
    id: 'castle',
    name: 'Stone Keep',
    costs: { [ResourceType.WOOD]: 50000, [ResourceType.STONE]: 50000, [ResourceType.IRON]: 5000 },
    production: { [ResourceType.WOOD]: 100, [ResourceType.STONE]: 50, [ResourceType.IRON]: 10 },
    description: 'The center of your growing empire.',
    icon: Castle,
  }
];

export const RELICS: RelicDef[] = [
  {
    id: 'petrified_root',
    name: 'Petrified Root',
    description: 'Wood production +10%.',
    rarity: Rarity.COMMON,
    icon: Feather, 
    resourceSource: ResourceType.WOOD,
    baseThreshold: 500,
    effects: { multipliers: { [ResourceType.WOOD]: 0.1 } }
  },
  {
    id: 'ancient_chisel',
    name: 'Ancient Chisel',
    description: 'Stone production +15%.',
    rarity: Rarity.UNCOMMON,
    icon: Anvil, 
    resourceSource: ResourceType.STONE,
    baseThreshold: 1000,
    effects: { multipliers: { [ResourceType.STONE]: 0.15 } }
  },
  {
    id: 'golden_clover',
    name: 'Golden Clover',
    description: '10% chance for triple loot drop.',
    rarity: Rarity.RARE,
    icon: Clover,
    resourceSource: ResourceType.WOOD,
    baseThreshold: 2000,
    effects: { critChance: 0.1 } // 10% chance
  },
  {
    id: 'rusty_crown',
    name: 'Rusty Crown',
    description: 'Iron production +20%.',
    rarity: Rarity.RARE,
    icon: Crown,
    resourceSource: ResourceType.IRON,
    baseThreshold: 250, 
    effects: { multipliers: { [ResourceType.IRON]: 0.2 } }
  },
  {
    id: 'dragon_scale',
    name: 'Dragon Scale',
    description: 'Double production of ALL resources.',
    rarity: Rarity.LEGENDARY,
    icon: Flame,
    resourceSource: ResourceType.GOLD, 
    baseThreshold: 100000, 
    effects: { 
        multipliers: {
            [ResourceType.WOOD]: 1.0,
            [ResourceType.STONE]: 1.0,
            [ResourceType.IRON]: 1.0,
            [ResourceType.GOLD]: 1.0
        }
    }
  }
];

// Special buildings are now just powerful buildings
export const SPECIAL_BUILDINGS: SpecialBuildingDef[] = [
  {
    id: 'druid_circle',
    name: 'Druid Circle',
    reqRelicId: 'petrified_root',
    costs: { [ResourceType.WOOD]: 5000, [ResourceType.STONE]: 1000 },
    production: { [ResourceType.WOOD]: 50, [ResourceType.STONE]: 5 },
    description: 'Harness nature to regrow forests instantly.',
    icon: TreePine, 
  },
  {
    id: 'sculptors_studio',
    name: 'Sculptor Studio',
    reqRelicId: 'ancient_chisel',
    costs: { [ResourceType.STONE]: 5000, [ResourceType.IRON]: 500 },
    production: { [ResourceType.STONE]: 40, [ResourceType.GOLD]: 0.1 },
    description: 'Create masterpieces that attract wealth.',
    icon: Hammer,
  },
  {
    id: 'throne_room',
    name: 'High Throne',
    reqRelicId: 'rusty_crown',
    costs: { [ResourceType.WOOD]: 20000, [ResourceType.STONE]: 20000, [ResourceType.IRON]: 2000 },
    production: { [ResourceType.GOLD]: 1 },
    description: 'A seat of power that commands tribute.',
    icon: Castle,
  },
  {
    id: 'dragon_shrine',
    name: 'Dragon Shrine',
    reqRelicId: 'dragon_scale',
    costs: { [ResourceType.STONE]: 100000, [ResourceType.IRON]: 50000 },
    production: { [ResourceType.STONE]: 500, [ResourceType.IRON]: 100, [ResourceType.GOLD]: 5 },
    description: 'Worship the ancient beast for massive gains.',
    icon: Flame,
  }
];