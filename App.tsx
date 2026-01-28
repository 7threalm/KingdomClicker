import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, FloatingText, ResourceType, RelicDef, Rarity, ResourcePopup } from './types';
import { INITIAL_RESOURCES, BUILDINGS, RESOURCES, RELICS, SPECIAL_BUILDINGS } from './constants';
import { BuildingRow } from './components/BuildingRow';
import { GameIcon } from './components/GameIcon';
import { Crown, Sparkles, Hammer, Gem, X } from 'lucide-react';

export default function App() {
  // Game State
  const [resources, setResources] = useState<Record<ResourceType, number>>(INITIAL_RESOURCES);
  const [buildings, setBuildings] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    BUILDINGS.forEach(b => initial[b.id] = 0);
    SPECIAL_BUILDINGS.forEach(b => initial[b.id] = 0);
    return initial;
  });

  // Relic State
  const [ownedRelics, setOwnedRelics] = useState<string[]>([]);
  const [relicProgress, setRelicProgress] = useState<Record<string, number>>({});
  const [relicThresholds, setRelicThresholds] = useState<Record<string, number>>(() => {
    // Initialize thresholds with randomness (+/- 15%)
    const thresholds: Record<string, number> = {};
    RELICS.forEach(r => {
        const variance = (Math.random() * 0.3) - 0.15; // -0.15 to +0.15
        thresholds[r.id] = r.baseThreshold * (1 + variance);
    });
    return thresholds;
  });

  // UI State
  const [pendingRelic, setPendingRelic] = useState<RelicDef | null>(null); // For popup
  const [rates, setRates] = useState<Record<ResourceType, number>>(() => {
    const initialRates = {} as Record<ResourceType, number>;
    Object.values(RESOURCES).forEach(r => initialRates[r.id] = 0);
    return initialRates;
  });
  const [multipliers, setMultipliers] = useState<Record<ResourceType, number>>(() => {
      const initialMults = {} as Record<ResourceType, number>;
      Object.values(RESOURCES).forEach(r => initialMults[r.id] = 1);
      return initialMults;
  });
  const [critChance, setCritChance] = useState<number>(0);
  
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [resourcePopups, setResourcePopups] = useState<ResourcePopup[]>([]);
  
  // Refs for loop
  const resourcesRef = useRef(resources);
  const relicProgressRef = useRef(relicProgress);
  const ownedRelicsRef = useRef(ownedRelics);
  const critChanceRef = useRef(critChance);

  // --- Core Game Logic ---

  // Calculate production rates
  const calculateRates = useCallback(() => {
    const newRates = {} as Record<ResourceType, number>;
    const currentMultipliers = {} as Record<ResourceType, number>;
    let currentCritChance = 0;
    
    // Initialize
    Object.values(RESOURCES).forEach(r => {
        newRates[r.id] = 0;
        currentMultipliers[r.id] = 1; // Base multiplier is 1x
    });

    // 1. Calculate Relic Multipliers & Stats
    // Relic buffs are now AUTOMATIC if owned
    ownedRelics.forEach(relicId => {
        const relic = RELICS.find(r => r.id === relicId);
        if (relic && relic.effects) {
            // Add Multipliers
            if (relic.effects.multipliers) {
                Object.entries(relic.effects.multipliers).forEach(([resKey, bonus]) => {
                    if (bonus) {
                        currentMultipliers[resKey as ResourceType] += bonus;
                    }
                });
            }
            // Add Crit Chance
            if (relic.effects.critChance) {
                currentCritChance += relic.effects.critChance;
            }
        }
    });

    // 2. Calculate Base Production from Buildings
    const baseProduction = {} as Record<ResourceType, number>;
    Object.values(RESOURCES).forEach(r => baseProduction[r.id] = 0);

    const ALL_BUILDINGS = [...BUILDINGS, ...SPECIAL_BUILDINGS];

    ALL_BUILDINGS.forEach(b => {
      const count = buildings[b.id] || 0;
      if (count > 0) {
        Object.entries(b.production).forEach(([resKey, amount]) => {
            if (amount) baseProduction[resKey as ResourceType] += amount * count;
        });
      }
    });

    // 3. Apply Multipliers to Base Production
    Object.keys(baseProduction).forEach(key => {
        const resKey = key as ResourceType;
        newRates[resKey] = baseProduction[resKey] * currentMultipliers[resKey];
    });

    setRates(newRates);
    setMultipliers(currentMultipliers);
    setCritChance(currentCritChance);
  }, [buildings, ownedRelics]);

  useEffect(() => {
    calculateRates();
    resourcesRef.current = resources;
    relicProgressRef.current = relicProgress;
    ownedRelicsRef.current = ownedRelics;
    critChanceRef.current = critChance;
  }, [buildings, resources, relicProgress, ownedRelics, critChance, calculateRates]);


  // Helper for popups
  const addResourcePopup = (resourceId: ResourceType, amount: number, isCrit: boolean) => {
      // Don't spam: only show if amount is significant enough or every few ticks?
      // For now, let's just let it rip but maybe filter small values visually
      if (amount <= 0) return;
      
      const id = Math.random();
      setResourcePopups(prev => [...prev, { id, resourceId, amount, isCrit }]);
      setTimeout(() => {
          setResourcePopups(prev => prev.filter(p => p.id !== id));
      }, 800);
  };

  // Game Loop (Ticking every 1s instead of 100ms for clearer Popups)
  // To support the "Crit" mechanic feeling impactful, slightly slower tick rate with higher yields is better.
  useEffect(() => {
    const tickRate = 1000; // 1 second ticks
    const interval = setInterval(() => {
      
      const newResources = { ...resourcesRef.current };
      const currentRelicProgress = { ...relicProgressRef.current };
      let resourceChanged = false;
      let relicFound: RelicDef | null = null;
      
      // Calculate Crit for this tick
      const isCrit = Math.random() < critChanceRef.current;
      const tickMultiplier = isCrit ? 3 : 1;

      // Production & Loot System
      Object.entries(rates).forEach(([resKey, rate]) => {
        const r = rate as number;
        if (r > 0) {
            // Since tickRate is 1000ms, rate is per second, so we add full rate * tickMultiplier
            const productionAmount = r * tickMultiplier;
            
            // 1. Add Resources
            newResources[resKey as ResourceType] += productionAmount;
            resourceChanged = true;

            // Trigger Popup for this resource
            addResourcePopup(resKey as ResourceType, productionAmount, isCrit);

            // 2. Relic Progress Logic 
            RELICS.forEach(relic => {
                // If relic matches this resource AND we don't own it yet
                if (relic.resourceSource === resKey && !ownedRelicsRef.current.includes(relic.id)) {
                    const currentProg = currentRelicProgress[relic.id] || 0;
                    // Progress is based on raw production, maybe ignore crit for progress? 
                    // Let's include crit, makes lucky drops feel good for finding relics too.
                    const newProg = currentProg + productionAmount;
                    
                    const target = relicThresholds[relic.id];
                    if (newProg >= target) {
                        relicFound = relic;
                    }
                    
                    currentRelicProgress[relic.id] = newProg;
                }
            });
        }
      });

      if (resourceChanged) {
          setResources(newResources);
          setRelicProgress(currentRelicProgress);
      }

      if (relicFound) {
          setPendingRelic((prev) => prev ? prev : relicFound); 
      }

    }, tickRate);

    return () => clearInterval(interval);
  }, [rates, relicThresholds]);


  // --- Interaction Handlers ---

  const collectRelic = () => {
      if (!pendingRelic) return;
      
      setOwnedRelics(prev => [...prev, pendingRelic.id]);
      setPendingRelic(null);
      
      // Visual feedback
      addFloatingText(window.innerWidth / 2, window.innerHeight / 2, 'Relic Collected!', 'text-amber-300 cinzel text-3xl');
  };

  const addFloatingText = (x: number, y: number, text: string, colorClass: string = 'text-white') => {
    const id = Date.now() + Math.random();
    setFloatingTexts(prev => [...prev, { id, x, y, text, color: colorClass }]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(ft => ft.id !== id));
    }, 1000);
  };

  const getBuildingCost = (baseCost: number, count: number) => {
      return Math.floor(baseCost * Math.pow(1.15, count));
  };

  // Combined building handler
  const buyBuilding = (id: string) => {
    const ALL_BUILDINGS = [...BUILDINGS, ...SPECIAL_BUILDINGS];
    const building = ALL_BUILDINGS.find(b => b.id === id);
    if (!building) return;

    const count = buildings[id] || 0;
    
    // Check affordability
    let canAfford = true;
    const currentCosts: Record<string, number> = {};

    Object.entries(building.costs).forEach(([resKey, baseCost]) => {
        if (!baseCost) return;
        const cost = getBuildingCost(baseCost, count);
        currentCosts[resKey] = cost;
        if (resources[resKey as ResourceType] < cost) {
            canAfford = false;
        }
    });

    if (canAfford) {
      // Deduct resources
      const newResources = { ...resources };
      Object.entries(currentCosts).forEach(([resKey, cost]) => {
          newResources[resKey as ResourceType] -= cost;
      });
      setResources(newResources);

      setBuildings(prev => ({
        ...prev,
        [id]: (prev[id] || 0) + 1
      }));
      
      addFloatingText(
          window.innerWidth / 2, 
          window.innerHeight / 2, 
          `${building.name} Constructed`, 
          'text-amber-400 cinzel text-2xl'
      );
    }
  };

  const getRarityColor = (rarity: Rarity) => {
      switch(rarity) {
          case Rarity.COMMON: return 'text-slate-300';
          case Rarity.UNCOMMON: return 'text-green-400';
          case Rarity.RARE: return 'text-blue-400';
          case Rarity.LEGENDARY: return 'text-amber-500';
          default: return 'text-white';
      }
  };

  // Merge lists for the sidebar
  const SIDEBAR_BUILDINGS = [...BUILDINGS, ...SPECIAL_BUILDINGS]; // We just show all of them now

  return (
    <div className="flex h-screen bg-[#0c0a09] text-[#e7e5e4] font-sans overflow-hidden select-none">
      
      {/* --- RELIC POPUP MODAL --- */}
      {pendingRelic && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
              <div className="bg-[#1c1917] border-2 border-amber-600/50 p-8 rounded-lg shadow-2xl max-w-md w-full text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-amber-500/5 pointer-events-none animate-pulse"></div>
                  
                  <div className="mb-6 relative">
                      <Sparkles className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 text-amber-400 w-32 h-32 opacity-20 animate-spin-slow" />
                      <div className="w-24 h-24 bg-[#0c0a09] border-2 border-amber-500 rounded-lg mx-auto flex items-center justify-center shadow-[0_0_30px_rgba(245,158,11,0.3)]">
                          <GameIcon icon={pendingRelic.icon} size={48} className={getRarityColor(pendingRelic.rarity)} />
                      </div>
                  </div>

                  <h2 className="text-3xl cinzel font-bold text-amber-500 mb-2">Relic Discovered!</h2>
                  <div className={`text-sm uppercase tracking-widest font-bold mb-4 ${getRarityColor(pendingRelic.rarity)}`}>
                      {pendingRelic.rarity}
                  </div>
                  
                  <h3 className="text-xl text-[#e7e5e4] font-bold mb-2">{pendingRelic.name}</h3>
                  <p className="text-[#a8a29e] italic mb-8 font-serif">"{pendingRelic.description}"</p>

                  <button 
                    onClick={collectRelic}
                    className="w-full py-3 bg-amber-700 hover:bg-amber-600 text-white font-bold rounded border border-amber-500 shadow-lg hover:shadow-amber-900/50 transition-all active:scale-95 cinzel"
                  >
                      Collect Relic
                  </button>
              </div>
          </div>
      )}

      {/* Floating Texts Layer (Center Screen Events) */}
      <div className="fixed inset-0 pointer-events-none z-50">
        {floatingTexts.map(ft => (
          <div 
            key={ft.id}
            className={`absolute font-bold text-xl animate-float-up text-shadow-lg ${ft.color}`}
            style={{ left: ft.x, top: ft.y }}
          >
            {ft.text}
          </div>
        ))}
      </div>

      {/* LEFT: Main Area */}
      <div className="flex-1 flex flex-col relative h-full transition-all duration-300">
        
        {/* Header Stats */}
        <div className="h-24 bg-[#1c1917] border-b border-[#292524] flex items-center justify-between px-8 shadow-2xl z-20 relative">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-900/20 border border-amber-700/30 rounded-lg shadow-inner">
               <Crown size={32} className="text-amber-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold cinzel text-amber-500 tracking-wider">The Kingdom</h1>
              <p className="text-xs text-[#a8a29e] font-serif italic">Build your legacy</p>
            </div>
          </div>

          <div className="flex gap-8">
            {Object.values(RESOURCES).map(res => (
                <div key={res.id} className="text-right min-w-[120px] relative">
                    
                    {/* Resource Popups Container */}
                    <div className="absolute right-0 top-10 w-full h-full pointer-events-none">
                        {resourcePopups.filter(p => p.resourceId === res.id).map(popup => (
                            <div 
                                key={popup.id} 
                                className={`
                                    absolute right-0 font-bold animate-float-up text-shadow-md whitespace-nowrap pointer-events-none select-none z-50
                                    ${popup.isCrit 
                                        ? 'text-purple-400 text-lg drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]' 
                                        : `${res.color} text-sm`
                                    }
                                `}
                                style={{ top: '-15px' }}
                            >
                                +{Math.ceil(popup.amount)} {popup.isCrit && '!'}
                            </div>
                        ))}
                    </div>

                    <div className="text-xs text-[#78716c] uppercase tracking-widest font-bold mb-1 flex items-center justify-end gap-2">
                        {multipliers[res.id] > 1 && (
                            <span className="text-green-400 bg-green-900/30 px-1 rounded text-[10px]">
                                x{multipliers[res.id].toLocaleString(undefined, { maximumFractionDigits: 1 })}
                            </span>
                        )}
                        {res.name}
                    </div>
                    <div className={`text-2xl font-mono font-bold flex items-center gap-2 justify-end ${res.color}`}>
                        <GameIcon icon={res.icon} size={20} className={res.color} />
                        {Math.floor(resources[res.id]).toLocaleString()}
                    </div>
                    <div className="text-xs text-[#78716c] font-mono flex items-center justify-end gap-1 mt-1">
                        <span>+{Math.floor(rates[res.id] * 10) / 10}/s</span>
                        <GameIcon icon={res.icon} size={12} className="opacity-70" />
                    </div>
                </div>
            ))}
          </div>
        </div>

        {/* Relic Bar */}
        <div className="h-16 bg-[#161412] border-b border-[#292524] flex items-center justify-center gap-4 px-4 shadow-inner relative z-10">
            {RELICS.map(relic => {
                const isOwned = ownedRelics.includes(relic.id);
                return (
                    <div 
                        key={relic.id} 
                        className={`
                            relative group w-10 h-10 rounded border transition-all duration-300 flex items-center justify-center
                            ${isOwned 
                                ? 'bg-[#292524] border-[#57534e] cursor-pointer shadow-[0_0_10px_rgba(251,191,36,0.1)] hover:scale-110' 
                                : 'bg-[#0c0a09] border-[#292524] opacity-50 cursor-help'
                            }
                        `}
                    >
                        {/* The Icon */}
                        <div className={`transition-all duration-500 ${isOwned ? '' : 'brightness-0 opacity-40'}`}>
                             <GameIcon 
                                icon={relic.icon} 
                                size={20} 
                                className={isOwned ? getRarityColor(relic.rarity) : 'text-gray-500'} 
                             />
                        </div>

                        {/* Tooltip */}
                        <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-48 bg-[#1c1917] border border-[#44403c] rounded p-3 shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                             {isOwned ? (
                                 <>
                                    <div className={`text-xs font-bold mb-1 uppercase tracking-wider ${getRarityColor(relic.rarity)}`}>{relic.name}</div>
                                    <div className="text-[10px] text-[#a8a29e] italic mb-1">{relic.description}</div>
                                    <div className="text-[9px] text-green-500 font-bold uppercase tracking-widest">Active</div>
                                 </>
                             ) : (
                                 <div className="text-xs text-[#57534e] font-bold text-center uppercase tracking-widest">Locked Relic</div>
                             )}
                        </div>
                    </div>
                );
            })}
        </div>

        {/* City View */}
        <div className="flex-1 relative overflow-hidden group">
          <div className="absolute inset-0 bg-[#0c0a09]"></div>
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/black-scales.png')]"></div>

          <div className="absolute inset-0 overflow-y-auto custom-scrollbar p-6">
            <div className="min-h-full">
                {/* Empty State */}
                {Object.values(buildings).every(c => c === 0) && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-[#57534e] opacity-50 pointer-events-none">
                      <Crown size={64} className="mb-4" />
                      <p className="cinzel text-xl">Construct buildings to populate your city</p>
                  </div>
                )}

                {/* Building Icons Grid - Combined Standard + Special */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pointer-events-none">
                  {[...BUILDINGS, ...SPECIAL_BUILDINGS]
                     // Sort roughly by cost or tier (simple reverse for now)
                    .sort((a,b) => (buildings[b.id]||0) - (buildings[a.id]||0)) 
                    .map(b => {
                        const count = buildings[b.id] || 0;
                        if (count === 0) return null;
                        
                        const visualCap = 20;
                        const displayedCount = Math.min(count, visualCap);
                        const isSpecial = SPECIAL_BUILDINGS.some(sb => sb.id === b.id);

                        return (
                        <div key={b.id} className={`
                            ${isSpecial ? 'bg-amber-900/10 border-amber-900/30' : 'bg-[#292524]/60 border-[#44403c]/50'}
                            border rounded-sm p-4 backdrop-blur-sm shadow-sm transition-all min-h-[140px] flex flex-col animate-fade-in
                        `}>
                            <div className="flex flex-col items-start mb-3 pb-2 border-b border-white/5 w-full">
                                <span className="text-xs font-bold text-[#d6d3d1] uppercase tracking-wider flex items-center gap-2 mb-1.5 w-full overflow-hidden text-ellipsis whitespace-nowrap">
                                    <GameIcon icon={b.icon} size={14} className={isSpecial ? "text-amber-500" : "text-[#a8a29e]"} />
                                    <span className="truncate">{b.name}</span>
                                </span>
                                <span className={`text-2xl font-mono font-bold leading-none ${isSpecial ? "text-amber-400" : "text-amber-500"}`}>{count}</span>
                            </div>
                            <div className="flex flex-wrap gap-1 content-start flex-1 overflow-hidden">
                                {Array.from({ length: displayedCount }).map((_, i) => (
                                    <div key={i} className="animate-fade-in">
                                    <GameIcon icon={b.icon} size={14} className={isSpecial ? "text-amber-700" : "text-[#78716c]"} />
                                    </div>
                                ))}
                                {count > visualCap && (
                                    <span className="text-[10px] text-[#78716c] flex items-center justify-center w-4 h-4 font-mono">+</span>
                                )}
                            </div>
                        </div>
                        );
                  })}
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT: Sidebar with Building List (Single List) */}
      <div className="w-[420px] bg-[#1c1917] border-l-4 border-[#292524] flex flex-col shadow-2xl z-30 transition-all duration-300">
        
        {/* Header */}
        <div className="py-4 border-b border-[#292524] bg-[#0c0a09] px-4">
             <h2 className="cinzel font-bold text-[#e7e5e4] flex items-center gap-2">
                 <Hammer size={18} className="text-amber-500" />
                 Construction
             </h2>
        </div>
        
        {/* Sidebar Content */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
           
           {SIDEBAR_BUILDINGS.map((building, index) => {
             // Logic for unlocking: simple sequence or based on resources?
             // Since we merged lists, let's keep it simple: Show if previous is bought OR we have resources?
             // Actually, for a clean game loop, let's just show if it's the first one OR previous building has > 0
             // But since SPECIAL buildings are now mixed in, we need to sort them by cost first to make sense linearly?
             // No, let's just trust the array order in constants, but allow Special to be seen if resources are somewhat close?
             // Simplest approach: Always unlocked if index 0 or previous building count > 0.
             
             // Issue: Special buildings might be deep in the list but expensive.
             // Fix: Unlock logic based on having 50% of the cost of the building?
             // Let's stick to the previous linear unlock for simplicity but treat Special buildings as "always visible but maybe locked"
             
             // NEW LOGIC: Just show everything that is affordable OR the next one that isn't.
             // Actually, the previous logic: `const isUnlocked = index === 0 || (prevBuilding && (buildings[prevBuilding.id] || 0) > 0);`
             // works well for a linear progression.
             const prevBuilding = index > 0 ? SIDEBAR_BUILDINGS[index - 1] : null;
             const isUnlocked = index === 0 || (prevBuilding && (buildings[prevBuilding.id] || 0) > 0);
             
             const count = buildings[building.id] || 0;
             const currentCosts: Record<string, number> = {};
             let canAfford = true;
             
             Object.entries(building.costs).forEach(([resKey, baseCost]) => {
                if(!baseCost) return;
                const cost = getBuildingCost(baseCost, count);
                currentCosts[resKey] = cost;
                if (resources[resKey as ResourceType] < cost) canAfford = false;
             });

             return (
               <BuildingRow
                 key={building.id}
                 building={building}
                 count={count}
                 costs={currentCosts}
                 canAfford={canAfford}
                 onBuy={(id) => buyBuilding(id)}
                 unlocked={isUnlocked}
               />
             );
           })}

        </div>
      </div>

    </div>
  );
}