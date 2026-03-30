/**
 * 经验贴 API
 * 后端接口：/api/experience/post
 */
import request from '@/utils/request';

/** 经验贴 VO（列表/详情） */
export interface ExperiencePostVO {
  id: number;
  title: string;
  content?: string;
  category?: string;
  authorId?: number;
  authorName?: string;
  authorAvatar?: string;
  /** 当前用户是否已关注发布人 */
  isFollowing?: boolean;
  /** 当前用户是否已点赞 */
  isLiked?: boolean;
  /** 当前用户是否已点踩 */
  isDisliked?: boolean;
  /** 当前用户是否已收藏 */
  isCollected?: boolean;
  likeCount?: number;
  /** 点踩数量 */
  dislikeCount?: number;
  collectCount?: number;
  viewCount?: number;
  commentCount?: number;
  createTime?: string;
  updateTime?: string;
  /** 0 待审核 1 已发布 2 未通过 3 禁用 */
  status?: number;
  /** 是否置顶 */
  isTop?: number;
  /** 是否精华 */
  isEssence?: number;
}

/** 分页参数 */
export interface ExperiencePostPageParams {
  pageNum?: number;
  pageSize?: number;
  category?: string;
  keyword?: string;
  authorId?: number;
}

/** 分页结果 */
export interface PageResult<T> {
  records?: T[];
  list?: T[];
  total?: number;
  pageNum?: number;
  pageSize?: number;
  current?: number;
  size?: number;
}

/** 评论 VO */
export interface ExperiencePostCommentVO {
  id: number;
  postId: number;
  userId: number;
  /** 展示名，后端可能返回 username 或 userName */
  userName?: string;
  username?: string;
  userAvatar?: string;
  content: string;
  parentId?: number;
  /** 点赞/点踩数据 */
  likeCount?: number;
  dislikeCount?: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  /** 回复的目标评论 ID */
  replyToUserId?: number;
  replyToUserName?: string;
  createTime?: string;
  children?: ExperiencePostCommentVO[];
}

/** 发布/更新请求体 */
export interface ExperiencePostForm {
  title: string;
  content: string;
  category?: string;
}

/** 发表评论请求体 */
export interface CommentForm {
  content: string;
  parentId?: number;
}

/** 解析分页数据 */
export function parsePageData<T>(
  res: PageResult<T> | T[] | null | undefined,
  pagination: { pageNum: number; pageSize: number }
): { list: T[]; total: number; current: number; size: number } {
  if (Array.isArray(res)) {
    return {
      list: res,
      total: res.length,
      current: pagination.pageNum,
      size: pagination.pageSize,
    };
  }
  if (!res || typeof res !== 'object') {
    return { list: [], total: 0, current: pagination.pageNum, size: pagination.pageSize };
  }
  const raw = res as Record<string, unknown>;
  const page = (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
    ? raw.data
    : raw) as Record<string, unknown>;
  const list = (page.records ?? page.list ?? page.content ?? page.result ?? []) as T[];
  const total = Number(
    page.total ??
      page.totalElements ??
      page.totalCount ??
      page.total_count ??
      page.totalRecords ??
      page.count ??
      0
  );
  const current = Number(page.pageNum ?? page.current ?? page.current_page ?? pagination.pageNum);
  const size = Number(page.pageSize ?? page.size ?? page.page_size ?? pagination.pageSize);
  return {
    list: Array.isArray(list) ? list : [],
    total: Number.isFinite(total) ? total : 0,
    current,
    size,
  };
}

/** 分页列表 */
export function fetchExperiencePostPage(params: ExperiencePostPageParams) {
  const pageNum = params.pageNum ?? 1;
  const pageSize = params.pageSize ?? 10;
  return request.get<PageResult<ExperiencePostVO>>('/experience/post/page', {
    params: {
      ...params,
      pageNum,
      pageSize,
      page: pageNum - 1,
      size: pageSize,
      current: pageNum,
    },
  });
}

/** 详情（访问 +1 浏览量） */
export function fetchExperiencePostDetail(id: number) {
  return request.get<ExperiencePostVO>(`/experience/post/${id}`);
}

/** 发布 */
export function createExperiencePost(data: ExperiencePostForm) {
  return request.post<ExperiencePostVO>('/experience/post', data);
}

/** 更新 */
export function updateExperiencePost(id: number, data: ExperiencePostForm) {
  return request.put<ExperiencePostVO>(`/experience/post/${id}`, data);
}

/** 删除 */
export function deleteExperiencePost(id: number) {
  return request.delete(`/experience/post/${id}`);
}

/** 点赞/取消点赞，返回当前是否已点赞 */
export function toggleLike(id: number) {
  return request.post<boolean>(`/experience/post/${id}/like`);
}

/** 点踩/取消点踩，返回当前是否已点踩 */
export function toggleDislike(id: number) {
  return request.post<boolean>(`/experience/post/${id}/dislike`);
}

/** 收藏/取消收藏，返回当前是否已收藏 */
export function toggleCollect(id: number) {
  return request.post<boolean>(`/experience/post/${id}/collect`);
}

/** 评论分页列表 */
export function fetchComments(postId: number, params?: { pageNum?: number; pageSize?: number }) {
  return request.get<PageResult<ExperiencePostCommentVO>>(`/experience/post/${postId}/comments`, {
    params,
  });
}

/** 发表评论（可带 parentId 回复） */
export function createComment(postId: number, data: CommentForm) {
  return request.post<ExperiencePostCommentVO>(`/experience/post/${postId}/comment`, data);
}

/** 评论点赞/取消点赞，返回当前是否已点赞 */
export function toggleCommentLike(commentId: number) {
  return request.post<boolean>(`/experience/post/comment/${commentId}/like`);
}

/** 评论点踩/取消点踩，返回当前是否已点踩 */
export function toggleCommentDislike(commentId: number) {
  return request.post<boolean>(`/experience/post/comment/${commentId}/dislike`);
}
