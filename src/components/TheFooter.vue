<template>
	<footer class="common-footer">
		<div class="footer-container">
			<div class="love-timer">
				<Heart class="icon-heart" :size="14" fill="#fd79a8" />
				<span>这是我们相爱的第 {{ days }} 天 {{ hours }} 小时 {{ minutes }} 分 {{ seconds }} 秒</span>
			</div>

			<transition name="fade-slow" mode="out-in">
				<p :key="currentQuote" class="quote">“ {{ currentQuote }} ”</p>
			</transition>

			<div class="copyright">
				<p>© 2025 - 2026 Crafted with Love by TanXJ & Honey</p>
				<p class="icp">
					<ShieldCheck :size="12" /> 
					<span>粤ICP备XXXXXXXX号</span>
				</p>
			</div>

			<div class="footer-decoration">
				<div class="line"></div>
				<Sparkles :size="16" class="icon-sparkle" />
				<div class="line"></div>
			</div>
		</div>
	</footer>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { Heart, Sparkles, ShieldCheck } from 'lucide-vue-next';

// --- 数据定义 ---
const startDate = new Date('2025-05-25 00:00:00'); // 替换为你们的纪念日
const days = ref(0);
const hours = ref(0);
const minutes = ref(0);
const seconds = ref(0);

const quotes = [
	"山河远阔，人间星河，无一是你，无一不是你。",
	"晓看天色暮看云，行也思君，坐也思君。",
	"遇见你，是我这辈子最浪漫的意外。",
	"我们要一起虚度光阴，比如低头看鱼，比如抬头看云。",
	"这就是我能想到的，最温暖的事。"
];
const currentQuote = ref(quotes[0]);
let timer = null;
let quoteTimer = null;

// --- 逻辑处理 ---
const updateTimer = () => {
	const now = new Date();
	const diff = now - startDate;
	
	days.value = Math.floor(diff / (1000 * 60 * 60 * 24));
	hours.value = Math.floor((diff / (1000 * 60 * 60)) % 24);
	minutes.value = Math.floor((diff / (1000 * 60)) % 60);
	seconds.value = Math.floor((diff / 1000) % 60);
};

onMounted(() => {
	updateTimer();
	timer = setInterval(updateTimer, 1000);
	
	// 每10秒换一句情话
	quoteTimer = setInterval(() => {
		const index = Math.floor(Math.random() * quotes.length);
		currentQuote.value = quotes[index];
	}, 10000);
});

onUnmounted(() => {
	clearInterval(timer);
	clearInterval(quoteTimer);
});
</script>

<style scoped lang="scss">
.common-footer {
	padding: 60px 20px 40px;
	background-color: #fcfdfe; // 统一背景色
	color: #94a3b8;
	text-align: center;
	border-top: 1px solid #fcf2e8;

	.footer-container {
		max-width: 800px;
		margin: 0 auto;
	}

	.love-timer {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		font-size: 13px;
		color: #636e72;
		margin-bottom: 15px;
		font-family: "Georgia", serif;

		.icon-heart {
			animation: beat 1.5s infinite;
		}
	}

	.quote {
		font-size: 14px;
		color: #e17055; // 统一焦糖色
		font-family: "KaiTi", "楷体", serif;
		margin-bottom: 30px;
		min-height: 20px;
	}

	.copyright {
		font-size: 12px;
		line-height: 1.8;
		color: #b2bec3;

		.icp {
			display: flex;
			align-items: center;
			justify-content: center;
			gap: 4px;
			margin-top: 4px;
			&:hover { color: #e17055; cursor: pointer; }
		}
	}

	.footer-decoration {
		margin-top: 30px;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 15px;
		opacity: 0.3;

		.line {
			width: 40px;
			height: 1px;
			background: #e17055;
		}
		.icon-sparkle { color: #e17055; }
	}
}

/* 动画效果 */
@keyframes beat {
	0% { transform: scale(1); }
	50% { transform: scale(1.2); }
	100% { transform: scale(1); }
}

.fade-slow-enter-active, .fade-slow-leave-active {
	transition: opacity 1s ease;
}
.fade-slow-enter-from, .fade-slow-leave-to {
	opacity: 0;
}
</style>