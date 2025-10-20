<template>
  <div class="login-container" @mousemove="handleMouseMove" @mouseleave="handleMouseLeave">
    <canvas ref="bgCanvas" class="bg-canvas"></canvas>
    <div class="login-card">
      <div class="brand">
        <span class="logo">⬡</span>
        <h1 class="title">区块之路</h1>
      </div>
      <el-form :model="form" :rules="rules" ref="form" label-position="top">
        <el-form-item label="账号" prop="userName">
          <el-input v-model="form.userName" placeholder="请输入账号" />
        </el-form-item>
        <el-form-item label="密码" prop="pwd">
          <el-input v-model="form.pwd" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="login-btn" @click="onSubmit" :loading="loading">登入</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import { login } from '../api';
import { Message } from 'element-ui';

export default {
  name: 'Login',
  data() {
    return {
      loading: false,
      form: { userName: '', pwd: '' },
      rules: {
        userName: [{ required: true, message: '请输入账号', trigger: 'blur' }],
        pwd: [{ required: true, message: '请输入密码', trigger: 'blur' }]
      },
      particles: [],
      rafId: null,
      mouse: { x: null, y: null }
    };
  },
  mounted() {
    this.initCanvas();
    window.addEventListener('resize', this.resizeCanvas);
  },
  beforeDestroy() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resizeCanvas);
  },
  methods: {
    onSubmit() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return;
        this.loading = true;
        try {
          const res = await login(this.form.userName, this.form.pwd);
          const { userName, token } = res.data || {};
          localStorage.setItem('token', token || '');
          localStorage.setItem('userName', userName || '');
          Message.success('登入成功');
          this.$router.replace('/home');
        } catch (e) {
          // 错误在拦截器中处理
        } finally {
          this.loading = false;
        }
      });
    },
    // 粒子动效
    initCanvas() {
      const canvas = this.$refs.bgCanvas;
      if (!canvas) return;
      this.ctx = canvas.getContext('2d');
      this.resizeCanvas();
      this.createParticles();
      this.loop();
    },
    resizeCanvas() {
      const canvas = this.$refs.bgCanvas;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const { clientWidth: w, clientHeight: h } = canvas.parentElement;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      this.scale = dpr;
      // 根据尺寸调节粒子数量
      const targetCount = Math.max(60, Math.min(140, Math.floor((w * h) / 12000)));
      const diff = targetCount - this.particles.length;
      if (diff > 0) {
        for (let i = 0; i < diff; i++) this.particles.push(this.makeParticle());
      } else if (diff < 0) {
        this.particles.splice(0, Math.abs(diff));
      }
    },
    makeParticle() {
      const canvas = this.$refs.bgCanvas;
      const w = canvas.width, h = canvas.height;
      const speedBase = 0.25 * this.scale;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * speedBase,
        vy: (Math.random() - 0.5) * speedBase,
        r: (Math.random() * 1.8 + 0.6) * this.scale,
        color: `rgba(${200 + Math.floor(Math.random() * 30)},${220 + Math.floor(Math.random() * 20)},255,0.9)`
      };
    },
    createParticles() {
      const count = this.particles.length || 90;
      this.particles = Array.from({ length: count }, () => this.makeParticle());
    },
    loop() {
      const ctx = this.ctx;
      const canvas = this.$refs.bgCanvas;
      if (!ctx || !canvas) return;
      const w = canvas.width, h = canvas.height;
      // 渐变背景
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // 粒子更新与绘制
      for (const p of this.particles) {
        p.x += p.vx;
        p.y += p.vy;
        // 碰撞边界反弹
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        // 鼠标微弱斥力
        if (this.mouse.x != null && this.mouse.y != null) {
          const dx = this.mouse.x * this.scale - p.x;
          const dy = this.mouse.y * this.scale - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 160 * this.scale) {
            const force = (160 * this.scale - dist) / (160 * this.scale) * 0.6;
            p.vx -= (dx / (dist + 0.001)) * force * 0.4;
            p.vy -= (dy / (dist + 0.001)) * force * 0.4;
          }
        }
        // 画粒子
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      // 相近粒子连线
      ctx.lineWidth = 0.6 * this.scale;
      for (let i = 0; i < this.particles.length; i++) {
        for (let j = i + 1; j < this.particles.length; j++) {
          const a = this.particles[i], b = this.particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          const max = 120 * this.scale;
          if (d2 < max * max) {
            const alpha = 1 - Math.sqrt(d2) / max;
            ctx.strokeStyle = `rgba(148,163,184,${alpha * 0.6})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      this.rafId = requestAnimationFrame(this.loop);
    },
    handleMouseMove(e) {
      const rect = this.$el.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    },
    handleMouseLeave() {
      this.mouse.x = null;
      this.mouse.y = null;
    }
  }
};
</script>

<style scoped>
.login-container {
  position: relative;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.bg-canvas {
  position: absolute;
  inset: 0;
  z-index: 0;
}
.login-card {
  position: relative;
  z-index: 1;
  width: 420px;
  padding: 28px 28px 12px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.85);
  box-shadow: 0 10px 40px rgba(2, 6, 23, 0.35);
  backdrop-filter: saturate(1.2) blur(8px);
}
.brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 12px;
}
.logo {
  display: inline-flex;
  width: 28px;
  height: 28px;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: linear-gradient(135deg, #60a5fa 0%, #34d399 100%);
  color: #0b1020;
  font-weight: 700;
}
.title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.4px;
  color: #0f172a;
}
.login-btn {
  width: 100%;
}
</style>