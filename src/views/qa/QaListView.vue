<template>
  <div class="qa-page">
    <div class="qa-container">
      <el-button link type="primary" class="back-btn" @click="$router.push('/')">
        <el-icon class="back-icon">
          <ArrowLeft />
        </el-icon>
        返回首页
      </el-button>

      <el-card shadow="hover" class="qa-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">问答互助区</div>
            <el-button type="primary" @click="openAskDialog">
              我要提问
            </el-button>
          </div>
        </template>

        <el-form :inline="true" :model="query" class="filter-form" @submit.prevent>
          <el-form-item label="科目">
            <el-input v-model="query.subject" placeholder="如 408 / 英语" clearable />
          </el-form-item>
          <el-form-item label="年份">
            <el-input
              v-model.number="query.examYear"
              placeholder="2026"
              clearable
              style="width: 120px"
            />
          </el-form-item>
          <el-form-item label="关键字">
            <el-input v-model="query.keyword" placeholder="标题或内容" clearable />
          </el-form-item>
          <el-form-item label="目标院校">
            <el-input v-model="query.targetSchool" placeholder="目标院校" clearable />
          </el-form-item>
          <el-form-item label="目标专业">
            <el-input v-model="query.targetMajor" placeholder="目标专业" clearable />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="query.status" style="width: 120px">
              <el-option :value="-1" label="全部" />
              <el-option :value="1" label="待解决" />
              <el-option :value="2" label="已解决" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>

        <div v-loading="loading" class="qa-list">
          <div
            v-for="item in questionList"
            :key="item.id"
            class="qa-item"
            @click="goDetail(item.id)"
          >
            <div class="qa-item-title">
              <span class="title-text">{{ item.title }}</span>
              <el-tag v-if="item.status === 2" size="small" type="info">已解决</el-tag>
            </div>
            <div class="qa-item-meta">
              <span v-if="item.subject">{{ item.subject }}</span>
              <span v-if="item.examYear">{{ item.examYear }} 年</span>
              <span v-if="item.targetSchool">{{ item.targetSchool }}</span>
              <span v-if="item.targetMajor">{{ item.targetMajor }}</span>
            </div>
            <div class="qa-item-footer">
              <span>{{ item.authorName || '匿名' }}</span>
              <span v-if="formatQuestionTimeText(item)">{{ formatQuestionTimeText(item) }}</span>
              <span>{{ item.viewCount ?? 0 }} 浏览 · {{ item.answerCount ?? 0 }} 回答</span>
              <span
                v-if="item.authorId === userStore.userInfo?.id"
                class="qa-item-actions"
                @click.stop
              >
                <el-button link type="primary" @click.stop="openEditQuestion(item)">编辑</el-button>
                <el-popconfirm
                  title="确定要删除这个问题吗？"
                  confirm-button-text="删除"
                  cancel-button-text="取消"
                  confirm-button-type="danger"
                  @confirm="handleDeleteQuestion(item.id)"
                >
                  <template #reference>
                    <el-button link type="danger">删除</el-button>
                  </template>
                </el-popconfirm>
              </span>
            </div>
          </div>
          <el-empty
            v-if="!loading && questionList.length === 0"
            description="暂无问题，快来第一个提问吧～"
            :image-size="80"
          />
        </div>

        <div class="pagination-wrap">
          <el-pagination
            v-model:current-page="pagination.pageNum"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            :page-sizes="[10, 20]"
            layout="total, prev, pager, next"
            background
            @current-change="fetchList"
            @size-change="fetchList"
          />
        </div>
      </el-card>

      <el-dialog v-model="askVisible" :title="askDialogTitle" width="520px">
        <el-form :model="askForm" label-width="80px">
          <el-form-item label="标题">
            <el-input v-model="askForm.title" placeholder="一句话描述你的问题" />
          </el-form-item>
          <el-form-item label="问题描述">
            <el-input
              v-model="askForm.content"
              type="textarea"
              :rows="4"
              placeholder="详细说明你的备考情况和困惑，方便其他同学更好地回答"
            />
          </el-form-item>
          <el-form-item label="科目">
            <el-input v-model="askForm.subject" placeholder="如 408 / 英语一 / 数学三" />
          </el-form-item>
          <el-form-item label="考试年份">
            <el-input v-model.number="askForm.examYear" placeholder="2026" />
          </el-form-item>
          <el-form-item label="目标院校">
            <el-input v-model="askForm.targetSchool" placeholder="可选" />
          </el-form-item>
          <el-form-item label="目标专业">
            <el-input v-model="askForm.targetMajor" placeholder="可选" />
          </el-form-item>
          <el-form-item label="悬赏积分">
            <el-input-number v-model="askForm.rewardPoints" :min="0" />
          </el-form-item>
        </el-form>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="askVisible = false">取 消</el-button>
            <el-button type="primary" :loading="submittingAsk" @click="submitAsk">
              {{ isEdit ? '保 存' : '发 布' }}
            </el-button>
          </span>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft } from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/user';
import {
  fetchQuestionPage,
  parseQaPageData,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  type QaQuestionVO,
} from '@/api/qa';

const router = useRouter();
const userStore = useUserStore();

const loading = ref(false);
const questionList = ref<QaQuestionVO[]>([]);
const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

const query = reactive({
  subject: '',
  examYear: undefined as number | undefined,
  keyword: '',
  targetSchool: '',
  targetMajor: '',
  // -1: 全部；1: 待解决；2: 已解决
  status: -1 as number,
});

const askVisible = ref(false);
const submittingAsk = ref(false);
const isEdit = ref(false);
const editingQuestionId = ref<number | null>(null);
const askForm = reactive<{
  title: string;
  content: string;
  subject?: string;
  examYear?: number;
  targetSchool?: string;
  targetMajor?: string;
  rewardPoints?: number;
}>({
  title: '',
  content: '',
  subject: '',
  examYear: undefined,
  targetSchool: '',
  targetMajor: '',
  rewardPoints: 0,
});

const askDialogTitle = computed(() => (isEdit.value ? '编辑问题' : '我要提问'));

function formatTime(time?: string) {
  if (!time) return '';
  const d = new Date(time);
  if (Number.isNaN(d.getTime())) return time;
  return d.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function formatQuestionTimeText(item: QaQuestionVO) {
  const ct = item.createTime;
  const ut = item.updateTime;
  if (!ct && !ut) return '';
  const hasUpdate = Boolean(ut && ut !== ct);
  const t = hasUpdate ? ut : ct;
  const formatted = formatTime(t);
  if (!formatted) return '';
  return `${hasUpdate ? '更新于' : '发布于'} ${formatted}`;
}

async function fetchList() {
  try {
    loading.value = true;
    const res = await fetchQuestionPage({
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
      subject: query.subject || undefined,
      examYear: query.examYear || undefined,
      keyword: query.keyword || undefined,
      targetSchool: query.targetSchool || undefined,
      targetMajor: query.targetMajor || undefined,
      // 后端已支持 status 参数：-1=全部, 1=待解决, 2=已解决
      ...(Number.isFinite(query.status) ? { status: query.status } : {}),
    });
    const parsed = parseQaPageData(res, {
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
    });
    const rawList = parsed.list || [];
    const pageSize = pagination.pageSize;
    const pageNum = pagination.pageNum;
    const start = (pageNum - 1) * pageSize;
    questionList.value = rawList.length > pageSize ? rawList.slice(start, start + pageSize) : rawList;
    pagination.total = parsed.total;
    pagination.pageNum = parsed.current;
    pagination.pageSize = parsed.size;
  } catch (error) {
    questionList.value = [];
    pagination.total = 0;
    ElMessage.error(error instanceof Error ? error.message : '获取问题列表失败');
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  pagination.pageNum = 1;
  fetchList();
}

function handleReset() {
  query.subject = '';
  query.examYear = undefined;
  query.keyword = '';
  query.targetSchool = '';
  query.targetMajor = '';
  query.status = -1;
  pagination.pageNum = 1;
  fetchList();
}

function goDetail(id: number) {
  router.push(`/qa/${id}`);
}

function openAskDialog() {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录再提问');
    router.push({ path: '/login', query: { redirect: '/qa' } });
    return;
  }
  isEdit.value = false;
  editingQuestionId.value = null;
  askForm.title = '';
  askForm.content = '';
  askForm.subject = '';
  askForm.examYear = undefined;
  askForm.targetSchool = '';
  askForm.targetMajor = '';
  askForm.rewardPoints = 0;
  askVisible.value = true;
}

async function submitAsk() {
  if (!askForm.title.trim() || !askForm.content.trim()) {
    ElMessage.warning('请填写完整标题和问题描述');
    return;
  }
  try {
    submittingAsk.value = true;
    if (isEdit.value && editingQuestionId.value) {
      await updateQuestion(editingQuestionId.value, {
        title: askForm.title.trim(),
        content: askForm.content.trim(),
        subject: askForm.subject?.trim() || '',
        examYear: askForm.examYear ?? 0,
        targetSchool: askForm.targetSchool?.trim() || '',
        targetMajor: askForm.targetMajor?.trim() || '',
      });
      ElMessage.success('更新成功');
      await fetchList();
    } else {
      const res = await createQuestion({
        title: askForm.title.trim(),
        content: askForm.content.trim(),
        subject: askForm.subject?.trim() || undefined,
        examYear: askForm.examYear || undefined,
        targetSchool: askForm.targetSchool?.trim() || undefined,
        targetMajor: askForm.targetMajor?.trim() || undefined,
        rewardPoints: askForm.rewardPoints && askForm.rewardPoints > 0 ? askForm.rewardPoints : 0,
      });
      ElMessage.success('发布成功');
      router.push(`/qa/${res.id}`);
    }
    askVisible.value = false;
    askForm.title = '';
    askForm.content = '';
    askForm.subject = '';
    askForm.examYear = undefined;
    askForm.targetSchool = '';
    askForm.targetMajor = '';
    askForm.rewardPoints = 0;
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '发布失败');
  } finally {
    submittingAsk.value = false;
  }
}

function openEditQuestion(item: QaQuestionVO) {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录再编辑问题');
    router.push({ path: '/login', query: { redirect: '/qa' } });
    return;
  }
  isEdit.value = true;
  editingQuestionId.value = item.id;
  askForm.title = item.title || '';
  askForm.content = (item.content as string) || '';
  askForm.subject = item.subject || '';
  askForm.examYear = item.examYear;
  askForm.targetSchool = item.targetSchool || '';
  askForm.targetMajor = item.targetMajor || '';
  askForm.rewardPoints = item.rewardPoints ?? 0;
  askVisible.value = true;
}

async function handleDeleteQuestion(id: number) {
  try {
    await deleteQuestion(id);
    ElMessage.success('问题已删除');
    await fetchList();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '删除失败');
  }
}

onMounted(() => {
  fetchList();
});
</script>

<style scoped>
.qa-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px 12px;
}

.qa-container {
  max-width: 960px;
  margin: 0 auto;
}

.back-btn {
  margin-bottom: 12px;
}

.back-icon {
  font-size: 16px;
}

.qa-card {
  border-radius: 10px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
}

.filter-form {
  margin-bottom: 16px;
}

.qa-list {
  min-height: 200px;
}

.qa-item {
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;
  cursor: pointer;
}

.qa-item:hover .title-text {
  color: #2563eb;
}

.qa-item-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}

.title-text {
  font-size: 15px;
  font-weight: 600;
  color: #111827;
}

.qa-item-meta {
  font-size: 13px;
  color: #6b7280;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 4px;
}

.qa-item-footer {
  font-size: 12px;
  color: #9ca3af;
  display: flex;
  gap: 12px;
}

.pagination-wrap {
  margin-top: 16px;
  text-align: right;
}
</style>

