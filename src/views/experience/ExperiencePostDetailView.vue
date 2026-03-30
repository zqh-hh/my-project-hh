<template>
  <div class="detail-page">
    <div class="detail-container">
      <el-card shadow="hover" class="detail-card">
        <template #header>
          <div class="card-header">
            <el-button link type="primary" class="back-link" @click="router.push('/experience')">
              <el-icon class="back-icon">
                <ArrowLeft />
              </el-icon>
              返回经验列表
            </el-button>
            <div v-if="detail && canEdit" class="header-actions">
              <el-button link type="primary" @click="goEdit">编辑</el-button>
              <el-button link type="danger" @click="handleDelete">删除</el-button>
            </div>
          </div>
        </template>

        <el-skeleton :loading="loading" animated :rows="8">
          <template #default>
            <div v-if="detail" class="detail-content">
              <h1 class="title">
                <el-tag v-if="detail.isTop" type="danger" size="small" effect="dark" class="badge-top">置顶</el-tag>
                <el-tag v-if="detail.isEssence" type="warning" size="small" effect="dark" class="badge-essence">精华</el-tag>
                {{ detail.title }}
              </h1>
              <div class="author-bar">
                <router-link
                  v-if="detail.authorId"
                  :to="`/user/${detail.authorId}`"
                  class="author-link"
                  @click.stop
                >
                  <el-avatar :size="40" :src="resolveAvatar(detail.authorAvatar)">
                    {{ (detail.authorName || '?').charAt(0) }}
                  </el-avatar>
                  <div class="author-info">
                    <span class="author-name">{{ detail.authorName || '匿名' }}</span>
                    <span class="author-time">{{ formatTime(detail.createTime) }}</span>
                  </div>
                </router-link>
                <el-button
                  v-if="detail.authorId && isViewingOthers && userStore.isLogin"
                  :type="detail.isFollowing ? 'default' : 'primary'"
                  :loading="followLoading"
                  size="small"
                  class="follow-btn"
                  @click.prevent.stop="handleFollow"
                >
                  {{ detail.isFollowing ? '已关注' : '关注' }}
                </el-button>
              </div>

              <div class="meta-tags">
                <el-tag v-if="detail.category" size="small" type="info">{{ detail.category }}</el-tag>
              </div>

              <div class="stats">
                <span class="stat-item">
                  <el-icon><View /></el-icon>
                  {{ detail.viewCount ?? 0 }} 浏览
                </span>
                <span class="stat-item">
                  <el-icon><Star /></el-icon>
                  {{ detail.likeCount ?? 0 }} 点赞
                </span>
                <span class="stat-item">
                  <el-icon><Collection /></el-icon>
                  {{ detail.collectCount ?? 0 }} 收藏
                </span>
                <span class="stat-item">
                  <el-icon><ChatDotRound /></el-icon>
                  {{ detail.commentCount ?? 0 }} 评论
                </span>
              </div>

              <div class="content-body">{{ detail.content }}</div>

              <div class="action-buttons">
                <el-button
                  :type="detail.isLiked ? 'primary' : 'default'"
                  :loading="liking"
                  :disabled="!userStore.isLogin"
                  @click="handleLike"
                >
                  <span class="thumb-icon">👍</span>
                  {{ liking ? '...' : (detail.isLiked ? '已点赞' : '点赞') }}
                </el-button>
                <el-button
                  :type="detail.isDisliked ? 'danger' : 'default'"
                  :loading="disliking"
                  :disabled="!userStore.isLogin"
                  @click="handleDislike"
                >
                  <span class="thumb-down-icon">👎</span>
                  {{ disliking ? '...' : (detail.isDisliked ? '已点踩' : '点踩') }}
                </el-button>
                <el-button
                  :type="detail.isCollected ? 'primary' : 'default'"
                  :loading="collecting"
                  :disabled="!userStore.isLogin"
                  @click="handleCollect"
                >
                  <el-icon><Collection /></el-icon>
                  {{ collecting ? '...' : (detail.isCollected ? '已收藏' : '收藏') }}
                </el-button>
              </div>

              <!-- 评论区 -->
              <div class="comment-section">
                <h3 class="comment-title">评论 ({{ commentTotal }})</h3>
                <!-- 顶层评论输入框：只有在未选中“回复某条评论”时显示 -->
                <div v-if="userStore.isLogin && !activeReplyId" class="comment-input">
                  <el-input
                    v-model="commentContent"
                    type="textarea"
                    :rows="3"
                    placeholder="写下你的评论..."
                    maxlength="500"
                    show-word-limit
                  />
                  <el-button
                    type="primary"
                    :loading="submittingComment"
                    :disabled="!commentContent.trim()"
                    class="submit-btn"
                    @click="submitComment"
                  >
                    发表评论
                  </el-button>
                </div>
                <p v-else class="login-tip">
                  <el-link type="primary" @click="router.push({ path: '/login', query: { redirect: route.fullPath } })">
                    登录后发表评论
                  </el-link>
                </p>

                <div v-loading="commentLoading" class="comment-list">
                  <div v-for="c in commentTree" :key="c.id" class="comment-item">
                    <div class="comment-avatar">
                      <el-avatar :size="36" :src="resolveAvatar(c.userAvatar)">
                        {{ (c.userName || c.username || '?').charAt(0) }}
                      </el-avatar>
                    </div>
                    <div class="comment-body">
                      <div class="comment-meta">
                        <router-link
                          :to="`/user/${c.userId}`"
                          class="comment-user-link"
                          @click.stop
                        >
                          <span class="comment-user">{{ c.userName || c.username || '匿名' }}</span>
                        </router-link>
                        <span v-if="c.replyToUserName" class="reply-to">
                          回复 {{ c.replyToUserName }}
                        </span>
                        <span class="comment-time">{{ formatTime(c.createTime) }}</span>
                      </div>
                      <p class="comment-content">{{ c.content }}</p>
                      <div class="comment-actions">
                        <el-button
                          v-if="userStore.isLogin"
                          link
                          size="small"
                          @click="handleCommentLike(c)"
                        >
                          <span class="thumb-icon-small">👍</span>
                          <span>赞 {{ c.likeCount ?? 0 }}</span>
                        </el-button>
                        <el-button
                          v-if="userStore.isLogin"
                          link
                          size="small"
                          @click="handleCommentDislike(c)"
                        >
                          <span class="thumb-down-icon-small">👎</span>
                          <span>踩 {{ c.dislikeCount ?? 0 }}</span>
                        </el-button>
                        <el-button
                          v-if="userStore.isLogin"
                          link
                          type="primary"
                          size="small"
                          @click="replyTo(c)"
                        >
                          回复
                        </el-button>
                      </div>
                      <!-- 楼中楼内联回复框 -->
                      <div
                        v-if="userStore.isLogin && activeReplyId === c.id"
                        class="reply-inline"
                      >
                        <el-input
                          v-model="commentContent"
                          type="textarea"
                          :rows="2"
                          :placeholder="`回复 ${c.userName || c.username || '这条评论'}...`"
                          maxlength="500"
                          show-word-limit
                        />
                        <div class="reply-inline-actions">
                          <el-button
                            size="small"
                            type="primary"
                            :loading="submittingComment"
                            :disabled="!commentContent.trim()"
                            @click="submitComment"
                          >
                            发送
                          </el-button>
                          <el-button size="small" @click="cancelReply">
                            取消
                          </el-button>
                        </div>
                      </div>
                      <div v-if="c.children && c.children.length" class="comment-children">
                        <div
                          v-for="child in c.children"
                          :key="child.id"
                          class="child-comment"
                        >
                          <div class="comment-avatar">
                            <el-avatar :size="28" :src="resolveAvatar(child.userAvatar)">
                              {{ (child.userName || child.username || '?').charAt(0) }}
                            </el-avatar>
                          </div>
                          <div class="comment-body">
                            <div class="comment-meta">
                              <router-link
                                :to="`/user/${child.userId}`"
                                class="comment-user-link"
                                @click.stop
                              >
                                <span class="comment-user">
                                  {{ child.userName || child.username || '匿名' }}
                                </span>
                              </router-link>
                              <span v-if="child.replyToUserName" class="reply-to">
                                回复 {{ child.replyToUserName }}
                              </span>
                              <span class="comment-time">{{ formatTime(child.createTime) }}</span>
                            </div>
                            <p class="comment-content">{{ child.content }}</p>
                            <div class="comment-actions">
                              <el-button
                                v-if="userStore.isLogin"
                                link
                                size="small"
                                @click="handleCommentLike(child)"
                              >
                                <span class="thumb-icon-small">👍</span>
                                <span>赞 {{ child.likeCount ?? 0 }}</span>
                              </el-button>
                              <el-button
                                v-if="userStore.isLogin"
                                link
                                size="small"
                                @click="handleCommentDislike(child)"
                              >
                                <span class="thumb-down-icon-small">👎</span>
                                <span>踩 {{ child.dislikeCount ?? 0 }}</span>
                              </el-button>
                              <el-button
                                v-if="userStore.isLogin"
                                link
                                type="primary"
                                size="small"
                                @click="replyTo(child)"
                              >
                                回复
                              </el-button>
                            </div>
                            <div
                              v-if="userStore.isLogin && activeReplyId === child.id"
                              class="reply-inline"
                            >
                              <el-input
                                v-model="commentContent"
                                type="textarea"
                                :rows="2"
                                :placeholder="`回复 ${child.userName || child.username || '这条评论'}...`"
                                maxlength="500"
                                show-word-limit
                              />
                              <div class="reply-inline-actions">
                                <el-button
                                  size="small"
                                  type="primary"
                                  :loading="submittingComment"
                                  :disabled="!commentContent.trim()"
                                  @click="submitComment"
                                >
                                  发送
                                </el-button>
                                <el-button size="small" @click="cancelReply">
                                  取消
                                </el-button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <el-empty v-if="!commentLoading && commentList.length === 0" description="暂无评论" :image-size="60" />
                  <div v-if="commentTotal > commentList.length" class="load-more">
                    <el-button link type="primary" :loading="commentLoading" @click="loadMoreComments">
                      加载更多
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
            <el-empty v-else description="未获取到经验贴详情" />
          </template>
        </el-skeleton>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { View, Star, Collection, ChatDotRound, ArrowLeft } from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/user';
import request from '@/utils/request';
import {
  fetchExperiencePostDetail,
  fetchComments,
  createComment,
  toggleLike,
  toggleDislike,
  toggleCollect,
  toggleCommentLike,
  toggleCommentDislike,
  deleteExperiencePost,
  parsePageData,
  type ExperiencePostVO,
  type ExperiencePostCommentVO,
  type PageResult,
} from '@/api/experience';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const loading = ref(false);
const detail = ref<ExperiencePostVO | null>(null);
const liking = ref(false);
const disliking = ref(false);
const collecting = ref(false);
const followLoading = ref(false);
const commentLoading = ref(false);
const submittingComment = ref(false);
const commentList = ref<ExperiencePostCommentVO[]>([]);
const commentTotal = ref(0);
const commentContent = ref('');
const replyParentId = ref<number | undefined>(undefined);
const activeReplyId = ref<number | null>(null);
const commentPageNum = ref(1);
const commentPageSize = ref(10);

const commentTree = computed<ExperiencePostCommentVO[]>(() => buildCommentTree(commentList.value));

const postId = computed(() => Number(route.params.id));

const canEdit = computed(() => {
  if (!detail.value || !userStore.userInfo) return false;
  const myId = userStore.userInfo.id;
  const authorId = detail.value.authorId;
  const isAdmin = userStore.userInfo.isAdmin || userStore.userInfo.role === 1;
  return authorId === myId || isAdmin;
});

const isViewingOthers = computed(() => {
  const id = detail.value?.authorId;
  const myId = userStore.userInfo?.id;
  return id && myId && id !== myId;
});

function resolveAvatar(url: string | null | undefined): string {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
  const origin = base.replace(/\/api\/?$/, '');
  return url.startsWith('/') ? `${origin}${url}` : `${origin}/${url}`;
}

function formatTime(time?: string): string {
  if (!time) return '-';
  try {
    const date = new Date(time);
    if (Number.isNaN(date.getTime())) return time;
    return date.toLocaleString('zh-CN');
  } catch {
    return time;
  }
}

async function fetchDetail() {
  const id = postId.value;
  if (!id) {
    ElMessage.error('经验贴 ID 无效');
    return;
  }
  try {
    loading.value = true;
    detail.value = await fetchExperiencePostDetail(id);
  } catch (error) {
    const msg = error instanceof Error ? error.message : '获取详情失败';
    ElMessage.error(msg);
  } finally {
    loading.value = false;
  }
}

async function handleLike() {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录');
    router.push({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }
  const id = postId.value;
  if (!id) return;
  try {
    liking.value = true;
    const isLiked = await toggleLike(id);
    if (detail.value) {
      detail.value.isLiked = isLiked;
      detail.value.likeCount = (detail.value.likeCount ?? 0) + (isLiked ? 1 : -1);
      // 点赞时，如果已点踩则取消点踩（互斥）
      if (isLiked && detail.value.isDisliked) {
        detail.value.isDisliked = false;
        if ((detail.value.dislikeCount ?? 0) > 0) {
          detail.value.dislikeCount = (detail.value.dislikeCount ?? 0) - 1;
        }
      }
    }
    ElMessage.success(isLiked ? '点赞成功' : '已取消点赞');
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '操作失败');
  } finally {
    liking.value = false;
  }
}

async function handleDislike() {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录');
    router.push({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }
  const id = postId.value;
  if (!id) return;
  try {
    disliking.value = true;
    const isDisliked = await toggleDislike(id);
    if (detail.value) {
      detail.value.isDisliked = isDisliked;
      detail.value.dislikeCount = (detail.value.dislikeCount ?? 0) + (isDisliked ? 1 : -1);
      if (isDisliked && detail.value.isLiked) {
        detail.value.isLiked = false;
        if ((detail.value.likeCount ?? 0) > 0) {
          detail.value.likeCount = (detail.value.likeCount ?? 0) - 1;
        }
      }
    }
    ElMessage.success(isDisliked ? '已点踩' : '已取消点踩');
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '操作失败');
  } finally {
    disliking.value = false;
  }
}

async function handleCollect() {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录');
    router.push({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }
  const id = postId.value;
  if (!id) return;
  try {
    collecting.value = true;
    const isCollected = await toggleCollect(id);
    if (detail.value) {
      detail.value.isCollected = isCollected;
      detail.value.collectCount = (detail.value.collectCount ?? 0) + (isCollected ? 1 : -1);
    }
    ElMessage.success(isCollected ? '收藏成功' : '已取消收藏');
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '操作失败');
  } finally {
    collecting.value = false;
  }
}

async function handleFollow() {
  const authorId = detail.value?.authorId;
  if (!authorId) return;
  followLoading.value = true;
  try {
    const isFollowing = await request.post<boolean>(`/user/follow/${authorId}`);
    if (detail.value) detail.value.isFollowing = isFollowing;
    ElMessage.success(isFollowing ? '关注成功' : '已取关');
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  } finally {
    followLoading.value = false;
  }
}

function goEdit() {
  router.push(`/experience/${postId.value}/edit`);
}

async function handleDelete() {
  try {
    await ElMessageBox.confirm('确定要删除这篇经验贴吗？', '删除确认', {
      type: 'warning',
    });
    await deleteExperiencePost(postId.value);
    ElMessage.success('删除成功');
    router.push('/experience');
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error(e instanceof Error ? e.message : '删除失败');
    }
  }
}

async function fetchCommentsList(reset = false) {
  if (reset) commentPageNum.value = 1;
  try {
    commentLoading.value = true;
    const res = await fetchComments(postId.value, {
      pageNum: commentPageNum.value,
      pageSize: commentPageSize.value,
    });
    const parsed = parsePageData(
      res as PageResult<ExperiencePostCommentVO>,
      { pageNum: commentPageNum.value, pageSize: commentPageSize.value }
    );
    if (reset) {
      commentList.value = parsed.list;
    } else {
      commentList.value = [...commentList.value, ...parsed.list];
    }
    // 优先用接口里的 total，没有的话就用当前列表长度
    commentTotal.value = parsed.total || commentList.value.length;
  } catch {
    if (reset) commentList.value = [];
    commentTotal.value = 0;
  } finally {
    commentLoading.value = false;
  }
}

function loadMoreComments() {
  commentPageNum.value += 1;
  fetchCommentsList(false);
}

function buildCommentTree(list: ExperiencePostCommentVO[]): ExperiencePostCommentVO[] {
  if (!Array.isArray(list) || list.length === 0) return [];

  // 情况一：后端已经返回好了 children（树形结构），我们只做排序，直接返回即可
  const hasChildrenFromServer = list.some((c) => Array.isArray(c.children) && c.children.length > 0);
  const sortFn = (a: ExperiencePostCommentVO, b: ExperiencePostCommentVO) => {
    const ta = a.createTime ?? '';
    const tb = b.createTime ?? '';
    return ta.localeCompare(tb);
  };

  let roots: ExperiencePostCommentVO[] = [];

  if (hasChildrenFromServer) {
    roots = list.filter((item) => !item.parentId);
  } else {
    // 情况二：后端返回的是扁平列表（只有 parentId），前端自行构建树
    const map = new Map<number, ExperiencePostCommentVO & { children?: ExperiencePostCommentVO[] }>();

    list.forEach((item) => {
      const node = item as ExperiencePostCommentVO & { children?: ExperiencePostCommentVO[] };
      const idNum = Number(node.id);
      const parentIdNum =
        node.parentId === undefined || node.parentId === null
          ? undefined
          : Number(node.parentId);
      node.id = idNum;
      node.parentId = parentIdNum;
      node.children = [];
      map.set(idNum, node);
    });

    map.forEach((node) => {
      if (node.parentId !== undefined && node.parentId !== null && map.has(node.parentId)) {
        const parent = map.get(node.parentId)!;
        if (!parent.children) parent.children = [];
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    });
  }

  // 统一：将任意多级楼中楼压扁为两级：root + 所有子孙
  const flattenChildren = (root: ExperiencePostCommentVO) => {
    const flat: ExperiencePostCommentVO[] = [];
    const rootName = root.userName || root.username;
    const visited = new Set<number>();

    const dfs = (node: ExperiencePostCommentVO, parentName?: string) => {
      const idNum = Number(node.id);
      if (visited.has(idNum)) return;
      visited.add(idNum);

      if (node !== root) {
        // 没有 replyToUserName 的时候，用父评论的昵称填充，做到“谁回复谁”
        if (!node.replyToUserName && parentName) {
          node.replyToUserName = parentName;
        }
        flat.push(node);
      }

      if (node.children && node.children.length) {
        const currentName = node.userName || node.username || parentName;
        node.children.forEach((child) => dfs(child, currentName));
      }
    };

    dfs(root, rootName);
    root.children = flat;
  };

  roots.sort(sortFn);
  roots.forEach((r) => {
    flattenChildren(r);
    if (r.children && r.children.length > 1) {
      r.children.sort(sortFn);
    }
  });

  return roots;
}

function replyTo(c: ExperiencePostCommentVO) {
  replyParentId.value = c.id;
  activeReplyId.value = c.id;
  // 默认不自动带 @ 文本，避免光标跳到顶部；如果需要可以恢复下面这一行
  // commentContent.value = `@${c.userName || c.username || '匿名'} `;
  commentContent.value = '';
}

async function handleCommentLike(c: ExperiencePostCommentVO) {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录');
    return;
  }
  try {
    const isLiked = await toggleCommentLike(c.id);
    const target = commentList.value.find((item) => item.id === c.id);
    if (target) {
      target.isLiked = isLiked;
      target.likeCount = (target.likeCount ?? 0) + (isLiked ? 1 : -1);
      if (isLiked && target.isDisliked) {
        target.isDisliked = false;
        if ((target.dislikeCount ?? 0) > 0) {
          target.dislikeCount = (target.dislikeCount ?? 0) - 1;
        }
      }
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '操作失败');
  }
}

async function handleCommentDislike(c: ExperiencePostCommentVO) {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录');
    return;
  }
  try {
    const isDisliked = await toggleCommentDislike(c.id);
    const target = commentList.value.find((item) => item.id === c.id);
    if (target) {
      target.isDisliked = isDisliked;
      target.dislikeCount = (target.dislikeCount ?? 0) + (isDisliked ? 1 : -1);
      if (isDisliked && target.isLiked) {
        target.isLiked = false;
        if ((target.likeCount ?? 0) > 0) {
          target.likeCount = (target.likeCount ?? 0) - 1;
        }
      }
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '操作失败');
  }
}

async function submitComment() {
  const content = commentContent.value.trim();
  if (!content) return;
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录');
    return;
  }
  try {
    submittingComment.value = true;
    await createComment(postId.value, {
      content,
      parentId: replyParentId.value,
    });
    ElMessage.success('评论成功');
    commentContent.value = '';
    replyParentId.value = undefined;
    activeReplyId.value = null;
    commentPageNum.value = 1;
    await fetchCommentsList(true);
    if (detail.value) {
      detail.value.commentCount = (detail.value.commentCount ?? 0) + 1;
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '评论失败');
  } finally {
    submittingComment.value = false;
  }
}

function cancelReply() {
  activeReplyId.value = null;
  replyParentId.value = undefined;
  commentContent.value = '';
}

onMounted(async () => {
  await fetchDetail();
  if (detail.value) {
    fetchCommentsList(true);
  }
});
</script>

<style scoped>
.detail-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px 12px;
}

.detail-container {
  max-width: 900px;
  margin: 0 auto;
}

.detail-card {
  border-radius: 10px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.back-icon {
  font-size: 16px;
}

.detail-content {
  padding: 20px 0;
}

.title {
  margin: 0 0 16px;
  font-size: 26px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  line-height: 1.4;
  color: #111827;
}

.author-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.author-link {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: inherit;
  flex: 1;
}

.author-link:hover {
  color: var(--el-color-primary);
}

.author-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.author-name {
  font-weight: 600;
  font-size: 15px;
}

.author-time {
  font-size: 12px;
  color: #9ca3af;
}

.follow-btn {
  flex-shrink: 0;
}

.meta-tags {
  margin-bottom: 16px;
}

.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  padding: 12px 0;
  font-size: 14px;
  color: #6b7280;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.content-body {
  margin: 24px 0;
  font-size: 15px;
  line-height: 1.8;
  color: #374151;
  white-space: pre-wrap;
  word-break: break-word;
}

.action-buttons {
  display: flex;
  gap: 12px;
  padding: 20px 0;
  border-top: 1px solid #e5e7eb;
}

.thumb-icon,
.thumb-down-icon {
  margin-right: 4px;
}

.comment-section {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
}

.comment-title {
  margin: 0 0 16px;
  font-size: 18px;
  font-weight: 600;
}

.comment-input {
  margin-bottom: 24px;
}

.submit-btn {
  margin-top: 12px;
}

.login-tip {
  margin: 16px 0;
  font-size: 14px;
  color: #6b7280;
}

.comment-list {
  min-height: 80px;
}

.comment-item {
  display: flex;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid #f3f4f6;
}

.comment-children {
  margin-top: 8px;
  padding-left: 44px;
  border-left: 2px solid #f3f4f6;
}

.child-comment {
  display: flex;
  gap: 10px;
  padding: 8px 0;
  border-bottom: none;
}

.comment-avatar {
  flex-shrink: 0;
}

.comment-body {
  flex: 1;
}

.comment-meta {
  margin-bottom: 6px;
}

.comment-user-link {
  color: inherit;
  text-decoration: none;
}

.comment-user-link:hover .comment-user {
  color: #409eff;
}

.comment-user {
  font-weight: 600;
  font-size: 14px;
}

.reply-to {
  font-size: 13px;
  color: #9ca3af;
}

.comment-time {
  font-size: 12px;
  color: #9ca3af;
  margin-left: 8px;
}

.comment-content {
  margin: 0 0 8px;
  font-size: 14px;
  line-height: 1.6;
  color: #374151;
}

.load-more {
  padding: 16px 0;
  text-align: center;
}

.comment-actions {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 12px;
}

.thumb-icon-small,
.thumb-down-icon-small {
  font-size: 14px;
  margin-right: 2px;
}

.reply-inline {
  margin-top: 8px;
}

.reply-inline-actions {
  margin-top: 4px;
  display: flex;
  gap: 8px;
}
</style>
