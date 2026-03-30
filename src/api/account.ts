import request from '@/utils/request';

export interface PageResult<T> {
  records?: T[];
  list?: T[];
  total?: number;
  pageNum?: number;
  pageSize?: number;
  current?: number;
  size?: number;
}

export interface PointsRecordVO {
  id: number;
  userId?: number;
  points: number;
  /** 类型：8-发布问题悬赏，9-回答被采纳奖励，其它按后端约定扩展 */
  type?: number;
  description?: string;
  createTime?: string;
}

export interface NotificationVO {
  id: number;
  userId?: number;
  type?: number;
  title?: string;
  content?: string;
  data?: string | null;
  isRead?: number;
  createTime?: string;
}

export function parseAccountPageData<T>(
  res: PageResult<T> | T[] | null | undefined,
  pagination: { pageNum: number; pageSize: number },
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
  const data = (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
    ? raw.data
    : raw) as PageResult<T>;
  const list = (data.records ?? data.list ?? []) as T[];
  const total = Number(data.total ?? 0);
  const current = Number(data.pageNum ?? data.current ?? pagination.pageNum);
  const size = Number(data.pageSize ?? data.size ?? pagination.pageSize);
  return {
    list: Array.isArray(list) ? list : [],
    total,
    current,
    size,
  };
}

// 积分流水
export function fetchPointsRecords(params?: { pageNum?: number; pageSize?: number }) {
  return request.get<PageResult<PointsRecordVO> | PointsRecordVO[]>('/user/points/records', {
    params,
  });
}

// 消息通知列表
export function fetchNotifications(params?: { pageNum?: number; pageSize?: number; isRead?: number }) {
  return request.get<PageResult<NotificationVO> | NotificationVO[]>('/user/notifications', {
    params,
  });
}

// 未读通知数量
export function fetchUnreadNotificationCount() {
  return request.get<number>('/user/notifications/unread-count');
}

// 单条标记为已读
export function markNotificationRead(id: number) {
  return request.post<void>(`/user/notifications/${id}/read`);
}

// 全部标记为已读
export function markAllNotificationsRead() {
  return request.post<void>('/user/notifications/read-all');
}

// 每日签到状态
export function fetchCheckinStatus() {
  return request.get<boolean>('/user/checkin/status');
}

// 执行每日签到
export function doCheckin() {
  return request.post<void>('/user/checkin');
}

// 发起积分充值，返回支付表单 HTML（字符串或包装对象）
export function rechargePoints(points: number) {
  return request.post<unknown>('/payment/recharge/points', { points });
}

// 发起积分充值（扫码支付），返回二维码字符串
export function rechargePointsByQr(points: number) {
  return request.post<{ qrCode: string }>('/payment/recharge/points/qr', { points });
}


