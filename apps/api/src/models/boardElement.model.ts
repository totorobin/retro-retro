import { Schema, model, type InferSchemaType } from 'mongoose';

/**
 * Collection unique des éléments de board (ADR-0010 : schéma flexible).
 * Les champs spécifiques à chaque `type` sont optionnels ; le mapper ne renvoie que ceux pertinents.
 */
const reactionSchema = new Schema(
  {
    emoji: { type: String, required: true },
    userIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { _id: false, versionKey: false },
);

const boardElementSchema = new Schema(
  {
    boardId: { type: Schema.Types.ObjectId, ref: 'Board', required: true, index: true },
    type: { type: String, enum: ['SHAPE', 'POSTIT', 'IMAGE', 'TEXT', 'STAMP'], required: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    // SHAPE
    shapeType: { type: String, enum: ['rectangle', 'circle', 'polygon'] },
    width: { type: Number },
    height: { type: Number },
    radiusX: { type: Number },
    radiusY: { type: Number },
    points: { type: [Number], default: undefined },
    fillColor: { type: String },
    fillOpacity: { type: Number },
    strokeColor: { type: String, default: null },
    strokeWidth: { type: Number },
    postitDefaultColor: { type: String },
    // POSTIT
    text: { type: String },
    isTextVisible: { type: Boolean },
    color: { type: String },
    lockedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reactions: { type: [reactionSchema], default: undefined },
    // IMAGE
    imageUrl: { type: String },
    // TEXT
    content: { type: String },
    fontSize: { type: Number },
    fontColor: { type: String },
    // STAMP
    stampType: { type: String, enum: ['avatar', 'emoji', 'symbol'] },
    value: { type: String },
    size: { type: Number },
  },
  { timestamps: true, versionKey: false },
);

export type BoardElementDoc = InferSchemaType<typeof boardElementSchema>;
export const BoardElementModel = model('BoardElement', boardElementSchema);
