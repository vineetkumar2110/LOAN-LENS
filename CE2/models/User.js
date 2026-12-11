import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    // `unique` creates a database index so two accounts can't share an email.
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Only a bcrypt hash is stored, never the password. `select: false` hides it from queries by default.
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true }, // adds createdAt / updatedAt automatically
);

export default mongoose.model('User', userSchema);
