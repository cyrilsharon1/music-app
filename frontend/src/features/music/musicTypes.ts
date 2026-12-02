export interface Artist {
  _id: string;
  name: string;
  email?: string;
  artistBio?: string;
  artistImageUrl?: string;
  artistBannerUrl?: string;
  songCount?: number;
  albumCount?: number;
  totalStreams?: number;
}

export interface Song {
  _id: string;
  title: string;
  album?: string;
  albumId?: string;
  genre?: string;
  artist: Artist | string;
  creatorName?: string;
  audioUrl: string;
  coverUrl?: string;
  license?: string;
  licenseUrl?: string;
  sourceUrl?: string;
  attribution?: string;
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

export interface Album {
  _id: string;
  title: string;
  description: string;
  artist: Artist | string;
  coverUrl: string;
  songs: Song[];
  status: 'active' | 'suspended';
  createdAt?: string;
}

export interface Playlist {
  _id: string;
  name: string;
  description: string;
  songs: Song[];
  createdAt?: string;
  updatedAt?: string;
}
