<template>
  <div class="experience-page">
    <div class="experience-container">
      <div class="experience-header">
        <div class="header-top">
          <el-button type="primary" link class="back-link" @click="router.push('/')">
            <el-icon class="back-icon">
              <ArrowLeft />
            </el-icon>
            返回首页
          </el-button>
          <el-button type="primary" @click="goPublish">发布经验</el-button>
        </div>
        <h2 class="experience-title">经验分享</h2>
        <span class="experience-subtitle">考研上岸学长学姐的经验贴，支持按分类、关键词、作者筛选</span>
      </div>

      <el-card shadow="never" class="search-card">
        <el-form :inline="true" :model="queryForm" class="search-form">
          <el-form-item label="分类">
            <el-select
              v-model="queryForm.category"
              placeholder="全部分类"
              clearable
              style="width: 140px"
            >
              <el-option label="备考规划" value="备考规划" />
              <el-option label="专业课经验" value="专业课经验" />
              <el-option label="公共课经验" value="公共课经验" />
              <el-option label="复试经验" value="复试经验" />
              <el-option label="心态调整" value="心态调整" />
              <el-option label="院校选择" value="院校选择" />
              <el-option label="其他" value="其他" />
            </el-select>
          </el-form-item>
          <el-form-item label="关键词">
            <el-input
              v-model="queryForm.keyword"
              placeholder="搜索标题或内容"
              clearable
              style="width: 200px"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item v-if="authorId" label="作者">
            <el-tag type="info">仅显示该作者</el-tag>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <el-card shadow="hover" class="list-card">
        <el-skeleton :loading="loading" animated :rows="6">
          <template #default>
            <div v-if="postList.length === 0" class="empty-wrap">
              <el-empty description="暂无经验贴" />
            </div>
            <div v-else class="post-list">
              <div
                v-for="item in postList"
                :key="item.id"
                class="post-item"
                @click="goDetail(item.id)"
              >
                <div class="item-main">
                  <h3 class="item-title">
                    <el-tag v-if="item.isTop" type="danger" size="small" effect="dark" class="badge-top">置顶</el-tag>
                    <el-tag v-if="item.isEssence" type="warning" size="small" effect="dark" class="badge-essence">精华</el-tag>
                    {{ item.title }}
                  </h3>
                  <p v-if="item.content" class="item-summary">{{ truncate(item.content, 120) }}</p>
                  <div class="item-meta">
                    <el-tag v-if="item.category" size="small" type="info">{{ item.category }}</el-tag>
                    <router-link
                      v-if="item.authorId"
                      :to="`/user/${item.authorId}`"
                      class="author-link"
                      @click.stop
                    >
                      <el-avatar v-if="item.authorAvatar" :size="24" :src="resolveAvatar(item.authorAvatar)" />
                      <el-avatar v-else :size="24">{{ (item.authorName || '?').charAt(0) }}</el-avatar>
                      {{ item.authorName || '匿名' }}
                    </router-link>
                    <span class="meta-time">{{ formatTime(item.createTime) }}</span>
                  </div>
                  <div class="item-stats">
                    <span class="stat-item">
                      <el-icon><View /></el-icon>
                      {{ item.viewCount ?? 0 }}
                    </span>
                    <span class="stat-item">
                      <el-icon><Star /></el-icon>
                      {{ item.likeCount ?? 0 }}
                    </span>
                    <span class="stat-item">
                      <el-icon><Collection /></el-icon>
                      {{ item.collectCount ?? 0 }}
                    </span>
                    <span class="stat-item">
                      <el-icon><ChatDotRound /></el-icon>
                      {{ item.commentCount ?? 0 }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </el-skeleton>

        <div class="pagination-wrap">
          <el-pagination
            v-model:current-page="pagination.pageNum"
            v-model:page-size="pagination.pageSize"
            background
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
            :page-sizes="[10, 20, 30, 50]"
            :hide-on-single-page="true"
            @current-change="fetchList"
            @size-change="handleSizeChange"
          />
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { View, Star, Collection, ChatDotRound, ArrowLeft } from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/user';
import {
  fetchExperiencePostPage,
  parsePageData,
  type ExperiencePostVO,
  type PageResult,
} from '@/api/experience';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const authorId = computed(() => {
  const id = route.query.authorId;
  return id ? Number(id) : undefined;
});

const loading = ref(false);
const postList = ref<ExperiencePostVO[]>([]);

const queryForm = reactive({
  category: '',
  keyword: '',
});

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

function resolveAvatar(url: string | null | undefined): string {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
  const origin = base.replace(/\/api\/?$/, '');
  return url.startsWith('/') ? `${origin}${url}` : `${origin}/${url}`;
}

function truncate(text: string, len: number): string {
  if (!text || text.length <= len) return text;
  return text.slice(0, len) + '...';
}

function formatTime(time?: string): string {
  if (!time) return '-';
  try {
    const date = new Date(time);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return time;
  }
}

async function fetchList() {
  try {
    loading.value = true;
    const res = await fetchExperiencePostPage({
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
      category: queryForm.category || undefined,
      keyword: queryForm.keyword || undefined,
      authorId: authorId.value,
    });

    const parsed = parsePageData(res as PageResult<ExperiencePostVO>, pagination);
    // 同步后端返回的 current/size（若有），避免 v-model 与数据不一致
    pagination.pageNum = parsed.current || pagination.pageNum;
    pagination.pageSize = parsed.size || pagination.pageSize;

    const rawList = parsed.list || [];
    const pageSize = pagination.pageSize;
    const pageNum = pagination.pageNum;

    // total 为 0 但列表有数据时，用列表长度兜底，避免分页器显示异常导致无法点击/跳转
    pagination.total = parsed.total > 0 ? parsed.total : rawList.length;

    // 先排序再切片：避免“置顶/精华”因为切片导致不在当前页
    const sorted = [...rawList].sort((a, b) => {
      const aTop = a.isTop ? 1 : 0;
      const bTop = b.isTop ? 1 : 0;
      if (aTop !== bTop) return bTop - aTop;
      return 0;
    });
    const start = (pageNum - 1) * pageSize;
    const list = sorted.length > pageSize ? sorted.slice(start, start + pageSize) : sorted;
    postList.value = list;

    const totalPages = Math.max(1, Math.ceil((pagination.total || 0) / (pagination.pageSize || 10)));
    if (pagination.pageNum > totalPages) {
      pagination.pageNum = 1;
      fetchList();
      return;
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : '获取经验贴列表失败';
    ElMessage.error(msg);
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  pagination.pageNum = 1;
  fetchList();
}

function handleReset() {
  queryForm.category = '';
  queryForm.keyword = '';
  pagination.pageNum = 1;
  fetchList();
}

function handleSizeChange() {
  pagination.pageNum = 1;
  fetchList();
}

function goDetail(id: number) {
  router.push(`/experience/${id}`);
}

function goPublish() {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录后发布经验');
    router.push({ path: '/login', query: { redirect: '/experience' } });
    return;
  }
  router.push('/experience/publish');
}

onMounted(() => {
  fetchList();
});
</script>

<style scoped>
.experience-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px 12px;
}

.experience-container {
  max-width: 1200px;
  margin: 0 auto;
}

.experience-header {
  margin-bottom: 16px;
}

.header-top {
  margin-bottom: 6px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
}

.back-icon {
  font-size: 16px;
}

.experience-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #111827;
}

.experience-subtitle {
  font-size: 13px;
  color: #6b7280;
}

.search-card {
  margin-bottom: 16px;
}

.search-form {
  margin-bottom: -18px;
}

.list-card {
  border-radius: 10px;
}

.post-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.post-item {
  padding: 20px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.post-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-color: #4f46e5;
}

.item-main {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.item-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  color: #111827;
  line-height: 1.4;
}

.item-summary {
  margin: 0;
  font-size: 14px;
  color: #6b7280;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.author-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--el-color-primary);
  text-decoration: none;
  font-size: 14px;
}
.author-link:hover {
  text-decoration: underline;
}

.meta-time {
  font-size: 12px;
  color: #9ca3af;
}

.item-stats {
  display: flex;
  gap: 20px;
  font-size: 13px;
  color: #9ca3af;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.badge-top,
.badge-essence {
  flex-shrink: 0;
}

.empty-wrap {
  padding: 40px 0;
}

.pagination-wrap {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .pagination-wrap {
    justify-content: center;
  }
}
</style>
