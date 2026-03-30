                         <template>
  <div class="me-page">
    <div class="me-container">
      <div class="me-header">
        <el-button link type="primary" class="back-link" @click="$router.push('/')">
          <el-icon class="back-icon">
            <ArrowLeft />
          </el-icon>
          返回首页
        </el-button>
        <h1 class="me-title">个人中心</h1>
      </div>

      <div class="me-body">
          <el-menu
            :default-active="activeTab"
            class="me-menu"
            @select="activeTab = $event"
          >
          <el-menu-item index="overview">概览</el-menu-item>
          <el-menu-item index="profile">个人资料</el-menu-item>
          <el-menu-item index="password">修改密码</el-menu-item>
          <el-menu-item index="myPublish">我的发布</el-menu-item>
          <el-menu-item index="favorites">我的收藏</el-menu-item>
          <el-menu-item index="downloads">我的下载</el-menu-item>
          <el-menu-item index="likes">我的点赞</el-menu-item>
          <el-menu-item index="points">我的积分</el-menu-item>
          <el-menu-item index="notifications">消息通知</el-menu-item>
          <el-menu-item index="following">我关注的人</el-menu-item>
          <el-menu-item index="followers">我的粉丝</el-menu-item>
        </el-menu>

        <div class="me-content">
          <!-- 概览 -->
          <div v-show="activeTab === 'overview'" class="tab-panel">
            <el-card shadow="hover">
              <div class="overview-header">
                <div class="avatar-wrap">
                  <el-avatar :size="80" :src="avatarUrl" class="main-avatar">
                    {{ (userStore.userInfo?.username || '?').charAt(0).toUpperCase() }}
                  </el-avatar>
                  <el-upload
                    :show-file-list="false"
                    accept="image/*"
                    :before-upload="beforeAvatarUpload"
                    :http-request="handleAvatarUpload"
                  >
                    <el-button size="small" type="primary" plain>更换头像</el-button>
                  </el-upload>
                </div>
                <div class="overview-info">
                  <h2>{{ userStore.userInfo?.username || '-' }}</h2>
                  <p v-if="userStore.userInfo?.signature" class="signature">{{ userStore.userInfo.signature }}</p>
                  <p v-else class="signature text-muted">暂无个性签名</p>
                  <div class="stats-row">
                    <span>积分：<strong>{{ userStore.userInfo?.points ?? 0 }}</strong></span>
                    <span>上传：{{ userStore.userInfo?.uploadTotalCount ?? 0 }}（待审 {{ userStore.userInfo?.uploadPendingCount ?? 0 }}，通过 {{ userStore.userInfo?.uploadApprovedCount ?? 0 }}，未过 {{ userStore.userInfo?.uploadRejectedCount ?? 0 }}）</span>
                  </div>
                  <div v-if="userStore.userInfo" class="level-row">
                    <span>等级：</span>
                    <span
                      class="level-badge"
                      :class="getLevelClass(userStore.userInfo.level)"
                    >
                      {{ userStore.userInfo.levelName || `Lv.${userStore.userInfo.level ?? 1}` }}
                    </span>
                  </div>
                </div>
              </div>
            </el-card>

            <!-- 每日签到 -->
            <el-card shadow="hover" class="checkin-card">
              <div class="checkin-header">
                <div>
                  <h3 class="checkin-title">每日签到</h3>
                  <p class="checkin-subtitle">每天签到可获得 1 积分，连续签到更容易升级哦</p>
                </div>
                <el-button
                  type="primary"
                  :loading="checkinLoading"
                  :disabled="hasCheckedInToday"
                  @click="handleCheckin"
                >
                  {{ hasCheckedInToday ? '今日已签到' : '点击签到' }}
                </el-button>
              </div>
              <el-config-provider :locale="zhCnLocale">
                <el-calendar
                  v-model="checkinCalendarValue"
                  class="checkin-calendar"
                  :first-day-of-week="1"
                >
                  <template #date-cell="{ data }">
                    <div
                      class="checkin-date-cell"
                      :class="{
                        'is-today': isTodayDay(data.day),
                        'is-checked': isCheckedInDay(data.day),
                        'is-missed': isMissedDay(data.day),
                      }"
                    >
                      <span class="date-number">{{ data.day.split('-')[2] }}</span>
                    </div>
                  </template>
                </el-calendar>
              </el-config-provider>
            </el-card>
          </div>

          <!-- 个人资料 -->
          <div v-show="activeTab === 'profile'" class="tab-panel">
            <el-card shadow="hover" title="个人资料">
              <el-form :model="profileForm" label-width="100px" style="max-width: 480px">
                <el-form-item label="邮箱">
                  <el-input v-model="profileForm.email" placeholder="请输入邮箱（选填）" />
                  <span class="form-tip">邮箱将用于找回密码、接收通知，请确保可用</span>
                </el-form-item>
                <el-form-item label="手机号">
                  <el-input v-model="profileForm.phone" placeholder="选填" />
                </el-form-item>
                <el-form-item label="个性签名">
                  <el-input v-model="profileForm.signature" type="textarea" :rows="2" placeholder="选填" />
                </el-form-item>
                <el-form-item label="学校">
                  <el-input v-model="profileForm.school" placeholder="选填" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" :loading="profileSaving" @click="saveProfile">保存</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </div>

          <!-- 修改密码 -->
          <div v-show="activeTab === 'password'" class="tab-panel">
            <el-card shadow="hover" title="修改密码">
              <el-form :model="passwordForm" :rules="passwordRules" label-width="100px" style="max-width: 400px">
                <el-form-item label="原密码" prop="oldPassword">
                  <el-input v-model="passwordForm.oldPassword" type="password" show-password placeholder="请输入原密码" />
                </el-form-item>
                <el-form-item label="新密码" prop="newPassword">
                  <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="请输入新密码" />
                </el-form-item>
                <el-form-item label="确认新密码" prop="confirmPassword">
                  <el-input v-model="passwordForm.confirmPassword" type="password" show-password placeholder="再次输入新密码" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" :loading="passwordSaving" @click="submitPassword">修改密码</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </div>

          <!-- 我的发布：经验贴 / 资料 / 问题 -->
          <div v-show="activeTab === 'myPublish'" class="tab-panel">
            <el-card shadow="hover">
              <el-tabs v-model="myPublishTab" type="border-card">
                <el-tab-pane label="经验贴" name="experience">
                  <div class="resources-toolbar">
                    <el-button type="primary" @click="$router.push('/experience/publish')">
                      去发布经验
                    </el-button>
                  </div>
                  <el-table
                    v-loading="experiencePostsLoading"
                    :data="myExperiencePosts"
                    stripe
                    style="width: 100%"
                  >
                    <el-table-column prop="title" label="标题" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="status" label="状态" width="90">
                      <template #default="{ row }">
                        <el-tag v-if="row.status === 0" type="warning" size="small">待审核</el-tag>
                        <el-tag v-else-if="row.status === 1" type="success" size="small">已发布</el-tag>
                        <el-tag v-else-if="row.status === 2" type="danger" size="small">未通过</el-tag>
                        <el-tag v-else-if="row.status === 3" type="info" size="small">禁用</el-tag>
                        <span v-else>-</span>
                      </template>
                    </el-table-column>
                    <el-table-column prop="likeCount" label="点赞" width="80" />
                    <el-table-column prop="viewCount" label="浏览" width="80" />
                    <el-table-column prop="createTime" label="发布时间" width="160">
                      <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
                    </el-table-column>
                    <el-table-column label="操作" width="200">
                      <template #default="{ row }">
                        <el-button
                          link
                          type="primary"
                          @click="$router.push(`/experience/${row.id}`)"
                        >
                          查看
                        </el-button>
                        <el-button
                          link
                          type="primary"
                          @click="$router.push(`/experience/${row.id}/edit`)"
                        >
                          编辑
                        </el-button>
                        <el-popconfirm
                          title="确定要删除这条经验贴吗？"
                          confirm-button-text="删除"
                          cancel-button-text="取消"
                          confirm-button-type="danger"
                          @confirm="handleDeleteExperience(row)"
                        >
                          <template #reference>
                            <el-button link type="danger">删除</el-button>
                          </template>
                        </el-popconfirm>
                      </template>
                    </el-table-column>
                  </el-table>
                  <div class="pagination-wrap">
                    <el-pagination
                      v-model:current-page="experiencePostsPageNum"
                      v-model:page-size="experiencePostsPageSize"
                      :total="experiencePostsTotal"
                      :page-sizes="[10, 20, 30]"
                      layout="total, sizes, prev, pager, next"
                      @current-change="fetchMyExperiencePosts"
                      @size-change="fetchMyExperiencePosts"
                    />
                  </div>
                </el-tab-pane>

                <el-tab-pane label="资料" name="resources">
                  <div class="resources-toolbar">
                    <el-select
                      v-model="resourcesAuditStatus"
                      placeholder="审核状态"
                      clearable
                      style="width: 120px"
                      @change="fetchMyResources"
                    >
                      <el-option label="全部" value="" />
                      <el-option label="待审核" :value="0" />
                      <el-option label="已通过" :value="1" />
                      <el-option label="未通过" :value="2" />
                    </el-select>
                    <el-button type="primary" @click="$router.push('/resources')">去上传</el-button>
                  </div>
                  <el-table
                    v-loading="resourcesLoading"
                    :data="myResourcesList"
                    stripe
                    style="width: 100%"
                  >
                    <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
                    <el-table-column prop="auditStatus" label="审核状态" width="100">
                      <template #default="{ row }">
                        <el-tag v-if="row.auditStatus === 0" type="warning" size="small">待审核</el-tag>
                        <el-tag v-else-if="row.auditStatus === 1" type="success" size="small">已通过</el-tag>
                        <el-tag v-else-if="row.auditStatus === 2" type="danger" size="small">未通过</el-tag>
                        <span v-else>-</span>
                      </template>
                    </el-table-column>
                    <el-table-column prop="createTime" label="上传时间" width="160">
                      <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
                    </el-table-column>
                    <el-table-column label="操作" width="220">
                      <template #default="{ row }">
                        <el-button
                          link
                          type="primary"
                          @click="$router.push(`/resource/${row.id}`)"
                        >
                          查看
                        </el-button>
                        <el-button
                          link
                          type="primary"
                          @click="openEditResource(row)"
                        >
                          编辑
                        </el-button>
                        <el-popconfirm
                          title="确定要删除这条资料吗？"
                          confirm-button-text="删除"
                          cancel-button-text="取消"
                          confirm-button-type="danger"
                          @confirm="handleDeleteResource(row)"
                        >
                          <template #reference>
                            <el-button link type="danger">删除</el-button>
                          </template>
                        </el-popconfirm>
                      </template>
                    </el-table-column>
                  </el-table>
                  <div class="pagination-wrap">
                    <el-pagination
                      v-model:current-page="resourcesPageNum"
                      v-model:page-size="resourcesPageSize"
                      :total="resourcesTotal"
                      :page-sizes="[10, 20, 30]"
                      layout="total, sizes, prev, pager, next"
                      @current-change="fetchMyResources"
                      @size-change="fetchMyResources"
                    />
                  </div>
                </el-tab-pane>

                <el-tab-pane label="问题" name="questions">
                  <div class="resources-toolbar">
                    <el-select
                      v-model="myQuestionsStatus"
                      placeholder="状态"
                      clearable
                      style="width: 120px"
                      @change="fetchMyQuestions"
                    >
                      <el-option label="全部" value="" />
                      <el-option label="待解决" :value="1" />
                      <el-option label="已解决" :value="2" />
                    </el-select>
                    <el-button type="primary" @click="$router.push('/qa')">
                      我要提问
                    </el-button>
                  </div>
                  <el-table
                    v-loading="myQuestionsLoading"
                    :data="myQuestions"
                    stripe
                    style="width: 100%"
                  >
                    <el-table-column prop="title" label="标题" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="subject" label="科目" width="120" />
                    <el-table-column prop="examYear" label="年份" width="80" />
                    <el-table-column prop="status" label="状态" width="80">
                      <template #default="{ row }">
                        <el-tag v-if="row.status === 2" type="success" size="small">已解决</el-tag>
                        <el-tag v-else type="info" size="small">待解答</el-tag>
                      </template>
                    </el-table-column>
                    <el-table-column prop="createTime" label="提问时间" width="160">
                      <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
                    </el-table-column>
                    <el-table-column label="操作" width="240">
                      <template #default="{ row }">
                        <el-button link type="primary" @click="$router.push(`/qa/${row.id}`)">
                          查看
                        </el-button>
                        <el-button link type="primary" @click="openEditQuestion(row)">
                          编辑
                        </el-button>
                        <el-popconfirm
                          title="确定要删除这个问题吗？"
                          confirm-button-text="删除"
                          cancel-button-text="取消"
                          confirm-button-type="danger"
                          @confirm="handleDeleteQuestion(row)"
                        >
                          <template #reference>
                            <el-button link type="danger">删除</el-button>
                          </template>
                        </el-popconfirm>
                      </template>
                    </el-table-column>
                  </el-table>
                  <div class="pagination-wrap">
                    <el-pagination
                      v-model:current-page="myQuestionsPageNum"
                      v-model:page-size="myQuestionsPageSize"
                      :total="myQuestionsTotal"
                      :page-sizes="[10, 20, 30]"
                      layout="total, sizes, prev, pager, next"
                      @current-change="fetchMyQuestions"
                      @size-change="fetchMyQuestions"
                    />
                  </div>
                </el-tab-pane>
              </el-tabs>

              <!-- 编辑资料对话框 -->
              <el-dialog v-model="editResourceVisible" title="编辑资料" width="520px">
                <el-form :model="editResourceForm" label-width="80px">
                  <el-form-item label="标题">
                    <el-input v-model="editResourceForm.title" placeholder="请输入资料标题" />
                  </el-form-item>
                  <el-form-item label="描述">
                    <el-input
                      v-model="editResourceForm.description"
                      type="textarea"
                      :rows="3"
                      placeholder="选填"
                    />
                  </el-form-item>
                  <el-form-item label="分类">
                    <el-input v-model="editResourceForm.category" placeholder="选填" />
                  </el-form-item>
                  <el-form-item label="科目">
                    <el-input v-model="editResourceForm.subject" placeholder="选填" />
                  </el-form-item>
                  <el-form-item label="所需积分">
                    <el-input-number
                      v-model="editResourceForm.pointsRequired"
                      :min="0"
                      :max="9999"
                    />
                  </el-form-item>
                </el-form>
                <template #footer>
                  <el-button @click="editResourceVisible = false">取 消</el-button>
                  <el-button type="primary" @click="submitEditResource">保 存</el-button>
                </template>
              </el-dialog>

              <!-- 编辑问题对话框 -->
              <el-dialog v-model="editQuestionVisible" title="编辑问题" width="520px">
                <el-form :model="editQuestionForm" label-width="80px">
                  <el-form-item label="标题">
                    <el-input v-model="editQuestionForm.title" placeholder="请输入标题" />
                  </el-form-item>
                  <el-form-item label="问题描述">
                    <el-input
                      v-model="editQuestionForm.content"
                      type="textarea"
                      :rows="4"
                      placeholder="详细说明你的问题"
                    />
                  </el-form-item>
                  <el-form-item label="科目">
                    <el-input v-model="editQuestionForm.subject" placeholder="如 408 / 英语一" />
                  </el-form-item>
                  <el-form-item label="考试年份">
                    <el-input-number v-model="editQuestionForm.examYear" :min="2000" :max="2100" />
                  </el-form-item>
                  <el-form-item label="目标院校">
                    <el-input v-model="editQuestionForm.targetSchool" placeholder="选填" />
                  </el-form-item>
                  <el-form-item label="目标专业">
                    <el-input v-model="editQuestionForm.targetMajor" placeholder="选填" />
                  </el-form-item>
                </el-form>
                <template #footer>
                  <el-button @click="editQuestionVisible = false">取 消</el-button>
                  <el-button type="primary" @click="submitEditQuestion">保 存</el-button>
                </template>
              </el-dialog>
            </el-card>
          </div>

          <!-- 我的积分 -->
          <div v-show="activeTab === 'points'" class="tab-panel">
            <el-card shadow="hover" title="我的积分">
              <p class="section-subtitle">
                当前积分：
                <strong>{{ userStore.userInfo?.points ?? 0 }}</strong>
              </p>
              <div class="points-recharge">
                <span class="points-recharge-label">积分充值：</span>
                <el-input-number
                  v-model="rechargeAmount"
                  :min="1"
                  :max="100000"
                  :step="10"
                  placeholder="请输入积分数量"
                  controls-position="right"
                  style="width: 200px"
                />
                <el-button
                  type="primary"
                  :loading="rechargeLoading"
                  :disabled="!rechargeAmount || rechargeAmount <= 0"
                  @click="handleRecharge"
                >
                  网页支付
                </el-button>

              </div>
              <el-table
                v-loading="pointsLoading"
                :data="pointsRecords"
                stripe
                style="width: 100%"
              >
                <el-table-column prop="createTime" label="时间" width="180">
                  <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
                </el-table-column>
                <el-table-column prop="points" label="变动" width="100">
                  <template #default="{ row }">
                    <span :style="{ color: row.points >= 0 ? '#16a34a' : '#dc2626' }">
                      {{ row.points >= 0 ? '+' : '' }}{{ row.points }}
                    </span>
                  </template>
                </el-table-column>
                <el-table-column prop="type" label="类型" width="140">
                  <template #default="{ row }">
                    <span>{{ formatPointsType(row.type) }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="description" label="说明" min-width="220" show-overflow-tooltip />
              </el-table>
              <div class="pagination-wrap">
                <el-pagination
                  v-model:current-page="pointsPageNum"
                  v-model:page-size="pointsPageSize"
                  :total="pointsTotal"
                  :page-sizes="[10, 20, 30]"
                  layout="total, sizes, prev, pager, next"
                  @current-change="fetchPointsRecords"
                  @size-change="fetchPointsRecords"
                />
              </div>
            </el-card>

          </div>

          <!-- 消息通知 -->
          <div v-show="activeTab === 'notifications'" class="tab-panel">
            <el-card shadow="hover" title="消息通知">
              <div class="notifications-toolbar">
                <span>未读：{{ unreadCount }}</span>
                <el-button
                  size="small"
                  type="primary"
                  link
                  :disabled="unreadCount === 0"
                  @click="markAllAsRead"
                >
                  全部标记为已读
                </el-button>
              </div>
              <el-table
                v-loading="notificationsLoading"
                :data="notifications"
                stripe
                style="width: 100%"
                @row-click="handleNotificationRowClick"
              >
                <el-table-column prop="type" label="类型" width="120">
                  <template #default="{ row }">
                    <span>{{ formatNotificationType(row.type) }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span v-if="!row.isRead" class="dot-unread" />
                    <span>{{ row.title || '系统通知' }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="content" label="内容" min-width="280" show-overflow-tooltip />
                <el-table-column prop="createTime" label="时间" width="180">
                  <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
                </el-table-column>
                <el-table-column label="操作" width="120">
                  <template #default="{ row }">
                    <el-button
                      link
                      type="primary"
                      :disabled="!hasNotificationTarget(row)"
                      @click.stop="openNotificationTarget(row)"
                    >
                      查看
                    </el-button>
                    <span class="text-muted op-sep">|</span>
                    <el-button
                      v-if="!row.isRead"
                      link
                      type="success"
                      @click.stop="markNotificationRowAsRead(row)"
                    >
                      标记已读
                    </el-button>
                    <span v-else class="text-muted">已读</span>
                  </template>
                </el-table-column>
              </el-table>
              <div class="pagination-wrap">
                <el-pagination
                  v-model:current-page="notificationsPageNum"
                  v-model:page-size="notificationsPageSize"
                  :total="notificationsTotal"
                  :page-sizes="[10, 20, 30]"
                  layout="total, sizes, prev, pager, next"
                  @current-change="fetchNotificationsList"
                  @size-change="fetchNotificationsList"
                />
              </div>
            </el-card>
          </div>

          <!-- 我关注的人 -->
          <div v-show="activeTab === 'following'" class="tab-panel">
            <el-card shadow="hover" title="我关注的人">
              <div v-loading="followingLoading" class="user-list">
                <div v-for="u in followingList" :key="u.id" class="user-list-item" @click="$router.push(`/user/${u.id}`)">
                  <el-avatar :size="40" :src="resolveAvatarUrl(u.avatar)">
                    {{ (u.username || '?').charAt(0).toUpperCase() }}
                  </el-avatar>
                  <span class="user-name">{{ u.username || '未知' }}</span>
                </div>
                <el-empty v-if="!followingLoading && followingList.length === 0" description="暂无关注" :image-size="60" />
                <div class="pagination-wrap">
                  <el-pagination
                    v-model:current-page="followingPageNum"
                    v-model:page-size="followingPageSize"
                    :total="followingTotal"
                    :page-sizes="[10, 20]"
                    layout="total, prev, pager, next"
                    small
                    @current-change="fetchMyFollowing"
                    @size-change="fetchMyFollowing"
                  />
                </div>
              </div>
            </el-card>
          </div>

          <!-- 我的收藏 -->
          <div v-show="activeTab === 'favorites'" class="tab-panel">
            <el-card shadow="hover" title="我的收藏">
              <p class="section-subtitle">收藏的院校</p>
              <el-table
                v-loading="favSchoolsLoading"
                :data="favSchools"
                stripe
                style="width: 100%"
              >
                <el-table-column prop="name" label="院校名称" min-width="220" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ row.name || row.schoolName || '未知院校' }}
                  </template>
                </el-table-column>
                <el-table-column prop="province" label="省份" width="100" />
                <el-table-column prop="city" label="城市" width="100" />
                <el-table-column prop="type" label="类型" width="120" />
                <el-table-column prop="level" label="层次" width="100" />
                <el-table-column prop="viewCount" label="浏览量" width="90" />
                <el-table-column label="操作" width="100">
                  <template #default="{ row }">
                    <el-button type="primary" link @click="$router.push(`/schools/${row.id}`)">
                      查看
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              <div class="pagination-wrap">
                <el-pagination
                  v-model:current-page="favSchoolsPageNum"
                  v-model:page-size="favSchoolsPageSize"
                  :total="favSchoolsTotal"
                  :page-sizes="[10, 20]"
                  layout="total, prev, pager, next"
                  small
                  @current-change="fetchFavSchools"
                  @size-change="fetchFavSchools"
                />
              </div>

              <el-divider />

              <p class="section-subtitle">收藏的资料</p>
              <el-table
                v-loading="favResourcesLoading"
                :data="favResources"
                stripe
                style="width: 100%"
              >
                <el-table-column prop="title" label="标题" min-width="220" show-overflow-tooltip />
                <el-table-column prop="category" label="分类" width="120" />
                <el-table-column prop="subject" label="科目" width="120" />
                <el-table-column label="操作" width="100">
                  <template #default="{ row }">
                    <el-button type="primary" link @click="$router.push(`/resource/${row.id}`)">
                      查看
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              <div class="pagination-wrap">
                <el-pagination
                  v-model:current-page="favResourcesPageNum"
                  v-model:page-size="favResourcesPageSize"
                  :total="favResourcesTotal"
                  :page-sizes="[10, 20]"
                  layout="total, prev, pager, next"
                  small
                  @current-change="fetchFavResources"
                  @size-change="fetchFavResources"
                />
              </div>

              <el-divider />

              <p class="section-subtitle">收藏的经验贴</p>
              <el-table
                v-loading="favExperiencesLoading"
                :data="favExperiences"
                stripe
                style="width: 100%"
              >
                <el-table-column prop="title" label="标题" min-width="260" show-overflow-tooltip />
                <el-table-column prop="authorName" label="作者" width="140" />
                <el-table-column prop="likeCount" label="点赞" width="80" />
                <el-table-column prop="viewCount" label="浏览" width="80" />
                <el-table-column label="操作" width="100">
                  <template #default="{ row }">
                    <el-button type="primary" link @click="$router.push(`/experience/${row.id}`)">
                      查看
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              <div class="pagination-wrap">
                <el-pagination
                  v-model:current-page="favExperiencesPageNum"
                  v-model:page-size="favExperiencesPageSize"
                  :total="favExperiencesTotal"
                  :page-sizes="[10, 20]"
                  layout="total, prev, pager, next"
                  small
                  @current-change="fetchFavExperiences"
                  @size-change="fetchFavExperiences"
                />
              </div>
            </el-card>
          </div>

          <!-- 我的下载 -->
          <div v-show="activeTab === 'downloads'" class="tab-panel">
            <el-card shadow="hover" title="我的下载">
              <p class="section-subtitle">我下载过的资料</p>
              <el-table
                v-loading="downloadedResourcesLoading"
                :data="downloadedResources"
                stripe
                style="width: 100%"
              >
                <el-table-column prop="title" label="标题" min-width="220" show-overflow-tooltip />
                <el-table-column prop="category" label="分类" width="120" />
                <el-table-column prop="subject" label="科目" width="120" />
                <el-table-column prop="createTime" label="发布时间" width="160">
                  <template #default="{ row }">
                    {{ formatTime(row.createTime) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="100">
                  <template #default="{ row }">
                    <el-button type="primary" link @click="$router.push(`/resource/${row.id}`)">
                      查看
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              <div class="pagination-wrap">
                <el-pagination
                  v-model:current-page="downloadedResourcesPageNum"
                  v-model:page-size="downloadedResourcesPageSize"
                  :total="downloadedResourcesTotal"
                  :page-sizes="[10, 20]"
                  layout="total, prev, pager, next"
                  small
                  @current-change="fetchDownloadedResources"
                  @size-change="fetchDownloadedResources"
                />
              </div>
            </el-card>
          </div>

          <!-- 我的点赞 -->
          <div v-show="activeTab === 'likes'" class="tab-panel">
            <el-card shadow="hover" title="我的点赞">
              <p class="section-subtitle">点赞的资料</p>
              <el-table
                v-loading="likeResourcesLoading"
                :data="likeResources"
                stripe
                style="width: 100%"
              >
                <el-table-column prop="title" label="标题" min-width="220" show-overflow-tooltip />
                <el-table-column prop="category" label="分类" width="120" />
                <el-table-column prop="subject" label="科目" width="120" />
                <el-table-column label="操作" width="100">
                  <template #default="{ row }">
                    <el-button type="primary" link @click="$router.push(`/resource/${row.id}`)">
                      查看
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              <div class="pagination-wrap">
                <el-pagination
                  v-model:current-page="likeResourcesPageNum"
                  v-model:page-size="likeResourcesPageSize"
                  :total="likeResourcesTotal"
                  :page-sizes="[10, 20]"
                  layout="total, prev, pager, next"
                  small
                  @current-change="fetchLikeResources"
                  @size-change="fetchLikeResources"
                />
              </div>

              <el-divider />

              <p class="section-subtitle">点赞的经验贴</p>
              <el-table
                v-loading="likeExperiencesLoading"
                :data="likeExperiences"
                stripe
                style="width: 100%"
              >
                <el-table-column prop="title" label="标题" min-width="260" show-overflow-tooltip />
                <el-table-column prop="authorName" label="作者" width="140" />
                <el-table-column prop="likeCount" label="点赞" width="80" />
                <el-table-column prop="viewCount" label="浏览" width="80" />
                <el-table-column label="操作" width="100">
                  <template #default="{ row }">
                    <el-button type="primary" link @click="$router.push(`/experience/${row.id}`)">
                      查看
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              <div class="pagination-wrap">
                <el-pagination
                  v-model:current-page="likeExperiencesPageNum"
                  v-model:page-size="likeExperiencesPageSize"
                  :total="likeExperiencesTotal"
                  :page-sizes="[10, 20]"
                  layout="total, prev, pager, next"
                  small
                  @current-change="fetchLikeExperiences"
                  @size-change="fetchLikeExperiences"
                />
              </div>
            </el-card>
          </div>

          <!-- 我的粉丝 -->
          <div v-show="activeTab === 'followers'" class="tab-panel">
            <el-card shadow="hover" title="我的粉丝">
              <div v-loading="followersLoading" class="user-list">
                <div v-for="u in followersList" :key="u.id" class="user-list-item" @click="$router.push(`/user/${u.id}`)">
                  <el-avatar :size="40" :src="resolveAvatarUrl(u.avatar)">
                    {{ (u.username || '?').charAt(0).toUpperCase() }}
                  </el-avatar>
                  <span class="user-name">{{ u.username || '未知' }}</span>
                </div>
                <el-empty v-if="!followersLoading && followersList.length === 0" description="暂无粉丝" :image-size="60" />
                <div class="pagination-wrap">
                  <el-pagination
                    v-model:current-page="followersPageNum"
                    v-model:page-size="followersPageSize"
                    :total="followersTotal"
                    :page-sizes="[10, 20]"
                    layout="total, prev, pager, next"
                    small
                    @current-change="fetchMyFollowers"
                    @size-change="fetchMyFollowers"
                  />
                </div>
              </div>
            </el-card>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import type { FormRules } from 'element-plus';
import { ArrowLeft } from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/user';
import {
  fetchPointsRecords as apiFetchPointsRecords,
  fetchNotifications,
  fetchUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
  fetchCheckinStatus,
  doCheckin,
  rechargePoints,
  parseAccountPageData,
  type PointsRecordVO,
  type NotificationVO,
} from '@/api/account';
import request from '@/utils/request';
import type { QaQuestionVO } from '@/api/qa';
import { deleteQuestion, updateQuestion } from '@/api/qa';
import { deleteExperiencePost } from '@/api/experience';

const route = useRoute();
const userStore = useUserStore();
const activeTab = ref((route.query.tab as string) || 'overview');
const myPublishTab = ref<'experience' | 'resources' | 'questions'>('experience');
const zhCnLocale = zhCn;
const profileSaving = ref(false);
const passwordSaving = ref(false);
const resourcesLoading = ref(false);
const myResourcesList = ref<MyResourceItem[]>([]);
const resourcesTotal = ref(0);
const resourcesPageNum = ref(1);
const resourcesPageSize = ref(10);
const resourcesAuditStatus = ref<number | ''>('');
const experiencePostsLoading = ref(false);
const myExperiencePosts = ref<MyExperiencePost[]>([]);
const experiencePostsTotal = ref(0);
const experiencePostsPageNum = ref(1);
const experiencePostsPageSize = ref(10);
const followingLoading = ref(false);
const followersLoading = ref(false);
const followingList = ref<UserSimpleVO[]>([]);
const followersList = ref<UserSimpleVO[]>([]);
const followingTotal = ref(0);
const followersTotal = ref(0);
const followingPageNum = ref(1);
const followingPageSize = ref(10);
const followersPageNum = ref(1);
const followersPageSize = ref(10);

// 我的收藏 / 点赞
const favResourcesLoading = ref(false);
const favResources = ref<MyResourceItem[]>([]);
const favResourcesTotal = ref(0);
const favResourcesPageNum = ref(1);
const favResourcesPageSize = ref(10);

const favSchoolsLoading = ref(false);
const favSchools = ref<MySchoolItem[]>([]);
const favSchoolsTotal = ref(0);
const favSchoolsPageNum = ref(1);
const favSchoolsPageSize = ref(10);

// 我的下载
const downloadedResourcesLoading = ref(false);
const downloadedResources = ref<MyResourceItem[]>([]);
const downloadedResourcesTotal = ref(0);
const downloadedResourcesPageNum = ref(1);
const downloadedResourcesPageSize = ref(10);

const likeResourcesLoading = ref(false);
const likeResources = ref<MyResourceItem[]>([]);
const likeResourcesTotal = ref(0);
const likeResourcesPageNum = ref(1);
const likeResourcesPageSize = ref(10);

const favExperiencesLoading = ref(false);
const favExperiences = ref<MyExperiencePost[]>([]);
const favExperiencesTotal = ref(0);
const favExperiencesPageNum = ref(1);
const favExperiencesPageSize = ref(10);

const likeExperiencesLoading = ref(false);
const likeExperiences = ref<MyExperiencePost[]>([]);
const likeExperiencesTotal = ref(0);
const likeExperiencesPageNum = ref(1);
const likeExperiencesPageSize = ref(10);

// 我提的问题
const myQuestionsLoading = ref(false);
const myQuestions = ref<QaQuestionVO[]>([]);
const myQuestionsTotal = ref(0);
const myQuestionsPageNum = ref(1);
const myQuestionsPageSize = ref(10);
const myQuestionsStatus = ref<number | ''>('');

// 积分明细
const pointsLoading = ref(false);
const pointsRecords = ref<PointsRecordVO[]>([]);
const pointsTotal = ref(0);
const pointsPageNum = ref(1);
const pointsPageSize = ref(10);
const rechargeAmount = ref<number | null>(null);
const rechargeLoading = ref(false);


// 消息通知
const notificationsLoading = ref(false);
const notifications = ref<NotificationVO[]>([]);
const notificationsTotal = ref(0);
const notificationsPageNum = ref(1);
const notificationsPageSize = ref(10);
const unreadCount = ref(0);

// 每日签到
const hasCheckedInToday = ref(false);
const checkinLoading = ref(false);
const checkinCalendarValue = ref(new Date());
const checkinDates = ref<string[]>([]);

interface UserSimpleVO {
  id: number;
  username?: string;
  avatar?: string | null;
  [key: string]: unknown;
}

interface MyResourceItem {
  id: number;
  title: string;
  auditStatus?: number;
  createTime?: string;
  [key: string]: unknown;
}

interface MySchoolItem {
  id: number;
  name?: string;
  schoolName?: string;
  province?: string;
  city?: string;
  type?: string;
  level?: string;
  viewCount?: number;
  [key: string]: unknown;
}

interface MyExperiencePost {
  id: number;
  title: string;
  likeCount?: number;
  viewCount?: number;
  createTime?: string;
  /** 0 待审核 1 已发布 2 未通过 3 禁用 */
  status?: number;
  [key: string]: unknown;
}

// 编辑资料
const editResourceVisible = ref(false);
const editingResource = ref<MyResourceItem | null>(null);
const editResourceForm = reactive<{
  title: string;
  description: string;
  category: string;
  subject: string;
  pointsRequired: number;
}>({
  title: '',
  description: '',
  category: '',
  subject: '',
  pointsRequired: 0,
});

// 编辑问题
const editQuestionVisible = ref(false);
const editingQuestion = ref<QaQuestionVO | null>(null);
const editQuestionForm = reactive<{
  title: string;
  content: string;
  subject?: string;
  examYear?: number;
  targetSchool?: string;
  targetMajor?: string;
}>({
  title: '',
  content: '',
  subject: '',
  examYear: undefined,
  targetSchool: '',
  targetMajor: '',
});

const profileForm = reactive({
  email: '',
  phone: '',
  signature: '',
  school: '',
});

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
});

const passwordRules: FormRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [{ required: true, message: '请输入新密码', trigger: 'blur' }, { min: 6, message: '至少 6 位', trigger: 'blur' }],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (_rule, value, cb) => (value === passwordForm.newPassword ? cb() : cb(new Error('两次输入不一致'))),
      trigger: 'blur',
    },
  ],
};

function getLevelClass(level?: number | null) {
  const lv = level ?? 1;
  if (lv >= 10) return 'level-10';
  if (lv >= 8) return 'level-8';
  if (lv >= 6) return 'level-6';
  if (lv >= 4) return 'level-4';
  if (lv >= 2) return 'level-2';
  return 'level-1';
}

const avatarUrl = ref('');
function resolveAvatarUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
  const origin = base.replace(/\/api\/?$/, '');
  return url.startsWith('/') ? `${origin}${url}` : `${origin}/${url}`;
}
function syncAvatar() {
  avatarUrl.value = resolveAvatarUrl(userStore.userInfo?.avatar);
}
watch(() => userStore.userInfo?.avatar, syncAvatar, { immediate: true });

function beforeAvatarUpload(file: File) {
  const isImage = file.type.startsWith('image/');
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isImage) {
    ElMessage.error('只能上传图片');
    return false;
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不超过 2MB');
    return false;
  }
  return true; // 校验通过，由 http-request 自定义上传
}

async function handleAvatarUpload({ file }: { file: File }) {
  try {
    const url = await userStore.uploadAvatar(file);
    avatarUrl.value = resolveAvatarUrl(url);
    ElMessage.success('头像已更新');
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '上传失败');
  }
}

function fillProfileForm() {
  const u = userStore.userInfo;
  if (!u) return;
  profileForm.email = u.email ?? '';
  profileForm.phone = u.phone ?? '';
  profileForm.signature = u.signature ?? '';
  profileForm.school = u.school ?? '';
}

async function saveProfile() {
  profileSaving.value = true;
  try {
    await userStore.updateProfile({
      email: profileForm.email || undefined,
      phone: profileForm.phone || undefined,
      signature: profileForm.signature || undefined,
      school: profileForm.school || undefined,
    });
    ElMessage.success('保存成功');
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '保存失败');
  } finally {
    profileSaving.value = false;
  }
}

function submitPassword() {
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    ElMessage.error('两次输入的新密码不一致');
    return;
  }
  passwordSaving.value = true;
  userStore
    .updatePassword(passwordForm.oldPassword, passwordForm.newPassword)
    .then(() => {
      ElMessage.success('密码已修改，请重新登录');
      passwordForm.oldPassword = '';
      passwordForm.newPassword = '';
      passwordForm.confirmPassword = '';
      userStore.logout();
      window.location.href = '/login';
    })
    .catch((e) => {
      ElMessage.error(e instanceof Error ? e.message : '修改失败');
    })
    .finally(() => {
      passwordSaving.value = false;
    });
}

const formatTime = (time?: string) => {
  if (!time) return '-';
  try {
    return new Date(time).toLocaleString('zh-CN');
  } catch {
    return time;
  }
};

function normalizeDayString(day: string | Date): string {
  if (day instanceof Date) {
    const y = day.getFullYear();
    const m = `${day.getMonth() + 1}`.padStart(2, '0');
    const d = `${day.getDate()}`.padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) return day;
  const t = Date.parse(day);
  if (Number.isNaN(t)) return '';
  return normalizeDayString(new Date(t));
}

function isTodayDay(day: string) {
  const normalized = normalizeDayString(day);
  if (!normalized) return false;
  const today = normalizeDayString(new Date());
  return normalized === today;
}

function isCheckedInDay(day: string) {
  const normalized = normalizeDayString(day);
  if (!normalized) return false;
  return checkinDates.value.includes(normalized);
}

function isMissedDay(day: string) {
  const normalized = normalizeDayString(day);
  if (!normalized) return false;
  const today = normalizeDayString(new Date());
  if (normalized >= today) return false; // 只标记今天之前的
  return !isCheckedInDay(normalized);
}

async function fetchMyResources() {
  resourcesLoading.value = true;
  try {
    // 使用后端提供的“我的资料”接口，只返回当前用户上传的资料
    const res = await request.get<{ records?: MyResourceItem[]; list?: MyResourceItem[]; total?: number }>(
      '/user/resources',
      {
        params: {
          pageNum: resourcesPageNum.value,
          pageSize: resourcesPageSize.value,
          audit_status: resourcesAuditStatus.value === '' ? undefined : resourcesAuditStatus.value,
        },
      }
    );
    const raw = res as Record<string, unknown>;
    const list = (raw.records ?? raw.list ?? raw.content ?? []) as MyResourceItem[];
    const total = Number(raw.total ?? raw.totalElements ?? 0);
    myResourcesList.value = Array.isArray(list) ? list : [];
    resourcesTotal.value = total;
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '获取列表失败');
  } finally {
    resourcesLoading.value = false;
  }
}

function openEditResource(row: MyResourceItem) {
  editingResource.value = row;
  editResourceForm.title = row.title || '';
  editResourceForm.description = (row as { description?: string }).description ?? '';
  editResourceForm.category = (row as { category?: string }).category ?? '';
  editResourceForm.subject = (row as { subject?: string }).subject ?? '';
  editResourceForm.pointsRequired = Number((row as { pointsRequired?: number }).pointsRequired ?? 0);
  editResourceVisible.value = true;
}

async function submitEditResource() {
  if (!editingResource.value) return;
  try {
    const id = editingResource.value.id;
    await request.put(`/resource/${id}`, {
      title: editResourceForm.title,
      description: editResourceForm.description || undefined,
      category: editResourceForm.category || undefined,
      subject: editResourceForm.subject || undefined,
      pointsRequired: editResourceForm.pointsRequired,
    });
    ElMessage.success('资料已更新');
    editResourceVisible.value = false;
    await fetchMyResources();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '更新资料失败');
  }
}

async function handleDeleteResource(row: MyResourceItem) {
  try {
    await request.delete(`/resource/${row.id}`);
    ElMessage.success('资料已删除');
    await fetchMyResources();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '删除资料失败');
  }
}

function parsePage<T>(res: unknown): { list: T[]; total: number } {
  if (Array.isArray(res)) return { list: res as T[], total: res.length };
  const raw = (res as Record<string, unknown>) ?? {};
  // 兼容 Result<PageResult<T>> 和直接 PageResult<T> 两种结构
  const data = (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
    ? (raw.data as Record<string, unknown>)
    : raw) as Record<string, unknown>;
  const list = (data.records ?? data.list ?? data.content ?? []) as T[];
  const total = Number(data.total ?? data.totalElements ?? 0);
  return { list: Array.isArray(list) ? list : [], total };
}

async function fetchFavResources() {
  favResourcesLoading.value = true;
  try {
    const res = await request.get<unknown>('/user/collections/resources', {
      params: { pageNum: favResourcesPageNum.value, pageSize: favResourcesPageSize.value },
    });
    const { list, total } = parsePage<MyResourceItem>(res);
    favResources.value = list;
    favResourcesTotal.value = total;
  } catch (e) {
    favResources.value = [];
    favResourcesTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取收藏的资料失败');
  } finally {
    favResourcesLoading.value = false;
  }
}

async function fetchFavSchools() {
  favSchoolsLoading.value = true;
  try {
    console.log('[Me] 调用 /user/collections/schools，pageNum=%d, pageSize=%d',
      favSchoolsPageNum.value,
      favSchoolsPageSize.value
    );
    const res = await request.get<unknown>('/user/collections/schools', {
      params: { pageNum: favSchoolsPageNum.value, pageSize: favSchoolsPageSize.value },
    });
    const { list, total } = parsePage<MySchoolItem>(res);
    console.log('[Me] /user/collections/schools 返回条数 =', list.length, 'total =', total, '原始响应 =', res);
    favSchools.value = list;
    favSchoolsTotal.value = total;
  } catch (e) {
    favSchools.value = [];
    favSchoolsTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取收藏的院校失败');
  } finally {
    favSchoolsLoading.value = false;
  }
}

async function fetchDownloadedResources() {
  downloadedResourcesLoading.value = true;
  try {
    const res = await request.get<unknown>('/user/downloads/resources', {
      params: {
        pageNum: downloadedResourcesPageNum.value,
        pageSize: downloadedResourcesPageSize.value,
      },
    });
    const { list, total } = parsePage<MyResourceItem>(res);
    downloadedResources.value = list;
    downloadedResourcesTotal.value = total;
  } catch (e) {
    downloadedResources.value = [];
    downloadedResourcesTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取下载记录失败');
  } finally {
    downloadedResourcesLoading.value = false;
  }
}

async function fetchPointsRecords() {
  pointsLoading.value = true;
  try {
    const res = await apiFetchPointsRecords({
      pageNum: pointsPageNum.value,
      pageSize: pointsPageSize.value,
    });
    const parsed = parseAccountPageData<PointsRecordVO>(res, {
      pageNum: pointsPageNum.value,
      pageSize: pointsPageSize.value,
    });
    pointsRecords.value = parsed.list;
    pointsTotal.value = parsed.total;
    pointsPageNum.value = parsed.current;
    pointsPageSize.value = parsed.size;
  } catch (e) {
    pointsRecords.value = [];
    pointsTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取积分明细失败');
  } finally {
    pointsLoading.value = false;
  }
}

async function handleRecharge() {
  if (!userStore.isLogin) {
    ElMessage.warning('请先登录后再充值积分');
    return;
  }
  const amount = rechargeAmount.value ?? 0;
  if (!amount || amount <= 0) {
    ElMessage.warning('请输入要充值的积分数量');
    return;
  }
  rechargeLoading.value = true;
  try {
    // 推荐：仍走 POST JSON 接口（会自动携带 Authorization），拿到 form 后以“原始 HTML”方式在新窗口中写入并提交
    const res = await rechargePoints(amount);
    let formHtml = '';

    // request 封装已经将 Result<T> 解包为 data，这里兼容几种返回形态：
    // 1) 字符串：直接是完整的表单 HTML
    // 2) 对象：{ form: '<form...>' } 或 { html: '...' }
    if (typeof res === 'string') {
      formHtml = res;
    } else if (res && typeof res === 'object') {
      const raw = res as { form?: string; html?: string };
      formHtml = raw.form ?? raw.html ?? '';
    }

    if (!formHtml) {
      ElMessage.error('充值表单内容为空，请检查后端返回的 form HTML');
      return;
    }

    // 关键点：不要自己拼网关 URL，而是让浏览器直接加载这段 HTML（其中包含完整的 <form> 和自动提交脚本）
    const win = window.open('about:blank', '_blank');
    if (!win) {
      ElMessage.error('浏览器拦截了弹出窗口，请允许后重试');
      return;
    }
    win.document.open();
    win.document.write(formHtml);
    win.document.close();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '发起充值失败');
  } finally {
    rechargeLoading.value = false;
  }
}



async function handleDeleteExperience(row: MyExperiencePost) {
  try {
    await deleteExperiencePost(row.id);
    ElMessage.success('已删除经验贴');
    fetchMyExperiencePosts();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '删除失败');
  }
}

async function loadCheckinStatus() {
  try {
    const status = await fetchCheckinStatus();
    hasCheckedInToday.value = Boolean(status);
  } catch {
    hasCheckedInToday.value = false;
  }

  try {
    // 拉取最近一段时间的积分记录，筛选出签到记录用于渲染日历
    const res = await apiFetchPointsRecords({
      pageNum: 1,
      pageSize: 90,
    });
    const parsed = parseAccountPageData<PointsRecordVO>(res, {
      pageNum: 1,
      pageSize: 90,
    });
    const days: string[] = [];
    parsed.list.forEach((item) => {
      if (item.type === 1 && item.createTime) {
        const day = normalizeDayString(item.createTime);
        if (day && !days.includes(day)) {
          days.push(day);
        }
      }
    });
    checkinDates.value = days;
  } catch {
    checkinDates.value = [];
  }
}

async function handleCheckin() {
  if (hasCheckedInToday.value) return;
  checkinLoading.value = true;
  try {
    await doCheckin();
    ElMessage.success('签到成功，已获得 1 积分');
    hasCheckedInToday.value = true;
    // 刷新用户信息和签到日历
    await userStore.getUserInfo();
    await loadCheckinStatus();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '签到失败');
  } finally {
    checkinLoading.value = false;
  }
}

async function fetchNotificationsList() {
  notificationsLoading.value = true;
  try {
    const res = await fetchNotifications({
      pageNum: notificationsPageNum.value,
      pageSize: notificationsPageSize.value,
    });
    const parsed = parseAccountPageData<NotificationVO>(res, {
      pageNum: notificationsPageNum.value,
      pageSize: notificationsPageSize.value,
    });
    notifications.value = parsed.list;
    notificationsTotal.value = parsed.total;
    notificationsPageNum.value = parsed.current;
    notificationsPageSize.value = parsed.size;
  } catch (e) {
    notifications.value = [];
    notificationsTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取通知失败');
  } finally {
    notificationsLoading.value = false;
  }
}

async function fetchUnreadCount() {
  try {
    const res = await fetchUnreadNotificationCount();
    // request 封装会直接返回 data，这里认为就是数字
    unreadCount.value = typeof res === 'number' ? res : 0;
  } catch {
    unreadCount.value = 0;
  }
}

async function markAllAsRead() {
  try {
    await markAllNotificationsRead();
    unreadCount.value = 0;
    notifications.value.forEach((n) => {
      n.isRead = 1;
    });
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败');
  }
}

function formatPointsType(type?: number) {
  if (type === 8) return '发布问题悬赏';
  if (type === 9) return '回答被采纳奖励';
  return '其它';
}

function formatNotificationType(type?: number) {
  if (type === 1) return '系统通知';
  if (type === 2) return '评论 / 回复';
  if (type === 3) return '互动';
  if (type === 5) return '审核 / 处理结果';
  return '其它';
}

type NotificationData = {
  resourceId?: number;
  postId?: number;
  questionId?: number;
  userId?: number;
  [key: string]: unknown;
};

function parseNotificationData(row: NotificationVO): NotificationData | null {
  if (!row.data) return null;
  try {
    return JSON.parse(row.data) as NotificationData;
  } catch {
    return null;
  }
}

function hasNotificationTarget(row: NotificationVO) {
  const data = parseNotificationData(row);
  if (!data) return false;
  return Boolean(data.resourceId || data.postId || data.questionId || data.userId);
}

async function markNotificationRowAsRead(row: NotificationVO) {
  if (row.isRead) return;
  try {
    await markNotificationRead(row.id);
    row.isRead = 1;
    if (unreadCount.value > 0) {
      unreadCount.value -= 1;
    }
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '标记已读失败');
  }
}

function openNotificationTarget(row: NotificationVO) {
  const data = parseNotificationData(row);
  if (!data) return;
  let path: string | null = null;

  if (typeof data.resourceId === 'number') {
    path = `/resource/${data.resourceId}`;
  } else if (typeof data.postId === 'number') {
    path = `/experience/${data.postId}`;
  } else if (typeof data.questionId === 'number') {
    path = `/qa/${data.questionId}`;
  } else if (typeof data.userId === 'number') {
    path = `/user/${data.userId}`;
  }

  if (path) {
    window.location.href = path;
  }
}

async function handleNotificationRowClick(row: NotificationVO) {
  if (!row.isRead) {
    await markNotificationRowAsRead(row);
  }
}

async function fetchLikeResources() {
  likeResourcesLoading.value = true;
  try {
    const res = await request.get<unknown>('/user/likes/resources', {
      params: { pageNum: likeResourcesPageNum.value, pageSize: likeResourcesPageSize.value },
    });
    const { list, total } = parsePage<MyResourceItem>(res);
    likeResources.value = list;
    likeResourcesTotal.value = total;
  } catch (e) {
    likeResources.value = [];
    likeResourcesTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取点赞的资料失败');
  } finally {
    likeResourcesLoading.value = false;
  }
}

async function fetchFavExperiences() {
  const uid = userStore.userInfo?.id;
  if (!uid) return;
  favExperiencesLoading.value = true;
  try {
    const res = await request.get<unknown>(`/user/${uid}/collections/experiences`, {
      params: { pageNum: favExperiencesPageNum.value, pageSize: favExperiencesPageSize.value },
    });
    const { list, total } = parsePage<MyExperiencePost>(res);
    favExperiences.value = list;
    favExperiencesTotal.value = total;
  } catch (e) {
    favExperiences.value = [];
    favExperiencesTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取收藏的经验贴失败');
  } finally {
    favExperiencesLoading.value = false;
  }
}

async function fetchLikeExperiences() {
  const uid = userStore.userInfo?.id;
  if (!uid) return;
  likeExperiencesLoading.value = true;
  try {
    const res = await request.get<unknown>(`/user/${uid}/likes/experiences`, {
      params: { pageNum: likeExperiencesPageNum.value, pageSize: likeExperiencesPageSize.value },
    });
    const { list, total } = parsePage<MyExperiencePost>(res);
    likeExperiences.value = list;
    likeExperiencesTotal.value = total;
  } catch (e) {
    likeExperiences.value = [];
    likeExperiencesTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取点赞的经验贴失败');
  } finally {
    likeExperiencesLoading.value = false;
  }
}

async function fetchMyExperiencePosts() {
  experiencePostsLoading.value = true;
  try {
    const res = await request.get<unknown>('/user/experiences', {
      params: {
        pageNum: experiencePostsPageNum.value,
        pageSize: experiencePostsPageSize.value,
      },
    });
    const { list, total } = parsePage<MyExperiencePost>(res);
    myExperiencePosts.value = list;
    experiencePostsTotal.value = total;
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '获取经验贴列表失败');
  } finally {
    experiencePostsLoading.value = false;
  }
}

async function fetchMyQuestions() {
  myQuestionsLoading.value = true;
  try {
    // 使用后端提供的“我的问题”接口，只返回当前用户提的问题
    const res = await request.get<unknown>('/user/questions', {
      params: {
        pageNum: myQuestionsPageNum.value,
        pageSize: myQuestionsPageSize.value,
        status: myQuestionsStatus.value === '' ? undefined : myQuestionsStatus.value,
      },
    });
    const { list, total } = parsePage<QaQuestionVO>(res);
    myQuestions.value = list;
    myQuestionsTotal.value = total;
  } catch (e) {
    myQuestions.value = [];
    myQuestionsTotal.value = 0;
    ElMessage.error(e instanceof Error ? e.message : '获取我的问题失败');
  } finally {
    myQuestionsLoading.value = false;
  }
}

function openEditQuestion(row: QaQuestionVO) {
  editingQuestion.value = row;
  editQuestionForm.title = row.title || '';
  editQuestionForm.content = (row.content ?? '') as string;
  editQuestionForm.subject = row.subject;
  editQuestionForm.examYear = row.examYear;
  editQuestionForm.targetSchool = row.targetSchool;
  editQuestionForm.targetMajor = row.targetMajor;
  editQuestionVisible.value = true;
}

async function submitEditQuestion() {
  if (!editingQuestion.value) return;
  try {
    const id = editingQuestion.value.id;
    await updateQuestion(id, {
      title: editQuestionForm.title,
      content: editQuestionForm.content,
      subject: editQuestionForm.subject || '',
      examYear: editQuestionForm.examYear ?? 0,
      targetSchool: editQuestionForm.targetSchool || '',
      targetMajor: editQuestionForm.targetMajor || '',
    });
    ElMessage.success('问题已更新');
    editQuestionVisible.value = false;
    await fetchMyQuestions();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '更新问题失败');
  }
}

async function handleDeleteQuestion(row: QaQuestionVO) {
  try {
    await deleteQuestion(row.id);
    ElMessage.success('问题已删除');
    await fetchMyQuestions();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '删除问题失败');
  }
}

function parseUserPageData(res: unknown): { list: UserSimpleVO[]; total: number } {
  if (Array.isArray(res)) return { list: res, total: res.length };
  const raw = (res as Record<string, unknown>) ?? {};
  const list = (raw.records ?? raw.list ?? raw.content ?? []) as UserSimpleVO[];
  const total = Number(raw.total ?? raw.totalElements ?? 0);
  return { list: Array.isArray(list) ? list : [], total };
}

async function fetchMyFollowing() {
  followingLoading.value = true;
  try {
    const res = await request.get<unknown>('/user/following', {
      params: { pageNum: followingPageNum.value, pageSize: followingPageSize.value },
    });
    const { list, total } = parseUserPageData(res);
    followingList.value = list;
    followingTotal.value = total;
  } catch {
    followingList.value = [];
    followingTotal.value = 0;
  } finally {
    followingLoading.value = false;
  }
}

async function fetchMyFollowers() {
  followersLoading.value = true;
  try {
    const res = await request.get<unknown>('/user/followers', {
      params: { pageNum: followersPageNum.value, pageSize: followersPageSize.value },
    });
    const { list, total } = parseUserPageData(res);
    followersList.value = list;
    followersTotal.value = total;
  } catch {
    followersList.value = [];
    followersTotal.value = 0;
  } finally {
    followersLoading.value = false;
  }
}

onMounted(async () => {
  await userStore.getUserInfo();
  fillProfileForm();
  await loadCheckinStatus();
  console.log('[Me] onMounted, activeTab =', activeTab.value);
  if (activeTab.value === 'myPublish') {
    // 默认加载经验贴
    fetchMyExperiencePosts();
  }
  if (activeTab.value === 'favorites') {
    console.log('[Me] onMounted → 加载我的收藏（院校/资料/经验贴）');
    fetchFavSchools();
    fetchFavResources();
    fetchFavExperiences();
  }
  if (activeTab.value === 'downloads') {
    fetchDownloadedResources();
  }
  if (activeTab.value === 'likes') {
    fetchLikeResources();
    fetchLikeExperiences();
  }
  if (activeTab.value === 'points') fetchPointsRecords();
  if (activeTab.value === 'notifications') {
    fetchNotificationsList();
    fetchUnreadCount();
  }
  if (activeTab.value === 'following') fetchMyFollowing();
  if (activeTab.value === 'followers') fetchMyFollowers();
});
watch(activeTab, (tab) => {
  console.log('[Me] activeTab 切换为:', tab);
  if (tab === 'profile') fillProfileForm();
  if (tab === 'overview') {
    loadCheckinStatus();
  }
  if (tab === 'myPublish') {
    // 根据当前内部 tab 决定加载哪类
    if (myPublishTab.value === 'experience') fetchMyExperiencePosts();
    if (myPublishTab.value === 'resources') fetchMyResources();
    if (myPublishTab.value === 'questions') fetchMyQuestions();
  }
  if (tab === 'favorites') {
    console.log('[Me] 切换到我的收藏，当前数据量：schools=%d, resources=%d, experiences=%d',
      favSchools.value.length,
      favResources.value.length,
      favExperiences.value.length
    );
    if (favSchools.value.length === 0) fetchFavSchools();
    if (favResources.value.length === 0) fetchFavResources();
    if (favExperiences.value.length === 0) fetchFavExperiences();
  }
  if (tab === 'downloads') {
    if (downloadedResources.value.length === 0) {
      fetchDownloadedResources();
    }
  }
  if (tab === 'likes') {
    if (likeResources.value.length === 0) fetchLikeResources();
    if (likeExperiences.value.length === 0) fetchLikeExperiences();
  }
  if (tab === 'points') {
    if (pointsRecords.value.length === 0) fetchPointsRecords();
  }
  if (tab === 'notifications') {
    if (notifications.value.length === 0) {
      fetchNotificationsList();
    }
    fetchUnreadCount();
  }
  if (tab === 'following') fetchMyFollowing();
  if (tab === 'followers') fetchMyFollowers();
});

// 内部“我的发布”子 Tab 切换时，按需加载对应列表
watch(myPublishTab, (tab) => {
  if (activeTab.value !== 'myPublish') return;
  if (tab === 'experience') {
    if (myExperiencePosts.value.length === 0) fetchMyExperiencePosts();
  } else if (tab === 'resources') {
    if (myResourcesList.value.length === 0) fetchMyResources();
  } else if (tab === 'questions') {
    if (myQuestions.value.length === 0) fetchMyQuestions();
  }
});
</script>

<style scoped>
.me-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 16px 16px 12px;
}
.me-container {
  max-width: 960px;
  margin: 0 auto;
}
.me-header {
  margin-bottom: 12px;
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
.me-title {
  margin: 10px 0 0;
  font-size: 24px;
}
.me-body {
  display: flex;
  gap: 24px;
}
.me-menu {
  width: 180px;
  flex-shrink: 0;
  border-radius: 8px;
}
.me-content {
  flex: 1;
  min-width: 0;
}
.tab-panel {
  animation: fade 0.2s ease;
}
@keyframes fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
.overview-header {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}
.avatar-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.main-avatar {
  background: var(--el-color-primary-light-5);
  color: var(--el-color-primary);
}
.overview-info h2 {
  margin: 0 0 8px;
  font-size: 20px;
}
.signature {
  margin: 0 0 12px;
  color: #6b7280;
  font-size: 14px;
}
.text-muted {
  color: #9ca3af;
}
.form-tip {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #9ca3af;
}
.stats-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 14px;
  color: #6b7280;
}
.stats-row strong {
  color: #111827;
}

.level-row {
  margin-top: 10px;
  font-size: 14px;
  color: #4b5563;
  display: flex;
  align-items: center;
  gap: 8px;
}

.level-badge {
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #ffffff;
}

.level-1 {
  background: #bfdbfe;
}
.level-2 {
  background: #93c5fd;
}
.level-4 {
  background: #60a5fa;
}
.level-6 {
  background: #3b82f6;
}
.level-8 {
  background: #1d4ed8;
}
.level-10 {
  background: #1e3a8a;
}
.resources-toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  align-items: center;
}
.pagination-wrap {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.points-recharge {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 13px;
}

.points-recharge-label {
  color: #4b5563;
}

.points-recharge-tip {
  font-size: 12px;
}

.qr-pay-body {
  text-align: center;
}

.qr-box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: 8px;
  border: 1px dashed #e5e7eb;
  background: #f9fafb;
}

.qr-box img {
  width: 220px;
  height: 220px;
}

.checkin-card {
  margin-top: 6px;
}

.checkin-card :deep(.el-card__body) {
  padding: 10px 14px 10px;
}

.checkin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.checkin-title {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
}

.checkin-subtitle {
  margin: 0;
  font-size: 13px;
  color: #6b7280;
}

.checkin-calendar {
  --el-calendar-cell-height: 20px;
  margin-top: 4px;
  font-size: 12px;
}

.checkin-date-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  border-radius: 6px;
}

.checkin-date-cell .date-number {
  font-size: 12px;
}

.checkin-date-cell.is-today {
  border: 1px solid #3b82f6;
}

.checkin-date-cell.is-checked {
  background-color: #22c55e;
  color: #ffffff;
}

.checkin-date-cell.is-missed {
  background-color: #f3f4f6;
  color: #9ca3af;
}

.notifications-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 13px;
  color: #6b7280;
}

.dot-unread {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background-color: #f97316;
  margin-right: 4px;
}

.op-sep {
  margin: 0 4px;
}

.section-subtitle {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 600;
  color: #4b5563;
}
.user-list {
  min-height: 120px;
  padding: 12px 0;
}
.user-list-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  cursor: pointer;
  border-bottom: 1px solid #f3f4f6;
}
.user-list-item:hover {
  background: #f9fafb;
}
.user-name {
  font-size: 14px;
}
</style>
