<template>
  <div class="user-profile-page">
    <div class="profile-container">
      <el-button link type="primary" class="back-btn" @click="$router.back()">
        <el-icon class="back-icon">
          <ArrowLeft />
        </el-icon>
        返回
      </el-button>
      <el-card v-loading="loading" shadow="hover">
        <template v-if="user">
          <div class="profile-header">
            <el-avatar :size="80" :src="avatarUrl" class="main-avatar">
              {{ (user.username || '?').charAt(0).toUpperCase() }}
            </el-avatar>
            <div class="profile-info">
              <h1 class="username">{{ user.username || '未知用户' }}</h1>
              <p v-if="user.signature" class="signature">{{ user.signature }}</p>
              <div class="profile-actions">
                <el-button
                  v-if="isViewingOthers && userStore.isLogin"
                  :type="user.isFollowing ? 'default' : 'primary'"
                  :loading="followLoading"
                  size="small"
                  @click="handleFollow"
                >
                  <el-icon class="action-icon">
                    <UserFilled />
                  </el-icon>
                  {{ user.isFollowing ? '已关注' : '关注' }}
                </el-button>
                <el-button
                  v-if="isViewingOthers"
                  size="small"
                  @click="startChat"
                >
                  <el-icon class="action-icon">
                    <ChatDotRound />
                  </el-icon>
                  发起私信
                </el-button>
                <el-button
                  v-if="isViewingOthers"
                  size="small"
                  type="danger"
                  plain
                  @click="openReportDialog"
                >
                  举报
                </el-button>
              </div>
            </div>
          </div>

          <el-dialog
            v-model="reportDialogVisible"
            title="举报用户"
            width="420px"
          >
            <el-form :model="reportForm" label-width="80px">
              <el-form-item label="被举报用户">
                <span>{{ user.username || `用户 ${user.id}` }}</span>
              </el-form-item>
              <el-form-item label="举报原因">
                <el-radio-group v-model="reportForm.reasonType">
                  <el-radio :label="1">上传资料不合法</el-radio>
                  <el-radio :label="2">资料涉嫌骗取积分</el-radio>
                  <el-radio :label="3">其他</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item v-if="reportForm.reasonType === 3" label="详细说明">
                <el-input
                  v-model="reportForm.description"
                  type="textarea"
                  :rows="3"
                  placeholder="请填写具体原因，便于管理员处理（选填）"
                />
              </el-form-item>
            </el-form>
            <template #footer>
              <el-button @click="reportDialogVisible = false">取 消</el-button>
              <el-button
                type="primary"
                :loading="reportSubmitting"
                @click="submitReport"
              >
                提 交
              </el-button>
            </template>
          </el-dialog>

          <el-tabs v-model="profileTab" class="profile-tabs">
            <el-tab-pane label="TA的经验贴" name="experiencePosts">
              <div v-loading="experiencePostsLoading" class="user-list">
                <div
                  v-for="p in experiencePostsList"
                  :key="p.id"
                  class="post-list-item"
                  @click="$router.push(`/experience/${p.id}`)"
                >
                  <span class="post-title">{{ p.title }}</span>
                  <span class="post-meta">{{ p.likeCount ?? 0 }} 点赞 · {{ p.viewCount ?? 0 }} 浏览</span>
                </div>
                <el-empty v-if="!experiencePostsLoading && experiencePostsList.length === 0" description="暂无经验贴" :image-size="60" />
                <div class="pagination-wrap">
                  <el-pagination
                    v-model:current-page="experiencePostsPageNum"
                    v-model:page-size="experiencePostsPageSize"
                    :total="experiencePostsTotal"
                    :page-sizes="[10, 20]"
                    layout="total, prev, pager, next"
                    small
                    @current-change="fetchExperiencePosts"
                    @size-change="fetchExperiencePosts"
                  />
                </div>
              </div>
            </el-tab-pane>
            <el-tab-pane label="TA的资料" name="resources">
              <div v-loading="resourcesLoading" class="user-list">
                <div
                  v-for="r in resourcesList"
                  :key="r.id"
                  class="post-list-item"
                  @click="$router.push(`/resource/${r.id}`)"
                >
                  <span class="post-title">{{ r.title }}</span>
                  <span class="post-meta">{{ r.downloadCount ?? 0 }} 下载</span>
                </div>
                <el-empty v-if="!resourcesLoading && resourcesList.length === 0" description="暂无资料" :image-size="60" />
                <div class="pagination-wrap">
                  <el-pagination
                    v-model:current-page="resourcesPageNum"
                    v-model:page-size="resourcesPageSize"
                    :total="resourcesTotal"
                    :page-sizes="[10, 20]"
                    layout="total, prev, pager, next"
                    small
                    @current-change="fetchResources"
                    @size-change="fetchResources"
                  />
                </div>
              </div>
            </el-tab-pane>
            <el-tab-pane label="TA关注的人" name="following">
              <div v-loading="followingLoading" class="user-list">
                <div v-for="u in followingList" :key="u.id" class="user-list-item" @click="$router.push(`/user/${u.id}`)">
                  <el-avatar :size="40" :src="resolveAvatarUrl(u.avatar)">
                    {{ (u.username || '?').charAt(0).toUpperCase() }}
                  </el-avatar>
                  <span class="user-name">{{ u.username || '未知' }}</span>
                </div>
                <el-empty v-if="!followingLoading && followingList.length === 0" description="暂无" :image-size="60" />
                <div class="pagination-wrap">
                  <el-pagination
                    v-model:current-page="followingPageNum"
                    v-model:page-size="followingPageSize"
                    :total="followingTotal"
                    :page-sizes="[10, 20]"
                    layout="total, prev, pager, next"
                    small
                    @current-change="fetchFollowing"
                    @size-change="fetchFollowing"
                  />
                </div>
              </div>
            </el-tab-pane>
            <el-tab-pane label="TA的粉丝" name="followers">
              <div v-loading="followersLoading" class="user-list">
                <div v-for="u in followersList" :key="u.id" class="user-list-item" @click="$router.push(`/user/${u.id}`)">
                  <el-avatar :size="40" :src="resolveAvatarUrl(u.avatar)">
                    {{ (u.username || '?').charAt(0).toUpperCase() }}
                  </el-avatar>
                  <span class="user-name">{{ u.username || '未知' }}</span>
                </div>
                <el-empty v-if="!followersLoading && followersList.length === 0" description="暂无" :image-size="60" />
                <div class="pagination-wrap">
                  <el-pagination
                    v-model:current-page="followersPageNum"
                    v-model:page-size="followersPageSize"
                    :total="followersTotal"
                    :page-sizes="[10, 20]"
                    layout="total, prev, pager, next"
                    small
                    @current-change="fetchFollowers"
                    @size-change="fetchFollowers"
                  />
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </template>
        <el-empty v-else-if="!loading" description="用户不存在或已隐藏" />
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft, ChatDotRound, UserFilled } from '@element-plus/icons-vue';
import request from '@/utils/request';
import { useUserStore } from '@/stores/user';

interface UserSimpleVO {
  id: number;
  username?: string;
  avatar?: string | null;
  signature?: string;
  [key: string]: unknown;
}

interface UserPublicInfo extends UserSimpleVO {
  isFollowing?: boolean;
}

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const loading = ref(false);
const followLoading = ref(false);
const user = ref<UserPublicInfo | null>(null);
const profileTab = ref('experiencePosts');
const followingLoading = ref(false);
const followersLoading = ref(false);
const followingList = ref<UserSimpleVO[]>([]);
const followersList = ref<UserSimpleVO[]>([]);
const followingTotal = ref(0);
const followersTotal = ref(0);
const followingPageNum = ref(1);
const followingPageSize = ref(10);
const followersPageNum = ref(1);
const followersPageSize = ref(10);

// TA 的经验贴
const experiencePostsLoading = ref(false);
const experiencePostsList = ref<{ id: number; title?: string; likeCount?: number; viewCount?: number }[]>([]);
const experiencePostsTotal = ref(0);
const experiencePostsPageNum = ref(1);
const experiencePostsPageSize = ref(10);

// TA 的资料
const resourcesLoading = ref(false);
const resourcesList = ref<{ id: number; title?: string; downloadCount?: number }[]>([]);
const resourcesTotal = ref(0);
const resourcesPageNum = ref(1);
const resourcesPageSize = ref(10);

const userId = computed(() => String(route.params.id ?? ''));

const isViewingOthers = computed(() => {
  const id = userId.value;
  const myId = userStore.userInfo?.id;
  return id && myId && Number(id) !== myId;
});

const reportDialogVisible = ref(false);
const reportSubmitting = ref(false);
const reportForm = reactive<{
  reasonType: number;
  description: string;
}>({
  reasonType: 1,
  description: '',
});

function startChat() {
  const id = userId.value;
  if (!id) return;
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录后发起私信');
    router.push({ path: '/login', query: { redirect: `/chat?userId=${id}` } });
    return;
  }
  // 直接跳到私信会话页
  router.push({ path: '/chat', query: { userId: id } });
}

function openReportDialog() {
  const id = userId.value;
  if (!id) return;
  if (!isViewingOthers.value) return;
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录后再进行举报');
    router.push({ path: '/login', query: { redirect: `/user/${id}` } });
    return;
  }
  reportDialogVisible.value = true;
}

function resolveAvatarUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
  const origin = base.replace(/\/api\/?$/, '');
  return url.startsWith('/') ? `${origin}${url}` : `${origin}/${url}`;
}

const avatarUrl = computed(() => resolveAvatarUrl(user.value?.avatar));

function parsePageData(res: unknown): { list: UserSimpleVO[]; total: number } {
  if (Array.isArray(res)) return { list: res, total: res.length };
  const raw = (res as Record<string, unknown>) ?? {};
  const list = (raw.records ?? raw.list ?? raw.content ?? []) as UserSimpleVO[];
  const total = Number(raw.total ?? raw.totalElements ?? 0);
  return { list: Array.isArray(list) ? list : [], total };
}

async function fetchUser() {
  const id = userId.value;
  if (!id || id === '-') return;
  loading.value = true;
  try {
    user.value = await request.get<UserPublicInfo>(`/user/${id}`);
  } catch {
    user.value = null;
  } finally {
    loading.value = false;
  }
}

async function handleFollow() {
  const id = userId.value;
  if (!id || !user.value) return;
  followLoading.value = true;
  try {
    const isFollowing = await request.post<boolean>(`/user/follow/${id}`);
    if (user.value) user.value.isFollowing = isFollowing;
    ElMessage.success(isFollowing ? '关注成功' : '已取关');
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  } finally {
    followLoading.value = false;
  }
}

async function fetchFollowing() {
  const id = userId.value;
  if (!id) return;
  followingLoading.value = true;
  try {
    const res = await request.get<unknown>(`/user/${id}/following`, {
      params: { pageNum: followingPageNum.value, pageSize: followingPageSize.value },
    });
    const { list, total } = parsePageData(res);
    followingList.value = list;
    followingTotal.value = total;
  } catch {
    followingList.value = [];
    followingTotal.value = 0;
  } finally {
    followingLoading.value = false;
  }
}

async function fetchFollowers() {
  const id = userId.value;
  if (!id) return;
  followersLoading.value = true;
  try {
    const res = await request.get<unknown>(`/user/${id}/followers`, {
      params: { pageNum: followersPageNum.value, pageSize: followersPageSize.value },
    });
    const { list, total } = parsePageData(res);
    followersList.value = list;
    followersTotal.value = total;
  } catch {
    followersList.value = [];
    followersTotal.value = 0;
  } finally {
    followersLoading.value = false;
  }
}

async function fetchExperiencePosts() {
  const id = userId.value;
  if (!id) return;
  experiencePostsLoading.value = true;
  try {
    const res = await request.get<unknown>(`/user/${id}/experience-posts`, {
      params: { pageNum: experiencePostsPageNum.value, pageSize: experiencePostsPageSize.value },
    });
    const { list, total } = parsePageData(res);
    experiencePostsList.value = list;
    experiencePostsTotal.value = total;
  } catch {
    experiencePostsList.value = [];
    experiencePostsTotal.value = 0;
  } finally {
    experiencePostsLoading.value = false;
  }
}

async function fetchResources() {
  const id = userId.value;
  if (!id) return;
  resourcesLoading.value = true;
  try {
    const res = await request.get<unknown>(`/user/${id}/resources`, {
      params: { pageNum: resourcesPageNum.value, pageSize: resourcesPageSize.value },
    });
    const { list, total } = parsePageData(res);
    resourcesList.value = list;
    resourcesTotal.value = total;
  } catch {
    resourcesList.value = [];
    resourcesTotal.value = 0;
  } finally {
    resourcesLoading.value = false;
  }
}

async function submitReport() {
  if (!user.value) return;
  if (!reportForm.reasonType) {
    ElMessage.warning('请选择举报原因');
    return;
  }
  reportSubmitting.value = true;
  try {
    await request.post('/user/report', {
      reportedUserId: user.value.id,
      reasonType: reportForm.reasonType,
      description: reportForm.description || undefined,
    });
    ElMessage.success('举报已提交，请等待管理员处理');
    reportDialogVisible.value = false;
    reportForm.reasonType = 1;
    reportForm.description = '';
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '举报失败，请稍后重试');
  } finally {
    reportSubmitting.value = false;
  }
}

onMounted(async () => {
  await fetchUser();
  if (user.value) {
    fetchFollowing();
    fetchExperiencePosts();
  }
});
watch(userId, async () => {
  await fetchUser();
  if (user.value) {
    followingPageNum.value = 1;
    followersPageNum.value = 1;
    experiencePostsPageNum.value = 1;
    resourcesPageNum.value = 1;
    experiencePostsList.value = [];
    resourcesList.value = [];
    fetchFollowing();
    fetchExperiencePosts();
  }
});
watch(profileTab, (tab) => {
  if (tab === 'followers' && user.value && followersList.value.length === 0) fetchFollowers();
  if (tab === 'experiencePosts' && user.value && experiencePostsList.value.length === 0) fetchExperiencePosts();
  if (tab === 'resources' && user.value && resourcesList.value.length === 0) fetchResources();
});
</script>

<style scoped>
.user-profile-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px;
}
.profile-container {
  max-width: 700px;
  margin: 0 auto;
}
.back-btn {
  margin-bottom: 16px;
}

.back-icon {
  margin-right: 4px;
}
.profile-header {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}
.main-avatar {
  background: var(--el-color-primary-light-5);
  color: var(--el-color-primary);
}
.profile-info {
  flex: 1;
}
.username {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 600;
}
.signature {
  margin: 0 0 12px;
  color: #6b7280;
  font-size: 14px;
}
.profile-actions {
  margin-top: 12px;
}

.action-icon {
  margin-right: 4px;
  vertical-align: middle;
}
.profile-tabs {
  margin-top: 24px;
}
.user-list {
  min-height: 120px;
  padding: 12px 0;
}
.user-list-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  cursor: pointer;
  border-bottom: 1px solid #f3f4f6;
}
.user-list-item:hover {
  background: #f9fafb;
}
.user-name {
  font-size: 14px;
}
.pagination-wrap {
  margin-top: 16px;
}

.post-list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;
  cursor: pointer;
}
.post-list-item:hover {
  background: #f9fafb;
}
.post-title {
  font-size: 14px;
  color: #111827;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: 12px;
}
.post-meta {
  font-size: 12px;
  color: #9ca3af;
  flex-shrink: 0;
}
</style>
