import { useState } from 'react';
import {
  AlertTriangle,
  Factory,
  Flame,
  Leaf,
  LineChart as LineChartIcon,
  Rocket,
  ShieldCheck,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DemographicStage, EnergyMixId } from '@/types';
import { ensurePhase6State } from '@/engine/economy/phase6Defaults';
import {
  computeUnicornMacroImpact,
  ensureUnicornCompanies,
  getCompanyContribution,
  getSubsidizeCost,
  getWindfallTaxGain,
  UNICORN_SECTOR_LABELS,
  UNICORN_TIER_LABELS,
} from '@/engine/economy/unicorns';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { playCoinTick } from '@/lib/sound';
import { CodexText } from '@/components/codex/CodexText';
import { formatBillion } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';

function MacroKpiCard({
  label,
  value,
  status,
  variant,
  threshold,
  explanation,
  codexId,
}: {
  label: string;
  value: string;
  status: string;
  variant: 'success' | 'warning' | 'destructive' | 'secondary';
  threshold: string;
  explanation: string;
  codexId: string;
}) {
  const codexLink = '[' + '[' + codexId + '|' + label + ']' + ']';
  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col p-3">
        <div className="min-h-[2.25rem] flex items-start justify-between gap-1 text-[11px] leading-tight text-muted-foreground">
          <span>{label}</span>
          <HoverCard openDelay={150}>
            <HoverCardTrigger asChild>
              <button
                type="button"
                aria-label={`Giải thích ${label}`}
                className="shrink-0 rounded-full border border-border/80 px-1.5 text-[9px] font-bold text-muted-foreground transition-colors hover:text-foreground hover:border-foreground/40"
              >
                ?
              </button>
            </HoverCardTrigger>
            <HoverCardContent className="space-y-1.5 text-xs">
              <div className="font-semibold text-foreground">{label}</div>
              <p>{explanation}</p>
              <p><strong>Ngưỡng:</strong> {threshold}</p>
              <p><strong>Công cụ:</strong> Điều chỉnh chính sách tại các thanh trượt liên quan.</p>
              <CodexText text={'Tra cứu: ' + codexLink} />
            </HoverCardContent>
          </HoverCard>
        </div>
        <div className="text-lg font-bold tabular-nums leading-tight">{value}</div>
        <div className="mt-1.5">
          <Badge variant={variant} className="whitespace-nowrap text-[10px]">
            {status}
          </Badge>
        </div>
        <div className="mt-auto pt-1.5 text-[11px] leading-snug text-muted-foreground">
          {threshold}
        </div>
      </CardContent>
    </Card>
  );
}

function KpiInfo({ label, text, codexId }: { label: string; text: string; codexId: string }) {
  const codexLink = '[' + '[' + codexId + '|' + label + ']' + ']';
  return (
    <HoverCard openDelay={150}>
      <HoverCardTrigger asChild>
        <button
          type="button"
          aria-label={`Giải thích ${label}`}
          className="shrink-0 rounded-full border border-border/80 px-1.5 text-[9px] font-bold text-muted-foreground transition-colors hover:text-foreground hover:border-foreground/40"
        >
          ?
        </button>
      </HoverCardTrigger>
      <HoverCardContent className="space-y-1.5 text-xs">
        <p>{text}</p>
        <p><strong>Công cụ:</strong> điều chỉnh ngân sách, đào tạo và chính sách liên quan.</p>
        <CodexText text={'Tra cứu: ' + codexLink} />
      </HoverCardContent>
    </HoverCard>
  );
}

function Tradeoff({ up, down, warning }: { up: string; down: string; warning?: string }) {
  return <p className="text-[10px] leading-snug text-muted-foreground">Kéo tăng (+): {up} • Kéo giảm (-): {down}{warning && <span className="ml-1 font-semibold text-amber-600">⚠ {warning}</span>}</p>;
}

function SmartTakeaway({ children, turns }: { children: React.ReactNode; turns: number }) {
  return <div className="mt-1 rounded bg-muted/40 px-2 py-1 text-[10px] leading-snug text-muted-foreground"><span className="font-semibold text-foreground">Nhận định nhanh:</span> {children}{turns === 1 && <span className="block text-primary">Đường xu hướng sẽ nối dài từ Quý 2 trở đi.</span>}</div>;
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return <div className="rounded border bg-popover px-2.5 py-2 text-xs text-popover-foreground shadow-md"><div className="mb-1 font-semibold">{label}</div>{payload.map((item: any) => <div key={item.dataKey} className="flex justify-between gap-4"><span>{item.name ?? item.dataKey}</span><strong>{typeof item.value === 'number' ? item.value.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) : item.value}</strong></div>)}</div>;
}

const STAGE_LABEL: Record<DemographicStage, { label: string; variant: 'success' | 'warning' | 'destructive' | 'secondary' }> = {
  youthBulge: { label: 'Bùng nổ Trẻ', variant: 'warning' },
  demographicDividend: { label: 'Dân số Vàng', variant: 'success' },
  middleIncomeAging: { label: 'Chưa giàu đã già', variant: 'warning' },
  superAged: { label: 'Siêu già hóa', variant: 'destructive' },
};

const ENERGY_MIX_OPTIONS: { id: EnergyMixId; label: string; desc: string }[] = [
  { id: 'fossil', label: 'Hóa thạch', desc: 'Chi phí thấp, cung nhanh nhưng tăng rủi ro khí hậu.' },
  { id: 'renewable', label: 'Tái tạo', desc: 'Xanh hóa nhanh, tránh thuế CBAM, cần R&D & Core Tech.' },
  { id: 'nuclear', label: 'Hạt nhân', desc: 'Phát thải 0, cung lớn sau 8 Quý xây dựng.' },
];

export function MacroHub({ initialSubTab = 'macro' }: { initialSubTab?: 'macro' | 'industrial' | 'demographics' | 'resources' } = {}) {
  const rawGame = useGameStore((s) => s.game);
  const setInterestRate = useGameStore((s) => s.setInterestRate);
  const setExchangeRate = useGameStore((s) => s.setExchangeRate);
  const setProgramSpending = useGameStore((s) => s.setProgramSpending);
  const setTechTransfer = useGameStore((s) => s.setTechTransfer);
  const setAntitrust = useGameStore((s) => s.setAntitrust);
  const setAiRegulation = useGameStore((s) => s.setAiRegulation);
  const setAiLaborPolicy = useGameStore((s) => s.setAiLaborPolicy);
  const setDigitalCurrency = useGameStore((s) => s.setDigitalCurrency);
  const interactUnicorn = useGameStore((s) => s.interactUnicorn);
  const setRetireAge = useGameStore((s) => s.setRetireAge);
  const setImmigrationPolicy = useGameStore((s) => s.setImmigrationPolicy);
  const setHousingPolicy = useGameStore((s) => s.setHousingPolicy);
  const setWelfareModel = useGameStore((s) => s.setWelfareModel);
  const setResExploit = useGameStore((s) => s.setResExploit);
  const setEnergyMix = useGameStore((s) => s.setEnergyMix);
  const setEnergyImport = useGameStore((s) => s.setEnergyImport);
  const activateSovereignWealthFund = useGameStore((s) => s.activateSovereignWealthFund);
  const emergencySovereignWealthWithdrawal = useGameStore((s) => s.emergencySovereignWealthWithdrawal);

  const [subTab, setSubTab] = useState<'macro' | 'industrial' | 'demographics' | 'resources'>(initialSubTab);

  if (!rawGame) return null;

  const game = ensurePhase6State(rawGame);
  const levers = game.macroLevers!;
  const ind = game.industrial!;
  const unicornCompanies = ensureUnicornCompanies(ind);
  const unicornImpact = computeUnicornMacroImpact(unicornCompanies);
  const demo = game.demographics!;
  const rc = game.resourcesClimate!;

  const gdpPpp = game.macro.gdpPpp ?? Math.round(game.macro.gdp * 1.15);
  const unemployment = game.macro.unemployment ?? 0.055;
  const gini = game.macro.gini ?? 35;
  const popTotal = Math.max(0.1, demo.young + demo.working + demo.elderly);
  const depRatio = (demo.young + demo.elderly) / Math.max(0.1, demo.working);

  const gdpQ = Math.max(25, game.macro.gdp / 4);
  const resRevEstimate = Math.min(rc.resStock, 2.5 * rc.resExploit) * 4.0;
  const dutchDiseaseWarning = resRevEstimate / gdpQ > 0.15;
  const hasFta =
    game.diplomacy.organizations.wto?.status === 'member' ||
    Object.values(game.diplomacy.nations).some((n) => n.tradeOpen);
  const cbamWarning = rc.greenRatio < 30 && hasFta;
  const gdpGap = ((gdpPpp - game.macro.gdp) / Math.max(1, game.macro.gdp)) * 100;
  const inflationStatus = game.macro.inflation < 5 ? ['Ổn định', 'success'] : game.macro.inflation < 10 ? ['Cảnh báo', 'warning'] : ['Nguy hiểm', 'destructive'];
  const unemploymentStatus = unemployment < 0.06 ? ['Ổn định', 'success'] : unemployment < 0.1 ? ['Cảnh báo', 'warning'] : ['Nguy hiểm', 'destructive'];
  const giniStatus = gini < 35 ? ['Công bằng', 'success'] : gini <= 45 ? ['Trung bình', 'secondary'] : gini <= 50 ? ['Cảnh báo', 'warning'] : ['Nguy hiểm', 'destructive'];
  const dependencyStatus = depRatio < 0.6 ? ['Dân số vàng', 'success'] : depRatio < 0.8 ? ['Theo dõi', 'warning'] : ['Gánh nặng cao', 'destructive'];
  const sliderWarningClass = 'text-amber-700 dark:text-amber-400 font-semibold';

  const chartData = game.history.slice(-16).map((h) => ({
    turn: `Q${h.turn}`,
    gdp: Math.round(h.gdp ?? game.macro.gdp),
    gdpPpp: Math.round(h.gdpPpp ?? gdpPpp),
    inflation: Number(h.inflation.toFixed(1)),
    unemployment: Number(((h.unemployment ?? unemployment) * 100).toFixed(1)),
    fdiStock: Math.round(h.fdiStock ?? ind.fdiStock),
    coreTech: Number((h.coreTech ?? ind.coreTech).toFixed(1)),
    young: Number((h.young ?? demo.young).toFixed(1)),
    working: Number((h.working ?? demo.working).toFixed(1)),
    elderly: Number((h.elderly ?? demo.elderly).toFixed(1)),
    energySupply: Math.round(h.energySupply ?? rc.energySupply),
    energyDemand: Math.round(h.energyDemand ?? rc.energyDemand),
    greenRatio: Number((h.greenRatio ?? rc.greenRatio).toFixed(1)),
    climateRisk: Number((h.climateRisk ?? rc.climateRisk).toFixed(1)),
  }));

  const stageMeta = STAGE_LABEL[demo.stage];
  const medianMultiple = demo.housingMultiple ?? 4.5;
  const paygBalance = demo.pensionBalance ?? 0;
  const housingPolicies = [
    { id: 'market' as const, label: 'Thị trường', desc: 'Dựa vào cung cầu và đầu tư tư nhân; linh hoạt nhưng khả năng chi trả phụ thuộc nguồn cung.' },
    { id: 'tokyoZoning' as const, label: 'Quy hoạch kiểu Tokyo', desc: 'Quy hoạch linh hoạt và cho phép mật độ cao; khuyến khích xây dựng, mở rộng nguồn cung.' },
    { id: 'viennaSocial' as const, label: 'Nhà ở xã hội kiểu Vienna', desc: 'Đầu tư nhà ở xã hội và nhà thuê phi lợi nhuận quy mô lớn; tăng khả năng chi trả với chi phí công.' },
    { id: 'singaporeHdb' as const, label: 'Mô hình Quỹ Nhà ở Công tập trung', desc: 'Nhà nước quy hoạch và phát triển nhà ở công quy mô lớn; mở rộng sở hữu nhà nhưng cần năng lực triển khai.' },
  ];
  const welfareModels = [
    { id: 'nordic' as const, label: 'Mô hình Phúc lợi Toàn dân', desc: 'Phúc lợi phổ quát, dịch vụ công rộng và thuế cao; giảm bất bình đẳng nhưng đòi hỏi nguồn thu lớn.' },
    { id: 'continental' as const, label: 'Lục địa', desc: 'An sinh gắn với việc làm và đóng góp bảo hiểm xã hội; bảo vệ tốt người lao động chính thức.' },
    { id: 'liberal' as const, label: 'Tự do', desc: 'Nhà nước bảo đảm lưới an sinh cơ bản, khu vực tư nhân giữ vai trò lớn; thuế thấp hơn nhưng bất bình đẳng có thể cao.' },
    { id: 'eastAsian' as const, label: 'Đông Á', desc: 'Kết hợp bảo hiểm xã hội, trách nhiệm gia đình và tích lũy; chú trọng ổn định tài khóa và việc làm.' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-serif text-base font-bold flex items-center gap-2">
            <LineChartIcon className="h-4 w-4 text-primary" />
            Báo cáo Vĩ mô – Bộ Tài chính & Chiến lược
          </h3>
          <p className="text-xs text-muted-foreground">
            Theo dõi sức mua thực, công nghiệp công nghệ, tháp dân số và an ninh năng lượng.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {ind.siliconShieldActive && (
            <Badge variant="success" className="gap-1">
              <ShieldCheck className="h-3 w-3" />
              Lá chắn Silicon
            </Badge>
          )}
          {game.macro.stagflation && (
            <Badge variant="destructive" className="gap-1">
              <AlertTriangle className="h-3 w-3" />
              Đình lạm
            </Badge>
          )}
          {gini > 50 && (
            <Badge variant="destructive" className="gap-1">
              Gini {gini.toFixed(0)} &gt; 50
            </Badge>
          )}
        </div>
      </div>

      <Tabs value={subTab} onValueChange={(v) => setSubTab(v as typeof subTab)}>
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 gap-1 h-auto p-1">
          <TabsTrigger value="macro" className="gap-1.5 px-2.5 py-1.5 text-xs whitespace-nowrap">
            <TrendingUp className="h-3.5 w-3.5 shrink-0" />
            <span>Vĩ mô &amp; Tiền tệ</span>
          </TabsTrigger>
          <TabsTrigger value="industrial" className="gap-1.5 px-2.5 py-1.5 text-xs whitespace-nowrap">
            <Factory className="h-3.5 w-3.5 shrink-0" />
            <span>Công nghiệp &amp; Công nghệ</span>
          </TabsTrigger>
          <TabsTrigger value="demographics" className="gap-1.5 px-2.5 py-1.5 text-xs whitespace-nowrap">
            <Users className="h-3.5 w-3.5 shrink-0" />
            <span>Tháp Dân số</span>
          </TabsTrigger>
          <TabsTrigger value="resources" className="gap-1.5 px-2.5 py-1.5 text-xs whitespace-nowrap">
            <Leaf className="h-3.5 w-3.5 shrink-0" />
            <span>Tài nguyên &amp; Khí hậu</span>
          </TabsTrigger>
        </TabsList>

        {/* SUB-TAB 1: VĨ MÔ & TIỀN TỆ */}
        <TabsContent value="macro" className="space-y-4 mt-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2">
            <MacroKpiCard label="GDP Danh nghĩa" value={formatBillion(game.macro.gdp)} status="Quy mô" variant="secondary" threshold="Đọc cùng GDP PPP" explanation="Tổng giá trị hàng hóa và dịch vụ theo giá thị trường hiện hành." codexId="gdp_ppp" />
            <MacroKpiCard label="GDP PPP" value={formatBillion(gdpPpp)} status={`Sức mua ${gdpGap >= 0 ? '+' : ''}${gdpGap.toFixed(0)}%`} variant={gdpGap > 25 ? 'success' : 'secondary'} threshold="So với GDP danh nghĩa" explanation="GDP theo sức mua tương đương, giúp so sánh lượng hàng hóa người dân mua được." codexId="gdp_ppp" />
            <MacroKpiCard label="Lạm phát" value={`${game.macro.inflation.toFixed(1)}%`} status={inflationStatus[0]} variant={inflationStatus[1] as any} threshold="Mục tiêu <5%; >10% nguy hiểm" explanation="Mức tăng mặt bằng giá. Lãi suất cao hơn giúp hạ giá nhưng làm tín dụng và đầu tư chậm lại." codexId="sieu_lam_phat" />
            <MacroKpiCard label="Thất nghiệp" value={`${(unemployment * 100).toFixed(1)}%`} status={unemploymentStatus[0]} variant={unemploymentStatus[1] as any} threshold="Tốt <6%; >10% nguy hiểm" explanation="Tỷ lệ người muốn làm việc nhưng chưa có việc. Đầu tư và đào tạo có thể cải thiện, song cần ngân sách." codexId="okun_law" />
            <MacroKpiCard label="Bất bình đẳng (Gini)" value={`${gini.toFixed(1)}/100`} status={giniStatus[0]} variant={giniStatus[1] as any} threshold=">50 có nguy cơ đình công" explanation="Đo bất bình đẳng thu nhập; càng cao thì phân phối thu nhập càng lệch." codexId="gini_coefficient" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <Card className="min-w-0">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold">GDP Danh nghĩa vs. GDP PPP</CardTitle>
              </CardHeader>
                <CardContent className="min-w-0">
                  <div className="h-[190px]"><ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="turn" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} width={44} />
                    <Tooltip content={<ChartTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line type="monotone" dataKey="gdp" name="GDP Danh nghĩa" stroke="#2563eb" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="gdpPpp" name="GDP PPP" stroke="#16a34a" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer></div>
                <SmartTakeaway turns={chartData.length}>
                  {gdpGap > 25
                    ? `GDP PPP cao hơn danh nghĩa ${gdpGap.toFixed(0)}%, sức mua nội địa khá tốt.`
                    : `Chênh lệch PPP (${gdpGap.toFixed(0)}%) còn hẹp, cần kiềm chế giá và nâng năng suất.`}
                </SmartTakeaway>
              </CardContent>
            </Card>

            <Card className="min-w-0">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold">Đường cong Phillips: Lạm phát & Thất nghiệp (%)</CardTitle>
              </CardHeader>
              <CardContent className="min-w-0">
                <div className="h-[190px]"><ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="turn" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} width={36} />
                    <Tooltip content={<ChartTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <ReferenceLine y={10} stroke="#dc2626" strokeDasharray="4 3" label={{ value: 'Lạm phát 10%', fontSize: 9, position: 'insideTopRight' }} />
                    <Bar dataKey="unemployment" name="Thất nghiệp %" fill="#f59e0b" radius={[3, 3, 0, 0]} maxBarSize={40} />
                    <Line type="monotone" dataKey="inflation" name="Lạm phát %" stroke="#dc2626" strokeWidth={2} dot={false} />
                  </ComposedChart>
                </ResponsiveContainer></div>
                <SmartTakeaway turns={chartData.length}>
                  {game.macro.inflation >= 10
                    ? 'Lạm phát đang chạm ngưỡng nguy hiểm (≥10%), cần cân nhắc tăng lãi suất.'
                    : unemployment >= 0.08
                      ? 'Thất nghiệp còn cao, có thể nới lỏng nhẹ hoặc tăng đầu tư công.'
                      : 'Lạm phát và thất nghiệp đang ở vùng kiểm soát.'}
                </SmartTakeaway>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Điều hành Tiền tệ & Chương trình Chiến lược</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span>Lãi suất cơ bản NHTW (R)</span>
                  <span className="font-semibold">{(levers.interestRate * 100).toFixed(1)}%</span>
                </div>
                <Slider
                  value={[levers.interestRate * 100]}
                  min={1}
                  max={25}
                  step={0.5}
                  onValueChange={([v]) => setInterestRate(v / 100)}
                />
                <Tradeoff up="kiềm chế lạm phát, giữ giá đồng tiền; đổi lại GDP chậm và thất nghiệp có thể tăng" down="kích thích vay vốn, GDP và việc làm; đổi lại áp lực lạm phát tăng" />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span>Tỷ giá hối đoái (E — &lt;1.0 phá giá)</span>
                  <span className={`font-semibold ${levers.exchangeRate < 0.85 ? sliderWarningClass : ''}`}>{levers.exchangeRate.toFixed(2)}{levers.exchangeRate < 0.85 ? ' · Phá giá mạnh' : ''}</span>
                </div>
                <Slider
                  value={[levers.exchangeRate * 100]}
                  min={70}
                  max={130}
                  step={2}
                  onValueChange={([v]) => setExchangeRate(v / 100)}
                />
                <Tradeoff up="nâng giá: hàng nhập rẻ, sức mua PPP tăng nhưng xuất khẩu kém cạnh tranh" down="phá giá: xuất khẩu và GDP danh nghĩa được hỗ trợ nhưng nhập khẩu đắt, PPP giảm" warning={levers.exchangeRate < 0.85 ? 'Phá giá mạnh có thể đẩy lạm phát' : undefined} />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span>Ngân sách R&D (% GDP)</span>
                  <span className="font-semibold">{(levers.programSpending.rd * 100).toFixed(1)}%</span>
                </div>
                <Slider
                  value={[levers.programSpending.rd * 100]}
                  min={0}
                  max={8}
                  step={0.5}
                  onValueChange={([v]) => setProgramSpending('rd', v / 100)}
                />
                <Tradeoff up="tăng năng suất, đổi mới và Core Tech nhưng thu hẹp ngân sách dịch vụ khác" down="giải phóng ngân sách cho dịch vụ khác nhưng giảm đầu tư công nghệ" />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span>Chuyển dịch Xanh (% GDP)</span>
                  <span className="font-semibold">{(levers.programSpending.green * 100).toFixed(1)}%</span>
                </div>
                <Slider
                  value={[levers.programSpending.green * 100]}
                  min={0}
                  max={8}
                  step={0.5}
                  onValueChange={([v]) => setProgramSpending('green', v / 100)}
                />
                <Tradeoff up="tăng năng lượng sạch, giảm rủi ro CBAM nhưng tốn ngân sách trước mắt" down="giảm chi trước mắt nhưng chuyển dịch xanh chậm, rủi ro CBAM tăng" />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span>Trợ cấp Khuyến sinh (% GDP)</span>
                  <span className="font-semibold">{(levers.programSpending.natalBonus * 100).toFixed(1)}%</span>
                </div>
                <Slider
                  value={[levers.programSpending.natalBonus * 100]}
                  min={0}
                  max={5}
                  step={0.5}
                  onValueChange={([v]) => setProgramSpending('natalBonus', v / 100)}
                />
                <Tradeoff up="hỗ trợ sinh con trong dài hạn nhưng giảm nguồn lực chương trình khác" down="dành ngân sách cho chương trình khác nhưng giảm hỗ trợ gia đình" />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span>Tỷ trọng Giáo dục / Y tế (trong Bộ Nội vụ)</span>
                  <span className="font-semibold">
                    {Math.round(levers.programSpending.eduShare * 100)}% / {Math.round(levers.programSpending.healthShare * 100)}%
                  </span>
                </div>
                <Slider
                  value={[levers.programSpending.eduShare * 100]}
                  min={10}
                  max={45}
                  step={5}
                  onValueChange={([v]) => setProgramSpending('eduShare', v / 100)}
                />
                <Tradeoff up="tăng tỷ trọng giáo dục, giảm tỷ trọng y tế tương ứng" down="giảm tỷ trọng giáo dục, tăng phần còn lại cho y tế" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Tiền tệ số &amp; hạ tầng thanh toán</CardTitle>
              <p className="text-[11px] leading-snug text-muted-foreground">Lựa chọn chế độ ảnh hưởng đến chủ quyền tiền tệ, tính bao trùm và quyền riêng tư. CBDC có thể tăng hiệu quả thanh toán và khả năng thực thi chính sách, nhưng đặt ra rủi ro giám sát, an ninh mạng và rút tiền hàng loạt; môi trường thân thiện tiền mã hóa hỗ trợ đổi mới nhưng làm tăng yêu cầu quản lý biến động, gian lận và rửa tiền.</p>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { id: 'none', label: 'Không triển khai tiền tệ số', desc: 'Giữ hạ tầng hiện hữu, tránh chi phí chuyển đổi và rủi ro hệ thống mới; đổi lại thanh toán có thể kém hiệu quả, khó mở rộng tiếp cận và ít công cụ tiền tệ số.' },
                { id: 'cappedCbdc', label: 'Tiền kỹ thuật số Quốc gia (giới hạn)', desc: 'Tiền kỹ thuật số do ngân hàng trung ương phát hành, có giới hạn số dư hoặc giao dịch. Cân bằng khả năng thanh toán nhanh với hạn chế rút tiền khỏi ngân hàng; cần thiết kế bảo mật, khả năng hoạt động ngoại tuyến và cơ chế giám sát độc lập.' },
                { id: 'surveillanceCbdc', label: 'Tiền kỹ thuật số Quốc gia (giám sát)', desc: 'Cho phép theo dõi và kiểm soát giao dịch sâu hơn, tăng năng lực chống gian lận và thực thi lệnh; đánh đổi bằng nguy cơ xâm phạm riêng tư, tập trung quyền lực và suy giảm niềm tin nếu thiếu bảo đảm pháp lý.' },
                { id: 'cryptoFriendly', label: 'Thân thiện tiền mã hóa', desc: 'Khuyến khích đổi mới tài sản số và dịch vụ thanh toán tư nhân, có thể thu hút vốn và công nghệ; đồng thời làm tăng biến động, rủi ro bảo vệ người tiêu dùng, thất thu thuế và khó khăn chống rửa tiền.' },
              ].map((option) => <button key={option.id} type="button" aria-pressed={(game.economy.digitalCurrency ?? 'none') === option.id} onClick={() => setDigitalCurrency(option.id as 'none' | 'cappedCbdc' | 'surveillanceCbdc' | 'cryptoFriendly')} className={`rounded border p-2 text-left transition ${(game.economy.digitalCurrency ?? 'none') === option.id ? 'border-primary bg-primary/10' : 'hover:bg-muted/50'}`}><div className="text-[11px] font-semibold">{option.label}</div><p className="mt-1 text-[10px] leading-snug text-muted-foreground">{option.desc}</p></button>)}
            </CardContent>
          </Card>
        </TabsContent>

        {/* SUB-TAB 2: CÔNG NGHIỆP & CÔNG NGHỆ */}
        <TabsContent value="industrial" className="space-y-4 mt-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <MacroKpiCard label="FDI tích lũy" value={formatBillion(ind.fdiStock)} status={ind.fdiStock > 100 ? 'Dòng vốn tốt' : 'Cần thu hút'} variant={ind.fdiStock > 100 ? 'success' : 'warning'} threshold="Ổn định thể chế giúp hút vốn" explanation="Vốn đầu tư trực tiếp nước ngoài tạo việc làm và năng lực sản xuất, nhưng dễ biến động nếu môi trường kinh doanh thiếu ổn định." codexId="von_fdi" />
            <MacroKpiCard label="Công ty Kỳ lân" value={`${ind.unicorns} Kỳ lân`} status={ind.unicorns > 0 ? 'Đang tăng trưởng' : 'Chưa có'} variant={ind.unicorns > 0 ? 'success' : 'secondary'} threshold="R&D cao giúp ươm mầm" explanation="Doanh nghiệp công nghệ định giá từ 1 tỷ USD trở lên, đóng góp thuế, GDP và Công nghệ lõi." codexId="cong_ty_ky_lan" />
            <MacroKpiCard label="Công nghệ lõi" value={`${ind.coreTech.toFixed(1)} / 100`} status={ind.coreTech >= 75 ? 'Lá chắn Silicon' : ind.coreTech >= 50 ? 'Đang tiến bộ' : 'Phụ thuộc'} variant={ind.coreTech >= 75 ? 'success' : ind.coreTech >= 50 ? 'warning' : 'secondary'} threshold="≥ 75 mở Lá chắn Silicon" explanation="Năng lực tự thiết kế, chế tạo và duy trì công nghệ chiến lược. Ngưỡng 75 mở Lá chắn Silicon; R&D và đào tạo giúp cải thiện." codexId="core_tech" />
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Quản trị trí tuệ nhân tạo &amp; chuyển dịch việc làm</CardTitle>
              <p className="text-[11px] leading-snug text-muted-foreground">Chọn mức bảo vệ quyền, an toàn và năng lực thích ứng. Quy định chặt có thể tăng niềm tin và giảm rủi ro lạm dụng, nhưng làm tăng chi phí tuân thủ, giảm tốc độ thử nghiệm; chính sách lao động hỗ trợ người bị thay thế nhưng cần ngân sách và thời gian.</p>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold">Khung quản lý AI</div>
                <div className="grid grid-cols-1 gap-1.5">
                  {[
                    {
                      id: 'laissezFaire' as const,
                      label: 'Tự do Đổi mới',
                      desc: 'Ưu tiên tự do đổi mới và chi phí tuân thủ thấp; đổi lại rủi ro về thiên lệch, quyền riêng tư và trách nhiệm giải trình cao hơn.',
                      chips: [
                        { label: 'Sức hút FDI +12%', pos: true },
                        { label: 'Kỳ lân +3,5%/Quý', pos: true },
                        { label: 'Điện năng AI ×2', pos: false },
                        { label: 'Pháp quyền +0', pos: false },
                      ],
                    },
                    {
                      id: 'balanced' as const,
                      label: 'Cân bằng',
                      desc: 'Đặt nghĩa vụ tương xứng với rủi ro, giữ không gian thử nghiệm; cần năng lực giám sát và thực thi ổn định.',
                      chips: [
                        { label: 'Sức hút FDI: Chuẩn', pos: true },
                        { label: 'Công nghệ lõi: Không phạt', pos: true },
                        { label: 'Pháp quyền: Ổn định', pos: true },
                      ],
                    },
                    {
                      id: 'strictEu' as const,
                      label: 'Chuẩn kiểm soát Dữ liệu Nghiêm ngặt',
                      desc: 'Kiểm soát chặt hệ thống rủi ro cao, tăng minh bạch và bảo vệ quyền; đổi lại chi phí tuân thủ lớn, có thể làm chậm triển khai và gây bất lợi cho doanh nghiệp nhỏ.',
                      chips: [
                        { label: 'Pháp quyền +0,15/Quý', pos: true },
                        { label: 'Sức hút FDI -10%', pos: false },
                        { label: 'Kỳ lân -4%/Quý', pos: false },
                        { label: 'Công nghệ lõi -0,18/Quý', pos: false },
                      ],
                    },
                  ].map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={(ind.aiRegulation ?? 'balanced') === option.id}
                      onClick={() => setAiRegulation(option.id)}
                      className={`rounded border p-2 text-left transition ${(ind.aiRegulation ?? 'balanced') === option.id ? 'border-primary bg-primary/10' : 'hover:bg-muted/50'}`}
                    >
                      <div className="text-[11px] font-semibold">{option.label}</div>
                      <p className="mt-1 text-[10px] leading-snug text-muted-foreground">{option.desc}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {option.chips.map((c) => (
                          <span
                            key={c.label}
                            className={`rounded px-1.5 py-0.5 text-[10px] font-medium border ${
                              c.pos
                                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                : 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {c.label}
                          </span>
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-semibold">Chính sách chuyển dịch lao động</div>
                <div className="grid grid-cols-1 gap-1.5">
                  {[
                    {
                      id: 'none' as const,
                      label: 'Không hỗ trợ riêng',
                      desc: 'Không phát sinh chương trình mới; ngân sách được dành cho ưu tiên khác, nhưng người lao động bị tự động hóa thay thế dễ chịu tổn thất kéo dài.',
                      chips: [
                        { label: 'Chi ngân sách: 0 tỷ/Quý', pos: true },
                        { label: 'Thất nghiệp AI: Không giảm', pos: false },
                        { label: 'Gini +0,5×AI/Quý', pos: false },
                      ],
                    },
                    {
                      id: 'reskilling' as const,
                      label: 'Đào tạo lại',
                      desc: 'Đầu tư kỹ năng giúp người lao động dịch chuyển sang việc làm mới; hiệu quả đến chậm và phụ thuộc chất lượng đào tạo, nhu cầu tuyển dụng.',
                      chips: [
                        { label: 'Sức hút FDI +3%', pos: true },
                        { label: 'Kỳ lân +1,5%/Quý', pos: true },
                        { label: 'Công nghệ lõi +0,10/Quý', pos: true },
                        { label: 'Thất nghiệp AI -35%', pos: true },
                        { label: 'Gini -0,2×AI/Quý', pos: true },
                      ],
                    },
                    {
                      id: 'robotTax' as const,
                      label: 'Thuế robot',
                      desc: 'Thu một phần lợi ích tự động hóa để tài trợ chuyển đổi; có thể làm chậm đầu tư năng suất và khó xác định chính xác cơ sở chịu thuế.',
                      chips: [
                        { label: 'Thất nghiệp AI -45%', pos: true },
                        { label: 'Sức hút FDI -8%', pos: false },
                        { label: 'Kỳ lân -3,5%/Quý', pos: false },
                        { label: 'Công nghệ lõi -0,25/Quý', pos: false },
                      ],
                    },
                    {
                      id: 'ubi' as const,
                      label: 'Thu nhập cơ bản phổ quát',
                      desc: 'Tạo sàn thu nhập và khả năng chống chịu rộng; chi phí ngân sách thường xuyên lớn, cần nguồn thu bền vững và thiết kế phù hợp với trợ cấp hiện hữu.',
                      chips: [
                        { label: 'Gini -0,45×AI/Quý', pos: true },
                        { label: 'Thất nghiệp AI -20%', pos: true },
                        { label: 'Chi ngân sách: Tăng cao', pos: false },
                      ],
                    },
                  ].map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={(ind.aiLaborPolicy ?? 'none') === option.id}
                      onClick={() => setAiLaborPolicy(option.id)}
                      className={`rounded border p-2 text-left transition ${(ind.aiLaborPolicy ?? 'none') === option.id ? 'border-primary bg-primary/10' : 'hover:bg-muted/50'}`}
                    >
                      <div className="text-[11px] font-semibold">{option.label}</div>
                      <p className="mt-1 text-[10px] leading-snug text-muted-foreground">{option.desc}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {option.chips.map((c) => (
                          <span
                            key={c.label}
                            className={`rounded px-1.5 py-0.5 text-[10px] font-medium border ${
                              c.pos
                                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                : 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {c.label}
                          </span>
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-xs font-semibold flex items-center gap-1.5">
                    <Rocket className="h-3.5 w-3.5 text-primary" />
                    Hệ sinh thái Công ty Kỳ lân ({unicornCompanies.length} doanh nghiệp)
                  </CardTitle>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    <CodexText text="[[cong_ty_ky_lan|Kỳ lân]] (≥1 tỷ USD) và [[sieu_ky_lan|Siêu Kỳ lân]] (≥10 tỷ USD) đóng góp thuế, GDP, Công nghệ lõi, Quyền lực mềm và giữ chân nhân tài." />
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 text-[10px]">
                  <Badge variant="outline">Thuế +{formatBillion(unicornImpact.taxBonus)}/Q</Badge>
                  <Badge variant="outline">GDP +{unicornImpact.gdpGrowthBonus.toFixed(2)}%</Badge>
                  <Badge variant="outline">Core Tech +{unicornImpact.coreTechBonus.toFixed(1)}/Q</Badge>
                  {unicornImpact.diplomacyDelta > 0 && (
                    <Badge variant="success">Quốc tế +{unicornImpact.diplomacyDelta.toFixed(1)}/Q</Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {unicornCompanies.length === 0 ? (
                <div className="rounded border border-dashed p-4 text-center text-xs text-muted-foreground">
                  Chưa có Công ty Kỳ lân nào. Hãy tăng ngân sách R&amp;D và giảm quan liêu để ươm mầm Kỳ lân đầu tiên.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {unicornCompanies.map((company) => {
                    const contrib = getCompanyContribution(company);
                    const subCost = getSubsidizeCost(company);
                    const taxGain = getWindfallTaxGain(company);
                    const canSplit = company.valuation >= 2.0 || company.tier !== 'startup';

                    return (
                      <div key={company.id} className="rounded-md border bg-card/70 p-3 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold">{company.name}</div>
                            <div className="text-[10px] text-muted-foreground">
                              Lĩnh vực: {UNICORN_SECTOR_LABELS[company.sector]}
                            </div>
                          </div>
                          <Badge
                            variant={
                              company.tier === 'decacorn'
                                ? 'warning'
                                : company.tier === 'unicorn'
                                  ? 'success'
                                  : 'secondary'
                            }
                            className="text-[10px] shrink-0"
                          >
                            {UNICORN_TIER_LABELS[company.tier]}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-x-2 gap-y-1 rounded bg-muted/40 p-2 text-[11px]">
                          <div>
                            Định giá:{' '}
                            <strong className="text-foreground">
                              {company.valuation.toFixed(1)} tỷ USD
                            </strong>
                          </div>
                          <div>
                            Hài lòng:{' '}
                            <strong
                              className={
                                company.satisfaction < 30
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-foreground'
                              }
                            >
                              {Math.round(company.satisfaction)}%
                            </strong>
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            Thuế +{formatBillion(contrib.taxPerQuarter)}/Q
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            Core Tech +{contrib.coreTechPerQuarter.toFixed(1)}/Q • GDP +
                            {contrib.gdpBonus.toFixed(2)}%
                          </div>
                        </div>

                        {company.satisfaction < 30 && (
                          <div className="text-[10px] font-medium text-rose-600 dark:text-rose-400">
                            Cảnh báo: Hài lòng thấp — nguy cơ dời trụ sở ra nước ngoài!
                          </div>
                        )}

                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 flex-1 text-[10px] px-2"
                            title={`Chi ${formatBillion(subCost)} từ Ngân khố để tăng định giá, Core Tech và giữ chân Kỳ lân`}
                            onClick={() => {
                              const res = interactUnicorn(company.id, 'subsidize');
                              if (!res.ok) {
                                toast.error(res.error ?? 'Không thể trợ vốn.');
                                return;
                              }
                              const { sfxEnabled, sfxVolume } = useUiStore.getState();
                              if (sfxEnabled) playCoinTick(sfxVolume);
                              toast.success(res.message);
                            }}
                          >
                            Trợ vốn R&amp;D (-{formatBillion(subCost)})
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 flex-1 text-[10px] px-2"
                            title={`Thu ngay +${formatBillion(taxGain)} vào Ngân khố, giảm 18 điểm hài lòng Kỳ lân và có thể làm doanh nghiệp dời trụ sở ra nước ngoài.`}
                            onClick={() => {
                              const res = interactUnicorn(company.id, 'windfallTax');
                              if (!res.ok) {
                                toast.error(res.error ?? 'Không thể đánh thuế.');
                                return;
                              }
                              toast.info(res.message);
                            }}
                          >
                            Thuế Siêu lợi nhuận (+{formatBillion(taxGain)})
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 flex-1 text-[10px] px-2"
                            disabled={!canSplit}
                            title="Giảm Gini (-2,5) và quyền lực Tài phiệt (-5), nhưng giảm 35% định giá Kỳ lân"
                            onClick={() => {
                              const res = interactUnicorn(company.id, 'antitrustSplit');
                              if (!res.ok) {
                                toast.error(res.error ?? 'Không thể chia tách.');
                                return;
                              }
                              toast.warning(res.message);
                            }}
                          >
                            Chống độc quyền
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="min-w-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Tiến trình FDI & Công nghệ lõi</CardTitle>
            </CardHeader>
              <CardContent className="min-w-0">
              <div className="h-[190px]"><ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="turn" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} width={40} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="fdiStock" name="Vốn FDI (tỷ)" stroke="#0284c7" fill="#0284c7" fillOpacity={0.18} />
                  <Area type="monotone" dataKey="coreTech" name="Công nghệ lõi" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.22} />
                </AreaChart>
              </ResponsiveContainer></div>
              <SmartTakeaway turns={chartData.length}>
                {ind.coreTech >= 75
                  ? 'Đã đạt ngưỡng 75 điểm Công nghệ lõi, kích hoạt Lá chắn Silicon.'
                  : `Cần thêm ${(75 - ind.coreTech).toFixed(1)} điểm Công nghệ lõi để mở Lá chắn Silicon.`}
              </SmartTakeaway>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Đòn bẩy Công nghiệp & Cạnh tranh</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex items-center justify-between gap-2 rounded border p-2.5">
                <div>
                  <div className="font-semibold">Ép FDI chuyển giao công nghệ</div>
                  <div className="text-[11px] text-muted-foreground">
                    Tăng tốc tích lũy Core Tech nhưng giảm sức hút FDI ngắn hạn.
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={ind.techTransfer === 1 ? 'default' : 'outline'}
                  onClick={() => setTechTransfer(ind.techTransfer === 1 ? 0 : 1)}
                >
                  {ind.techTransfer === 1 ? 'Đang bật' : 'Đang tắt'}
                </Button>
              </div>

              <div className="space-y-1.5 rounded border p-2.5">
                <div className="flex justify-between">
                  <span className="font-semibold">Siết Chống độc quyền (Antitrust)</span>
                  <span className="font-semibold">{Math.round(ind.antitrust * 100)}%</span>
                </div>
                <Slider
                  value={[ind.antitrust * 100]}
                  min={0}
                  max={100}
                  step={5}
                  onValueChange={([v]) => setAntitrust(v / 100)}
                />
                <Tradeoff up="siết chống độc quyền, giảm tập trung thị trường và bất bình đẳng" down="nới lỏng, giúp Kỳ lân phát triển nhanh nhưng Gini và quyền lực tài phiệt có thể tăng" />
                <div className="text-[11px] text-muted-foreground">
                  &lt; 30% giúp Kỳ lân mọc nhanh nhưng đẩy Gini & Tham nhũng tăng.
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SUB-TAB 3: THÁP DÂN SỐ */}
        <TabsContent value="demographics" className="space-y-4 mt-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <MacroKpiCard label="Giai đoạn Dân số" value={`${Math.round((demo.working / popTotal) * 100)}% lao động`} status={stageMeta.label} variant={stageMeta.variant} threshold="Phụ thuộc cơ cấu tuổi" explanation="Phân loại giai đoạn chuyển dịch nhân khẩu học dựa trên tỷ lệ lao động và người cao tuổi." codexId="demographic_dividend" />
            <MacroKpiCard label="Tổng dân & TFR" value={`${popTotal.toFixed(1)}tr · ${demo.tfr.toFixed(2)}`} status={demo.tfr >= 2.1 ? 'Thay thế' : demo.tfr >= 1.5 ? 'Sinh thấp' : 'Rất thấp'} variant={demo.tfr >= 2.1 ? 'success' : demo.tfr >= 1.5 ? 'warning' : 'destructive'} threshold="Mức thay thế ≥ 2,1 con" explanation="Tổng suất sinh: số con trung bình một phụ nữ sinh trong đời. Mức khoảng 2,1 duy trì quy mô thế hệ; trợ cấp khuyến sinh và dịch vụ chăm sóc trẻ có thể hỗ trợ." codexId="di_san_the_he" />
            <MacroKpiCard label="Tỷ lệ phụ thuộc" value={depRatio.toFixed(2)} status={dependencyStatus[0]} variant={dependencyStatus[1] as any} threshold="Tốt < 0,60; cao ≥ 0,80" explanation="Tỷ lệ trẻ em và người cao tuổi so với dân số trong độ tuổi lao động. Tỷ lệ cao gây áp lực lên ngân sách, hưu trí và y tế." codexId="demographic_dividend" />
            <MacroKpiCard label="Chất lượng nhân lực" value={`${demo.eduQuality.toFixed(0)}/100`} status={demo.eduQuality >= 70 ? 'Cao' : demo.eduQuality >= 45 ? 'Trung bình' : 'Thấp'} variant={demo.eduQuality >= 70 ? 'success' : demo.eduQuality >= 45 ? 'warning' : 'destructive'} threshold="Tăng qua ngân sách Giáo dục" explanation="Trình độ học vấn và kỹ năng của lực lượng lao động, tác động trực tiếp đến năng suất và Công nghệ lõi." codexId="core_tech" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <Card>
              <CardHeader className="pb-2"><div className="flex items-center justify-between gap-2"><CardTitle className="text-xs font-semibold">Chỉ số Giá nhà / Thu nhập</CardTitle><KpiInfo label="Chỉ số Giá nhà / Thu nhập" text="Tỷ số giá nhà trung vị trên thu nhập hộ gia đình hằng năm trung vị. Theo chuẩn quốc tế, ≤3,0 được xem là dễ chi trả; 3,1–4,0 tương đối đắt; 4,1–5,0 nghiêm trọng; 5,1–8,9 nặng; ≥9,0 cực kỳ không thể chi trả." codexId="housing_affordability" /></div></CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-baseline gap-2"><span className="text-2xl font-bold">{medianMultiple.toFixed(1)}×</span><Badge variant={medianMultiple <= 3 ? 'success' : medianMultiple <= 4 ? 'warning' : 'destructive'}>{medianMultiple <= 3 ? 'Dễ chi trả' : medianMultiple <= 4 ? 'Tương đối đắt' : medianMultiple <= 5 ? 'Nghiêm trọng' : medianMultiple < 9 ? 'Nặng' : 'Cực kỳ không thể chi trả'}</Badge></div>
                <p className="text-[10px] leading-snug text-muted-foreground">Chuẩn Demographia: giá nhà trung vị ÷ thu nhập hộ gia đình trung vị năm. Chỉ số càng cao, gánh nặng mua nhà càng lớn.</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {housingPolicies.map((option) => <button key={option.id} type="button" aria-pressed={(demo.housingPolicy ?? 'market') === option.id} onClick={() => setHousingPolicy(option.id)} className={`rounded border p-2 text-left transition ${(demo.housingPolicy ?? 'market') === option.id ? 'border-primary bg-primary/10' : 'hover:bg-muted/50'}`}><div className="text-[11px] font-semibold">{option.label}</div><p className="mt-1 text-[10px] leading-snug text-muted-foreground">{option.desc}</p></button>)}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-xs font-semibold">Mô hình An sinh &amp; Quỹ Hưu trí Hiện hành</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <div className={`rounded border p-2 ${paygBalance >= 0 ? 'border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400' : 'border-rose-600/30 bg-rose-600/10 text-rose-700 dark:text-rose-400'}`}><div className="text-[10px] font-medium">Cán cân Quỹ Hưu trí Hiện hành / quý</div><div className="text-lg font-bold">{paygBalance >= 0 ? '+' : ''}{formatBillion(paygBalance)}</div><div className="text-[10px]">{paygBalance >= 0 ? 'Thặng dư: nguồn đóng góp hiện vượt chi trả' : 'Thâm hụt: cần điều chỉnh đóng góp, quyền lợi hoặc ngân sách'}</div></div>
                <div className="grid grid-cols-2 gap-1.5">
                  {welfareModels.map((option) => <button key={option.id} type="button" aria-pressed={(demo.welfareModel ?? 'continental') === option.id} onClick={() => setWelfareModel(option.id)} className={`rounded border p-2 text-left transition ${(demo.welfareModel ?? 'continental') === option.id ? 'border-primary bg-primary/10' : 'hover:bg-muted/50'}`}><div className="text-[11px] font-semibold">{option.label}</div><p className="mt-1 text-[10px] leading-snug text-muted-foreground">{option.desc}</p></button>)}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="min-w-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Biến động 3 Nhóm tuổi (Triệu người)</CardTitle>
            </CardHeader>
            <CardContent className="min-w-0">
              <div className="h-[190px]"><ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="turn" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} width={36} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" stackId="pop" dataKey="young" name="Trẻ (0–17)" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.5} />
                  <Area type="monotone" stackId="pop" dataKey="working" name="Lao động (18–64)" stroke="#22c55e" fill="#22c55e" fillOpacity={0.5} />
                  <Area type="monotone" stackId="pop" dataKey="elderly" name="Cao tuổi (65+)" stroke="#f97316" fill="#f97316" fillOpacity={0.5} />
                </AreaChart>
              </ResponsiveContainer></div>
              <SmartTakeaway turns={chartData.length}>
                {depRatio < 0.6
                  ? `Tỷ lệ phụ thuộc ${depRatio.toFixed(2)} đang ở giai đoạn Dân số vàng thuận lợi.`
                  : `Tỷ lệ phụ thuộc ${depRatio.toFixed(2)} tăng cao, cần cân đối hưu trí và khuyến sinh.`}
              </SmartTakeaway>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Chính sách Hưu trí & Nhập cư</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span>Tuổi nghỉ hưu quy định</span>
                  <span className="font-semibold">{demo.retireAge} tuổi</span>
                </div>
                <Slider
                  value={[demo.retireAge]}
                  min={60}
                  max={68}
                  step={1}
                  onValueChange={([v]) => setRetireAge(v)}
                />
                <Tradeoff up="tăng tuổi nghỉ hưu, giảm áp lực quỹ hưu trí và giữ lao động lâu hơn" down="giảm tuổi nghỉ hưu, tạo thêm thời gian nghỉ nhưng tăng áp lực quỹ và giảm cung lao động" />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span>Chính sách Nhập cư</span>
                  <span className="font-semibold">
                    {demo.immigrationPolicy > 0.3
                      ? 'Mở cửa'
                      : demo.immigrationPolicy < -0.3
                        ? 'Hạn chế'
                        : 'Trung lập'}{' '}
                    ({demo.immigrationPolicy.toFixed(1)})
                  </span>
                </div>
                <Slider
                  value={[demo.immigrationPolicy * 10]}
                  min={-10}
                  max={10}
                  step={1}
                  onValueChange={([v]) => setImmigrationPolicy(v / 10)}
                />
                <Tradeoff up="mở cửa, bổ sung lao động và kỹ năng nhưng tăng áp lực nhà ở, dịch vụ công" down="hạn chế nhập cư, giảm áp lực hòa nhập nhưng thiếu hụt lao động và kỹ năng" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SUB-TAB 4: TÀI NGUYÊN & KHÍ HẬU */}
        <TabsContent value="resources" className="space-y-4 mt-3">
          <div className="flex flex-wrap gap-1.5">
            {dutchDiseaseWarning && (
              <Badge variant="destructive" className="gap-1">
                <Flame className="h-3 w-3" />
                Cảnh báo Bệnh Hà Lan (Xuất khẩu TN &gt; 15% GDP)
              </Badge>
            )}
            {cbamWarning && (
              <Badge variant="warning" className="gap-1">
                Chịu Thuế các-bon biên giới (Xanh &lt; 30% &amp; có FTA)
              </Badge>
            )}
            {rc.energySupply < rc.energyDemand && (
              <Badge variant="destructive" className="gap-1">
                <Zap className="h-3 w-3" />
                Thiếu điện ({rc.energySupply.toFixed(0)}/{rc.energyDemand.toFixed(0)})
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <MacroKpiCard label="Trữ lượng tài nguyên" value={`${rc.resStock.toFixed(1)} / 100`} status={rc.resStock > 60 ? 'Dồi dào' : rc.resStock > 25 ? 'Suy giảm' : 'Khan hiếm'} variant={rc.resStock > 60 ? 'success' : rc.resStock > 25 ? 'warning' : 'destructive'} threshold="Khai thác >70% làm cạn nhanh" explanation="Nguồn tài nguyên hữu hạn tạo thu xuất khẩu nhưng khai thác quá mạnh làm giảm dự trữ và có thể gây Bệnh Hà Lan." codexId="loi_nguyen_tai_nguyen" />
            <MacroKpiCard label="Năng lượng xanh" value={`${rc.greenRatio.toFixed(1)}%`} status={rc.greenRatio >= 30 ? 'Đạt chuẩn Xanh' : 'Nguy cơ thuế các-bon'} variant={rc.greenRatio >= 30 ? 'success' : 'warning'} threshold="Cần ≥30% né thuế các-bon" explanation="Tỷ lệ năng lượng sạch trong cơ cấu cung ứng. Tăng tỷ lệ giúp giảm phát thải và nguy cơ thuế các-bon biên giới." codexId="cbam" />
            <MacroKpiCard label="Rủi ro khí hậu" value={`${rc.climateRisk.toFixed(1)} / 100`} status={rc.climateRisk < 25 ? 'An toàn' : rc.climateRisk < 50 ? 'Cảnh báo' : 'Nguy hiểm'} variant={rc.climateRisk < 25 ? 'success' : rc.climateRisk < 50 ? 'warning' : 'destructive'} threshold=">50 cần thích ứng khẩn cấp" explanation="Mức độ dễ tổn thương của nền kinh tế trước thiên tai và biến đổi khí hậu." codexId="cbam" />
          </div>

          <Card className="border-emerald-600/30 bg-emerald-600/5">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-3">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <span>Quỹ Tài sản Quốc gia</span>
                  <KpiInfo label="Quỹ Tài sản Quốc gia" text="Quỹ cách ly một phần thu tài nguyên để đầu tư dài hạn. Quy tắc rút giới hạn chi tiêu ngân sách ở mức xấp xỉ 3% giá trị quỹ mỗi năm." codexId="quy_tai_san_quoc_gia" />
                  <Badge variant={rc.swfActive ? 'success' : 'secondary'} className="text-[9px]">{rc.swfActive ? 'Đang hoạt động' : 'Chưa thành lập'}</Badge>
                  {rc.swfRuleBroken && <Badge variant="destructive" className="text-[9px]">Đã phá quy tắc</Badge>}
                </div>
                <p className="text-[10px] leading-snug text-muted-foreground">
                  {rc.swfActive
                    ? `Số dư ${formatBillion(rc.swfBalance ?? 0)} • 60% thu khai thác vào quỹ • sinh lời 1,2%/Quý • rót 0,75%/Quý về ngân sách.`
                    : 'Quỹ Tài sản Quốc gia cách ly nguồn thu tài nguyên, giảm 70% Bệnh Hà Lan và dành tài sản cho các thế hệ sau.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {!rc.swfActive ? (
                  <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => {
                    const result = activateSovereignWealthFund();
                    if (!result.ok) toast.error(result.error);
                    else toast.success('Đã thành lập Quỹ Tài sản Quốc gia.');
                  }}>Thành lập quỹ (-8 Vốn Chính trị)</Button>
                ) : (
                  <Button size="sm" variant="destructive" className="h-7 text-[10px]" disabled={(rc.swfBalance ?? 0) <= 0 || game.resources.treasury > game.economy.annualRevenueBaseline * 0.05} title="Chỉ khả dụng khi ngân sách gần cạn; làm giảm Pháp quyền, Quốc tế và tăng lạm phát." onClick={() => {
                    const result = emergencySovereignWealthWithdrawal();
                    if (!result.ok) toast.error(result.error);
                    else toast.warning('Đã rút khẩn cấp 25% quỹ; quy tắc tài khóa bị phá vỡ.');
                  }}>Phá quy tắc rút khẩn cấp (+25% quỹ)</Button>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="min-w-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Cung – Cầu Năng lượng & Rủi ro Khí hậu</CardTitle>
            </CardHeader>
            <CardContent className="min-w-0">
              <div className="h-[190px]"><ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="turn" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} width={40} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fontSize: 9 }} width={28} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <ReferenceLine yAxisId="right" y={30} stroke="#f59e0b" strokeDasharray="4 3" label={{ value: 'CBAM 30%', fontSize: 9, position: 'insideTopRight' }} />
                  <Bar dataKey="energySupply" name="Cung năng lượng" fill="#10b981" radius={[3, 3, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="energyDemand" name="Cầu năng lượng" fill="#6366f1" radius={[3, 3, 0, 0]} maxBarSize={40} />
                  <Line yAxisId="right" type="monotone" dataKey="climateRisk" name="Rủi ro khí hậu" stroke="#dc2626" strokeWidth={2} dot={false} />
                  <Line yAxisId="right" type="monotone" dataKey="greenRatio" name="Năng lượng xanh %" stroke="#16a34a" strokeWidth={2} dot={false} />
                  </ComposedChart>
              </ResponsiveContainer></div>
              <SmartTakeaway turns={chartData.length}>
                {rc.greenRatio >= 30
                  ? 'Tỷ lệ năng lượng xanh đã đạt ngưỡng ≥30% để né thuế carbon CBAM.'
                  : `Năng lượng xanh mới đạt ${rc.greenRatio.toFixed(1)}%, cần ≥30% để tránh rủi ro CBAM.`}
              </SmartTakeaway>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Cơ cấu Năng lượng & Khai thác Tài nguyên</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {ENERGY_MIX_OPTIONS.map((opt) => {
                  const active = rc.energyMix === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setEnergyMix(opt.id)}
                      className={`text-left rounded border p-2.5 transition ${
                        active
                          ? 'border-primary bg-primary/10'
                          : 'hover:bg-muted/50'
                      }`}
                    >
                      <div className="font-semibold flex items-center justify-between">
                        <span>{opt.label}</span>
                        {opt.id === 'nuclear' && rc.nuclearBuildTurnsLeft > 0 && (
                          <Badge variant="warning" className="text-[10px]">
                            Còn {rc.nuclearBuildTurnsLeft}Q
                          </Badge>
                        )}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-1">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <span>Tốc độ khai thác tài nguyên xuất khẩu</span>
                    <span className={`font-semibold ${rc.resExploit > 0.7 ? sliderWarningClass : ''}`}>{Math.round(rc.resExploit * 100)}%{rc.resExploit > 0.7 ? ' · Khai thác cao' : ''}</span>
                  </div>
                  <Slider
                    value={[rc.resExploit * 100]}
                    min={0}
                    max={100}
                    step={5}
                    onValueChange={([v]) => setResExploit(v / 100)}
                  />
                  <Tradeoff up="tăng khai thác, tăng thu và ngoại tệ ngắn hạn nhưng cạn trữ lượng, tăng nguy cơ Bệnh Hà Lan" down="bảo toàn trữ lượng, giảm nguy cơ Bệnh Hà Lan nhưng hụt nguồn thu trước mắt" warning={rc.resExploit > 0.7 ? 'Khai thác cao làm cạn tài nguyên nhanh' : undefined} />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <span>Tỷ lệ nhập khẩu năng lượng</span>
                    <span className="font-semibold">{Math.round(rc.energyImport * 100)}%</span>
                  </div>
                  <Slider
                    value={[rc.energyImport * 100]}
                    min={0}
                    max={100}
                    step={5}
                    onValueChange={([v]) => setEnergyImport(v / 100)}
                  />
                  <Tradeoff up="tăng nhập khẩu, bù thiếu hụt điện nhanh nhưng phụ thuộc bên ngoài" down="giảm phụ thuộc nhập khẩu nhưng có thể thiếu cung năng lượng" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
