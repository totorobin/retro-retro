import { Schema, model, type InferSchemaType } from 'mongoose';

const squadSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    adminId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    members: [
      {
        _id: false,
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        role: { type: String, enum: ['admin', 'member'], default: 'member' },
        joinedAt: { type: Date, default: () => new Date() },
      },
    ],
  },
  { versionKey: false },
);

export type SquadDoc = InferSchemaType<typeof squadSchema>;
export const SquadModel = model('Squad', squadSchema);
