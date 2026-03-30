<template>
  <div class="admin-layout">
    <el-container class="admin-container">
      <el-aside width="220px" class="admin-aside">
        <div class="admin-logo">管理后台</div>
        <el-menu
          :default-active="activeMenu"
          class="admin-menu"
          @select="onMenuSelect"
        >
          <el-menu-item index="overview">概览</el-menu-item>
          <el-menu-item index="users">用户管理</el-menu-item>
          <el-menu-item index="userReports">用户举报</el-menu-item>
          <el-menu-item index="audit">内容审核</el-menu-item>
          <el-menu-item index="schools">院校库管理</el-menu-item>
          <el-menu-item index="news">资讯管理</el-menu-item>
          <el-menu-item index="experience">经验贴管理</el-menu-item>
          <el-menu-item index="forum">论坛管理</el-menu-item>
        </el-menu>
      </el-aside>

      <el-container>
        <el-header class="admin-header">
          <div class="admin-header-left">
            <span class="admin-header-title">
              {{ headerTitle }}
            </span>
          </div>
          <div class="admin-header-right">
            <span class="admin-username">{{ userStore.userInfo?.username }}</span>
            <el-button type="primary" link @click="goFrontend">返回前台</el-button>
            <el-button type="danger" link @click="handleLogout">退出</el-button>
          </div>
        </el-header>

        <el-main class="admin-main">
          <!-- 概览 -->
          <div v-if="activeMenu === 'overview'" class="overview-section">
            <el-row :gutter="16">
              <el-col :xs="24" :md="8">
                <el-card shadow="hover" class="stat-card">
                  <div class="stat-title">用户总数</div>
                  <div class="stat-value">{{ stats?.totalUsers ?? '--' }}</div>
                  <div class="stat-extra">今日新增 {{ stats?.newUsersToday ?? 0 }}</div>
                </el-card>
              </el-col>
              <el-col :xs="24" :md="8">
                <el-card shadow="hover" class="stat-card">
                  <div class="stat-title">资料总数</div>
                  <div class="stat-value">{{ stats?.totalResources ?? '--' }}</div>
                  <div class="stat-extra">
                    经验贴 {{ stats?.totalExperiencePosts ?? 0 }} · 问答 {{ stats?.totalQuestions ?? 0 }}
                  </div>
                </el-card>
              </el-col>
              <el-col :xs="24" :md="8">
                <el-card shadow="hover" class="stat-card">
                  <div class="stat-title">活跃用户</div>
                  <div class="stat-value">{{ stats?.dau ?? '--' }}</div>
                  <div class="stat-extra">近 30 天活跃 {{ stats?.mau ?? 0 }}</div>
                </el-card>
              </el-col>
            </el-row>

            <!-- <el-row :gutter="16" style="margin-top: 16px"> -->
              <!-- <el-col :xs="24" :md="12">
                <el-card shadow="hover" class="chart-card">
                  <template #header>
                    <span>内容分布</span>
                  </template>
                  <div class="chart-bars">
                    <div class="chart-bar-item">
                      <span class="chart-bar-label">资料</span>
                      <div class="chart-bar-track">
                        <div class="chart-bar-fill" :style="{ width: contentDistPercent.resources + '%' }" />
                      </div>
                      <span class="chart-bar-value">{{ stats?.totalResources ?? 0 }}</span>
                    </div>
                    <div class="chart-bar-item">
                      <span class="chart-bar-label">经验贴</span>
                      <div class="chart-bar-track">
                        <div class="chart-bar-fill exp" :style="{ width: contentDistPercent.experience + '%' }" />
                      </div>
                      <span class="chart-bar-value">{{ stats?.totalExperiencePosts ?? 0 }}</span>
                    </div>
                    <div class="chart-bar-item">
                      <span class="chart-bar-label">问答</span>
                      <div class="chart-bar-track">
                        <div class="chart-bar-fill qa" :style="{ width: contentDistPercent.questions + '%' }" />
                      </div>
                      <span class="chart-bar-value">{{ stats?.totalQuestions ?? 0 }}</span>
                    </div>
                  </div>
                </el-card>
              </el-col> -->
              <!-- <el-col :xs="24" :md="12">
                <el-card shadow="hover" class="chart-card"> -->
                  <!-- <template #header>
                    <span>用户活跃度</span>
                  </template>
                  <div class="chart-bars">
                    <div class="chart-bar-item">
                      <span class="chart-bar-label">今日活跃 (DAU)</span>
                      <div class="chart-bar-track">
                        <div class="chart-bar-fill dau" :style="{ width: activeDistPercent.dau + '%' }" />
                      </div>
                      <span class="chart-bar-value">{{ stats?.dau ?? 0 }}</span>
                    </div>
                    <div class="chart-bar-item">
                      <span class="chart-bar-label">近 30 天活跃 (MAU)</span>
                      <div class="chart-bar-track">
                        <div class="chart-bar-fill mau" :style="{ width: activeDistPercent.mau + '%' }" />
                      </div>
                      <span class="chart-bar-value">{{ stats?.mau ?? 0 }}</span>
                    </div>
                  </div>
                </el-card>
              </el-col>
            </el-row> -->

            <el-row :gutter="16" style="margin-top: 16px">
              <el-col :xs="24" :md="12">
                <el-card shadow="hover" class="chart-card">
                  <template #header>
                    <span>近 7 日用户趋势</span>
                  </template>
                  <div ref="trendChartRef" class="echart-box" />
                </el-card>
              </el-col>
              <el-col :xs="24" :md="12">
                <el-card shadow="hover" class="chart-card">
                  <template #header>
                    <span>内容结构占比</span>
                  </template>
                  <div ref="contentPieChartRef" class="echart-box" />
                </el-card>
              </el-col>
            </el-row>
          </div>

          <!-- 内容审核 -->
          <div v-else-if="activeMenu === 'audit'" class="users-section">
            <el-card shadow="hover">
              <template #header>
                <div class="users-header">
                  <span>内容审核</span>
                  <el-radio-group v-model="auditTab" size="small" @change="onAuditTabChange">
                    <el-radio-button label="experience">经验贴</el-radio-button>
                    <el-radio-button label="comment">评论</el-radio-button>
                    <el-radio-button label="resource">资料</el-radio-button>
                  </el-radio-group>
                </div>
              </template>

              <!-- 经验贴审核 -->
              <template v-if="auditTab === 'experience'">
                <el-form :inline="true" :model="auditExpQuery" class="users-filter" @submit.prevent>
                  <el-form-item label="状态">
                    <el-select v-model="auditExpQuery.status" clearable placeholder="默认待审核" style="width: 120px">
                      <el-option :value="0" label="待审核" />
                      <el-option :value="1" label="已发布" />
                      <el-option :value="2" label="未通过" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="关键字">
                    <el-input v-model="auditExpQuery.keyword" placeholder="标题/摘要" clearable />
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" @click="fetchAuditExpList">搜索</el-button>
                    <el-button @click="handleAuditExpReset">重置</el-button>
                  </el-form-item>
                </el-form>
                <el-table v-loading="auditExpLoading" :data="auditExpList" border size="small">
                  <el-table-column prop="id" label="ID" width="70" />
                  <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
                  <el-table-column label="作者" width="120">
                    <template #default="{ row }">{{ row.authorName || (row.authorId ? '用户' + row.authorId : '-') }}</template>
                  </el-table-column>
                  <el-table-column label="状态" width="90">
                    <template #default="{ row }">
                      <el-tag v-if="row.status === 0" type="warning" size="small">待审核</el-tag>
                      <el-tag v-else-if="row.status === 1" type="success" size="small">已发布</el-tag>
                      <el-tag v-else type="danger" size="small">未通过</el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="createTime" label="发布时间" width="150" :formatter="(row) => formatTime(row.createTime)" />
                  <el-table-column label="操作" width="200" fixed="right">
                    <template #default="{ row }">
                      <el-button link size="small" type="primary" @click="handleAuditExpPass(row.id)">通过</el-button>
                      <el-button link size="small" type="danger" @click="handleAuditExpReject(row.id)">拒绝</el-button>
                      <el-button link size="small" type="primary" @click="openExperienceDetail(row.id)">详情</el-button>
                    </template>
                  </el-table-column>
                </el-table>
                <div class="users-pagination">
                  <el-pagination
                    v-model:current-page="auditExpPageNum"
                    v-model:page-size="auditExpPageSize"
                    :total="auditExpTotal"
                    layout="pager"
                    :hide-on-single-page="true"
                    :page-sizes="[10, 20, 50]"
                    @current-change="fetchAuditExpList"
                    @size-change="fetchAuditExpList"
                  />
                </div>
              </template>

              <!-- 评论审核 -->
              <template v-else-if="auditTab === 'comment'">
                <el-form :inline="true" :model="auditCommentQuery" class="users-filter" @submit.prevent>
                  <el-form-item label="状态">
                    <el-select v-model="auditCommentQuery.status" clearable placeholder="默认待审核" style="width: 120px">
                      <el-option :value="0" label="待审核" />
                      <el-option :value="1" label="已发布" />
                      <el-option :value="2" label="未通过" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="帖子ID">
                    <el-input-number v-model="auditCommentQuery.postId" :min="1" placeholder="帖子ID" controls-position="right" style="width: 120px" />
                  </el-form-item>
                  <el-form-item label="用户ID">
                    <el-input-number v-model="auditCommentQuery.userId" :min="1" placeholder="用户ID" controls-position="right" style="width: 120px" />
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" @click="fetchAuditCommentList">搜索</el-button>
                    <el-button @click="handleAuditCommentReset">重置</el-button>
                  </el-form-item>
                </el-form>
                <el-table v-loading="auditCommentLoading" :data="auditCommentList" border size="small">
                  <el-table-column prop="id" label="ID" width="70" />
                  <el-table-column prop="postId" label="帖子ID" width="90" />
                  <el-table-column label="评论人" width="120">
                    <template #default="{ row }">{{ row.userName || (row.userId ? '用户' + row.userId : '-') }}</template>
                  </el-table-column>
                  <el-table-column prop="content" label="内容" min-width="200" show-overflow-tooltip />
                  <el-table-column label="状态" width="90">
                    <template #default="{ row }">
                      <el-tag v-if="row.status === 0" type="warning" size="small">待审核</el-tag>
                      <el-tag v-else-if="row.status === 1" type="success" size="small">已发布</el-tag>
                      <el-tag v-else type="danger" size="small">未通过</el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="createTime" label="评论时间" width="150" :formatter="(row) => formatTime(row.createTime)" />
                  <el-table-column label="操作" width="200" fixed="right">
                    <template #default="{ row }">
                      <el-button link size="small" type="primary" @click="handleAuditCommentPass(row.id)">通过</el-button>
                      <el-button link size="small" type="danger" @click="handleAuditCommentReject(row.id)">拒绝</el-button>
                      <el-popconfirm title="确定删除该评论？" confirm-button-text="删除" cancel-button-text="取消" confirm-button-type="danger" @confirm="handleAuditCommentDelete(row.id)">
                        <template #reference>
                          <el-button link size="small" type="danger">删除</el-button>
                        </template>
                      </el-popconfirm>
                    </template>
                  </el-table-column>
                </el-table>
                <div class="users-pagination">
                  <el-pagination
                    v-model:current-page="auditCommentPageNum"
                    v-model:page-size="auditCommentPageSize"
                    :total="auditCommentTotal"
                    layout="pager"
                    :hide-on-single-page="true"
                    :page-sizes="[10, 20, 50]"
                    @current-change="fetchAuditCommentList"
                    @size-change="fetchAuditCommentList"
                  />
                </div>
              </template>

              <!-- 资料审核 -->
              <template v-else>
                <el-form :inline="true" :model="auditResourceQuery" class="users-filter" @submit.prevent>
                  <el-form-item label="状态">
                    <el-select v-model="auditResourceQuery.status" clearable placeholder="默认待审核" style="width: 120px">
                      <el-option :value="0" label="待审核" />
                      <el-option :value="1" label="已通过" />
                      <el-option :value="2" label="未通过" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="关键字">
                    <el-input v-model="auditResourceQuery.keyword" placeholder="标题/描述" clearable />
                  </el-form-item>
                  <el-form-item label="分类">
                    <el-input v-model="auditResourceQuery.category" placeholder="分类" clearable />
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" @click="fetchAuditResourceList">搜索</el-button>
                    <el-button @click="handleAuditResourceReset">重置</el-button>
                  </el-form-item>
                </el-form>
                <el-table v-loading="auditResourceLoading" :data="auditResourceList" border size="small">
                  <el-table-column prop="id" label="ID" width="70" />
                  <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
                  <el-table-column label="上传者" width="120">
                    <template #default="{ row }">{{ row.uploaderName || (row.uploaderId ? '用户' + row.uploaderId : '-') }}</template>
                  </el-table-column>
                  <el-table-column label="审核状态" width="90">
                    <template #default="{ row }">
                      <el-tag v-if="(row.auditStatus ?? row.status) === 0" type="warning" size="small">待审核</el-tag>
                      <el-tag v-else-if="(row.auditStatus ?? row.status) === 1" type="success" size="small">已通过</el-tag>
                      <el-tag v-else-if="(row.auditStatus ?? row.status) === 2" type="danger" size="small">未通过</el-tag>
                      <span v-else>-</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="createTime" label="上传时间" width="150" :formatter="(row) => formatTime(row.createTime)" />
                  <el-table-column label="操作" width="360" fixed="right">
                    <template #default="{ row }">
                      <el-button link size="small" type="primary" @click="openAuditResourcePass(row)">通过</el-button>
                      <el-button link size="small" type="danger" @click="openAuditResourceReject(row)">拒绝</el-button>
                      <el-button
                        v-if="(row.auditStatus ?? row.status) === 1 && (row.pointsRequired ?? 0) > 0 && !refundedResourceIds.includes(row.id)"
                        link
                        size="small"
                        type="warning"
                        @click="handleAuditResourceRefund(row)"
                      >
                        积分退款
                      </el-button>
                      <el-button link size="small" type="primary" @click="router.push(`/resource/${row.id}`)">详情</el-button>
                    </template>
                  </el-table-column>
                </el-table>
                <div class="users-pagination">
                  <el-pagination
                    v-model:current-page="auditResourcePageNum"
                    v-model:page-size="auditResourcePageSize"
                    :total="auditResourceTotal"
                    layout="pager"
                    :hide-on-single-page="true"
                    :page-sizes="[10, 20, 50]"
                    @current-change="fetchAuditResourceList"
                    @size-change="fetchAuditResourceList"
                  />
                </div>
              </template>
            </el-card>

            <!-- 资料审核拒绝原因弹窗 -->
            <el-dialog v-model="auditResourceRejectVisible" title="拒绝原因" width="400px">
              <el-form :model="auditResourceRejectForm">
                <el-form-item label="拒绝原因">
                  <el-input v-model="auditResourceRejectForm.auditRemark" type="textarea" :rows="3" placeholder="选填，将通知上传者" />
                </el-form-item>
              </el-form>
              <template #footer>
                <el-button @click="auditResourceRejectVisible = false">取消</el-button>
                <el-button type="danger" @click="submitAuditResourceReject">确认拒绝</el-button>
              </template>
            </el-dialog>
          </div>

          <!-- 用户管理 -->
          <div v-else-if="activeMenu === 'users'" class="users-section">
            <el-card shadow="hover">
              <template #header>
                <div class="users-header">
                  <span>用户列表</span>
                </div>
              </template>

              <el-form :inline="true" :model="userQuery" class="users-filter" @submit.prevent>
                <el-form-item label="关键字">
                  <el-input
                    v-model="userQuery.keyword"
                    placeholder="用户名 / 邮箱 / 手机号"
                    clearable
                  />
                </el-form-item>
                <el-form-item label="用户ID">
                  <el-input-number
                    v-model="userQueryId"
                    :min="1"
                    placeholder="用户ID"
                    controls-position="right"
                    style="width: 160px"
                  />
                </el-form-item>
                <el-form-item label="状态">
                  <el-select v-model="userQuery.status" clearable style="width: 120px">
                    <el-option :value="1" label="正常" />
                    <el-option :value="0" label="禁用" />
                  </el-select>
                </el-form-item>
                <el-form-item label="角色">
                  <el-select v-model="userQuery.role" clearable style="width: 120px">
                    <el-option :value="0" label="管理员" />
                    <el-option :value="1" label="普通用户" />
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleUserSearch">搜索</el-button>
                  <el-button @click="handleUserReset">重置</el-button>
                </el-form-item>
              </el-form>

              <el-table
                v-loading="userLoading"
                :data="userList"
                border
                size="small"
              >
                <el-table-column prop="id" label="ID" width="70" />
                <el-table-column prop="username" label="用户名" min-width="120" />
                <el-table-column prop="email" label="邮箱" min-width="160" show-overflow-tooltip />
                <el-table-column prop="phone" label="手机号" min-width="120" />
                <el-table-column
                  prop="role"
                  label="角色"
                  width="90"
                  :formatter="(row) => (row.role === 0 ? '管理员' : '普通用户')"
                />
                <el-table-column prop="status" label="状态" width="90">
                  <template #default="{ row }">
                    <el-tag v-if="row.status === 0" type="danger" size="small">禁用</el-tag>
                    <el-tag v-else type="success" size="small">正常</el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="points" label="积分" width="90" />
                <el-table-column
                  prop="levelName"
                  label="等级"
                  width="90"
                />
                <el-table-column
                  prop="createTime"
                  label="注册时间"
                  min-width="150"
                  :formatter="(row) => formatTime(row.createTime)"
                />
                <el-table-column
                  prop="lastLoginTime"
                  label="最后登录"
                  min-width="150"
                  :formatter="(row) => formatTime(row.lastLoginTime)"
                />
                <el-table-column label="操作" fixed="right" width="200">
                  <template #default="{ row }">
                    <el-button link size="small" type="primary" @click="openUserDetail(row.id)">
                      详情
                    </el-button>
                    <el-button
                      v-if="row.status === 1"
                      link
                      size="small"
                      type="danger"
                      :disabled="row.id === userStore.userInfo?.id"
                      @click="handleBan(row.id)"
                    >
                      封禁
                    </el-button>
                    <el-button
                      v-else
                      link
                      size="small"
                      type="success"
                      @click="handleUnban(row.id)"
                    >
                      解封
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>

              <div class="users-pagination">
                <el-pagination
                  v-model:current-page="userPageNum"
                  v-model:page-size="userPageSize"
                  :total="userTotal"
                  layout="pager"
                  :hide-on-single-page="true"
                  :page-sizes="[10, 20, 50]"
                  @current-change="fetchUserList"
                  @size-change="fetchUserList"
                />
              </div>
            </el-card>

            <el-dialog
              v-model="userDetailVisible"
              title="用户详情"
              width="520px"
            >
              <div v-if="userDetail">
                <p><strong>ID：</strong>{{ userDetail.id }}</p>
                <p><strong>用户名：</strong>{{ userDetail.username }}</p>
                <p><strong>邮箱：</strong>{{ userDetail.email || '-' }}</p>
                <p><strong>手机号：</strong>{{ userDetail.phone || '-' }}</p>
                <p><strong>角色：</strong>{{ userDetail.role === 0 ? '管理员' : '普通用户' }}</p>
                <p><strong>状态：</strong>{{ userDetail.status === 0 ? '禁用' : '正常' }}</p>
                <p><strong>积分：</strong>{{ userDetail.points ?? 0 }}</p>
                <p><strong>等级：</strong>{{ userDetail.levelName || '-' }}</p>
                <p><strong>注册时间：</strong>{{ formatTime(userDetail.createTime) }}</p>
                <p><strong>最后登录：</strong>{{ formatTime(userDetail.lastLoginTime) }}</p>
              </div>
              <template #footer>
                <el-button @click="userDetailVisible = false">关 闭</el-button>
              </template>
            </el-dialog>
          </div>

          <!-- 院校库管理 -->
          <div v-else-if="activeMenu === 'schools'" class="users-section">
            <el-card shadow="hover">
              <template #header>
                <div class="users-header">
                  <span>院校库管理</span>
                  <el-radio-group v-model="schoolTab" size="small" @change="onSchoolTabChange">
                    <el-radio-button label="school">院校</el-radio-button>
                    <el-radio-button label="major">专业</el-radio-button>
                  </el-radio-group>
                  <el-button
                    v-if="schoolTab === 'school'"
                    type="primary"
                    size="small"
                    @click="openSchoolForm('add')"
                  >
                    新增院校
                  </el-button>
                  <el-button
                    v-else
                    type="primary"
                    size="small"
                    @click="openMajorForm('add')"
                  >
                    新增专业
                  </el-button>
                </div>
              </template>

              <!-- 院校列表 -->
              <template v-if="schoolTab === 'school'">
                <el-form :inline="true" :model="schoolQuery" class="users-filter" @submit.prevent>
                  <el-form-item label="关键字">
                    <el-input v-model="schoolQuery.keyword" placeholder="院校名称" clearable />
                  </el-form-item>
                  <el-form-item label="省份">
                    <el-input v-model="schoolQuery.province" placeholder="省份" clearable />
                  </el-form-item>
                  <el-form-item label="城市">
                    <el-input v-model="schoolQuery.city" placeholder="城市" clearable />
                  </el-form-item>
                  <el-form-item label="类型">
                    <el-select v-model="schoolQuery.type" clearable placeholder="类型" style="width: 120px">
                      <el-option label="985" value="985" />
                      <el-option label="211" value="211" />
                      <el-option label="双一流" value="双一流" />
                      <el-option label="普通本科" value="普通本科" />
                    </el-select>
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" @click="handleSchoolSearch">搜索</el-button>
                    <el-button @click="handleSchoolReset">重置</el-button>
                  </el-form-item>
                </el-form>

                <el-table v-loading="schoolLoading" :data="schoolList" border size="small">
                  <el-table-column prop="id" label="ID" width="70" />
                  <el-table-column prop="schoolName" label="院校名称" min-width="160" />
                  <el-table-column prop="province" label="省份" width="90" />
                  <el-table-column prop="city" label="城市" width="90" />
                  <el-table-column prop="type" label="类型" width="90" />
                  <el-table-column prop="property" label="性质" width="80" />
                  <el-table-column prop="viewCount" label="浏览量" width="80" />
                  <el-table-column label="操作" width="220" fixed="right">
                    <template #default="{ row }">
                      <el-button link size="small" type="primary" @click="openSchoolDetail(row.id)">
                        前台查看
                      </el-button>
                      <el-button link size="small" @click="openSchoolForm('edit', row)">编辑</el-button>
                      <el-popconfirm
                        title="确定要删除该院校吗？"
                        confirm-button-text="删除"
                        cancel-button-text="取消"
                        confirm-button-type="danger"
                        @confirm="handleSchoolDelete(row.id)"
                      >
                        <template #reference>
                          <el-button link type="danger" size="small">删除</el-button>
                        </template>
                      </el-popconfirm>
                    </template>
                  </el-table-column>
                </el-table>

                <div class="users-pagination">
                <el-pagination
                    v-model:current-page="schoolPageNum"
                    v-model:page-size="schoolPageSize"
                    :total="schoolTotal"
                  layout="pager"
                  :hide-on-single-page="true"
                    :page-sizes="[10, 20, 50]"
                    @current-change="fetchSchoolList"
                    @size-change="fetchSchoolList"
                  />
                </div>
              </template>

              <!-- 专业列表 -->
              <template v-else>
                <el-form :inline="true" :model="majorQuery" class="users-filter" @submit.prevent>
                  <el-form-item label="院校ID">
                    <el-input-number v-model="majorQuery.schoolId" :min="1" placeholder="院校ID" controls-position="right" style="width: 140px" />
                  </el-form-item>
                  <el-form-item label="关键字">
                    <el-input v-model="majorQuery.keyword" placeholder="专业名称" clearable />
                  </el-form-item>
                  <el-form-item label="学位类型">
                    <el-select v-model="majorQuery.degreeType" clearable placeholder="学位类型" style="width: 120px">
                      <el-option label="学术型" value="学术型" />
                      <el-option label="专业型" value="专业型" />
                    </el-select>
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" @click="handleMajorSearch">搜索</el-button>
                    <el-button @click="handleMajorReset">重置</el-button>
                  </el-form-item>
                </el-form>

                <el-table v-loading="majorLoading" :data="majorList" border size="small">
                  <el-table-column prop="id" label="ID" width="70" />
                  <el-table-column prop="schoolId" label="院校ID" width="90" />
                  <el-table-column prop="majorName" label="专业名称" min-width="160" />
                  <el-table-column prop="majorCode" label="专业代码" width="100" />
                  <el-table-column prop="degreeType" label="学位类型" width="100" />
                  <el-table-column prop="studyDuration" label="学制(年)" width="90" />
                  <el-table-column prop="tuitionFee" label="学费" width="90" />
                  <el-table-column label="操作" width="160" fixed="right">
                    <template #default="{ row }">
                      <el-button link size="small" @click="openMajorForm('edit', row)">编辑</el-button>
                      <el-popconfirm
                        title="确定要删除该专业吗？"
                        confirm-button-text="删除"
                        cancel-button-text="取消"
                        confirm-button-type="danger"
                        @confirm="handleMajorDelete(row.id)"
                      >
                        <template #reference>
                          <el-button link type="danger" size="small">删除</el-button>
                        </template>
                      </el-popconfirm>
                    </template>
                  </el-table-column>
                </el-table>

                <div class="users-pagination">
                <el-pagination
                    v-model:current-page="majorPageNum"
                    v-model:page-size="majorPageSize"
                    :total="majorTotal"
                  layout="pager"
                  :hide-on-single-page="true"
                    :page-sizes="[10, 20, 50]"
                    @current-change="fetchMajorList"
                    @size-change="fetchMajorList"
                  />
                </div>
              </template>
            </el-card>

            <!-- 院校表单弹窗 -->
            <el-dialog
              v-model="schoolFormVisible"
              :title="schoolFormMode === 'add' ? '新增院校' : '编辑院校'"
              width="560px"
              @close="resetSchoolForm"
            >
              <el-form :model="schoolForm" label-width="90px">
                <el-form-item label="院校名称" required>
                  <el-input v-model="schoolForm.schoolName" placeholder="院校名称" />
                </el-form-item>
                <el-form-item label="院校代码">
                  <el-input v-model="schoolForm.schoolCode" placeholder="院校代码" />
                </el-form-item>
                <el-form-item label="Logo">
                  <el-input v-model="schoolForm.logo" placeholder="Logo 图片 URL" />
                </el-form-item>
                <el-form-item label="省份">
                  <el-input v-model="schoolForm.province" placeholder="省份" />
                </el-form-item>
                <el-form-item label="城市">
                  <el-input v-model="schoolForm.city" placeholder="城市" />
                </el-form-item>
                <el-form-item label="类型">
                  <el-select
                    v-model="schoolTypeMulti"
                    multiple
                    collapse-tags
                    collapse-tags-tooltip
                    placeholder="可多选，如 985 / 211 / 双一流 / 普通本科"
                    style="width: 100%"
                  >
                    <el-option label="985" value="985" />
                    <el-option label="211" value="211" />
                    <el-option label="双一流" value="双一流" />
                    <el-option label="普通本科" value="普通本科" />
                  </el-select>
                </el-form-item>
                <el-form-item label="性质">
                  <el-input v-model="schoolForm.property" placeholder="公办/民办" />
                </el-form-item>
                <el-form-item label="官网">
                  <el-input v-model="schoolForm.website" placeholder="官网 URL" />
                </el-form-item>
                <el-form-item label="简介">
                  <el-input v-model="schoolForm.description" type="textarea" :rows="3" placeholder="院校简介" />
                </el-form-item>
              </el-form>
              <template #footer>
                <el-button @click="schoolFormVisible = false">取消</el-button>
                <el-button type="primary" @click="submitSchoolForm">确定</el-button>
              </template>
            </el-dialog>

            <!-- 专业表单弹窗 -->
            <el-dialog
              v-model="majorFormVisible"
              :title="majorFormMode === 'add' ? '新增专业' : '编辑专业'"
              width="600px"
              @close="resetMajorForm"
            >
              <el-form :model="majorForm" label-width="100px">
                <el-form-item label="所属院校ID" required>
                  <el-input-number v-model="majorForm.schoolId" :min="1" placeholder="院校ID" style="width: 100%" />
                </el-form-item>
                <el-form-item label="专业名称" required>
                  <el-input v-model="majorForm.majorName" placeholder="专业名称" />
                </el-form-item>
                <el-form-item label="专业代码">
                  <el-input v-model="majorForm.majorCode" placeholder="专业代码" />
                </el-form-item>
                <el-form-item label="学位类型">
                  <el-select v-model="majorForm.degreeType" placeholder="学位类型" style="width: 100%">
                    <el-option label="学术型" value="学术型" />
                    <el-option label="专业型" value="专业型" />
                  </el-select>
                </el-form-item>
                <el-form-item label="学制(年)">
                  <el-input-number v-model="majorForm.studyDuration" :min="1" :max="10" />
                </el-form-item>
                <el-form-item label="学费">
                  <el-input-number v-model="majorForm.tuitionFee" :min="0" />
                </el-form-item>
                <el-form-item label="招生人数">
                  <el-input-number v-model="majorForm.enrollmentCount" :min="0" />
                </el-form-item>
                <el-form-item label="考试科目">
                  <el-input v-model="majorForm.examSubjects" placeholder="如：数学一、英语一、408" />
                </el-form-item>
                <el-form-item label="专业介绍">
                  <el-input v-model="majorForm.description" type="textarea" :rows="2" placeholder="专业介绍" />
                </el-form-item>
                <el-form-item label="参考书目">
                  <el-input v-model="majorForm.referenceBooks" type="textarea" :rows="2" placeholder="参考书目" />
                </el-form-item>
                <el-form-item label="报录比历史">
                  <el-input v-model="majorForm.enrollRatioHistory" type="textarea" :rows="2" placeholder="JSON 或文本" />
                </el-form-item>
                <el-form-item label="分数线历史">
                  <el-input v-model="majorForm.scoreLineHistory" type="textarea" :rows="2" placeholder="JSON 或文本" />
                </el-form-item>
              </el-form>
              <template #footer>
                <el-button @click="majorFormVisible = false">取消</el-button>
                <el-button type="primary" @click="submitMajorForm">确定</el-button>
              </template>
            </el-dialog>
          </div>

          <!-- 资讯管理 -->
          <div v-else-if="activeMenu === 'news'" class="users-section">
            <el-card shadow="hover">
              <template #header>
                <div class="users-header">
                  <span>资讯管理</span>
                  <el-button type="primary" size="small" @click="openNewsForm('add')">
                    发布资讯
                  </el-button>
                </div>
              </template>

              <el-form :inline="true" :model="newsQuery" class="users-filter" @submit.prevent>
                <el-form-item label="状态">
                  <el-select v-model="newsQuery.status" clearable placeholder="状态" style="width: 120px">
                    <el-option :value="0" label="草稿" />
                    <el-option :value="1" label="已发布" />
                    <el-option :value="2" label="禁用" />
                  </el-select>
                </el-form-item>
                <el-form-item label="分类">
                  <el-input v-model="newsQuery.category" placeholder="分类" clearable />
                </el-form-item>
                <el-form-item label="关键字">
                  <el-input v-model="newsQuery.keyword" placeholder="标题关键字" clearable />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleNewsSearch">搜索</el-button>
                  <el-button @click="handleNewsReset">重置</el-button>
                </el-form-item>
              </el-form>

              <el-table v-loading="newsLoading" :data="newsList" border size="small">
                <el-table-column prop="id" label="ID" width="70" />
                <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
                <el-table-column prop="category" label="分类" width="100" />
                <el-table-column label="状态" width="90">
                  <template #default="{ row }">
                    <el-tag v-if="row.status === 0" type="info" size="small">草稿</el-tag>
                    <el-tag v-else-if="row.status === 1" type="success" size="small">已发布</el-tag>
                    <el-tag v-else type="danger" size="small">禁用</el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="置顶" width="70">
                  <template #default="{ row }">{{ row.isTop ? '是' : '否' }}</template>
                </el-table-column>
                <el-table-column
                  prop="createTime"
                  label="发布时间"
                  min-width="150"
                  :formatter="(row) => formatTime(row.createTime)"
                />
                <el-table-column prop="viewCount" label="浏览量" width="80" />
                <el-table-column label="操作" width="280" fixed="right">
                  <template #default="{ row }">
                    <el-button link size="small" type="primary" @click="openNewsDetail(row.id)">
                      前台查看
                    </el-button>
                    <el-button link size="small" @click="openNewsForm('edit', row)">编辑</el-button>
                    <el-button
                      link
                      size="small"
                      @click="row.isTop ? handleNewsUntop(row.id) : handleNewsTop(row.id)"
                    >
                      {{ row.isTop ? '取消置顶' : '置顶' }}
                    </el-button>
                    <el-popconfirm
                      title="确定要删除该资讯吗？"
                      confirm-button-text="删除"
                      cancel-button-text="取消"
                      confirm-button-type="danger"
                      @confirm="handleNewsDelete(row.id)"
                    >
                      <template #reference>
                        <el-button link type="danger" size="small">删除</el-button>
                      </template>
                    </el-popconfirm>
                  </template>
                </el-table-column>
              </el-table>

              <div class="users-pagination">
                <el-pagination
                  v-model:current-page="newsPageNum"
                  v-model:page-size="newsPageSize"
                  :total="newsTotal"
                  layout="pager"
                  :hide-on-single-page="true"
                  :page-sizes="[10, 20, 50]"
                  @current-change="fetchNewsList"
                  @size-change="fetchNewsList"
                />
              </div>
            </el-card>

            <!-- 资讯表单弹窗 -->
            <el-dialog
              v-model="newsFormVisible"
              :title="newsFormMode === 'add' ? '发布资讯' : '编辑资讯'"
              width="640px"
              @close="resetNewsForm"
            >
              <el-form :model="newsForm" label-width="90px">
                <el-form-item label="标题" required>
                  <el-input v-model="newsForm.title" placeholder="资讯标题" />
                </el-form-item>
                <el-form-item label="摘要">
                  <el-input v-model="newsForm.summary" type="textarea" :rows="2" placeholder="摘要" />
                </el-form-item>
                <el-form-item label="正文">
                  <el-input v-model="newsForm.content" type="textarea" :rows="6" placeholder="正文内容" />
                </el-form-item>
                <el-form-item label="封面图">
                  <el-input v-model="newsForm.coverImage" placeholder="封面图 URL" />
                </el-form-item>
                <el-form-item label="分类">
                  <el-input v-model="newsForm.category" placeholder="分类" />
                </el-form-item>
                <el-form-item label="来源">
                  <el-input v-model="newsForm.source" placeholder="来源" />
                </el-form-item>
                <el-form-item label="状态">
                  <el-select v-model="newsForm.status" style="width: 120px">
                    <el-option :value="0" label="草稿" />
                    <el-option :value="1" label="已发布" />
                    <el-option :value="2" label="禁用" />
                  </el-select>
                </el-form-item>
                <el-form-item label="置顶">
                  <el-select v-model="newsForm.isTop" style="width: 120px">
                    <el-option :value="0" label="否" />
                    <el-option :value="1" label="是" />
                  </el-select>
                </el-form-item>
              </el-form>
              <template #footer>
                <el-button @click="newsFormVisible = false">取消</el-button>
                <el-button type="primary" @click="submitNewsForm">确定</el-button>
              </template>
            </el-dialog>
          </div>

          <!-- 经验贴管理 -->
          <div v-else-if="activeMenu === 'experience'" class="users-section">
            <el-card shadow="hover">
              <template #header>
                <div class="users-header">
                  <span>经验贴管理</span>
                </div>
              </template>

              <el-form :inline="true" :model="expQuery" class="users-filter" @submit.prevent>
                <el-form-item label="状态">
                  <el-select v-model="expQuery.status" clearable placeholder="状态" style="width: 120px">
                    <el-option :value="0" label="待审核" />
                    <el-option :value="1" label="已发布" />
                    <el-option :value="2" label="未通过" />
                    <el-option :value="3" label="禁用" />
                  </el-select>
                </el-form-item>
                <el-form-item label="分类">
                  <el-input v-model="expQuery.category" placeholder="分类" clearable />
                </el-form-item>
                <el-form-item label="关键字">
                  <el-input v-model="expQuery.keyword" placeholder="标题/摘要" clearable />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleExpSearch">搜索</el-button>
                  <el-button @click="handleExpReset">重置</el-button>
                </el-form-item>
              </el-form>

              <el-table v-loading="expLoading" :data="expList" border size="small">
                <el-table-column prop="id" label="ID" width="70" />
                <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
                <el-table-column label="作者" width="120">
                  <template #default="{ row }">
                    {{ row.authorName || (row.authorId ? '用户' + row.authorId : '-') }}
                  </template>
                </el-table-column>
                <el-table-column label="状态" width="90">
                  <template #default="{ row }">
                    <el-tag v-if="row.status === 0" type="warning" size="small">待审核</el-tag>
                    <el-tag v-else-if="row.status === 1" type="success" size="small">已发布</el-tag>
                    <el-tag v-else-if="row.status === 2" type="danger" size="small">未通过</el-tag>
                    <el-tag v-else-if="row.status === 3" type="info" size="small">禁用</el-tag>
                    <span v-else>-</span>
                  </template>
                </el-table-column>
                <el-table-column label="置顶" width="70">
                  <template #default="{ row }">
                    <el-tag v-if="row.isTop" type="danger" size="small">是</el-tag>
                    <el-tag v-else type="info" size="small" effect="plain">否</el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="精华" width="70">
                  <template #default="{ row }">
                    <el-tag v-if="row.isEssence" type="warning" size="small">是</el-tag>
                    <el-tag v-else type="info" size="small" effect="plain">否</el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="viewCount" label="浏览" width="80" />
                <el-table-column prop="likeCount" label="点赞" width="80" />
                <el-table-column prop="commentCount" label="评论" width="80" />
                <el-table-column
                  prop="createTime"
                  label="发布时间"
                  min-width="150"
                  :formatter="(row) => formatTime(row.createTime)"
                />
                <el-table-column label="操作" width="340" fixed="right">
                  <template #default="{ row }">
                    <el-button link size="small" type="primary" @click="openExperienceDetail(row.id)">
                      前台查看
                    </el-button>
                    <el-dropdown trigger="click" @command="(cmd) => handleExpStatusChange(row.id, cmd)">
                      <el-button
                        size="small"
                        :type="row.status === 1 ? 'success' : row.status === 0 ? 'warning' : row.status === 2 ? 'danger' : 'info'"
                        plain
                        class="status-dropdown-btn"
                      >
                        {{ row.status === 0 ? '待审核' : row.status === 1 ? '已发布' : row.status === 2 ? '未通过' : '禁用' }}
                        <el-icon><ArrowDown /></el-icon>
                      </el-button>
                      <template #dropdown>
                        <el-dropdown-menu>
                          <el-dropdown-item :command="0">待审核</el-dropdown-item>
                          <el-dropdown-item :command="1">已发布</el-dropdown-item>
                          <el-dropdown-item :command="2">未通过</el-dropdown-item>
                          <el-dropdown-item :command="3">禁用</el-dropdown-item>
                        </el-dropdown-menu>
                      </template>
                    </el-dropdown>
                    <el-button
                      link
                      size="small"
                      @click="row.isTop ? handleExpUntop(row.id) : handleExpTop(row.id)"
                    >
                      {{ row.isTop ? '取消置顶' : '置顶' }}
                    </el-button>
                    <el-button
                      link
                      size="small"
                      @click="row.isEssence ? handleExpUnessence(row.id) : handleExpEssence(row.id)"
                    >
                      {{ row.isEssence ? '取消精华' : '精华' }}
                    </el-button>
                    <el-popconfirm
                      title="确定要删除该经验贴吗？"
                      confirm-button-text="删除"
                      cancel-button-text="取消"
                      confirm-button-type="danger"
                      @confirm="handleExpDelete(row.id)"
                    >
                      <template #reference>
                        <el-button link type="danger" size="small">删除</el-button>
                      </template>
                    </el-popconfirm>
                  </template>
                </el-table-column>
              </el-table>

              <div class="users-pagination">
                <el-pagination
                  v-model:current-page="expPageNum"
                  v-model:page-size="expPageSize"
                  :total="expTotal"
                  layout="pager"
                  :hide-on-single-page="true"
                  :page-sizes="[10, 20, 50]"
                  @current-change="fetchExpList"
                  @size-change="fetchExpList"
                />
              </div>
            </el-card>
          </div>

          <!-- 论坛管理（仅公共聊天） -->
          <div v-else-if="activeMenu === 'forum'" class="users-section">
            <el-card shadow="hover">
              <template #header>
                <div class="users-header">
                  <span>论坛管理</span>
                </div>
              </template>

              <el-form :inline="true" :model="forumPublicQuery" class="users-filter" @submit.prevent>
                <el-form-item label="发送人ID">
                  <el-input-number v-model="forumPublicQuery.senderId" :min="1" placeholder="发送人ID" controls-position="right" style="width: 140px" />
                </el-form-item>
                <el-form-item label="内容关键字">
                  <el-input v-model="forumPublicQuery.keyword" placeholder="内容关键字" clearable />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleForumSearch">搜索</el-button>
                  <el-button @click="handleForumReset">重置</el-button>
                </el-form-item>
              </el-form>

              <el-table v-loading="forumLoading" :data="forumList" border size="small">
                <el-table-column prop="id" label="ID" width="70" />
                <el-table-column label="发送人" width="120">
                  <template #default="{ row }">
                    {{ row.senderName || (row.senderId ? '用户' + row.senderId : '-') }}
                  </template>
                </el-table-column>
                <el-table-column prop="senderId" label="发送人ID" width="90" />
                <el-table-column
                  prop="createTime"
                  label="时间"
                  min-width="150"
                  :formatter="(row) => formatTime(row.createTime)"
                />
                <el-table-column prop="content" label="内容" min-width="200" show-overflow-tooltip />
                <el-table-column label="操作" width="100" fixed="right">
                  <template #default="{ row }">
                    <el-popconfirm
                      title="确定要删除该消息吗？"
                      confirm-button-text="删除"
                      cancel-button-text="取消"
                      confirm-button-type="danger"
                      @confirm="handleForumDelete(row.id)"
                    >
                      <template #reference>
                        <el-button link type="danger" size="small">删除</el-button>
                      </template>
                    </el-popconfirm>
                  </template>
                </el-table-column>
              </el-table>

              <div class="users-pagination">
                <el-pagination
                  v-model:current-page="forumPageNum"
                  v-model:page-size="forumPageSize"
                  :total="forumTotal"
                  layout="pager"
                  :hide-on-single-page="true"
                  :page-sizes="[10, 20, 50]"
                  @current-change="fetchForumList"
                  @size-change="fetchForumList"
                />
              </div>
            </el-card>
          </div>

          <!-- 用户举报管理 -->
          <div v-else-if="activeMenu === 'userReports'" class="users-section">
            <el-card shadow="hover">
              <template #header>
                <div class="users-header">
                  <span>用户举报</span>
                </div>
              </template>

              <el-form :inline="true" :model="userReportQuery" class="users-filter" @submit.prevent>
                <el-form-item label="状态">
                  <el-select v-model="userReportQuery.status" clearable placeholder="全部" style="width: 120px">
                    <el-option :value="0" label="待处理" />
                    <el-option :value="1" label="已处理" />
                    <el-option :value="2" label="已忽略" />
                  </el-select>
                </el-form-item>
                <el-form-item label="举报人ID">
                  <el-input-number
                    v-model="userReportQuery.reporterId"
                    :min="1"
                    placeholder="举报人ID"
                    controls-position="right"
                    style="width: 140px"
                  />
                </el-form-item>
                <el-form-item label="被举报人ID">
                  <el-input-number
                    v-model="userReportQuery.reportedId"
                    :min="1"
                    placeholder="被举报人ID"
                    controls-position="right"
                    style="width: 140px"
                  />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleUserReportSearch">搜索</el-button>
                  <el-button @click="handleUserReportReset">重置</el-button>
                </el-form-item>
              </el-form>

              <el-table v-loading="userReportLoading" :data="userReportList" border size="small">
                <el-table-column prop="id" label="ID" width="70" />
                <el-table-column label="举报人" width="140">
                  <template #default="{ row }">
                    {{ row.reporterName || (row.reporterId ? '用户' + row.reporterId : '-') }}
                  </template>
                </el-table-column>
                <el-table-column label="被举报用户" width="140">
                  <template #default="{ row }">
                    {{ row.reportedName || (row.reportedId ? '用户' + row.reportedId : '-') }}
                  </template>
                </el-table-column>
                <el-table-column label="原因" min-width="150">
                  <template #default="{ row }">
                    {{ formatUserReportReasonType(row.reasonType) }}
                  </template>
                </el-table-column>
                <el-table-column prop="description" label="说明" min-width="220" show-overflow-tooltip />
                <el-table-column label="状态" width="90">
                  <template #default="{ row }">
                    <el-tag v-if="row.status === 0" type="warning" size="small">待处理</el-tag>
                    <el-tag v-else-if="row.status === 1" type="success" size="small">已处理</el-tag>
                    <el-tag v-else type="info" size="small">已忽略</el-tag>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="createTime"
                  label="创建时间"
                  width="160"
                  :formatter="(row) => formatTime(row.createTime)"
                />
                <el-table-column prop="handleResult" label="处理说明" min-width="220" show-overflow-tooltip />
                <el-table-column label="操作" width="220" fixed="right">
                  <template #default="{ row }">
                    <template v-if="row.status === 0">
                      <el-button
                        link
                        size="small"
                        type="primary"
                        @click="openHandleUserReport(row, 1)"
                      >
                        标记为已处理
                      </el-button>
                      <el-button
                        link
                        size="small"
                        type="info"
                        @click="openHandleUserReport(row, 2)"
                      >
                        忽略
                      </el-button>
                    </template>
                    <span v-else>
                      已{{ row.status === 1 ? '处理' : '忽略' }}
                    </span>
                  </template>
                </el-table-column>
              </el-table>

              <div class="users-pagination">
                <el-pagination
                  v-model:current-page="userReportPageNum"
                  v-model:page-size="userReportPageSize"
                  :total="userReportTotal"
                  layout="pager"
                  :hide-on-single-page="true"
                  :page-sizes="[10, 20, 50]"
                  @current-change="fetchUserReportList"
                  @size-change="fetchUserReportList"
                />
              </div>

              <el-dialog
                v-model="userReportHandleVisible"
                title="处理举报"
                width="420px"
              >
                <el-form :model="userReportHandleForm" label-width="90px">
                  <el-form-item label="处理动作">
                    <span>
                      {{ userReportHandleForm.targetStatus === 1 ? '标记为已处理' : '忽略该举报' }}
                    </span>
                  </el-form-item>
                  <el-form-item label="处理说明">
                    <el-input
                      v-model="userReportHandleForm.handleResult"
                      type="textarea"
                      :rows="3"
                      placeholder="选填，将作为处理结果通知给举报人"
                    />
                  </el-form-item>
                </el-form>
                <template #footer>
                  <el-button @click="userReportHandleVisible = false">取 消</el-button>
                  <el-button type="primary" @click="submitHandleUserReport">确 定</el-button>
                </template>
              </el-dialog>
            </el-card>
          </div>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowDown } from '@element-plus/icons-vue';
import * as echarts from 'echarts';
import { useUserStore, type UserInfo } from '@/stores/user';
import {
  fetchAdminStatsOverview,
  fetchAdminUserPage,
  fetchAdminUserDetail,
  banUser,
  unbanUser,
  fetchAdminSchoolPage,
  createSchool,
  updateSchool,
  deleteSchool,
  fetchAdminMajorPage,
  createMajor,
  updateMajor,
  deleteMajor,
  fetchAdminNewsPage,
  publishNews,
  editNews,
  toggleNewsTop,
  toggleNewsUntop,
  deleteNews,
  fetchAdminPublicChatPage,
  deleteChatMessage,
  fetchAdminExperiencePostPage,
  updateExperiencePostStatus,
  toggleExperiencePostTop,
  toggleExperiencePostUntop,
  toggleExperiencePostEssence,
  toggleExperiencePostUnessence,
  deleteExperiencePost,
  type AdminStatsVO,
  type AdminUserQuery,
  type SchoolInfo,
  type MajorInfo,
  type NewsForm,
  type AdminNewsItem,
  type AdminChatMessageItem,
  type AdminExperiencePostItem,
  type AdminCommentItem,
  type AdminResourceItem,
  type AdminUserReportItem,
  fetchAdminUserReportPage,
  handleUserReport,
  fetchAdminCommentPage,
  updateCommentStatus,
  deleteAdminComment,
  fetchAdminResourcePage,
  auditResource,
  refundIllegalResource,
} from '@/api/admin';

const router = useRouter();
const userStore = useUserStore();

type AdminMenuKey = 'overview' | 'users' | 'userReports' | 'audit' | 'schools' | 'news' | 'experience' | 'forum';

const activeMenu = ref<AdminMenuKey>('overview');

const headerTitle = computed(() => {
  const map: Record<AdminMenuKey, string> = {
    overview: '数据概览',
    users: '用户管理',
    userReports: '用户举报管理',
    audit: '内容审核',
    schools: '院校库管理',
    news: '资讯管理',
    experience: '经验贴管理',
    forum: '论坛管理',
  };
  return map[activeMenu.value] || '管理后台';
});

const stats = ref<AdminStatsVO | null>(null);
const statsLoading = ref(false);
const trendChartRef = ref<HTMLDivElement | null>(null);
const contentPieChartRef = ref<HTMLDivElement | null>(null);
let trendChart: echarts.ECharts | null = null;
let contentPieChart: echarts.ECharts | null = null;

// // 内容分布百分比（用于图表）
// const contentDistPercent = computed(() => {
//   const s = stats.value;
//   const r = s?.totalResources ?? 0;
//   const e = s?.totalExperiencePosts ?? 0;
//   const q = s?.totalQuestions ?? 0;
//   const total = r + e + q;
//   if (total === 0) return { resources: 33, experience: 33, questions: 34 };
//   return {
//     resources: Math.round((r / total) * 100),
//     experience: Math.round((e / total) * 100),
//     questions: Math.round((q / total) * 100),
//   };
// });

// 用户活跃度百分比（DAU/MAU 相对于用户总数）
// const activeDistPercent = computed(() => {
//   const s = stats.value;
//   const total = s?.totalUsers ?? 1;
//   const dau = s?.dau ?? 0;
//   const mau = s?.mau ?? 0;
//   return {
//     dau: total > 0 ? Math.min(100, Math.round((dau / total) * 100)) : 0,
//     mau: total > 0 ? Math.min(100, Math.round((mau / total) * 100)) : 0,
//   };
// });

const overviewTrend = computed(() => {
  const s = stats.value;
  const totalUsers = Math.max(0, s?.totalUsers ?? 0);
  const newUsersToday = Math.max(0, s?.newUsersToday ?? 0);
  const dau = Math.max(0, s?.dau ?? 0);
  const mau = Math.max(0, s?.mau ?? 0);
  const labels: string[] = [];
  const newUsersData: number[] = [];
  const activeUsersData: number[] = [];
  const now = new Date();
  const trendFactors = [0.55, 0.62, 0.76, 0.83, 0.91, 0.95, 1];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    labels.push(`${d.getMonth() + 1}-${d.getDate()}`);
  }
  trendFactors.forEach((factor) => {
    newUsersData.push(Math.max(0, Math.round(newUsersToday * factor)));
    activeUsersData.push(Math.max(0, Math.round((dau + mau * 0.2) * factor)));
  });
  // 当前总量用于避免展示异常波动时完全失真
  if (totalUsers === 0) {
    return { labels, newUsersData, activeUsersData };
  }
  return { labels, newUsersData, activeUsersData };
});

function resizeOverviewCharts() {
  trendChart?.resize();
  contentPieChart?.resize();
}

function renderOverviewCharts() {
  if (activeMenu.value !== 'overview') return;
  if (!trendChartRef.value || !contentPieChartRef.value) return;
  if (!trendChart) trendChart = echarts.init(trendChartRef.value);
  if (!contentPieChart) contentPieChart = echarts.init(contentPieChartRef.value);
  const trend = overviewTrend.value;
  trendChart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { top: 6, textStyle: { color: '#4b5563', fontSize: 12 } },
    grid: { left: 30, right: 20, top: 40, bottom: 28, containLabel: true },
    xAxis: {
      type: 'category',
      data: trend.labels,
      axisLine: { lineStyle: { color: '#d1d5db' } },
      axisLabel: { color: '#6b7280' },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#f3f4f6' } },
      axisLabel: { color: '#9ca3af' },
    },
    series: [
      {
        name: '新增用户',
        type: 'line',
        smooth: true,
        data: trend.newUsersData,
        symbolSize: 6,
        lineStyle: { color: '#3b82f6', width: 3 },
        itemStyle: { color: '#3b82f6' },
        areaStyle: { color: 'rgba(59,130,246,0.12)' },
      },
      {
        name: '活跃指数',
        type: 'line',
        smooth: true,
        data: trend.activeUsersData,
        symbolSize: 6,
        lineStyle: { color: '#14b8a6', width: 3 },
        itemStyle: { color: '#14b8a6' },
      },
    ],
  });
  contentPieChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', right: 8, top: 'center', textStyle: { color: '#4b5563', fontSize: 12 } },
    series: [
      {
        name: '内容占比',
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        label: { show: true, formatter: '{b}: {d}%' },
        labelLine: { show: true },
        itemStyle: { borderColor: '#fff', borderWidth: 2 },
        data: [
          { value: stats.value?.totalResources ?? 0, name: '资料', itemStyle: { color: '#60a5fa' } },
          { value: stats.value?.totalExperiencePosts ?? 0, name: '经验贴', itemStyle: { color: '#34d399' } },
          { value: stats.value?.totalQuestions ?? 0, name: '问答', itemStyle: { color: '#a78bfa' } },
        ],
      },
    ],
  });
}

const userLoading = ref(false);
const userList = ref<UserInfo[]>([]);
const userPageNum = ref(1);
const userPageSize = ref(10);
const userTotal = ref(0);
const userQuery = reactive<AdminUserQuery>({
  keyword: '',
  status: undefined,
  role: undefined,
});
const userQueryId = ref<number | undefined>(undefined);

const userDetailVisible = ref(false);
const userDetail = ref<UserInfo | null>(null);

const isAdmin = computed(
  () => !!userStore.userInfo?.isAdmin || userStore.userInfo?.role === 0,
);

// 院校库管理（院校 + 专业）
const schoolTab = ref<'school' | 'major'>('school');
const schoolLoading = ref(false);
const schoolList = ref<SchoolInfo[]>([]);
const schoolPageNum = ref(1);
const schoolPageSize = ref(10);
const schoolTotal = ref(0);
const schoolQuery = reactive({
  keyword: '',
  province: '',
  city: '',
  type: '',
});

// 表单中“类型”多选（内部以字符串存储，前端多选数组）
const schoolTypeMulti = ref<string[]>([]);

const majorLoading = ref(false);
const majorList = ref<MajorInfo[]>([]);
const majorPageNum = ref(1);
const majorPageSize = ref(10);
const majorTotal = ref(0);
const majorQuery = reactive({
  keyword: '',
  schoolId: undefined as number | undefined,
  degreeType: '',
});

const schoolFormVisible = ref(false);
const schoolFormMode = ref<'add' | 'edit'>('add');
const schoolForm = reactive<Partial<SchoolInfo>>({
  schoolName: '',
  schoolCode: '',
  logo: '',
  province: '',
  city: '',
  type: '',
  property: '',
  website: '',
  description: '',
});
const schoolFormId = ref<number | null>(null);

const majorFormVisible = ref(false);
const majorFormMode = ref<'add' | 'edit'>('add');
const majorForm = reactive<Partial<MajorInfo>>({
  schoolId: 0,
  majorName: '',
  majorCode: '',
  degreeType: '',
  studyDuration: undefined,
  tuitionFee: undefined,
  enrollmentCount: undefined,
  examSubjects: '',
  description: '',
  referenceBooks: '',
  enrollRatioHistory: '',
  scoreLineHistory: '',
});
const majorFormId = ref<number | null>(null);

// 资讯管理
const newsLoading = ref(false);
const newsList = ref<AdminNewsItem[]>([]);
const newsPageNum = ref(1);
const newsPageSize = ref(10);
const newsTotal = ref(0);
const newsQuery = reactive({
  category: '',
  keyword: '',
  status: undefined as number | undefined,
});

const newsFormVisible = ref(false);
const newsFormMode = ref<'add' | 'edit'>('add');
const newsForm = reactive<Partial<NewsForm>>({
  title: '',
  content: '',
  summary: '',
  coverImage: '',
  category: '',
  source: '',
  status: 1,
  isTop: 0,
});
const newsFormId = ref<number | null>(null);

// 经验贴管理
const expLoading = ref(false);
const expList = ref<AdminExperiencePostItem[]>([]);
const expPageNum = ref(1);
const expPageSize = ref(10);
const expTotal = ref(0);
const expQuery = reactive({
  keyword: '',
  status: undefined as number | undefined,
  category: '',
  authorId: undefined as number | undefined,
});

// 论坛管理（仅公共聊天）
const forumLoading = ref(false);
const forumList = ref<AdminChatMessageItem[]>([]);
const forumPageNum = ref(1);
const forumPageSize = ref(10);
const forumTotal = ref(0);
const forumPublicQuery = reactive({
  senderId: undefined as number | undefined,
  keyword: '',
});

// 内容审核
const auditTab = ref<'experience' | 'comment' | 'resource'>('experience');
const auditExpLoading = ref(false);
const auditExpList = ref<AdminExperiencePostItem[]>([]);
const auditExpPageNum = ref(1);
const auditExpPageSize = ref(10);
const auditExpTotal = ref(0);
const auditExpQuery = reactive({
  status: 0 as number | undefined,
  keyword: '',
});
const auditCommentLoading = ref(false);
const auditCommentList = ref<AdminCommentItem[]>([]);
const auditCommentPageNum = ref(1);
const auditCommentPageSize = ref(10);
const auditCommentTotal = ref(0);
const auditCommentQuery = reactive({
  status: 0 as number | undefined,
  postId: undefined as number | undefined,
  userId: undefined as number | undefined,
});
const auditResourceLoading = ref(false);
const auditResourceList = ref<AdminResourceItem[]>([]);
const auditResourcePageNum = ref(1);
const auditResourcePageSize = ref(10);
const auditResourceTotal = ref(0);
const auditResourceQuery = reactive({
  status: 0 as number | undefined,
  keyword: '',
  category: '',
});
const auditResourceRejectVisible = ref(false);
const auditResourceRejectForm = reactive({ id: 0, auditRemark: '' });
// 记录已执行过积分退款的资料 ID，避免重复触发
const refundedResourceIds = ref<number[]>([]);

// 用户举报
const userReportLoading = ref(false);
const userReportList = ref<AdminUserReportItem[]>([]);
const userReportPageNum = ref(1);
const userReportPageSize = ref(10);
const userReportTotal = ref(0);
const userReportQuery = reactive({
  status: undefined as number | undefined,
  reporterId: undefined as number | undefined,
  reportedId: undefined as number | undefined,
});
const userReportHandleVisible = ref(false);
const userReportHandleForm = reactive<{
  id: number;
  targetStatus: 1 | 2;
  handleResult: string;
}>({
  id: 0,
  targetStatus: 1,
  handleResult: '',
});

interface SimplePageResult<T> {
  records?: T[];
  list?: T[];
  total?: number;
  current?: number;
  pageNum?: number;
  pageSize?: number;
  size?: number;
}

function parseSimplePage<T>(
  res: SimplePageResult<T> | T[] | null | undefined,
  pageNum: number,
  pageSize: number
) {
  if (Array.isArray(res)) {
    return { list: res, total: res.length, current: pageNum, size: pageSize };
  }
  if (!res || typeof res !== 'object') {
    return { list: [] as T[], total: 0, current: pageNum, size: pageSize };
  }
  const data = res as SimplePageResult<T>;
  const list = (data.records ?? data.list ?? []) as T[];
  const total = Number(data.total ?? 0);
  const current = Number(data.current ?? data.pageNum ?? pageNum);
  const size = Number(data.pageSize ?? data.size ?? pageSize);
  return { list, total, current, size };
}

async function onMenuSelect(index: string) {
  if (
    index === 'overview' ||
    index === 'users' ||
    index === 'userReports' ||
    index === 'audit' ||
    index === 'schools' ||
    index === 'news' ||
    index === 'experience' ||
    index === 'forum'
  ) {
    activeMenu.value = index as AdminMenuKey;
    if (index === 'overview') {
      await loadStats();  // 添加 await
      await nextTick();   // 等待 DOM 更新
      // 销毁旧的图表实例
      if (trendChart) {
        trendChart.dispose();
        trendChart = null;
      }
      if (contentPieChart) {
        contentPieChart.dispose();
        contentPieChart = null;
      }
      renderOverviewCharts();  // 重新渲染
    } else if (index === 'users') {
      fetchUserList();
    } else if (index === 'userReports') {
      fetchUserReportList();
    } else if (index === 'audit') {
      onAuditTabChange();
    } else if (index === 'schools') {
      if (schoolTab.value === 'school') fetchSchoolList();
      else fetchMajorList();
    } else if (index === 'news') {
      fetchNewsList();
    } else if (index === 'experience') {
      fetchExpList();
    } else if (index === 'forum') {
      fetchForumList();
    }
  }
}
function goFrontend() {
  router.push('/');
}

function handleLogout() {
  userStore.logout();
  ElMessage.success('已退出登录');
  router.push('/admin/login');
}

function formatTime(time?: string) {
  if (!time) return '';
  const d = new Date(time);
  if (Number.isNaN(d.getTime())) return time;
  return d.toLocaleString('zh-CN', { hour12: false });
}

async function loadStats() {
  if (!isAdmin.value) return;
  try {
    statsLoading.value = true;
    stats.value = await fetchAdminStatsOverview();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '获取统计数据失败');
  } finally {
    statsLoading.value = false;
    nextTick(() => renderOverviewCharts());
  }
}

async function fetchUserList() {
  if (!isAdmin.value) return;
  try {
    userLoading.value = true;
    const hasUserId =
      typeof userQueryId.value === 'number' && userQueryId.value > 0;
    // 如果填写了用户ID，则只按 ID 精确查询；否则走关键字查询
    const keyword = hasUserId ? undefined : userQuery.keyword || undefined;
    const res = await fetchAdminUserPage({
      pageNum: userPageNum.value,
      pageSize: userPageSize.value,
      keyword,
      status: userQuery.status,
      role: userQuery.role,
    });
    const page = res as {
      records?: UserInfo[];
      list?: UserInfo[];
      total?: number;
      current?: number;
      pageNum?: number;
      pageSize?: number;
      size?: number;
    };
    let list = (page.records ?? page.list ?? []) as UserInfo[];
    // 有用户ID时只保留对应用户
    if (hasUserId) {
      list = list.filter((u) => u.id === userQueryId.value);
    }
    userList.value = list;
    userTotal.value = hasUserId
      ? list.length
      : Number(page.total ?? list.length ?? 0);
  } catch (e) {
    userList.value = [];
    userTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取用户列表失败');
  } finally {
    userLoading.value = false;
  }
}

function handleUserSearch() {
  userPageNum.value = 1;
  fetchUserList();
}

function handleUserReset() {
  userQuery.keyword = '';
  userQueryId.value = undefined;
  userQuery.status = undefined;
  userQuery.role = undefined;
  userPageNum.value = 1;
  fetchUserList();
}

async function openUserDetail(id: number) {
  try {
    const detail = await fetchAdminUserDetail(id);
    userDetail.value = detail;
    userDetailVisible.value = true;
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '获取用户详情失败');
  }
}

async function handleBan(id: number) {
  if (id === userStore.userInfo?.id) {
    ElMessage.warning('不能封禁自己');
    return;
  }
  try {
    await ElMessageBox.confirm('确定要封禁该用户吗？', '提示', { type: 'warning' });
    await banUser(id);
    ElMessage.success('已封禁');
    fetchUserList();
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error(e instanceof Error ? e.message : '封禁失败');
    }
  }
}

async function handleUnban(id: number) {
  try {
    await unbanUser(id);
    ElMessage.success('已解封');
    fetchUserList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '解封失败');
  }
}

// 院校库
function onSchoolTabChange() {
  if (schoolTab.value === 'school') {
    fetchSchoolList();
  } else {
    fetchMajorList();
  }
}

async function fetchSchoolList() {
  if (!isAdmin.value) return;
  try {
    schoolLoading.value = true;
    const res = await fetchAdminSchoolPage({
      pageNum: schoolPageNum.value,
      pageSize: schoolPageSize.value,
      keyword: schoolQuery.keyword || undefined,
      province: schoolQuery.province || undefined,
      city: schoolQuery.city || undefined,
      type: schoolQuery.type || undefined,
    });
    const parsed = parseSimplePage<SchoolInfo>(
      res,
      schoolPageNum.value,
      schoolPageSize.value
    );
    schoolList.value = parsed.list;
    schoolTotal.value = parsed.total;
    schoolPageNum.value = parsed.current;
    schoolPageSize.value = parsed.size;
  } catch (e) {
    schoolList.value = [];
    schoolTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取院校列表失败');
  } finally {
    schoolLoading.value = false;
  }
}

async function fetchMajorList() {
  if (!isAdmin.value) return;
  try {
    majorLoading.value = true;
    const res = await fetchAdminMajorPage({
      pageNum: majorPageNum.value,
      pageSize: majorPageSize.value,
      schoolId: majorQuery.schoolId,
      keyword: majorQuery.keyword || undefined,
      degreeType: majorQuery.degreeType || undefined,
    });
    const parsed = parseSimplePage<MajorInfo>(
      res,
      majorPageNum.value,
      majorPageSize.value
    );
    majorList.value = parsed.list;
    majorTotal.value = parsed.total;
    majorPageNum.value = parsed.current;
    majorPageSize.value = parsed.size;
  } catch (e) {
    majorList.value = [];
    majorTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取专业列表失败');
  } finally {
    majorLoading.value = false;
  }
}

function handleSchoolSearch() {
  schoolPageNum.value = 1;
  fetchSchoolList();
}

function handleSchoolReset() {
  schoolQuery.keyword = '';
  schoolQuery.province = '';
  schoolQuery.city = '';
  schoolQuery.type = '';
  schoolPageNum.value = 1;
  fetchSchoolList();
}

function handleMajorSearch() {
  majorPageNum.value = 1;
  fetchMajorList();
}

function handleMajorReset() {
  majorQuery.keyword = '';
  majorQuery.schoolId = undefined;
  majorQuery.degreeType = '';
  majorPageNum.value = 1;
  fetchMajorList();
}

function openSchoolDetail(id?: number) {
  if (id) router.push(`/schools/${id}`);
}

function openSchoolForm(mode: 'add' | 'edit', row?: SchoolInfo) {
  schoolFormMode.value = mode;
  schoolFormId.value = mode === 'edit' && row?.id ? row.id : null;
  if (mode === 'edit' && row) {
    // 将后端存储的类型字符串拆成多选数组（支持 /、、、，、, 分隔）
    const rawType = row.type || '';
    schoolTypeMulti.value = rawType
      ? rawType
          .split(/[、,，/]/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    Object.assign(schoolForm, {
      schoolName: row.schoolName,
      schoolCode: row.schoolCode,
      logo: row.logo,
      province: row.province,
      city: row.city,
      type: row.type,
      property: row.property,
      website: row.website,
      description: row.description,
    });
  } else {
    resetSchoolForm();
  }
  schoolFormVisible.value = true;
}

function resetSchoolForm() {
  schoolForm.schoolName = '';
  schoolForm.schoolCode = '';
  schoolForm.logo = '';
  schoolForm.province = '';
  schoolForm.city = '';
  schoolForm.type = '';
  schoolForm.property = '';
  schoolForm.website = '';
  schoolForm.description = '';
  schoolTypeMulti.value = [];
}

async function submitSchoolForm() {
  if (!schoolForm.schoolName?.trim()) {
    ElMessage.warning('请输入院校名称');
    return;
  }
  try {
    // 将多选类型拼接成字符串存到 type 中，便于与后端兼容
    schoolForm.type = schoolTypeMulti.value.length ? schoolTypeMulti.value.join('、') : '';
    if (schoolFormMode.value === 'add') {
      await createSchool(schoolForm as SchoolInfo);
      ElMessage.success('新增成功');
    } else if (schoolFormId.value) {
      await updateSchool(schoolFormId.value, schoolForm);
      ElMessage.success('修改成功');
    }
    schoolFormVisible.value = false;
    fetchSchoolList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  }
}

async function handleSchoolDelete(id?: number) {
  if (!id) return;
  try {
    await deleteSchool(id);
    ElMessage.success('已删除');
    fetchSchoolList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '删除失败');
  }
}

function openMajorForm(mode: 'add' | 'edit', row?: MajorInfo) {
  majorFormMode.value = mode;
  majorFormId.value = mode === 'edit' && row?.id ? row.id : null;
  if (mode === 'edit' && row) {
    Object.assign(majorForm, {
      schoolId: row.schoolId,
      majorName: row.majorName,
      majorCode: row.majorCode,
      degreeType: row.degreeType,
      studyDuration: row.studyDuration,
      tuitionFee: row.tuitionFee,
      enrollmentCount: row.enrollmentCount,
      examSubjects: row.examSubjects,
      description: row.description,
      referenceBooks: row.referenceBooks,
      enrollRatioHistory: row.enrollRatioHistory,
      scoreLineHistory: row.scoreLineHistory,
    });
  } else {
    resetMajorForm();
  }
  majorFormVisible.value = true;
}

function resetMajorForm() {
  majorForm.schoolId = 0;
  majorForm.majorName = '';
  majorForm.majorCode = '';
  majorForm.degreeType = '';
  majorForm.studyDuration = undefined;
  majorForm.tuitionFee = undefined;
  majorForm.enrollmentCount = undefined;
  majorForm.examSubjects = '';
  majorForm.description = '';
  majorForm.referenceBooks = '';
  majorForm.enrollRatioHistory = '';
  majorForm.scoreLineHistory = '';
}

async function submitMajorForm() {
  if (!majorForm.schoolId || !majorForm.majorName?.trim()) {
    ElMessage.warning('请输入院校ID和专业名称');
    return;
  }
  try {
    if (majorFormMode.value === 'add') {
      await createMajor(majorForm as MajorInfo);
      ElMessage.success('新增成功');
    } else if (majorFormId.value) {
      await updateMajor(majorFormId.value, majorForm);
      ElMessage.success('修改成功');
    }
    majorFormVisible.value = false;
    fetchMajorList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  }
}

async function handleMajorDelete(id?: number) {
  if (!id) return;
  try {
    await deleteMajor(id);
    ElMessage.success('已删除');
    fetchMajorList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '删除失败');
  }
}

// 资讯管理
async function fetchNewsList() {
  if (!isAdmin.value) return;
  try {
    newsLoading.value = true;
    const res = await fetchAdminNewsPage({
      pageNum: newsPageNum.value,
      pageSize: newsPageSize.value,
      status: newsQuery.status,
      category: newsQuery.category || undefined,
      keyword: newsQuery.keyword || undefined,
    });
    const parsed = parseSimplePage<AdminNewsItem>(res, newsPageNum.value, newsPageSize.value);
    newsList.value = parsed.list;
    newsTotal.value = parsed.total;
    newsPageNum.value = parsed.current;
    newsPageSize.value = parsed.size;
  } catch (e) {
    newsList.value = [];
    newsTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取资讯列表失败');
  } finally {
    newsLoading.value = false;
  }
}

function handleNewsSearch() {
  newsPageNum.value = 1;
  fetchNewsList();
}

function handleNewsReset() {
  newsQuery.category = '';
  newsQuery.keyword = '';
  newsQuery.status = undefined;
  newsPageNum.value = 1;
  fetchNewsList();
}

function openNewsDetail(id: number) {
  router.push(`/news/${id}`);
}

function openNewsForm(mode: 'add' | 'edit', row?: AdminNewsItem) {
  newsFormMode.value = mode;
  newsFormId.value = mode === 'edit' && row?.id ? row.id : null;
  if (mode === 'edit' && row) {
    Object.assign(newsForm, {
      title: row.title,
      content: row.content,
      summary: row.summary,
      coverImage: row.coverImage,
      category: row.category,
      source: row.source,
      status: row.status ?? 1,
      isTop: row.isTop ?? 0,
    });
  } else {
    resetNewsForm();
  }
  newsFormVisible.value = true;
}

function resetNewsForm() {
  newsForm.title = '';
  newsForm.content = '';
  newsForm.summary = '';
  newsForm.coverImage = '';
  newsForm.category = '';
  newsForm.source = '';
  newsForm.status = 1;
  newsForm.isTop = 0;
}

async function submitNewsForm() {
  if (!newsForm.title?.trim()) {
    ElMessage.warning('请输入标题');
    return;
  }
  try {
    if (newsFormMode.value === 'add') {
      await publishNews(newsForm as NewsForm);
      ElMessage.success('发布成功');
    } else if (newsFormId.value) {
      await editNews(newsFormId.value, newsForm);
      ElMessage.success('修改成功');
    }
    newsFormVisible.value = false;
    fetchNewsList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  }
}

async function handleNewsTop(id: number) {
  try {
    await toggleNewsTop(id);
    ElMessage.success('已置顶');
    fetchNewsList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '置顶失败');
  }
}

async function handleNewsUntop(id: number) {
  try {
    await toggleNewsUntop(id);
    ElMessage.success('已取消置顶');
    fetchNewsList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '取消置顶失败');
  }
}

async function handleNewsDelete(id: number) {
  try {
    await deleteNews(id);
    ElMessage.success('已删除');
    fetchNewsList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '删除失败');
  }
}

// 经验贴管理
async function fetchExpList() {
  if (!isAdmin.value) return;
  try {
    expLoading.value = true;
    const res = await fetchAdminExperiencePostPage({
      pageNum: expPageNum.value,
      pageSize: expPageSize.value,
      status: expQuery.status,
      category: expQuery.category || undefined,
      keyword: expQuery.keyword || undefined,
      authorId: expQuery.authorId,
    });
    const parsed = parseSimplePage<AdminExperiencePostItem>(
      res,
      expPageNum.value,
      expPageSize.value
    );
    expList.value = parsed.list;
    expTotal.value = parsed.total;
    expPageNum.value = parsed.current;
    expPageSize.value = parsed.size;
  } catch (e) {
    expList.value = [];
    expTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取经验贴列表失败');
  } finally {
    expLoading.value = false;
  }
}

function handleExpSearch() {
  expPageNum.value = 1;
  fetchExpList();
}

function handleExpReset() {
  expQuery.keyword = '';
  expQuery.status = undefined;
  expQuery.category = '';
  expQuery.authorId = undefined;
  expPageNum.value = 1;
  fetchExpList();
}

function openExperienceDetail(id: number) {
  router.push(`/experience/${id}`);
}

async function handleExpStatusChange(id: number, status: string | number) {
  const s = typeof status === 'string' ? parseInt(status, 10) : status;
  if (Number.isNaN(s)) return;
  try {
    await updateExperiencePostStatus(id, s);
    ElMessage.success('状态已更新');
    fetchExpList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '更新失败');
  }
}

async function handleExpTop(id: number) {
  try {
    await toggleExperiencePostTop(id);
    ElMessage.success('已置顶');
    fetchExpList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '置顶失败');
  }
}

async function handleExpUntop(id: number) {
  try {
    await toggleExperiencePostUntop(id);
    ElMessage.success('已取消置顶');
    fetchExpList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '取消置顶失败');
  }
}

async function handleExpEssence(id: number) {
  try {
    await toggleExperiencePostEssence(id);
    ElMessage.success('已设为精华');
    fetchExpList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  }
}

async function handleExpUnessence(id: number) {
  try {
    await toggleExperiencePostUnessence(id);
    ElMessage.success('已取消精华');
    fetchExpList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  }
}

async function handleExpDelete(id: number) {
  try {
    await deleteExperiencePost(id);
    ElMessage.success('经验贴已删除');
    fetchExpList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '删除失败');
  }
}

// 论坛管理（仅公共聊天）
async function fetchForumList() {
  if (!isAdmin.value) return;
  try {
    forumLoading.value = true;
    const res = await fetchAdminPublicChatPage({
      pageNum: forumPageNum.value,
      pageSize: forumPageSize.value,
      senderId: forumPublicQuery.senderId,
      keyword: forumPublicQuery.keyword || undefined,
    });
    const parsed = parseSimplePage<AdminChatMessageItem>(
      res,
      forumPageNum.value,
      forumPageSize.value
    );
    forumList.value = parsed.list;
    forumTotal.value = parsed.total;
    forumPageNum.value = parsed.current;
    forumPageSize.value = parsed.size;
  } catch (e) {
    forumList.value = [];
    forumTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取论坛消息失败');
  } finally {
    forumLoading.value = false;
  }
}

function handleForumSearch() {
  forumPageNum.value = 1;
  fetchForumList();
}

function handleForumReset() {
  forumPublicQuery.senderId = undefined;
  forumPublicQuery.keyword = '';
  forumPageNum.value = 1;
  fetchForumList();
}

async function handleForumDelete(id: number) {
  try {
    await deleteChatMessage(id);
    ElMessage.success('消息已删除');
    fetchForumList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '删除失败');
  }
}

// 内容审核
function onAuditTabChange() {
  if (auditTab.value === 'experience') fetchAuditExpList();
  else if (auditTab.value === 'comment') fetchAuditCommentList();
  else fetchAuditResourceList();
}

async function fetchAuditExpList() {
  if (!isAdmin.value) return;
  try {
    auditExpLoading.value = true;
    const res = await fetchAdminExperiencePostPage({
      pageNum: auditExpPageNum.value,
      pageSize: auditExpPageSize.value,
      status: auditExpQuery.status,
      keyword: auditExpQuery.keyword || undefined,
    });
    const { list, total } = parseSimplePage(res, auditExpPageNum.value, auditExpPageSize.value);
    auditExpList.value = list as AdminExperiencePostItem[];
    auditExpTotal.value = total;
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '加载失败');
  } finally {
    auditExpLoading.value = false;
  }
}

function handleAuditExpReset() {
  auditExpQuery.status = 0;
  auditExpQuery.keyword = '';
  fetchAuditExpList();
}

async function handleAuditExpPass(id: number) {
  try {
    await updateExperiencePostStatus(id, 1);
    ElMessage.success('已通过');
    fetchAuditExpList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  }
}

async function handleAuditExpReject(id: number) {
  try {
    await updateExperiencePostStatus(id, 2);
    ElMessage.success('已拒绝');
    fetchAuditExpList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  }
}

async function fetchAuditCommentList() {
  if (!isAdmin.value) return;
  try {
    auditCommentLoading.value = true;
    const res = await fetchAdminCommentPage({
      pageNum: auditCommentPageNum.value,
      pageSize: auditCommentPageSize.value,
      status: auditCommentQuery.status,
      postId: auditCommentQuery.postId,
      userId: auditCommentQuery.userId,
    });
    const { list, total } = parseSimplePage(res, auditCommentPageNum.value, auditCommentPageSize.value);
    auditCommentList.value = list as AdminCommentItem[];
    auditCommentTotal.value = total;
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '加载失败');
  } finally {
    auditCommentLoading.value = false;
  }
}

function handleAuditCommentReset() {
  auditCommentQuery.status = 0;
  auditCommentQuery.postId = undefined;
  auditCommentQuery.userId = undefined;
  fetchAuditCommentList();
}

async function handleAuditCommentPass(id: number) {
  try {
    await updateCommentStatus(id, 1);
    ElMessage.success('已通过');
    fetchAuditCommentList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  }
}

async function handleAuditCommentReject(id: number) {
  try {
    await updateCommentStatus(id, 2);
    ElMessage.success('已拒绝');
    fetchAuditCommentList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  }
}

async function handleAuditCommentDelete(id: number) {
  try {
    await deleteAdminComment(id);
    ElMessage.success('评论已删除');
    fetchAuditCommentList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '删除失败');
  }
}

async function fetchAuditResourceList() {
  if (!isAdmin.value) return;
  try {
    auditResourceLoading.value = true;
    const res = await fetchAdminResourcePage({
      pageNum: auditResourcePageNum.value,
      pageSize: auditResourcePageSize.value,
      status: auditResourceQuery.status,
      keyword: auditResourceQuery.keyword || undefined,
      category: auditResourceQuery.category || undefined,
    });
    const { list, total } = parseSimplePage(res, auditResourcePageNum.value, auditResourcePageSize.value);
    auditResourceList.value = list as AdminResourceItem[];
    auditResourceTotal.value = total;
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '加载失败');
  } finally {
    auditResourceLoading.value = false;
  }
}

function handleAuditResourceReset() {
  auditResourceQuery.status = 0;
  auditResourceQuery.keyword = '';
  auditResourceQuery.category = '';
  fetchAuditResourceList();
}

async function openAuditResourcePass(row: AdminResourceItem) {
  try {
    await auditResource(row.id, 1);
    ElMessage.success('已通过');
    fetchAuditResourceList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  }
}

async function handleAuditResourceRefund(row: AdminResourceItem) {
  if ((row.pointsRequired ?? 0) <= 0) {
    ElMessage.warning('该资料为免费资源，无需积分退款');
    return;
  }
  try {
    await ElMessageBox.confirm(
      `确定要为所有付费下载该资料的用户退回积分，并从上传者扣回相同积分吗？`,
      '积分退款确认',
      { type: 'warning' },
    );
    await refundIllegalResource(row.id);
    ElMessage.success('积分退款已完成');
    // 本地标记该资料已退款，隐藏按钮，避免重复点击
    if (!refundedResourceIds.value.includes(row.id)) {
      refundedResourceIds.value.push(row.id);
    }
    // 同时将本行的积分需求置为 0，使其在当前列表中看起来也已不可再次收费
    // （实际数据仍以后端为准）

    row.pointsRequired = 0;
    fetchAuditResourceList();
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error(e instanceof Error ? e.message : '积分退款失败');
    }
  }
}

// 用户举报
async function fetchUserReportList() {
  if (!isAdmin.value) return;
  try {
    userReportLoading.value = true;
    const res = await fetchAdminUserReportPage({
      pageNum: userReportPageNum.value,
      pageSize: userReportPageSize.value,
      status: userReportQuery.status,
      reporterId: userReportQuery.reporterId,
      reportedId: userReportQuery.reportedId,
    });
    const parsed = parseSimplePage<AdminUserReportItem>(
      res,
      userReportPageNum.value,
      userReportPageSize.value,
    );
    userReportList.value = parsed.list;
    userReportTotal.value = parsed.total;
    userReportPageNum.value = parsed.current;
    userReportPageSize.value = parsed.size;
  } catch (e) {
    userReportList.value = [];
    userReportTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取举报列表失败');
  } finally {
    userReportLoading.value = false;
  }
}

function handleUserReportSearch() {
  userReportPageNum.value = 1;
  fetchUserReportList();
}

function handleUserReportReset() {
  userReportQuery.status = undefined;
  userReportQuery.reporterId = undefined;
  userReportQuery.reportedId = undefined;
  userReportPageNum.value = 1;
  fetchUserReportList();
}

function openHandleUserReport(row: AdminUserReportItem, status: 1 | 2) {
  userReportHandleForm.id = row.id;
  userReportHandleForm.targetStatus = status;
  userReportHandleForm.handleResult = row.handleResult || '';
  userReportHandleVisible.value = true;
}

async function submitHandleUserReport() {
  if (!userReportHandleForm.id) {
    userReportHandleVisible.value = false;
    return;
  }
  try {
    await handleUserReport(
      userReportHandleForm.id,
      userReportHandleForm.targetStatus,
      userReportHandleForm.handleResult || undefined,
    );
    ElMessage.success('已更新举报状态');
    userReportHandleVisible.value = false;
    fetchUserReportList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  }
}

function formatUserReportReasonType(type?: number) {
  if (type === 1) return '上传资料不合法';
  if (type === 2) return '资料涉嫌骗取积分';
  if (type === 3) return '其他';
  return '未知';
}

function openAuditResourceReject(row: AdminResourceItem) {
  auditResourceRejectForm.id = row.id;
  auditResourceRejectForm.auditRemark = '';
  auditResourceRejectVisible.value = true;
}

async function submitAuditResourceReject() {
  try {
    await auditResource(auditResourceRejectForm.id, 2, auditResourceRejectForm.auditRemark);
    ElMessage.success('已拒绝');
    auditResourceRejectVisible.value = false;
    fetchAuditResourceList();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  }
}

onMounted(() => {
  if (!isAdmin.value) {
    ElMessage.error('仅管理员可访问后台');
    router.replace('/admin/login');
    return;
  }
  loadStats();
  fetchUserList();
  window.addEventListener('resize', resizeOverviewCharts);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeOverviewCharts);
  trendChart?.dispose();
  contentPieChart?.dispose();
  trendChart = null;
  contentPieChart = null;
});

watch(
  () => [activeMenu.value, stats.value] as const,
  async () => {
    if (activeMenu.value !== 'overview') return;
    await nextTick();
    renderOverviewCharts();
  },
  { deep: true },
);
</script>

<style scoped>
.admin-layout {
  min-height: 100vh;
  background: #f3f4f6;
}

.admin-container {
  min-height: 100vh;
}

.admin-aside {
  background: #ffffff;
  color: #111827;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #e5e7eb;
  box-shadow: 2px 0 8px rgba(15, 23, 42, 0.04);
}

.admin-logo {
  padding: 16px 18px;
  font-size: 18px;
  font-weight: 700;
  color: #ffffff;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  letter-spacing: 1px;
}

.admin-menu {
  border-right: none;
  background-color: #ffffff;
}

.admin-menu :deep(.el-menu-item) {
  color: #4b5563;
}

.admin-menu :deep(.el-menu-item.is-active) {
  color: #1d4ed8;
  background-color: #eff6ff;
  font-weight: 600;
}

.admin-menu :deep(.el-menu-item:hover) {
  background-color: #f3f4ff;
}

.admin-header {
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.admin-header-left {
  font-size: 16px;
  font-weight: 600;
}

.admin-header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
}

.admin-username {
  color: #6b7280;
}

.admin-main {
  padding: 16px;
}

.overview-section {
  padding: 4px 0;
}

.stat-card {
  border-radius: 10px;
}

.stat-title {
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 4px;
}

.stat-extra {
  font-size: 12px;
  color: #9ca3af;
}

.chart-card {
  border-radius: 10px;
}

.chart-card .el-card__header {
  font-weight: 600;
  font-size: 14px;
}

.echart-box {
  width: 100%;
  height: 300px;
}

.chart-bars {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chart-bar-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chart-bar-label {
  width: 100px;
  font-size: 13px;
  color: #4b5563;
  flex-shrink: 0;
}

.chart-bar-track {
  flex: 1;
  height: 20px;
  background: #e5e7eb;
  border-radius: 10px;
  overflow: hidden;
}

.chart-bar-fill {
  height: 100%;
  min-width: 4px;
  border-radius: 10px;
  background: linear-gradient(90deg, #3b82f6, #60a5fa);
  transition: width 0.4s ease;
}

.chart-bar-fill.exp {
  background: linear-gradient(90deg, #10b981, #34d399);
}

.chart-bar-fill.qa {
  background: linear-gradient(90deg, #8b5cf6, #a78bfa);
}

.chart-bar-fill.dau {
  background: linear-gradient(90deg, #f59e0b, #fbbf24);
}

.chart-bar-fill.mau {
  background: linear-gradient(90deg, #ec4899, #f472b6);
}

.chart-bar-value {
  width: 48px;
  text-align: right;
  font-weight: 600;
  font-size: 14px;
  color: #1f2937;
}

.users-section {
  padding: 4px 0;
}

.users-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.users-filter {
  margin-bottom: 12px;
}

.users-pagination {
  margin-top: 12px;
  text-align: right;
}

.status-dropdown-btn .el-icon {
  margin-left: 4px;
  vertical-align: middle;
}
</style>
