// Import Mongoose for defining playlist documents.
import mongoose from 'mongoose';

// Define playlists that belong to a single listener.
const playlistSchema = new mongoose.Schema({
    // Store the account that owns and edits this playlist.
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // Store the playlist title shown in the user's library.
    name: { type: String, required: true, trim: true, maxlength: 80 },
    // Store an optional playlist description.
    description: { type: String, trim: true, default: '', maxlength: 500 },
    // Keep song references in the order selected by the playlist owner.
    songs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Music' }]
// Track when the playlist was created and last changed.
}, { timestamps: true });

// Register the playlist collection model.
const Playlist = mongoose.model('Playlist', playlistSchema);
// Export the model for playlist routes and cleanup operations.
export default Playlist;
