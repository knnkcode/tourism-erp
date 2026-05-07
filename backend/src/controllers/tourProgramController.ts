import { Request, Response } from 'express';
import { mockTourPrograms, saveTourPrograms, TourProgram } from '../data/mockData';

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
  res.json({ success: true, data: newProgram });
};

export const update = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const index = mockTourPrograms.findIndex((p: TourProgram) => p.id === id);
  if (index === -1) {
    res.status(404).json({ success: false, message: 'Tur programı bulunamadı' });
    return;
  }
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
  res.json({ success: true, data: mockTourPrograms[index] });
};

export const remove = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const index = mockTourPrograms.findIndex((p: TourProgram) => p.id === id);
  if (index === -1) {
    res.status(404).json({ success: false, message: 'Tur programı bulunamadı' });
    return;
  }
  mockTourPrograms.splice(index, 1);
  saveTourPrograms();
  res.json({ success: true });
};
