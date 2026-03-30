import request from '@/utils/request';

export interface QaQuestionVO {
  id: number;
  title: string;
  content?: string;
  subject?: string;
  examYear?: number;
  targetSchool?: string;
  targetMajor?: string;
  authorId?: number;
  authorName?: string;
  authorAvatar?: string;
  isFollowing?: boolean;
  viewCount?: number;
  answerCount?: number;
  status?: number;
  /** 悬赏积分 */
  rewardPoints?: number;
  acceptedAnswerId?: number;
  rewardGiven?: number;
  createTime?: string;
  updateTime?: string;
}

export interface QaAnswerVO {
  id: number;
  questionId: number;
  userId: number;
  username?: string;
  userAvatar?: string;
  content: string;
  isAccepted?: number;
  likeCount?: number;
  /** 当前登录用户是否已点赞 */
  isLiked?: boolean;
  createTime?: string;
}

export interface QaPageResult<T> {
  list?: T[];
  records?: T[];
  total?: number;
  pageNum?: number;
  pageSize?: number;
  current?: number;
  size?: number;
}

export interface QaQuestionPageParams {
  pageNum?: number;
  pageSize?: number;
  subject?: string;
  examYear?: number;
  keyword?: string;
  authorId?: number;
  targetSchool?: string;
  targetMajor?: string;
}

export function parseQaPageData<T>(
  res: QaPageResult<T> | T[] | null | undefined,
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
  const data = (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
    ? raw.data
    : raw) as QaPageResult<T>;
  const list = (data.list ?? data.records ?? []) as T[];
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

export function fetchQuestionPage(params: QaQuestionPageParams) {
  const pageNum = params.pageNum ?? 1;
  const pageSize = params.pageSize ?? 10;
  return request.get<QaPageResult<QaQuestionVO> | QaQuestionVO[]>('/qa/question/page', {
    params: {
      ...params,
      pageNum,
      pageSize,
      page: pageNum - 1,
      size: pageSize,
    },
  });
}

export function fetchQuestionDetail(id: number) {
  return request.get<QaQuestionVO>(`/qa/question/${id}`);
}

export function createQuestion(data: {
  title: string;
  content: string;
  subject?: string;
  examYear?: number;
  targetSchool?: string;
  targetMajor?: string;
  rewardPoints?: number;
}) {
  return request.post<QaQuestionVO>('/qa/question', data);
}

export function updateQuestion(
  id: number,
  data: Partial<{
    title: string;
    content: string;
    subject: string;
    examYear: number;
    targetSchool: string;
    targetMajor: string;
  }>
) {
  return request.put<QaQuestionVO>(`/qa/question/${id}`, data);
}

export function deleteQuestion(id: number) {
  return request.delete(`/qa/question/${id}`);
}

export function fetchAnswers(
  questionId: number,
  params?: { pageNum?: number; pageSize?: number }
) {
  return request.get<QaPageResult<QaAnswerVO> | QaAnswerVO[]>(`/qa/question/${questionId}/answers`, {
    params,
  });
}

export function createAnswer(questionId: number, data: { content: string }) {
  return request.post<QaAnswerVO>(`/qa/question/${questionId}/answer`, data);
}

export function acceptAnswer(id: number) {
  return request.post<QaAnswerVO>(`/qa/question/answer/${id}/accept`);
}

export function likeAnswer(id: number) {
  // 与经验贴点赞保持一致：返回是否已点赞
  return request.post<boolean>(`/qa/question/answer/${id}/like`);
}

