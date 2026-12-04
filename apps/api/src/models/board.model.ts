import { Schema, model, type InferSchemaType } from 'mongoose';

const boardSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    squadId: { type: Schema.Types.ObjectId, ref: 'Squad', required: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    mode: { type: String, enum: ['creation', 'presentation'], default: 'creation' },
    thumbnailUrl: { type: String, default: null },
  },
  { timestamps: true, versionKey: false },
);

export type BoardDoc = InferSchemaType<typeof boardSchema>;
export const BoardModel = model('Board', boardSchema);
