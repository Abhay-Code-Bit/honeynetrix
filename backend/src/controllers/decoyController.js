import { createDecoy, listDecoys } from "../services/decoyService.js";

export async function getAllDecoysController(req, res, next) {
  try {
    const decoys = await listDecoys();
    res.json(decoys);
  } catch (err) {
    next(err);
  }
}

export async function createDecoyController(req, res, next) {
  try {
    const decoy = await createDecoy(req.body || {});
    res.status(201).json(decoy);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "A decoy with that slug already exists" });
    }
    next(err);
  }
}
