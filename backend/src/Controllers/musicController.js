// Import filesystem helpers for checking and removing uploaded files.
import fs from 'fs';
// Import path helpers for safe file paths.
import path from 'path';
// Import Multer for receiving audio files from musicians.
import multer from 'multer';
// Import the song model for catalog operations.
import Music from '../models/musicModel.js';

// Resolve the upload directory from the project root.
const uploadDirectory = path.resolve('uploads');
// Create the upload directory if a fresh checkout does not contain it.
fs.mkdirSync(uploadDirectory, { recursive: true });
// Store each upload in the local uploads directory with a unique filename.
const storage = multer.diskStorage({
    // Choose the destination folder for uploaded tracks.
    destination: (_req, _file, callback) => callback(null, uploadDirectory),
    // Generate a unique filename while preserving the audio extension.
    filename: (_req, file, callback) => callback(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${path.extname(file.originalname).toLowerCase()}`)
});
// Limit uploads to 25 MB and reject files that are not audio MIME types.
export const uploadAudio = multer({ storage, limits: { fileSize: 25 * 1024 * 1024 }, fileFilter: (_req, file, callback) => { if (file.mimetype.startsWith('audio/')) return callback(null, true); const error = new Error('Only audio files are allowed.'); error.status = 400; return callback(error); } });

// Add a new audio track to the signed-in musician's catalog.
export const createSong = async (req, res, next) => {
    // Catch validation and database errors.
    try {
        // Require an uploaded file before creating a catalog record.
        if (!req.file) return res.status(400).json({ message: 'Upload an audio file using the audio field.' });
        // Remove the uploaded file when its required title is missing.
        if (!req.body.title) {
            // Delete the unused file to avoid leaving an orphaned upload.
            fs.unlinkSync(req.file.path);
            // Tell the client that a title is required.
            return res.status(400).json({ message: 'Song title is required.' });
        }
        // Save song metadata and link it to the authenticated musician.
        const song = await Music.create({ title: req.body.title, album: req.body.album, genre: req.body.genre, artist: req.user.id, audioUrl: `/uploads/${req.file.filename}`, originalName: req.file.originalname });
        // Return the created catalog item.
        return res.status(201).json({ message: 'Song uploaded.', song });
    // Forward errors to centralized handling.
    } catch (error) {
        // Remove a file when metadata creation fails.
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        // Continue Express error handling.
        return next(error);
    }
};

// List the signed-in musician's catalog with stream totals.
export const getMySongs = async (req, res, next) => {
    // Catch database errors.
    try {
        // Find songs owned by the current musician, newest first.
        const songs = await Music.find({ artist: req.user.id }).sort({ createdAt: -1 });
        // Sum stream counts across the musician's catalog.
        const totalStreams = songs.reduce((total, song) => total + song.streams, 0);
        // Return the catalog and total listener streams.
        return res.status(200).json({ songs, totalStreams });
    // Forward errors to centralized handling.
    } catch (error) {
        // Continue Express error handling.
        return next(error);
    }
};

// Edit metadata for a song owned by the signed-in musician.
export const updateSong = async (req, res, next) => {
    // Catch validation and database errors.
    try {
        // Copy only editable metadata fields from the request body.
        const updates = {};
        // Accept a new song title when provided.
        if (req.body.title !== undefined) updates.title = req.body.title;
        // Accept a new album name when provided.
        if (req.body.album !== undefined) updates.album = req.body.album;
        // Accept a new genre when provided.
        if (req.body.genre !== undefined) updates.genre = req.body.genre;
        // Update only a song owned by the current musician.
        const song = await Music.findOneAndUpdate({ _id: req.params.id, artist: req.user.id }, updates, { new: true, runValidators: true });
        // Report when the song is missing or belongs to another musician.
        if (!song) return res.status(404).json({ message: 'Song not found in your catalog.' });
        // Return the updated catalog item.
        return res.status(200).json({ message: 'Song updated.', song });
    // Forward errors to centralized handling.
    } catch (error) {
        // Continue Express error handling.
        return next(error);
    }
};

// Delete a song owned by the signed-in musician and its audio file.
export const deleteSong = async (req, res, next) => {
    // Catch malformed IDs and filesystem errors.
    try {
        // Delete only a catalog entry owned by the current musician.
        const song = await Music.findOneAndDelete({ _id: req.params.id, artist: req.user.id });
        // Report when the song does not exist in this musician's catalog.
        if (!song) return res.status(404).json({ message: 'Song not found in your catalog.' });
        // Build a safe file path using only the stored filename.
        const filePath = path.join(uploadDirectory, path.basename(song.audioUrl));
        // Remove the audio file when it still exists.
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        // Confirm the catalog item and file have been deleted.
        return res.status(200).json({ message: 'Song deleted.' });
    // Forward errors to centralized handling.
    } catch (error) {
        // Continue Express error handling.
        return next(error);
    }
};

// Let a signed-in listener download an active song file.
export const downloadSong = async (req, res, next) => {
    // Catch malformed IDs and file access errors.
    try {
        // Find an active song to prevent downloads of suspended music.
        const song = await Music.findOne({ _id: req.params.id, status: 'active' });
        // Return not found if the song is missing or suspended.
        if (!song) return res.status(404).json({ message: 'Song not found.' });
        // Resolve the stored filename safely within the upload directory.
        const filePath = path.join(uploadDirectory, path.basename(song.audioUrl));
        // Send the audio as a download using its original filename.
        return res.download(filePath, song.originalName);
    // Forward errors to centralized handling.
    } catch (error) {
        // Continue Express error handling.
        return next(error);
    }
};
