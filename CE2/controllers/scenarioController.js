import mongoose from 'mongoose';
import SavedScenario from '../models/SavedScenario.js';
import { scenarioTypes } from '../services/calcService.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const MAX_PER_USER = 100;

const toDto = (s) => ({
  id: s._id,
  name: s.name,
  type: s.type,
  inputs: s.inputs,
  summary: s.summary,
  createdAt: s.createdAt,
  updatedAt: s.updatedAt,
});

export const listScenarios = asyncHandler(async (req, res) => {
  const items = await SavedScenario.find({ user: req.userId }).sort({ createdAt: -1 }).limit(MAX_PER_USER).lean();
  res.json({ scenarios: items.map(toDto) });
});

export const getScenarioById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid id');
  const item = await SavedScenario.findOne({ _id: req.params.id, user: req.userId }).lean();
  if (!item) throw new HttpError(404, 'Scenario not found');
  res.json({ scenario: toDto(item) });
});

export const createScenario = asyncHandler(async (req, res) => {
  const { name, type, inputs } = req.body ?? {};

  const trimmed = typeof name === 'string' ? name.trim() : '';
  if (!trimmed || trimmed.length > 80) throw new HttpError(400, 'Give your scenario a name (up to 80 characters)');

  if (typeof type !== 'string' || !Object.hasOwn(scenarioTypes, type)) throw new HttpError(400, 'Unknown scenario type');

  if ((await SavedScenario.countDocuments({ user: req.userId })) >= MAX_PER_USER) {
    throw new HttpError(400, `You can save up to ${MAX_PER_USER} scenarios. Delete some to save new ones.`);
  }

  const definition = scenarioTypes[type];
  const { inputs: cleanInputs, result } = definition.run(inputs);

  const saved = await SavedScenario.create({
    user: req.userId,
    name: trimmed,
    type,
    inputs: cleanInputs,
    summary: definition.summarize(result),
  });
  res.status(201).json({ scenario: toDto(saved) });
});

export const updateScenario = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid id');

  const existing = await SavedScenario.findOne({ _id: req.params.id, user: req.userId });
  if (!existing) throw new HttpError(404, 'Scenario not found');

  const { name, inputs } = req.body ?? {};
  if (name !== undefined) {
    const trimmed = typeof name === 'string' ? name.trim() : '';
    if (!trimmed || trimmed.length > 80) throw new HttpError(400, 'Give your scenario a name (up to 80 characters)');
    existing.name = trimmed;
  }

  if (inputs !== undefined) {
    const definition = scenarioTypes[existing.type];
    const { inputs: cleanInputs, result } = definition.run(inputs);
    existing.inputs = cleanInputs;
    existing.summary = definition.summarize(result);
  }

  await existing.save();
  res.json({ scenario: toDto(existing) });
});

export const deleteScenario = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid id');
  const removed = await SavedScenario.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!removed) throw new HttpError(404, 'Scenario not found');
  res.json({ ok: true });
});
