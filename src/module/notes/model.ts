import mongoose, { Document, Schema, Types } from 'mongoose';

export interface INote extends Document {
  title: string;
  content: string;
  ownerId: Types.ObjectId;
}

const noteSchema = new Schema<INote>(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

noteSchema.index({ ownerId: 1, _id: -1 });
noteSchema.index({ title: 'text', content: 'text' });

export default mongoose.model<INote>('Note', noteSchema);
