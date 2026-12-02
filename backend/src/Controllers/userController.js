// Import the song model for public catalogs and stream reporting.
import Music from '../models/musicModel.js';

// Return the authenticated account's safe profile information.
export const getProfile = (req, res) => {
    // Exclude the password field from the profile response.
    const user = req.user.toObject();
    // Remove the password property defensively from the response object.
    delete user.password;
    // Send the safe profile data to the client.
    return res.status(200).json({ user });
};

// Update the authenticated account's own profile fields.
export const updateProfile = async (req, res, next) => {
    // Catch validation and persistence errors.
    try {
        // Only allow safe profile fields to be changed by the account owner.
        for (const field of ['name', 'email', 'password']) if (req.body[field] !== undefined) req.user[field] = req.body[field];
        // Save through the model so changed passwords are hashed.
        await req.user.save();
        // Return the updated safe profile fields.
        return res.status(200).json({ message: 'Profile updated.', user: { id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role } });
    // Forward errors to the shared Express error middleware.
    } catch (error) {
        // Convert duplicate email errors into a conflict response.
        if (error.code === 11000) return res.status(409).json({ message: 'Email is already registered.' });
        // Forward other errors to centralized handling.
        return next(error);
    }
};

// List active songs with each musician's public name.
export const getSongs = async (req, res, next) => {
    // Catch database and query errors.
    try {
        // Show newest songs first and include the artist display name.
        const songs = await Music.find({ status: 'active' }).populate('artist', 'name').sort({ createdAt: -1 });
        // Return the public catalog.
        return res.status(200).json({ songs });
    // Forward errors to centralized handling.
    } catch (error) {
        // Continue Express error handling.
        return next(error);
    }
};

// Return one active song and its artist details.
export const getSongById = async (req, res, next) => {
    // Catch malformed identifiers and database errors.
    try {
        // Find the requested active song and populate its musician name.
        const song = await Music.findOne({ _id: req.params.id, status: 'active' }).populate('artist', 'name');
        // Return a clear not-found response when no active song matches.
        if (!song) return res.status(404).json({ message: 'Song not found.' });
        // Return the song and artist details.
        return res.status(200).json({ song });
    // Forward errors to centralized handling.
    } catch (error) {
        // Continue Express error handling.
        return next(error);
    }
};

// Record a listener's stream and return the audio URL.
export const streamSong = async (req, res, next) => {
    // Catch invalid IDs and database errors.
    try {
        // Increment the active song's stream total atomically.
        const song = await Music.findOneAndUpdate({ _id: req.params.id, status: 'active' }, { $inc: { streams: 1 } }, { new: true });
        // Report when the requested song does not exist or is suspended.
        if (!song) return res.status(404).json({ message: 'Song not found.' });
        // Return playback location and the updated stream total.
        return res.status(200).json({ message: 'Stream recorded.', audioUrl: song.audioUrl, streams: song.streams });
    // Forward errors to centralized handling.
    } catch (error) {
        // Continue Express error handling.
        return next(error);
    }
};

// Return stream totals across active songs to signed-in listeners.
export const getStreamTotals = async (req, res, next) => {
    // Catch query and aggregation errors.
    try {
        // Load active song totals and populate musician names.
        const songs = await Music.find({ status: 'active' }).select('title artist streams').populate('artist', 'name').sort({ streams: -1 });
        // Sum every song's stream count for the overall total.
        const totalStreams = songs.reduce((total, song) => total + song.streams, 0);
        // Return song-level and overall stream totals.
        return res.status(200).json({ songs, totalStreams });
    // Forward errors to centralized handling.
    } catch (error) {
        // Continue Express error handling.
        return next(error);
    }
};
