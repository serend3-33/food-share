const mongoose = require('mongoose');

const RecipeSchema = new mongoose.Schema({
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
  image: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['家常菜', '特色菜', '减脂餐', '甜品', '饮品', '烘焙', '小吃', '节日餐', '其他']
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  ingredients: [{
    name: { type: String, required: true, trim: true },
    quantity: { type: String, required: true, trim: true },
    unit: { type: String, trim: true }
  }],
  cookingSteps: [{
    stepNumber: { type: Number, required: true },
    description: { type: String, required: true, trim: true },
    image: { type: String }
  }],
  cookingTime: {
    type: Number, // in minutes
    required: true
  },
  prepTime: {
    type: Number, // in minutes
    required: true
  },
  servings: {
    type: Number,
    required: true
  },
  nutritionInfo: {
    calories: Number,
    protein: Number, // in grams
    carbs: Number, // in grams
    fat: Number, // in grams
    fiber: Number // in grams
  },
  difficulty: {
    type: String,
    enum: ['简单', '中等', '困难'],
    required: true
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  comments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  }],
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
RecipeSchema.index({ title: 'text', description: 'text', tags: 'text' });
RecipeSchema.index({ category: 1 });
RecipeSchema.index({ user: 1 });
RecipeSchema.index({ createdAt: -1 });
RecipeSchema.index({ likes: -1 });
RecipeSchema.index({ views: -1 });
RecipeSchema.index({ difficulty: 1 });

module.exports = mongoose.model('Recipe', RecipeSchema);