import type { GameState, Headline, MediaModelId, SpinId } from '@/types';
import { HEADLINES_DATA, MEDIA_MODEL_MAP, SPIN_OPTION_MAP } from '@/data';
import { clamp, round1 } from '@/engine/core/math';
import { nextFloat } from '@/engine/core/rng';

export function setMediaModel(
  state: GameState,
  model: MediaModelId,
): { state: GameState; error?: string } {
  if (state.media.model === model) return { state };
  const pcCost = 8;
  if (state.resources.politicalCapital < pcCost) {
    return { state, error: `Cần ${pcCost} Vốn chính trị để thay đổi mô hình Truyền thông.` };
  }

  const next = structuredClone(state);
  const meta = MEDIA_MODEL_MAP[model];
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.media.model = model;
  next.media.censorship = meta.censorshipLevel;
  next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + meta.ruleOfLawDelta * 2, 0, 100));
  next.core.diplomacy = round1(clamp(next.core.diplomacy + meta.diplomacyDelta * 2, 0, 100));

  if (model === 'free') {
    next.resources.intelAccuracy = round1(clamp(next.resources.intelAccuracy + 15, 15, 100));
  } else if (model === 'stateCensorship') {
    next.resources.intelAccuracy = round1(clamp(next.resources.intelAccuracy - 15, 15, 100));
  }

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'media' as const,
      text: `Chuyển mô hình truyền thông sang "${meta.name}".`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next };
}

export function chooseMediaSpin(
  state: GameState,
  spin: SpinId,
): { state: GameState; error?: string } {
  const meta = SPIN_OPTION_MAP[spin];
  if (state.resources.politicalCapital < meta.pcCost) {
    return { state, error: `Cần ${meta.pcCost} Vốn chính trị cho chiến thuật "${meta.name}".` };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - meta.pcCost);
  next.media.lastSpin = spin;

  switch (spin) {
    case 'transparent':
      next.media.trust = round1(clamp(next.media.trust + 3, 0, 100));
      next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 1, 0, 100));
      break;
    case 'framing':
      next.macro.approval = round1(clamp(next.macro.approval + 2.5, 0, 100));
      break;
    case 'distraction':
      next.hidden.scandalHeat = round1(clamp(next.hidden.scandalHeat - 12, 0, 100));
      next.media.trust = round1(clamp(next.media.trust - 3, 0, 100));
      break;
    case 'scapegoat':
      next.macro.approval = round1(clamp(next.macro.approval + 3, 0, 100));
      next.factions.bureaucracy.approval = round1(
        clamp(next.factions.bureaucracy.approval - 5, 0, 100),
      );
      next.factions.international.approval = round1(
        clamp(next.factions.international.approval - 4, 0, 100),
      );
      break;
    case 'botNetwork':
      next.macro.approval = round1(clamp(next.macro.approval + 4.5, 0, 100));
      next.macro.polarization = round1(clamp(next.macro.polarization + 5, 0, 100));
      next.media.trust = round1(clamp(next.media.trust - 4, 0, 100));
      break;
  }

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'media' as const,
      text: `Định hướng dư luận Quý ${next.calendar.quarter}: ${meta.name}.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next };
}

function pickOutlet(model: MediaModelId, rngState: number): { outlet: string; nextRng: number } {
  const list = HEADLINES_DATA.outlets[model] ?? HEADLINES_DATA.outlets.free;
  const { value, nextState } = nextFloat(rngState);
  const idx = Math.min(list.length - 1, Math.floor(value * list.length));
  return { outlet: list[idx], nextRng: nextState };
}

export function applyMediaTick(state: GameState): GameState {
  const next = structuredClone(state);
  const { model, censorship, trust, lastSpin } = next.media;

  // Hiệu ứng Streisand: cố che giấu bê bối khi niềm tin báo chí < 40 -> scandalHeat tăng x3
  const hidingScandal =
    censorship >= 60 || lastSpin === 'distraction' || lastSpin === 'botNetwork';
  let streisandTriggered = false;
  if (trust < 40 && hidingScandal && next.hidden.scandalHeat > 10) {
    next.hidden.scandalHeat = round1(clamp(next.hidden.scandalHeat * 1.45 + 8, 0, 100));
    next.media.trust = round1(clamp(next.media.trust - 4, 0, 100));
    streisandTriggered = true;
  } else {
    next.hidden.scandalHeat = round1(clamp(next.hidden.scandalHeat - 3, 0, 100));
  }

  // Cập nhật độ tin cậy truyền thông & độ chính xác thông tin (intelAccuracy)
  if (model === 'free') {
    next.media.trust = round1(clamp(next.media.trust + 0.8, 0, 100));
    next.resources.intelAccuracy = round1(clamp(next.resources.intelAccuracy + 2, 15, 100));
  } else if (model === 'stateCensorship') {
    next.media.trust = round1(clamp(next.media.trust - 1.5, 0, 100));
    const penalty = next.security.police.model === 'secretPolice' ? 4 : 2.2;
    next.resources.intelAccuracy = round1(clamp(next.resources.intelAccuracy - penalty, 15, 100));
  } else if (model === 'socialMediaWar') {
    next.macro.polarization = round1(clamp(next.macro.polarization + 1.4, 0, 100));
    next.resources.intelAccuracy = round1(clamp(next.resources.intelAccuracy - 0.8, 15, 100));
  }

  // Sinh tít báo mới cho Quý hiện tại
  const newHeadlines: Headline[] = [];
  let rng = next.rngState;

  if (censorship >= 65) {
    // Kiểm duyệt toàn diện: toàn bộ tít báo chỉ còn tin ca ngợi một màu
    const praiseTemplates = HEADLINES_DATA.templates.filter(
      (t) => t.category === 'censorship' || t.tone === 'praise',
    );
    for (let i = 0; i < 2; i++) {
      const { value, nextState } = nextFloat(rng);
      rng = nextState;
      const tpl = praiseTemplates[Math.floor(value * praiseTemplates.length)] ?? praiseTemplates[0];
      const outletPick = pickOutlet(model, rng);
      rng = outletPick.nextRng;
      newHeadlines.push({
        id: `hl-${next.calendar.turn}-${i}`,
        outlet: outletPick.outlet,
        text: tpl.text,
        tone: 'praise',
        turn: next.calendar.turn,
      });
    }
  } else {
    const categories: string[] = [];
    if (streisandTriggered) categories.push('streisand');
    if (next.hidden.chillingEffectTurns > 0) categories.push('chillingEffect');
    if (next.judiciary.emergencyActive) categories.push('emergency');
    if (next.macro.gdpGrowth >= 3.5) categories.push('economyBoom');
    if (next.macro.inflation >= 8 || next.macro.gdpGrowth < 0.5) categories.push('economySlump');
    if (categories.length === 0) categories.push('general', 'policyEnacted');

    for (let i = 0; i < 2; i++) {
      const cat = categories[i % categories.length];
      const pool = HEADLINES_DATA.templates.filter((t) => t.category === cat);
      const candidates = pool.length > 0 ? pool : HEADLINES_DATA.templates;
      const { value, nextState } = nextFloat(rng);
      rng = nextState;
      const tpl = candidates[Math.floor(value * candidates.length)] ?? candidates[0];
      const outletPick = pickOutlet(model, rng);
      rng = outletPick.nextRng;
      newHeadlines.push({
        id: `hl-${next.calendar.turn}-${i}`,
        outlet: outletPick.outlet,
        text: tpl.text,
        tone: tpl.tone,
        turn: next.calendar.turn,
      });
    }
  }

  next.rngState = rng;
  next.media.headlines = [...newHeadlines, ...next.media.headlines].slice(0, 12);
  next.media.lastSpin = null;

  return next;
}
