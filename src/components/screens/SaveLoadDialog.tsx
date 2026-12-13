import { useRef, useState } from 'react';
import { Download, FolderOpen, Save, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import {
  deleteSlot,
  exportSaveToJson,
  importSaveFromJson,
  listSaveSlots,
  loadFromSlot,
  MANUAL_SLOTS,
  saveToSlot,
  type SaveSlotId,
} from '@/engine/save/serialize';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function SaveLoadDialog() {
  const game = useGameStore((s) => s.game);
  const loadGameState = useGameStore((s) => s.loadGameState);
  const saveLoadOpen = useUiStore((s) => s.saveLoadOpen);
  const setSaveLoadOpen = useUiStore((s) => s.setSaveLoadOpen);

  const [, setRefreshTick] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const slots = listSaveSlots();

  const refresh = () => setRefreshTick((v) => v + 1);

  const handleSave = (slotId: Exclude<SaveSlotId, 'autosave'>) => {
    if (!game) {
      toast.error('Không có ván chơi đang hoạt động để lưu.');
      return;
    }
    const res = saveToSlot(slotId, game);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    refresh();
    toast.success(`Đã lưu vào ${slotId.toUpperCase()}.`);
  };

  const handleLoad = (slotId: SaveSlotId) => {
    const res = loadFromSlot(slotId);
    if (!res.ok || !res.state) {
      toast.error(res.error ?? 'Không thể tải dữ liệu.');
      return;
    }
    loadGameState(res.state);
    setSaveLoadOpen(false);
    toast.success(`Đã nạp dữ liệu ${res.state.setup.name} (Năm ${res.state.calendar.year}).`);
  };

  const handleDelete = (slotId: Exclude<SaveSlotId, 'autosave'>) => {
    deleteSlot(slotId);
    refresh();
    toast.info(`Đã xóa dữ liệu ${slotId.toUpperCase()}.`);
  };

  const handleExport = () => {
    if (!game) {
      toast.error('Cần đang trong ván chơi để xuất file lưu.');
      return;
    }
    const json = exportSaveToJson(game);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quoc-gia-moi-${game.setup.name.toLowerCase().replace(/\s+/g, '-')}-nam-${game.calendar.year}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Đã xuất file lưu (.json).');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const res = importSaveFromJson(text);
      if (!res.ok || !res.state) {
        toast.error(res.error ?? 'File lưu không hợp lệ.');
        return;
      }
      loadGameState(res.state);
      setSaveLoadOpen(false);
      toast.success(`Đã nhập thành công hồ sơ ${res.state.setup.name}.`);
    } catch {
      toast.error('Không thể đọc file đã chọn.');
    }
  };

  return (
    <Dialog open={saveLoadOpen} onOpenChange={setSaveLoadOpen}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-primary" />
            Quản lý Hồ sơ Lưu & Tải (3 Slot + Autosave)
          </DialogTitle>
          <DialogDescription>
            Lưu trữ nội bộ trên trình duyệt hoặc xuất/nhập tệp .json để sao lưu dài hạn.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-xs">
          {slots.map((slot) => {
            const isManual = MANUAL_SLOTS.includes(slot.slotId as Exclude<SaveSlotId, 'autosave'>);
            return (
              <div
                key={slot.slotId}
                className="rounded-lg border bg-card p-3 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{slot.label}</span>
                    {slot.exists ? (
                      <Badge variant={slot.gameMode === 'newborn' ? 'warning' : 'secondary'}>
                        {slot.gameMode === 'newborn' ? 'Quốc gia mới nổi' : 'Tiêu chuẩn'}
                      </Badge>
                    ) : (
                      <Badge variant="outline">Trống</Badge>
                    )}
                  </div>
                  {slot.exists ? (
                    <div className="text-[11px] text-muted-foreground">
                      <strong>{slot.nationName}</strong> • Năm {slot.year}, Quý {slot.quarter} (Lượt {slot.turn})
                    </div>
                  ) : (
                    <div className="text-[11px] text-muted-foreground">Chưa có dữ liệu lưu trữ.</div>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {isManual && game && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 gap-1 text-[11px]"
                      onClick={() => handleSave(slot.slotId as Exclude<SaveSlotId, 'autosave'>)}
                    >
                      <Save className="h-3 w-3" />
                      Lưu
                    </Button>
                  )}
                  {slot.exists && (
                    <Button
                      size="sm"
                      className="h-7 text-[11px]"
                      onClick={() => handleLoad(slot.slotId)}
                    >
                      Tải
                    </Button>
                  )}
                  {isManual && slot.exists && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 w-7 p-0 text-destructive"
                      onClick={() => handleDelete(slot.slotId as Exclude<SaveSlotId, 'autosave'>)}
                      title="Xóa slot"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t">
            <Button size="sm" variant="outline" className="gap-1.5" onClick={handleExport} disabled={!game}>
              <Download className="h-3.5 w-3.5" />
              Xuất file (.json)
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              Nhập file (.json)
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleImportFile}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
