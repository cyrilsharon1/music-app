// Import Mongoose for defining song documents.
import mongoose from 'mongoose';

// Define the metadata, file location, and stream count for each song.
const musicSchema = new mongoose.Schema({
    // Store the title shown in catalogs and search results.
    title: { type: String, required: true, trim: true },
    // Link the song to the musician who uploaded it.
    artist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Store optional album information.
    album: { type: String, trim: true, default: '' },
    // Store optional genre information.
    genre: { type: String, trim: true, default: '' },
    // Store the URL path used to play or download the audio.
    audioUrl: { type: String, required: true },
    // Keep the original name for user-friendly downloads.
    originalName: { type: String, required: true },
    // Count how many times listeners have started a stream.
    streams: { type: Number, default: 0 },
    // Let administrators hide a song without permanently deleting it.
    status: { type: String, enum: ['active', 'suspended'], default: 'active' }
// Add createdAt and updatedAt timestamps to each song.
}, { timestamps: true });

// Register and export the song model.
const Music = mongoose.model('Music', musicSchema);
// Make the song model available to application modules.
export default Music;
