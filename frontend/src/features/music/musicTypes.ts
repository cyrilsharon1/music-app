export interface Artist {
  _id: string;
  name: string;
  email?: string;
}

export interface Song {
  _id: string;
  title: string;
  album?: string;
  genre?: string;
  artist: Artist | string;
  audioUrl: string;
  originalName?: string;
  streams: number;
  status: 'active' | 'suspended';
  createdAt?: string;
}

export interface ApiSongsResponse {
  songs: Song[];
  totalStreams?: number;
  count?: number;
}
