<template>
  <div class="news-page">
    <div class="news-container">
      <div class="news-header">
        <div class="header-top">
          <el-button type="primary" link class="back-link" @click="router.push('/')">
            <el-icon class="back-icon">
              <ArrowLeft />
            </el-icon>
            返回首页
          </el-button>
        </div>
        <h2 class="news-title">资讯中心</h2>
        <span class="news-subtitle">分数线 / 招生简章 / 考研政策 / 复试通知 / 调剂信息 /院校动态 / 备考指南</span>
      </div>

      <el-card shadow="never" class="search-card">
        <el-form :inline="true" :model="queryForm" class="search-form">
          <el-form-item label="分类">
            <el-select
              v-model="queryForm.category"
              placeholder="全部分类"
              clearable
              style="width: 180px"
            >
              <el-option label="分数线" value="分数线" />
              <el-option label="招生简章" value="招生简章" />
              <el-option label="考研政策" value="考研政策" />
              <el-option label="复试通知" value="复试通知" />
              <el-option label="调剂信息" value="调剂信息" />
              <el-option label="院校动态" value="院校动态" />
              <el-option label="备考指南" value="备考指南" />
            </el-select>
          </el-form-item>
          <el-form-item label="关键字">
            <el-input
              v-model="queryForm.keyword"
              placeholder="请输入资讯标题关键字"
              clearable
              style="width: 260px"
              @keyup.enter="handleSearch"
            />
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
            <div v-if="newsList.length === 0" class="empty-wrap">
              <el-empty description="暂无资讯数据" />
            </div>
            <div v-else class="news-list">
              <div
                v-for="item in newsList"
                :key="item.id"
                class="news-item"
                @click="goDetail(item.id)"
              >
                <div class="item-main">
                  <h3 class="item-title">{{ item.title }}</h3>
                  <p class="item-summary">{{ item.summary || '暂无摘要' }}</p>
                  <div class="item-meta">
                    <el-tag size="small" type="info">{{ item.category || '未分类' }}</el-tag>
                    <span>{{ formatTime(item.createTime) }}</span>
                  </div>
                </div>
                <div class="item-right">
                  <span class="view-count">浏览 {{ item.viewCount ?? 0 }}</span>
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
            @current-change="fetchNewsList"
            @size-change="handleSizeChange"
          />
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft } from '@element-plus/icons-vue';
import request from '@/utils/request';

interface NewsItem {
  id: number;
  title: string;
  summary?: string;
  content?: string;
  category?: string;
  viewCount?: number;
  createTime?: string;
}

interface PageResult<T> {
  records?: T[];
  list?: T[];
  total?: number;
  current?: number;
  pageNum?: number;
  size?: number;
  pageSize?: number;
}

const router = useRouter();
const loading = ref(false);
const newsList = ref<NewsItem[]>([]);

const queryForm = reactive({
  category: '',
  keyword: '',
});

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

const parsePageData = (input: unknown) => {
  if (Array.isArray(input)) {
    return { list: input as NewsItem[], total: input.length, current: pagination.pageNum, size: pagination.pageSize };
  }
  if (!input || typeof input !== 'object') {
    return { list: [] as NewsItem[], total: 0, current: pagination.pageNum, size: pagination.pageSize };
  }

  const raw = input as Record<string, unknown>;
  const page = (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
    ? (raw.data as Record<string, unknown>)
    : raw) as Record<string, unknown>;

  const list = (page.records ?? page.list ?? page.content ?? page.result ?? []) as NewsItem[];
  const total = Number(
    page.total ?? page.totalElements ?? page.totalCount ?? page.total_count ?? page.totalRecords ?? 0
  );
  const current = Number(page.current ?? page.pageNum ?? pagination.pageNum);
  const size = Number(page.size ?? page.pageSize ?? pagination.pageSize);

  return {
    list: Array.isArray(list) ? list : [],
    total: Number.isFinite(total) ? total : 0,
    current: Number.isFinite(current) && current > 0 ? current : pagination.pageNum,
    size: Number.isFinite(size) && size > 0 ? size : pagination.pageSize,
  };
};

const fetchNewsList = async () => {
  try {
    loading.value = true;
    const pageSize = pagination.pageSize;
    const pageNum = pagination.pageNum;
    const res = await request.get<PageResult<NewsItem> | NewsItem[]>('/news/page', {
      params: {
        pageNum,
        pageSize,
        // 兼容 Spring Pageable：page 为 0-based
        page: pageNum - 1,
        size: pageSize,
        current: pageNum,
        category: queryForm.category || undefined,
        keyword: queryForm.keyword || undefined,
      },
    });

    const parsed = parsePageData(res);
    // 若后端返回超过 pageSize 条，仅展示当前页应显示的条数
    const list = parsed.list || [];
    const start = (pageNum - 1) * pageSize;
    newsList.value = list.length > pageSize ? list.slice(start, start + pageSize) : list;
    // total 为 0 但列表有数据时，用列表长度兜底，避免分页器显示异常导致无法点击
    pagination.total = parsed.total > 0 ? parsed.total : list.length;

    const totalPages = Math.max(1, Math.ceil((pagination.total || 0) / (pagination.pageSize || 10)));
    if (pagination.pageNum > totalPages) {
      pagination.pageNum = 1;
      fetchNewsList();
      return;
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : '获取资讯列表失败';
    ElMessage.error(msg);
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pagination.pageNum = 1;
  fetchNewsList();
};

const handleReset = () => {
  queryForm.category = '';
  queryForm.keyword = '';
  pagination.pageNum = 1;
  fetchNewsList();
};

const handleSizeChange = () => {
  pagination.pageNum = 1;
  fetchNewsList();
};

const goDetail = (id: number) => {
  router.push(`/news/${id}`);
};

const formatTime = (time?: string) => {
  if (!time) return '-';
  const date = new Date(time);
  if (Number.isNaN(date.getTime())) return time;
  return date.toLocaleString();
};

onMounted(() => {
  fetchNewsList();
});
</script>

<style scoped>
.news-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px 12px;
}

.news-container {
  max-width: 1200px;
  margin: 0 auto;
}

.news-header {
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

.news-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #111827;
}

.news-subtitle {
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

.news-list {
  display: flex;
  flex-direction: column;
}

.news-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 8px;
  border-bottom: 1px solid #eef0f3;
  cursor: pointer;
  transition: background-color 0.2s;
}

.news-item:hover {
  background: #f9fbff;
}

.item-main {
  flex: 1;
}

.item-title {
  margin: 0 0 6px;
  font-size: 17px;
  color: #1f2937;
}

.item-summary {
  margin: 0 0 8px;
  color: #6b7280;
  font-size: 14px;
}

.item-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #9ca3af;
  font-size: 12px;
}

.item-right {
  display: flex;
  align-items: flex-end;
}

.view-count {
  color: #9ca3af;
  font-size: 12px;
  white-space: nowrap;
}

.empty-wrap {
  padding: 24px 0;
}

.pagination-wrap {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .pagination-wrap {
    justify-content: center;
  }
}
</style>

