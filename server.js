const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const StudentCase = require("./models/StudentCase");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

function normalizeCase(doc) {
  return {
    id: doc.id,
    s1: doc.s1,
    s2: doc.s2 || "",
    t: doc.t,
    v: doc.v,
    d: doc.d,
    st: doc.st,
    dt: doc.dt,
    ts: doc.ts,
    deleted: doc.deleted || false
  };
}

app.get("/api/bootstrap", async (req, res) => {
  try {
    const cases = await StudentCase.find().sort({ ts: -1, createdAt: -1 });
    const records = cases.filter((item) => !item.deleted).map(normalizeCase);
    const bin = cases.filter((item) => item.deleted).map(normalizeCase);
    res.json({ records, bin });
  } catch (error) {
    res.status(500).json({ message: "Failed to load data" });
  }
});

app.get("/api/cases", async (req, res) => {
  try {
    const cases = await StudentCase.find({ deleted: false }).sort({ ts: -1, createdAt: -1 });
    res.json(cases.map(normalizeCase));
  } catch (error) {
    res.status(500).json({ message: "Failed to load cases" });
  }
});

app.post("/api/cases", async (req, res) => {
  try {
    const payload = {
      id: req.body.id || Date.now(),
      s1: req.body.s1,
      s2: req.body.s2 || "",
      t: req.body.t,
      v: req.body.v,
      d: req.body.d,
      st: req.body.st || "قيد المراجعة",
      dt: req.body.dt || new Date().toLocaleString("ar-EG"),
      ts: req.body.ts || Date.now(),
      deleted: false
    };

    const newCase = new StudentCase(payload);
    const saved = await newCase.save();
    res.status(201).json(normalizeCase(saved));
  } catch (error) {
    res.status(400).json({ message: error.message || "Failed to save case" });
  }
});

app.put("/api/cases/:id", async (req, res) => {
  try {
    const updated = await StudentCase.findOneAndUpdate(
      { id: Number(req.params.id) },
      {
        $set: {
          s1: req.body.s1,
          s2: req.body.s2 || "",
          t: req.body.t,
          v: req.body.v,
          d: req.body.d,
          st: req.body.st
        }
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Case not found" });
    }

    res.json(normalizeCase(updated));
  } catch (error) {
    res.status(400).json({ message: error.message || "Failed to update case" });
  }
});

app.patch("/api/cases/:id/archive", async (req, res) => {
  try {
    const updated = await StudentCase.findOneAndUpdate(
      { id: Number(req.params.id) },
      { $set: { deleted: true } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Case not found" });
    }

    res.json(normalizeCase(updated));
  } catch (error) {
    res.status(400).json({ message: "Failed to archive case" });
  }
});

app.patch("/api/cases/:id/restore", async (req, res) => {
  try {
    const updated = await StudentCase.findOneAndUpdate(
      { id: Number(req.params.id) },
      { $set: { deleted: false } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Case not found" });
    }

    res.json(normalizeCase(updated));
  } catch (error) {
    res.status(400).json({ message: "Failed to restore case" });
  }
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

async function startServer() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error("MONGO_URI is missing. Add it to the .env file in the project root.");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("DB error:", error.message);
    process.exit(1);
  }
}

startServer();
