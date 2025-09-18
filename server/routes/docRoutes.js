// import express from "express";
// import Document from "../models/Document.js"; // your Mongoose model
// import authMiddleware from "../middleware/authMiddleware.js";

// const router = express.Router();

// // Create a document
// router.post("/", authMiddleware, async (req, res) => {
//   try {
//     const { title, content } = req.body;
//     const doc = await Document.create({ title, content, user: req.user.id });
//     res.json(doc);
//   } catch (err) {
//     console.error(err);
//     res.status(400).json({ message: "Error creating document" });
//   }
// });

// export default router;

// server/routes/docRoutes.js (or wherever your document routes are defined)
import express from 'express';
import { authMiddleware } from '../middleware/auth.js'; // make sure you have auth middleware
import Document from '../models/Document.js';

const router = express.Router();

// DELETE document
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Document not found" });

    // Only owner can delete
    if (doc.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "You are not allowed to modify this document" });
    }

    await doc.remove();
    res.json({ message: "Document deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
