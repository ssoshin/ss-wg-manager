import express from 'express';
import { query } from '../db.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// List all projects
router.get('/', authenticate, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT p.* FROM projects p
       JOIN user_projects up ON p.id = up.project_id
       WHERE up.user_id = $1 AND p.is_active = true
       ORDER BY p.name`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

// Create project (admin only)
router.post('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { name, slug, description } = req.body;

    if (!name || !slug) {
      return res.status(400).json({ error: 'Name and slug required' });
    }

    const result = await query(
      `INSERT INTO projects (name, slug, description)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, slug, description]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// Grant user access to project (admin only)
router.post('/:projectId/users/:userId', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { role } = req.body;

    await query(
      `INSERT INTO user_projects (user_id, project_id, role)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, project_id) DO UPDATE SET role = $3`,
      [req.params.userId, req.params.projectId, role || 'viewer']
    );

    res.json({ message: 'Access granted' });
  } catch (error) {
    next(error);
  }
});

// Revoke user access (admin only)
router.delete('/:projectId/users/:userId', authenticate, requireAdmin, async (req, res, next) => {
  try {
    await query(
      `DELETE FROM user_projects WHERE user_id = $1 AND project_id = $2`,
      [req.params.userId, req.params.projectId]
    );

    res.json({ message: 'Access revoked' });
  } catch (error) {
    next(error);
  }
});

export default router;
