import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { useUserStore } from '@/stores/user';

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { public: true, title: '登录 / 注册' },
  },
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/home/HomeView.vue'),
    meta: { requiresAuth: true, title: '首页' },
  },
  {
    path: '/news',
    name: 'News',
    component: () => import('@/views/news/NewsListView.vue'),
    meta: { public: true, title: '资讯中心' },
  },
  {
    path: '/news/:id',
    name: 'NewsDetail',
    component: () => import('@/views/news/NewsDetailView.vue'),
    meta: { public: true, title: '资讯详情' },
  },
  {
    path: '/schools',
    name: 'Schools',
    component: () => import('@/views/school/SchoolListView.vue'),
    meta: { public: true, title: '院校信息库' },
  },
  {
    path: '/schools/:id',
    name: 'SchoolDetail',
    component: () => import('@/views/school/SchoolDetailView.vue'),
    meta: { public: true, title: '院校详情' },
  },
  {
    path: '/resources',
    name: 'Resources',
    component: () => import('@/views/resource/ResourceListView.vue'),
    meta: { public: true, title: '资料共享' },
  },
  {
    path: '/resource/:id',
    name: 'ResourceDetail',
    component: () => import('@/views/resource/ResourceDetailView.vue'),
    meta: { public: true, title: '资料详情' },
  },
  {
    path: '/forum',
    name: 'Forum',
    component: () => import('@/views/chat/ChatView.vue'),
    meta: { public: true, title: '交流论坛' },
  },
  {
    path: '/chat',
    name: 'Chat',
    component: () => import('@/views/chat/ChatView.vue'),
    meta: { public: true, title: '聊天' },
  },
  {
    path: '/experience',
    name: 'Experience',
    component: () => import('@/views/experience/ExperiencePostListView.vue'),
    meta: { public: true, title: '经验分享' },
  },
  {
    path: '/experience/publish',
    name: 'ExperiencePublish',
    component: () => import('@/views/experience/ExperiencePostPublishView.vue'),
    meta: { requiresAuth: true, title: '发布经验' },
  },
  {
    path: '/experience/:id/edit',
    name: 'ExperienceEdit',
    component: () => import('@/views/experience/ExperiencePostPublishView.vue'),
    meta: { requiresAuth: true, title: '编辑经验' },
  },
  {
    path: '/experience/:id',
    name: 'ExperienceDetail',
    component: () => import('@/views/experience/ExperiencePostDetailView.vue'),
    meta: { public: true, title: '经验详情' },
  },
  {
    path: '/qa',
    name: 'QaList',
    component: () => import('@/views/qa/QaListView.vue'),
    meta: { public: true, title: '问答互助区' },
  },
  {
    path: '/qa/:id',
    name: 'QaDetail',
    component: () => import('@/views/qa/QaDetailView.vue'),
    meta: { public: true, title: '问题详情' },
  },
  {
    path: '/ai/plan',
    name: 'AiPlan',
    component: () => import('@/views/ai/AiPlanView.vue'),
    meta: { requiresAuth: true, title: 'AI 备考计划' },
  },
  {
    path: '/me',
    name: 'Me',
    component: () => import('@/views/me/MeLayoutView.vue'),
    meta: { requiresAuth: true, title: '个人中心' },
  },
  {
    path: '/points/recharge/result',
    name: 'PointsRechargeResult',
    component: () => import('@/views/me/PointsRechargeResultView.vue'),
    meta: { public: true, title: '积分充值结果' },
  },
  {
    path: '/user/:id',
    name: 'UserProfile',
    component: () => import('@/views/user/UserProfileView.vue'),
    meta: { public: true, title: '个人主页' },
  },
  // 管理员端简单骨架
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('@/views/admin/AdminLoginView.vue'),
    meta: { public: true, title: '管理员登录' },
  },
  {
    path: '/admin',
    name: 'AdminHome',
    component: () => import('@/views/admin/AdminHomeView.vue'),
    meta: { requiresAdmin: true, title: '管理后台' },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, _from, next) => {
  const userStore = useUserStore();
  if (!userStore.accessToken) {
    userStore.loadFromLocal();
  }

  if (to.meta?.title) {
    document.title = String(to.meta.title);
  }

  // 公共路由直接放行
  if (to.meta?.public) {
    return next();
  }

  // 需要登录的路由
  if (to.meta?.requiresAuth && !userStore.isLogin) {
    return next({ path: '/login', query: { redirect: to.fullPath } });
  }

  // 管理员路由
  if (to.meta?.requiresAdmin) {
    if (!userStore.isLogin) {
      return next({ path: '/admin/login', query: { redirect: to.fullPath } });
    }
    // 仅 isAdmin 或 role === 0 的账号可以访问
    if (!userStore.userInfo?.isAdmin && userStore.userInfo?.role !== 0) {
      return next({ path: '/' });
    }
  }

  next();
});

export default router;

