<template>
  <el-container class="home-layout">
    <!-- 顶部导航栏 -->
    <el-header class="home-header">
      <div class="header-inner">
        <div class="logo" @click="router.push('/')">考研互助平台</div>
        <el-menu
          mode="horizontal"
          :default-active="activeMenu"
          class="nav-menu"
          @select="handleMenuSelect"
        >
          <el-menu-item index="home">首页</el-menu-item>
          <el-menu-item index="news">资讯中心</el-menu-item>
          <el-menu-item index="schools">院校信息库</el-menu-item>
          <el-menu-item index="resources">资料共享</el-menu-item>
          <el-menu-item index="qa">问答专区</el-menu-item>
          <el-sub-menu index="more">
            <template #title>更多功能</template>
            <el-menu-item index="experience">经验分享</el-menu-item>
          <el-menu-item index="forum">交流论坛</el-menu-item>
          <el-menu-item index="ai">AI 备考</el-menu-item>
          </el-sub-menu>
        </el-menu>
        <div class="user-area">
          <el-badge
            v-if="userStore.isLogin"
            :value="unreadNotificationCount"
            :hidden="!unreadNotificationCount"
            class="notification-badge"
          >
            <el-button type="primary" link class="icon-button" @click="goNotifications">
              <el-icon class="icon-button-icon">
                <Message />
              </el-icon>
              <span>消息</span>
            </el-button>
          </el-badge>
          <el-divider v-if="userStore.isLogin" direction="vertical" />
          <el-button
            type="primary"
            link
            class="icon-button"
            @click="router.push({ path: '/chat', query: { mode: 'private' } })"
          >
            <el-icon class="icon-button-icon">
              <ChatDotRound />
            </el-icon>
            <span>我的私信</span>
          </el-button>
          <el-divider direction="vertical" />
          <el-button
            type="primary"
            link
            class="icon-button"
            @click="router.push('/me')"
          >
            <el-icon class="icon-button-icon">
              <User />
            </el-icon>
            <span>个人中心</span>
          </el-button>
          <el-divider direction="vertical" />
          <el-button
            type="danger"
            link
            class="icon-button"
            @click="handleLogout"
          >
            <el-icon class="icon-button-icon">
              <SwitchButton />
            </el-icon>
            <span>退出</span>
          </el-button>
        </div>
      </div>
    </el-header>

    <el-main class="home-main">
      <div class="home-container">
        <!-- 轮播图区域 -->
        <section class="banner-section">
          <el-carousel height="260px" trigger="click" indicator-position="outside">
            <el-carousel-item v-for="item in banners" :key="item.id">
              <div class="banner-item" role="button" tabindex="0" @click="handleBannerClick(item)">
                <!-- 预留图片位：public/images/banners/1.png 2.png 3.png -->
                <img class="banner-img" :src="item.img" :alt="item.title" />
                <div class="banner-overlay" />
                <div class="banner-content">
                  <div class="banner-title">{{ item.title }}</div>
                  <div class="banner-desc">{{ item.desc }}</div>
                </div>
              </div>
            </el-carousel-item>
          </el-carousel>
        </section>

        <!-- 上方：资讯中心 + 热门院校 -->
        <section class="top-section">
          <el-row :gutter="20">
            <!-- 左侧：资讯中心 + 论坛 -->
            <el-col :xs="24" :md="17" class="left-top-col">
              <div class="panel panel-news">
                <div class="panel-header">
                  <h2 class="panel-title">资讯中心</h2>
                  <el-link
                    type="primary"
                    :underline="false"
                    class="more-link"
                    @click="router.push('/news')"
                  >
                    <span>更多</span>
                    <el-icon class="more-icon">
                      <ArrowRight />
                    </el-icon>
                  </el-link>
                </div>
                <el-divider class="panel-divider" />
                <el-row
                  v-for="item in homeNewsList"
                  :key="item.id"
                  class="news-item"
                  align="middle"
                  @click="router.push(`/news/${item.id}`)"
                >
                  <el-col :span="18" class="news-main">
                    <div class="news-title">{{ item.title }}</div>
                    <div class="news-meta">
                      <span>{{ item.category || '未分类' }}</span>
                      <span>·</span>
                      <span>{{ formatNewsTime(item.createTime) }}</span>
                    </div>
                  </el-col>
                  <el-col :span="6" class="news-extra">
                    <span class="news-hot">浏览 {{ item.viewCount ?? 0 }}</span>
                  </el-col>
                </el-row>
                <div v-if="!newsLoading && homeNewsList.length === 0" class="empty-wrap">
                  <el-empty description="暂无资讯" :image-size="60" />
                </div>
              </div>
              <div class="panel forum-panel">
                <div class="panel-header">
                  <h2 class="panel-title">交流论坛</h2>
                  <el-link
                    type="primary"
                    :underline="false"
                    class="more-link"
                    @click="router.push('/forum')"
                  >
                    <span>进入论坛</span>
                    <el-icon class="more-icon">
                      <ArrowRight />
                    </el-icon>
                  </el-link>
                </div>
                <el-divider class="panel-divider" />
                <ul class="forum-list">
                  <li
                    v-for="msg in homeForumList"
                    :key="msg.id"
                    class="forum-item"
                    @click="router.push('/forum')"
                  >
                    <div class="forum-item-main">
                      <span class="forum-user">{{ msg.senderName || '匿名用户' }}</span>
                      <span class="forum-content" :title="msg.content">
                        {{ msg.content }}
                      </span>
                    </div>
                    <div class="forum-meta">
                      {{ formatNewsTime(msg.createTime) }}
                    </div>
                  </li>
                  <li v-if="!forumLoading && homeForumList.length === 0" class="forum-item empty">
                    <span class="forum-empty-text">论坛还没有新的发言，去说点什么吧～</span>
                  </li>
                </ul>
              </div>
            </el-col>

            <!-- 右侧：热门院校 -->
            <el-col :xs="24" :md="7">
              <div class="panel">
                <div class="panel-header">
                  <h2 class="panel-title">热门院校</h2>
                  <el-link
                    type="primary"
                    :underline="false"
                    class="more-link"
                    @click="router.push('/schools')"
                  >
                    <span>更多</span>
                    <el-icon class="more-icon">
                      <ArrowRight />
                    </el-icon>
                  </el-link>
                </div>
                <el-divider class="panel-divider" />
                <div class="school-list">
                  <el-card
                    v-for="school in hotSchoolList"
                    :key="school.id"
                    class="school-card"
                    shadow="hover"
                    @click="router.push('/schools')"
                  >
                    <div class="school-name">{{ school.name }}</div>
                    <div class="school-tags">
                      <el-tag v-if="school.type" size="small" type="success">{{ school.type }}</el-tag>
                      <el-tag v-if="school.city" size="small" class="tag-thin">{{ school.city }}</el-tag>
                    </div>
                    <div class="school-meta">
                      <span>浏览量：{{ school.viewCount ?? 0 }}</span>
                    </div>
                  </el-card>
                  <div v-if="!schoolLoading && hotSchoolList.length === 0" class="empty-wrap">
                    <el-empty description="暂无院校数据" :image-size="60" />
                  </div>
                </div>
              </div>
            </el-col>
          </el-row>
        </section>

        <!-- 下方：资料共享 / 经验分享 / 问答专区 -->
        <section class="bottom-section">
          <el-row :gutter="20">
            <!-- 资料共享 -->
            <el-col :xs="24" :md="8">
              <div class="panel">
                <div class="panel-header">
                  <h3 class="panel-title">资料共享</h3>
                  <div class="panel-header-right">
                    <el-segmented
                      v-model="resourceSort"
                      :options="sortOptions"
                      size="small"
                    />
                    <el-link
                      type="primary"
                      :underline="false"
                      class="more-link"
                      @click="router.push('/resources')"
                    >
                      <span>更多</span>
                      <el-icon class="more-icon">
                        <ArrowRight />
                      </el-icon>
                  </el-link>
                  </div>
                </div>
                <el-divider class="panel-divider" />
                <ul class="list">
                  <li v-for="item in topResources" :key="item.id" class="list-item" @click="router.push(`/resource/${item.id}`)">
                    <div class="list-title">
                      <el-tag size="small" type="info" class="tag-thin">
                        {{ item.subject }}
                      </el-tag>
                      <span class="list-text">{{ item.title }}</span>
                    </div>
                    <div class="list-meta">
                      下载 {{ item.downloadCount ?? 0 }} · 点赞 {{ item.likeCount ?? 0 }}
                    </div>
                  </li>
                  <li v-if="!resourceLoading && topResources.length === 0" class="list-item">
                    <div class="list-meta" style="color: #9ca3af">暂无资料</div>
                  </li>
                </ul>
              </div>
            </el-col>

            <!-- 经验分享 -->
            <el-col :xs="24" :md="8">
              <div class="panel">
                <div class="panel-header">
                  <h3 class="panel-title">经验分享</h3>
                  <div class="panel-header-right">
                    <el-segmented
                      v-model="experienceSort"
                      :options="sortOptions"
                      size="small"
                    />
                    <el-link
                      type="primary"
                      :underline="false"
                      class="more-link"
                      @click="router.push('/experience')"
                    >
                      <span>更多</span>
                      <el-icon class="more-icon">
                        <ArrowRight />
                      </el-icon>
                  </el-link>
                  </div>
                </div>
                <el-divider class="panel-divider" />
                <ul class="list">
                  <li
                    v-for="item in topExperience"
                    :key="item.id"
                    class="list-item"
                    @click="router.push(`/experience/${item.id}`)"
                  >
                    <div class="list-title">
                      <el-tag v-if="item.isTop" type="danger" size="small" effect="dark" class="badge-inline">置顶</el-tag>
                      <el-tag v-if="item.isEssence" type="warning" size="small" effect="dark" class="badge-inline">精华</el-tag>
                      <span class="list-text">{{ item.title }}</span>
                    </div>
                    <div class="list-meta">
                      {{ item.authorName || '匿名' }} · {{ item.likeCount ?? 0 }} 点赞
                    </div>
                  </li>
                  <li v-if="!experienceLoading && topExperience.length === 0" class="list-item">
                    <div class="list-meta" style="color: #9ca3af">暂无经验贴</div>
                  </li>
                </ul>
              </div>
            </el-col>

            <!-- 问答专区 -->
            <el-col :xs="24" :md="8">
              <div class="panel">
                <div class="panel-header">
                  <h3 class="panel-title">问答专区</h3>
                  <div class="panel-header-right">
                    <el-segmented
                      v-model="qaSort"
                      :options="sortOptions"
                      size="small"
                    />
                    <el-link type="primary" :underline="false" class="more-link" @click="router.push('/qa')">
                      <span>更多</span>
                      <el-icon class="more-icon">
                        <ArrowRight />
                      </el-icon>
                  </el-link>
                  </div>
                </div>
                <el-divider class="panel-divider" />
                <ul class="list">
                  <li v-for="item in topQa" :key="item.id" class="list-item" @click="router.push(`/qa/${item.id}`)">
                    <div class="list-title">
                      <span class="list-text">{{ item.title }}</span>
                    </div>
                    <div class="list-meta">
                      {{ item.authorName || '匿名' }} · {{ formatDate(item.createTime) }}
                    </div>
                  </li>
                  <li v-if="!qaLoading && topQa.length === 0" class="list-item">
                    <div class="list-meta" style="color: #9ca3af">暂无问答</div>
                  </li>
                </ul>
              </div>
            </el-col>
          </el-row>
        </section>
      </div>
    </el-main>

    <!-- 底部版权 -->
    <el-footer class="home-footer">
      <div class="footer-inner">
        © {{ new Date().getFullYear() }} 考研互助平台 · 为大学生考研提供资讯、资料与交流支持
      </div>
    </el-footer>
  </el-container>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ChatDotRound, User, SwitchButton, ArrowRight, Message } from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/user';
import {
  fetchExperiencePostPage,
  parsePageData as parseExpPage,
  type ExperiencePostVO,
  type PageResult as ExpPageResult,
} from '@/api/experience';
import { fetchQuestionPage, parseQaPageData, type QaQuestionVO } from '@/api/qa';
import { fetchPublicHistory, parsePageData as parseChatPageData, type ChatMessageVO } from '@/api/chat';
import request from '@/utils/request';
import { fetchUnreadNotificationCount } from '@/api/account';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const unreadNotificationCount = ref(0);

const activeMenu = computed(() => {
  if (route.path.startsWith('/news')) return 'news';
  if (route.path.startsWith('/schools')) return 'schools';
  if (route.path.startsWith('/resources')) return 'resources';
  if (route.path.startsWith('/experience')) return 'experience';
  if (route.path.startsWith('/qa')) return 'qa';
  if (route.path.startsWith('/forum')) return 'forum';
  if (route.path.startsWith('/ai')) return 'ai';
  return 'home';
});

const handleMenuSelect = (index: string) => {
  const pathMap: Record<string, string> = {
    home: '/',
    news: '/news',
    schools: '/schools',
    resources: '/resources',
    experience: '/experience',
    qa: '/qa',
    forum: '/forum',
    ai: '/ai/plan',
  };
  const target = pathMap[index];
  if (target) router.push(target);
};

const goNotifications = () => {
  router.push({ path: '/me', query: { tab: 'notifications' } });
};

const handleLogout = () => {
  userStore.logout();
  ElMessage.success('已退出登录');
  router.push('/login');
};

async function loadUnreadNotifications() {
  if (!userStore.isLogin) {
    unreadNotificationCount.value = 0;
    return;
  }
  try {
    const res = await fetchUnreadNotificationCount();
    unreadNotificationCount.value = typeof res === 'number' ? res : 0;
  } catch {
    unreadNotificationCount.value = 0;
  }
}

interface HomeBannerItem {
  id: number;
  title: string;
  desc: string;
  img: string;
  to?: string;
}

function handleBannerClick(item: HomeBannerItem) {
  if (item.to) router.push(item.to);
}

// 轮播图静态数据（图片位：public/images/img/bg1.png bg2.png bg3.png）
const banners: HomeBannerItem[] = [
  {
    id: 1,
    title: '2026 考研最新政策解读',
    desc: '教育部发布最新招生政策，提前了解有备无患',
    img: '/images/img/dh1.png',
    to: '/news',
  },
  {
    id: 2,
    title: '热门院校报录比分析',
    desc: '清北复交 985/211 报考难度全景解析',
    img: '/images/img/dh2.png',
    // 你要求：报录比分析 → 跳到院校页
    to: '/schools',
  },
  {
    id: 3,
    title: '高分经验分享',
    desc: '上岸学长在线答疑，带你少走弯路',
    img: '/images/img/dh3.png',
    to: '/experience',
  },
];

// 首页顶部：最新资讯 & 热门院校
interface HomeNewsItem {
  id: number;
  title: string;
  summary?: string;
  category?: string;
  viewCount?: number;
  createTime?: string;
}

interface HomeSchoolItem {
  id: number;
  name?: string;
  schoolName?: string;
  universityName?: string;
  type?: string;
  city?: string;
  viewCount?: number;
}

const newsLoading = ref(false);
const homeNewsList = ref<HomeNewsItem[]>([]);

const schoolLoading = ref(false);
const hotSchoolList = ref<HomeSchoolItem[]>([]);

// 论坛首页预览
const forumLoading = ref(false);
const homeForumList = ref<ChatMessageVO[]>([]);

// 资料 / 经验 / 问答 聚合
const sortOptions: { label: string; value: 'hot' | 'time' }[] = [
  { label: '热度', value: 'hot' },
  { label: '时间', value: 'time' },
];

type SortType = 'hot' | 'time';

interface HomeResourceItem {
  id: number;
  title: string;
  subject?: string;
  downloadCount?: number;
  viewCount?: number;
  likeCount?: number;
  collectCount?: number;
  createTime?: string;
}

const resourceLoading = ref(false);
const resourceAll = ref<HomeResourceItem[]>([]);
const resourceSort = ref<SortType>('hot');

const experienceLoading = ref(false);
const experienceAll = ref<ExperiencePostVO[]>([]);
const experienceSort = ref<SortType>('hot');

const qaLoading = ref(false);
const qaAll = ref<QaQuestionVO[]>([]);
const qaSort = ref<SortType>('time');

function parseResourcePage<T>(
  res: ExpPageResult<T> | T[] | null | undefined,
  pagination: { pageNum: number; pageSize: number },
) {
  if (Array.isArray(res)) {
    return { list: res, total: res.length, current: pagination.pageNum, size: pagination.pageSize };
  }
  if (!res || typeof res !== 'object') {
    return { list: [], total: 0, current: pagination.pageNum, size: pagination.pageSize };
  }
  const raw = res as Record<string, unknown>;
  const page = (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
    ? raw.data
    : raw) as Record<string, unknown>;
  const list = (page.records ?? page.list ?? page.content ?? []) as HomeResourceItem[];
  const total = Number(page.total ?? page.totalElements ?? 0);
  const current = Number(page.pageNum ?? page.current ?? pagination.pageNum);
  const size = Number(page.pageSize ?? page.size ?? pagination.pageSize);
  return { list: Array.isArray(list) ? list : [], total, current, size };
}

async function fetchResourceList() {
  try {
    resourceLoading.value = true;
    const res = await request.get<ExpPageResult<HomeResourceItem> | HomeResourceItem[]>(
      '/resource/page',
      {
        params: {
          pageNum: 1,
          pageSize: 20,
        },
      },
    );
    const parsed = parseResourcePage(res, { pageNum: 1, pageSize: 20 });
    resourceAll.value = parsed.list;
  } catch {
    resourceAll.value = [];
  } finally {
    resourceLoading.value = false;
  }
}

async function fetchExperienceList() {
  try {
    experienceLoading.value = true;
    const res = await fetchExperiencePostPage({
      pageNum: 1,
      pageSize: 20,
    });
    const parsed = parseExpPage(res as ExpPageResult<ExperiencePostVO>, {
      pageNum: 1,
      pageSize: 20,
    });
    experienceAll.value = parsed.list;
  } catch {
    experienceAll.value = [];
  } finally {
    experienceLoading.value = false;
  }
}

async function fetchQaList() {
  try {
    qaLoading.value = true;
    const res = await fetchQuestionPage({ pageNum: 1, pageSize: 20 });
    const parsed = parseQaPageData(res, { pageNum: 1, pageSize: 20 });
    qaAll.value = parsed.list;
  } catch {
    qaAll.value = [];
  } finally {
    qaLoading.value = false;
  }
}

async function fetchHomeNews() {
  try {
    newsLoading.value = true;
    const res = await request.get<ExpPageResult<HomeNewsItem> | HomeNewsItem[]>('/news/page', {
      params: {
        pageNum: 1,
        pageSize: 4,
      },
    });
    const parsed = parseResourcePage(res as ExpPageResult<HomeNewsItem>, {
      pageNum: 1,
      pageSize: 4,
    });
    // 时间倒序，取前 4 条
    const list = [...parsed.list].sort(
      (a, b) => parseDate(b.createTime) - parseDate(a.createTime),
    );
    homeNewsList.value = list.slice(0, 4);
  } catch {
    homeNewsList.value = [];
  } finally {
    newsLoading.value = false;
  }
}

async function fetchHotSchools() {
  try {
    schoolLoading.value = true;
    const res = await request.get<ExpPageResult<HomeSchoolItem> | HomeSchoolItem[]>(
      '/school/page',
      {
        params: {
          pageNum: 1,
          pageSize: 50,
        },
      },
    );
    const parsed = parseResourcePage<HomeSchoolItem>(res as ExpPageResult<HomeSchoolItem>, {
      pageNum: 1,
      pageSize: 50,
    });
    const list = (parsed.list || []).map((s: HomeSchoolItem) => ({
      ...s,
      name: s.name ?? s.schoolName ?? s.universityName ?? '未知院校',
      viewCount: s.viewCount ?? 0,
    }));
    // 按浏览量倒序，取前 4 所
    list.sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0));
    hotSchoolList.value = list.slice(0, 4);
  } catch {
    hotSchoolList.value = [];
  } finally {
    schoolLoading.value = false;
  }
}

async function fetchHomeForum() {
  try {
    forumLoading.value = true;
    const res = await fetchPublicHistory({ pageNum: 1, pageSize: 20 });
    const parsed = parseChatPageData<ChatMessageVO>(res, { pageNum: 1, pageSize: 20 });
    // 按时间倒序取前 5 条
    const list = [...parsed.list].sort(
      (a, b) => parseDate(b.createTime) - parseDate(a.createTime),
    );
    homeForumList.value = list.slice(0, 5);
  } catch {
    homeForumList.value = [];
  } finally {
    forumLoading.value = false;
  }
}

function computeHotScore(obj: { likeCount?: number; collectCount?: number; viewCount?: number; downloadCount?: number; commentCount?: number }) {
  return (
    (obj.likeCount ?? 0) * 2 +
    (obj.collectCount ?? 0) * 2 +
    (obj.viewCount ?? 0) +
    (obj.downloadCount ?? 0) * 3 +
    (obj.commentCount ?? 0) * 2
  );
}

function parseDate(value?: string) {
  if (!value) return 0;
  const t = Date.parse(value);
  return Number.isNaN(t) ? 0 : t;
}

const topResources = computed(() => {
  const list = [...resourceAll.value];
  list.sort((a, b) => {
    if (resourceSort.value === 'time') {
      return parseDate(b.createTime) - parseDate(a.createTime);
    }
    return computeHotScore(b) - computeHotScore(a);
  });
  return list.slice(0, 3);
});

const topExperience = computed(() => {
  const list = [...experienceAll.value];
  list.sort((a, b) => {
    // 置顶帖优先
    const aTop = a.isTop ? 1 : 0;
    const bTop = b.isTop ? 1 : 0;
    if (aTop !== bTop) return bTop - aTop;
    if (experienceSort.value === 'time') {
      return parseDate(b.createTime) - parseDate(a.createTime);
    }
    return computeHotScore(b) - computeHotScore(a);
  });
  return list.slice(0, 3);
});

const topQa = computed(() => {
  const list = [...qaAll.value];
  list.sort((a, b) => {
    if (qaSort.value === 'time') {
      // 按更新时间倒序（兜底用创建时间）
      return parseDate(b.updateTime || b.createTime) - parseDate(a.updateTime || a.createTime);
    }
    // 热度：按浏览量倒序
    const va = a.viewCount ?? 0;
    const vb = b.viewCount ?? 0;
    if (vb !== va) return vb - va;
    // 浏览量相同时按更新时间倒序
    return parseDate(b.updateTime || b.createTime) - parseDate(a.updateTime || a.createTime);
  });
  return list.slice(0, 3);
});

function formatDate(time?: string) {
  if (!time) return '';
  const t = parseDate(time);
  if (!t) return '';
  return new Date(t).toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
  });
}

function formatNewsTime(time?: string) {
  if (!time) return '';
  const t = parseDate(time);
  if (!t) return '';
  const d = new Date(t);
  return d.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
  });
}

onMounted(() => {
  fetchHomeNews();
  fetchHotSchools();
  fetchHomeForum();
  fetchResourceList();
  fetchExperienceList();
  fetchQaList();
  loadUnreadNotifications();
});

watch(
  () => userStore.isLogin,
  (loggedIn) => {
    if (loggedIn) {
      loadUnreadNotifications();
    } else {
      unreadNotificationCount.value = 0;
    }
  },
);
</script>

<style scoped>
.home-layout {
  min-height: 100vh;
  background: #f3f4f6;
}

/* 顶部导航 */
.home-header {
  background-color: #ffffff;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.08);
  padding: 0;
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  font-size: 20px;
  font-weight: 700;
  color: #1d4ed8;
  margin-right: 24px;
  white-space: nowrap;
  cursor: pointer;
}

.nav-menu {
  flex: 1;
  border-bottom: none;
  min-width: 0;
}

:deep(.nav-menu .el-menu-item),
:deep(.nav-menu .el-sub-menu__title) {
  padding: 0 12px;
  font-size: 14px;
}

:deep(.nav-menu .el-sub-menu__title) {
  padding-right: 28px; /* 给右侧箭头预留空间，避免文字重叠 */
}

:deep(.nav-menu .el-sub-menu__icon-arrow) {
  margin-left: 0;
  right: 8px; /* 将箭头固定在菜单项右侧 */
}

.user-area {
  margin-left: 12px;
  display: flex;
  align-items: center;
}

.notification-badge {
  margin-right: 8px;
}

.icon-button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.icon-button-icon {
  margin-right: 2px;
}

/* 主体布局 */
.home-main {
  padding: 24px 12px 40px;
}

.home-container {
  max-width: 1200px;
  margin: 0 auto;
}

/* 轮播图 */
.banner-section {
  margin-bottom: 24px;
}

.banner-item {
  height: 100%;
  border-radius: 12px;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  padding: 32px 48px;
  color: #ffffff;
  cursor: pointer;
  user-select: none;
  background: linear-gradient(135deg, #2563eb 0%, #4f46e5 50%, #0ea5e9 100%);
}

.banner-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.banner-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(2, 6, 23, 0.45) 0%, rgba(2, 6, 23, 0.18) 55%, rgba(2, 6, 23, 0.1) 100%);
}

.banner-content {
  position: relative;
  z-index: 1;
  max-width: 620px;
}

.banner-item:hover .banner-overlay {
  background: linear-gradient(90deg, rgba(2, 6, 23, 0.52) 0%, rgba(2, 6, 23, 0.22) 55%, rgba(2, 6, 23, 0.12) 100%);
}

.banner-title {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 12px;
}

.banner-desc {
  font-size: 14px;
  opacity: 0.9;
}

/* 上方板块 */
.top-section {
  margin-bottom: 24px;
}

/* 通用面板样式 */
.panel {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
  padding: 16px 18px 18px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.left-top-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.panel-news {
  flex: 2 1 0;
  overflow: visible;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.panel-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.panel-divider {
  margin: 10px 0 12px;
}

.panel-header-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.more-link {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 13px;
}

.more-icon {
  font-size: 14px;
}

/* 最新资讯 */
.news-item {
  padding: 6px 0;
}

.news-item + .news-item {
  border-top: 1px dashed #e5e7eb;
}

.news-main {
  display: flex;
  flex-direction: column;
}

.news-title {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
  margin-bottom: 2px;
}

.news-meta {
  font-size: 12px;
  color: #9ca3af;
  display: flex;
  gap: 4px;
  align-items: center;
}

.news-extra {
  text-align: right;
  font-size: 12px;
}

.news-hot {
  color: #f97316;
}

/* 论坛预览面板（右侧独立卡片） */
.forum-panel {
  flex: 1 1 0;
}

.forum-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.forum-item {
  padding: 4px 0;
  cursor: pointer;
}

.forum-item + .forum-item {
  border-top: 1px dashed #e5e7eb;
}

.forum-item-main {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 2px;
}

.forum-user {
  font-size: 12px;
  color: #2563eb;
  white-space: nowrap;
}

.forum-content {
  font-size: 12px;
  color: #111827;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.forum-meta {
  font-size: 11px;
  color: #9ca3af;
}

.forum-item.empty {
  border-top: none;
}

.forum-empty-text {
  font-size: 12px;
  color: #9ca3af;
}

/* 热门院校 */
.school-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.school-card {
  border-radius: 10px;
}

.school-name {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 6px;
}

.school-tags {
  display: flex;
  gap: 6px;
  margin-bottom: 6px;
}

.tag-thin {
  border-radius: 999px;
}

.school-meta {
  font-size: 12px;
  color: #6b7280;
}

/* 下方三列 */
.bottom-section {
  margin-bottom: 8px;
}

.list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.list-item {
  padding: 6px 0;
}

.list-item + .list-item {
  border-top: 1px dashed #e5e7eb;
}

.list-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 2px;
}

.list-text {
  font-size: 14px;
  color: #111827;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.badge-inline {
  flex-shrink: 0;
}

.list-meta {
  font-size: 12px;
  color: #9ca3af;
}

/* 底部版权 */
.home-footer {
  background: #ffffff;
  border-top: 1px solid #e5e7eb;
  padding: 12px 0;
}

.footer-inner {
  max-width: 1200px;
  margin: 0 auto;
  font-size: 12px;
  color: #9ca3af;
  text-align: center;
}

/* 响应式 */
@media (max-width: 768px) {
  .header-inner {
    flex-wrap: wrap;
    justify-content: center;
  }

  .nav-menu {
    justify-content: center;
  }

  .user-area {
    display: none;
  }

  .home-main {
    padding: 16px 8px 24px;
  }

  .panel {
    padding: 14px 14px 16px;
  }
}
</style>
