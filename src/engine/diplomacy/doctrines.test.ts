import {describe,expect,it} from 'vitest';
import {FOREIGN_DOCTRINES,NATION_PRESETS} from '@/data';
import {createInitialState} from '@/engine/setup/createInitialState';
import {activateDoctrineSkill,getDoctrineModifiers,switchForeignDoctrine} from './doctrines';
import type {ForeignDoctrineId} from '@/types';

const state=()=>createInitialState({...NATION_PRESETS[0].setup,seed:130,randomizeWorld:false});
describe('học thuyết đối ngoại',()=>{
 it('định nghĩa đủ mười học thuyết thành ba nhóm',()=>{expect(FOREIGN_DOCTRINES).toHaveLength(10);expect(new Set(FOREIGN_DOCTRINES.map(x=>x.group)).size).toBe(3);});
 it.each(['rulesBased','coldWar','anarchy'] as const)('tính modifier theo trật tự %s',order=>{const s=state();s.globalOrder!.worldOrder=order;for(const d of FOREIGN_DOCTRINES){s.diplomacy.doctrine=d.id;expect(getDoctrineModifiers(s).fdiMultiplier).toBeGreaterThan(0);}});
 it('chuyển pha Hòa dịu/Cứng rắn kèm tăng đe dọa và hồi chiêu',()=>{const s=state();s.diplomacy.doctrine='pandaWolf';const first=activateDoctrineSkill(s);expect(first.ok).toBe(true);if(first.ok){expect(first.state.diplomacy.doctrinePhase).toBe('wolf');expect(getDoctrineModifiers(first.state).globalThreat).toBeGreaterThan(0);const second=activateDoctrineSkill(first.state);expect(second.ok).toBe(false);}});
 it('áp dụng hiệu ứng kỹ năng chủ động cho mọi học thuyết',()=>{for(const doctrine of FOREIGN_DOCTRINES){const s=state();s.diplomacy.doctrine=doctrine.id as ForeignDoctrineId;s.globalOrder!.globalTension=80;s.macro.approval=70;const result=activateDoctrineSkill(s);expect(result.ok,doctrine.id).toBe(true);}});
 it('tính phí chuyển đổi theo học thuyết mới và gây sốc quan hệ/uy tín',()=>{const s=state();s.resources.politicalCapital=100;const before=s.core.diplomacy;const result=switchForeignDoctrine(s,'transactional');expect(result.ok).toBe(true);if(result.ok){expect(result.state.resources.politicalCapital).toBe(65);expect(result.state.core.diplomacy).toBeLessThan(before);expect(result.state.diplomacy.doctrineTransitionLag).toBeGreaterThan(0);}});
 it('chặn liên minh quân sự với Cân bằng Linh hoạt và Trung lập Vũ trang',()=>{const s=state();s.resources.politicalCapital=100;s.diplomacy.doctrine='bamboo';s.diplomacy.alliance='treaty';expect(switchForeignDoctrine(s,'bigStick').ok).toBe(false);s.diplomacy.alliance=null;s.diplomacy.doctrine='armedNeutrality';expect(switchForeignDoctrine(s,'bigStick').ok).toBe(false);});
 it('chi phí bẻ lái nằm trong khoảng 35–90 PC',()=>{expect(FOREIGN_DOCTRINES.every(d=>d.switchCost>=35&&d.switchCost<=90)).toBe(true);});
});
