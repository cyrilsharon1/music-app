// Import Express to define user-facing routes.
import express from 'express';
// Import authentication and role middleware.
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
// Import account profile and public music handlers.
import { getProfile, updateProfile, getSongs, getSongById, streamSong, getStreamTotals } from '../Controllers/userController.js';
// Import the protected download handler.
import { downloadSong } from '../Controllers/musicController.js';

// Create a router for profiles, browsing, streams, and downloads.
const router = express.Router();
// Return the current account's profile.
router.get('/profile', authenticateToken, getProfile);
// Update safe profile fields for the current account.
router.put('/profile', authenticateToken, updateProfile);
// Return stream totals before the parameterized song route.
router.get('/songs/streams', authenticateToken, authorizeRoles('user', 'musician'), getStreamTotals);
// Browse the active music catalog without requiring login.
router.get('/songs', getSongs);
// Return an individual active song and its artist.
router.get('/songs/:id', getSongById);
// Record a stream for signed-in users and musicians.
router.post('/songs/:id/stream', authenticateToken, authorizeRoles('user', 'musician'), streamSong);
// Download an active song for signed-in users and musicians.
router.get('/songs/:id/download', authenticateToken, authorizeRoles('user', 'musician'), downloadSong);
// Export the router for mounting by the application.
export default router;
