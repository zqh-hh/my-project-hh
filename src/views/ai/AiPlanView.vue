<template>
  <div class="ai-page">
    <div class="ai-container">
      <div class="ai-header">
        <el-button link type="primary" class="back-link" @click="$router.push('/')">
          <el-icon class="back-icon">
            <ArrowLeft />
          </el-icon>
          返回首页
        </el-button>
        <h1 class="title">AI 备考计划</h1>
        <p class="subtitle">
          告诉我你的目标院校、专业和学习时间，系统会基于大模型为你生成结构化的阶段备考方案。
        </p>
      </div>

      <div class="ai-body">
        <!-- 左侧：配置表单 -->
        <el-card class="form-card" shadow="hover">
          <template #header>
            <span>生成配置</span>
          </template>
          <el-form :model="form" label-width="90px" :disabled="loading">
            <el-form-item label="备考目标" required>
              <el-input
                v-model="form.prompt"
                type="textarea"
                :rows="4"
                maxlength="500"
                show-word-limit
                placeholder="例如：目标是一年内考上 XX 大学计算机专硕，数学基础一般，每天可学习 3 小时。"
              />
            </el-form-item>
            <el-form-item label="备考天数">
              <el-input-number
                v-model="form.days"
                :min="30"
                :max="730"
                :step="30"
                placeholder="默认 180 天"
              />
            </el-form-item>
            <el-form-item label="考试类型">
              <el-input v-model="form.examType" placeholder="如：考研、四六级、公考 等" />
            </el-form-item>
            <el-form-item label="目标院校">
              <el-input v-model="form.targetSchool" placeholder="选填，如：XX 大学" />
            </el-form-item>
            <el-form-item label="目标专业">
              <el-input v-model="form.targetMajor" placeholder="选填，如：计算机专硕" />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                :loading="loading"
                :disabled="!form.prompt.trim()"
                @click="handleGenerate"
              >
                生成备考计划
              </el-button>
              <el-button @click="resetForm" :disabled="loading">清空</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 右侧：结果展示 -->
        <el-card class="result-card" shadow="hover">
          <template #header>
            <div class="result-header">
              <span>备考计划</span>
              <el-button link type="primary" size="small" @click="openHistory">
                历史记录
              </el-button>
            </div>
          </template>

          <div v-if="loading" class="loading-wrap">
            <el-skeleton :rows="6" animated />
          </div>
          <div v-else-if="plan" class="plan-content">
            <!-- 概览区：优先使用新接口的 overview，如果没有则做兼容 -->
            <template v-if="plan.overview">
              <p class="plan-summary">
                目标：{{ plan.overview.goal }}
              </p>
              <p class="plan-meta">
                备考天数：{{ plan.overview.days }} 天
                <span v-if="plan.overview.examType">
                  ｜考试类型：{{ plan.overview.examType }}
                </span>
                <span v-if="plan.overview.targetSchool">
                  ｜目标院校：{{ plan.overview.targetSchool }}
                </span>
                <span v-if="plan.overview.targetMajor">
                  ｜目标专业：{{ plan.overview.targetMajor }}
                </span>
              </p>
            </template>

            <!-- 结构化学习计划：planItems -->
            <el-timeline v-if="plan.planItems && plan.planItems.length" class="plan-timeline">
              <el-timeline-item
                v-for="(item, index) in plan.planItems"
                :key="index"
                :timestamp="item.date || (item.dayIndex ? `第 ${item.dayIndex} 天` : '')"
                placement="top"
              >
                <div class="phase-block">
                  <p v-if="item.title" class="phase-goal">{{ item.title }}</p>
                  <!-- tips / content 文本都可能包含换行，这里做兼容处理 -->
                  <p v-if="item.content || item.tips" class="phase-suggestion">
                    {{ item.content || item.tips }}
                  </p>
                </div>
              </el-timeline-item>
            </el-timeline>

            <!-- 右侧/下方说明区：总体建议 -->
            <div v-if="plan.suggestion" class="plan-suggestion-block">
              <h4 class="plan-suggestion-title">AI 建议与说明</h4>
              <!-- suggestion 中可能包含多次追问的换行分段，使用 pre-wrap 保留换行 -->
              <p class="plan-suggestion-text">
                {{ plan.suggestion }}
              </p>
            </div>

            <!-- 追问输入区 -->
            <el-divider />
            <div class="follow-up-container">
              <el-input
                v-model="followUpQuestion"
                type="textarea"
                :rows="3"
                maxlength="300"
                show-word-limit
                placeholder="对当前计划还有什么想追问或微调的？例如：数学部分再细一点、增加早晨背单词时间等。"
                :disabled="followUpLoading"
              />
              <div class="follow-up-actions">
                <el-button
                  type="primary"
                  size="small"
                  :loading="followUpLoading"
                  :disabled="!followUpQuestion.trim()"
                  @click="handleFollowUp"
                >
                  追问并更新计划
                </el-button>
              </div>
            </div>
          </div>

          <div v-else class="empty-wrap">
            <el-empty description="请先在左侧填写目标并生成备考计划" :image-size="120" />
          </div>
        </el-card>

        <!-- 历史会话抽屉 -->
        <el-drawer
          v-model="historyVisible"
          title="历史备考记录"
          size="40%"
          :with-header="true"
        >
          <div class="history-container">
            <div class="history-list">
              <el-skeleton v-if="historyLoading" :rows="4" animated />
              <template v-else>
                <el-empty
                  v-if="!historyRecords.length"
                  description="暂无历史备考记录"
                  :image-size="100"
                />
                <el-scrollbar v-else class="history-scroll">
                  <div
                    v-for="item in historyRecords"
                    :key="item.id"
                    :class="['history-item', { active: item.id === activeConversationId }]"
                    @click="handleSelectConversation(item)"
                  >
                    <div class="history-title">{{ item.title || '备考计划' }}</div>
                    <div class="history-time">
                      最近更新：{{ formatTime(item.lastMessageTime || item.createTime) }}
                    </div>
                  </div>
                </el-scrollbar>

                <div v-if="historyTotal > historyPageSize" class="history-pagination">
                  <el-pagination
                    layout="prev, pager, next"
                    :page-size="historyPageSize"
                    :current-page="historyPageNum"
                    :total="historyTotal"
                    @current-change="handleHistoryPageChange"
                  />
                </div>
              </template>
            </div>

            <div class="history-messages">
              <div v-if="messagesLoading" class="messages-loading">
                <el-skeleton :rows="6" animated />
              </div>
              <div v-else-if="!historyMessages.length" class="messages-empty">
                <span>请选择左侧的一条记录查看详情</span>
              </div>
              <el-scrollbar v-else class="messages-scroll">
                <div
                  v-for="msg in historyMessages"
                  :key="msg.id"
                  :class="['message-item', msg.role === 'user' ? 'message-user' : 'message-ai']"
                >
                  <div class="message-meta">
                    <span class="message-role">
                      {{ msg.role === 'user' ? '我' : 'AI' }}
                    </span>
                    <span class="message-time">{{ formatTime(msg.createTime) }}</span>
                  </div>
                  <div class="message-content">
                    <pre>{{ msg.content }}</pre>
                  </div>
                </div>
              </el-scrollbar>
            </div>
          </div>
        </el-drawer>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import { ArrowLeft } from '@element-plus/icons-vue';
import {
  generateStudyPlan,
  type StudyPlanVO,
  followUpStudyPlan,
  fetchAiConversations,
  fetchAiMessages,
  type AiConversationVO,
  type AiMessageVO,
} from '@/api/ai';

const loading = ref(false);

const form = reactive({
  prompt: '',
  days: 180 as number | null,
  examType: '考研',
  targetSchool: '',
  targetMajor: '',
});

const plan = ref<StudyPlanVO | null>(null);
// 当前会话 ID（用于追问）
const currentConversationId = ref<number | null>(null);
const followUpQuestion = ref('');
const followUpLoading = ref(false);

// 历史记录相关
const historyVisible = ref(false);
const historyLoading = ref(false);
const historyPageNum = ref(1);
const historyPageSize = ref(10);
const historyTotal = ref(0);
const historyRecords = ref<AiConversationVO[]>([]);
const activeConversationId = ref<number | null>(null);
const historyMessages = ref<AiMessageVO[]>([]);
const messagesLoading = ref(false);

async function handleGenerate() {
  if (!form.prompt.trim()) {
    ElMessage.warning('请先填写备考目标描述');
    return;
  }
  try {
    loading.value = true;
    const res = await generateStudyPlan({
      goal: form.prompt.trim(),
      days: form.days ?? undefined,
      examType: form.examType || undefined,
      targetSchool: form.targetSchool || undefined,
      targetMajor: form.targetMajor || undefined,
      needDetailPlan: true,
    });
    plan.value = res;
    currentConversationId.value = res.conversationId;
    ElMessage.success('备考计划已生成');
  } catch (e) {
    plan.value = null;
    currentConversationId.value = null;
    ElMessage.error(e instanceof Error ? e.message : '生成备考计划失败');
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  form.prompt = '';
  form.days = 180;
  form.examType = '考研';
  form.targetSchool = '';
  form.targetMajor = '';
  plan.value = null;
  currentConversationId.value = null;
  followUpQuestion.value = '';
}

async function handleFollowUp() {
  if (!currentConversationId.value || !plan.value) {
    ElMessage.warning('请先生成一份备考计划');
    return;
  }
  if (!followUpQuestion.value.trim()) {
    ElMessage.warning('请输入你的追问内容');
    return;
  }
  try {
    followUpLoading.value = true;
    const res = await followUpStudyPlan(
      currentConversationId.value,
      followUpQuestion.value.trim()
    );
    // 如果后端返回新的 overview / planItems，则视为一份“新版本计划”，直接覆盖
    if (res.overview) {
      plan.value = res;
    } else {
      // 否则只把本次追问的说明追加到原有 suggestion 下面
      const prevSuggestion = plan.value?.suggestion || '';
      const currentAnswer = res.suggestion || '';
      plan.value = {
        ...(plan.value as StudyPlanVO),
        suggestion: prevSuggestion
          ? `${prevSuggestion}\n\n【追问回答】\n${currentAnswer}`
          : currentAnswer,
      };
    }
    currentConversationId.value = res.conversationId;
    followUpQuestion.value = '';
    ElMessage.success('AI 已根据你的追问更新了计划');
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '追问失败，请稍后重试');
  } finally {
    followUpLoading.value = false;
  }
}

function formatTime(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('zh-CN', { hour12: false });
}

async function loadHistory(page = 1) {
  historyPageNum.value = page;
  historyLoading.value = true;
  try {
    const res = await fetchAiConversations({
      pageNum: historyPageNum.value,
      pageSize: historyPageSize.value,
      bizType: 'study_plan',
    });
    historyRecords.value = res.records || [];
    historyTotal.value = res.total || 0;
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '加载历史记录失败');
  } finally {
    historyLoading.value = false;
  }
}

function openHistory() {
  historyVisible.value = true;
  if (!historyRecords.value.length) {
    loadHistory(1);
  }
}

function handleHistoryPageChange(page: number) {
  loadHistory(page);
}

async function handleSelectConversation(item: AiConversationVO) {
  if (!item.id || item.id === activeConversationId.value) return;
  activeConversationId.value = item.id;
  messagesLoading.value = true;
  try {
    const list = await fetchAiMessages(item.id);
    historyMessages.value = list || [];
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '加载会话详情失败');
  } finally {
    messagesLoading.value = false;
  }
}
</script>

<style scoped>
.ai-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px 12px;
}

.ai-container {
  max-width: 1200px;
  margin: 0 auto;
}

.ai-header {
  margin-bottom: 16px;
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

.title {
  margin: 8px 0 4px;
  font-size: 24px;
  font-weight: 700;
}

.subtitle {
  margin: 0;
  font-size: 13px;
  color: #6b7280;
}

.ai-body {
  display: grid;
  grid-template-columns: minmax(320px, 380px) minmax(0, 1fr);
  gap: 16px;
  align-items: flex-start;
}

.form-card,
.result-card {
  border-radius: 10px;
}

.plan-content {
  max-height: 620px;
  overflow: auto;
}

.plan-text {
  margin: 4px 0 0;
  font-size: 13px;
  color: #111827;
  line-height: 1.7;
  white-space: pre-wrap;
}

.plan-summary {
  margin: 0 0 8px;
  font-size: 14px;
  color: #111827;
  line-height: 1.7;
}

.plan-meta {
  margin: 0 0 12px;
  font-size: 13px;
  color: #6b7280;
}

.plan-timeline {
  margin-top: 8px;
}

.phase-block {
  padding: 8px 0;
}

.phase-goal {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 600;
}

.phase-suggestion {
  margin: 0 0 6px;
  font-size: 13px;
  color: #4b5563;
  white-space: pre-wrap;
}

.phase-tasks {
  margin: 0;
  padding-left: 18px;
  font-size: 13px;
  color: #374151;
  line-height: 1.7;
}

.loading-wrap {
  padding: 12px 0;
}

.empty-wrap {
  padding: 40px 0;
}

.result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.history-container {
  display: flex;
  gap: 12px;
  height: 100%;
}

.history-list {
  width: 40%;
  border-right: 1px solid #e5e7eb;
  padding-right: 8px;
  box-sizing: border-box;
}

.history-scroll {
  max-height: calc(100% - 40px);
}

.history-item {
  padding: 8px 10px;
  border-radius: 6px;
  cursor: pointer;
  margin-bottom: 6px;
  transition: background-color 0.15s ease;
}

.history-item:hover {
  background-color: #f3f4f6;
}

.history-item.active {
  background-color: #e5f2ff;
}

.history-title {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 2px;
}

.history-time {
  font-size: 12px;
  color: #6b7280;
}

.history-pagination {
  margin-top: 8px;
  text-align: right;
}

.history-messages {
  flex: 1;
  padding-left: 8px;
  box-sizing: border-box;
}

.messages-loading {
  padding-top: 12px;
}

.messages-empty {
  padding-top: 12px;
  font-size: 13px;
  color: #6b7280;
}

.messages-scroll {
  height: 100%;
}

.message-item {
  margin-bottom: 10px;
}

.message-user .message-content {
  background-color: #e5f2ff;
}

.message-ai .message-content {
  background-color: #f3f4f6;
}

.message-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 2px;
}

.message-role {
  font-weight: 500;
}

.message-content {
  padding: 6px 8px;
  border-radius: 6px;
  font-size: 13px;
  white-space: pre-wrap;
}

.plan-suggestion-text {
  white-space: pre-wrap;
  font-size: 13px;
  color: #6b7280; /* 分析过程整体置灰显示 */
}

@media (max-width: 900px) {
  .ai-body {
    grid-template-columns: 1fr;
  }
}
</style>

