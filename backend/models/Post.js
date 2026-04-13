const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    trim: true,
    maxlength: 2000
  },
  images: [{
    type: String
  }],
  video: {
    type: String
  },
  category: {
    type: String,
    required: true,
    enum: ['家常菜', '特色菜', '减脂餐', '甜品', '饮品', '烘焙', '小吃', '其他']
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  ingredients: [{
    type: String,
    trim: true
  }],
  cookingSteps: [{
    stepNumber: Number,
    description: String,
    image: String
  }],
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  shares: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  rejectReason: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for better search performance
PostSchema.index({ title: 'text', description: 'text', tags: 'text' });
PostSchema.index({ category: 1 });
PostSchema.index({ user: 1 });
PostSchema.index({ createdAt: -1 });
PostSchema.index({ likes: -1 });
PostSchema.index({ views: -1 });

module.exports = mongoose.model('Post', PostSchema);