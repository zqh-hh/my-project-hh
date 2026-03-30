<template>
  <div class="qa-detail-page">
    <div class="qa-detail-container">
      <el-button link type="primary" class="back-btn" @click="router.push('/qa')">
        <el-icon class="back-icon">
          <ArrowLeft />
        </el-icon>
        返回问答列表
      </el-button>

      <el-card v-loading="loading" shadow="hover" class="qa-detail-card">
        <template v-if="question">
          <div class="question-header">
            <h1 class="question-title">{{ question.title }}</h1>
            <el-tag
              size="small"
              :type="question.status === 2 ? 'success' : 'info'"
              class="status-tag"
            >
              {{ question.status === 2 ? '已解决' : '待解答' }}
            </el-tag>
          </div>
          <div class="question-meta">
            <div class="meta-left">
              <el-avatar :size="32" :src="resolveAvatar(question.authorAvatar)">
                {{ (question.authorName || '?').charAt(0) }}
              </el-avatar>
              <span class="author-name">{{ question.authorName || '匿名' }}</span>
              <span v-if="questionTimeText" class="meta-sep">·</span>
              <span v-if="questionTimeText">{{ questionTimeText }}</span>
            </div>
            <div class="meta-right">
              <span v-if="question.subject">科目：{{ question.subject }}</span>
              <span v-if="question.examYear">年份：{{ question.examYear }} 年</span>
              <span v-if="question.targetSchool">目标院校：{{ question.targetSchool }}</span>
              <span v-if="question.targetMajor">目标专业：{{ question.targetMajor }}</span>
            </div>
          </div>
          <el-divider />
          <div class="question-content">
            {{ question.content }}
          </div>
          <div class="question-footer">
            <span>{{ question.viewCount ?? 0 }} 浏览</span>
            <span>{{ question.answerCount ?? 0 }} 回答</span>
            <span v-if="question.rewardPoints && question.rewardPoints > 0">
              悬赏 {{ question.rewardPoints }} 积分
            </span>
          </div>
        </template>
        <el-empty v-else-if="!loading" description="未找到该问题" />
      </el-card>

      <el-card v-if="question" shadow="hover" class="answer-card">
        <template #header>
          <div class="answer-header">
            <span class="answer-title">回答</span>
            <span class="answer-count">{{ answerList.length }} 条回答</span>
          </div>
        </template>

        <div v-loading="answerLoading" class="answer-list">
          <!-- 已采纳回答 -->
          <div v-if="acceptedAnswers.length" class="answer-section">
            <h4 class="answer-subtitle">已采纳回答</h4>
            <div
              v-for="item in acceptedAnswers"
              :key="item.id"
              class="answer-item"
            >
              <div class="answer-meta">
                <div class="answer-user">
                  <el-avatar :size="30" :src="resolveAvatar(item.userAvatar)">
                    {{ (item.username || '?').charAt(0) }}
                  </el-avatar>
                  <span class="answer-username">{{ item.username || '匿名' }}</span>
                  <el-tag
                    v-if="item.isAccepted === 1"
                    size="small"
                    type="success"
                    class="accepted-tag"
                  >
                    已采纳
                  </el-tag>
                </div>
                <span v-if="item.createTime" class="answer-time">
                  回答于 {{ formatTime(item.createTime) }}
                </span>
              </div>
              <div class="answer-content">
                {{ item.content }}
              </div>
              <div class="answer-actions">
                <el-button
                  link
                  size="small"
                  :type="(item as QaAnswerVO & { isLiked?: boolean }).isLiked ? 'primary' : 'default'"
                  :disabled="!userStore.isLogin"
                  @click.stop="handleLike(item)"
                >
                  <span class="thumb-icon-small">👍</span>
                  <span>
                    {{ (item as QaAnswerVO & { isLiked?: boolean }).isLiked ? '已赞' : '赞' }}
                    {{ item.likeCount ?? 0 }}
                  </span>
                </el-button>
              </div>
            </div>
          </div>

          <!-- 其他回答 -->
          <div
            v-for="item in otherAnswers"
            :key="item.id"
            class="answer-item"
          >
            <div class="answer-meta">
              <div class="answer-user">
                <el-avatar :size="30" :src="resolveAvatar(item.userAvatar)">
                  {{ (item.username || '?').charAt(0) }}
                </el-avatar>
                <span class="answer-username">{{ item.username || '匿名' }}</span>
                <el-tag
                  v-if="item.isAccepted === 1"
                  size="small"
                  type="success"
                  class="accepted-tag"
                >
                  已采纳
                </el-tag>
              </div>
              <span v-if="item.createTime" class="answer-time">
                回答于 {{ formatTime(item.createTime) }}
              </span>
            </div>
            <div class="answer-content">
              {{ item.content }}
            </div>
            <div class="answer-actions">
              <el-button
                link
                size="small"
                :type="(item as QaAnswerVO & { isLiked?: boolean }).isLiked ? 'primary' : 'default'"
                :disabled="!userStore.isLogin"
                @click.stop="handleLike(item)"
              >
                <span class="thumb-icon-small">👍</span>
                <span>
                  {{ (item as QaAnswerVO & { isLiked?: boolean }).isLiked ? '已赞' : '赞' }}
                  {{ item.likeCount ?? 0 }}
                </span>
              </el-button>
              <el-button
                v-if="canAccept(item)"
                link
                type="primary"
                size="small"
                @click.stop="handleAccept(item)"
              >
                <el-icon style="margin-right: 2px">
                  <Check />
                </el-icon>
                采纳
              </el-button>
            </div>
          </div>
          <el-empty
            v-if="!answerLoading && answerList.length === 0"
            description="还没有人回答，快来抢沙发～"
            :image-size="80"
          />
        </div>
      </el-card>

      <el-card v-if="question" shadow="hover" class="answer-card">
        <template #header>
          <div class="answer-header">
            <span class="answer-title">我来回答</span>
          </div>
        </template>

        <div v-if="userStore.isLogin" class="answer-input">
          <el-input
            v-model="answerContent"
            type="textarea"
            :rows="4"
            placeholder="根据你的经验给这位同学一些具体建议吧～"
            maxlength="1000"
            show-word-limit
          />
          <el-button
            type="primary"
            class="answer-submit"
            :loading="submittingAnswer"
            :disabled="!answerContent.trim()"
            @click="submitAnswer"
          >
            提交回答
          </el-button>
        </div>
        <div v-else class="login-tip">
          <el-link type="primary" @click="goLogin">
            登录后才可以回答问题，点此登录
          </el-link>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowLeft, Check } from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/user';
import {
  fetchQuestionDetail,
  fetchAnswers,
  createAnswer,
  acceptAnswer,
  likeAnswer,
  type QaQuestionVO,
  type QaAnswerVO,
} from '@/api/qa';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const loading = ref(false);
const question = ref<QaQuestionVO | null>(null);

const answerLoading = ref(false);
const answerList = ref<QaAnswerVO[]>([]);
const answerTotal = ref(0);
const answerContent = ref('');
const submittingAnswer = ref(false);

const questionId = computed(() => Number(route.params.id));

const questionTimeText = computed(() => {
  const q = question.value;
  if (!q) return '';
  const ct = q.createTime;
  const ut = q.updateTime;
  if (!ct && !ut) return '';
  const hasUpdate = Boolean(ut && ut !== ct);
  const t = hasUpdate ? ut : ct;
  const formatted = formatTime(t);
  if (!formatted) return '';
  return `${hasUpdate ? '更新于' : '发布于'} ${formatted}`;
});

const acceptedAnswers = computed(() => {
  const q = question.value;
  const acceptedId =
    q && q.acceptedAnswerId != null ? Number(q.acceptedAnswerId) : undefined;

  return answerList.value.filter((a) => {
    const id = Number(a.id);
    const flagAccepted = !!a.isAccepted;
    const idAccepted = acceptedId !== undefined && id === acceptedId;
    return flagAccepted || idAccepted;
  });
});

const otherAnswers = computed(() => {
  const q = question.value;
  const acceptedId =
    q && q.acceptedAnswerId != null ? Number(q.acceptedAnswerId) : undefined;

  return answerList.value.filter((a) => {
    const id = Number(a.id);
    const flagAccepted = !!a.isAccepted;
    const idAccepted = acceptedId !== undefined && id === acceptedId;
    return !(flagAccepted || idAccepted);
  });
});

function resolveAvatar(url?: string | null) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
  const origin = base.replace(/\/api\/?$/, '');
  return url.startsWith('/') ? `${origin}${url}` : `${origin}/${url}`;
}

function formatTime(time?: string) {
  if (!time) return '';
  const d = new Date(time);
  if (Number.isNaN(d.getTime())) return time;
  return d.toLocaleString('zh-CN');
}

async function fetchDetail() {
  const id = questionId.value;
  if (!id) return;
  try {
    loading.value = true;
    question.value = await fetchQuestionDetail(id);
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '获取问题详情失败');
  } finally {
    loading.value = false;
  }
}

async function fetchAnswerList() {
  const id = questionId.value;
  if (!id) return;
  try {
    answerLoading.value = true;
    const res = await fetchAnswers(id, { pageNum: 1, pageSize: 50 });
    if (Array.isArray(res)) {
      answerList.value = res;
      answerTotal.value = res.length;
    } else if (res && typeof res === 'object') {
      const raw = res as {
        data?: { list?: QaAnswerVO[]; records?: QaAnswerVO[]; total?: number };
        list?: QaAnswerVO[];
        records?: QaAnswerVO[];
        total?: number;
      };
      const data = raw.data ?? raw;
      const list = (data.list ?? data.records ?? []) as QaAnswerVO[];
      answerList.value = list || [];
      answerTotal.value = Number(data.total ?? list.length ?? 0);
    } else {
      answerList.value = [];
      answerTotal.value = 0;
    }
  } catch (error) {
    answerList.value = [];
    answerTotal.value = 0;
    ElMessage.error(error instanceof Error ? error.message : '获取回答列表失败');
  } finally {
    answerLoading.value = false;
  }
}

function canAccept(answer: QaAnswerVO) {
  if (!question.value) return false;
  if (question.value.status === 2 && answer.isAccepted !== 1) return false;
  const myId = userStore.userInfo?.id;
  return myId && question.value.authorId === myId && answer.isAccepted !== 1;
}

async function handleLike(answer: QaAnswerVO) {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录再点赞');
    return;
  }
  const aAny = answer as QaAnswerVO & { isLiked?: boolean };
  const wasLiked = !!aAny.isLiked;
  // 本地先切换状态，实现“再次点击即取消”
  aAny.isLiked = !wasLiked;
  aAny.likeCount = (aAny.likeCount ?? 0) + (wasLiked ? -1 : 1);

  try {
    await likeAnswer(answer.id);
  } catch (error) {
    // 后端失败时回滚本地状态
    aAny.isLiked = wasLiked;
    aAny.likeCount = (aAny.likeCount ?? 0) + (wasLiked ? 1 : -1);
    ElMessage.error(error instanceof Error ? error.message : '点赞失败');
  }
}

async function handleAccept(answer: QaAnswerVO) {
  if (!canAccept(answer)) return;
  try {
    await ElMessageBox.confirm('确定要采纳这个回答吗？采纳后问题将标记为已解决。', '采纳回答', {
      type: 'warning',
    });
    await acceptAnswer(answer.id);
    // 采纳成功后重新从后端拉取最新问题和回答列表，避免前后端状态不一致
    await fetchDetail();
    await fetchAnswerList();
    ElMessage.success('已采纳该回答');
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error instanceof Error ? error.message : '采纳失败');
    }
  }
}

async function submitAnswer() {
  const content = answerContent.value.trim();
  if (!content) return;
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录再回答');
    goLogin();
    return;
  }
  const id = questionId.value;
  if (!id) return;
  try {
    submittingAnswer.value = true;
    await createAnswer(id, { content });
    ElMessage.success('回答成功');
    answerContent.value = '';
    await fetchAnswerList();
    if (question.value) {
      question.value.answerCount = (question.value.answerCount ?? 0) + 1;
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '回答失败');
  } finally {
    submittingAnswer.value = false;
  }
}

function goLogin() {
  router.push({ path: '/login', query: { redirect: route.fullPath } });
}

onMounted(async () => {
  await fetchDetail();
  await fetchAnswerList();
});
</script>

<style scoped>
.qa-detail-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px 12px;
}

.qa-detail-container {
  max-width: 900px;
  margin: 0 auto;
}

.back-btn {
  margin-bottom: 12px;
}

.back-icon {
  font-size: 16px;
}

.qa-detail-card,
.answer-card {
  border-radius: 10px;
  margin-bottom: 16px;
}

.question-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.question-title {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  color: #111827;
}

.status-tag {
  flex-shrink: 0;
}

.question-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: #6b7280;
  margin-top: 8px;
}

.meta-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.author-name {
  font-weight: 500;
}

.meta-sep {
  color: #d1d5db;
}

.meta-right {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

.question-content {
  margin: 16px 0 8px;
  font-size: 15px;
  line-height: 1.8;
  color: #374151;
  white-space: pre-wrap;
}

.question-footer {
  font-size: 12px;
  color: #9ca3af;
  display: flex;
  gap: 12px;
}

.answer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.answer-title {
  font-size: 16px;
  font-weight: 600;
}

.answer-count {
  font-size: 13px;
  color: #6b7280;
}

.answer-list {
  min-height: 120px;
}

.answer-section {
  margin-bottom: 8px;
}

.answer-subtitle {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 600;
  color: #4b5563;
}

.answer-item {
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;
}

.answer-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: #6b7280;
}

.answer-user {
  display: flex;
  align-items: center;
  gap: 8px;
}

.answer-username {
  font-weight: 500;
}

.accepted-tag {
  margin-left: 4px;
}

.answer-time {
  font-size: 12px;
  color: #9ca3af;
}

.answer-content {
  margin: 8px 0;
  font-size: 14px;
  line-height: 1.7;
  color: #374151;
}

.answer-actions {
  font-size: 12px;
  color: #9ca3af;
}

.answer-input {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.answer-submit {
  align-self: flex-end;
}

.login-tip {
  font-size: 14px;
  color: #6b7280;
}
</style>

