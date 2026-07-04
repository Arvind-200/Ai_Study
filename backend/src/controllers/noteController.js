const Note = require('../models/Note');
const { generateContent } = require('../config/gemini');
const path = require('path');
const fs = require('fs');

/**
 * @desc    Get all notes for the logged-in user
 * @route   GET /api/notes
 */
const getNotes = async (req, res, next) => {
  try {
    const { search, sort, filter, tag } = req.query;
    let query = { userId: req.user._id };

    // Search by title, content, or tags
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by tag
    if (tag) {
      query.tags = tag.toLowerCase();
    }

    // Filter by file type
    if (filter && filter !== 'all') {
      if (filter === 'manual') {
        query.fileType = null;
      } else {
        query.fileType = filter;
      }
    }

    // Determine sort order
    let sortOption = { createdAt: -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };
    if (sort === 'title') sortOption = { title: 1 };
    if (sort === 'favorites') sortOption = { isFavorite: -1, createdAt: -1 };

    const notes = await Note.find(query)
      .sort(sortOption)
      .limit(50);

    const total = await Note.countDocuments({ userId: req.user._id });

    res.json({ notes, total });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single note by ID
 * @route   GET /api/notes/:id
 */
const getNote = async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, userId: req.user._id });
    if (!note) {
      res.status(404);
      throw new Error('Note not found');
    }
    res.json(note);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new note (manual or file upload)
 * @route   POST /api/notes
 */
const createNote = async (req, res, next) => {
  try {
    let noteData = {
      userId: req.user._id,
      title: req.body.title || 'Untitled Note',
      content: req.body.content || ''
    };

    // Handle file upload
    if (req.file) {
      noteData.fileUrl = req.file.path;
      noteData.fileOriginalName = req.file.originalname;
      noteData.fileSize = req.file.size;
      noteData.fileType = path.extname(req.file.originalname).slice(1);

      // Extract text content based on file type
      const fileContent = await extractFileContent(req.file);
      noteData.content = fileContent || req.body.content || '';
    }

    // Handle tags
    if (req.body.tags) {
      noteData.tags = typeof req.body.tags === 'string'
        ? JSON.parse(req.body.tags)
        : req.body.tags;
    }

    const note = await Note.create(noteData);
    res.status(201).json(note);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a note
 * @route   PUT /api/notes/:id
 */
const updateNote = async (req, res, next) => {
  try {
    const { title, content, tags, isFavorite } = req.body;
    const updateData = {};

    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (isFavorite !== undefined) updateData.isFavorite = isFavorite;
    if (tags !== undefined) {
      updateData.tags = typeof tags === 'string' ? JSON.parse(tags) : tags;
    }

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updateData,
      { new: true, runValidators: true }
    );

    if (!note) {
      res.status(404);
      throw new Error('Note not found');
    }

    res.json(note);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a note
 * @route   DELETE /api/notes/:id
 */
const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!note) {
      res.status(404);
      throw new Error('Note not found');
    }

    // Clean up uploaded file if exists
    if (note.fileUrl && fs.existsSync(note.fileUrl)) {
      fs.unlinkSync(note.fileUrl);
    }

    res.json({ message: 'Note deleted' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate AI summary for a note
 * @route   POST /api/notes/:id/summary
 */
const generateSummary = async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, userId: req.user._id });
    if (!note) {
      res.status(404);
      throw new Error('Note not found');
    }

    const prompt = `Summarize the following study notes in a concise, well-structured format. 
    Highlight key concepts, important points, and provide a clear overview:
    
    Title: ${note.title}
    Content: ${note.content || 'No content available'}`;

    const summary = await generateContent(prompt);

    note.aiSummary = summary;
    await note.save();

    res.json({ summary });
  } catch (error) {
    next(error);
  }
};

/**
 * Helper: Extract text content from uploaded files
 */
const extractFileContent = async (file) => {
  try {
    const ext = path.extname(file.originalname).toLowerCase();

    if (ext === '.txt') {
      return fs.readFileSync(file.path, 'utf-8');
    }

    if (ext === '.pdf') {
      const pdfParse = require('pdf-parse');
      const pdfBuffer = fs.readFileSync(file.path);
      const data = await pdfParse(pdfBuffer);
      return data.text;
    }

    if (ext === '.docx') {
      const mammoth = require('mammoth');
      const result = await mammoth.extractRawText({ path: file.path });
      return result.value;
    }

    return '';
  } catch (error) {
    console.error('File extraction error:', error.message);
    return '';
  }
};

module.exports = {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
  generateSummary
};
