import { AlertTriangle, Eye, Shield, Swords } from 'lucide-react';
import { toast } from 'sonner';
import { NATION_MAP } from '@/data/nations';
import {
  getEffectiveCombatPower,
  isCoupProofingDoctrine,
  MILITARY_DOCTRINES,
  type MilitaryDoctrine,
} from '@/engine/security/military';
import { useGameStore } from '@/store/useGameStore';
import { CodexText } from '@/components/codex/CodexText';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export function SecurityPanel() {
  const game = useGameStore((s) => s.game);
  const setMilitaryDoctrine = useGameStore((s) => s.setMilitaryDoctrine);
  const setPoliceModel = useGameStore((s) => s.setPoliceModel);
  const adjustIntelPower = useGameStore((s) => s.adjustIntelPower);
  const replaceIntelDirector = useGameStore((s) => s.replaceIntelDirector);
  const negotiateCeasefire = useGameStore((s) => s.negotiateCeasefire);
  const toggleCyberDefense = useGameStore((s) => s.toggleCyberDefense);

  if (!game) return null;

  const { military, police, intelligence, war } = game.security;
  const effectivePower = getEffectiveCombatPower(military);
  const coupProofing = isCoupProofingDoctrine(military.doctrine);

  return (
    <div className="space-y-4">
      {war && (
        <Card className="border-red-500/60 bg-red-500/5">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm font-serif flex items-center gap-2 text-red-700 dark:text-red-300">
                <Swords className="h-4 w-4" />
                Chiến tranh Biên giới với {NATION_MAP[war.enemy]?.name ?? war.enemy}
              </CardTitle>
              {war.rallyTurnsLeft > 0 && (
                <Badge variant="warning" className="text-[10px]">
                  Tụ tập dưới lá cờ: còn {war.rallyTurnsLeft} Quý
                </Badge>
              )}
            </div>
            <CardDescription className="text-xs">
              Mặt trận đạt 100% sẽ thắng lợi; tụt về 0% sẽ thất bại.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <div className="flex justify-between text-xs">
              <span>Tiến độ mặt trận</span>
              <span className="font-bold">{war.front}%</span>
            </div>
            <Progress value={war.front} className="h-2" />
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-muted-foreground">
                Lượt chiến sự: {war.turns} {war.allyIntervened ? '• Đồng minh chi viện' : ''}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const res = negotiateCeasefire();
                  if (!res.ok) toast.error(res.error);
                  else toast.success('Đã ký thỏa thuận ngừng bắn.');
                }}
              >
                Đàm phán ngừng bắn (-10 PC)
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quân đội & Học thuyết Phòng chống Đảo chính */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-sm font-serif flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              Quân đội &amp; Học thuyết Kiểm soát
            </CardTitle>
            {coupProofing && (
              <Badge variant="warning" className="text-[10px]">
                <CodexText text="[[coup_proofing|Nghịch lý Phòng chống Đảo chính]]" /> (-40% sức chiến đấu, ×2 chi phí)
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-3 gap-2 rounded-md border bg-muted/40 p-2.5 text-xs">
            <div>
              <div className="text-muted-foreground">Trung thành</div>
              <div className="font-bold">{military.loyalty}%</div>
            </div>
            <div>
              <div className="text-muted-foreground">Chiến đấu thực tế</div>
              <div className="font-bold">
                {effectivePower}%{' '}
                {coupProofing && (
                  <span className="text-[10px] text-amber-600">(gốc {military.combatPower}%)</span>
                )}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">Nguy cơ Đảo chính</div>
              <div className={`font-bold ${military.coupRisk >= 50 ? 'text-red-600' : ''}`}>
                {military.coupRisk}%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(Object.keys(MILITARY_DOCTRINES) as MilitaryDoctrine[]).map((docId) => {
              const doc = MILITARY_DOCTRINES[docId];
              const active = military.doctrine === docId;
              return (
                <div
                  key={docId}
                  className={`rounded-md border p-2.5 text-xs space-y-1.5 ${
                    active ? 'border-primary bg-primary/5' : 'bg-card'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold">{doc.name}</span>
                    {active && <Badge className="text-[10px]">Đang áp dụng</Badge>}
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-snug">{doc.summary}</p>
                  {!active && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full h-7 text-xs"
                      onClick={() => {
                        const res = setMilitaryDoctrine(docId);
                        if (!res.ok) toast.error(res.error);
                        else toast.success(`Đã chuyển sang: ${doc.name}`);
                      }}
                    >
                      Áp dụng (-{doc.pcCost} PC)
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Cảnh sát & Tình báo */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-serif">Phòng thủ mạng &amp; Khả năng chống chịu</CardTitle>
          <CardDescription className="text-xs">Giảm 25% tác động sự kiện mạng; mỗi quý tăng +1 độ chính xác tình báo và +1 khả năng chống chịu.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2 text-xs">
          <Badge variant={game.security.cyberDefense ? 'success' : 'outline'}>{game.security.cyberDefense ? 'Đang triển khai' : 'Chưa triển khai'}</Badge>
          <span>Chống chịu: {game.security.cyberResilience ?? 0}%</span>
          <Button size="sm" variant={game.security.cyberDefense ? 'destructive' : 'outline'} onClick={() => { const res = toggleCyberDefense(); if (!res.ok) toast.error(res.error); else toast.success(game.security.cyberDefense ? 'Đã ngừng đầu tư phòng thủ mạng.' : 'Đã triển khai phòng thủ mạng.'); }}>
            {game.security.cyberDefense ? 'Ngừng đầu tư' : 'Triển khai (-5 PC; 0,25% thu ngân sách/quý)'}
          </Button>
        </CardContent>
      </Card>

      {/* Cảnh sát & Tình báo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-serif">Cảnh sát &amp; An ninh Nội địa</CardTitle>
            <CardDescription className="text-xs">
              Năng lực hiện tại: {police.strength}%
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={police.model === 'ruleOfLaw' ? 'default' : 'outline'}
                className="flex-1 text-xs"
                onClick={() => {
                  const res = setPoliceModel('ruleOfLaw');
                  if (!res.ok) toast.error(res.error);
                  else toast.success('Đã chuyển sang Cảnh sát Pháp quyền.');
                }}
              >
                Cảnh sát Pháp quyền
              </Button>
              <Button
                size="sm"
                variant={police.model === 'secretPolice' ? 'destructive' : 'outline'}
                className="flex-1 text-xs"
                onClick={() => {
                  const res = setPoliceModel('secretPolice');
                  if (!res.ok) toast.error(res.error);
                  else toast.warning('Đã kích hoạt Cảnh sát mật.');
                }}
              >
                Cảnh sát mật
              </Button>
            </div>
            {police.model === 'secretPolice' ? (
              <div className="flex items-start gap-2 rounded border border-amber-500/40 bg-amber-500/10 p-2 text-[11px] text-amber-800 dark:text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>
                  Cảnh sát mật giúp ổn định bề nổi nhưng tích tụ áp suất ngầm (chạm 100% sẽ nổ
                  Cách mạng).
                </span>
              </div>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                Hoạt động minh bạch theo luật, củng cố Pháp quyền và xả áp suất bất mãn ngầm.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-serif flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              Cơ quan Tình báo &amp; Nhà nước ngầm
            </CardTitle>
            <CardDescription className="text-xs">
              Độ chính xác tin báo: {game.resources.intelAccuracy}%
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="grid grid-cols-3 gap-2 rounded border bg-muted/40 p-2">
              <div>
                <div className="text-muted-foreground">Quyền hạn</div>
                <div className="font-bold">{intelligence.power}%</div>
              </div>
              <div>
                <div className="text-muted-foreground">Trung thành GĐ</div>
                <div className="font-bold">{intelligence.directorLoyalty}%</div>
              </div>
              <div>
                <div className="text-muted-foreground">
                  <CodexText text="[[nha_nuoc_ngam|Deep State]]" />
                </div>
                <div className={`font-bold ${intelligence.deepStateRisk >= 60 ? 'text-red-600' : ''}`}>
                  {intelligence.deepStateRisk}%
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                onClick={() => {
                  const res = adjustIntelPower(10);
                  if (!res.ok) toast.error(res.error);
                  else toast.info('Đã mở rộng quyền hạn Tình báo.');
                }}
              >
                +10 Quyền hạn (-5 PC)
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                onClick={() => {
                  const res = adjustIntelPower(-10);
                  if (!res.ok) toast.error(res.error);
                  else toast.info('Đã thu hẹp quyền hạn Tình báo.');
                }}
              >
                -10 Quyền hạn (-5 PC)
              </Button>
              <Button
                size="sm"
                variant="secondary"
                className="h-7 text-xs"
                onClick={() => {
                  const res = replaceIntelDirector();
                  if (!res.ok) toast.error(res.error);
                  else toast.success('Đã thay Giám đốc Tình báo.');
                }}
              >
                Thay Giám đốc (-10 PC)
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
