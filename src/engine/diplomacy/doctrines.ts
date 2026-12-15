import type { ForeignDoctrineId, GameState } from '@/types';
import { FOREIGN_DOCTRINE_MAP } from '@/data/foreignDoctrines';
import { clamp, round1 } from '@/engine/core/math';

export interface DoctrineModifiers {
  fdiMultiplier: number; defenseMultiplier: number; sanctionMultiplier: number;
  hedgingPenaltyMultiplier: number; diplomacyPrestige: number; administrativeCostMultiplier: number;
  investmentMultiplier: number; deterrenceMultiplier: number; globalThreat: number;
}
export type DoctrineResult = { ok: true; state: GameState; message?: string } | { ok: false; error: string; state: GameState };
export function inferForeignDoctrine(state: Pick<GameState, 'setup'>): ForeignDoctrineId {
  if (state.setup.regime === 'militaryJunta' || state.setup.regime === 'absoluteMonarchy') return 'bigStick';
  if (state.setup.regime === 'oneParty') return 'pandaWolf';
  if (state.setup.constitutionalReview === 'independentCourt' && state.setup.legalSystem === 'commonLaw') return 'normativePower';
  return 'bamboo';
}
export function getDoctrineModifiers(state: GameState): DoctrineModifiers {
  const id = state.diplomacy.doctrine ?? inferForeignDoctrine(state);
  const order = state.globalOrder?.worldOrder ?? 'rulesBased';
  const m: DoctrineModifiers = { fdiMultiplier:1, defenseMultiplier:1, sanctionMultiplier:1, hedgingPenaltyMultiplier:1, diplomacyPrestige:0, administrativeCostMultiplier:1, investmentMultiplier:1, deterrenceMultiplier:1, globalThreat:0 };
  if (id === 'bamboo') { m.fdiMultiplier=1.25; m.hedgingPenaltyMultiplier=.7; m.sanctionMultiplier=.9; }
  if (id === 'bebasAktif') {m.diplomacyPrestige=20;m.administrativeCostMultiplier=1.25;}
  if (id === 'multiAlignment') {m.fdiMultiplier=1.15;m.hedgingPenaltyMultiplier=.7;}
  if (id === 'armedNeutrality') m.defenseMultiplier=1.35;
  if (id === 'poisonShrimp') {m.fdiMultiplier=1.25;m.defenseMultiplier=state.security.war ? 1.4 : 1;}
  if (id === 'transactional') {m.fdiMultiplier=1.1;m.diplomacyPrestige=-5;m.sanctionMultiplier=1.1;}
  if (id === 'mediation') m.diplomacyPrestige=40;
  if (id === 'normativePower') {m.diplomacyPrestige=order==='rulesBased'?20:0;m.investmentMultiplier=.85;}
  if (id === 'pandaWolf') { if (state.diplomacy.doctrinePhase==='wolf') m.globalThreat=5; else m.fdiMultiplier=1.1; }
  if (id === 'bigStick') {m.deterrenceMultiplier=1.35;m.defenseMultiplier=1.1;}
  if (id === 'bebasAktif') m.deterrenceMultiplier=1.15;
  if (id === 'transactional') m.investmentMultiplier=1.05;
  if (order==='anarchy') { if(id==='poisonShrimp') {m.fdiMultiplier=1+(m.fdiMultiplier-1)*2;m.defenseMultiplier*=.85;} if(id==='mediation'||id==='normativePower')m.diplomacyPrestige-=20; }
  if (order==='coldWar' && ['bamboo','bebasAktif','multiAlignment'].includes(id)) m.hedgingPenaltyMultiplier=1.5;
  return m;
}
export function switchForeignDoctrine(state: GameState, newDoctrine: ForeignDoctrineId): DoctrineResult {
  const old=state.diplomacy.doctrine??inferForeignDoctrine(state); if(old===newDoctrine)return {ok:false,error:'Học thuyết này đang được áp dụng.',state};
  const cost=FOREIGN_DOCTRINE_MAP[newDoctrine].switchCost;
  if(state.resources.politicalCapital<cost)return {ok:false,error:`Cần ${cost} Vốn Chính trị để chuyển học thuyết.`,state};
  if(old==='bamboo' && state.diplomacy.alliance && newDoctrine!=='bamboo')return {ok:false,error:'Cần chấm dứt liên minh quân sự trước khi chuyển khỏi Học thuyết Tự chủ Không liên kết.',state};
  if(newDoctrine==='bamboo'&&state.diplomacy.alliance)return {ok:false,error:'Học thuyết Tự chủ Không liên kết cấm tham gia liên minh quân sự cứng.',state};
  if(newDoctrine==='armedNeutrality'&&state.diplomacy.alliance)return {ok:false,error:'Phải tổ chức Trưng cầu Dân ý Sửa luật trước khi duy trì liên minh quân sự.',state};
  if(old==='armedNeutrality' && newDoctrine!=='armedNeutrality' && state.globalOrder?.worldOrder!=='anarchy' && !state.events.flags['doctrine_neutrality_relaxed'])return {ok:false,error:'Chỉ được từ bỏ trung lập khi có khủng hoảng an ninh hoặc đã thông qua trưng cầu dân ý sửa luật.',state};
  const next=structuredClone(state); next.resources.politicalCapital=round1(next.resources.politicalCapital-cost);
  next.diplomacy.doctrine=newDoctrine; next.diplomacy.doctrineCooldown=0; next.diplomacy.doctrineTransitionLag=newDoctrine==='armedNeutrality'||old==='armedNeutrality'?8:4;
  const shock=FOREIGN_DOCTRINE_MAP[old].shock;
  for(const relation of Object.values(next.diplomacy.nations))relation.relation=round1(clamp(relation.relation-shock,-100,100));
  next.core.diplomacy=round1(clamp(next.core.diplomacy-shock/2,0,100));
  next.hidden.undergroundPressure=round1(clamp(next.hidden.undergroundPressure+(old==='armedNeutrality'?20:5),0,100));
  return {ok:true,state:next};
}
export function activateDoctrineSkill(state: GameState): DoctrineResult {
  const id=state.diplomacy.doctrine??inferForeignDoctrine(state);
  if((state.diplomacy.doctrineCooldown??0)>0)return {ok:false,error:`Kỹ năng còn hồi ${state.diplomacy.doctrineCooldown} Quý.`,state};
  const next=structuredClone(state); const diplomacy=next.diplomacy;
  if(id==='bamboo'&&(state.globalOrder?.globalTension??0)<=70)return {ok:false,error:'Cơ chế 1 Tùy chỉ mở khi căng thẳng vượt 70.',state};
  if(id==='bebasAktif') { for(const r of Object.values(diplomacy.nations))r.relation=round1(clamp(r.relation+5,-100,100)); }
  if(id==='multiAlignment')next.core.diplomacy=round1(clamp(next.core.diplomacy+5,0,100));
  if(id==='armedNeutrality'&&next.macro.approval<=50)return {ok:false,error:'Cần trên 50% ủng hộ để tổ chức trưng cầu dân ý sửa luật.',state};
  let message: string | undefined;
  if(id==='bamboo'&&next.globalOrder) { next.globalOrder.globalTension=Math.max(0,next.globalOrder.globalTension-8); message='Cơ chế 1 Tùy được kích hoạt để mở rộng hợp tác phòng thủ có giới hạn.'; }
  if(id==='bebasAktif') { next.resources.politicalCapital=round1(clamp(next.resources.politicalCapital-3,0,100)); message='Đã ghép cặp cân xứng; bộ máy chịu thêm chi phí điều phối.'; }
  if(id==='armedNeutrality') { next.events.flags['doctrine_neutrality_relaxed']=true;message='Trưng cầu dân ý sửa luật thông qua; quy chế trung lập được nới lỏng có giới hạn.'; }
  if(id==='transactional') {next.resources.treasury=round1(next.resources.treasury+12);for(const rel of Object.values(diplomacy.nations))rel.relation=round1(clamp(rel.relation-2,-100,100));}
  if(id==='mediation'){next.core.diplomacy=round1(clamp(next.core.diplomacy+8,0,100));if(next.globalOrder)next.globalOrder.globalTension=Math.max(0,next.globalOrder.globalTension-10);}
  if(id==='normativePower'){next.core.ruleOfLaw=round1(clamp(next.core.ruleOfLaw+5,0,100));next.resources.treasury=round1(next.resources.treasury-5);}
  if(id==='pandaWolf'){diplomacy.doctrinePhase=diplomacy.doctrinePhase==='wolf'?'panda':'wolf';if(diplomacy.doctrinePhase==='panda'){for(const r of Object.values(diplomacy.nations))r.relation=round1(clamp(r.relation+25,-100,100));}else{next.macro.nationalSpirit=round1(clamp(next.macro.nationalSpirit+15,0,100));next.hidden.undergroundPressure=round1(clamp(next.hidden.undergroundPressure+8,0,100));}}
  if(id==='bigStick'){next.security.military.combatPower=round1(clamp(next.security.military.combatPower+8,0,100));next.economy.budget.defense=round1(clamp(next.economy.budget.defense+5,0,200));}
  if(id==='poisonShrimp')next.security.military.combatPower=round1(clamp(next.security.military.combatPower+8,0,100));
  if(id==='bamboo')next.security.military.combatPower=round1(clamp(next.security.military.combatPower+8,0,100));
  if(id==='bigStick')next.resources.treasury=round1(next.resources.treasury-next.macro.gdp*0.0025);
  if(id==='mediation'&&next.resources.treasury<next.macro.gdp*0.005)return {ok:false,error:'Cần đủ ngân sách viện trợ để mở bàn hòa giải.',state};
  if(id==='normativePower')next.economy.budget.foreign=round1(clamp(next.economy.budget.foreign+3,0,200));
  diplomacy.doctrineCooldown=4;return {ok:true,state:next,message};
}
export function tickDoctrine(state:GameState):GameState {const next=structuredClone(state);if((next.diplomacy.doctrineCooldown??0)>0)next.diplomacy.doctrineCooldown=Math.max(0,(next.diplomacy.doctrineCooldown??0)-1);if((next.diplomacy.doctrineTransitionLag??0)>0)next.diplomacy.doctrineTransitionLag=Math.max(0,(next.diplomacy.doctrineTransitionLag??0)-1);const modifiers=getDoctrineModifiers(next);next.core.diplomacy=round1(clamp(next.core.diplomacy+modifiers.diplomacyPrestige*0.01,0,100));if(modifiers.administrativeCostMultiplier>1)next.bureaucracy.efficiency=round1(clamp(next.bureaucracy.efficiency-(modifiers.administrativeCostMultiplier-1)*0.4,0,100));if(next.diplomacy.doctrine==='pandaWolf'&&next.diplomacy.doctrinePhase==='wolf'&&next.globalOrder)next.globalOrder.globalTension=round1(clamp(next.globalOrder.globalTension+modifiers.globalThreat,0,100));return next;}
