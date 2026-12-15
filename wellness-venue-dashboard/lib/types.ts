export type Platform = 'facebook' | 'instagram'
export type PostStatus = 'draft' | 'approved' | 'published' | 'failed'
export type PostType = 'feed' | 'story' | 'reel'

export interface Post {
  id: string
  platforms: Platform[]
  caption: string
  videoUrl: string
  igVideoUrl?: string   // optional IG-specific video (if different from videoUrl / FB version)
  imageUrl?: string
  postType?: PostType   // 'feed' (default) | 'story' | 'reel'
  scheduledAt: string   // ISO datetime string (Israel timezone UTC+3)
  status: PostStatus
  publishedAt?: string
  fbPostId?: string
  igPostId?: string
  errorMessage?: string
  createdAt: string
  note?: string
}

export type CreatePostInput = Omit<Post, 'id' | 'createdAt' | 'status'> & {
  status?: PostStatus
}

export type UpdatePostInput = Partial<Omit<Post, 'id' | 'createdAt'>>

export interface PublishResult {
  fbPostId?: string
  igPostId?: string
  error?: string
}

// Calendar day identifiers (0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat)
export type CalendarDay = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface WeekDay {
  jsDay: CalendarDay
  hebrewName: string
  englishAbbr: string
  date: Date
}
