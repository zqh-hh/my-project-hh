import request from '@/utils/request';
import type { UserInfo } from '@/stores/user';

// 管理员登录（返回与普通登录一致的 LoginResp）
export interface AdminLoginResp {
  token: string;
  user: UserInfo;
}

export interface AdminUserQuery {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  status?: number;
  role?: number;
}

export interface PageResult<T> {
  records?: T[];
  list?: T[];
  total?: number;
  current?: number;
  pageNum?: number;
  pageSize?: number;
  size?: number;
}

export interface AdminStatsVO {
  totalUsers: number;
  newUsersToday: number;
  totalResources: number;
  totalExperiencePosts: number;
  totalQuestions: number;
  dau: number;
  mau: number;
}

// 管理员登录
export function adminLogin(account: string, password: string) {
  return request.post<AdminLoginResp>('/admin/login', { account, password });
}

// 分页查询用户列表
export function fetchAdminUserPage(params: AdminUserQuery) {
  return request.get<PageResult<UserInfo>>('/admin/user/page', { params });
}

// 查看单个用户详情
export function fetchAdminUserDetail(id: number) {
  return request.get<UserInfo>(`/admin/user/${id}`);
}

// 封禁用户
export function banUser(id: number) {
  return request.post<void>(`/admin/user/${id}/ban`);
}

// 解封用户
export function unbanUser(id: number) {
  return request.post<void>(`/admin/user/${id}/unban`);
}

// ========== 用户举报 ==========
export interface AdminUserReportItem {
  id: number;
  reporterId: number;
  reporterName?: string;
  reportedId: number;
  reportedName?: string;
  reasonType: number;
  description?: string;
  status: number;
  handlerId?: number;
  handlerName?: string;
  handleResult?: string;
  createTime?: string;
  updateTime?: string;
}

export interface AdminUserReportQuery {
  pageNum?: number;
  pageSize?: number;
  status?: number;
  reporterId?: number;
  reportedId?: number;
}

export function fetchAdminUserReportPage(params: AdminUserReportQuery) {
  return request.get<PageResult<AdminUserReportItem>>('/admin/user/report/page', { params });
}

export function handleUserReport(id: number, status: number, handleResult?: string) {
  return request.post<void>(`/admin/user/report/${id}/handle`, null, {
    params: { status, handleResult },
  });
}

// 后台统计概览
export function fetchAdminStatsOverview() {
  return request.get<AdminStatsVO>('/admin/stats/overview');
}

// ========== 院校库管理 ==========
export interface SchoolInfo {
  id?: number;
  schoolName: string;
  schoolCode?: string;
  logo?: string;
  province?: string;
  city?: string;
  type?: string;
  property?: string;
  website?: string;
  description?: string;
  viewCount?: number;
}

export interface AdminSchoolQuery {
  pageNum?: number;
  pageSize?: number;
  province?: string;
  city?: string;
  type?: string;
  keyword?: string;
}

export function fetchAdminSchoolPage(params: AdminSchoolQuery) {
  return request.get<PageResult<SchoolInfo>>('/admin/school/page', { params });
}

export function createSchool(data: SchoolInfo) {
  return request.post<SchoolInfo>('/admin/school', data);
}

export function updateSchool(id: number, data: Partial<SchoolInfo>) {
  return request.put<SchoolInfo>(`/admin/school/${id}`, data);
}

export function deleteSchool(id: number) {
  return request.delete(`/admin/school/${id}`);
}

// ========== 专业管理 ==========
export interface MajorInfo {
  id?: number;
  schoolId: number;
  majorName: string;
  majorCode?: string;
  degreeType?: string;
  studyDuration?: number;
  tuitionFee?: number;
  enrollmentCount?: number;
  examSubjects?: string;
  description?: string;
  referenceBooks?: string;
  enrollRatioHistory?: string;
  scoreLineHistory?: string;
}

export interface AdminMajorQuery {
  pageNum?: number;
  pageSize?: number;
  schoolId?: number;
  keyword?: string;
  degreeType?: string;
}

export function fetchAdminMajorPage(params: AdminMajorQuery) {
  return request.get<PageResult<MajorInfo>>('/admin/major/page', { params });
}

export function createMajor(data: MajorInfo) {
  return request.post<MajorInfo>('/admin/major', data);
}

export function updateMajor(id: number, data: Partial<MajorInfo>) {
  return request.put<MajorInfo>(`/admin/major/${id}`, data);
}

export function deleteMajor(id: number) {
  return request.delete(`/admin/major/${id}`);
}

// ========== 资讯管理 ==========
export interface NewsForm {
  title: string;
  content?: string;
  summary?: string;
  coverImage?: string;
  category?: string;
  source?: string;
  status?: number;
  isTop?: number;
}

export interface AdminNewsItem extends NewsForm {
  id: number;
  authorId?: number;
  viewCount?: number;
  likeCount?: number;
  collectCount?: number;
  createTime?: string;
  updateTime?: string;
}

export interface AdminNewsQuery {
  pageNum?: number;
  pageSize?: number;
  status?: number;
  category?: string;
  keyword?: string;
}

export function fetchAdminNewsPage(params: AdminNewsQuery) {
  return request.get<PageResult<AdminNewsItem>>('/admin/news/page', { params });
}

export function publishNews(data: NewsForm) {
  return request.post<AdminNewsItem>('/admin/news', data);
}

export function editNews(id: number, data: Partial<NewsForm>) {
  return request.put<AdminNewsItem>(`/admin/news/${id}`, data);
}

export function toggleNewsTop(id: number) {
  return request.post<void>(`/admin/news/${id}/top`);
}

export function toggleNewsUntop(id: number) {
  return request.post<void>(`/admin/news/${id}/untop`);
}

export function deleteNews(id: number) {
  return request.delete(`/admin/news/${id}`);
}

// ========== 论坛管理 ==========
export interface AdminChatMessageItem {
  id: number;
  content: string;
  senderId?: number;
  senderName?: string;
  receiverId?: number;
  roomId?: string;
  chatType?: number;
  createTime?: string;
}

export interface AdminPublicChatQuery {
  pageNum?: number;
  pageSize?: number;
  senderId?: number;
  keyword?: string;
}

export interface AdminPrivateChatQuery {
  pageNum?: number;
  pageSize?: number;
  roomId?: string;
  senderId?: number;
  receiverId?: number;
}

export function fetchAdminPublicChatPage(params: AdminPublicChatQuery) {
  return request.get<PageResult<AdminChatMessageItem>>('/admin/chat/public/page', { params });
}

export function fetchAdminPrivateChatPage(params: AdminPrivateChatQuery) {
  return request.get<PageResult<AdminChatMessageItem>>('/admin/chat/private/page', { params });
}

export function deleteChatMessage(id: number) {
  return request.delete(`/admin/chat/message/${id}`);
}

// ========== 经验贴管理 ==========
export interface AdminExperiencePostItem {
  id: number;
  title: string;
  content?: string;
  category?: string;
  authorId?: number;
  authorName?: string;
  status?: number;
  isTop?: number;
  isEssence?: number;
  viewCount?: number;
  likeCount?: number;
  commentCount?: number;
  createTime?: string;
  updateTime?: string;
}

export interface AdminExperiencePostQuery {
  pageNum?: number;
  pageSize?: number;
  status?: number;
  category?: string;
  keyword?: string;
  authorId?: number;
}

export function fetchAdminExperiencePostPage(params: AdminExperiencePostQuery) {
  return request.get<PageResult<AdminExperiencePostItem>>('/admin/experience/post/page', {
    params,
  });
}

export function updateExperiencePostStatus(id: number, status: number) {
  return request.put<void>(`/admin/experience/post/${id}/status`, null, {
    params: { status },
  });
}

export function toggleExperiencePostTop(id: number) {
  return request.post<void>(`/admin/experience/post/${id}/top`);
}

export function toggleExperiencePostUntop(id: number) {
  return request.post<void>(`/admin/experience/post/${id}/untop`);
}

export function toggleExperiencePostEssence(id: number) {
  return request.post<void>(`/admin/experience/post/${id}/essence`);
}

export function toggleExperiencePostUnessence(id: number) {
  return request.post<void>(`/admin/experience/post/${id}/unessence`);
}

export function deleteExperiencePost(id: number) {
  return request.delete(`/admin/experience/post/${id}`);
}

// ========== 评论审核 ==========
export interface AdminCommentItem {
  id: number;
  postId: number;
  userId?: number;
  userName?: string;
  content: string;
  parentId?: number;
  status?: number;
  createTime?: string;
}

export interface AdminCommentQuery {
  pageNum?: number;
  pageSize?: number;
  status?: number;
  postId?: number;
  userId?: number;
}

export function fetchAdminCommentPage(params: AdminCommentQuery) {
  return request.get<PageResult<AdminCommentItem>>('/admin/experience/comment/page', { params });
}

export function updateCommentStatus(id: number, status: number) {
  return request.put<void>(`/admin/experience/comment/${id}/status`, null, {
    params: { status },
  });
}

export function deleteAdminComment(id: number) {
  return request.delete(`/admin/experience/comment/${id}`);
}

// ========== 资料审核 ==========
export interface AdminResourceItem {
  id: number;
  title: string;
  description?: string;
  category?: string;
  subject?: string;
  pointsRequired?: number;
  uploaderId?: number;
  uploaderName?: string;
  /** 0 待审核 1 已通过 2 未通过 */
  auditStatus?: number;
  /** 兼容部分后端返回 status 字段 */
  status?: number;
  auditRemark?: string;
  createTime?: string;
}

export interface AdminResourceQuery {
  pageNum?: number;
  pageSize?: number;
  status?: number;
  keyword?: string;
  category?: string;
}

export function fetchAdminResourcePage(params: AdminResourceQuery) {
  return request.get<PageResult<AdminResourceItem>>('/admin/resource/page', { params });
}

export function auditResource(id: number, status: number, auditRemark?: string) {
  return request.post<void>(`/admin/resource/${id}/audit`, null, {
    params: { status, auditRemark },
  });
}

// 违规资料积分退款（退还下载用户积分、扣回上传者积分）
export function refundIllegalResource(id: number) {
  return request.post<void>(`/admin/resource/${id}/refund`);
}

