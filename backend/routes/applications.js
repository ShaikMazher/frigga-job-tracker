const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

const Application = require('../models/Application');

function validationDetails(err) {
  if (err && err.errors) {
    return Object.values(err.errors).map((error) => error.message);
  }
  return [err && err.message ? err.message : 'Validation failed'];
}

// GET /api/applications
// Returns all applications, sorted by createdAt (newest first).
// Optionally filters by the status query parameter.
router.get('/', async (req, res) => {
  try {
    const query = {};
    if (req.query.status) {
      query.status = req.query.status;
    }
    const applications = await Application.find(query).sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve applications', details: err && err.message ? err.message : 'Unknown error' });
  }
});

// POST /api/applications
// Creates a new application. Returns 201 on success, 400 if validation fails.
router.post('/', async (req, res) => {
  try {
    if (req.body === undefined || req.body === null || typeof req.body !== 'object') {
      return res.status(400).json({ error: 'Request body must be a JSON object' });
    }
    const application = new Application(req.body);
    await application.save();
    res.status(201).json(application);
  } catch (err) {
    if (err && err.name === 'ValidationError') {
      return res.status(400).json({ error: 'Validation failed', details: validationDetails(err) });
    }
    res.status(500).json({ error: 'Failed to create application', details: err && err.message ? err.message : 'Unknown error' });
  }
});

// PUT /api/applications/:id
// Updates an application by id. Returns 400 for invalid ID or validation error, 404 if not found.
router.put('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid application ID' });
    }
    const application = await Application.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json(application);
  } catch (err) {
    if (err && err.name === 'ValidationError') {
      return res.status(400).json({ error: 'Validation failed', details: validationDetails(err) });
    }
    res.status(500).json({ error: 'Failed to update application', details: err && err.message ? err.message : 'Unknown error' });
  }
});

// DELETE /api/applications/:id
// Deletes an application by id. Returns 400 for invalid ID, 404 if not found.
router.delete('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid application ID' });
    }
    const deleted = await Application.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json(deleted);
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete application', details: err && err.message ? err.message : 'Unknown error' });
  }
});

module.exports = router;
