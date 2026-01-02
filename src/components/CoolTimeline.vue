<template>
	<div class="timeline-container" ref="timelineRoot">
		<nav :class="['side-nav', { 'nav-visible': isTimelineVisible }]">
			<div
				v-for="(item, index) in timelineData"
				:key="'nav-' + index"
				:class="['nav-item', { active: activeIndex === index }]"
				@click="scrollTo(item.id)"
			>
				<span class="nav-label">{{ formatNavDate(item.date) }}</span>
				<div class="nav-dot"></div>
			</div>
		</nav>

		<div class="main-content">
			<section
				v-for="(item, index) in timelineData"
				:key="item.id"
				:id="item.id"
				class="story-section"
				:class="{ 'animate-in': activeIndex === index }"
			>
				<div class="story-card">
					<div class="visual-part">
						<img :src="item.image" class="main-img" />
						<div class="date-badge">{{ item.date.split('.')[1] + '.' + item.date.split('.')[2] }}</div>
						<div class="img-overlay"></div>
					</div>

					<div class="info-part">
						<span class="year-bg">{{ item.date.split('.')[0] }}</span>
						<div class="text-content">
							<h2 class="title">{{ item.title }}</h2>
							<p class="desc">{{ item.desc }}</p>
							<div class="tags">
								<span v-for="tag in item.tags" :key="tag">#{{ tag }}</span>
							</div>
						</div>
					</div>
				</div>
			</section>
		</div>
	</div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const timelineRoot = ref(null);
const isTimelineVisible = ref(false);
const activeIndex = ref(0);

const timelineData = [
	{
		id: 'event-2025-0525',
		date: '2025.05.25',
		title: '官宣 · 心动归期',
		desc: '绕过人潮汹涌，终于把「我」变成「我们」。这一天，正式确定彼此是往后余生的答案。',
		image: '/src/assets/index/20250525.jpg',
		tags: ['确定关系', '心动', '官宣']
	},
	{
		id: 'event-2025-0607',
		date: '2025.06.07',
		title: '奔赴 · 羊城相见',
		desc: '跨越山海奔赴你的城市，广州的风都带着甜意，见你的路，每一步都雀跃不已。',
		image: '/src/assets/index/20250607.jpg',
		tags: ['奔赴', '广州', '相见']
	},
	{
		id: 'event-2025-0725',
		title: '领证 · 岁月为契',
		date: '2025.07.25',
		desc: '红本本攥在手心，从此三餐四季，一屋两人，法律和爱意都为我们作见证。',
		image: '/src/assets/index/20250725.jpg',
		tags: ['领证', '承诺', '相守']
	},
	{
		id: 'event-2025-0907',
		title: '赴海 · 晚风告白',
		date: '2025.09.07',
		desc: '第一次并肩看海，海浪卷走所有忐忑，只剩下你和我，还有漫过脚踝的温柔。',
		image: '/src/assets/index/20250907.jpg',
		tags: ['海边', '第一次', '浪漫']
	},
	{
		id: 'event-2025-1001',
		title: '定格 · 眉眼温柔',
		date: '2025.10.01',
		desc: '镜头里的我们，笑眼弯弯，把爱意藏进每一张照片，定格属于我们的美好模样。',
		image: '/src/assets/index/20251001.jpg',
		tags: ['婚纱照', '定格', '美好']
	},
	{
		id: 'event-2025-1028',
		title: '大婚 · 共赴余生',
		date: '2025.10.28',
		desc: '身披白纱，手戴婚戒，在亲友的祝福里，许下「一生一世」的诺言，从此共赴朝夕。',
		image: '/src/assets/index/20251028.jpg',
		tags: ['结婚', '婚礼', '余生']
	},
	{
		id: 'event-2025-1116',
		title: '旅居 · 春城相伴',
		date: '2025.11.16',
		desc: '昆明的阳光落在肩头，我们走走停停，把旅途的美好揉进日常，日子慢且温柔。',
		image: '/src/assets/index/20251116.jpg',
		tags: ['昆明', '旅行', '相伴']
	}
];

const formatNavDate = (dateStr) => {
	const parts = dateStr.split('.');
	return `${parts[0]}.${parts[1]}`;
};

let observer = null;
let visibilityObserver = null;

onMounted(() => {
	// 监听组件可见性
	visibilityObserver = new IntersectionObserver((entries) => {
		isTimelineVisible.value = entries[0].isIntersecting;
	}, { threshold: 0.05 });

	if (timelineRoot.value) visibilityObserver.observe(timelineRoot.value);

	// 监听每一项卡片
	observer = new IntersectionObserver((entries) => {
		entries.forEach(entry => {
			if (entry.isIntersecting) {
				const id = entry.target.getAttribute('id');
				activeIndex.value = timelineData.findIndex(item => item.id === id);
			}
		});
	}, { threshold: 0.5 });

	document.querySelectorAll('.story-section').forEach(el => observer.observe(el));
});

onUnmounted(() => {
	if (observer) observer.disconnect();
	if (visibilityObserver) visibilityObserver.disconnect();
});

const scrollTo = (id) => {
	const target = document.getElementById(id);
	if (target) {
		target.scrollIntoView({ behavior: 'smooth' });
	}
};
</script>

<style scoped lang="scss">
:global(html) {
	scroll-snap-type: y mandatory;
}

.timeline-container {
	width: 100%;
	position: relative;
	background: transparent;
}

/* 侧边导航 */
.side-nav {
	position: fixed;
	right: clamp(20px, 4vw, 50px);
	top: 50%;
	transform: translateY(-50%) translateX(100px);
	z-index: 100;
	display: flex;
	flex-direction: column;
	gap: 15px;
	opacity: 0;
	transition: all 0.8s cubic-bezier(0.16, 1, 0.3, 1);

	&.nav-visible { opacity: 1; transform: translateY(-50%) translateX(0); pointer-events: auto; }

	.nav-item {
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 12px;
		opacity: 0.3;
		transition: 0.4s;
		.nav-label { font-weight: 800; font-size: 0.75rem; color: #6c5ce7; font-family: monospace; }
		.nav-dot { width: 8px; height: 8px; border: 2px solid #6c5ce7; border-radius: 50%; transition: 0.4s; }

		&:hover, &.active {
			opacity: 1;
			.nav-dot { background: #6c5ce7; transform: scale(1.4); }
		}
	}
}

.story-section {
	width: 100%;
	height: 100vh;
	display: flex;
	align-items: center;
	justify-content: center;
	scroll-snap-align: start;
	scroll-snap-stop: always;

	/* 动画初始状态 */
	.visual-part {
		opacity: 0;
		transform: scale(0.9) translateX(-30px);
		transition: all 1.2s cubic-bezier(0.16, 1, 0.3, 1);
	}
	.info-part {
		opacity: 0;
		transform: translateY(40px);
		transition: all 1s cubic-bezier(0.16, 1, 0.3, 1) 0.2s; // 延迟 0.2s
	}

	/* 激活动画状态 */
	&.animate-in {
		.visual-part { opacity: 1; transform: scale(1) translateX(0); }
		.info-part { opacity: 1; transform: translateY(0); }
	}
}

.story-card {
	display: grid;
	/* 调整比例：图片 1.4, 文字 1 */
	grid-template-columns: 1.4fr 1fr; 
	gap: 80px;
	max-width: 1300px;
	width: 90%;
	align-items: center;
}

.visual-part {
	position: relative;
	height: 65vh;
	border-radius: 30px;
	overflow: hidden;
	box-shadow: 0 25px 60px rgba(0,0,0,0.1);

	.main-img { width: 100%; height: 100%; object-fit: cover; }
	.date-badge {
		position: absolute;
		top: 30px; left: 30px;
		background: #6c5ce7; color: #fff;
		padding: 8px 24px; font-weight: 800; border-radius: 12px;
		z-index: 2;
	}
}

.info-part {
	position: relative;
	.year-bg {
		font-size: 10rem;
		font-weight: 900; color: #000; opacity: 0.04;
		position: absolute; top: -80px; left: -20px; z-index: -1;
		pointer-events: none;
	}
	.title { font-size: 2.8rem; color: #2d3436; margin-bottom: 20px; font-weight: 900; }
	.desc { color: #636e72; line-height: 2; font-size: 1.15rem; }
	.tags { margin-top: 25px;
		span { color: #6c5ce7; margin-right: 15px; font-weight: 800; font-size: 0.95rem; }
	}
}

/* 移动端逻辑 */
@media (max-width: 768px) {
	:global(html) { scroll-snap-type: none; }
	.story-section { 
		height: auto; padding: 60px 0; 
		.visual-part, .info-part { opacity: 1; transform: none; transition: none; }
	}
	.story-card { grid-template-columns: 1fr; gap: 40px; }
	.visual-part { height: 40vh; border-radius: 20px; }
	.side-nav { display: none; }
	.info-part {
		text-align: center;
		.title { font-size: 2rem; }
		.year-bg { font-size: 6rem; top: -40px; left: 50%; transform: translateX(-50%); }
	}
}
</style>