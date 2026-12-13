import { useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  Factory,
  Flame,
  Leaf,
  LineChart as LineChartIcon,
  ShieldCheck,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DemographicStage, EnergyMixId } from '@/types';
import { ensurePhase6State } from '@/engine/economy/phase6Defaults';
import { useGameStore } from '@/store/useGameStore';
import { formatBillion } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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

export function MacroHub() {
  const rawGame = useGameStore((s) => s.game);
  const setInterestRate = useGameStore((s) => s.setInterestRate);
  const setExchangeRate = useGameStore((s) => s.setExchangeRate);
  const setProgramSpending = useGameStore((s) => s.setProgramSpending);
  const setTechTransfer = useGameStore((s) => s.setTechTransfer);
  const setAntitrust = useGameStore((s) => s.setAntitrust);
  const setRetireAge = useGameStore((s) => s.setRetireAge);
  const setImmigrationPolicy = useGameStore((s) => s.setImmigrationPolicy);
  const setResExploit = useGameStore((s) => s.setResExploit);
  const setEnergyMix = useGameStore((s) => s.setEnergyMix);
  const setEnergyImport = useGameStore((s) => s.setEnergyImport);

  const [subTab, setSubTab] = useState<'macro' | 'industrial' | 'demographics' | 'resources'>('macro');

  if (!rawGame) return null;

  const game = ensurePhase6State(rawGame);
  const levers = game.macroLevers!;
  const ind = game.industrial!;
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
    climateRisk: Number((h.climateRisk ?? rc.climateRisk).toFixed(1)),
  }));

  const stageMeta = STAGE_LABEL[demo.stage];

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
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
          <TabsTrigger value="macro" className="gap-1.5 py-1.5 text-xs">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Vĩ mô & Tiền tệ</span>
          </TabsTrigger>
          <TabsTrigger value="industrial" className="gap-1.5 py-1.5 text-xs">
            <Factory className="h-3.5 w-3.5" />
            <span>Công nghiệp & CN</span>
          </TabsTrigger>
          <TabsTrigger value="demographics" className="gap-1.5 py-1.5 text-xs">
            <Users className="h-3.5 w-3.5" />
            <span>Tháp Dân số</span>
          </TabsTrigger>
          <TabsTrigger value="resources" className="gap-1.5 py-1.5 text-xs">
            <Leaf className="h-3.5 w-3.5" />
            <span>Tài nguyên & KH</span>
          </TabsTrigger>
        </TabsList>

        {/* SUB-TAB 1: VĨ MÔ & TIỀN TỆ */}
        <TabsContent value="macro" className="space-y-4 mt-3">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <Card>
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground">GDP Danh nghĩa</div>
                <div className="text-sm font-bold">{formatBillion(game.macro.gdp)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground">GDP PPP</div>
                <div className="text-sm font-bold">{formatBillion(gdpPpp)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground">Lạm phát (CPI)</div>
                <div className="text-sm font-bold">{game.macro.inflation.toFixed(1)}%</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground">Thất nghiệp</div>
                <div className="text-sm font-bold">{(unemployment * 100).toFixed(1)}%</div>
              </CardContent>
            </Card>
            <Card className="col-span-2 sm:col-span-1">
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground">Hệ số Gini</div>
                <div className={`text-sm font-bold ${gini > 50 ? 'text-rose-600' : ''}`}>
                  {gini.toFixed(1)}/100
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <Card className="min-w-0">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold">GDP Danh nghĩa vs. GDP PPP</CardTitle>
              </CardHeader>
              <CardContent className="h-[220px] min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="turn" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} width={44} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line type="monotone" dataKey="gdp" name="GDP Danh nghĩa" stroke="#2563eb" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="gdpPpp" name="GDP PPP" stroke="#16a34a" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="min-w-0">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold">Đường cong Phillips: Lạm phát & Thất nghiệp (%)</CardTitle>
              </CardHeader>
              <CardContent className="h-[220px] min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="turn" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} width={36} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="unemployment" name="Thất nghiệp %" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                    <Line type="monotone" dataKey="inflation" name="Lạm phát %" stroke="#dc2626" strokeWidth={2} dot={false} />
                  </ComposedChart>
                </ResponsiveContainer>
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
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span>Tỷ giá hối đoái (E — &lt;1.0 phá giá)</span>
                  <span className="font-semibold">{levers.exchangeRate.toFixed(2)}</span>
                </div>
                <Slider
                  value={[levers.exchangeRate * 100]}
                  min={70}
                  max={130}
                  step={2}
                  onValueChange={([v]) => setExchangeRate(v / 100)}
                />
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
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SUB-TAB 2: CÔNG NGHIỆP & CÔNG NGHỆ */}
        <TabsContent value="industrial" className="space-y-4 mt-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Card>
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground">Vốn FDI tích lũy</div>
                <div className="text-sm font-bold">{formatBillion(ind.fdiStock)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground">Công ty Kỳ lân</div>
                <div className="text-sm font-bold">{ind.unicorns} Kỳ lân</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground flex items-center justify-between">
                  <span>Công nghệ lõi (Core Tech)</span>
                  {ind.siliconShieldActive ? (
                    <Badge variant="success" className="text-[10px]">Lá chắn Silicon</Badge>
                  ) : (
                    <span className="text-[10px]">Mục tiêu ≥ 75</span>
                  )}
                </div>
                <div className="text-sm font-bold flex items-center gap-1.5 mt-0.5">
                  <Cpu className="h-3.5 w-3.5 text-primary" />
                  {ind.coreTech.toFixed(1)} / 100
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="min-w-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Tiến trình FDI & Công nghệ lõi</CardTitle>
            </CardHeader>
            <CardContent className="h-[220px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="turn" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} width={40} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="fdiStock" name="Vốn FDI (tỷ)" stroke="#0284c7" fill="#0284c7" fillOpacity={0.18} />
                  <Area type="monotone" dataKey="coreTech" name="Công nghệ lõi" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.22} />
                </AreaChart>
              </ResponsiveContainer>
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
            <Card>
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground">Giai đoạn Dân số</div>
                <div className="mt-1">
                  <Badge variant={stageMeta.variant}>{stageMeta.label}</Badge>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground">Tổng dân & TFR</div>
                <div className="text-sm font-bold">
                  {popTotal.toFixed(1)}tr · {demo.tfr.toFixed(2)} con
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground">Tỷ lệ phụ thuộc</div>
                <div className="text-sm font-bold">{depRatio.toFixed(2)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground">Chất lượng nhân lực</div>
                <div className="text-sm font-bold">{demo.eduQuality.toFixed(0)}/100</div>
              </CardContent>
            </Card>
          </div>

          <Card className="min-w-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Biến động 3 Nhóm tuổi (Triệu người)</CardTitle>
            </CardHeader>
            <CardContent className="h-[220px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="turn" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} width={36} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" stackId="pop" dataKey="young" name="Trẻ (0–17)" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.5} />
                  <Area type="monotone" stackId="pop" dataKey="working" name="Lao động (18–64)" stroke="#22c55e" fill="#22c55e" fillOpacity={0.5} />
                  <Area type="monotone" stackId="pop" dataKey="elderly" name="Cao tuổi (65+)" stroke="#f97316" fill="#f97316" fillOpacity={0.5} />
                </AreaChart>
              </ResponsiveContainer>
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
                Chịu thuế Carbon CBAM (Xanh &lt; 30% & có FTA)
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
            <Card>
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground">Trữ lượng Tài nguyên</div>
                <div className="text-sm font-bold">{rc.resStock.toFixed(1)} / 100</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground">Năng lượng Xanh</div>
                <div className="text-sm font-bold">{rc.greenRatio.toFixed(1)}%</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <div className="text-[11px] text-muted-foreground">Rủi ro Khí hậu</div>
                <div className={`text-sm font-bold ${rc.climateRisk > 40 ? 'text-rose-600' : ''}`}>
                  {rc.climateRisk.toFixed(1)} / 100
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="min-w-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Cung – Cầu Năng lượng & Rủi ro Khí hậu</CardTitle>
            </CardHeader>
            <CardContent className="h-[220px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="turn" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} width={40} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="energySupply" name="Cung Năng lượng" fill="#10b981" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="energyDemand" name="Cầu Năng lượng" fill="#6366f1" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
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
                    <span className="font-semibold">{Math.round(rc.resExploit * 100)}%</span>
                  </div>
                  <Slider
                    value={[rc.resExploit * 100]}
                    min={0}
                    max={100}
                    step={5}
                    onValueChange={([v]) => setResExploit(v / 100)}
                  />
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
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
