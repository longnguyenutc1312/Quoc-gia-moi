import { AlertTriangle, Banknote, Lock } from 'lucide-react';
import { toast } from 'sonner';
import type { TaxRates } from '@/types';
import { BALANCE } from '@/data/balance';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { usePreviewImpact } from '@/hooks/usePreviewImpact';
import { canPrintMoney } from '@/engine/economy/debt';
import { getMinistryEfficiency } from '@/engine/cabinet/efficiency';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { formatBillion } from '@/lib/format';
import { playStampSound } from '@/lib/sound';
import { CodexText } from '@/components/codex/CodexText';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';

interface TaxMeta {
  key: keyof TaxRates;
  label: string;
  maxPct: number;
  note: string;
  lafferSensitive?: boolean;
}

const TAX_ITEMS: TaxMeta[] = [
  {
    key: 'corporate',
    label: 'Thuế Doanh nghiệp (TNDN)',
    maxPct: 65,
    note: 'Tạo nguồn thu lớn và được lòng Công đoàn, nhưng vượt 38–40% gây Chảy máu vốn & tụt thu theo Đường cong Laffer.',
    lafferSensitive: true,
  },
  {
    key: 'income',
    label: 'Thuế Thu nhập Cá nhân (TNCN)',
    maxPct: 60,
    note: 'Tăng thu trực tiếp, tác động mạnh đến tầng lớp Trung lưu.',
  },
  {
    key: 'vat',
    label: 'Thuế Tiêu dùng (VAT)',
    maxPct: 30,
    note: 'Ổn định và khó trốn nhất, nhưng đánh nặng vào người thu nhập thấp và đẩy lạm phát.',
  },
  {
    key: 'property',
    label: 'Thuế Tài sản & Bất động sản',
    maxPct: 55,
    note: 'Thu từ tài sản lớn; vượt ngưỡng 25–40% dễ kích hoạt trốn thuế và rút vốn.',
    lafferSensitive: true,
  },
];

export function TaxPanel() {
  const game = useGameStore((s) => s.game);
  const setTaxRate = useGameStore((s) => s.setTaxRate);
  const setGlobalMinTax = useGameStore((s) => s.setGlobalMinTax);
  const printMoney = useGameStore((s) => s.printMoney);
  const soundEnabled = useUiStore((s) => s.soundEnabled);
  const triggerStamp = useUiStore((s) => s.triggerStamp);
  const { budgetSummary } = usePreviewImpact();

  if (!game || !budgetSummary) return null;

  const derived = computeDerivedModifiers(game.setup);
  const printCheck = canPrintMoney(game, derived);
  const { taxResult, totalRevenue } = budgetSummary;
  const financeEff = getMinistryEfficiency(game, 'finance');
  const baseTaxTotal = taxResult.totalRevenue;
  const financeAdjustment = Math.round((totalRevenue - baseTaxTotal) * 10) / 10;
  const shadowEconomy = Math.max(0, Math.min(100, game.economy.shadowEconomy ?? 0));
  const globalMinTax = game.economy.globalMinTax ?? 'none';
  const shadowStatus =
    shadowEconomy < 30
      ? {
          label: 'An toàn',
          textClass: 'text-emerald-600 dark:text-emerald-400',
          barClass: 'bg-emerald-500',
        }
      : shadowEconomy <= 50
        ? {
            label: 'Trung bình',
            textClass: 'text-amber-600 dark:text-amber-400',
            barClass: 'bg-amber-500',
          }
        : {
            label: 'Cao — Đang xói mòn thu thuế',
            textClass: 'text-rose-600 dark:text-rose-400',
            barClass: 'bg-rose-500',
          };

  const handlePrintMoney = () => {
    const res = printMoney();
    if (!res.ok) {
      toast.error(res.error ?? 'Không thể phát hành tiền tệ.');
      return;
    }
    if (soundEnabled) playStampSound();
    triggerStamp('PHÁT HÀNH TIỀN', 'red');
    toast.warning('Đã bơm tiền khẩn cấp vào Ngân sách. Cảnh báo áp lực lạm phát!');
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-serif">Chính sách Thuế khóa &amp; Tiền tệ</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              <CodexText text="Thuế suất quá cao vượt đỉnh [[duong_cong_laffer|Đường cong Laffer]] (~40%) sẽ gây [[chay_mau_von|Chảy máu vốn]] và làm giảm tổng thu thực tế." />
            </p>
          </div>
          <Badge variant="outline" className="text-xs font-bold">
            Thu dự kiến: {formatBillion(totalRevenue)}/Quý
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/35 px-3 py-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
            <span>
              Thu 4 loại thuế (gốc):{' '}
              <strong className="text-foreground">{formatBillion(baseTaxTotal)}</strong>
            </span>
            <span>+</span>
            <span>
              Hiệu suất Bộ Tài chính (×{financeEff.toFixed(2).replace('.', ',')}):{' '}
              <strong
                className={
                  financeAdjustment >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }
              >
                {financeAdjustment >= 0 ? '+' : ''}
                {formatBillion(financeAdjustment)}
              </strong>
            </span>
          </div>
          <div className="font-semibold">
            = Tổng thu dự kiến:{' '}
            <span className="text-emerald-600 dark:text-emerald-400">{formatBillion(totalRevenue)}/Quý</span>
          </div>
        </div>

        {taxResult.capitalFlight && (
          <div className="flex items-start gap-2 rounded-md border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <strong>Cảnh báo Chảy máu vốn &amp; Bẫy Laffer:</strong> Thuế Doanh nghiệp (&gt;
              {Math.round(BALANCE.CAPITAL_FLIGHT_CORP_TAX * 100)}%) hoặc Tài sản (&gt;
              {Math.round(BALANCE.CAPITAL_FLIGHT_PROP_TAX * 100)}%) đang vượt ngưỡng tối ưu, gây
              thất thoát{' '}
              <strong>{formatBillion(taxResult.lafferLoss)}/Quý</strong> và kìm hãm GDP.
            </div>
          </div>
        )}

        {taxResult.socialContractPenalty && (
          <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <strong>Vỡ Khế ước xã hội:</strong> Hài lòng Công dân dưới 25% khiến người dân phản
              kháng đóng thuế (giảm 20% số thu).
            </div>
          </div>
        )}

        <section aria-labelledby="shadow-economy-title" className="space-y-2 rounded-md border bg-card/60 p-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 id="shadow-economy-title" className="text-xs font-semibold">Kinh tế ngầm</h3>
              <p className="text-[10px] text-muted-foreground">Tỷ trọng hoạt động kinh tế nằm ngoài hệ thống kê khai và thu thuế.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-[11px] font-semibold ${shadowStatus.textClass}`}>
                {shadowStatus.label}
              </span>
              <span className="font-mono text-sm font-bold tabular-nums">{Math.round(shadowEconomy)}%</span>
            </div>
          </div>
          <Progress
            value={shadowEconomy}
            aria-label="Tỷ trọng kinh tế ngầm"
            className="h-2"
            indicatorClassName={shadowStatus.barClass}
          />
          <p className="text-[10px] leading-snug text-muted-foreground">
            Tự tăng khi thuế/thủ tục nặng hoặc thắt lưng buộc bụng; giảm qua thanh toán số, Tiền kỹ thuật số Quốc gia và hỗ trợ doanh nghiệp nhỏ. Vượt 50% sẽ làm thất thoát thu thuế.
          </p>
          {shadowEconomy > 50 && (
            <div role="alert" className="flex items-start gap-2 rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-800 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span><strong>Cảnh báo kinh tế ngầm cao:</strong> Trên 50% hoạt động nằm ngoài khu vực chính thức, làm suy giảm cơ sở thuế và năng lực quản lý nhà nước.</span>
            </div>
          )}
        </section>

        <section aria-labelledby="global-min-tax-title" className="space-y-2.5 rounded-md border bg-muted/30 p-3">
          <div>
            <h3 id="global-min-tax-title" className="text-xs font-semibold">Thuế suất tối thiểu toàn cầu (15%)</h3>
            <p className="text-[10px] leading-snug text-muted-foreground">
              <CodexText text="Theo quy định [[qdmtt|Thuế tối thiểu toàn cầu 15%]], nếu nước bạn thu thuế doanh nghiệp ngoại dưới 15%, phần chênh lệch sẽ bị nước đặt trụ sở công ty mẹ thu mất." />
            </p>
          </div>
          <div role="group" aria-label="Mức thuế tối thiểu toàn cầu" className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {(() => {
              const quarterlyGdp = game.macro.gdp / BALANCE.QUARTERS_PER_YEAR;
              const topUpRate = Math.max(0, 0.15 - game.economy.taxes.corporate);
              const estimatedTopUp = Math.round(
                quarterlyGdp * BALANCE.TAX_BASE_SHARE.corporate * topUpRate * 10,
              ) / 10;
              const topUpText =
                estimatedTopUp > 0
                  ? `+${formatBillion(estimatedTopUp)}/Quý`
                  : '+0 tỷ (TNDN ≥ 15%)';

              const chipClass = (tone: 'pos' | 'neg' | 'warn') =>
                tone === 'pos'
                  ? 'rounded px-1.5 py-0.5 text-[10px] font-medium border border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : tone === 'neg'
                    ? 'rounded px-1.5 py-0.5 text-[10px] font-medium border border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                    : 'rounded px-1.5 py-0.5 text-[10px] font-medium border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300';

              return ([
                {
                  id: 'none' as const,
                  title: 'Chưa áp dụng',
                  subtitle: 'Giữ luật cũ; dễ mất phần thuế chênh lệch về nước ngoài nếu thuế DN thấp.',
                  chips: [
                    { label: 'Thu bổ sung: +0 tỷ/Quý', tone: estimatedTopUp > 0 ? ('neg' as const) : ('warn' as const) },
                    { label: 'Sức hút FDI: Giữ nguyên', tone: 'pos' as const },
                    { label: 'Chi ưu đãi/Quý: 0 tỷ', tone: 'pos' as const },
                    { label: 'Chống thuế trả đũa: Không', tone: 'neg' as const },
                  ],
                },
                {
                  id: 'qdmttOnly' as const,
                  title: 'Thu tối thiểu nội địa (15%)',
                  subtitle: 'Giữ phần thuế bổ sung cho ngân sách, nhưng giảm nhẹ sức hút FDI.',
                  chips: [
                    { label: `Thu bổ sung: ${topUpText}`, tone: estimatedTopUp > 0 ? ('pos' as const) : ('warn' as const) },
                    { label: 'Sức hút FDI: Giảm nhẹ', tone: 'neg' as const },
                    { label: 'Chi ưu đãi/Quý: 0 tỷ', tone: 'pos' as const },
                    { label: 'Chống thuế trả đũa: Một phần', tone: 'warn' as const },
                  ],
                },
                {
                  id: 'qdmttSbsQti' as const,
                  title: 'Thu 15% + Ưu đãi R&D thực chất',
                  subtitle: 'Vừa thu đủ 15% vừa hoàn tín dụng R&D (mô hình ưu đãi công nghệ cao) để giữ chân FDI & tránh thuế trả đũa.',
                  chips: [
                    { label: `Thu bổ sung: ${topUpText}`, tone: estimatedTopUp > 0 ? ('pos' as const) : ('warn' as const) },
                    { label: 'Sức hút FDI: Giữ ổn định', tone: 'pos' as const },
                    { label: 'Chi ưu đãi/Quý: Tín dụng R&D', tone: 'warn' as const },
                    { label: 'Chống thuế trả đũa: Toàn diện', tone: 'pos' as const },
                  ],
                },
              ]).map((option) => {
                const selected = globalMinTax === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setGlobalMinTax(option.id)}
                    className={`flex flex-col items-start gap-1.5 rounded-md border p-2.5 text-left transition-colors ${
                      selected
                        ? 'border-emerald-500/70 bg-emerald-500/10 ring-1 ring-emerald-500/40'
                        : 'border-border bg-card/70 hover:bg-accent/50'
                    }`}
                  >
                    <span className="text-xs font-semibold text-foreground">{option.title}</span>
                    <span className="text-[10px] leading-snug text-muted-foreground">{option.subtitle}</span>
                    <div className="mt-auto flex flex-wrap gap-1 pt-1">
                      {option.chips.map((c) => (
                        <span key={c.label} className={chipClass(c.tone)}>
                          {c.label}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              });
            })()}
          </div>
          <p className="text-[10px] leading-snug text-muted-foreground">
            <CodexText text="Giải thích thuật ngữ: [[qdmtt|QDMTT]] (thu tối thiểu nội địa 15%), [[goi_thoa_thuan_song_hanh_2026|SbS]] (cơ chế song hành tránh thuế trả đũa) và [[uu_dai_thue_dua_tren_thuc_chat|QTI & QRTC]] (ưu đãi R&D thực chất)." />
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TAX_ITEMS.map((item) => {
            const pct = Math.round(game.economy.taxes[item.key] * 100);
            const rev = taxResult.revenue[item.key];
            const isOverLaffer =
              (item.key === 'corporate' && pct > 40) || (item.key === 'property' && pct > 40);

            return (
              <div key={item.key} className="rounded-md border bg-card/60 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{item.label}</span>
                  <div className="flex items-center gap-1.5">
                    {isOverLaffer && (
                      <Badge variant="destructive" className="text-[10px]">
                        Vượt đỉnh Laffer
                      </Badge>
                    )}
                    <span className="text-xs font-bold tabular-nums">{pct}%</span>
                  </div>
                </div>

                <Slider
                  value={[pct]}
                  min={2}
                  max={item.maxPct}
                  step={1}
                  aria-label={item.label}
                  onValueChange={([v]) => setTaxRate(item.key, v / 100)}
                  onValueCommit={([v]) => {
                    toast.info(
                      `${item.label}: ${v}% (dự kiến thu ${formatBillion(rev)}/Quý — áp dụng khi Kết thúc Quý).`,
                    );
                  }}
                />

                <p className="text-[10px] leading-snug text-muted-foreground">
                  Kéo tăng (+): {item.key === 'corporate' ? 'tăng thu ngân sách nhưng giảm đầu tư; vượt 40% dễ chảy máu vốn' : item.key === 'income' ? 'tăng thu trực tiếp nhưng giảm thu nhập khả dụng và tiêu dùng' : item.key === 'vat' ? 'tăng nguồn thu ổn định nhưng làm tăng gánh nặng hộ thu nhập thấp và lạm phát' : 'tăng thu từ tài sản nhưng tăng động cơ né thuế, rút vốn'} • Kéo giảm (-): {item.key === 'corporate' ? 'kích thích đầu tư nhưng hụt thu' : item.key === 'income' ? 'tăng thu nhập khả dụng và tiêu dùng nhưng hụt thu' : item.key === 'vat' ? 'giảm áp lực giá và gánh nặng hộ gia đình nhưng hụt thu' : 'giảm né thuế, khuyến khích giữ vốn nhưng hụt thu'}
                </p>

                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Thu dự kiến:</span>
                  <span className="font-semibold text-foreground">{formatBillion(rev)}</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-snug">{item.note}</p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border bg-muted/40 p-3">
          <div className="space-y-0.5 text-xs">
            <div className="font-semibold flex items-center gap-1.5">
              <Banknote className="h-3.5 w-3.5 text-amber-600" />
              Công cụ Tiền tệ: Phát hành tiền khẩn cấp
            </div>
            <div className="text-[11px] text-muted-foreground">
              {printCheck.ok
                ? `Bơm ngay +${formatBillion(game.economy.annualRevenueBaseline * BALANCE.PRINT_MONEY_SHARE)} vào ngân sách nhưng tăng lạm phát +${BALANCE.PRINT_MONEY_INFLATION_SPIKE}%.`
                : printCheck.reason}
            </div>
          </div>

          <Button
            variant={printCheck.ok ? 'destructive' : 'outline'}
            size="sm"
            disabled={!printCheck.ok}
            onClick={handlePrintMoney}
            className="gap-1.5"
          >
            {!printCheck.ok && <Lock className="h-3.5 w-3.5" />}
            In tiền cứu thâm hụt
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
