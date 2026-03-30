<template>
  <div class="school-page">
    <div class="school-container">
      <div class="school-header">
        <div class="header-top">
          <el-button type="primary" link class="back-link" @click="router.push('/')">
            <el-icon class="back-icon">
              <ArrowLeft />
            </el-icon>
            返回首页
          </el-button>
        </div>
        <h2 class="school-title">院校信息库</h2>
        <span class="school-subtitle">按地区 / 院校类型 / 院校名称筛选查找目标院校</span>
      </div>

      <el-card shadow="never" class="search-card">
        <el-form :inline="true" :model="queryForm" class="search-form">
          <el-form-item label="省份">
            <el-input
              v-model="queryForm.province"
              placeholder="请输入省份"
              clearable
              style="width: 180px"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item label="城市">
            <el-input
              v-model="queryForm.city"
              placeholder="请输入城市"
              clearable
              style="width: 180px"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item label="院校类型">
            <el-select
              v-model="queryForm.type"
              placeholder="全部类型"
              clearable
              style="width: 160px"
            >
              <el-option label="985" value="985" />
              <el-option label="211" value="211" />
              <el-option label="双一流" value="双一流" />
              <el-option label="普通本科" value="普通本科" />
            </el-select>
          </el-form-item>
          <el-form-item label="院校名称">
            <el-input
              v-model="queryForm.keyword"
              placeholder="请输入院校名称"
              clearable
              style="width: 220px"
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
            <div v-if="schoolList.length === 0" class="empty-wrap">
              <el-empty description="暂无院校数据" />
            </div>
            <div v-else>
              <el-table
                :data="schoolList"
                border
                class="school-table"
                @row-click="handleRowClick"
              >
              <el-table-column label="院校LOGO" width="100" align="center">
                  <template #default="scope">
                    <el-image
                      v-if="scope.row.logo"
                      :src="scope.row.logo"
                      :alt="scope.row.name || scope.row.schoolName || '院校LOGO'"
                      fit="contain"
                      class="school-logo"
                      :preview-src-list="[scope.row.logo]"
                      :preview-teleported="true"
                    />
                    <span v-else class="no-logo">-</span>
                  </template>
                </el-table-column>
                <el-table-column label="院校名称" min-width="180">
                  <template #default="scope">
                    {{ scope.row.name || scope.row.schoolName || scope.row.universityName || '未知' }}
                  </template>
                </el-table-column>

                <el-table-column prop="schoolCode" label="院校代码" width="110" />
                <el-table-column prop="province" label="省份" width="90" />
                <el-table-column prop="city" label="城市" width="90" />
                <el-table-column prop="type" label="院校类型" width="100" />
                <el-table-column prop="property" label="性质" width="90" />

                <el-table-column label="简介" min-width="260">
                  <template #default="scope">
                    <span class="intro-text">
                      {{ scope.row.intro || '暂无简介' }}
                    </span>
                  </template>
                </el-table-column>
                <el-table-column label="官网" min-width="160">
                  <template #default="scope">
                    <a
                      v-if="scope.row.website"
                      :href="scope.row.website"
                      class="link"
                      target="_blank"
                      rel="noopener noreferrer"
                      @click.stop
                    >
                      访问官网
                    </a>
                    <span v-else>-</span>
                  </template>
                </el-table-column>
                <el-table-column prop="viewCount" label="浏览量" width="90" />
                <el-table-column label="操作" width="120" fixed="right">
                  <template #default="scope">
                    <el-button type="primary" link @click.stop="goDetail(scope.row.id)">
                      查看详情
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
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
            @current-change="fetchSchoolList"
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

interface SchoolItem {
  id: number;
  name?: string;
  schoolName?: string;
  universityName?: string;
  school_code?: string;
  schoolCode?: string;
  property?: string;
  website?: string;
  description?: string;
  view_count?: number;
  viewCount?: number;
  province?: string;
  city?: string;
  type?: string;
  level?: string;
  intro?: string;
  logo?: string;
  schoolLogo?: string;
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
const schoolList = ref<SchoolItem[]>([]);

const queryForm = reactive({
  province: '',
  city: '',
  type: '',
  keyword: '',
});

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

const parsePageData = (data: PageResult<SchoolItem> | SchoolItem[] | null | undefined) => {
  if (Array.isArray(data)) {
    return {
      list: data,
      total: data.length,
    };
  }

  const list = data?.records ?? data?.list ?? [];
  const total = data?.total ?? 0;
  const current = data?.current ?? data?.pageNum ?? pagination.pageNum;
  const size = data?.size ?? data?.pageSize ?? pagination.pageSize;

  return {
    list,
    total,
    current,
    size,
  };
};

const normalizeSchool = (raw: SchoolItem): SchoolItem => {
  return {
    ...raw,
    name: raw.name ?? raw.schoolName ?? raw.universityName ?? undefined,
    schoolCode: raw.schoolCode ?? raw.school_code ?? undefined,
    intro: raw.intro ?? raw.description ?? undefined,
    viewCount: raw.viewCount ?? raw.view_count ?? 0,
    logo: raw.logo ?? raw.schoolLogo ?? undefined,
  };
};

// 模糊匹配函数：检查字符串是否包含关键词（不区分大小写）
const fuzzyMatch = (text: string | undefined | null, keyword: string): boolean => {
  if (!text || !keyword) return true; // 如果关键词为空，则匹配所有
  return String(text).toLowerCase().includes(keyword.toLowerCase());
};

// 前端模糊过滤函数
const filterSchoolList = (list: SchoolItem[]): SchoolItem[] => {
  return list.filter((item) => {
    // 省份模糊匹配
    if (queryForm.province && !fuzzyMatch(item.province, queryForm.province)) {
      return false;
    }
    // 城市模糊匹配
    if (queryForm.city && !fuzzyMatch(item.city, queryForm.city)) {
      return false;
    }
    // 院校类型模糊匹配：检查type字段是否包含所选类型
    if (queryForm.type) {
      const schoolType = item.type || '';
      if (!fuzzyMatch(schoolType, queryForm.type)) {
        return false;
      }
    }
    // 院校名称模糊匹配
    if (queryForm.keyword) {
      const schoolName = item.name || item.schoolName || item.universityName || '';
      if (!fuzzyMatch(schoolName, queryForm.keyword)) {
        return false;
      }
    }
    return true;
  });
};

const fetchSchoolList = async () => {
  try {
    loading.value = true;

    // 先获取所有数据（不传筛选条件，或者传空条件）
    // 如果后端支持分页，我们可能需要获取更多数据来支持前端过滤
    // 这里先尝试获取较大页面的数据，或者不传筛选条件
    const res = await request.get<PageResult<SchoolItem> | SchoolItem[]>('/school/page', {
      params: {
        pageNum: 1,
        pageSize: 1000, // 获取较大数据集以支持前端过滤
        // 不传筛选条件，让后端返回所有数据，然后在前端进行模糊过滤
      },
    });

    const parsed = parsePageData(res);
    // 调试：打印实际返回的数据结构
    if (parsed.list.length > 0) {
      console.log('院校数据示例（第一条）：', parsed.list[0]);
    }

    // 归一化数据
    let normalizedList = parsed.list.map((item) => normalizeSchool(item));

    // 前端模糊过滤
    normalizedList = filterSchoolList(normalizedList);

    // 前端分页处理
    const total = normalizedList.length;
    const start = (pagination.pageNum - 1) * pagination.pageSize;
    const end = start + pagination.pageSize;
    schoolList.value = normalizedList.slice(start, end);

    // 更新分页信息
    pagination.total = total;
  } catch (error) {
    const msg = error instanceof Error ? error.message : '获取院校列表失败';
    ElMessage.error(msg);
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pagination.pageNum = 1;
  fetchSchoolList();
};

const handleReset = () => {
  queryForm.province = '';
  queryForm.city = '';
  queryForm.type = '';
  queryForm.keyword = '';
  pagination.pageNum = 1;
  fetchSchoolList();
};

const handleSizeChange = () => {
  pagination.pageNum = 1;
  fetchSchoolList();
};

const goDetail = (id: number) => {
  router.push(`/schools/${id}`);
};

const handleRowClick = (row: SchoolItem) => {
  goDetail(row.id);
};

onMounted(() => {
  fetchSchoolList();
});
</script>

<style scoped>
.school-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px 12px;
}

.school-container {
  max-width: 1200px;
  margin: 0 auto;
}

.school-header {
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

.school-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #111827;
}

.school-subtitle {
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

.school-table {
  width: 100%;
}

.intro-text {
  display: inline-block;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.link {
  color: #2563eb;
  text-decoration: none;
}

.school-logo {
  width: 60px;
  height: 60px;
  object-fit: contain;
  cursor: pointer;
  border-radius: 4px;
}

.no-logo {
  color: #9ca3af;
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

