<!--
 * @Author: TanXJ
 * @Date: 2025-12-30 15:22:35
 * @LastEditors: TanXJ
 * @LastEditTime: 2025-12-31 16:32:45
 * @Description: 鼠标特效
-->
<template>
	<canvas ref="canvasRef" class="magic-cursor-canvas"></canvas>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";

const canvasRef = ref(null);
let ctx = null;
let particles = [];
let animationId = null;

// --- 配置参数 ---
const config = {
	// 随机形状池
	shapes: ["✦", "★", "❤", "✿", "✺"],
	// 颜色池（建议配合你页面的主题色）
	colors: ["#FF6B6B", "#FFD93D", "#6BCB77", "#4D96FF", "#D61C59"],
	maxLife: 180, // 寿命越长，尾迹消失越慢
	spawnDist: 6, // 鼠标移动超过 6px 才生成新粒子
	gravity: 1, // 重力感，让粒子缓缓下落
};

let width = window.innerWidth;
let height = window.innerHeight;
let lastPos = { x: 0, y: 0 };

class Particle {
	constructor(x, y) {
		this.x = x;
		this.y = y;
		this.life = config.maxLife;

		// 随机属性
		this.char = config.shapes[Math.floor(Math.random() * config.shapes.length)];
		this.color = config.colors[Math.floor(Math.random() * config.colors.length)];
		this.fontSize = Math.random() * 12 + 12; // 12px 到 24px 之间

		// 初始速度：略微向四周扩散
		this.vx = (Math.random() - 0.5) * 1.5;
		this.vy = (Math.random() - 0.5) * 1.5;
	}

	update() {
		this.x += this.vx;
		this.y += this.vy + config.gravity; // 加入重力
		this.life--;
	}

	draw() {
		const progress = this.life / config.maxLife;
		const opacity = progress;
		const scale = progress; // 随时间变小

		ctx.save();
		ctx.translate(this.x, this.y);
		ctx.scale(scale, scale);
		ctx.fillStyle = this.color;
		ctx.globalAlpha = opacity;
		ctx.font = `${this.fontSize}px serif`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(this.char, 0, 0);
		ctx.restore();
	}
}

const render = () => {
	// 每一帧清除画布
	ctx.clearRect(0, 0, width, height);

	// 倒序遍历数组，方便在循环中直接删除死亡粒子
	for (let i = particles.length - 1; i >= 0; i--) {
		const p = particles[i];
		p.update();
		p.draw();
		if (p.life <= 0) {
			particles.splice(i, 1);
		}
	}

	animationId = requestAnimationFrame(render);
};

const handleMouseMove = e => {
	const dist = Math.hypot(e.clientX - lastPos.x, e.clientY - lastPos.y);
	if (dist > config.spawnDist) {
		particles.push(new Particle(e.clientX, e.clientY));
		lastPos = { x: e.clientX, y: e.clientY };
	}
};

const handleResize = () => {
	width = window.innerWidth;
	height = window.innerHeight;
	if (canvasRef.value) {
		canvasRef.value.width = width;
		canvasRef.value.height = height;
	}
};

onMounted(() => {
	ctx = canvasRef.value.getContext("2d", {
		alpha: true,
		desynchronized: true, // 进一步优化低时延渲染
	});
	handleResize();
	window.addEventListener("mousemove", handleMouseMove);
	window.addEventListener("resize", handleResize);
	render();
});

onUnmounted(() => {
	window.removeEventListener("mousemove", handleMouseMove);
	window.removeEventListener("resize", handleResize);
	cancelAnimationFrame(animationId);
});
</script>

<style scoped>
.magic-cursor-canvas {
	position: fixed;
	top: 0;
	left: 0;
	width: 100vw;
	height: 100vh;
	pointer-events: none; /* 穿透点击 */
	z-index: 999999;
	/* 开启 GPU 加速 */
	transform: translateZ(0);
}
</style>
