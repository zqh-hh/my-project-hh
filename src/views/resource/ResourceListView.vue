<template>
  <div class="resource-page">
    <div class="resource-container">
      <div class="resource-header">
        <div class="header-top">
          <el-button type="primary" link class="back-link" @click="router.push('/')">
            <el-icon class="back-icon">
              <ArrowLeft />
            </el-icon>
            返回首页
          </el-button>
          <el-button type="primary" @click="openUpload">上传资料</el-button>
        </div>
        <h2 class="resource-title">资料共享</h2>
        <span class="resource-subtitle">查找和下载考研资料，支持按分类、科目、院校筛选</span>
      </div>

      <el-card shadow="never" class="search-card">
        <el-form :inline="true" :model="queryForm" class="search-form">
          <el-form-item label="分类">
            <el-select
              v-model="queryForm.category"
              placeholder="全部分类"
              clearable
              style="width: 160px"
            >
              <el-option label="教材 PDF" value="教材 PDF" />
              <el-option label="历年真题" value="历年真题" />
              <el-option label="背诵资料" value="背诵资料" />
              <el-option label="经验总结" value="经验总结" />
              <el-option label="笔记资料" value="笔记资料" />
              <el-option label="模拟试题" value="模拟试题" />
              <el-option label="视频课程" value="视频课程" />
            </el-select>
          </el-form-item>
          <el-form-item label="科目">
            <el-input
              v-model="queryForm.subject"
              placeholder="请输入科目"
              clearable
              style="width: 160px"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item label="院校">
            <el-input
              v-model="queryForm.schoolName"
              placeholder="请输入院校名称"
              clearable
              style="width: 180px"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item label="关键字">
            <el-input
              v-model="queryForm.keyword"
              placeholder="请输入资料标题关键字"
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
            <div v-if="resourceList.length === 0" class="empty-wrap">
              <el-empty description="暂无资料数据" />
            </div>
            <div v-else class="resource-list">
              <div
                v-for="item in resourceList"
                :key="item.id"
                class="resource-item"
                @click="goDetail(item.id)"
              >
                <div class="item-cover">
                  <el-image
                    v-if="item.coverImage"
                    :src="item.coverImage"
                    :alt="item.title"
                    fit="cover"
                    class="cover-image"
                  />
                  <div v-else class="cover-placeholder">
                    <el-icon :size="40"><Document /></el-icon>
                  </div>
                  <div v-if="item.pointsRequired && item.pointsRequired > 0" class="points-badge">
                    {{ item.pointsRequired }}积分
                  </div>
                  <div v-else class="free-badge">免费</div>
                </div>
                <div class="item-content">
                  <h3 class="item-title">{{ item.title }}</h3>
                  <p class="item-description">{{ item.description || '暂无描述' }}</p>
                  <div class="item-meta">
                    <!-- <el-tag v-if="item.auditStatus === 0" size="small" type="warning">待审核</el-tag>
                    <el-tag v-else-if="item.auditStatus === 1" size="small" type="success">已通过</el-tag>
                    <el-tag v-else-if="item.auditStatus === 2" size="small" type="danger">未通过</el-tag> -->
                    <el-tag v-if="item.category" size="small" type="info">
                      {{ item.category }}
                    </el-tag>
                    <el-tag v-if="item.subject" size="small" type="success">
                      {{ item.subject }}
                    </el-tag>
                    <span v-if="item.schoolName" class="meta-text">
                      <el-icon><School /></el-icon>
                      {{ item.schoolName }}
                    </span>
                    <span v-if="item.uploaderId" class="meta-text uploader-meta">
                      <router-link
                        :to="`/user/${item.uploaderId}`"
                        class="uploader-link"
                        @click.stop
                      >
                        <el-avatar v-if="item.uploaderAvatar" :size="18" :src="item.uploaderAvatar" class="uploader-avatar" />
                        {{ item.uploaderName || '未知用户' }}
                      </router-link>
                    </span>
                  </div>
                  <div class="item-stats">
                    <span class="stat-item">
                      <el-icon><Download /></el-icon>
                      {{ item.downloadCount ?? 0 }}
                    </span>
                    <span class="stat-item">
                      <el-icon><View /></el-icon>
                      {{ item.viewCount ?? 0 }}
                    </span>
                    <span class="stat-item">
                      <el-icon><Star /></el-icon>
                      {{ item.likeCount ?? 0 }}
                    </span>
                    <span class="stat-item">
                      <el-icon><Collection /></el-icon>
                      {{ item.collectCount ?? 0 }}
                    </span>
                    <span class="stat-time">{{ formatTime(item.createTime) }}</span>
                  </div>
                  <div
                    v-if="item.uploaderId === userStore.userInfo?.id"
                    class="item-actions"
                    @click.stop
                  >
                    <el-button link type="primary" @click.stop="openEditResource(item)">
                      编辑
                    </el-button>
                    <el-popconfirm
                      title="确定要删除这条资料吗？"
                      confirm-button-text="删除"
                      cancel-button-text="取消"
                      confirm-button-type="danger"
                      @confirm="handleDeleteResource(item)"
                    >
                      <template #reference>
                        <el-button link type="danger">删除</el-button>
                      </template>
                    </el-popconfirm>
                  </div>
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
            :hide-on-single-page="true"
            @current-change="fetchResourceList"
            @size-change="handleSizeChange"
          />
        </div>
      </el-card>
    </div>

    <el-dialog
      v-model="uploadVisible"
      title="上传资料"
      width="560px"
      :close-on-click-modal="false"
      @closed="resetUploadForm"
    >
      <el-form ref="uploadFormRef" :model="uploadForm" :rules="uploadRules" label-width="100px">
        <el-form-item label="资料标题" prop="title">
          <el-input v-model="uploadForm.title" placeholder="请输入标题" maxlength="100" show-word-limit />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="uploadForm.description" type="textarea" placeholder="选填" :rows="3" />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-select v-model="uploadForm.category" placeholder="请选择分类" clearable style="width: 100%">
            <el-option label="教材 PDF" value="教材 PDF" />
            <el-option label="历年真题" value="历年真题" />
            <el-option label="背诵资料" value="背诵资料" />
            <el-option label="经验总结" value="经验总结" />
            <el-option label="笔记资料" value="笔记资料" />
            <el-option label="模拟试题" value="模拟试题" />
            <el-option label="视频课程" value="视频课程" />
          </el-select>
        </el-form-item>
        <el-form-item label="科目" prop="subject">
          <el-input v-model="uploadForm.subject" placeholder="如：数学一、政治" />
        </el-form-item>
        <el-form-item label="院校" prop="schoolId">
          <el-select
            v-model="uploadForm.schoolId"
            placeholder="请选择院校（选填）"
            clearable
            filterable
            style="width: 100%"
            @change="onUploadSchoolChange"
          >
            <el-option v-for="s in schoolOptions" :key="s.id" :label="s.name || s.schoolName || '未知'" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="专业" prop="majorId">
          <el-select v-model="uploadForm.majorId" placeholder="请先选择院校" clearable style="width: 100%" :disabled="!uploadForm.schoolId">
            <el-option v-for="m in majorOptions" :key="m.id" :label="m.name || m.majorName || '未知'" :value="m.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="所需积分" prop="pointsRequired">
          <el-input-number v-model="uploadForm.pointsRequired" :min="0" :max="9999" placeholder="0 表示免费" />
        </el-form-item>
        <el-form-item label="资料文件" prop="file">
          <el-upload
            ref="fileUploadRef"
            :auto-upload="false"
            :limit="1"
            accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.rar,.txt,.mp4,.avi,.mov"
            :on-change="onFileChange"
            :on-remove="onFileRemove"
          >
            <el-button type="primary">选择文件</el-button>
            <template #tip>
              <span class="el-upload__tip">支持 PDF、Word、PPT、Excel、压缩包、视频等，必填</span>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="封面图" prop="coverImage">
          <el-upload
            ref="coverUploadRef"
            :auto-upload="false"
            :limit="1"
            accept="image/*"
            :on-change="onCoverChange"
            :on-remove="onCoverRemove"
          >
            <el-button>选择封面（选填）</el-button>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="uploadVisible = false">取消</el-button>
        <el-button type="primary" :loading="uploading" @click="submitUpload">提交上传</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="editVisible" title="编辑资料" width="520px">
      <el-form :model="editForm" label-width="80px">
        <el-form-item label="标题">
          <el-input v-model="editForm.title" placeholder="请输入资料标题" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="editForm.description" type="textarea" :rows="3" placeholder="选填" />
        </el-form-item>
        <el-form-item label="分类">
          <el-input v-model="editForm.category" placeholder="选填" />
        </el-form-item>
        <el-form-item label="科目">
          <el-input v-model="editForm.subject" placeholder="选填" />
        </el-form-item>
        <el-form-item label="所需积分">
          <el-input-number v-model="editForm.pointsRequired" :min="0" :max="9999" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取 消</el-button>
        <el-button type="primary" :loading="editing" @click="submitEdit">
          保 存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/stores/user';
import {
  Document,
  Download,
  View,
  Star,
  Collection,
  School,
  ArrowLeft,
} from '@element-plus/icons-vue';
import request from '@/utils/request';

// 与后端 ResourceVO 一致，含审核与当前用户状态
interface ResourceItem {
  id: number;
  title: string;
  description?: string;
  category?: string;
  subject?: string;
  schoolId?: number;
  schoolName?: string;
  majorId?: number;
  fileUrl?: string;
  fileSize?: number;
  fileType?: string;
  coverImage?: string;
  uploaderId?: number;
  uploaderName?: string;
  uploaderAvatar?: string;
  downloadCount?: number;
  viewCount?: number;
  likeCount?: number;
  collectCount?: number;
  isLiked?: boolean;
  isCollected?: boolean;
  pointsRequired?: number;
  status?: number;
  submitTime?: string;
  /** 0 待审核 / 1 通过 / 2 不通过 */
  auditStatus?: number;
  auditTime?: string;
  auditRemark?: string;
  createTime?: string;
  updateTime?: string;
}

interface PageResult<T> {
  records?: T[];
  list?: T[];
  total?: number;
  current?: number;
  pageNum?: number;
  size?: number;
  pageSize?: number;
  pages?: number;
}

const router = useRouter();
const userStore = useUserStore();
const loading = ref(false);
const resourceList = ref<ResourceItem[]>([]);

// 上传相关
const uploadVisible = ref(false);
const uploading = ref(false);
const uploadFormRef = ref<FormInstance>();
const fileUploadRef = ref();
const coverUploadRef = ref();
const uploadFile = ref<File | null>(null);
const uploadCover = ref<File | null>(null);
const uploadForm = reactive({
  title: '',
  description: '',
  category: '',
  subject: '',
  schoolId: undefined as number | undefined,
  majorId: undefined as number | undefined,
  pointsRequired: 0,
});
const uploadRules: FormRules = {
  title: [{ required: true, message: '请输入资料标题', trigger: 'blur' }],
};
const schoolOptions = ref<{ id: number; name?: string; schoolName?: string }[]>([]);
const majorOptions = ref<{ id: number; name?: string; majorName?: string }[]>([]);

const queryForm = reactive({
  category: '',
  subject: '',
  schoolId: undefined as number | undefined,
  schoolName: '',
  keyword: '',
});

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

// 编辑相关
const editVisible = ref(false);
const editing = ref(false);
const editingId = ref<number | null>(null);
const editForm = reactive({
  title: '',
  description: '',
  category: '',
  subject: '',
  pointsRequired: 0,
});

const parsePageData = (data: PageResult<ResourceItem> | ResourceItem[] | null | undefined) => {
  if (Array.isArray(data)) {
    return {
      list: data,
      total: data.length,
      current: pagination.pageNum,
      size: pagination.pageSize,
    };
  }
  if (!data || typeof data !== 'object') {
    return { list: [], total: 0, current: pagination.pageNum, size: pagination.pageSize };
  }

  const raw = data as Record<string, unknown>;
  // 若后端在 data 里再包一层（如 data: { list, total }），用内层解析
  const page = (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
    ? raw.data
    : raw) as Record<string, unknown>;
  // 兼容多种分页字段：records/list/content（Spring Page 用 content）及 snake_case
  const list = (page.records ?? page.list ?? page.content ?? page.record_list ?? []) as ResourceItem[];
  const total = Number(
    page.total ?? page.totalElements ?? page.totalCount ?? page.total_count ?? 0
  );
  const current = Number(
    page.current ?? page.pageNum ?? page.current_page ?? (page.number !== undefined ? (page.number as number) + 1 : pagination.pageNum)
  );
  const size = Number(page.size ?? page.pageSize ?? page.page_size ?? pagination.pageSize);

  return {
    list: Array.isArray(list) ? list : [],
    total,
    current,
    size,
  };
};

const formatTime = (time?: string): string => {
  if (!time) return '-';
  try {
    const date = new Date(time);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return time;
  }
};


const fetchResourceList = async () => {
  try {
    loading.value = true;
    const pageSize = pagination.pageSize;
    const pageNum = pagination.pageNum;
    const res = await request.get<PageResult<ResourceItem> | ResourceItem[]>('/resource/page', {
      params: {
        pageNum,
        pageSize,
        page: pageNum - 1,
        size: pageSize,
        current: pageNum,
        category: queryForm.category || undefined,
        subject: queryForm.subject || undefined,
        schoolId: queryForm.schoolId || undefined,
        keyword: queryForm.keyword || undefined,
      },
    });

    const parsed = parsePageData(res);
    const list = parsed.list || [];
    const start = (pageNum - 1) * pageSize;
    resourceList.value = list.length > pageSize ? list.slice(start, start + pageSize) : list;
    pagination.total = parsed.total;

    const totalPages = Math.max(1, Math.ceil(pagination.total / pagination.pageSize));
    if (pagination.pageNum > totalPages) {
      pagination.pageNum = 1;
      fetchResourceList();
      return;
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : '获取资料列表失败';
    ElMessage.error(msg);
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pagination.pageNum = 1;
  fetchResourceList();
};

const handleReset = () => {
  queryForm.category = '';
  queryForm.subject = '';
  queryForm.schoolId = undefined;
  queryForm.schoolName = '';
  queryForm.keyword = '';
  pagination.pageNum = 1;
  fetchResourceList();
};

const handleSizeChange = () => {
  pagination.pageNum = 1;
  fetchResourceList();
};

const goDetail = (id: number) => {
  router.push(`/resource/${id}`);
};

const openEditResource = (item: ResourceItem) => {
  editingId.value = item.id;
  editForm.title = item.title || '';
  editForm.description = item.description || '';
  editForm.category = item.category || '';
  editForm.subject = item.subject || '';
  editForm.pointsRequired = Number(item.pointsRequired ?? 0);
  editVisible.value = true;
};

const submitEdit = async () => {
  if (!editingId.value) return;
  if (!editForm.title.trim()) {
    ElMessage.warning('请输入资料标题');
    return;
  }
  try {
    editing.value = true;
    await request.put(`/resource/${editingId.value}`, {
      title: editForm.title.trim(),
      description: editForm.description.trim() || undefined,
      category: editForm.category.trim() || undefined,
      subject: editForm.subject.trim() || undefined,
      pointsRequired: editForm.pointsRequired,
    });
    ElMessage.success('资料已更新');
    editVisible.value = false;
    await fetchResourceList();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '更新失败');
  } finally {
    editing.value = false;
  }
};

const handleDeleteResource = async (item: ResourceItem) => {
  try {
    await request.delete(`/resource/${item.id}`);
    ElMessage.success('资料已删除');
    await fetchResourceList();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '删除失败');
  }
};

const openUpload = () => {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录后上传资料');
    router.push({ path: '/login', query: { redirect: '/resources' } });
    return;
  }
  uploadVisible.value = true;
  fetchSchoolsForUpload();
};

const resetUploadForm = () => {
  uploadForm.title = '';
  uploadForm.description = '';
  uploadForm.category = '';
  uploadForm.subject = '';
  uploadForm.schoolId = undefined;
  uploadForm.majorId = undefined;
  uploadForm.pointsRequired = 0;
  uploadFile.value = null;
  uploadCover.value = null;
  fileUploadRef.value?.clearFiles();
  coverUploadRef.value?.clearFiles();
  uploadFormRef.value?.resetFields();
};

const fetchSchoolsForUpload = async () => {
  try {
    const res = await request.get<{ records?: unknown[]; list?: unknown[] } | unknown[]>('/school/page', {
      params: { pageNum: 1, pageSize: 500 },
    });
    const list = Array.isArray(res) ? res : (res?.records ?? res?.list ?? []);
    schoolOptions.value = (list as { id: number; name?: string; schoolName?: string }[]).map((s) => ({
      id: s.id,
      name: s.name ?? s.schoolName,
      schoolName: s.schoolName,
    }));
  } catch {
    schoolOptions.value = [];
  }
};

const fetchMajorsForUpload = async (schoolId: number) => {
  try {
    const res = await request.get<{ records?: unknown[]; list?: unknown[] } | unknown[]>(
      `/major/by-school/${schoolId}`
    );
    const list = Array.isArray(res) ? res : (res?.records ?? res?.list ?? []);
    majorOptions.value = (list as { id: number; name?: string; majorName?: string }[]).map((m) => ({
      id: m.id,
      name: m.name ?? m.majorName,
      majorName: m.majorName,
    }));
  } catch {
    majorOptions.value = [];
  }
};

const onUploadSchoolChange = (schoolId: number | undefined) => {
  uploadForm.majorId = undefined;
  majorOptions.value = [];
  if (schoolId) fetchMajorsForUpload(schoolId);
};

const onFileChange = (uploadFile_: { raw?: File }) => {
  uploadFile.value = uploadFile_?.raw ?? null;
};

const onFileRemove = () => {
  uploadFile.value = null;
};

const onCoverChange = (uploadFile_: { raw?: File }) => {
  uploadCover.value = uploadFile_?.raw ?? null;
};

const onCoverRemove = () => {
  uploadCover.value = null;
};

const submitUpload = async () => {
  if (!uploadFile.value) {
    ElMessage.warning('请选择要上传的资料文件');
    return;
  }
  const valid = await uploadFormRef.value?.validate().catch(() => false);
  if (!valid) return;
  try {
    uploading.value = true;
    const formData = new FormData();
    formData.append('title', uploadForm.title);
    if (uploadForm.description) formData.append('description', uploadForm.description);
    if (uploadForm.category) formData.append('category', uploadForm.category);
    if (uploadForm.subject) formData.append('subject', uploadForm.subject);
    if (uploadForm.schoolId != null) formData.append('schoolId', String(uploadForm.schoolId));
    if (uploadForm.majorId != null) formData.append('majorId', String(uploadForm.majorId));
    formData.append('pointsRequired', String(uploadForm.pointsRequired ?? 0));
    formData.append('file', uploadFile.value);
    if (uploadCover.value) formData.append('coverImage', uploadCover.value);

    await request.post('/resource/upload', formData, {
      headers: { 'Content-Type': undefined },
      timeout: 60000,
    });
    ElMessage.success('资料上传成功，等待审核');
    uploadVisible.value = false;
    fetchResourceList();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '上传失败');
  } finally {
    uploading.value = false;
  }
};

onMounted(() => {
  fetchResourceList();
});
</script>

<style scoped>
.resource-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px 12px;
}

.resource-container {
  max-width: 1200px;
  margin: 0 auto;
}

.resource-header {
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

.resource-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #111827;
}

.resource-subtitle {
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

.resource-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

.resource-item {
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.resource-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.item-cover {
  position: relative;
  width: 100%;
  height: 180px;
  background: #f3f4f6;
  overflow: hidden;
}

.cover-image {
  width: 100%;
  height: 100%;
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
}

.points-badge,
.free-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.points-badge {
  background: #fef3c7;
  color: #92400e;
}

.free-badge {
  background: #d1fae5;
  color: #065f46;
}

.item-content {
  padding: 16px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.item-title {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-description {
  margin: 0 0 12px;
  font-size: 13px;
  color: #6b7280;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.item-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
}

.meta-text {
  font-size: 12px;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 4px;
}
.uploader-meta .uploader-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--el-color-primary);
  text-decoration: none;
}
.uploader-meta .uploader-link:hover {
  text-decoration: underline;
}
.uploader-avatar {
  vertical-align: middle;
}

.item-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  font-size: 12px;
  color: #9ca3af;
  padding-top: 12px;
  border-top: 1px solid #f3f4f6;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.stat-time {
  margin-left: auto;
  color: #9ca3af;
}

.empty-wrap {
  padding: 40px 0;
}

.pagination-wrap {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .resource-list {
    grid-template-columns: 1fr;
  }

  .pagination-wrap {
    justify-content: center;
  }
}
</style>
