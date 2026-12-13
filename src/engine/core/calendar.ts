import type { Calendar, Quarter } from '@/types';
import { BALANCE } from '@/data/balance';

export function advanceCalendar(cal: Calendar): Calendar {
  const nextTurn = cal.turn + 1;
  const nextQuarterNum = ((cal.quarter % BALANCE.QUARTERS_PER_YEAR) + 1) as Quarter;
  const nextYear = cal.quarter === 4 ? cal.year + 1 : cal.year;

  let turnsUntilElection = cal.turnsUntilElection;
  if (turnsUntilElection !== null) {
    turnsUntilElection = turnsUntilElection > 1 ? turnsUntilElection - 1 : BALANCE.TERM_TURNS;
  }

  const termNumber = Math.floor((nextTurn - 1) / BALANCE.TERM_TURNS) + 1;
  const reachedMax = !cal.endlessMode && cal.turn >= cal.maxTurns && cal.termCompletedAtTurn === null;

  return {
    ...cal,
    turn: nextTurn,
    year: nextYear,
    quarter: nextQuarterNum,
    phase: 'briefing',
    termNumber,
    turnsUntilElection,
    termCompletedAtTurn: reachedMax ? cal.maxTurns : cal.termCompletedAtTurn,
  };
}

export function getQuarterLabel(cal: Pick<Calendar, 'quarter' | 'year'>): string {
  return `Quý ${cal.quarter}, Năm ${cal.year}`;
}

export function getDossierCode(
  cal: Pick<Calendar, 'turn' | 'quarter' | 'year'>,
  prefix = 'BC',
): string {
  const seq = String(cal.turn).padStart(3, '0');
  return `Số: ${seq}/Q${cal.quarter}-N${cal.year}/${prefix}`;
}
