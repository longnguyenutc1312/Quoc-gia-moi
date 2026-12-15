import type { GameState } from '@/types';
import { clamp, round1 } from '@/engine/core/math';
import { ensureWarfareState } from './warfareEngine';
import type { CoinPolicy, PeaceOption, WarfareState } from './types';

export function resolvePeaceConference<T extends GameState>(state: T, option: PeaceOption, opponentAccepted = false): T & { warfare: WarfareState } {
  const next = ensureWarfareState(structuredClone(state));
  const war = next.warfare;
  if (war.phase !== 'peaceConference') return next;
  if (option === 'landForConcessions' && !opponentAccepted) return next;
  war.postwarPolicy = option;
  war.phase = option === 'landForConcessions' ? 'peace' : 'postwar';
  war.peaceConferenceAvailable = false;
  const effects: Record<PeaceOption, { budget: number; alert: number; insurgency: number; factions: Record<string, number> }> = {
    annexation: { budget: 18, alert: 35, insurgency: 65, factions: { military:25,bureaucracy:10,oligarchs:-25,labor:-15,middleClass:-20,international:-35 } },
    puppet: { budget: 10, alert: 25, insurgency: 45, factions: { military:10,bureaucracy:5,oligarchs:-10,labor:-5,middleClass:-5,international:-20 } },
    occupation: { budget: 14, alert: 12, insurgency: 30, factions: { military:15,bureaucracy:-5,oligarchs:-5,labor:-10,middleClass:-5,international:-10 } },
    landForConcessions: { budget: 5, alert: -12, insurgency: 12, factions: { military:-15,bureaucracy:10,oligarchs:20,labor:15,middleClass:20,international:15 } },
  };
  const effect = effects[option];
  war.internationalAlert = round1(clamp(war.internationalAlert + effect.alert, 0, 100));
  next.resources.treasury = round1(Math.max(0, next.resources.treasury - effect.budget));
  for (const [id, delta] of Object.entries(effect.factions)) {
    const faction = next.factions[id as keyof typeof next.factions];
    if (faction) faction.approval = round1(clamp(faction.approval + delta, 0, 100));
  }
  if (option !== 'landForConcessions') {
    const target = Object.values(next.regions).filter((region) => region.control < 95).sort((a, b) => a.control - b.control || a.id.localeCompare(b.id))[0];
    if (target) {
      const population = Math.max(0, target.population);
      const garrison = population * 0.005;
      war.occupiedRegions = [{ regionId: target.id, population, garrison, garrisonPerThousand: 5, insurgency: effect.insurgency, policy: 'none' }];
      target.control = Math.max(target.control, 75);
      if (option === 'annexation') {
        war.stimsonDoctrineLocked = true;
        war.sanctionsActive = true;
        war.frozenForeignReserves = Math.max(war.frozenForeignReserves, 70);
        war.swiftDisconnected = true;
        war.iccWarrant = true;
      }
    }
    if (option === 'puppet') {
      war.sanctionsActive = true;
      war.internationalAlert = round1(clamp(war.internationalAlert + 5, 0, 100));
    }
  } else war.occupiedRegions = [];
  next.log = [{ turn: next.calendar.turn, category: 'diplomacy' as const, text: `Hội nghị hòa bình kết thúc: ${optionLabel(option)}.` }, ...next.log].slice(0,50);
  return next;
}

export function setOccupationPolicy<T extends GameState>(state: T, regionId: string, policy: CoinPolicy): T & { warfare: WarfareState } {
  const next = ensureWarfareState(structuredClone(state));
  const region = next.warfare.occupiedRegions.find((item) => item.regionId === regionId);
  if (!region) return next;
  region.policy = policy;
  if (policy === 'heartsAndMinds') {
    next.resources.treasury = round1(Math.max(0, next.resources.treasury - 8));
    region.insurgency = round1(clamp(region.insurgency - 10, 0, 100));
  } else {
    region.insurgency = round1(clamp(region.insurgency + 10, 0, 100));
    next.warfare.internationalAlert = round1(clamp(next.warfare.internationalAlert + 8, 0, 100));
    next.warfare.iccWarrant = true;
  }
  return next;
}

function optionLabel(option: PeaceOption): string { return ({annexation:'sáp nhập trực tiếp',puppet:'lập chính quyền vùng đệm',occupation:'chiếm đóng quân sự tạm thời',landForConcessions:'đổi đất lấy nhượng bộ'} as Record<PeaceOption,string>)[option]; }
