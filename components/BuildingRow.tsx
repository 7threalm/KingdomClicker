import React from 'react';
import { BuildingDef, ResourceType } from '../types';
import { RESOURCES } from '../constants';
import { GameIcon } from './GameIcon';
import { Lock } from 'lucide-react';

interface BuildingRowProps {
  building: BuildingDef;
  count: number;
  canAfford: boolean;
  costs: Record<string, number>;
  onBuy: (id: string) => void;
  unlocked: boolean;
}

export const BuildingRow: React.FC<BuildingRowProps> = ({
  building,
  count,
  canAfford,
  costs,
  onBuy,
  unlocked
}) => {
  if (!unlocked) {
    return (
      <div className="flex items-center p-4 mb-2 bg-[#292524]/40 rounded-sm border border-[#44403c] opacity-50 select-none grayscale">
        <div className="w-12 h-12 flex items-center justify-center bg-[#1c1917] rounded mr-4 text-[#57534e]">
          <Lock size={20} />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-[#78716c] cinzel tracking-widest">Locked</h3>
          <p className="text-xs text-[#57534e] font-serif italic">Construct previous buildings to reveal.</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`
        relative overflow-hidden group transition-all duration-300 
        border mb-2 rounded-sm p-3 select-none shadow-md
        ${canAfford 
          ? 'bg-[#292524] border-[#57534e] hover:border-amber-600 cursor-pointer hover:bg-[#44403c]' 
          : 'bg-[#1c1917]/60 border-[#292524] opacity-80 cursor-not-allowed grayscale-[0.5]'}
      `}
      onClick={() => canAfford && onBuy(building.id)}
    >
      <div className="flex gap-3 z-10 relative">
        {/* Left: Icon */}
        <div className={`
          w-14 h-14 rounded-sm rotate-1 flex items-center justify-center border-2 shadow-lg shrink-0 transition-transform group-hover:rotate-0
          ${canAfford ? 'bg-[#44403c] border-amber-900/40 text-amber-500' : 'bg-[#292524] border-[#44403c] text-[#57534e]'}
        `}>
          <GameIcon icon={building.icon} size={24} />
        </div>
        
        {/* Middle: Content */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
            {/* Header */}
            <div className="flex justify-between items-start mb-1">
                <h3 className={`font-bold cinzel text-md tracking-wide truncate ${canAfford ? 'text-[#e7e5e4]' : 'text-[#78716c]'}`}>
                {building.name}
                </h3>
            </div>
            
            {/* Description */}
            <div className="text-[#a8a29e] font-serif italic truncate text-[11px] mb-2">{building.description}</div>
            
            {/* Footer: Production & Costs */}
            <div className="flex items-end justify-between gap-2 mt-auto">
                
                {/* Production Stats (Left) */}
                <div className="flex gap-2 items-center bg-black/20 px-2 py-1 rounded">
                    {Object.entries(building.production).length > 0 ? (
                        Object.entries(building.production).map(([resKey, amount]) => {
                            const res = RESOURCES[resKey as ResourceType];
                            if (!amount) return null;
                            return (
                                <span key={resKey} className={`${res.color} font-mono text-[10px] flex items-center gap-1`}>
                                    <GameIcon icon={res.icon} size={10} className={res.color} /> +{amount}/s
                                </span>
                            );
                        })
                    ) : (
                        <span className="text-[10px] text-[#57534e]">No Production</span>
                    )}
                </div>

                {/* Costs (Right) */}
                <div className="flex flex-wrap items-center justify-end gap-2">
                    {Object.entries(costs).map(([resKey, amount]) => {
                        const res = RESOURCES[resKey as ResourceType];
                        return (
                            <div key={resKey} className={`flex items-center gap-1 font-mono text-xs ${canAfford ? 'text-[#d6d3d1]' : 'text-red-400'}`}>
                                <span>{Math.floor(amount as number).toLocaleString()}</span>
                                <GameIcon icon={res.icon} size={12} className={canAfford ? res.color : 'text-red-400'} />
                            </div>
                        );
                    })}
                </div>

            </div>
        </div>
      </div>
      
      {/* Background Progress Fill effect on Hover if affordable */}
      {canAfford && (
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-transparent group-hover:via-white/5 group-hover:to-white/10 transition-all duration-500 pointer-events-none" />
      )}
    </div>
  );
};