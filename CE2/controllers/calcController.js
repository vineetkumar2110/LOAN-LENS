import { runEmi, runCompare, runPrepayment } from '../services/calcService.js';

export function calculateEmi(req, res) {
  res.json(runEmi(req.body));
}

export function compareOffers(req, res) {
  res.json(runCompare(req.body));
}

export function simulateLoanPrepayment(req, res) {
  res.json(runPrepayment(req.body));
}
