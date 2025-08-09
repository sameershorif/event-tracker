import { Schema, model, InferSchemaType } from 'mongoose';

const UserSchema = new Schema(
    {
        name: { type: String, required: true, minlength: 1, maxlength: 100 },
        email: { type: String, required: true, unique: true, lowercase: true },
        passwordHash: { type: String, required: true }
    },
    { timestamps: true }
);

UserSchema.index({ email: 1 }, { unique: true });

export type UserDoc = InferSchemaType<typeof UserSchema>;
export const User = model<UserDoc>('User', UserSchema);
