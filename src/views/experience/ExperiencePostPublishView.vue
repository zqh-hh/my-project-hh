<template>
  <div class="publish-page">
    <div class="publish-container">
      <el-card shadow="hover">
        <template #header>
          <div class="card-header">
            <el-button
              link
              type="primary"
              class="back-link"
              @click="router.push(isEdit ? `/experience/${postId}` : '/experience')"
            >
              <el-icon class="back-icon">
                <ArrowLeft />
              </el-icon>
              返回
            </el-button>
            <h2 class="page-title">{{ isEdit ? '编辑经验贴' : '发布经验贴' }}</h2>
          </div>
        </template>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="80px"
          class="publish-form"
        >
          <el-form-item label="标题" prop="title">
            <el-input
              v-model="form.title"
              placeholder="请输入标题，简明扼要"
              maxlength="100"
              show-word-limit
              clearable
            />
          </el-form-item>
          <el-form-item label="分类" prop="category">
            <el-select v-model="form.category" placeholder="选择分类（选填）" clearable style="width: 100%">
              <el-option label="备考规划" value="备考规划" />
              <el-option label="专业课经验" value="专业课经验" />
              <el-option label="公共课经验" value="公共课经验" />
              <el-option label="复试经验" value="复试经验" />
              <el-option label="心态调整" value="心态调整" />
              <el-option label="院校选择" value="院校选择" />
              <el-option label="其他" value="其他" />
            </el-select>
          </el-form-item>
          <el-form-item label="内容" prop="content">
            <el-input
              v-model="form.content"
              type="textarea"
              placeholder="分享你的考研经验、备考心得..."
              :rows="12"
              maxlength="10000"
              show-word-limit
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="submitting" @click="handleSubmit">
              {{ isEdit ? '保存' : '发布' }}
            </el-button>
            <el-button @click="router.push(isEdit ? `/experience/${postId}` : '/experience')">
              取消
            </el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { onMounted, reactive, ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft } from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/user';
import {
  createExperiencePost,
  updateExperiencePost,
  fetchExperiencePostDetail,
  type ExperiencePostForm,
} from '@/api/experience';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const postId = computed(() => Number(route.params.id));
const isEdit = computed(() => !!postId.value && postId.value > 0);

const formRef = ref<FormInstance>();
const submitting = ref(false);

const form = reactive<ExperiencePostForm>({
  title: '',
  content: '',
  category: '',
});

const rules: FormRules = {
  title: [
    { required: true, message: '请输入标题', trigger: 'blur' },
    { min: 2, max: 100, message: '标题长度 2-100 字符', trigger: 'blur' },
  ],
  content: [
    { required: true, message: '请输入内容', trigger: 'blur' },
    { min: 10, message: '内容至少 10 字', trigger: 'blur' },
  ],
};

async function loadDetail() {
  if (!isEdit.value) return;
  try {
    const d = await fetchExperiencePostDetail(postId.value);
    form.title = d.title || '';
    form.content = d.content || '';
    form.category = d.category || '';
  } catch {
    ElMessage.error('加载失败');
    router.push('/experience');
  }
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录');
    router.push({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }
  try {
    submitting.value = true;
    if (isEdit.value) {
      await updateExperiencePost(postId.value, form);
      ElMessage.success('保存成功');
      router.push(`/experience/${postId.value}`);
    } else {
      await createExperiencePost(form);
      ElMessage.success('提交成功，您的帖子已进入待审核状态，审核通过后将公开展示');
      router.push({ path: '/me', query: { tab: 'myPublish' } });
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '操作失败');
  } finally {
    submitting.value = false;
  }
}

onMounted(() => {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录后发布');
    router.push({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }
  loadDetail();
});
</script>

<style scoped>
.publish-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px 12px;
}

.publish-container {
  max-width: 800px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.back-icon {
  font-size: 16px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.publish-form {
  padding: 20px 0;
}
</style>
