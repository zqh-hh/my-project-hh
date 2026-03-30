<template>
  <div class="detail-page">
    <div class="detail-container">
      <el-card shadow="hover" class="detail-card">
        <template #header>
          <div class="card-header">
            <el-button link type="primary" class="back-link" @click="router.push('/news')">
              <el-icon class="back-icon">
                <ArrowLeft />
              </el-icon>
              返回资讯列表
            </el-button>
          </div>
        </template>

        <el-skeleton :loading="loading" animated :rows="8">
          <template #default>
            <div v-if="detail" class="detail-content">
              <h1 class="title">{{ detail.title }}</h1>
              <div class="meta">
                <el-tag size="small" type="info">{{ detail.category || '未分类' }}</el-tag>
                <span>发布时间：{{ formatTime(detail.createTime) }}</span>
                <span>浏览：{{ detail.viewCount ?? 0 }}</span>
              </div>
              <el-divider />
              <div class="content">
                <template v-if="contentParagraphs.length">
                  <p v-for="(p, idx) in contentParagraphs" :key="idx" class="paragraph">
                    {{ p }}
                  </p>
                </template>
                <p v-else class="empty-text">暂无正文内容</p>
              </div>
            </div>
            <el-empty v-else description="未获取到资讯详情" />
          </template>
        </el-skeleton>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft } from '@element-plus/icons-vue';
import request from '@/utils/request';

interface NewsDetail {
  id: number;
  title: string;
  content?: string;
  category?: string;
  viewCount?: number;
  createTime?: string;
}

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const detail = ref<NewsDetail | null>(null);

const contentParagraphs = computed(() => {
  const raw = detail.value?.content || '';
  if (!raw) return [];
  return raw
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
});

const fetchDetail = async () => {
  const id = Number(route.params.id);
  if (!id) {
    ElMessage.error('资讯 ID 无效');
    return;
  }

  try {
    loading.value = true;
    const res = await request.get<NewsDetail>(`/news/${id}`);
    detail.value = res;
  } catch (error) {
    const msg = error instanceof Error ? error.message : '获取资讯详情失败';
    ElMessage.error(msg);
  } finally {
    loading.value = false;
  }
};

const formatTime = (time?: string) => {
  if (!time) return '-';
  const date = new Date(time);
  if (Number.isNaN(date.getTime())) return time;
  return date.toLocaleString();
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
  max-width: 1000px;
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

.title {
  margin: 0 0 10px;
  font-size: 30px;
  line-height: 1.35;
  color: #111827;
}

.meta {
  display: flex;
  gap: 12px;
  align-items: center;
  color: #6b7280;
  font-size: 13px;
  flex-wrap: wrap;
}

.content {
  color: #1f2937;
  line-height: 1.85;
  font-size: 15px;
  word-break: break-word;
}

.paragraph {
  margin: 0 0 12px;
  text-indent: 2em;
}

.empty-text {
  color: #9ca3af;
}
</style>
