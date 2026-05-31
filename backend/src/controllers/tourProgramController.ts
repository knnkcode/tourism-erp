import { Request, Response } from 'express';
import { mockTourPrograms, saveTourPrograms, TourProgram } from '../data/mockData';
import { logActivity } from '../data/activityLog';

export const getAll = (req: Request, res: Response): void => {
  res.json(mockTourPrograms);
};

export const getById = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const program = mockTourPrograms.find((p: TourProgram) => p.id === id);
  if (!program) {
    res.status(404).json({ success: false, message: 'Tur programı bulunamadı' });
    return;
  }
  res.json(program);
};

export const add = (req: Request, res: Response): void => {
  const { name, type, defaultSalePrice, defaultCost, description } = req.body;
  const maxId = mockTourPrograms.length > 0 ? Math.max(...mockTourPrograms.map((p: TourProgram) => p.id)) : 0;
  const newProgram: TourProgram = {
    id: maxId + 1,
    name: name || '',
    type: type || 'gunluk',
    defaultSalePrice: Number(defaultSalePrice) || 0,
    defaultCost: Number(defaultCost) || 0,
    description: description || '',
    createdAt: new Date().toISOString()
  };
  mockTourPrograms.push(newProgram);
  saveTourPrograms();
  logActivity(req, 'create', 'tourProgram', newProgram.id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${newProgram.name} programı eklendi`, { created: { name: newProgram.name, type: newProgram.type } });
  res.json({ success: true, data: newProgram });
};

export const update = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const index = mockTourPrograms.findIndex((p: TourProgram) => p.id === id);
  if (index === -1) {
    res.status(404).json({ success: false, message: 'Tur programı bulunamadı' });
    return;
  }
  const oldState = {
    name: mockTourPrograms[index].name,
    type: mockTourPrograms[index].type,
    defaultSalePrice: mockTourPrograms[index].defaultSalePrice,
    defaultCost: mockTourPrograms[index].defaultCost,
    description: mockTourPrograms[index].description
  };
  const { name, type, defaultSalePrice, defaultCost, description } = req.body;
  mockTourPrograms[index] = {
    ...mockTourPrograms[index],
    name: name !== undefined ? name : mockTourPrograms[index].name,
    type: type !== undefined ? type : mockTourPrograms[index].type,
    defaultSalePrice: Number(defaultSalePrice) || mockTourPrograms[index].defaultSalePrice,
    defaultCost: Number(defaultCost) || mockTourPrograms[index].defaultCost,
    description: description !== undefined ? description : mockTourPrograms[index].description
  };
  saveTourPrograms();
  const updated = mockTourPrograms[index];
  const changes: Record<string, { from: any; to: any }> = {};
  if (updated.name !== oldState.name) changes.name = { from: oldState.name, to: updated.name };
  if (updated.type !== oldState.type) changes.type = { from: oldState.type, to: updated.type };
  if (updated.defaultSalePrice !== oldState.defaultSalePrice) changes.defaultSalePrice = { from: oldState.defaultSalePrice, to: updated.defaultSalePrice };
  if (updated.defaultCost !== oldState.defaultCost) changes.defaultCost = { from: oldState.defaultCost, to: updated.defaultCost };
  if (updated.description !== oldState.description) changes.description = { from: oldState.description, to: updated.description };
  logActivity(req, 'update', 'tourProgram', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${updated.name} programı güncellendi`, { changes });
  res.json({ success: true, data: mockTourPrograms[index] });
};

export const remove = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const index = mockTourPrograms.findIndex((p: TourProgram) => p.id === id);
  if (index === -1) {
    res.status(404).json({ success: false, message: 'Tur programı bulunamadı' });
    return;
  }
  const deletedProgram = mockTourPrograms[index];
  mockTourPrograms.splice(index, 1);
  saveTourPrograms();
  logActivity(req, 'delete', 'tourProgram', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${deletedProgram.name} programı silindi`, { deleted: { name: deletedProgram.name, type: deletedProgram.type } });
  res.json({ success: true });
};
