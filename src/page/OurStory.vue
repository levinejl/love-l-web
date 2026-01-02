<!--
 * @Author: TanXJ
 * @Date: 2025-12-30 15:22:35
 * @LastEditors: TanXJ
 * @LastEditTime: 2026-01-02 12:01:17
 * @Description: 我们俩
-->
<template>
	<div class="our-story-page">
		<section class="hero-section" :style="{ backgroundImage: `url(${pageData.heroImage})` }">
			<div class="hero-mask"></div>
			<div class="hero-content">
				<h1 class="main-title">{{ pageData.title }}</h1>
				<p class="sub-title">{{ pageData.subTitle }}</p>
				<div class="hero-footer">
					<span>{{ pageData.slogan }}</span>
				</div>
			</div>
		</section>

		<div class="main-content">
			<section class="profile-section">
				<div class="profile-grid" v-if="profiles.boy && profiles.girl">
					<div class="profile-card boy">
						<div class="avatar-wrap">
							<img :src="profiles.boy.avatar" alt="TA" />
						</div>
						<h3 class="nickname">{{ profiles.boy.nickname }} <small>{{ profiles.boy.enName }}</small></h3>
						<div class="tags">
							<span v-for="tag in profiles.boy.tags" :key="tag" class="tag">{{ tag }}</span>
						</div>
						<div class="bio-list">
							<p><strong>关于TA：</strong>{{ profiles.boy.preference }}</p>
							<p><strong>心动瞬间：</strong>{{ profiles.boy.heartMoment }}</p>
						</div>
					</div>

					<div class="love-days-mini">
						<Heart class="heart-icon" :size="32" fill="#fd79a8" />
						<div class="days-num">{{ companionDays }}</div>
						<div class="days-label">已相伴天数</div>
					</div>

					<div class="profile-card girl">
						<div class="avatar-wrap">
							<img :src="profiles.girl.avatar" alt="ME" />
						</div>
						<h3 class="nickname">{{ profiles.girl.nickname }} <small>{{ profiles.girl.enName }}</small></h3>
						<div class="tags">
							<span v-for="tag in profiles.girl.tags" :key="tag" class="tag">{{ tag }}</span>
						</div>
						<div class="bio-list">
							<p><strong>关于我：</strong>{{ profiles.girl.preference }}</p>
							<p><strong>心动瞬间：</strong>{{ profiles.girl.heartMoment }}</p>
						</div>
					</div>
				</div>
			</section>

			<section class="story-timeline">
				<div class="section-header">
					<Sparkles :size="20" color="#e17055" />
					<h2>我们的故事线</h2>
				</div>
				
				<div class="timeline-container">
					<div class="timeline-line"></div>
					
					<div v-for="(story, index) in stories" :key="story.id" 
							 class="timeline-item" :class="index % 2 === 0 ? 'left' : 'right'">
						<div class="timeline-dot">
							<component :is="getIcon(story.iconType)" :size="16" color="#fff" />
						</div>
						<div class="story-card">
							<div class="story-time">{{ story.date }} · {{ story.phase }}</div>
							<img :src="story.image" class="story-img" loading="lazy" />
							<p class="story-text">{{ story.content }}</p>
							<span v-if="story.egg" class="story-egg">✨ {{ story.egg }}</span>
						</div>
					</div>
				</div>
			</section>

			<section class="letters-section">
				<div class="letter-paper left">
					<h4>我想对TA说</h4>
					<p>{{ letters.toBoy }}</p>
					<div class="signature">—— {{ profiles.girl?.nickname }}</div>
				</div>
				<div class="letter-paper right">
					<h4>TA想对我说</h4>
					<p>{{ letters.toGirl }}</p>
					<div class="signature">—— {{ profiles.boy?.nickname }}</div>
				</div>
			</section>
		</div>
	</div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { Heart, Sparkles, MapPin, Church, Camera, Utensils } from 'lucide-vue-next';

/**
 * 1. 页面配置数据
 */
const pageData = ref({
	title: '我们俩',
	subTitle: '岁岁年年，只我们俩',
	slogan: '始于心动，终于白首',
	heroImage: 'https://images.unsplash.com/photo-1516589174184-c68526614488?auto=format&fit=crop&q=80',
	startDate: '2025-05-25' // 纪念日起点
});

/**
 * 2. 个人档案数据
 */
const profiles = ref({
	boy: {
		nickname: '谭先生',
		enName: 'Tan',
		avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
		tags: ['☕ 咖啡爱好者', '🛡️ 温柔担当', '🍳 做饭超好吃'],
		preference: '偏爱三分糖奶茶',
		heartMoment: '难过时TA的拥抱永远及时'
	},
	girl: {
		nickname: '李太太',
		enName: 'Lee',
		avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
		tags: ['🎨 绘画迷', '🐱 猫奴', '📷 记录生活'],
		preference: '偏爱睡前听故事',
		heartMoment: 'TA记得我不吃香菜'
	}
});

/**
 * 3. 故事线数据
 */
const stories = ref([
	{
		id: 1,
		date: '2025.05.25',
		phase: '相遇',
		iconType: 'sparkles', // 对应图标库中的名称
		image: 'https://images.unsplash.com/photo-1511733351957-2cdd99990082?w=400',
		content: '人潮拥挤的街头，第一眼就看到了你。',
		egg: '那天你紧张到打翻了咖啡'
	},
	{
		id: 2,
		date: '2025.10.01',
		phase: '旅行',
		iconType: 'map-pin',
		image: 'https://images.unsplash.com/photo-1493558103817-58593965b2d9?w=400',
		content: '在海边吹着风，你说明年的夏天也要一起过。',
		egg: null
	}
]);

/**
 * 4. 告白信数据
 */
const letters = ref({
	toBoy: '谢谢你把我的小脾气都包容，把我宠成小朋友。和你在一起，我才成为了更好的自己。',
	toGirl: '无论未来的路有多远，我都会牵着你的手，看遍这世间的每一个日落。'
});

/**
 * 计算属性：实时相伴天数
 */
const companionDays = computed(() => {
	const start = new Date(pageData.value.startDate);
	const now = new Date();
	const diff = now - start;
	return Math.floor(diff / (1000 * 60 * 60 * 24));
});

/**
 * 辅助方法：根据字符串返回图标组件
 */
const getIcon = (type) => {
	const iconMap = {
		'sparkles': Sparkles,
		'map-pin': MapPin,
		'church': Church,
		'camera': Camera,
		'utensils': Utensils
	};
	return iconMap[type] || Heart;
};

/**
 * 后期接接口示例
 */
onMounted(async () => {
	// try {
	//	 const res = await yourApi.getOurStory();
	//	 if(res.code === 200) {
	//		 stories.value = res.data.stories;
	//		 profiles.value = res.data.profiles;
	//		 // ...给其他 ref 赋值
	//	 }
	// } catch(e) { console.error(e) }
});
</script>

<style scoped lang="scss">
.our-story-page {
	background-color: #fcfdfe;
	min-height: 100vh;
	padding-bottom: 80px;

	/* 头图区 */
	.hero-section {
		height: 60vh;
		background: url('https://images.unsplash.com/photo-1516589174184-c68526614488?auto=format&fit=crop&q=80') center/cover;
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		text-align: center;

		.hero-mask {
			position: absolute; inset: 0;
			background: rgba(255, 245, 238, 0.4); // 浅米色半透明
		}

		.hero-content {
			position: relative; z-index: 1;
			.main-title { font-size: 4rem; color: #e17055; font-family: "KaiTi", serif; margin-bottom: 10px; }
			.sub-title { font-size: 1.2rem; color: #636e72; letter-spacing: 4px; }
			.hero-footer { margin-top: 40px; font-size: 0.9rem; color: #b2bec3; font-style: italic; }
		}
	}

	.main-content {
		max-width: 1000px;
		margin: -60px auto 0;
		padding: 0 20px;
		position: relative;
		z-index: 10;
	}

	/* 档案卡片 */
	.profile-section {
		margin-bottom: 80px;
		.profile-grid {
			display: grid;
			grid-template-columns: 1fr 200px 1fr;
			gap: 20px;
			align-items: center;

			@media (max-width: 768px) {
				grid-template-columns: 1fr;
				.love-days-mini { grid-row: 1; }
			}
		}

		.profile-card {
			background: #fff; padding: 30px; border-radius: 20px;
			border: 1px solid #fcf2e8; box-shadow: 0 10px 30px rgba(225, 112, 85, 0.05);
			text-align: center;

			.avatar-wrap {
				width: 100px; height: 100px; margin: 0 auto 20px;
				border-radius: 50%; border: 3px solid #fff; overflow: hidden;
				box-shadow: 0 5px 15px rgba(0,0,0,0.1);
				img { width: 100%; height: 100%; object-fit: cover; }
			}

			.nickname { font-size: 1.4rem; color: #2d3436; margin-bottom: 15px; 
				small { font-weight: normal; color: #b2bec3; font-size: 0.9rem; }
			}

			.tag { 
				display: inline-block; padding: 4px 12px; margin: 4px;
				background: linear-gradient(135deg, #fff9f5, #ffeef0);
				border-radius: 50px; font-size: 12px; color: #e17055;
			}

			.bio-list { margin-top: 20px; text-align: left; font-size: 13px; line-height: 1.8; color: #636e72; }
		}

		.love-days-mini {
			text-align: center;
			.days-num { font-size: 3rem; font-weight: 800; color: #e17055; font-family: "Georgia"; }
			.days-label { color: #b2bec3; font-size: 14px; letter-spacing: 2px; }
		}
	}

	/* 时间轴 */
	.story-timeline {
		.section-header { 
			display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 50px;
			h2 { font-size: 1.5rem; color: #2d3436; }
		}

		.timeline-container {
			position: relative;
			.timeline-line {
				position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; 
				background: linear-gradient(to bottom, transparent, #ffeaa7, transparent);
				transform: translateX(-50%);
			}

			.timeline-item {
				position: relative; width: 50%; margin-bottom: 40px;
				&.left { left: 0; padding-right: 40px; text-align: right; }
				&.right { left: 50%; padding-left: 40px; }

				.timeline-dot {
					position: absolute; top: 20px; width: 32px; height: 32px;
					background: #e17055; border-radius: 50%; border: 4px solid #fff;
					display: flex; align-items: center; justify-content: center;
					z-index: 2;
				}
				&.left .timeline-dot { right: -16px; }
				&.right .timeline-dot { left: -16px; }

				.story-card {
					background: #fff; padding: 20px; border-radius: 15px; 
					box-shadow: 0 4px 20px rgba(0,0,0,0.03); transition: 0.3s;
					&:hover { transform: translateY(-5px); box-shadow: 0 10px 30px rgba(0,0,0,0.08); }

					.story-time { font-size: 12px; color: #b2bec3; margin-bottom: 10px; font-weight: bold; }
					.story-img { width: 100%; height: 180px; object-fit: cover; border-radius: 8px; margin-bottom: 15px; }
					.story-text { font-size: 14px; color: #636e72; line-height: 1.6; font-family: "KaiTi"; }
					.story-egg { display: block; margin-top: 10px; font-size: 11px; color: #fd79a8; }
				}
			}
		}
	}

	/* 手写信 */
	.letters-section {
		display: flex; gap: 30px; margin-top: 100px;
		@media (max-width: 768px) { flex-direction: column; }

		.letter-paper {
			flex: 1; background: #fffef9; padding: 40px; border: 1px solid #f1e7d0;
			position: relative; box-shadow: 2px 2px 10px rgba(0,0,0,0.02);
			
			h4 { color: #e17055; margin-bottom: 20px; font-size: 1.2rem; }
			p { font-size: 15px; line-height: 2; color: #4b4b4b; font-family: "KaiTi"; }
			.signature { margin-top: 30px; text-align: right; color: #b2bec3; font-style: italic; }

			&::before { // 装饰印章
				content: "♥"; position: absolute; right: 20px; bottom: 20px; 
				font-size: 30px; color: #ffeaa7; opacity: 0.5;
			}
		}
	}
}
</style>
