import request from '@/utils/request';

// Base: /api/chat（request 已含 /api）

export interface ChatMessageVO {
  id: number;
  /** 0 公共 / 1 私信（按后端约定） */
  chatType: number;
  /** public 或私信会话标识 */
  roomId: string;
  senderId: number;
  senderName?: string;
  senderAvatar?: string;
  receiverId?: number | null;
  content: string;
  createTime?: string;
}

export interface PageResult<T> {
  records?: T[];
  list?: T[];
  total?: number;
  pageNum?: number;
  pageSize?: number;
  current?: number;
  size?: number;
}

export function parsePageData<T>(
  res: PageResult<T> | T[] | null | undefined,
  pagination: { pageNum: number; pageSize: number }
): { list: T[]; total: number; current: number; size: number } {
  if (Array.isArray(res)) {
    return { list: res, total: res.length, current: pagination.pageNum, size: pagination.pageSize };
  }
  if (!res || typeof res !== 'object') {
    return { list: [], total: 0, current: pagination.pageNum, size: pagination.pageSize };
  }
  const raw = res as Record<string, unknown>;
  const page = (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
    ? raw.data
    : raw) as Record<string, unknown>;
  const list = (page.records ?? page.list ?? page.content ?? []) as T[];
  const total = Number(page.total ?? page.totalElements ?? 0);
  const current = Number(page.pageNum ?? page.current ?? pagination.pageNum);
  const size = Number(page.pageSize ?? page.size ?? pagination.pageSize);
  return { list: Array.isArray(list) ? list : [], total, current, size };
}

export function fetchPublicHistory(params?: { pageNum?: number; pageSize?: number }) {
  return request.get<PageResult<ChatMessageVO> | ChatMessageVO[]>('/chat/public', { params });
}

export function fetchPrivateHistory(
  targetUserId: number,
  params?: { pageNum?: number; pageSize?: number }
) {
  return request.get<PageResult<ChatMessageVO> | ChatMessageVO[]>(
    `/chat/private/${targetUserId}`,
    { params }
  );
}

export function sendPublicMessage(content: string) {
  return request.post<ChatMessageVO>('/chat/public', { content });
}

export function sendPrivateMessage(targetUserId: number, content: string) {
  return request.post<ChatMessageVO>(`/chat/private/${targetUserId}`, { content });
}

