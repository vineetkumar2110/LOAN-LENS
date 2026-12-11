import mongoose from 'mongoose';

// One saved calculation. We store the *inputs* (clean numbers) and a small summary.
// Full results can always be recomputed from the inputs because the engine is deterministic.
const savedScenarioSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    type: { type: String, required: true, enum: ['emi', 'compare', 'prepayment'] },
    inputs: { type: mongoose.Schema.Types.Mixed, required: true },
    summary: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

savedScenarioSchema.index({ user: 1, createdAt: -1 }); // fast "my scenarios, newest first"

export default mongoose.model('SavedScenario', savedScenarioSchema);
