import { z } from 'zod';

export const CodexEntrySchema = z.object({
  id: z.string().min(1),
  term: z.string().min(1),
  short: z.string().min(1),
  source: z.string().min(1),
  category: z.enum(['quocTe', 'hienPhap', 'chinhTri', 'kinhTe', 'hanhChinh']),
});

export const CodexListSchema = z.array(CodexEntrySchema).min(25);
