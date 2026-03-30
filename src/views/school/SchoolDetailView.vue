<template>
  <div class="detail-page">
    <div class="detail-container">
      <el-card shadow="hover" class="detail-card">
        <template #header>
          <div class="card-header">
            <el-button type="primary" link class="back-link" @click="router.push('/schools')">
              <el-icon class="back-icon">
                <ArrowLeft />
              </el-icon>
              返回院校列表
            </el-button>
          </div>
        </template>

        <el-skeleton :loading="loading" animated :rows="8">
          <template #default>
            <!-- 院校详情部分 -->
            <div v-if="detail" class="detail-content">
              <div class="title-row">
                <h1 class="title">{{ detail.name }}</h1>
                <el-button
                  v-if="detail"
                  :type="isCollected() ? 'warning' : 'primary'"
                  :icon="Star"
                  size="small"
                  round
                  :loading="collecting"
                  @click="toggleCollect"
                >
                  {{ isCollected() ? '已收藏' : '收藏院校' }}
                </el-button>
              </div>
              <div class="meta">
                <span>{{ detail.province }} {{ detail.city }}</span>
                <el-tag v-if="detail.type" size="small" type="success">
                  {{ detail.type }}
                </el-tag>
                <span v-if="detail.schoolCode">院校代码：{{ detail.schoolCode }}</span>
                <span v-if="detail.property">性质：{{ detail.property }}</span>
                <span v-if="detail.level">层次：{{ detail.level }}</span>
                <span>浏览：{{ detail.viewCount ?? 0 }}</span>
              </div>
              <el-divider />

              <p class="section-title">基础信息</p>
              <p class="text">
                官网：
                <a
                  v-if="detail.website"
                  :href="detail.website"
                  class="link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ detail.website }}
                </a>
                <span v-else>-</span>
              </p>

              <el-divider />
              <p class="section-title">院校简介</p>
              <p class="text">
                {{ detail.intro || '暂无院校简介' }}
              </p>
            </div>
            <div v-else class="detail-content">
              <el-alert
                type="warning"
                :closable="false"
                show-icon
              >
                <template #title>
                  院校详情加载失败，但您可以查看该院校的专业信息
                </template>
              </el-alert>
            </div>

            <!-- 专业列表部分（独立显示，不依赖院校详情） -->
            <el-divider />
            <p class="section-title">开设专业</p>
            <div v-if="majors.length > 0">
              <el-table :data="majors" border class="major-table">
                <el-table-column label="专业名称" min-width="180">
                  <template #default="scope">
                    {{ scope.row.majorName || '未知专业' }}
                  </template>
                </el-table-column>
                <el-table-column label="学位类型" width="120">
                  <template #default="scope">
                    {{ scope.row.degreeType || '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="专业代码" width="120">
                  <template #default="scope">
                    {{ scope.row.code || scope.row.major_code || '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="学制(年)" width="90">
                  <template #default="scope">
                    {{ scope.row.studyDuration ?? '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="学费(元)" width="110">
                  <template #default="scope">
                    {{ scope.row.tuitionFee ?? '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="招生人数" width="90">
                  <template #default="scope">
                    {{ scope.row.enrollmentCount ?? '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="考试科目" min-width="220">
                  <template #default="scope">
                    <el-tooltip
                      v-if="scope.row.examSubjects"
                      :content="scope.row.examSubjects"
                      placement="top"
                    >
                      <span class="ellipsis">{{ scope.row.examSubjects }}</span>
                    </el-tooltip>
                    <span v-else>-</span>
                  </template>
                </el-table-column>
                <el-table-column label="专业简介" min-width="220">
                  <template #default="scope">
                    <el-tooltip
                      v-if="scope.row.description"
                      :content="scope.row.description"
                      placement="top"
                    >
                      <span class="ellipsis">{{ scope.row.description }}</span>
                    </el-tooltip>
                    <span v-else>-</span>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="100" fixed="right">
                  <template #default="scope">
                    <el-button type="primary" link @click.stop="openMajorDetail(scope.row)">
                      详情
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div v-else-if="!loading" class="empty-major">
              <el-empty description="暂无专业信息" :image-size="80" />
            </div>
          </template>
        </el-skeleton>
      </el-card>

      <!-- 专业详情对话框 -->
      <el-dialog
        v-model="majorDialogVisible"
        :title="currentMajor?.majorName || '专业详情'"
        width="640px"
      >
        <div v-if="currentMajor" class="major-detail">
          <p class="section-title">基本信息</p>
          <p class="text">
            专业代码：{{ currentMajor.code || currentMajor.major_code || '-' }}
          </p>
          <p class="text">
            学位类型：{{ currentMajor.degreeType || '-' }}
          </p>

          <el-divider />
          <p class="section-title">参考书目</p>
          <p class="text">
            {{ currentMajor.referenceBooks || '暂无参考书目' }}
          </p>

          <el-divider v-if="currentMajorEnrollList.length" />
          <p v-if="currentMajorEnrollList.length" class="section-title">历年报录比</p>
          <div v-if="currentMajorEnrollList.length" class="enroll-list">
            <div
              v-for="item in currentMajorEnrollList"
              :key="item.year"
              class="enroll-item"
            >
              <span class="enroll-year">{{ item.year }} 年</span>
              <span class="enroll-ratio">{{ item.ratio }}</span>
            </div>
          </div>

          <el-divider v-if="currentMajorScoreList.length" />
          <p v-if="currentMajorScoreList.length" class="section-title">历年分数线</p>
          <div v-if="currentMajorScoreList.length" class="score-list">
            <div
              v-for="item in currentMajorScoreList"
              :key="item.year"
              class="score-item"
            >
              <span class="score-year">{{ item.year }} 年</span>
              <span class="score-value">{{ item.score }}</span>
            </div>
          </div>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft, Star } from '@element-plus/icons-vue';
import request from '@/utils/request';
import { useUserStore } from '@/stores/user';

interface SchoolDetail {
  id: number;
  name?: string;
  school_name?: string;
  schoolCode?: string;
  school_code?: string;
  province?: string;
  city?: string;
  type?: string;
  property?: string;
  website?: string;
  description?: string;
  viewCount?: number;
  view_count?: number;
  level?: string;
  intro?: string;
  enrollRatioHistory?: string;
  scoreLineHistory?: string;
  /** 当前用户是否已收藏院校 */
  isCollected?: boolean;
}

interface MajorItem {
  id: number;
  majorName?: string;
  major_name?: string;
  degreeType?: string;
  degree_type?: string;
  code?: string;
  major_code?: string;
  studyDuration?: number;
  study_duration?: number;
  tuitionFee?: number;
  tuition_fee?: number;
  enrollmentCount?: number;
  enrollment_count?: number;
  examSubjects?: string;
  exam_subjects?: string;
  description?: string;
  schoolName?: string;
  school_name?: string;
  referenceBooks?: string;
  reference_books?: string;
  enrollRatioHistory?: string;
  enroll_ratio_history?: string;
  scoreLineHistory?: string;
  score_line_history?: string;
}

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const loading = ref(false);
const detail = ref<SchoolDetail | null>(null);
const majors = ref<MajorItem[]>([]);
const enrollList = ref<{ year: string | number; ratio: string }[]>([]);
const scoreList = ref<{ year: string | number; score: string }[]>([]);
const majorDialogVisible = ref(false);
const currentMajor = ref<MajorItem | null>(null);
const currentMajorEnrollList = ref<{ year: string | number; ratio: string }[]>([]);
const currentMajorScoreList = ref<{ year: string | number; score: string }[]>([]);

const collecting = ref(false);

const isCollected = () => detail.value?.isCollected === true;

const toggleCollect = async () => {
  if (!detail.value) return;
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录后再收藏院校');
    router.push({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }
  try {
    collecting.value = true;
    const schoolId = detail.value.id;
    const res = await request.post<boolean>(`/school/${schoolId}/collect`);
    const collected = Boolean(res);
    detail.value = {
      ...detail.value,
      isCollected: collected,
    };
    ElMessage.success(collected ? '已收藏该院校' : '已取消收藏');
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败，请稍后重试');
  } finally {
    collecting.value = false;
  }
};

const normalizeSchoolDetail = (raw: SchoolDetail): SchoolDetail => {
  // 调试：打印原始数据的完整结构
  console.log('=== normalizeSchoolDetail 开始处理 ===');
  console.log('院校详情原始数据（完整）：', JSON.stringify(raw, null, 2));
  console.log('院校详情原始数据类型：', typeof raw);

  const r = (raw as unknown) as Record<string, unknown>;
  const keys = Object.keys(r);
  console.log('院校详情原始数据所有键：', keys);
  console.log('院校详情原始数据键值对：', keys.reduce((acc, key) => {
    acc[key] = r[key];
    return acc;
  }, {} as Record<string, unknown>));

  // 安全的字段提取函数
  const getString = (...keys: string[]): string => {
    for (const key of keys) {
      const val = r[key];
      if (val !== undefined && val !== null && val !== '') {
        const str = String(val);
        console.log(`✓ 找到院校字段 ${key}: "${str}"`);
        return str;
      }
    }
    return '';
  };

  const getNumber = (...keys: string[]): number | undefined => {
    for (const key of keys) {
      const val = r[key];
      if (val !== undefined && val !== null && val !== '') {
        const num = Number(val);
        if (!isNaN(num)) {
          console.log(`✓ 找到院校数字字段 ${key}: ${num}`);
          return num;
        }
      }
    }
    return undefined;
  };

  const result: SchoolDetail = {
    ...raw,
    name: getString('name', 'schoolName', 'school_name', 'universityName', 'university_name') || '未知院校',
    schoolCode: getString('schoolCode', 'school_code', 'code') || undefined,
    province: getString('province') || raw.province,
    city: getString('city') || raw.city,
    type: getString('type', 'schoolType', 'school_type') || raw.type,
    property: getString('property', 'schoolProperty', 'school_property') || raw.property,
    level: getString('level', 'schoolLevel', 'school_level') || raw.level,
    website: getString('website', 'officialWebsite', 'official_website', 'url') || raw.website,
    intro: getString('intro', 'description', 'desc', 'introduction', 'schoolIntro', 'school_intro') || undefined,
    viewCount: getNumber('viewCount', 'view_count', 'views', 'visitCount', 'visit_count') ?? raw.viewCount ?? raw.view_count ?? 0,
  };

  console.log('=== normalizeSchoolDetail 处理完成 ===');
  console.log('最终提取结果：', result);
  console.log('');

  return result;
};

const normalizeMajor = (raw: unknown): MajorItem => {
  // 调试：打印原始数据的完整结构
  console.log('=== normalizeMajor 开始处理 ===');
  console.log('原始数据（完整）：', JSON.stringify(raw, null, 2));
  console.log('原始数据类型：', typeof raw);

  const r = (raw || {}) as Record<string, unknown>;
  const keys = Object.keys(r);
  console.log('原始数据所有键：', keys);
  console.log('原始数据键值对：', keys.reduce((acc, key) => {
    acc[key] = r[key];
    return acc;
  }, {} as Record<string, unknown>));

  const school = (r.school && typeof r.school === 'object' ? r.school : {}) as Record<string, unknown>;
  if (school && Object.keys(school).length > 0) {
    console.log('嵌套 school 对象：', school);
  }

  // 安全的字段提取函数
  const getString = (...keys: string[]): string => {
    for (const key of keys) {
      const val = r[key];
      if (val !== undefined && val !== null && val !== '') {
        const str = String(val);
        console.log(`✓ 找到字段 ${key}: "${str}"`);
        return str;
      }
    }
    return '';
  };

  const getNumber = (...keys: string[]): number | undefined => {
    for (const key of keys) {
      const val = r[key];
      if (val !== undefined && val !== null && val !== '') {
        const num = Number(val);
        if (!isNaN(num)) {
          console.log(`✓ 找到数字字段 ${key}: ${num}`);
          return num;
        }
      }
    }
    return undefined;
  };

  const getId = (): number => {
    const id = getNumber('id', 'majorId', 'major_id');
    return id !== undefined ? id : 0;
  };

  const getSchoolName = (): string => {
    return (
      getString('schoolName', 'school_name') ||
      (school.name ? String(school.name) : '') ||
      (school.school_name ? String(school.school_name) : '') ||
      ''
    );
  };

  const result: MajorItem = {
    id: getId(),
    majorName: getString('majorName', 'major_name', 'name') || '未知专业',
    degreeType: getString('degreeType', 'degree_type', 'degreeType') || '-',
    code: getString('code', 'major_code', 'majorCode', 'major_code') || '-',
    studyDuration: getNumber('studyDuration', 'study_duration', 'studyDuration'),
    tuitionFee: getNumber('tuitionFee', 'tuition_fee', 'tuitionFee'),
    enrollmentCount: getNumber('enrollmentCount', 'enrollment_count', 'enrollmentCount'),
    examSubjects: getString('examSubjects', 'exam_subjects', 'examSubjects'),
    description: getString('description', 'desc', 'intro', 'introduction'),
    schoolName: getSchoolName(),
    referenceBooks: getString('referenceBooks', 'reference_books'),
    enrollRatioHistory: getString('enrollRatioHistory', 'enroll_ratio_history'),
    scoreLineHistory: getString('scoreLineHistory', 'score_line_history'),
  };

  console.log('=== normalizeMajor 处理完成 ===');
  console.log('最终提取结果：', result);
  console.log('');

  return result;
};

const fetchDetail = async () => {
  const id = Number(route.params.id);
  if (!id) {
    ElMessage.error('院校 ID 无效');
    return;
  }

  try {
    loading.value = true;
    console.log('开始获取院校详情，ID：', id);

    try {
      const res = await request.get<SchoolDetail>(`/school/${id}`);
      // 调试：打印详情接口返回的原始数据（完整结构）
      console.log('院校详情接口返回（原始）：', res);
      console.log('院校详情接口返回（JSON）：', JSON.stringify(res, null, 2));
      console.log('返回数据类型：', typeof res);
      if (res && typeof res === 'object') {
        console.log('返回数据的所有键：', Object.keys((res as unknown) as Record<string, unknown>));
      }

      const normalized = normalizeSchoolDetail(res);
      detail.value = normalized;
      console.log('院校详情获取成功，归一化后的数据：', detail.value);

      // 解析 JSON 字符串为结构化列表（院校层面）
      enrollList.value = [];
      scoreList.value = [];
      if (normalized.enrollRatioHistory) {
        try {
          const arr = JSON.parse(normalized.enrollRatioHistory) as {
            year: string | number;
            ratio: string;
          }[];
          if (Array.isArray(arr)) {
            enrollList.value = arr.filter(
              (it) => it && it.year !== undefined && it.ratio !== undefined,
            );
          }
        } catch (e) {
          console.error('enrollRatioHistory 解析失败', e);
        }
      }
      if (normalized.scoreLineHistory) {
        try {
          const arr = JSON.parse(normalized.scoreLineHistory) as {
            year: string | number;
            score: string;
          }[];
          if (Array.isArray(arr)) {
            scoreList.value = arr.filter(
              (it) => it && it.year !== undefined && it.score !== undefined,
            );
          }
        } catch (e) {
          console.error('scoreLineHistory 解析失败', e);
        }
      }
    } catch (error) {
      console.error('获取院校详情失败：', error);
      const msg = error instanceof Error ? error.message : '获取院校详情失败';
      ElMessage.error(msg);
      // 即使院校详情失败，也尝试加载专业列表
      detail.value = null;
    }

    // 如果已登录，再额外检查当前院校是否已被收藏，避免刷新后按钮状态丢失
    try {
      if (userStore.isLogin) {
        const pageRes = await request.get<
          { data?: { records?: { id: number }[]; list?: { id: number }[] }; records?: { id: number }[]; list?: { id: number }[] }
        >('/user/collections/schools', {
          params: { pageNum: 1, pageSize: 1000 },
        });
        const raw = (pageRes as Record<string, unknown>) ?? {};
        const data = (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
          ? (raw.data as Record<string, unknown>)
          : raw) as Record<string, unknown>;
        const list = (data.records ?? data.list ?? []) as { id: number }[];
        const collected = Array.isArray(list) && list.some((s) => s.id === id);
        if (detail.value) {
          detail.value.isCollected = collected;
        }
      }
    } catch (e) {
      console.warn('检查院校收藏状态失败（不影响页面主流程）：', e);
    }

    // 无论院校详情是否成功，都尝试获取专业列表
    try {
      await fetchMajors(id);
    } catch (error) {
      console.error('获取专业列表失败：', error);
      const msg = error instanceof Error ? error.message : '获取专业列表失败';
      ElMessage.warning(msg);
    }
  } catch (error) {
    console.error('fetchDetail 发生未知错误：', error);
    ElMessage.error('加载数据时发生错误');
  } finally {
    loading.value = false;
  }
};

// 根据院校获取专业列表
const fetchMajors = async (schoolId: number) => {
  try {
    const res = await request.get<MajorItem[] | { records?: MajorItem[]; list?: MajorItem[] }>(
      `/major/by-school/${schoolId}`
    );
    // 调试：打印列表接口返回的数据
    console.log('专业列表接口返回：', res);

    let list: unknown[] = [];
    if (Array.isArray(res)) {
      list = res;
    } else {
      list = (res as { records?: unknown[]; list?: unknown[] }).records ??
        (res as { records?: unknown[]; list?: unknown[] }).list ??
        [];
    }

    majors.value = list.map((item) => normalizeMajor(item)) as MajorItem[];
    // 调试：打印归一化后的第一条数据
    if (majors.value.length > 0) {
      console.log('归一化后的专业数据（第一条）：', majors.value[0]);
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : '获取专业列表失败';
    ElMessage.error(msg);
  }
};

function openMajorDetail(row: MajorItem) {
  currentMajor.value = row;
  currentMajorEnrollList.value = [];
  currentMajorScoreList.value = [];

  const enrollRaw = row.enrollRatioHistory ?? row.enroll_ratio_history;
  if (enrollRaw) {
    try {
      const arr = JSON.parse(String(enrollRaw)) as { year: string | number; ratio: string }[];
      if (Array.isArray(arr)) {
        currentMajorEnrollList.value = arr.filter(
          (it) => it && it.year !== undefined && it.ratio !== undefined,
        );
      }
    } catch (e) {
      console.error('major enrollRatioHistory 解析失败', e);
    }
  }

  const scoreRaw = row.scoreLineHistory ?? row.score_line_history;
  if (scoreRaw) {
    try {
      const arr = JSON.parse(String(scoreRaw)) as { year: string | number; score: string }[];
      if (Array.isArray(arr)) {
        currentMajorScoreList.value = arr.filter(
          (it) => it && it.year !== undefined && it.score !== undefined,
        );
      }
    } catch (e) {
      console.error('major scoreLineHistory 解析失败', e);
    }
  }

  majorDialogVisible.value = true;
}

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
  margin: 0;
  font-size: 28px;
  line-height: 1.35;
  color: #111827;
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.meta {
  display: flex;
  gap: 12px;
  align-items: center;
  color: #6b7280;
  font-size: 13px;
  flex-wrap: wrap;
}

.section-title {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 600;
}

.text {
  margin: 0;
  font-size: 14px;
  color: #1f2937;
  line-height: 1.8;
}

.link {
  color: #2563eb;
  text-decoration: none;
}

.major-table {
  width: 100%;
}

.ellipsis {
  display: inline-block;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: bottom;
}

</style>

