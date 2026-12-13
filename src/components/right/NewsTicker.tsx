import { Newspaper } from 'lucide-react';
import { MEDIA_MODEL_MAP } from '@/data';
import { useGameStore } from '@/store/useGameStore';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function NewsTicker() {
  const game = useGameStore((s) => s.game);
  if (!game) return null;

  const { media } = game;
  const censored = media.censorship >= 65;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-serif flex items-center gap-1.5">
            <Newspaper className="h-3.5 w-3.5 text-primary" />
            Bản tin Báo chí
          </CardTitle>
          <Badge variant={censored ? 'warning' : 'outline'} className="text-[10px]">
            {censored ? 'Kiểm duyệt một màu' : MEDIA_MODEL_MAP[media.model].name.split('&')[0]}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-xs">
        <div className="flex justify-between text-[11px] text-muted-foreground">
          <span>Tin cậy báo chí: {Math.round(media.trust)}%</span>
          <span>Kiểm duyệt: {Math.round(media.censorship)}%</span>
        </div>

        <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
          {media.headlines.slice(0, 6).map((hl) => (
            <div key={hl.id} className="rounded border bg-muted/25 p-2 space-y-0.5">
              <div className="flex items-center justify-between gap-1 text-[10px]">
                <span className="font-semibold text-primary truncate">{hl.outlet}</span>
                <Badge
                  variant={
                    hl.tone === 'praise'
                      ? 'success'
                      : hl.tone === 'critical'
                        ? 'destructive'
                        : 'secondary'
                  }
                  className="text-[9px] px-1 py-0"
                >
                  {hl.tone === 'praise' ? 'Ca ngợi' : hl.tone === 'critical' ? 'Chỉ trích' : 'Trung lập'}
                </Badge>
              </div>
              <div className="text-[11px] leading-snug">{hl.text}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
