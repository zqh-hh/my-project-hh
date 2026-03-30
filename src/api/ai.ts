import request from '@/utils/request';

// 学习计划生成入参（结构化）
export interface StudyPlanGenerateDTO {
  goal: string;
  days?: number;
  examType?: string;
  targetSchool?: string;
  targetMajor?: string;
  // 默认前端开启详情计划
  needDetailPlan?: boolean;
  // 追问时可选带上会话 ID
  conversationId?: number;
}

// 学习计划返回结构
export interface StudyPlanOverview {
  goal: string;
  days: number;
  examType?: string;
  targetSchool?: string;
  targetMajor?: string;
}

export interface StudyPlanItem {
  // 这里字段以通用命名为主，具体由后端返回决定
  title?: string;
  content?: string;
  dayIndex?: number;
  date?: string;
  [key: string]: unknown;
}

export interface StudyPlanVO {
  conversationId: number;
  overview: StudyPlanOverview;
  planItems: StudyPlanItem[];
  suggestion?: string;
}

// 通用分页结果
export interface PageResult<T> {
  current: number;
  size: number;
  total: number;
  pages: number;
  records: T[];
}

// AI 会话与消息
export interface AiConversationVO {
  id: number;
  title: string;
  bizType: string;
  lastMessageTime?: string;
  createTime?: string;
}

export interface AiMessageVO {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  createTime?: string;
}

export function generateStudyPlan(data: StudyPlanGenerateDTO) {
  // 新的结构化生成接口
  return request.post<StudyPlanVO>('/ai/study-plan/generate', data);
}

// 追问接口：基于第一次生成返回的 conversationId 继续追问
export function followUpStudyPlan(conversationId: number, question: string) {
  return request.post<StudyPlanVO>(
    `/ai/study-plan/follow-up/${conversationId}`,
    null,
    {
      params: {
        question,
      },
    }
  );
}

export interface AiConversationQuery {
  pageNum?: number;
  pageSize?: number;
  bizType?: string;
}

// 查询当前用户的 AI 会话列表（支持按 bizType 过滤）
export function fetchAiConversations(params: AiConversationQuery) {
  return request.get<PageResult<AiConversationVO>>('/ai/conversation/list', {
    params,
  });
}

// 查询某个会话下的历史消息
export function fetchAiMessages(conversationId: number) {
  return request.get<AiMessageVO[]>(`/ai/conversation/${conversationId}/messages`);
}

