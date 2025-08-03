const mongoose = require('mongoose');
const { Schema } = mongoose;

const MemberSchema = new Schema({
  workspaceId: String,
  id: String,
  username: String,
  role: { type: String, enum: ['owner','editor','viewer'] },
  joinedAt: Date,
  expiresAt: { type: Date, default: null }, // Member müddəti
  invitedBy: String, // Kim tərəfindən dəvət edilib
  permissions: {
    canEditSchema: { type: Boolean, default: true },
    canInviteMembers: { type: Boolean, default: false },
    canRemoveMembers: { type: Boolean, default: false },
    canModifyRoles: { type: Boolean, default: false }
  },
  isActive: { type: Boolean, default: true },
  lastActiveAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Member', MemberSchema);

// Add indexes for faster queries
MemberSchema.index({ workspaceId: 1 });
MemberSchema.index({ username: 1 });
MemberSchema.index({ role: 1 });
MemberSchema.index({ expiresAt: 1 });
MemberSchema.index({ isActive: 1 });
MemberSchema.index({ lastActiveAt: 1 });
