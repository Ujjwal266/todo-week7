const { mongoose } = require('../config/db');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'title is required'],
      trim: true,
      maxlength: [100, 'title must be at most 100 characters'],
    },
    description: { type: String, default: null },
    isCompleted: { type: Boolean, default: false },
    dueDate: { type: Date, default: null },
  },
  {
    timestamps: true, // createdAt / updatedAt
    versionKey: false,
    toJSON: {
      // expose "id" instead of "_id"
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
  }
);

module.exports = mongoose.models.Task || mongoose.model('Task', taskSchema);
