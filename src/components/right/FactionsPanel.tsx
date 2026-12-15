import { toast } from 'sonner';
import { FACTIONS } from '@/data';
import { useGameStore } from '@/store/useGameStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export function FactionsPanel() {
  const game = useGameStore((s) => s.game);
  const appeaseFaction = useGameStore((s) => s.appeaseFaction);

  if (!game) return null;

  const handleAppease = (id: (typeof FACTIONS)[number]['id']) => {
    const res = appeaseFaction(id);
    if (!res.ok) toast.error(res.error);
    else toast.success('Đã nhượng bộ xoa dịu nhóm lợi ích.');
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-serif">6 Nhóm Lợi ích</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {FACTIONS.map((meta) => {
          const st = game.factions[meta.id];
          const danger = st.approval < 25 && st.power > 60;
          return (
            <div key={meta.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs gap-1">
                <span className="font-medium truncate">{meta.name}</span>
                <div className="flex items-center gap-1 shrink-0">
                  {danger && (
                    <Badge variant="destructive" className="text-[9px] px-1 py-0">
                      Bất mãn
                    </Badge>
                  )}
                  <span
                    className="text-[11px] text-muted-foreground"
                    title="Nếu Ủng hộ < 25% và Ảnh hưởng > 60, nhóm lợi ích này sẽ tung đòn trừng phạt."
                  >
                    Ủng hộ {Math.round(st.approval)}% • Ảnh hưởng {Math.round(st.power)}
                  </span>
                  {st.approval < 45 && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-5 px-1.5 text-[10px]"
                      onClick={() => handleAppease(meta.id)}
                      title="Nhượng bộ xoa dịu (6 PC + 5% ngân sách)"
                    >
                      Xoa dịu
                    </Button>
                  )}
                </div>
              </div>
              <Progress
                value={st.approval}
                className="h-1.5"
                indicatorClassName={
                  st.approval >= 60
                    ? 'bg-emerald-600'
                    : st.approval >= 35
                      ? 'bg-amber-500'
                      : 'bg-rose-600'
                }
              />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
