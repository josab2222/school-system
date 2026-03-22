const mongoose = require("mongoose");

const studentCaseSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true, index: true },
    s1: { type: String, required: true, trim: true },
    s2: { type: String, default: "", trim: true },
    t: { type: String, required: true, trim: true },
    v: { type: String, required: true, trim: true },
    d: { type: String, required: true, trim: true },
    st: { type: String, default: "قيد المراجعة", trim: true },
    dt: { type: String, default: "" },
    ts: { type: Number, default: Date.now },
    deleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("StudentCase", studentCaseSchema);
