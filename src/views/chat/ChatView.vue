<template>
  <div class="chat-page">
    <div class="chat-container">
      <div class="chat-header">
        <div class="header-left">
          <el-button link type="primary" class="back-link" @click="router.push('/')">
            <el-icon class="back-icon">
              <ArrowLeft />
            </el-icon>
            返回首页
          </el-button>
          <h2 class="chat-title">交流论坛</h2>
        </div>
        <div class="header-right">
          <el-segmented
            v-if="showModeSwitcher"
            v-model="chatMode"
            :options="modeOptions"
            size="small"
            @change="onModeChange"
          />
        </div>
      </div>

      <el-card shadow="hover" class="chat-card">
        <template #header>
          <div class="card-top">
            <div class="room-title">
              <span v-if="chatMode === 'public'">交流论坛</span>
              <span v-else-if="targetUserId">与 {{ targetUserName || `用户 ${targetUserId}` }} 的私信</span>
              <span v-else>我的私信</span>
            </div>
            <div class="room-actions">
              <el-tag v-if="connected" type="success" size="small">已连接</el-tag>
              <el-tag v-else type="info" size="small">未连接</el-tag>
              <el-button link type="primary" :disabled="connecting" @click="reconnect">
                重连
              </el-button>
            </div>
          </div>
        </template>

        <div class="chat-body">
          <!-- 左侧：私信会话列表 -->
          <div v-if="chatMode === 'private'" class="chat-sidebar">
            <div class="sidebar-header">私信会话</div>
            <div v-if="recentContacts.length === 0" class="sidebar-empty">
              暂无私信会话
            </div>
            <div
              v-for="c in recentContacts"
              :key="c.userId"
              class="sidebar-item"
              :class="{ active: c.userId === targetUserId }"
              @click="openContact(c.userId)"
            >
              <div class="sidebar-top-row">
                <div class="sidebar-name">{{ c.userName || `用户 ${c.userId}` }}</div>
                <el-popconfirm
                  title="确定删除该对话吗？"
                  confirm-button-text="删除"
                  cancel-button-text="取消"
                  confirm-button-type="danger"
                  @confirm.stop="handleDeleteConversation(c.userId)"
                >
                  <template #reference>
                    <el-button link type="danger" size="small" @click.stop>删除</el-button>
                  </template>
                </el-popconfirm>
              </div>
              <div class="sidebar-last">
                <span class="sidebar-content">{{ c.lastContent || '...' }}</span>
                <span class="sidebar-time">{{ formatShortTime(c.lastTime) }}</span>
              </div>
            </div>
          </div>

          <!-- 右侧：消息列表 + 输入框 -->
          <div class="chat-main">
            <div ref="listRef" class="message-list" v-loading="historyLoading">
              <div v-if="messages.length === 0 && !historyLoading" class="empty-wrap">
                <el-empty description="暂无消息" :image-size="80" />
              </div>

              <div
                v-for="m in messages"
                :key="m.localKey"
                class="message-item"
                :class="{ mine: m.senderId === myUserId }"
              >
                <el-avatar
                  :size="36"
                  :src="resolveAvatar(m.senderAvatar)"
                  class="msg-avatar"
                  :class="{ clickable: chatMode === 'public' && !!m.senderId && m.senderId !== myUserId }"
                  @click="onAvatarClick(m)"
                >
                  {{ (m.senderName || '?').charAt(0) }}
                </el-avatar>
                <div class="msg-content">
                  <div class="msg-meta">
                    <span class="msg-name">{{ m.senderName || '匿名' }}</span>
                    <span class="msg-time">{{ formatTime(m.createTime) }}</span>
                  </div>
                  <div class="msg-bubble">{{ m.content }}</div>
                </div>
              </div>
            </div>

            <div class="composer">
              <el-input
                v-model="draft"
                type="textarea"
                :rows="3"
                placeholder="输入消息，Enter 发送，Shift+Enter 换行"
                maxlength="1000"
                show-word-limit
                @keydown.enter.exact.prevent="handleSend"
              />
              <div class="composer-actions">
                <el-button
                  type="primary"
                  :loading="sending"
                  :disabled="!draft.trim() || !canSend"
                  @click="handleSend"
                >
                  发送
                </el-button>
              </div>
              <div v-if="chatMode === 'private' && !userStore.isLogin" class="login-tip">
                <el-link type="primary" @click="goLogin">登录后才能发起私信</el-link>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft } from '@element-plus/icons-vue';
import { Client, type IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client/dist/sockjs';
import { useUserStore } from '@/stores/user';
import {
  fetchPublicHistory,
  fetchPrivateHistory,
  parsePageData,
  type ChatMessageVO,
  type PageResult,
} from '@/api/chat';
import request from '@/utils/request';

type ChatMode = 'public' | 'private';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const modeOptions = [
  { label: '公共', value: 'public' },
  { label: '私信', value: 'private' },
];

const targetUserId = computed(() => {
  const q = route.query.userId;
  const id = q ? Number(q) : undefined;
  return id && id > 0 ? id : undefined;
});

const routeMode = computed<ChatMode>(() =>
  route.query.mode === 'private' ? 'private' : 'public'
);

const chatMode = ref<ChatMode>(
  targetUserId.value || routeMode.value === 'private' ? 'private' : 'public'
);

// “我的私信”入口（/chat?mode=private）下，不需要公共/私信切换，只保留私信
const showModeSwitcher = computed(() => routeMode.value !== 'private');

const targetUserName = ref<string>('');

const myUserId = computed(() => userStore.userInfo?.id);

const historyLoading = ref(false);
const connecting = ref(false);
const connected = ref(false);
const sending = ref(false);
const draft = ref('');
const listRef = ref<HTMLElement | null>(null);

type UiMessage = ChatMessageVO & { localKey: string };
const messages = ref<UiMessage[]>([]);

interface ContactItem {
  userId: number;
  userName?: string;
  lastContent?: string;
  lastTime?: string;
}

const recentContacts = ref<ContactItem[]>([]);
const CONTACTS_STORAGE_KEY = 'chat_recent_contacts';
const LAST_TARGET_STORAGE_KEY = 'chat_last_target_user_id';

let stomp: Client | null = null;

function formatTime(time?: string) {
  if (!time) return '';
  try {
    const d = new Date(time);
    if (Number.isNaN(d.getTime())) return String(time);

    const now = new Date();
    const sameDay =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();

    if (sameDay) {
      // 今天的消息，只显示时:分，更接近微信效果
      return d.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    }

    // 非当天：显示 月-日 时:分
    const datePart = d.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
    });
    const timePart = d.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    return `${datePart} ${timePart}`;
  } catch {
    return String(time);
  }
}

function resolveAvatar(url: string | undefined) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
  const origin = base.replace(/\/api\/?$/, '');
  return url.startsWith('/') ? `${origin}${url}` : `${origin}/${url}`;
}

function toSockUrl() {
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
  const origin = base.replace(/\/api\/?$/, '');
  return `${origin}/api/ws`;
}

const canSend = computed(() => {
  if (chatMode.value === 'public') return true;
  return userStore.isLogin && !!targetUserId.value;
});

async function scrollToBottom() {
  await nextTick();
  const el = listRef.value;
  if (!el) return;
  el.scrollTop = el.scrollHeight;
}

function pushMessage(m: ChatMessageVO) {
  const localKey = `${m.id ?? 'tmp'}-${m.senderId}-${m.createTime ?? Date.now()}`;
  messages.value.push({ ...m, localKey });
  scrollToBottom();
}

function applyHistory(list: ChatMessageVO[]) {
  messages.value = list.map((m, idx) => ({
    ...m,
    localKey: `${m.id ?? 'h'}-${idx}-${m.senderId}-${m.createTime ?? idx}`,
  }));
  scrollToBottom();
}

function updateContactsFromMessage(m: ChatMessageVO) {
  if (!myUserId.value) return;
  const myId = myUserId.value;

  let partnerId: number | undefined;
  let partnerName: string | undefined;

  if (m.senderId === myId && m.receiverId) {
    partnerId = m.receiverId;
    partnerName = targetUserName.value || String(m.receiverId);
  } else if (m.senderId !== myId) {
    partnerId = m.senderId;
    partnerName = m.senderName;
  }

  if (!partnerId) return;

  const idx = recentContacts.value.findIndex((c) => c.userId === partnerId);
  const base: ContactItem = {
    userId: partnerId,
    userName: partnerName,
    lastContent: m.content,
    lastTime: m.createTime,
  };

  if (idx >= 0) {
    recentContacts.value.splice(idx, 1, { ...recentContacts.value[idx], ...base });
  } else {
    recentContacts.value.unshift(base);
  }

  // 持久化到 localStorage，方便“我的私信”恢复会话列表
  try {
    localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(recentContacts.value));
    // 当前会话对方作为最近打开的 target
    localStorage.setItem(LAST_TARGET_STORAGE_KEY, String(partnerId));
  } catch {
    // ignore storage errors
  }
}

function formatShortTime(time?: string) {
  if (!time) return '';
  try {
    const d = new Date(time);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
  } catch {
    return '';
  }
}

function filterIncoming(m: ChatMessageVO): boolean {
  if (chatMode.value === 'public') {
    return m.roomId === 'public' || m.chatType === 0 || m.receiverId == null;
  }
  // 私信：只显示我与 targetUserId 的消息
  const myId = myUserId.value;
  const tid = targetUserId.value;
  if (!myId || !tid) return false;
  const a = m.senderId === myId && m.receiverId === tid;
  const b = m.senderId === tid && m.receiverId === myId;
  // 有些后端可能不回 receiverId（或用 roomId 标识），退化为 roomId 判断
  const roomMatch =
    !!m.roomId && m.roomId.includes(String(myId)) && m.roomId.includes(String(tid));
  return a || b || roomMatch;
}

async function fetchHistory() {
  try {
    historyLoading.value = true;
    if (chatMode.value === 'public') {
      const res = await fetchPublicHistory({ pageNum: 1, pageSize: 50 });
      const parsed = parsePageData(res as PageResult<ChatMessageVO>, {
        pageNum: 1,
        pageSize: 50,
      });
      applyHistory(parsed.list);
      return;
    }

    const tid = targetUserId.value;
    if (!tid) {
      applyHistory([]);
      return;
    }
    if (!userStore.isLogin) {
      applyHistory([]);
      return;
    }
    const res = await fetchPrivateHistory(tid, { pageNum: 1, pageSize: 50 });
    const parsed = parsePageData(res as PageResult<ChatMessageVO>, {
      pageNum: 1,
      pageSize: 50,
    });
    applyHistory(parsed.list);
    parsed.list.forEach(updateContactsFromMessage);
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '获取历史消息失败');
  } finally {
    historyLoading.value = false;
  }
}

function disconnect() {
  try {
    stomp?.deactivate();
  } finally {
    stomp = null;
    connected.value = false;
    connecting.value = false;
  }
}

function connect() {
  disconnect();

  connecting.value = true;
  const socket = new SockJS(toSockUrl()) as unknown as WebSocket;
  const client = new Client({
    webSocketFactory: () => socket as unknown as WebSocket,
    reconnectDelay: 0, // 我们自己控制
    connectHeaders: userStore.accessToken
      ? { Authorization: `Bearer ${userStore.accessToken}` }
      : undefined,
    onConnect: () => {
      connected.value = true;
      connecting.value = false;

      if (chatMode.value === 'public') {
        client.subscribe('/topic/chat/public', (frame: IMessage) => {
          try {
            const msg = JSON.parse(frame.body) as ChatMessageVO;
            if (filterIncoming(msg)) pushMessage(msg);
          } catch {
            // ignore
          }
        });
      } else {
        client.subscribe('/user/queue/chat', (frame: IMessage) => {
          try {
            const msg = JSON.parse(frame.body) as ChatMessageVO;
            updateContactsFromMessage(msg);
            if (filterIncoming(msg)) pushMessage(msg);
          } catch {
            // ignore
          }
        });
      }
    },
    onStompError: (frame) => {
      connecting.value = false;
      connected.value = false;
      ElMessage.error(frame.headers.message || 'WebSocket 连接失败');
    },
    onWebSocketClose: () => {
      connecting.value = false;
      connected.value = false;
    },
    onWebSocketError: () => {
      connecting.value = false;
      connected.value = false;
    },
  });

  stomp = client;
  client.activate();
}

function reconnect() {
  connect();
}

function goLogin() {
  router.push({ path: '/login', query: { redirect: route.fullPath } });
}

async function resolveTargetUserName() {
  const tid = targetUserId.value;
  if (!tid) {
    targetUserName.value = '';
    return;
  }
  try {
    const u = await request.get<{ username?: string }>(`/user/${tid}`);
    targetUserName.value = u?.username ?? '';
  } catch {
    targetUserName.value = '';
  }
}

async function handleSend() {
  const content = draft.value.trim();
  if (!content) return;
  if (!canSend.value) return;

  try {
    sending.value = true;
    if (!stomp || !connected.value) {
      ElMessage.warning('未连接，正在重连…');
      connect();
      return;
    }
    if (chatMode.value === 'public') {
      stomp.publish({
        destination: '/app/chat/public',
        body: JSON.stringify({ content }),
      });
    } else {
      const tid = targetUserId.value;
      const myId = myUserId.value;
      if (!tid || !myId) return;
      stomp.publish({
        destination: `/app/chat/private/${tid}`,
        body: JSON.stringify({ content }),
      });
    }
    draft.value = '';
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '发送失败');
  } finally {
    sending.value = false;
  }
}

function onModeChange(mode: ChatMode) {
  if (mode === 'private' && !userStore.isLogin) {
    ElMessage.warning('请先登录后查看私信');
    router.push({ path: '/login', query: { redirect: '/chat?mode=private' } });
    return;
  }
  const query = { ...route.query } as Record<string, string>;
  if (mode === 'private') {
    query.mode = 'private';
  } else {
    delete query.mode;
  }
  router.replace({ path: route.path, query });
}

function onAvatarClick(m: UiMessage) {
  // 点击头像跳转到对应用户主页
  if (!m.senderId) return;
  router.push(`/user/${m.senderId}`);
}

watch(
  () => [route.query.userId, routeMode.value],
  () => {
    chatMode.value =
      targetUserId.value || routeMode.value === 'private' ? 'private' : 'public';
    resolveTargetUserName();
    fetchHistory();
    connect();
  }
);

function openContact(userId: number) {
  if (!userId) return;
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录后查看私信');
    router.push({ path: '/login', query: { redirect: `/chat?userId=${userId}` } });
    return;
  }
  router.push({ path: '/chat', query: { userId, mode: 'private' } });
}

function handleDeleteConversation(userId: number) {
  if (!userId) return;
  const idx = recentContacts.value.findIndex((c) => c.userId === userId);
  if (idx >= 0) {
    recentContacts.value.splice(idx, 1);
    try {
      localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(recentContacts.value));
      const last = localStorage.getItem(LAST_TARGET_STORAGE_KEY);
      if (last && Number(last) === userId) {
        localStorage.removeItem(LAST_TARGET_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }

  // 如果当前正在查看被删除的会话，清空消息并回到“我的私信”空状态
  if (chatMode.value === 'private' && targetUserId.value === userId) {
    messages.value = [];
    const query = { ...route.query } as Record<string, string>;
    delete query.userId;
    query.mode = 'private';
    router.replace({ path: route.path, query });
  }
}

function loadContactsFromStorage() {
  try {
    const raw = localStorage.getItem(CONTACTS_STORAGE_KEY);
    if (raw) {
      const list = JSON.parse(raw) as ContactItem[];
      if (Array.isArray(list)) {
        recentContacts.value = list;
      }
    }
  } catch {
    recentContacts.value = [];
  }
}

onMounted(async () => {
  loadContactsFromStorage();

  // 如果是“我的私信”入口（私信模式但没有指定 userId），且本地有最近会话，则自动打开最近一次会话
  if (chatMode.value === 'private' && !targetUserId.value && recentContacts.value) {
    const first = recentContacts.value[0];
    if (first && first.userId) {
      openContact(first.userId);
      return;
    }
  }

  await resolveTargetUserName();
  await fetchHistory();
  connect();
});

onBeforeUnmount(() => {
  disconnect();
});
</script>

<style scoped>
.chat-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px 12px;
}
.chat-container {
  max-width: 960px;
  margin: 0 auto;
}
.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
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
.chat-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #111827;
}
.chat-card {
  border-radius: 10px;
}
.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.room-title {
  font-weight: 600;
}
.room-actions {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.chat-body {
  display: flex;
  flex-direction: row;
  gap: 14px;
}
.chat-sidebar {
  width: 220px;
  flex-shrink: 0;
  border-right: 1px solid #e5e7eb;
  padding-right: 10px;
}
.sidebar-header {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 10px;
}
.sidebar-empty {
  font-size: 13px;
  color: #9ca3af;
}
.sidebar-item {
  padding: 8px 6px;
  border-radius: 6px;
  cursor: pointer;
}
.sidebar-item:hover {
  background: #f3f4f6;
}
.sidebar-item.active {
  background: #e0e7ff;
}
.sidebar-name {
  font-size: 14px;
  color: #111827;
  margin-bottom: 2px;
}
.sidebar-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 4px;
}
.sidebar-last {
  display: flex;
  justify-content: space-between;
  gap: 6px;
  font-size: 12px;
  color: #9ca3af;
}
.sidebar-content {
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sidebar-time {
  flex-shrink: 0;
}
.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.message-list {
  height: 520px;
  overflow: auto;
  padding: 10px 6px;
  background: #f9fafb;
  border-radius: 10px;
}
.empty-wrap {
  padding: 40px 0;
}
.message-item {
  display: flex;
  gap: 10px;
  padding: 10px 6px;
}
.message-item.mine {
  flex-direction: row-reverse;
}
.msg-avatar {
  flex-shrink: 0;
}
.msg-avatar.clickable {
  cursor: pointer;
}
.msg-content {
  max-width: 78%;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.message-item.mine .msg-content {
  align-items: flex-end;
}
.msg-meta {
  display: flex;
  gap: 10px;
  align-items: center;
  font-size: 12px;
  color: #9ca3af;
}
.msg-name {
  color: #6b7280;
}
.msg-bubble {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 14px;
  line-height: 1.6;
  color: #111827;
  white-space: pre-wrap;
  word-break: break-word;
}
.message-item.mine .msg-bubble {
  background: #e0e7ff;
  border-color: #c7d2fe;
}
.composer-actions {
  margin-top: 10px;
  display: flex;
  justify-content: flex-end;
}
.login-tip {
  margin-top: 10px;
  font-size: 12px;
  color: #9ca3af;
}
</style>

