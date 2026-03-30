<template>
  <div class="result-page">
    <div class="card">
      <h1 class="title">积分充值结果</h1>
      <p class="desc">
        支付流程已完成。若本次充值成功，积分会在几秒内同步到您的账户中。
      </p>
      <ul class="tips">
        <li>可以回到「个人中心 - 我的积分」查看最新积分余额与明细。</li>
        <li>若长时间未到账，请刷新页面或稍后再试，并联系管理员排查后端回调。</li>
      </ul>
      <div class="actions">
        <el-button type="primary" @click="$router.push('/me')">返回个人中心</el-button>
        <el-button @click="$router.push('/')">回到首页</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.result-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  padding: 24px 12px;
}

.card {
  max-width: 520px;
  width: 100%;
  padding: 32px 28px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.16);
}

.title {
  margin: 0 0 12px;
  font-size: 24px;
  font-weight: 700;
  color: #111827;
}

.desc {
  margin: 0 0 16px;
  font-size: 14px;
  color: #4b5563;
}

.tips {
  margin: 0 0 24px 18px;
  padding: 0;
  font-size: 13px;
  color: #6b7280;
}

.tips li + li {
  margin-top: 4px;
}

.actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}
</style>

