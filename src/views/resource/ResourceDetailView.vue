<template>
  <div class="detail-page">
    <div class="detail-container">
      <el-card shadow="hover" class="detail-card">
        <template #header>
          <div class="card-header">
            <el-button link type="primary" class="back-link" @click="router.push('/resources')">
              <el-icon class="back-icon">
                <ArrowLeft />
              </el-icon>
              返回资料列表
            </el-button>
          </div>
        </template>

        <el-skeleton :loading="loading" animated :rows="8">
          <template #default>
            <div v-if="detail" class="detail-content">
              <div class="detail-main">
                <div class="detail-left">
                  <div class="cover-section">
                    <el-image
                      v-if="detail.coverImage"
                      :src="detail.coverImage"
                      :alt="detail.title"
                      fit="cover"
                      class="cover-image"
                      :preview-src-list="[detail.coverImage]"
                    />
                    <div v-else class="cover-placeholder">
                      <el-icon :size="60"><Document /></el-icon>
                      <p>暂无封面</p>
                    </div>
                  </div>
                </div>
                <div class="detail-right">
                  <h1 class="title">{{ detail.title }}</h1>
                  <p class="description">{{ detail.description || '暂无描述' }}</p>
                  <div class="meta-tags">
                    <el-tag v-if="detail.category" size="small" type="info">
                      {{ detail.category }}
                    </el-tag>
                    <el-tag v-if="detail.subject" size="small" type="success">
                      {{ detail.subject }}
                    </el-tag>
                    <span v-if="detail.schoolName" class="meta-text">
                      <el-icon><School /></el-icon>
                      {{ detail.schoolName }}
                    </span>
                  </div>
                  <div class="stats">
                    <div class="stat-item">
                      <el-icon><Download /></el-icon>
                      <span>下载 {{ detail.downloadCount ?? 0 }}</span>
                    </div>
                    <div class="stat-item">
                      <el-icon><View /></el-icon>
                      <span>浏览 {{ detail.viewCount ?? 0 }}</span>
                    </div>
                    <div class="stat-item">
                      <el-icon><Star /></el-icon>
                      <span>点赞 {{ detail.likeCount ?? 0 }}</span>
                    </div>
                    <div class="stat-item">
                      <el-icon><Collection /></el-icon>
                      <span>收藏 {{ detail.collectCount ?? 0 }}</span>
                    </div>
                  </div>
                  <div class="file-info">
                    <div class="info-item">
                      <span class="info-label">文件类型：</span>
                      <span class="info-value">{{ detail.fileType?.toUpperCase() || '未知' }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">文件大小：</span>
                      <span class="info-value">{{ formatFileSize(detail.fileSize) }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">所需积分：</span>
                      <span class="info-value points">
                        {{ detail.pointsRequired && detail.pointsRequired > 0 ? detail.pointsRequired + ' 积分' : '免费' }}
                      </span>
                    </div>
                    <div v-if="detail.uploaderId" class="info-item">
                      <span class="info-label">上传人：</span>
                      <span class="info-value">
                        <router-link
                          :to="`/user/${detail.uploaderId}`"
                          class="uploader-link"
                          @click.stop
                        >
                          <el-avatar v-if="detail.uploaderAvatar" :size="20" :src="detail.uploaderAvatar" class="uploader-avatar" />
                          {{ detail.uploaderName || '未知用户' }}
                        </router-link>
                      </span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">上传时间：</span>
                      <span class="info-value">{{ formatTime(detail.createTime) }}</span>
                    </div>
                    <template v-if="detail.submitTime != null || detail.auditStatus != null">
                      <div class="info-item">
                        <span class="info-label">提交时间：</span>
                        <span class="info-value">{{ formatTime(detail.submitTime) }}</span>
                      </div>
                      <!-- <div class="info-item">
                        <span class="info-label">审核状态：</span>
                        <span class="info-value">
                          <el-tag v-if="detail.auditStatus === 0" type="warning" size="small">待审核</el-tag>
                          <el-tag v-else-if="detail.auditStatus === 1" type="success" size="small">已通过</el-tag>
                          <el-tag v-else-if="detail.auditStatus === 2" type="danger" size="small">未通过</el-tag>
                          <span v-else>-</span>
                        </span>
                      </div> -->
                      <div v-if="detail.auditTime" class="info-item">
                        <span class="info-label">审核时间：</span>
                        <span class="info-value">{{ formatTime(detail.auditTime) }}</span>
                      </div>
                      <div v-if="detail.auditRemark" class="info-item">
                        <span class="info-label">审核备注：</span>
                        <span class="info-value">{{ detail.auditRemark }}</span>
                      </div>
                    </template>
                  </div>
                  <div class="action-buttons">
                    <el-button
                      type="primary"
                      size="large"
                      :loading="downloading"
                      :disabled="!isPassed(detail)"
                      @click="handleDownload"
                    >
                      <el-icon><Download /></el-icon>
                      {{ downloading ? '下载中...' : (isPassed(detail) ? '立即下载' : '仅通过后可下载') }}
                    </el-button>
                    <el-button
                      :type="(detail.isLiked ?? detail.liked) ? 'primary' : 'default'"
                      size="large"
                      :loading="liking"
                      :disabled="!userStore.isLogin"
                      @click.prevent.stop="handleLike"
                    >
                      <el-icon><Star /></el-icon>
                      {{ liking ? '...' : ((detail.isLiked ?? detail.liked) ? '已点赞' : '点赞') }} {{ detail.likeCount ?? 0 }}
                    </el-button>
                    <el-button
                      :type="(detail.isCollected ?? detail.collected) ? 'primary' : 'default'"
                      size="large"
                      :loading="collecting"
                      :disabled="!userStore.isLogin"
                      @click.prevent.stop="handleCollect"
                    >
                      <el-icon><Collection /></el-icon>
                      {{ collecting ? '...' : ((detail.isCollected ?? detail.collected) ? '已收藏' : '收藏') }} {{ detail.collectCount ?? 0 }}
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
            <el-empty v-else description="未获取到资料详情" />
          </template>
        </el-skeleton>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import {
  Document,
  Download,
  View,
  Star,
  Collection,
  School,
  ArrowLeft,
} from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/user';
import request from '@/utils/request';

// 与后端 ResourceVO 一致：审核与当前用户是否收藏/点赞
interface ResourceDetail {
  id: number;
  title: string;
  description?: string;
  category?: string;
  subject?: string;
  schoolId?: number;
  schoolName?: string;
  majorId?: number;
  fileUrl?: string;
  fileSize?: number;
  fileType?: string;
  coverImage?: string;
  uploaderId?: number;
  uploaderName?: string;
  uploaderAvatar?: string;
  downloadCount?: number;
  viewCount?: number;
  likeCount?: number;
  collectCount?: number;
  /** 当前用户是否已点赞（后端 User JSON 维护） */
  isLiked?: boolean;
  /** 当前用户是否已收藏 */
  isCollected?: boolean;
  /** 兼容旧字段名 */
  liked?: boolean;
  collected?: boolean;
  pointsRequired?: number;
  status?: number;
  /** 提交时间 */
  submitTime?: string;
  /** 0 待审核 / 1 通过 / 2 不通过 */
  auditStatus?: number;
  /** 审核时间 */
  auditTime?: string;
  auditRemark?: string;
  createTime?: string;
  updateTime?: string;
}

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const loading = ref(false);
const downloading = ref(false);
const liking = ref(false);
const collecting = ref(false);
const detail = ref<ResourceDetail | null>(null);

const fetchDetail = async () => {
  const id = Number(route.params.id);
  if (!id) {
    ElMessage.error('资料 ID 无效');
    return;
  }

  try {
    loading.value = true;
    const res = await request.get<ResourceDetail>(`/resource/${id}`);
    detail.value = res;
  } catch (error) {
    const msg = error instanceof Error ? error.message : '获取资料详情失败';
    ElMessage.error(msg);
  } finally {
    loading.value = false;
  }
};

const formatTime = (time?: string) => {
  if (!time) return '-';
  try {
    const date = new Date(time);
    if (Number.isNaN(date.getTime())) return time;
    return date.toLocaleString('zh-CN');
  } catch {
    return time;
  }
};

const formatFileSize = (bytes?: number): string => {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/** 是否已通过：auditStatus === 1，或兼容旧 status === 1 */
const isPassed = (d: ResourceDetail | null): boolean => {
  if (!d) return false;
  if (d.auditStatus != null) return d.auditStatus === 1;
  return d.status === 1;
};

/** 从后端返回值中解析出下载地址（支持字符串或 { url } / { fileUrl }） */
function resolveDownloadUrl(res: unknown): string | null {
  if (typeof res === 'string' && res) return res;
  if (res && typeof res === 'object') {
    const o = res as Record<string, unknown>;
    const u = o.url ?? o.fileUrl;
    if (typeof u === 'string' && u) return u;
  }
  return null;
}

/** 将相对地址转为同源绝对地址 */
function toAbsoluteUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
  const origin = base.replace(/\/api\/?$/, '');
  return url.startsWith('/') ? `${origin}${url}` : `${origin}/${url}`;
}

const handleDownload = async () => {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录');
    router.push({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }

  const id = detail.value?.id;
  if (!id) {
    ElMessage.error('资料 ID 无效');
    return;
  }

  try {
    downloading.value = true;
    const res = await request.get<unknown>(`/resource/${id}/download`);
    const fileUrl = resolveDownloadUrl(res);
    if (!fileUrl) {
      ElMessage.error('下载失败：后端未返回下载地址');
      return;
    }
    const href = toAbsoluteUrl(fileUrl);

    const link = document.createElement('a');
    link.href = href;
    link.download = detail.value?.title || 'download';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    ElMessage.success('下载已触发');

    await fetchDetail();
  } catch (error) {
    const msg = error instanceof Error ? error.message : '下载失败';
    ElMessage.error(msg);

    if (msg.includes('积分不足')) {
      ElMessage.warning('积分不足，无法下载。请前往个人中心充值积分。');
    } else if (msg.includes('404') || msg.includes('Not Found') || msg.includes('未实现')) {
      ElMessage.info('下载接口可能尚未实现，请确认后端已提供 GET /api/resource/:id/download 并返回下载地址。');
    }
  } finally {
    downloading.value = false;
  }
};

const handleLike = async () => {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录');
    router.push({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }
  const id = detail.value?.id;
  if (!id) return;
  try {
    liking.value = true;
    const liked = await request.post<boolean>(`/resource/${id}/like`);
    if (detail.value) {
      detail.value.liked = liked;
      detail.value.isLiked = liked;
      detail.value.likeCount = (detail.value.likeCount ?? 0) + (liked ? 1 : -1);
    }
    ElMessage.success(liked ? '点赞成功' : '已取消点赞');
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '操作失败');
  } finally {
    liking.value = false;
  }
};

const handleCollect = async () => {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录');
    router.push({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }
  const id = detail.value?.id;
  if (!id) return;
  try {
    collecting.value = true;
    const collected = await request.post<boolean>(`/resource/${id}/collect`);
    if (detail.value) {
      detail.value.collected = collected;
      detail.value.isCollected = collected;
      detail.value.collectCount = (detail.value.collectCount ?? 0) + (collected ? 1 : -1);
    }
    ElMessage.success(collected ? '收藏成功' : '已取消收藏');
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '操作失败');
  } finally {
    collecting.value = false;
  }
};

onMounted(() => {
  fetchDetail();
});
</script>

<style scoped>
.detail-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px 12px;
}

.detail-container {
  max-width: 1200px;
  margin: 0 auto;
}

.detail-card {
  border-radius: 10px;
}

.card-header {
  display: flex;
  align-items: center;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.back-icon {
  font-size: 16px;
}

.detail-content {
  padding: 20px 0;
}

.detail-main {
  display: flex;
  gap: 30px;
}

.detail-left {
  flex-shrink: 0;
}

.cover-section {
  width: 400px;
}

.cover-image {
  width: 100%;
  height: 500px;
  border-radius: 8px;
  object-fit: cover;
  cursor: pointer;
}

.cover-placeholder {
  width: 100%;
  height: 500px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
  border-radius: 8px;
  color: #9ca3af;
}

.cover-placeholder p {
  margin: 12px 0 0;
  font-size: 14px;
}

.detail-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.title {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.4;
  color: #111827;
}

.description {
  margin: 0;
  font-size: 15px;
  line-height: 1.6;
  color: #6b7280;
}

.meta-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.meta-text {
  font-size: 14px;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 4px;
}

.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #6b7280;
}

.file-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  background: #f9fafb;
  border-radius: 8px;
}

.uploader-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--el-color-primary);
  text-decoration: none;
}
.uploader-link:hover {
  text-decoration: underline;
}
.uploader-avatar {
  vertical-align: middle;
}

.info-item {
  display: flex;
  align-items: center;
  font-size: 14px;
}

.info-label {
  color: #6b7280;
  min-width: 90px;
}

.info-value {
  color: #111827;
  font-weight: 500;
}

.info-value.points {
  color: #f59e0b;
  font-weight: 600;
}

.action-buttons {
  margin-top: 10px;
}

@media (max-width: 968px) {
  .detail-main {
    flex-direction: column;
  }

  .cover-section {
    width: 100%;
  }

  .cover-image,
  .cover-placeholder {
    height: 300px;
  }
}
</style>
